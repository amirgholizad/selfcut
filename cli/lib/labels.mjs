/**
 * Timestamps for contact sheets, drawn with a tiny built-in pixel font because
 * many ffmpeg builds come without a text filter.
 */
const FONT = {
  0: '01110 10001 10011 10101 11001 10001 01110',
  1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00110 01000 10000 11111',
  3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010',
  5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110',
  7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110',
  9: '01110 10001 10001 01111 00001 00010 01100',
  '.': '00000 00000 00000 00000 00000 01100 01100',
  s: '00000 00000 01111 10000 01110 00001 11110',
  ' ': '00000 00000 00000 00000 00000 00000 00000',
};
const SCALE = 2;
const CHARS = 7;
export const LABEL = {width: (CHARS * 6 + 3) * SCALE, height: 11 * SCALE};

/** Raw rgb24 frames, one label per time: white on black. */
export const labelFrames = (seconds) => {
  const {width, height} = LABEL;
  const out = Buffer.alloc(width * height * 3 * seconds.length);
  seconds.forEach((sec, n) => {
    const text = `${sec.toFixed(2)}s`.padStart(CHARS).slice(-CHARS);
    [...text].forEach((ch, c) => {
      FONT[ch].split(' ').forEach((row, y) => {
        [...row].forEach((bit, x) => {
          if (bit !== '1') return;
          for (let dy = 0; dy < SCALE; dy++) {
            const px = (2 + c * 6 + x) * SCALE;
            const py = (2 + y) * SCALE + dy;
            const at = (n * width * height + py * width + px) * 3;
            out.fill(255, at, at + SCALE * 3);
          }
        });
      });
    });
  });
  return out;
};
