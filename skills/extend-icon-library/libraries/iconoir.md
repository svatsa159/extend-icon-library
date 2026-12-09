# Iconoir

Measured with `scripts/profile.mjs` on `iconoir` 7.12 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "iconoir",
  "title": "Iconoir",
  "aliases": [
    "iconoir-react",
    "iconoir-vue"
  ],
  "package": "iconoir",
  "source": "https://github.com/iconoir-icons/iconoir",
  "licence": "MIT",
  "attribution": "Copyright (c) 2021 Luca Burgio",
  "built": "stroke",
  "naming": "kebab-case (video-camera)",
  "defaultVariant": "regular",
  "defaultVariants": [
    "regular",
    "solid"
  ],
  "variants": {
    "regular": {
      "dir": "icons/regular"
    },
    "solid": {
      "dir": "icons/solid",
      "pathAttrs": "fill-rule=\"evenodd\" clip-rule=\"evenodd\""
    }
  },
  "write": {
    "paths": "abs"
  },
  "copyCheck": {
    "sameObjectFail": 0.8,
    "anyIconFail": 0.98,
    "anyIconWarn": 0.8
  }
}
```

The block above is what the scripts read (`scripts/libs.mjs`). Everything below is for whoever draws.

## Rules

- **Grid:** 24. Stroke 1.5, round caps and joins.
- **Size:** median 0.90 of the canvas (big, like Lucide), margin about 1.25 units.
- **Line weight as rendered:** median 1.61 px at 24 px.
- **Corner radius:** 2 on big shapes, 0.6 on small ones.

## Variants

`regular` and `solid` (288 icons). Draw both unless the project uses one.

## How it draws

- Each `<path>` repeats `stroke="currentColor"` and usually `stroke-linecap` and `stroke-linejoin`.
- Absolute commands. Corner arcs are written as cubic beziers (`C2 7.89543 2.89543 7 4 7` is radius 2; `3.26863 3 3.6 3` is radius 0.6), with up to 5 decimals.
- Dots are `M17 10.01L17.01 9.99889` with round caps.
- **Solid:** `fill-rule="evenodd" clip-rule="evenodd" fill="currentColor"` on one path; the root keeps `stroke-width="1.5"` and `fill="none"`.

## File and naming

- Root: `<svg width="24" height="24" stroke-width="1.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">`, attributes in that order.
- Names: kebab-case (`video-camera`, `printing-page`).

## Is it really missing?

Iconoir ships no tags, so `find.mjs` matches names only. Try more synonyms.

## Getting the real SVGs

The scripts read `iconoir` from the project's `node_modules`. If it isn't installed they download it once with `npm pack iconoir` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `icons/regular/` and `icons/solid/`. Nothing from the library is bundled with this skill.

## Drawing each variant

- **regular:** stroke-built. Write the SVG directly, with absolute commands.
- **solid:** a filled silhouette with cut-outs. Draw a skeleton and run `outline.mjs`; `finalize.mjs` rewrites the paths as absolute and adds the evenodd rules.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 12.3% (regular) and 16.7% (solid) get at least one `check.mjs` FAIL. Closest unrelated icon: median overlap 0.66 regular, 0.87 solid; 32% and 58% are at 0.80 or more; 1.7% and 16% at 0.95 or more.
- **Same-object icons to name with `--same`:** other libraries' versions of the object, plus the nearest Iconoir icon of the same kind.

## Use it next to the library

An icon Iconoir already has: `import { Camera } from "iconoir-react"` (regular). The solid set has its own entry point, `"iconoir-react/solid"`, and is much smaller, so check the icon is in it. The component is the file name in PascalCase.

A new icon: inline the SVG, or copy one of `iconoir-react`'s component files and paste the new paths in.

## Licence and attribution

MIT. Keep this notice with the project's third-party notices: `Copyright (c) 2021 Luca Burgio`. A new icon is your own drawing in Iconoir's style; it is not part of Iconoir.

## Examples

In the skill's repository (not in an installed copy of the skill), with lineups against real icons: [`examples/iconoir/`](../../../examples/iconoir/). A CCTV camera, a tiffin carrier and a receipt printer, each as `regular` and `solid`.

## Gotchas

- Solid icons overlap each other a lot here (58% at 0.80 or more), so a WARN from the copy check is common. Look at the lineup before redrawing.
