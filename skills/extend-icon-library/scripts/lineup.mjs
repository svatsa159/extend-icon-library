// Renders new icons among real icons of the library, the way they will be seen.
// usage: node lineup.mjs <out.png> <library> <variant> [--new a.svg,b.svg] --neighbors name1,name2,...
//          [--dir <svg folder>] [--px 24] [--big 112] [--cols 8] [--dark] [--blind] [--title "text"] [--seed 7]
// Top: a toolbar strip at true display size (1x and 2x). Below: one tile per icon, large, then the display
// size enlarged with hard pixels, then its name. New icons are marked NEW unless --blind (then they are
// mixed in by a seeded shuffle and unlabelled, and the answer is printed to the terminal).
// Without --new it shows the library's own icons only: use that to look at what find.mjs matched.
import { readFileSync } from "node:fs";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { iconName, listIcons, parseArgs, UsageError } from "./libs.mjs";
import { renderPng } from "./render.mjs";

const { pos, opt } = parseArgs(process.argv.slice(2));
const [out, library, variant] = pos;
if (!out || (!opt.new && !opt.neighbors)) {
  console.error("usage: node lineup.mjs <out.png> <library> <variant> [--new a.svg,b.svg] --neighbors n1,n2 [--px 24] [--big 112] [--cols 8] [--dark] [--blind] [--title t]");
  process.exit(1);
}
const px = Number(opt.px ?? 24);
const theme = opt.dark
  ? { sheet: "#1b1b1d", tile: "#111113", ink: "#f2f2f2", label: "#9a9aa0", accent: "#ff8a3d" }
  : { sheet: "#ececee", tile: "#ffffff", ink: "#111111", label: "#666", accent: "#e0560b" };

const icons = await listIcons({ library, variant, dir: opt.dir });
const byName = new Map(icons.map((i) => [i.name, i.file]));
const neighbours = String(opt.neighbors ?? "").split(",").filter(Boolean).map((n) => {
  if (!byName.has(n)) throw new UsageError(`"${n}" is not in ${library} ${variant ?? ""}. Use find.mjs to get exact names.`);
  return { name: n, file: byName.get(n), isNew: false };
});
const fresh = opt.new ? String(opt.new).split(",").map((f) => ({ name: iconName(f), file: f, isNew: true })) : [];

let items;
if (opt.blind) {
  let s = Number(opt.seed ?? 7);
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  items = [...neighbours, ...fresh].map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  console.log(`answer: ${items.map((x, i) => (x.isNew ? `#${i + 1} ${x.name}` : null)).filter(Boolean).join(", ")}`);
} else {
  const mid = Math.ceil(neighbours.length / 2);
  items = [...neighbours.slice(0, mid), ...fresh, ...neighbours.slice(mid)];
}

// --big 480 makes each tile large enough to judge joints and corners
const BIG = Number(opt.big ?? 112), PAD = 10, LABEL = 18, zoom = Math.max(2, Math.floor(BIG / px / 1.5));
const cols = Math.min(items.length, Number(opt.cols ?? 8));
const tileW = Math.max(BIG, px * zoom) + PAD * 2;
const tileH = BIG + px * zoom + LABEL + PAD * 4;
const titleH = opt.title ? 34 : 0;
const stripH = px * 3 + PAD * 3;
const W = Math.max(cols * tileW, items.length * px * 2.2 * 2 + PAD * 4, opt.title ? String(opt.title).length * 8.6 + PAD * 4 : 0);
const rows = Math.ceil(items.length / cols);
const H = titleH + stripH + rows * tileH + PAD;

const svgs = items.map((x) => readFileSync(x.file, "utf8"));
const comps = [];
// toolbar strip: 1x then 2x, icons spaced like a real toolbar
const gap = Math.round(px * 1.2);
svgs.forEach((s, i) => {
  comps.push({ input: renderPng(s, px, { color: theme.ink }), left: PAD * 2 + i * (px + gap), top: titleH + PAD });
  comps.push({ input: renderPng(s, px * 2, { color: theme.ink }), left: PAD * 2 + i * (px * 2 + gap * 2), top: titleH + PAD * 2 + px });
});
const labels = [];
for (let i = 0; i < items.length; i++) {
  const x = (i % cols) * tileW, y = titleH + stripH + Math.floor(i / cols) * tileH;
  const tile = await sharp({ create: { width: tileW - 4, height: tileH - 4, channels: 4, background: theme.tile } }).png().toBuffer();
  comps.push({ input: tile, left: x + 2, top: y + 2 });
  comps.push({ input: renderPng(svgs[i], BIG, { color: theme.ink }), left: x + PAD, top: y + PAD });
  const small = await sharp(renderPng(svgs[i], px, { color: theme.ink, background: theme.tile })).resize({ width: px * zoom, kernel: "nearest" }).toBuffer();
  comps.push({ input: small, left: x + PAD, top: y + BIG + PAD * 2 });
  const name = opt.blind ? `#${i + 1}` : items[i].name.length > 18 ? `${items[i].name.slice(0, 17)}…` : items[i].name;
  const fill = items[i].isNew && !opt.blind ? theme.accent : theme.label;
  labels.push(`<text x="${x + PAD}" y="${y + tileH - PAD - 2}" fill="${fill}" font-weight="${items[i].isNew && !opt.blind ? 700 : 400}">${items[i].isNew && !opt.blind ? "NEW " : ""}${name.replace(/[<&]/g, "")}</text>`);
}
if (opt.title) labels.push(`<text x="${PAD * 2}" y="${PAD + 16}" fill="${theme.ink}" font-size="15" font-weight="700">${String(opt.title).replace(/[<&]/g, "")}</text>`);
const labelLayer = new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Helvetica, Arial, sans-serif" font-size="12">${labels.join("")}</svg>`).render().asPng();
comps.push({ input: labelLayer, left: 0, top: 0 });
await sharp({ create: { width: Math.ceil(W), height: Math.ceil(H), channels: 3, background: theme.sheet } }).composite(comps).png().toFile(out);
console.log(`wrote ${out}`);
