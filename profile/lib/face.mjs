import sharp from 'sharp';

// Crops the photo to the face and reduces it to an N x N grid.
// Each cell: null = plain background, else lum in 0..1 (0 dark .. 1 bright) of the subject.
export async function faceGrid(photoPath, crop, N = 40) {
  const S = N * 4;
  const { data } = await sharp(photoPath).extract(crop).resize(S, S, { fit: 'cover' }).greyscale().raw().toBuffer({ resolveWithObject: true });
  // Flood fill the near-white background from the border.
  const bg = new Uint8Array(S * S), stack = [];
  const push = (x, y) => { const i = y * S + x; if (!bg[i] && data[i] > 236) { bg[i] = 1; stack.push(i); } };
  for (let k = 0; k < S; k++) { push(k, 0); push(k, S - 1); push(0, k); push(S - 1, k); }
  while (stack.length) {
    const i = stack.pop(), x = i % S, y = (i / S) | 0;
    if (x > 0) push(x - 1, y); if (x < S - 1) push(x + 1, y); if (y > 0) push(x, y - 1); if (y < S - 1) push(x, y + 1);
  }
  const cells = [], lums = [];
  for (let cy = 0; cy < N; cy++) for (let cx = 0; cx < N; cx++) {
    let n = 0, sum = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const i = (cy * 4 + y) * S + cx * 4 + x; if (!bg[i]) { n++; sum += data[i]; } }
    if (n < 8) cells.push(null); else { const l = sum / n; cells.push(l); lums.push(l); }
  }
  // Stretch contrast over the subject so all shades get used.
  lums.sort((a, b) => a - b);
  const lo = lums[Math.floor(lums.length * 0.03)] ?? 0, hi = lums[Math.floor(lums.length * 0.97)] ?? 255;
  return cells.map((l) => (l === null ? null : Math.min(1, Math.max(0, (l - lo) / Math.max(1, hi - lo)))));
}
