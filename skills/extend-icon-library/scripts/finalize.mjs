// Gives a drawn icon the library's own file wrapper and number precision.
// usage: node finalize.mjs <library> <variant> <in.svg> <out.svg> --name <icon-name> [--dir <svg folder> [--one-line]]
// The root <svg> tag is copied from the library's most common one (with the icon's name put into class names),
// the library's own boilerplate is added (its file's "write.firstChild"), and numbers are rounded to the
// library's precision. Child elements are kept as drawn: write them the way the neighbours' sources do.
import { readFileSync, writeFileSync } from "node:fs";
import svgpath from "svgpath";
import { getLibrary, parseArgs } from "./libs.mjs";
import { getProfile } from "./profile.mjs";

const round = (s, dec) => s.replace(/-?\d*\.\d+(?:e-?\d+)?/g, (n) => {
  const r = Number(Number(n).toFixed(dec));
  return (Object.is(r, -0) ? 0 : r).toString().replace(/^(-?)0\./, (_, sign) => `${sign}.`);
});

// How a library writes path data is in its own file ("write": { "paths": "abs" | "abs-commas" }; relative
// when it says nothing). Paths that came out of outline.mjs (paper.js syntax, with commas) are rewritten in
// that style so the source reads like the library's own, not only the render.
function restyle(d, style, dec) {
  const sp = svgpath(d);
  const out = (style === "abs" || style === "abs-commas" ? sp.abs() : sp.rel()).round(dec).toString();
  return style === "abs-commas" ? out.replace(/ (?=[-.\d])/g, ",").replace(/([a-zA-Z]),/g, "$1") : out;
}

export async function finalize({ library, variant, dir, svg, name, oneLine }) {
  const p = await getProfile({ library, variant, dir });
  // with --dir there is no library file to say how files are written: --one-line stands in for "oneLine"
  const lib = p.library === "custom" ? null : getLibrary(p.library), write = lib?.write ?? (oneLine ? { oneLine: true } : {});
  const style = write.paths ?? "rel", pathAttrs = lib?.variants[p.variant]?.pathAttrs;
  const inner = svg.replace(/^[\s\S]*?<svg\b[^>]*>/, "").replace(/<\/svg>\s*$/, "").trim()
    .replace(/\bd="([^"]*,[^"]*)"/g, (_, d) => `d="${restyle(d, style, p.maxDecimals)}"`)
    // a variant whose filled paths always carry the same attributes (Iconoir solid: evenodd rules) says so in its file
    .replace(/<path\b(?![^>]*fill-rule)(?=[^>]*\sd=)/g, (m) => (pathAttrs ? `${m} ${pathAttrs}` : m));
  const body = inner
    .replace(/\b(d|points)="([^"]*)"/g, (_, k, v) => `${k}="${round(v, p.maxDecimals)}"`)
    .replace(/\b(cx|cy|r|rx|ry|x|y|x1|x2|y1|y2|width|height)="([^"]*)"/g, (_, k, v) => `${k}="${round(v, p.maxDecimals)}"`);
  const rootTag = p.rootTag.replaceAll("{name}", name).replace(/\s+>$/, ">");
  // libraries whose solid root says fill="none" (Iconoir) put fill="currentColor" on each filled shape
  const fixedBody = /\sfill="none"/.test(p.rootTag) && !/\sstroke=/.test(p.rootTag)
    ? body.replace(/<(path|circle|rect|ellipse)\b(?![^>]*\s(?:fill|stroke)=)/g, (m) => `${m} fill="currentColor"`)
    : body;
  const multiline = !!write.multilineRoot;
  const open = multiline ? rootTag.replace(/^<svg /, "<svg\n  ").replace(/" (?=[a-zA-Z:-]+=)/g, '"\n  ').replace(/>$/, "\n>") : rootTag;
  const boiler = write.firstChild ? `${write.firstChild}\n  ` : "";
  const lines = fixedBody.split(/(?<=>)\s*(?=<)/).map((l) => `  ${l.trim()}`);
  if (boiler) lines.unshift(`  ${boiler.trim()}`);
  // a library that ships each icon as one line, with no line break at the end (Phosphor, Material Symbols)
  if (write.oneLine) return `${open}${lines.map((l) => l.trim()).join("")}</svg>`;
  return `${open}\n${lines.join("\n")}\n</svg>\n`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  const [library, variant, input, output] = pos;
  if (!output || !opt.name) { console.error("usage: node finalize.mjs <library> <variant> <in.svg> <out.svg> --name <icon-name> [--dir <svg folder> [--one-line]]"); process.exit(1); }
  writeFileSync(output, await finalize({ library, variant, dir: opt.dir, svg: readFileSync(input, "utf8"), name: opt.name, oneLine: !!opt["one-line"] }));
  console.log(`wrote ${output}`);
}
