# Libraries

One file per icon library. Each file holds **everything specific to that library**, so you only need the one you are drawing for:

| Library | File | Variants drawn by default | Licence |
|---|---|---|---|
| Heroicons | [heroicons.md](heroicons.md) | outline, solid | MIT |
| Hugeicons (free set) | [hugeicons.md](hugeicons.md) | stroke-rounded | MIT (free set only) |
| Iconoir | [iconoir.md](iconoir.md) | regular, solid | MIT |
| Lucide | [lucide.md](lucide.md) | outline | ISC |
| Material Symbols | [material-symbols.md](material-symbols.md) | outlined, outlined-fill | Apache-2.0 |
| Phosphor | [phosphor.md](phosphor.md) | regular, fill, duotone | MIT |
| Tabler Icons | [tabler.md](tabler.md) | outline, filled | MIT |

## What is in a library file

- **A `json library` block**, which the scripts read: the name to call the library by, its npm package, where each variant's SVGs are, its licence, how it writes its files, and the copy check's thresholds.
- **Notes for whoever draws:** the grid, stroke, caps and joins, corner radius and size; how the library draws things; file format and naming; how to find out if an object is really missing; how to get the real SVGs; how to build each variant; the copy check and how the library's own icons score on it; how to use a new icon next to the library; licence and attribution; examples; gotchas.

The numbers were measured with `scripts/profile.mjs` on the version named at the top of each file. Re-run it: libraries change.

## A library that has no file here

Say so to the user. Then either:

- **work from a folder of its SVGs:** every script takes `--dir <folder>`, with `x` written where the library and the variant would go (`node scripts/check.mjs x x icon.svg --dir path/to/svgs`; SKILL.md step 1 lists all six commands). Read the library's LICENSE first, and keep your notes on its habits in the project's `EXTENDED-ICONS.md`; or
- **add the library properly:** copy [_template.md](_template.md) to `<name>.md`, fill it in, add one example, and raise a PR. The steps are under "Contributing: add a library" in the repo's README.

## Reading the copy check across libraries

Real icons overlap *unrelated* icons of their own set a great deal (the closest one scores 0.80 or more for 19% to 58% of icons, depending on the set). That is why only same-object overlap of 0.80 or more, or a near-identical render (0.98 or more), counts as a copy. About 1 real icon in 8 gets a single `check.mjs` FAIL, so one FAIL means "look", not "redraw". Each library's own numbers are in its file.
