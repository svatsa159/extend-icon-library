# Lucide

Measured with `scripts/profile.mjs` on `lucide-static` 1.89 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "lucide",
  "title": "Lucide",
  "aliases": [
    "lucide-react",
    "lucide-static"
  ],
  "package": "lucide-static",
  "source": "https://github.com/lucide-icons/lucide",
  "licence": "ISC",
  "attribution": "Copyright (c) 2026 Lucide Icons and Contributors (some icons derive from Feather, MIT, Copyright (c) 2013-present Cole Bemis)",
  "built": "stroke",
  "naming": "kebab-case, object first (cctv, cooking-pot)",
  "defaultVariant": "outline",
  "defaultVariants": [
    "outline"
  ],
  "variants": {
    "outline": {
      "dir": "icons"
    }
  },
  "tags": "lucide",
  "write": {
    "multilineRoot": true,
    "classInRoot": "lucide-[\\w-]+"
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

- **Grid:** 24. Stroke 2, round caps and joins, `fill="none"` on the root.
- **Live area:** 2 to 22. Size median 0.92 of the canvas, margin 1 unit.
- **Line weight as rendered:** median 2.14 px at 24 px.
- **Corner radius:** `rx="2"` on main shapes, 1 on small parts.

## Variants

One: `outline`. Draw that.

## How it draws

- Separate elements: `<path>`, `<circle>`, `<rect rx="2">`.
- Integer and half-unit coordinates. Corners are arcs (`a2 2 0 0 1`). Dots are `M7 9h.01`.
- Lowercase relative commands mixed with absolute starts, written compactly (`a1 1 0 0 1 1-1`).
- Several devices (CCTV, camera) are drawn tilted about 25°. That is a per-icon choice: copy it only if neighbours of the same kind use it.

## File and naming

- Multi-line root tag with `class="lucide lucide-<name>"` (`finalize.mjs` writes it).
- Names: kebab-case, object first (`cooking-pot`, `cctv-off`). A new CCTV camera would be `cctv-camera.svg`.

## Is it really missing?

Lucide ships tags (`tags.json`), so `find.mjs` matches synonyms as well as names. `lucide-static` also ships old names as duplicate files: a match under two names is one icon.

## Getting the real SVGs

The scripts read `lucide-static` from the project's `node_modules`. If it isn't installed they download it once with `npm pack lucide-static` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `icons/`. Nothing from the library is bundled with this skill.

## Drawing each variant

Stroke-built: write the SVG directly, the way the neighbours are written. Aim for the median size. Drawings made from habit come out small: blind tests here landed at 0.79 to 0.875 of the canvas where Lucide's own sit at 0.917.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 10.8% get at least one `check.mjs` FAIL. Closest unrelated icon: median overlap 0.79; 49% are at 0.80 or more; 30% at 0.95 or more (the duplicate alias files).
- **Same-object icons to name with `--same`:** the library's own icon for the object if it has one, e.g. `lucide::cctv`.

Lucide is heavily memorised by models. In testing, a "fresh" Lucide microwave came out as the real one with small changes (overlap 0.85). Always name the same object with `--same`.

## Use it next to the library

An icon Lucide already has: `import { Cctv } from "lucide-react"` (the file name in PascalCase).

A new icon:

```js
import { createLucideIcon } from "lucide-react";
export const TiffinCarrier = createLucideIcon("tiffin-carrier", [["path", { d: "…" }], ["rect", { x: "…" }]]);
```
It then takes `size`, `color` and `strokeWidth` like a built-in icon.

## Licence and attribution

ISC. Keep this notice with the project's third-party notices: `Copyright (c) 2026 Lucide Icons and Contributors` (the year is the one in the version you use). A new icon is your own drawing in Lucide's style; it is not part of Lucide.

## Examples

None in this repo yet. The first PR that adds one puts it in `examples/lucide/` (see "Contributing: add a library" in the README).

## Gotchas

- Lucide uses `<circle>` and `<rect>`. Match the element types `profile.mjs` lists, or `check.mjs` will WARN.
- Don't let the tilt of Lucide's CCTV leak into another library's CCTV, or the other way round.
