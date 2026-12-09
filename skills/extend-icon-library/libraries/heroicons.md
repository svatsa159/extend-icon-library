# Heroicons

Measured with `scripts/profile.mjs` on `heroicons` 2.2 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "heroicons",
  "title": "Heroicons",
  "aliases": [
    "@heroicons/react",
    "@heroicons/vue"
  ],
  "package": "heroicons",
  "source": "https://github.com/tailwindlabs/heroicons",
  "licence": "MIT",
  "attribution": "Copyright (c) Tailwind Labs, Inc.",
  "built": "stroke",
  "naming": "kebab-case, plain object (video-camera)",
  "defaultVariant": "outline",
  "defaultVariants": [
    "outline",
    "solid"
  ],
  "variants": {
    "outline": {
      "dir": "24/outline"
    },
    "solid": {
      "dir": "24/solid"
    },
    "mini": {
      "dir": "20/solid"
    },
    "micro": {
      "dir": "16/solid"
    }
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

- **Grid:** 24 for `outline` (stroke 1.5, round caps and joins) and `solid`. The 20 px `mini` and 16 px `micro` sets are separate solid drawings.
- **Size:** median 0.81 of the canvas, margin about 2.25 units.
- **Line weight as rendered (outline):** median 1.63 px at 24 px.
- **Corner radius:** 2.25 on big shapes, 1.125 on small ones. Coordinates sit on a 0.25 grid (2.25, 1.125, 21.75).

## Variants

`outline`, `solid`, `mini`, `micro`. Draw `outline` and `solid` by default; `mini` and `micro` only if the project uses them.

## How it draws

- **Outline:** usually one `<path>` carrying `stroke-linecap="round" stroke-linejoin="round"`, with `stroke-width` on the root.
- Long edges of boxes are faintly bowed with huge-radius arcs (`a48.04 48.04 0 0 0…`) where real objects curve (a camera body, a printer tray). Use it where neighbours do.
- Dots are tiny square paths (`h.008v.008h-.008V10.5Z`).
- **Solid:** one or two `<path>`s with `fill-rule="evenodd" clip-rule="evenodd"`. Details are cut-outs. The outer shape is about 0.75 units bigger than the outline's centre line.

## File and naming

- Outline root: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true" data-slot="icon">`. Solid: `fill="currentColor"`, no stroke.
- Names: plain kebab-case words, no category prefix (`video-camera`, `device-phone-mobile`). A new CCTV camera is `cctv-camera.svg`.

## Is it really missing?

Heroicons ships no tags, so `find.mjs` matches names only. Try more synonyms. It has 324 icons and no CCTV camera, tiffin carrier or receipt printer.

## Getting the real SVGs

The scripts read `heroicons` from the project's `node_modules`. If it isn't installed they download it once with `npm pack heroicons` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `24/outline/`, `24/solid/`, `20/solid/` and `16/solid/`. Nothing from the library is bundled with this skill.

## Drawing each variant

- **outline:** stroke-built. Write the SVG directly.
- **solid:** the body becomes one filled silhouette and the details become cut-outs at least 1 display px wide. Draw a skeleton (`fill="currentColor"` body, `data-cut="true"` cut-outs, any remaining arms as 1.5 strokes) and run `outline.mjs`.
- Draw shared parts once and reuse their coordinates, so outline and solid line up.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 13.6% get at least one `check.mjs` FAIL (outline and solid alike). Closest unrelated icon: median overlap 0.53 outline, 0.72 solid; 19% and 33% are at 0.80 or more; 1.9% and 6.8% at 0.95 or more.
- **Same-object icons to name with `--same`:** other libraries' versions of the object, e.g. `lucide::cctv,tabler:outline:device-cctv,phosphor:regular:security-camera`, plus the nearest Heroicon of the same kind.

## Use it next to the library

An icon Heroicons already has: `import { VideoCameraIcon } from "@heroicons/react/24/outline"` (or `24/solid`, `20/solid`, `16/solid`). The component is the file name in PascalCase plus `Icon`.

A new icon: copy one of `@heroicons/react`'s component files (a `forwardRef` returning the `<svg>` with `title` and `titleId`) and paste the new path in.

## Licence and attribution

MIT. Keep this notice with the project's third-party notices: `Copyright (c) Tailwind Labs, Inc.` A new icon is your own drawing in Heroicons' style; it is not part of Heroicons.

## Examples

In the skill's repository (not in an installed copy of the skill), with lineups against real icons: [`examples/heroicons/`](../../../examples/heroicons/). A CCTV camera, a tiffin carrier and a receipt printer, each as `outline` and `solid`.

## Gotchas

- Where the CCTV camera's arm meets its body, the arm must start exactly on the centre line of the body's edge. The first drawing started 0.19 units inside it, and the arm's round end showed as a bump in the body.
- A solid variant hides such a bump (it is all filled), so check the joints on the outline.
