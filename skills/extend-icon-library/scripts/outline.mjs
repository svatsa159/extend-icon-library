// Turns a skeleton drawing into filled outlines, the way fill-built libraries (Phosphor, Material Symbols)
// and solid variants ship their icons.
// usage: node outline.mjs <skeleton.svg> <out.svg> [--precision 2]
//
// Skeleton rules (draw it in the library's own viewBox and units):
//   - an element with a stroke (own or inherited from <svg>) is expanded at its stroke-width, caps and joins
//   - an element with fill="currentColor" (own or inherited, and no fill="none") is added as a shape
//   - data-cut="true" subtracts the element (stroked cut = a gap of that width; filled cut = a hole)
//   - opacity="…" puts the element on its own layer (Phosphor duotone's opacity="0.2" body)
// Shapes on one layer are unioned into one path; layers are written in order of first appearance.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseArgs } from "./libs.mjs";

const require = createRequire(import.meta.url);
const paper = require("paper");
const { PaperOffset } = require("paperjs-offset");

const attrsOf = (s) => Object.fromEntries([...s.matchAll(/([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
const nums = (s) => (s ?? "").trim().split(/[\s,]+/).filter(Boolean).map(Number);

function shapeOf(tag, a) {
  const P = paper;
  switch (tag) {
    case "path": return new P.CompoundPath(a.d);
    case "circle": return new P.Path.Circle(new P.Point(+a.cx || 0, +a.cy || 0), +a.r);
    case "ellipse": return new P.Path.Ellipse({ center: [+a.cx || 0, +a.cy || 0], radius: [+a.rx, +a.ry] });
    case "rect": {
      const rx = +(a.rx ?? a.ry ?? 0), ry = +(a.ry ?? a.rx ?? 0);
      return new P.Path.Rectangle({ rectangle: new P.Rectangle(+a.x || 0, +a.y || 0, +a.width, +a.height), radius: new P.Size(rx, ry) });
    }
    case "line": return new P.Path.Line(new P.Point(+a.x1 || 0, +a.y1 || 0), new P.Point(+a.x2 || 0, +a.y2 || 0));
    case "polyline": case "polygon": {
      const n = nums(a.points), pts = [];
      for (let i = 0; i < n.length; i += 2) pts.push(new P.Point(n[i], n[i + 1]));
      return new P.Path({ segments: pts, closed: tag === "polygon" });
    }
    default: return null;
  }
}

export function outlineSvg(src, precision = 2) {
  const root = src.match(/<svg\b[^>]*>/s)[0];
  const ra = attrsOf(root);
  const vb = nums(ra.viewBox);
  paper.setup(new paper.Size(vb[2], vb[3]));
  const layers = new Map(); // opacity -> { add: Item|null, cut: Item|null }
  const body = src.slice(src.indexOf(root) + root.length);
  for (const m of body.matchAll(/<(path|circle|ellipse|rect|line|polyline|polygon)\b([^>]*?)\/?>/g)) {
    const a = attrsOf(m[2]);
    const shape = shapeOf(m[1], a);
    if (!shape) continue;
    const stroke = a.stroke ?? ra.stroke;
    const width = +(a["stroke-width"] ?? ra["stroke-width"] ?? 0);
    const fill = a.fill ?? ra.fill ?? (stroke ? "none" : "currentColor");
    const parts = [];
    if (fill !== "none") parts.push(shape.clone());
    if (stroke && stroke !== "none" && width > 0) {
      parts.push(PaperOffset.offsetStroke(shape, width / 2, {
        cap: a["stroke-linecap"] ?? ra["stroke-linecap"] ?? "butt",
        join: a["stroke-linejoin"] ?? ra["stroke-linejoin"] ?? "miter",
        limit: 4,
      }));
    }
    const key = a.opacity ?? a["fill-opacity"] ?? "1";
    if (!layers.has(key)) layers.set(key, { add: null, cut: null });
    const L = layers.get(key);
    const slot = a["data-cut"] === "true" ? "cut" : "add";
    for (const p of parts) L[slot] = L[slot] ? L[slot].unite(p) : p;
  }
  const out = [];
  for (const [op, L] of layers) {
    if (!L.add) continue;
    let g = L.add;
    if (L.cut) g = g.subtract(L.cut);
    // light layers are kept whole under the main one, as Phosphor duotone ships them
    const d = g.getPathData(null, precision);
    out.push(`<path${op !== "1" ? ` opacity="${op}"` : ""} d="${d}"/>`);
  }
  // layer order: light layers behind the main one, as duotone libraries draw them
  out.sort((x, y) => (y.includes("opacity=") ? 1 : 0) - (x.includes("opacity=") ? 1 : 0));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ra.viewBox}" fill="currentColor">${out.join("")}</svg>\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  if (pos.length < 2) { console.error("usage: node outline.mjs <skeleton.svg> <out.svg> [--precision 2]"); process.exit(1); }
  writeFileSync(pos[1], outlineSvg(readFileSync(pos[0], "utf8"), Number(opt.precision ?? 2)));
  console.log(`wrote ${pos[1]}`);
}
