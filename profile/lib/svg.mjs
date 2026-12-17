import { fontCss } from './font.mjs';
import { ramp7 } from './theme.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const unesc = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
export const num = (n) => +n.toFixed(2);

const kf = (name, from, to = 'none') =>
  `@keyframes ${name}{0%{opacity:0;transform:${from}}4%{opacity:1;transform:${to}}90%{opacity:1;transform:${to}}95%{opacity:0;transform:${from}}100%{opacity:0;transform:${from}}}`;

// One card = one Scene. Every animated element carries an animation class
// (pop/drop/flip/fade/slide/grow/lit/sweep) and a delay class (dN = N*50ms).
// All animations loop with period T: build, hold, clear, build again.
export class Scene {
  constructor({ w, h, T, theme, title, sample = false }) {
    Object.assign(this, { w, h, T, theme, title, sample });
    this.r7 = ramp7(theme.ramp);
    this.delays = new Set();
    this.out = [];
  }
  d(sec) { const n = Math.max(0, Math.round(sec * 20)); this.delays.add(n); return 'd' + n; }
  add(s) { this.out.push(s); return this; }
  rect(x, y, w, h, fill, { rx = 0, cls = '', stroke = '', extra = '' } = {}) {
    return `<rect${cls ? ` class="${cls}"` : ''} x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${stroke ? ` stroke="${stroke}"` : ''}${extra}/>`;
  }
  text(x, y, str, { size = 18, fill = this.theme.text, weight = 400, anchor = 'start', cls = '' } = {}) {
    return `<text${cls ? ` class="${cls}"` : ''} x="${num(x)}" y="${num(y)}" font-size="${size}"${weight !== 400 ? ` font-weight="${weight}"` : ''}${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''} fill="${fill}">${esc(str)}</text>`;
  }
  // Small "Sample data" badge for cards drawn from sample data.
  badge() {
    if (!this.sample) return '';
    const t = this.theme, w = 128;
    return `<g>${this.rect(this.w - w - 20, 14, w, 24, 'none', { rx: 4, stroke: t.text2 })}${this.text(this.w - 20 - w / 2, 31, 'Sample data', { size: 14, fill: t.text2, anchor: 'middle' })}</g>`;
  }
  async svg() {
    const t = this.theme, T = this.T;
    const body = this.out.join('') + this.badge();
    let chars = '';
    for (const m of body.matchAll(/<text[^>]*>([\s\S]*?)<\/text>/g)) chars += unesc(m[1].replace(/<[^>]+>/g, ''));
    const delayCss = [...this.delays].sort((a, b) => a - b).map((n) => `.d${n}{animation-delay:${n * 0.05}s}`).join('');
    const css =
      `text{font-family:'JB',ui-monospace,Menlo,Consolas,monospace}` +
      `.pop,.drop,.flip,.fade,.slide,.grow,.lit,.sweep{animation-duration:${T}s;animation-iteration-count:infinite;animation-fill-mode:backwards;animation-timing-function:cubic-bezier(.3,.7,.3,1)}` +
      `.pop,.drop,.flip,.grow,.slide{transform-box:fill-box;transform-origin:center}` +
      `.grow{transform-origin:50% 0}.flip{transform-origin:50% 50%}` +
      `.pop{animation-name:pop;animation-timing-function:cubic-bezier(.34,1.56,.64,1)}.drop{animation-name:drop}.flip{animation-name:flip}.fade{animation-name:fade}.slide{animation-name:slide}.grow{animation-name:grow}.lit{animation-name:fade}` +
      `.sweep{animation-name:sweep;opacity:0}` +
      kf('pop', 'scale(.2)') + kf('drop', 'translateY(-46px)') + kf('flip', 'scaleX(0)') + kf('fade', 'none') +
      kf('slide', 'translateX(-14px)') + kf('grow', 'scaleY(0)') +
      `@keyframes sweep{0%{opacity:0}3%{opacity:.85}9%{opacity:0}100%{opacity:0}}` +
      delayCss +
      `@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
    const font = await fontCss(chars);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${esc(this.title)}"><title>${esc(this.title)}</title><style>${font}${css}</style>` +
      `<rect x=".5" y=".5" width="${this.w - 1}" height="${this.h - 1}" rx="14" fill="${t.bg}" stroke="${t.border}"/>${body}</svg>\n`;
  }
}
