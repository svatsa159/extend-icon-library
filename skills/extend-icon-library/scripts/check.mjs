// Checks new icons against a library variant's measured profile: file rules first, then how the icon
// renders (line weight, size, margin, ink, balance) against the spread of the library's own icons.
// usage: node check.mjs <library> <variant> <icon.svg>... [--dir <svg folder>] [--json]
// Exit code 1 when anything FAILs. WARN means "look at it on the lineup sheet": real icons sit there too.
import { readFileSync } from "node:fs";
import { getLibrary, iconName, parseArgs } from "./libs.mjs";
import { getProfile } from "./profile.mjs";
import { measure, rank } from "./render.mjs";

const NAMES = {
  weight24: "line weight (px @24)", maxSide: "size (bbox side)", margin: "edge margin",
  coverage: "ink coverage", centerDx: "balance left/right", centerDy: "balance up/down",
};
const ALWAYS_OK_ATTRS = new Set(["d", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "opacity", "fill-rule", "clip-rule", "cx", "cy", "r", "rx", "ry", "x", "y", "width", "height", "x1", "x2", "y1", "y2", "points"]);

export async function checkIcon(p, svg, name) {
  const out = [];
  const add = (level, rule, detail) => out.push({ level, rule, detail });
  const root = svg.match(/<svg\b[^>]*>/s)?.[0] ?? "";
  const vb = root.match(/viewBox="([^"]+)"/)?.[1];
  add(vb === p.viewBox ? "PASS" : "FAIL", "viewBox", `${vb} (library: ${p.viewBox})`);
  // class names that carry the icon's own name differ from icon to icon: the library's file names their pattern
  const nameClass = p.library === "custom" ? null : getLibrary(p.library).write.classInRoot;
  const perIcon = new RegExp(`[\\w-]*\\{name\\}${nameClass ? `|${nameClass}` : ""}`, "g");
  const norm = (s) => s.replace(/\s+/g, " ").replace(/\s>$/, ">").replace(perIcon, "");
  // the icon's own name inside a class (class="feather feather-cctv") is what the profile writes as {name}
  const own = name ? root.replace(/class="([^"]*)"/, (m, c) => `class="${c.split(name).join("{name}")}"`) : root;
  add(norm(own) === norm(p.rootTag) ? "PASS" : "WARN", "root tag", norm(own) === norm(p.rootTag) ? "same as library" : `differs from library's: ${p.rootTag}`);
  const body = svg.slice(svg.indexOf(root) + root.length);
  const forbidden = ["mask", "clipPath", "filter", "linearGradient", "radialGradient", "pattern", "style", "text", "image", "use"]
    .filter((t) => new RegExp(`<${t}\\b`).test(body) && !p.elements.some((e) => e.startsWith(`${t}:`)));
  add(forbidden.length ? "FAIL" : "PASS", "no foreign elements", forbidden.length ? forbidden.join(", ") : "ok");
  const colors = [...svg.matchAll(/(?:fill|stroke|color)="(#[0-9a-fA-F]{3,8}|rgb[^"]*|[a-z]+)"/g)].map((m) => m[1]).filter((c) => !["none", "currentColor"].includes(c));
  add(colors.length || /style=/.test(svg) ? "FAIL" : "PASS", "currentColor only", colors.length ? [...new Set(colors)].join(", ") : "ok");
  const widths = [...new Set([...svg.matchAll(/stroke-width="([^"]+)"/g)].map((m) => m[1]))];
  if (p.built === "stroke") {
    const bad = widths.filter((w) => w !== p.strokeWidths[0]);
    add(bad.length ? "FAIL" : "PASS", "stroke width", bad.length ? `${bad.join(", ")} (library: ${p.strokeWidths[0]})` : p.strokeWidths[0]);
    const caps = [...svg.matchAll(/stroke-linecap="([^"]+)"/g)].map((m) => m[1]).filter((c) => !p.linecaps.includes(c));
    const joins = [...svg.matchAll(/stroke-linejoin="([^"]+)"/g)].map((m) => m[1]).filter((c) => !p.linejoins.includes(c));
    add(caps.length || joins.length ? "FAIL" : "PASS", "caps and joins", caps.length || joins.length ? `${caps} ${joins}` : `${p.linecaps[0]}/${p.linejoins[0]}`);
  } else {
    add(widths.length ? "FAIL" : "PASS", "no strokes (library ships fills)", widths.length ? `stroke-width ${widths.join(", ")}: run outline.mjs` : "ok");
  }
  const ops = [...new Set([...svg.matchAll(/(?:fill-)?opacity="([^"]+)"/g)].map((m) => m[1]))].filter((o) => !p.opacities.includes(o));
  add(ops.length ? "FAIL" : "PASS", "opacities", ops.length ? `${ops} (library: ${p.opacities.join(", ") || "none"})` : "ok");
  const attrs = [...new Set([...body.matchAll(/\s([a-zA-Z:-]+)="/g)].map((m) => m[1]))].filter((a) => !p.attributes.includes(a) && !ALWAYS_OK_ATTRS.has(a) && !a.startsWith("data-"));
  add(attrs.length ? "WARN" : "PASS", "attributes the library uses", attrs.length ? `not seen in library: ${attrs.join(", ")}` : "ok");
  let maxDec = 0;
  for (const m of body.matchAll(/\d\.(\d+)/g)) maxDec = Math.max(maxDec, m[1].length);
  add(maxDec <= p.maxDecimals ? "PASS" : "WARN", "number precision", `${maxDec} decimals (library: up to ${p.maxDecimals}); finalize.mjs rounds`);
  const m = measure(svg);
  if (!m) { add("FAIL", "renders", "nothing drawn"); return out; }
  for (const k of ["weight24", "maxSide", "margin", "coverage", "centerDx", "centerDy"]) {
    const r = rank(p.stats[k].sample, m[k]);
    const level = r >= 0.025 && r <= 0.975 ? "PASS" : r >= 0.01 && r <= 0.99 ? "WARN" : "FAIL";
    add(level, NAMES[k], `${m[k].toFixed(3)} at p${(r * 100).toFixed(0)} of library (median ${p.stats[k].p50.toFixed(3)})`);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  const [library, variant, ...files] = pos;
  if (!files.length) { console.error("usage: node check.mjs <library> <variant> <icon.svg>... [--dir folder] [--json]"); process.exit(1); }
  const p = await getProfile({ library, variant, dir: opt.dir });
  let failed = false; const report = {};
  for (const f of files) {
    const res = await checkIcon(p, readFileSync(f, "utf8"), iconName(f));
    report[f] = res;
    if (res.some((r) => r.level === "FAIL")) failed = true;
    if (!opt.json) {
      console.log(`\n${iconName(f)}  vs  ${p.library} ${p.variant} v${p.version}`);
      for (const r of res) console.log(`  ${r.level.padEnd(4)}  ${r.rule.padEnd(30)} ${r.detail}`);
    }
  }
  if (opt.json) console.log(JSON.stringify(report, null, 2));
  else console.log(failed ? "\nFAIL: fix the failing rules and check again." : "\nNo FAIL. Now look at the lineup sheet.");
  process.exit(failed ? 1 : 0);
}
