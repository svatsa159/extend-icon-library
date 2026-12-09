// Learns one variant of a library from its real SVG files and prints the rules a new icon must follow.
// usage: node profile.mjs <library> [variant] [--dir <svg folder>] [--sample 600] [--json]
// The profile is cached; check.mjs reads the same cache.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { CACHE, getLibrary, libraryVersion, listIcons, parseArgs } from "./libs.mjs";
import { measure, METRICS, percentile } from "./render.mjs";

const count = (m, k) => m.set(k, (m.get(k) ?? 0) + 1);
const ranked = (m) => [...m].sort((a, b) => b[1] - a[1]);

export async function getProfile({ library, variant, dir, sample = 600, cwd }) {
  const lib = dir ? null : getLibrary(library);
  variant = dir ? "custom" : variant ?? lib.defaultVariant;
  const version = dir ? "dir" : libraryVersion(library, cwd);
  const id = dir ? `dir-${dir.replace(/[^a-z0-9]+/gi, "_")}` : `${lib.key}@${version}-${variant}`;
  const cacheFile = join(CACHE, "profiles", `${id}${lib ? `-${lib.stamp}` : ""}.json`);
  // the measurements are cached; what the library's file says about itself is always read fresh
  if (existsSync(cacheFile)) return { ...JSON.parse(readFileSync(cacheFile, "utf8")), ...(lib ? { license: lib.license, naming: lib.naming } : {}) };

  const icons = await listIcons({ library, variant, dir, cwd });
  const step = Math.max(1, Math.floor(icons.length / sample));
  const picked = icons.filter((_, i) => i % step === 0);
  const viewBox = new Map(), stroke = new Map(), caps = new Map(), joins = new Map(), els = new Map(), attrs = new Map(), opac = new Map(), dec = [];
  const rootTags = new Map();
  const values = Object.fromEntries(METRICS.map((m) => [m, []]));
  for (const { name, file } of picked) {
    const svg = readFileSync(file, "utf8");
    const root = svg.match(/<svg\b[^>]*>/s)[0];
    count(rootTags, root.replace(/\s+/g, " ").split(name).join("{name}"));
    count(viewBox, root.match(/viewBox="([^"]+)"/)?.[1]);
    for (const m of svg.matchAll(/stroke-width="([^"]+)"/g)) count(stroke, m[1]);
    for (const m of svg.matchAll(/stroke-linecap="([^"]+)"/g)) count(caps, m[1]);
    for (const m of svg.matchAll(/stroke-linejoin="([^"]+)"/g)) count(joins, m[1]);
    for (const m of svg.matchAll(/(?:fill-)?opacity="([^"]+)"/g)) count(opac, m[1]);
    const body = svg.slice(svg.indexOf(root) + root.length);
    for (const m of body.matchAll(/<([a-zA-Z]+)\b([^>]*)>/g)) {
      count(els, m[1]);
      for (const a of m[2].matchAll(/([a-zA-Z:-]+)=/g)) count(attrs, a[1]);
    }
    let maxDec = 0;
    for (const m of body.matchAll(/\d\.(\d+)/g)) maxDec = Math.max(maxDec, m[1].length);
    dec.push(maxDec);
    const mm = measure(svg);
    if (mm) for (const k of METRICS) values[k].push(mm[k]);
  }
  const stats = Object.fromEntries(METRICS.map((k) => [k, {
    p5: percentile(values[k], 0.05), p50: percentile(values[k], 0.5), p95: percentile(values[k], 0.95), sample: values[k],
  }]));
  const profile = {
    id, library: lib?.key ?? "custom", variant, version, license: lib?.license,
    // stroke: stroked paths · outline: line drawing whose strokes were expanded to fills · solid: silhouettes with cut-outs
    built: stroke.size ? "stroke" : lib?.built === "fill" && !/fill/.test(variant) ? "outline" : "solid",
    naming: lib?.naming, icons: icons.length, sampled: picked.length,
    viewBox: ranked(viewBox)[0][0],
    rootTag: ranked(rootTags)[0][0],
    strokeWidths: ranked(stroke).map(([k]) => k).slice(0, 3),
    linecaps: ranked(caps).map(([k]) => k), linejoins: ranked(joins).map(([k]) => k),
    elements: ranked(els).map(([k, v]) => `${k}:${v}`),
    attributes: ranked(attrs).filter(([, v]) => v >= 2).map(([k]) => k),
    opacities: ranked(opac).map(([k]) => k),
    maxDecimals: percentile(dec, 0.95),
    stats,
  };
  mkdirSync(join(CACHE, "profiles"), { recursive: true });
  writeFileSync(cacheFile, JSON.stringify(profile));
  return profile;
}

export function describe(p) {
  const f = (k, d = 3) => `p5 ${p.stats[k].p5.toFixed(d)} · median ${p.stats[k].p50.toFixed(d)} · p95 ${p.stats[k].p95.toFixed(d)}`;
  return [
    `${p.library} ${p.variant} (v${p.version}, ${p.license ?? "licence: check the package"}): ${p.icons} icons, ${p.sampled} measured`,
    `  built as      ${{ stroke: "stroked paths", outline: "line drawing expanded to filled outlines (draw a stroked skeleton, then outline.mjs)", solid: "filled silhouettes with cut-outs (outline.mjs: fills union, data-cut subtracts)" }[p.built]}`,
    `  viewBox       ${p.viewBox}`,
    `  root tag      ${p.rootTag}`,
    `  stroke-width  ${p.strokeWidths.join(", ") || "none (fills)"}   caps ${p.linecaps.join("/") || "-"}   joins ${p.linejoins.join("/") || "-"}`,
    `  elements      ${p.elements.join("  ")}`,
    `  attributes    ${p.attributes.join(" ")}`,
    `  opacities     ${p.opacities.join(", ") || "none"}`,
    `  precision     up to ${p.maxDecimals} decimals`,
    `  naming        ${p.naming ?? "-"}`,
    `  ink coverage  ${f("coverage")}`,
    `  bbox side     ${f("maxSide")}   (share of canvas)`,
    `  min margin    ${f("margin")}`,
    `  line weight   ${f("weight24", 2)}   (px at 24px display)`,
  ].join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { pos, opt } = parseArgs(process.argv.slice(2));
  const p = await getProfile({ library: pos[0], variant: pos[1], dir: opt.dir, sample: Number(opt.sample ?? 600) });
  console.log(opt.json ? JSON.stringify({ ...p, stats: Object.fromEntries(Object.entries(p.stats).map(([k, v]) => [k, { p5: v.p5, p50: v.p50, p95: v.p95 }])) }, null, 2) : describe(p));
}
