export const THEMES = {
  light: {
    name: 'light', bg: '#FBF3EC', border: '#EAD3CC', text: '#1E0B0C', text2: '#7A5E5A',
    ramp: ['#F1E2DD', '#F7C6BF', '#F08A80', '#E1141A', '#9A0B10'],
    sweep: '#F7C6BF',
  },
  dark: {
    name: 'dark', bg: '#140A0B', border: '#2E1A1C', text: '#FBF3EC', text2: '#A98F8B',
    ramp: ['#24100F', '#5A0D12', '#9A1218', '#E1141A', '#FF5A5E'],
    sweep: '#FF8F92',
  },
};

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();

// 7 shades (0 = empty .. 6 = fullest) interpolated from the 5-step ramp.
export function ramp7(ramp) {
  const out = [];
  for (let i = 0; i < 7; i++) {
    const t = (i * 4) / 6, a = Math.floor(t), b = Math.min(4, a + 1), f = t - a;
    const ca = hex(ramp[a]), cb = hex(ramp[b]);
    out.push(toHex(ca.map((v, k) => v + (cb[k] - v) * f)));
  }
  return out;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hashSeed = (s) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
