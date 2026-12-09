# extend-icon-library

An [Agent Skill](https://agentskills.io) for coding agents (Claude Code, Codex, Cursor and others). It draws the icon your icon library is missing, so it looks like the library drew it.

[![One of these sixteen icons is a spy. Watch the 20-second intro.](demo/extend-icon-library-intro-poster.png)](demo/extend-icon-library-intro.mp4)

*[Watch the 20-second intro](demo/extend-icon-library-intro.mp4) (with sound). Its credits are in [`demo/extend-icon-library-intro-credits.txt`](demo/extend-icon-library-intro-credits.txt).*

## Install

```bash
npx skills add svatsa159/extend-icon-library
```

Run the same command again to update. The scripts need Node.js 20.9+ (sharp requires it); the agent installs their dependencies on first use (`npm install --prefix <skill>/scripts`).

## What it does

Every icon library has gaps. Heroicons has no CCTV camera, and no library ships a tiffin carrier or a kitchen receipt printer. Borrowing one from another library looks foreign next to the rest: a different stroke, size and corner style. This skill has the agent draw the missing icon **in the library's own style**, and prove it.

![13 real Heroicons and 3 drawn by the skill](demo/out/spot-the-fake-question-1600x900-light.png)

*Three of these sixteen aren't in Heroicons. The answer is in [`demo/out/spot-the-fake-answer-1600x900-light.png`](demo/out/spot-the-fake-answer-1600x900-light.png).*

How it works:

1. **Checks the library doesn't already have it**, by searching names, tags and synonyms (`find.mjs`).
2. **Learns the library from its real files** (`profile.mjs`): grid, stroke width, caps and joins, corner habits, precision, the file wrapper, and how its icons render (line weight, size, margin, ink), measured as percentiles.
3. **Draws in the library's units.** Stroke libraries get stroked paths. Libraries that ship fills (Phosphor, Material Symbols) and solid variants get a skeleton expanded to outlines (`outline.mjs`). `finalize.mjs` gives the result the library's wrapper, line layout and command style.
4. **Checks by numbers** against the library's own spread (`check.mjs`).
5. **Checks it isn't a copy** (`similar.mjs`). Models have popular icon sets memorised. In testing, a "fresh" Tabler fridge came out byte-identical to Tabler's real one. The gate fails anything that overlaps the same object in any library by ≥ 0.80, or any icon at all by ≥ 0.98 (see the calibration below).
6. **Checks by eye**, beside 6–8 real neighbours at true display size, in light and dark (`lineup.mjs`).

The method is in [`skills/extend-icon-library/SKILL.md`](skills/extend-icon-library/SKILL.md). It is the same for every library.

## Libraries

**Each library has one file of its own** in [`skills/extend-icon-library/libraries/`](skills/extend-icon-library/libraries/README.md): its grid, stroke, corners, naming, licence, where its SVGs are, the copy-check thresholds and its examples.

| Library | Its file | Variants drawn by default | Licence | By |
|---|---|---|---|---|
| [Heroicons](https://github.com/tailwindlabs/heroicons) | [heroicons.md](skills/extend-icon-library/libraries/heroicons.md) | outline, solid | MIT | Tailwind Labs, Inc. |
| [Hugeicons](https://github.com/hugeicons/hugeicons) (free set) | [hugeicons.md](skills/extend-icon-library/libraries/hugeicons.md) | stroke-rounded | MIT (free set only) | Hugeicons |
| [Iconoir](https://github.com/iconoir-icons/iconoir) | [iconoir.md](skills/extend-icon-library/libraries/iconoir.md) | regular, solid | MIT | Luca Burgio |
| [Lucide](https://github.com/lucide-icons/lucide) | [lucide.md](skills/extend-icon-library/libraries/lucide.md) | outline | ISC | Lucide Icons and Contributors |
| [Material Symbols](https://github.com/google/material-design-icons) | [material-symbols.md](skills/extend-icon-library/libraries/material-symbols.md) | outlined, outlined-fill | Apache-2.0 | Google |
| [Phosphor](https://github.com/phosphor-icons/phosphor-core) | [phosphor.md](skills/extend-icon-library/libraries/phosphor.md) | regular, fill, duotone | MIT | Phosphor Icons |
| [Tabler Icons](https://github.com/tabler/tabler-icons) | [tabler.md](skills/extend-icon-library/libraries/tabler.md) | outline, filled | MIT | Paweł Kuna |

Any other library works from a folder of its SVGs (`--dir`), or can be added with one file (see [Contributing](#contributing-add-a-library)).

**No library's icons are bundled here.** The scripts read them from your `node_modules`, or download the library's npm package once with `npm pack`. Each library's copyright line and licence are in [`NOTICE`](NOTICE), with the full texts in [`licenses/`](licenses/).

## Examples

Icons drawn with the skill, with their lineups against real icons, are in [`examples/`](examples/): Heroicons, Material Symbols and Iconoir, each with a CCTV camera, a tiffin carrier and a receipt printer.

![The three new icons among real Heroicons](examples/heroicons/lineup-outline.png)

*Heroicons outline. The three marked NEW were drawn with the skill; the rest are Heroicons' own.*

## Calibration

How each library's **own** icons score on the two checks, measured December 2026 on about 160 icons per set. This is why the copy gate only fails same-object overlap (≥ 0.80) or a near-identical render (≥ 0.98): real icons overlap *unrelated* icons in their own set that much all the time.

| Set | check.mjs: own icons with ≥ 1 FAIL | similar.mjs: closest unrelated icon, median | ≥ 0.80 | ≥ 0.95 |
|---|---|---|---|---|
| Lucide | 10.8% | 0.79 | 49% | 30% (lucide-static ships old names as duplicate files) |
| Tabler outline | 8.4% | 0.79 | 48% | 6.1% |
| Heroicons outline / solid | 13.6% / 13.6% | 0.53 / 0.72 | 19% / 33% | 1.9% / 6.8% |
| Iconoir regular / solid | 12.3% / 16.7% | 0.66 / 0.87 | 32% / 58% | 1.7% / 16% |
| Phosphor regular | 15.1% | 0.60 | 24% | 1.8% |
| Material outlined / fill | 12.5% / 11.2% | 0.74 / 0.83 | 39% / 52% | 4.2% / 12% |

About 1 real icon in 8 gets a single metric FAIL from `check.mjs`, so a lone FAIL means "look", not "redraw". The 18 example icons pass both checks against every default set of all 7 libraries (highest overlap 0.71 for line icons, 0.76 for solids).

## Contributing: add a library

Want support for a library that has no file yet? Copy the template, fill it, add one example, and raise a PR.

1. **Copy the template.** `skills/extend-icon-library/libraries/_template.md` becomes `libraries/<name>.md`. The scripts pick it up by themselves, with no code changes, as long as the package ships plain `.svg` files in a folder. (If it ships them another way, or has a tag file of its own, it needs a small reader in `scripts/libs.mjs`: say so in the PR.)
2. **Fill the block, and measure.** The `json library` block comes first: the npm package that ships the SVGs, the folder of each variant, the licence and its copyright line. To look inside the package before you fill it, run `npm pack <package>` in a scratch folder and unpack it. Then:
   ```bash
   cd skills/extend-icon-library && npm install --prefix scripts
   node scripts/profile.mjs <name> <variant>                                   # the rules
   node --expose-gc --max-old-space-size=512 scripts/similar.mjs <name> <variant> --calibrate 160   # how its own icons score
   ```
   To test the `write` part of the block, run one of the library's own icons through `finalize.mjs` and compare the result with the original: the root tag and the line layout should match.
3. **Add one example.** Draw an icon the library doesn't have, following `SKILL.md`. Put it in `examples/<name>/<variant>/<icon>.svg`, with its lineup as `examples/<name>/lineup-<variant>.png` (and `lineup-<variant>-dark.png`). `check.mjs` must not FAIL. `similar.mjs` must PASS with `--same` naming the same object in other libraries; a WARN is fine if you looked at the pair. The example needs no `EXTENDED-ICONS.md`.
4. **Write the notes.** Fill the rest of the file: read 6 to 8 of the library's icons and note how it draws (the template says what to look for). The Examples and Gotchas sections and the `--same` names come from the example you just drew.
5. **List it.** Add a row to the table in `skills/extend-icon-library/libraries/README.md` and to the table under [Libraries](#libraries) above; its name in the description at the top of `SKILL.md`, which is what decides when the skill gets used; and its copyright line in `NOTICE`, with its licence text in `licenses/<name>.txt`. If you measured both checks, add a row to the Calibration table.
6. **Raise a PR** with the library file, the example, and what `profile.mjs` and the calibration printed.

Keep each library file self-contained: someone drawing for that library should need that file and `SKILL.md`, nothing else. Only free, openly licensed sets; say in the file what must not be imitated (paid styles, for example).

Fixes to an existing library's file are welcome the same way: libraries change between versions, so say which version you measured.

## Licences

The skill (the code and documents in this repo) is under the [MIT licence](LICENSE).

Icons you draw with it are new drawings in a library's style. Keep that library's licence notice with your project: Lucide is ISC; Heroicons, Tabler, Phosphor, Iconoir and the Hugeicons free set are MIT; Material Symbols is Apache-2.0. Hugeicons Pro styles are not open source, and the skill doesn't learn from them.

The pictures and the video in this repo show a few real library icons beside new drawings. Those icons stay under their own licences: see [`NOTICE`](NOTICE) and [`licenses/`](licenses/). This project is not affiliated with or endorsed by any of the libraries.

## Credits

Inspired by [`draw-icons`](https://github.com/ronykax/skills/tree/main/skills/draw-icons) by Rony Kati (Apache-2.0), which draws icon sets in a style you describe. This skill borrows its shape (numbered workflow, render-and-look loop) and none of its code.

The intro video's music is "Disco Challenge" by Komiku (CC0 1.0).
