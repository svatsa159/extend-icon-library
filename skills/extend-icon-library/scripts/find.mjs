// Searches a library's icon names (and tags, where it ships them) for an object.
// usage: node find.mjs <library> "<term>, <synonym>, ..." [--variant v] [--dir <svg folder>] [--limit 15]
// Use it twice: first to make sure the object is really missing, then to find neighbours to draw beside.
import { dirname } from "node:path";
import { getLibrary, listIcons, loadTags, parseArgs } from "./libs.mjs";

const { pos, opt } = parseArgs(process.argv.slice(2));
const [library, query] = pos;
if (!query) {
  console.error('usage: node find.mjs <library> "<term>, <synonym>, ..." [--variant v] [--dir folder] [--limit 15]');
  process.exit(1);
}
const terms = query.toLowerCase().split(",").map((t) => t.trim()).filter(Boolean);
const icons = await listIcons({ library, variant: opt.variant, dir: opt.dir });
const tags = opt.dir ? {} : loadTags(library);
const norm = (s) => s.toLowerCase().replace(/[_\s]+/g, "-");

const results = [];
for (const { name, file } of icons) {
  const n = norm(name), words = n.split("-");
  const t = (tags[name] ?? []).map(norm);
  let score = 0; const why = [];
  for (const term of terms) {
    const q = norm(term), qWords = q.split("-");
    if (n === q) { score += 10; why.push(`name = ${term}`); continue; }
    if (n.includes(q)) { score += 6; why.push(`name has "${term}"`); continue; }
    if (qWords.length > 1 && qWords.every((w) => words.includes(w))) { score += 5; why.push(`name has words of "${term}"`); continue; }
    if (t.includes(q)) { score += 4; why.push(`tag "${term}"`); continue; }
    if (t.some((x) => x.includes(q))) { score += 2; why.push(`tag ~ "${term}"`); continue; }
    if (qWords.some((w) => w.length > 2 && words.includes(w))) { score += 1; why.push(`shares a word with "${term}"`); }
  }
  if (score) results.push({ name, file, score, why });
}
results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
const limit = Number(opt.limit ?? 30);
const label = opt.dir ? `${opt.dir} (${icons.length} icons, names only: a folder has no tags)` : `${getLibrary(library).key} (${icons.length} icons${Object.keys(tags).length ? ", with tags" : ", names only: no tags shipped"})`;
console.log(`Search ${label} for: ${terms.join(" | ")}`);
if (!results.length) console.log("  no match");
for (const r of results.slice(0, limit)) console.log(`  ${String(r.score).padStart(2)}  ${r.name.padEnd(32)} ${r.why.join("; ")}`);
if (results.length) console.log(`\nFiles: ${dirname(results[0].file)}/ (the top match is ${results[0].file.split("/").pop()})`);
const strong = results.filter((r) => r.score >= 4);
console.log(strong.length
  ? `\n${strong.length} strong match(es). If you are checking that the object is missing, look at the top ones first: the library may have it under another name.`
  : "\nNo strong match. Check the weak ones by eye; if none shows the object, it is missing.");
