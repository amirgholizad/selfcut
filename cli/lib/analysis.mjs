/** Number-crunching for reference videos. No file access, so it can be unit-tested. */

const hex = (r, g, b) => `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

/**
 * The main colours in some RGB pixels, most common first, and the strongest accents.
 * Counts pixels in coarse bins, then merges bins that look alike.
 */
export const palette = (rgb, max = 8) => {
  const bins = new Map();
  let total = 0;
  for (let i = 0; i + 2 < rgb.length; i += 3) {
    const key = ((rgb[i] >> 4) << 8) | ((rgb[i + 1] >> 4) << 4) | (rgb[i + 2] >> 4);
    const b = bins.get(key) ?? [0, 0, 0, 0];
    b[0] += rgb[i];
    b[1] += rgb[i + 1];
    b[2] += rgb[i + 2];
    b[3] += 1;
    bins.set(key, b);
    total += 1;
  }
  if (!total) return {main: [], accents: []};
  // most common bins come first, so groups end up in rough order of size
  const groups = [];
  for (const [r, g, b, n] of [...bins.values()].sort((x, y) => y[3] - x[3])) {
    const c = [r / n, g / n, b / n];
    const near = groups.find((k) => Math.hypot(k.sum[0] / k.n - c[0], k.sum[1] / k.n - c[1], k.sum[2] / k.n - c[2]) < 38);
    if (near) {
      near.sum[0] += r;
      near.sum[1] += g;
      near.sum[2] += b;
      near.n += n;
    } else {
      groups.push({sum: [r, g, b], n});
    }
  }
  groups.sort((a, b) => b.n - a.n);
  const colors = groups.map((k) => {
    const c = k.sum.map((v) => v / k.n);
    return {hex: hex(...c), share: Math.round((k.n / total) * 10000) / 10000, vivid: (Math.max(...c) - Math.min(...c)) / 255};
  });
  const plain = ({hex: h, share}) => ({hex: h, share});
  return {
    main: colors.slice(0, max).map(plain),
    // strong colours cover little of the frame, so they'd never make the main list
    accents: colors
      .filter((c) => c.vivid > 0.45 && c.share > 0.0003)
      .slice(0, 5)
      .map(plain),
  };
};

/**
 * Brightness of every grayscale frame, how much each differs from the one
 * before (`step`), and how much the picture changes across a window around it
 * (`change`). The window is what makes soft dissolves visible, not just cuts.
 */
export const measure = (gray, size, reach = 3) => {
  const frames = Math.floor(gray.length / size);
  const diff = (a, b) => {
    let d = 0;
    for (let i = 0; i < size; i++) d += Math.abs(gray[a * size + i] - gray[b * size + i]);
    return d / size / 255;
  };
  const light = [];
  const step = [];
  const change = [];
  for (let f = 0; f < frames; f++) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += gray[f * size + i];
    light.push(sum / size / 255);
    step.push(f ? diff(f - 1, f) : 0);
    change.push(diff(Math.max(0, f - reach), Math.min(frames - 1, f + reach)));
  }
  return {light, step, change};
};

const median = (list) => {
  const s = [...list].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : 0;
};
const round = (n, k = 100) => Math.round(n * k) / k;

/**
 * Splits a video into beats: stretches between moments where the whole picture
 * changes (cuts, whips, flashes, dissolves). Approximate: small text swaps on
 * the same background can be missed, so read it next to the contact sheets.
 */
export const findBeats = ({light, step, change}, fps, duration, minGap = 0.8) => {
  const limit = Math.max(0.006, median(change) * 1.8);
  const gap = Math.round(minGap * fps);
  const peaks = [];
  for (let i = 1; i < change.length - 1; i++) {
    if (change[i] < limit) continue;
    let top = true;
    for (let j = Math.max(0, i - gap); top && j <= Math.min(change.length - 1, i + gap); j++) {
      if (change[j] > change[i] || (change[j] === change[i] && j < i)) top = false;
    }
    if (top) peaks.push(i / fps);
  }
  const edges = [0, ...peaks.filter((p) => p >= minGap / 2 && p <= duration - minGap / 2), duration];
  const beats = edges.slice(0, -1).map((from, i) => {
    const to = edges[i + 1];
    const part = light.slice(Math.round(from * fps), Math.max(Math.round(from * fps) + 1, Math.round(to * fps)));
    const mean = part.reduce((a, b) => a + b, 0) / Math.max(1, part.length);
    return {from: round(from), to: round(to), seconds: round(to - from), background: mean < 0.45 ? 'dark' : 'light'};
  });
  const lengths = beats.map((b) => b.seconds);
  return {
    beats,
    pacing: {
      beats: beats.length,
      averageSeconds: round(lengths.reduce((a, b) => a + b, 0) / lengths.length),
      medianSeconds: round(median(lengths)),
      shortestSeconds: Math.min(...lengths),
      longestSeconds: Math.max(...lengths),
      // how much of the video has visible movement, frame to frame
      movingShare: round(step.slice(1).filter((c) => c > 0.0008).length / Math.max(1, step.length - 1)),
    },
  };
};
