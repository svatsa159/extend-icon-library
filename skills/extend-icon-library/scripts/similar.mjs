// "Not a copy" gate: rendered overlap of a new icon with every icon in the library, and optionally with the
// same object in other libraries. Models have popular icon sets memorised and can reproduce one without
// noticing; this catches it.
// Run it as: node --expose-gc --max-old-space-size=512 similar.mjs ... (the flags keep memory flat on big libraries)
// usage: node similar.mjs <library> <variant> <icon.svg>... [--same lib:variant:name,...] [--dir <svg folder>] [--top 5] [--calibrate N]
// Overlap is IoU of the ink at 64px, best over shifts of up to 2px.
//   --same: icons of the SAME object (the library's own, other libraries'): overlap >= 0.80 FAILs (a copy).
//   every icon in the library: >= 0.98 FAILs (renders the same); 0.80-0.98 WARNs (put them on a lineup and look).
//   Those are the defaults; a library's own file can set its own under "copyCheck".
// The thresholds differ because real icons share shapes: 19-58% of a library's own icons overlap another,
// unrelated icon by >= 0.80, and up to 16% (solid sets) by >= 0.95 (see --calibrate and each library's file in libraries/).
// Same-object overlap of 0.80 is a copy: a reproduced Lucide microwave scored 0.85, a reproduced Tabler fridge 1.00.
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { CACHE, COPY_CHECK, getLibrary, iconName, libraryVersion, listIcons, parseArgs } from "./libs.mjs";
import { colorize } from "./render.mjs";

const N = 64, SHIFT = 2, BYTES = (N * N) / 8, BATCH = 200;
// 1-bit ink mask, packed: 512 bytes per icon, so a whole library stays small in memory and on disk
function mask(svg) {
  const img = new Resvg(colorize(svg, "#000"), { fitTo: { mode: "width", value: N }, font: { loadSystemFonts: false } }).render();
  const px = img.pixels, m = new Uint8Array(BYTES);
  for (let i = 0; i < N * N && i * 4 < px.length; i++) if (px[i * 4 + 3] > 127) m[i >> 3] |= 1 << (i & 7);
  return m;
}
const bit = (m, x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : (m[(y * N + x) >> 3] >> ((y * N + x) & 7)) & 1);
function overlap(a, b, dx, dy) {
  let inter = 0, uni = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const p = bit(a, x, y), q = bit(b, x + dx, y + dy);
    inter += p & q; uni += p | q;
  }
  return uni ? inter / uni : 0;
}
// best IoU over small shifts; shifts are only tried when the unshifted overlap is already notable
function iou(a, b) {
  let best = overlap(a, b, 0, 0);
  if (best < 0.3) return best;
  for (let dy = -SHIFT; dy <= SHIFT; dy++) for (let dx = -SHIFT; dx <= SHIFT; dx++) if (dx || dy) best = Math.max(best, overlap(a, b, dx, dy));
  return best;
}
// Library masks are built in batches and appended to the cache, with a GC pause between batches,
// so memory stays flat however big the library is (resvg's native buffers are freed by GC).
async function libraryMasks({ library, variant, dir, max }) {
  const id = (max ? `test${max}-` : "") + (dir ? `dir-${dir.replace(/[^a-z0-9]+/gi, "_")}` : `${getLibrary(library).key}@${libraryVersion(library)}-${variant ?? getLibrary(library).defaultVariant}`);
  const file = join(CACHE, "masks", `${id}${dir ? "" : `-${getLibrary(library).stamp}`}.bits`), names = `${file}.json`;
  if (!(existsSync(file) && existsSync(names))) {
    const icons = (await listIcons({ library, variant, dir })).slice(0, max ? Number(max) : undefined);
    mkdirSync(join(CACHE, "masks"), { recursive: true });
    writeFileSync(file, Buffer.alloc(0));
    for (let i = 0; i < icons.length; i += BATCH) {
      const chunk = icons.slice(i, i + BATCH).map(({ file: f }) => Buffer.from(mask(readFileSync(f, "utf8"))));
      appendFileSync(file, Buffer.concat(chunk));
      if (globalThis.gc) globalThis.gc();
      await new Promise((r) => setImmediate(r));
    }
    writeFileSync(names, JSON.stringify(icons.map((x) => x.name)));
  }
  const buf = readFileSync(file), list = JSON.parse(readFileSync(names, "utf8"));
  return list.map((name, i) => ({ name, m: new Uint8Array(buf.buffer, buf.byteOffset + i * BYTES, BYTES) }));
}

const { pos, opt } = parseArgs(process.argv.slice(2));
const [library, variant, ...files] = pos;
if (!files.length && !opt.calibrate) { console.error("usage: node similar.mjs <library> <variant> <icon.svg>... [--same lib:variant:name,...] [--dir folder] [--calibrate N]"); process.exit(1); }
const lib = await libraryMasks({ library, variant, dir: opt.dir, max: opt.max });
if (opt.calibrate) {
  // closest-match overlap of real icons with the rest of their own library: the base rate for the gate
  const step = Math.max(1, Math.floor(lib.length / Number(opt.calibrate)));
  const vals = [];
  for (let i = 0; i < lib.length; i += step) {
    let best = 0;
    const stem = lib[i].name.replace(/-(off|fill|filled|outline)$/, "");
    for (let j = 0; j < lib.length; j++) if (j !== i && !lib[j].name.startsWith(stem) && !stem.startsWith(lib[j].name)) best = Math.max(best, iou(lib[i].m, lib[j].m));
    vals.push(best);
  }
  vals.sort((a, b) => a - b);
  const q = (p) => vals[Math.round(p * (vals.length - 1))].toFixed(2);
  const over = (t) => ((vals.filter((v) => v >= t).length / vals.length) * 100).toFixed(1);
  console.log(JSON.stringify({ library, variant: variant ?? "default", sampled: vals.length, p50: q(0.5), p90: q(0.9), p95: q(0.95), p99: q(0.99), pctAt060: over(0.6), pctAt080: over(0.8), pctAt095: over(0.95) }));
  process.exit(0);
}
const also = [];
for (const spec of String(opt.same ?? opt.also ?? "").split(",").filter(Boolean)) {
  const [l, v, n] = spec.split(":");
  const icon = (await listIcons({ library: l, variant: v || undefined })).find((i) => i.name === n);
  if (!icon) { console.error(`--same: ${spec} not found (give it as lib:variant:name; find.mjs lists names)`); process.exit(1); }
  also.push({ name: `${l}/${n}`, m: mask(readFileSync(icon.file, "utf8")) });
}
let worst = "PASS";
const limits = opt.dir ? COPY_CHECK : getLibrary(library).copyCheck;
const report = {};
const rank = { PASS: 0, WARN: 1, FAIL: 2 };
for (const f of files) {
  const m = mask(readFileSync(f, "utf8"));
  const libTop = lib.map((o) => ({ name: o.name, iou: iou(m, o.m) })).sort((a, b) => b.iou - a.iou).slice(0, Number(opt.top ?? 5));
  const sameTop = also.map((o) => ({ name: o.name, iou: iou(m, o.m) })).sort((a, b) => b.iou - a.iou);
  let level = libTop[0].iou >= limits.anyIconFail ? "FAIL" : libTop[0].iou >= limits.anyIconWarn ? "WARN" : "PASS";
  if (sameTop[0]?.iou >= limits.sameObjectFail) level = "FAIL";
  if (rank[level] > rank[worst]) worst = level;
  report[f] = { level, library: libTop, same: sameTop };
  if (!opt.json) {
    console.log(`${level.padEnd(4)}  ${iconName(f).padEnd(24)} closest in library: ${libTop.map((t) => `${t.name} ${t.iou.toFixed(2)}`).join(" · ")}`);
    if (sameTop.length) console.log(`      ${"".padEnd(24)} same object:        ${sameTop.map((t) => `${t.name} ${t.iou.toFixed(2)}`).join(" · ")}`);
  }
}
if (opt.json) console.log(JSON.stringify(report, null, 2));
else console.log(worst === "FAIL" ? "\nFAIL: an icon is (nearly) a copy of an existing one. Draw it again from the object, not from memory." : worst === "WARN" ? "\nWARN: high overlap. Put the closest icons on a lineup and make sure it's a new drawing." : "\nPASS: no icon is a copy.");
process.exit(worst === "FAIL" ? 1 : 0);
