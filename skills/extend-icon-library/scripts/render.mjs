// Rendering and measuring shared by profile, check and sheet.
import { Resvg } from "@resvg/resvg-js";

export const RASTER = 192; // measure at 8x a 24px icon

// Forces a colour onto currentColor icons (and on icons that set no fill at all, like Material's).
export function colorize(svg, color) {
  let s = svg.replace(/currentColor/g, color);
  s = s.replace(/<svg\b[^>]*>/s, (tag) => (/\sfill="/.test(tag) ? tag : tag.replace(/^<svg/, `<svg fill="${color}"`)));
  return s;
}

export function renderPng(svg, width, { color = "#000", background } = {}) {
  return new Resvg(colorize(svg, color), { fitTo: { mode: "width", value: width }, font: { loadSystemFonts: false }, ...(background && { background }) }).render().asPng();
}

// Ink metrics as fractions of the canvas. weight24 = average line thickness in px when shown at 24px.
export function measure(svg) {
  const img = new Resvg(colorize(svg, "#000"), { fitTo: { mode: "width", value: RASTER }, font: { loadSystemFonts: false } }).render();
  const { width: W, height: H, pixels } = img;
  const alpha = new Float32Array(W * H);
  let ink = 0, mx = 0, my = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let i = 0; i < W * H; i++) {
    const a = pixels[i * 4 + 3] / 255;
    alpha[i] = a;
    if (!a) continue;
    const x = i % W, y = (i / W) | 0;
    ink += a; mx += a * x; my += a * y;
    if (a > 0.25) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
  let area = 0, edge = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (alpha[y * W + x] <= 0.5) continue;
    area++;
    const out = (xx, yy) => xx < 0 || yy < 0 || xx >= W || yy >= H || alpha[yy * W + xx] <= 0.5;
    if (out(x - 1, y) || out(x + 1, y) || out(x, y - 1) || out(x, y + 1)) edge++;
  }
  if (x1 < 0) return null;
  const bw = (x1 - x0 + 1) / W, bh = (y1 - y0 + 1) / H;
  return {
    coverage: ink / (W * H),
    bboxW: bw, bboxH: bh, maxSide: Math.max(bw, bh),
    margin: Math.min(x0 / W, y0 / H, (W - 1 - x1) / W, (H - 1 - y1) / H),
    centerDx: mx / ink / W - 0.5, centerDy: my / ink / H - 0.5,
    weight24: edge ? ((2 * area) / edge) * (24 / W) : 0,
  };
}

export const METRICS = ["coverage", "maxSide", "margin", "weight24", "centerDx", "centerDy"];

export function percentile(values, p) {
  const s = values.slice().sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.round(p * (s.length - 1))))];
}

// Where value sits in a sorted sample, 0..1.
export function rank(values, v) {
  const s = values.slice().sort((a, b) => a - b);
  let i = 0;
  while (i < s.length && s[i] < v) i++;
  return i / s.length;
}
