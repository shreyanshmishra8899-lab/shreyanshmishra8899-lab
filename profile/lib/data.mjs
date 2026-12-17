import { existsSync, readFileSync } from 'node:fs';
import { mulberry32 } from './theme.mjs';

const DAY = 86400000;
export const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
export const ms = (d) => Date.parse(d + 'T00:00:00Z');

// Deterministic sample data, used only when profile/data/github.json is missing.
function sampleData() {
  const rnd = mulberry32(2024);
  const end = ms('2026-12-17'), days = [];
  for (let i = 3 * 365; i >= 0; i--) {
    const t = end - i * DAY, dow = new Date(t).getUTCDay();
    const busy = Math.sin(i / 40) > -0.3 && dow !== 0 && dow !== 6;
    const r = rnd();
    days.push({ date: iso(t), count: busy ? (r < 0.25 ? 0 : Math.floor(r * 12)) : r < 0.8 ? 0 : Math.floor(r * 4) });
  }
  return {
    sample: true, login: 'sample', followers: 12, repos: 18, stars: 34, prs: 21, issues: 9,
    commits: days.reduce((s, d) => s + d.count, 0),
    days,
    languages: [{ name: 'Python', size: 620 }, { name: 'C++', size: 190 }, { name: 'Jupyter Notebook', size: 120 }, { name: 'JavaScript', size: 45 }, { name: 'SQL', size: 25 }],
  };
}

export function loadData(path) {
  if (existsSync(path)) {
    const d = JSON.parse(readFileSync(path, 'utf8'));
    if (d && Array.isArray(d.days) && d.days.length) return { ...d, sample: false };
  }
  return sampleData();
}

// Streaks over the full day list (sorted ascending).
export function streaks(days) {
  let best = null, run = null;
  for (const d of days) {
    if (d.count > 0) {
      if (run && ms(d.date) - ms(run.end) === DAY) run.end = d.date, run.len++;
      else run = { start: d.date, end: d.date, len: 1 };
      if (!best || run.len >= best.len) best = { ...run };
    } else run = null;
  }
  // Current streak: ends today, or yesterday if today has no contributions yet.
  let cur = null;
  const last = days[days.length - 1];
  if (last) {
    let i = days.length - 1;
    if (last.count === 0) i--;
    if (i >= 0 && days[i].count > 0) {
      let j = i;
      while (j > 0 && days[j - 1].count > 0 && ms(days[j].date) - ms(days[j - 1].date) === DAY) j--;
      cur = { start: days[j].date, end: days[i].date, len: i - j + 1 };
    }
  }
  return { longest: best, current: cur };
}

// The last 53 weeks (Sunday-aligned) with GitHub-style quartile levels.
export function window53(days) {
  const byDate = new Map(days.map((d) => [d.date, d.count]));
  const end = ms(days[days.length - 1].date);
  const start = end - new Date(end).getUTCDay() * DAY - 52 * 7 * DAY;
  const cells = [];
  for (let t = start; t <= end; t += DAY) {
    const date = iso(t);
    cells.push({ date, count: byDate.get(date) ?? 0, col: Math.floor((t - start) / DAY / 7), row: new Date(t).getUTCDay() });
  }
  const nz = cells.map((c) => c.count).filter((c) => c > 0).sort((a, b) => a - b);
  const q = (p) => nz[Math.min(nz.length - 1, Math.floor(p * nz.length))] ?? 0;
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  for (const c of cells) c.level = c.count === 0 ? 0 : c.count <= q1 ? 1 : c.count <= q2 ? 2 : c.count <= q3 ? 3 : 4;
  return { cells, total: cells.reduce((s, c) => s + c.count, 0), start: iso(start), end: iso(end) };
}

export const fmtDate = (d) => new Date(ms(d)).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
export const fmtN = (n) => n.toLocaleString('en-US');
