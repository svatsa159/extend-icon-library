# <Library name>

Measured with `scripts/profile.mjs` on `<npm package>` <version> (<month year>). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "<short-name>",
  "title": "<Library name>",
  "aliases": ["<other package names people use for it, e.g. its React package>"],
  "package": "<npm package that ships the SVG files>",
  "source": "<URL of the library's repository>",
  "licence": "<SPDX id, e.g. MIT>",
  "attribution": "<the copyright line from its LICENSE file>",
  "built": "<stroke | fill>",
  "naming": "<how files are named, with one example>",
  "defaultVariant": "<the variant the scripts use when none is given>",
  "defaultVariants": ["<the variants to draw when the project doesn't say>"],
  "variants": {
    "<variant>": { "dir": "<folder inside the package that holds its .svg files>" }
  },
  "copyCheck": { "sameObjectFail": 0.8, "anyIconFail": 0.98, "anyIconWarn": 0.8 }
}
```

The block above is what the scripts read (`scripts/libs.mjs`). Everything below is for whoever draws.

<!-- Filling in the block:
- "name" is what people type: node scripts/profile.mjs <name> <variant>. Lower case, no spaces.
- "aliases": other names people use for it (its React package, for example). The npm package in "package" and
  this file's own name are accepted without listing them.
- A library with one style still needs a variant name: call it "outline" for a line set, as Lucide's file does.
- "built": "stroke" if the SVGs are stroked paths; "fill" if line icons are shipped as filled outlines.
- A variant is { "dir" }. If one folder holds several variants, tell them apart with
  "suffix": "-bold" (files end in -bold.svg; the suffix is cut from the icon's name) or
  "notSuffix": "-fill" (every file that does not end in -fill.svg).
- Optional "tags": the library's tag file, if one of the built-in readers fits: "lucide" (tags.json),
  "tabler" (icons.json), "phosphor" (dist/index.mjs). Leave it out otherwise: find.mjs then matches names only.
- The scripts expect plain .svg files in a folder. A package that ships its icons another way, or a tag file
  none of the readers above fit, needs a small reader in scripts/libs.mjs (Hugeicons has one: "format":
  "hugeicons-js" on its variant). Say so in your PR.
- Optional "write": how finalize.mjs writes a file for this library:
    "paths": "abs" or "abs-commas" (default: compact relative commands)
    "multilineRoot": true          (one attribute per line in the root tag)
    "oneLine": true                (the whole file on one line, no line break at the end)
    "firstChild": "<path … />"     (boilerplate the library puts first in every icon)
    "classInRoot": "<regex>"       (a class name in the root tag that carries the icon's own name)
  and per variant, "pathAttrs": attributes every filled path carries (e.g. evenodd rules).
- "copyCheck": keep these three numbers unless your calibration (below) shows they are wrong for this library.
Delete this comment when you are done. -->

## Rules

- **Grid:** <viewBox>. Stroke <width>, <caps> caps and <joins> joins. (Or: shipped as fills, lines <n> units thick.)
- **Size:** median <x> of the canvas, margin about <n> units.
- **Line weight as rendered:** median <x> px at 24 px.
- **Corner radius:** <the radii it uses>.

<!-- Copy these from `node scripts/profile.mjs <name> <variant>`. It prints no corner radius: that one comes from reading the SVGs. Delete this comment. -->

## Variants

Which variants exist, and which to draw by default.

## How it draws

What the numbers don't say, from reading 6 to 8 of its icons: elements it uses, how corners and dots are written, absolute or relative commands, its viewing angle, its level of detail.

## File and naming

The root tag, and how files are named.

## Is it really missing?

Whether the library ships tags (so `find.mjs` matches synonyms) or names only, and any naming habit that hides icons from a search.

## Getting the real SVGs

The npm package, and the folder for each variant. Nothing from the library is bundled with this skill.

## Drawing each variant

For each variant: drawn directly as strokes, or as a skeleton expanded with `outline.mjs`, or as a filled silhouette with cut-outs.

## Copy check

The thresholds (the three numbers in the block), and how the library's **own** icons score:

```bash
node --expose-gc --max-old-space-size=512 scripts/similar.mjs <name> <variant> --calibrate 160
```

Write down the median overlap with the closest unrelated icon and the share at 0.80 and 0.95 or more (a small set is measured whole, whatever number you give). Name the same-object icons worth passing to `--same`.

Also write down the share of its **own** icons that get a FAIL from the style check, so a reader knows what one FAIL is worth here:

```bash
node scripts/check.mjs <name> <variant> <the variant's folder>/*.svg --json > own.json   # then count the files with a FAIL
```

## Use it next to the library

Two short snippets: how a project imports an icon the library **already has** (the skill tells the user this when the object turns out to exist), and how it uses a **new** icon alongside the library's own (its React helper, for example).

## Licence and attribution

The licence, the exact notice to keep, and anything that must not be imitated (paid styles, for example).

## Examples

A link to `examples/<name>/` in this repo: at least one icon the library lacks, drawn with the skill, with its lineup image against real icons.

## Gotchas

Anything that has gone wrong with this library before.
