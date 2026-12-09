// Reads each library's own file (../libraries/<name>.md) and finds its SVGs, variants, tags and licence.
// Everything specific to one library lives in that file: a "json library" block the scripts read, and notes
// for whoever draws. To support another library, add a file there (see _template.md). Nothing here changes,
// unless the library ships its icons or its tags in a way no reader below handles yet (hugeiconsDir, loadTags).
// Library icons are never bundled with this skill: they come from the user's node_modules, or are
// downloaded once with `npm pack` (no install scripts run) into a cache folder.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const CACHE = process.env.EXTEND_ICON_CACHE ?? join(homedir(), ".cache", "extend-icon-library");
export const LIBRARY_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "libraries");
// The copy check's thresholds when a library file doesn't set its own (and for --dir).
export const COPY_CHECK = { sameObjectFail: 0.8, anyIconFail: 0.98, anyIconWarn: 0.8 };

// A mistake in how a script was called, or in a library file. A script that fails with one prints the message
// alone and exits 1; any other error is a bug and keeps its stack trace.
export class UsageError extends Error {}
for (const ev of ["uncaughtException", "unhandledRejection"]) process.on(ev, (e) => { console.error(e instanceof UsageError ? e.message : e); process.exit(1); });

// A variant in a library file is { dir } plus, when its folder holds more than one variant, how to tell the
// files apart: "suffix" (files end with it, and it is cut from the icon name) or "notSuffix" (files that
// don't end with it). "format": "hugeicons-js" is for a package that ships icons as JS arrays.
function variantRule(v) {
  if (v.format === "hugeicons-js") return { dir: v.dir, js: true };
  if (v.suffix) return { dir: v.dir, match: (f) => f.endsWith(`${v.suffix}.svg`), strip: (f) => f.slice(0, -`${v.suffix}.svg`.length) };
  if (v.notSuffix) return { dir: v.dir, match: (f) => f.endsWith(".svg") && !f.endsWith(`${v.notSuffix}.svg`), strip: (f) => f.slice(0, -4) };
  return { dir: v.dir, match: (f) => f.endsWith(".svg"), strip: (f) => f.slice(0, -4) };
}
const plain = { match: (f) => f.endsWith(".svg"), strip: (f) => f.slice(0, -4) };

function loadLibraries() {
  const libs = {}, aliases = {};
  for (const file of readdirSync(LIBRARY_DIR).filter((f) => f.endsWith(".md") && !f.startsWith("_") && f !== "README.md").sort()) {
    const block = readFileSync(join(LIBRARY_DIR, file), "utf8").match(/```json library\n([\s\S]*?)\n```/);
    if (!block) throw new UsageError(`libraries/${file} has no \`\`\`json library block (copy libraries/_template.md)`);
    let c;
    try { c = JSON.parse(block[1]); } catch (e) { throw new UsageError(`libraries/${file}: its json library block is not valid JSON (${e.message})`); }
    for (const k of ["name", "package", "licence", "built", "variants", "defaultVariant"]) if (!c[k]) throw new UsageError(`libraries/${file}: "${k}" is missing from its json library block`);
    if (!c.variants[c.defaultVariant]) throw new UsageError(`libraries/${file}: defaultVariant "${c.defaultVariant}" is not one of its variants`);
    libs[c.name] = {
      file: `libraries/${file}`, title: c.title ?? c.name, pkg: c.package, source: c.source, license: c.licence, attribution: c.attribution,
      built: c.built, naming: c.naming, defaultVariant: c.defaultVariant, defaultVariants: c.defaultVariants ?? [c.defaultVariant], tags: c.tags,
      variants: Object.fromEntries(Object.entries(c.variants).map(([k, v]) => [k, { ...variantRule(v), pathAttrs: v.pathAttrs }])),
      write: c.write ?? {}, copyCheck: { ...COPY_CHECK, ...(c.copyCheck ?? {}) },
      // changes when the file says something else about where the icons are, so cached measurements are redone
      stamp: createHash("sha1").update(JSON.stringify([c.package, c.variants])).digest("hex").slice(0, 8),
    };
    // the file's own name and the npm package also find it (material-symbols.md holds "material")
    for (const a of [...(c.aliases ?? []), file.slice(0, -3), c.package]) aliases[a] = c.name;
  }
  return [libs, aliases];
}
export const [LIBRARIES, ALIASES] = loadLibraries();

// Finds the package in the project's node_modules (walking up from cwd), or downloads it once into the cache.
export function packageRoot(pkg, cwd = process.cwd()) {
  for (let d = resolve(cwd); ; d = dirname(d)) {
    const p = join(d, "node_modules", pkg);
    if (existsSync(join(p, "package.json"))) return p;
    if (dirname(d) === d) break;
  }
  const dest = join(CACHE, "packages", pkg.replace("/", "__"));
  if (!existsSync(join(dest, "package", "package.json"))) {
    mkdirSync(dest, { recursive: true });
    let tgz;
    try { tgz = execFileSync("npm", ["pack", pkg, "--silent", "--pack-destination", dest], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim().split("\n").pop(); }
    catch (e) { throw new UsageError(`Could not download the npm package "${pkg}" (npm pack failed: ${String(e.stderr || e.message).trim().split("\n")[0]}). Check the name in the library's file, and the network.`); }
    execFileSync("tar", ["xzf", join(dest, tgz), "-C", dest]);
  }
  return join(dest, "package");
}

export function getLibrary(name) {
  const key = ALIASES[name] ?? name;
  const lib = LIBRARIES[key];
  if (!lib) throw new UsageError(`No library file for "${name}". There is one for: ${Object.keys(LIBRARIES).join(", ")}. Work from a folder of its SVGs with --dir <folder>, or add libraries/${name}.md (copy libraries/_template.md; see "Contributing: add a library" in the repo's README).`);
  return { key, ...lib };
}

// Hugeicons ships icons as JS node arrays; convert them to SVG files once.
async function hugeiconsDir(root) {
  const out = join(CACHE, "hugeicons-svg", JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version);
  if (existsSync(out) && readdirSync(out).length > 1000) return out;
  mkdirSync(out, { recursive: true });
  const kebab = (k) => k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
  const esm = join(root, "dist", "esm");
  for (const f of readdirSync(esm).filter((f) => f.endsWith("Icon.js"))) {
    const mod = await import(pathToFileURL(join(esm, f)).href);
    const nodes = mod.default ?? Object.values(mod)[0];
    if (!Array.isArray(nodes)) continue;
    const body = nodes.map(([tag, a]) => `  <${tag} ${Object.entries(a).filter(([k]) => k !== "key").map(([k, v]) => `${kebab(k)}="${v}"`).join(" ")} />`).join("\n");
    const name = kebab(f.slice(0, -"Icon.js".length)).replace(/^-/, "").replace(/(\D)(\d)/g, "$1-$2");
    writeFileSync(join(out, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">\n${body}\n</svg>\n`);
  }
  return out;
}

// Returns [{ name, file }] for one variant of a library, or for a plain folder of SVGs (dir mode).
export async function listIcons({ library, variant, dir, cwd }) {
  if (dir) return readdirSync(dir).filter((f) => f.endsWith(".svg")).sort().map((f) => ({ name: f.slice(0, -4), file: join(dir, f) }));
  const lib = getLibrary(library);
  const v = lib.variants[variant ?? lib.defaultVariant];
  if (!v) throw new UsageError(`${lib.key} has no variant "${variant}". It has: ${Object.keys(lib.variants).join(", ")}`);
  const root = packageRoot(lib.pkg, cwd);
  const folder = v.js ? await hugeiconsDir(root) : join(root, v.dir);
  if (!existsSync(folder)) throw new UsageError(`${lib.file}: variant "${variant ?? lib.defaultVariant}" says its SVGs are in "${v.dir}", but the package has no such folder. Look in ${root}`);
  const m = v.js ? plain : v;
  return readdirSync(folder).filter(m.match).sort().map((f) => ({ name: m.strip(f), file: join(folder, f) }));
}

// Tags per icon name, where the library ships them.
export function loadTags(library, cwd) {
  const lib = getLibrary(library);
  if (!lib.tags) return {};
  const root = packageRoot(lib.pkg, cwd);
  if (lib.tags === "lucide") return JSON.parse(readFileSync(join(root, "tags.json"), "utf8"));
  if (lib.tags === "tabler") {
    const j = JSON.parse(readFileSync(join(root, "icons.json"), "utf8"));
    return Object.fromEntries(Object.entries(j).map(([k, v]) => [k, [...(v.tags ?? []), v.category ?? ""].map(String)]));
  }
  if (lib.tags === "phosphor") {
    const src = readFileSync(join(root, "dist", "index.mjs"), "utf8");
    const out = {};
    for (const m of src.matchAll(/name: "([^"]+)",[\s\S]*?tags: \[([^\]]*)\]/g)) out[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map((t) => t[1]);
    return out;
  }
  return {};
}

export function libraryVersion(library, cwd) {
  const root = packageRoot(getLibrary(library).pkg, cwd);
  return JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
}

// Simple argv parser: positional args plus --key value / --flag.
export function parseArgs(argv) {
  const pos = [], opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) opt[k] = argv[++i];
      else opt[k] = true;
    } else pos.push(a);
  }
  return { pos, opt };
}

export const iconName = (file) => basename(file).replace(/\.svg$/, "");
