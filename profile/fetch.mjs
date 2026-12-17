// Reads public profile data from the GitHub GraphQL API and saves it to
// profile/data/github.json. Without GITHUB_TOKEN it prints a note and exits 0.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(readFileSync(join(here, 'config.json'), 'utf8'));
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.log('GITHUB_TOKEN is not set: skipping fetch. Cards will use sample data (or the last saved profile/data/github.json).');
  process.exit(0);
}

async function gql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-cards' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}: ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error('GraphQL: ' + JSON.stringify(json.errors));
  return json.data;
}

try {
  const login = cfg.username;
  const head = await gql(
    `query($login:String!){user(login:$login){createdAt followers{totalCount}
      pullRequests{totalCount} issues{totalCount}
      repositories(ownerAffiliations:OWNER,privacy:PUBLIC){totalCount}}}`,
    { login },
  );
  const u = head.user;

  // Repositories (paged): stars and language sizes.
  let stars = 0;
  const langs = new Map();
  let cursor = null;
  for (;;) {
    const page = await gql(
      `query($login:String!,$after:String){user(login:$login){repositories(ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false,first:100,after:$after){
        pageInfo{hasNextPage endCursor}
        nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}}}`,
      { login, after: cursor },
    );
    const r = page.user.repositories;
    for (const n of r.nodes) {
      stars += n.stargazerCount;
      for (const e of n.languages.edges) langs.set(e.node.name, (langs.get(e.node.name) ?? 0) + e.size);
    }
    if (!r.pageInfo.hasNextPage) break;
    cursor = r.pageInfo.endCursor;
  }

  // Contributions, one year at a time (the API allows at most one year per range).
  const first = new Date(u.createdAt).getUTCFullYear(), now = new Date(), last = now.getUTCFullYear();
  const days = new Map();
  let commits = 0;
  for (let y = first; y <= last; y++) {
    const from = `${y}-01-01T00:00:00Z`;
    const to = y === last ? now.toISOString() : `${y}-12-31T23:59:59Z`;
    const d = await gql(
      `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){
        totalCommitContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`,
      { login, from, to },
    );
    const c = d.user.contributionsCollection;
    commits += c.totalCommitContributions;
    for (const w of c.contributionCalendar.weeks) for (const day of w.contributionDays) days.set(day.date, day.contributionCount);
  }

  const out = {
    fetchedAt: now.toISOString(), login, createdAt: u.createdAt,
    followers: u.followers.totalCount, repos: u.repositories.totalCount, stars,
    commits, prs: u.pullRequests.totalCount, issues: u.issues.totalCount,
    days: [...days].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, count]) => ({ date, count })),
    languages: [...langs].sort((a, b) => b[1] - a[1]).map(([name, size]) => ({ name, size })),
  };
  mkdirSync(join(here, 'data'), { recursive: true });
  writeFileSync(join(here, 'data', 'github.json'), JSON.stringify(out));
  console.log(`Saved profile/data/github.json: ${out.days.length} days, ${out.repos} repos, ${out.stars} stars, ${out.commits} commits.`);
} catch (err) {
  // Keep any previously saved data rather than failing the workflow.
  console.error('Fetch failed, keeping existing data:', err.message);
}
