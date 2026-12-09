// "Spot the fake": 13 real Heroicons + 3 icons Heroicons doesn't have, drawn with this skill.
// Renders real files only. usage: node spot-the-fake.mjs <new-icons-dir> <out-dir>
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import sharp from "sharp";
import { listIcons } from "./libs.mjs";

const [newDir, out] = process.argv.slice(2);
const REAL = ["camera", "video-camera", "tv", "printer", "calculator", "trash", "cake", "device-phone-mobile", "computer-desktop", "briefcase", "shopping-bag", "light-bulb", "truck"];
const NEW = ["cctv-camera", "tiffin-carrier", "receipt-printer"];
const lib = new Map((await listIcons({ library: "heroicons", variant: "outline" })).map((i) => [i.name, i.file]));
let items = [...REAL.map((n) => ({ n, f: lib.get(n), fake: false })), ...NEW.map((n) => ({ n, f: join(newDir, `${n}.svg`), fake: true }))];
let s = 11; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
items = items.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

const THEMES = {
  light: { bg: "#f6f5f2", tile: "#ffffff", ink: "#16161a", sub: "#6b6b73", hit: "#e0560b" },
  dark: { bg: "#111113", tile: "#1c1c20", ink: "#f2f2f2", sub: "#9a9aa3", hit: "#ff8a3d" },
};
const svgOf = (f, color) => readFileSync(f, "utf8").replace(/currentColor/g, color);
const png = (svg, w) => new Resvg(svg, { fitTo: { mode: "width", value: w }, font: { loadSystemFonts: false } }).render().asPng();
const text = (W, H, parts) => new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif">${parts}</svg>`).render().asPng();

async function render({ W, H, theme, answer, file }) {
  const t = THEMES[theme];
  const cols = 4, rows = 4, head = W > H ? 170 : 220, foot = 70;
  const cell = Math.min((W - 120) / cols, (H - head - foot) / rows);
  const gx = (W - cell * cols) / 2, gy = head;
  const icon = Math.round(cell * 0.46);
  const comps = [];
  for (let i = 0; i < items.length; i++) {
    const x = gx + (i % cols) * cell, y = gy + Math.floor(i / cols) * cell;
    const it = items[i], hit = answer && it.fake;
    const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="${cell - 16}" height="${cell - 16}"><rect x="1.5" y="1.5" width="${cell - 19}" height="${cell - 19}" rx="22" fill="${t.tile}" stroke="${hit ? t.hit : "none"}" stroke-width="${hit ? 5 : 0}"/></svg>`;
    comps.push({ input: png(tile, cell - 16), left: Math.round(x + 8), top: Math.round(y + 8) });
    comps.push({ input: png(svgOf(it.f, answer && !it.fake ? t.sub : t.ink), icon), left: Math.round(x + (cell - icon) / 2), top: Math.round(y + (cell - icon) / 2 - (answer ? 10 : 0)) });
    if (answer) comps.push({ input: text(cell, 30, `<text x="${cell / 2}" y="22" text-anchor="middle" font-size="17" fill="${hit ? t.hit : t.sub}" font-weight="${hit ? 700 : 400}">${hit ? "drawn by the skill" : it.n}</text>`), left: Math.round(x), top: Math.round(y + cell - 52) });
  }
  const title = answer ? "The 3 that Heroicons doesn't have" : "13 of these are real Heroicons. 3 aren't.";
  const sub = answer ? "CCTV camera, tiffin carrier and receipt printer, drawn by an agent with the extend-icon-library skill" : "An agent drew the missing ones, in Heroicons' own style. Which are they?";
  comps.push({ input: text(W, head, `<text x="${W / 2}" y="${head * 0.45}" text-anchor="middle" font-size="${W > H ? 46 : 44}" font-weight="700" fill="${t.ink}">${title}</text><text x="${W / 2}" y="${head * 0.45 + 46}" text-anchor="middle" font-size="22" fill="${t.sub}">${sub}</text>`), left: 0, top: 0 });
  comps.push({ input: text(W, foot, `<text x="${W / 2}" y="40" text-anchor="middle" font-size="17" fill="${t.sub}">Heroicons v2.2 outline · 24px grid · stroke 1.5 · every icon rendered from its real SVG file</text>`), left: 0, top: H - foot });
  await sharp({ create: { width: W, height: H, channels: 3, background: t.bg } }).composite(comps).png().toFile(join(out, file));
  console.log("wrote", file);
}
for (const theme of ["light", "dark"]) for (const [W, H, tag] of [[1600, 900, "1600x900"], [1080, 1080, "1080x1080"]]) for (const answer of [false, true]) {
  await render({ W, H, theme, answer, file: `spot-the-fake-${answer ? "answer" : "question"}-${tag}-${theme}.png` });
}
