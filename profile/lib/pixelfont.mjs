// 5x7 pixel font. Each glyph = 7 rows of 5 chars (X = lit square).
const G = {
  A: '.XXX. X...X X...X XXXXX X...X X...X X...X', B: 'XXXX. X...X X...X XXXX. X...X X...X XXXX.',
  C: '.XXXX X.... X.... X.... X.... X.... .XXXX', D: 'XXXX. X...X X...X X...X X...X X...X XXXX.',
  E: 'XXXXX X.... X.... XXXX. X.... X.... XXXXX', F: 'XXXXX X.... X.... XXXX. X.... X.... X....',
  G: '.XXXX X.... X.... X..XX X...X X...X .XXXX', H: 'X...X X...X X...X XXXXX X...X X...X X...X',
  I: 'XXXXX ..X.. ..X.. ..X.. ..X.. ..X.. XXXXX', J: '..XXX ...X. ...X. ...X. ...X. X..X. .XX..',
  K: 'X...X X..X. X.X.. XX... X.X.. X..X. X...X', L: 'X.... X.... X.... X.... X.... X.... XXXXX',
  M: 'X...X XX.XX X.X.X X.X.X X...X X...X X...X', N: 'X...X XX..X X.X.X X..XX X...X X...X X...X',
  O: '.XXX. X...X X...X X...X X...X X...X .XXX.', P: 'XXXX. X...X X...X XXXX. X.... X.... X....',
  Q: '.XXX. X...X X...X X...X X.X.X X..X. .XX.X', R: 'XXXX. X...X X...X XXXX. X.X.. X..X. X...X',
  S: '.XXXX X.... X.... .XXX. ....X ....X XXXX.', T: 'XXXXX ..X.. ..X.. ..X.. ..X.. ..X.. ..X..',
  U: 'X...X X...X X...X X...X X...X X...X .XXX.', V: 'X...X X...X X...X X...X X...X .X.X. ..X..',
  W: 'X...X X...X X...X X.X.X X.X.X XX.XX X...X', X: 'X...X X...X .X.X. ..X.. .X.X. X...X X...X',
  Y: 'X...X X...X .X.X. ..X.. ..X.. ..X.. ..X..', Z: 'XXXXX ....X ...X. ..X.. .X... X.... XXXXX',
  0: '.XXX. X...X X..XX X.X.X XX..X X...X .XXX.', 1: '..X.. .XX.. ..X.. ..X.. ..X.. ..X.. .XXX.',
  2: '.XXX. X...X ....X ...X. ..X.. .X... XXXXX', 3: 'XXXX. ....X ....X .XXX. ....X ....X XXXX.',
  4: '...X. ..XX. .X.X. X..X. XXXXX ...X. ...X.', 5: 'XXXXX X.... XXXX. ....X ....X X...X .XXX.',
  6: '.XXX. X.... X.... XXXX. X...X X...X .XXX.', 7: 'XXXXX ....X ...X. ..X.. .X... .X... .X...',
  8: '.XXX. X...X X...X .XXX. X...X X...X .XXX.', 9: '.XXX. X...X X...X .XXXX ....X ....X .XXX.',
  '-': '..... ..... ..... XXXXX ..... ..... .....', '.': '..... ..... ..... ..... ..... .XX.. .XX..',
  _: '..... ..... ..... ..... ..... ..... XXXXX', ' ': '..... ..... ..... ..... ..... ..... .....',
};

// Returns { cols, rows: 7, lit: Set of "col,row" } for the text.
export function layoutText(text) {
  const chars = [...text.toUpperCase()].filter((c) => G[c]);
  const lit = new Set();
  chars.forEach((c, i) => G[c].split(' ').forEach((row, r) => [...row].forEach((v, k) => { if (v === 'X') lit.add(`${i * 6 + k},${r}`); })));
  return { cols: Math.max(0, chars.length * 6 - 1), rows: 7, lit };
}
