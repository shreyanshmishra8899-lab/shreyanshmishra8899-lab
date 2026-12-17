import * as si from 'simple-icons';

// Simple line icons (24x24, stroke only) for brands simple-icons doesn't have.
const LINE = {
  database: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
  mail: 'M3 6h18v12H3zM3 7l9 7 9-7',
  linkedin: 'M4 4h16v16H4zM8 10.5V17M8 7.2v.1M12 17v-6.5M12 13.5c0-2 1.4-3 3-3s2.5 1 2.5 3V17',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16',
};

// Returns an SVG fragment drawing the icon inside a size x size box at (x, y).
export function icon(def, x, y, size, color) {
  const s = size / 24;
  if (def.icon && si[def.icon]) {
    return `<path transform="translate(${x} ${y}) scale(${+s.toFixed(3)})" fill="${color}" d="${si[def.icon].path}"/>`;
  }
  const d = LINE[def.fallback || 'code'];
  return `<path transform="translate(${x} ${y}) scale(${+s.toFixed(3)})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
}
