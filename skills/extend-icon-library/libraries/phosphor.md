# Phosphor

Measured with `scripts/profile.mjs` on `@phosphor-icons/core` 2.1 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "phosphor",
  "title": "Phosphor",
  "aliases": [
    "phosphor-icons",
    "@phosphor-icons/react",
    "@phosphor-icons/core"
  ],
  "package": "@phosphor-icons/core",
  "source": "https://github.com/phosphor-icons/phosphor-core",
  "licence": "MIT",
  "attribution": "Copyright (c) 2023 Phosphor Icons",
  "built": "fill",
  "naming": "kebab-case, weight suffix on files (security-camera-bold)",
  "defaultVariant": "regular",
  "defaultVariants": [
    "regular",
    "fill",
    "duotone"
  ],
  "variants": {
    "regular": {
      "dir": "assets/regular"
    },
    "thin": {
      "dir": "assets/thin",
      "suffix": "-thin"
    },
    "light": {
      "dir": "assets/light",
      "suffix": "-light"
    },
    "bold": {
      "dir": "assets/bold",
      "suffix": "-bold"
    },
    "fill": {
      "dir": "assets/fill",
      "suffix": "-fill"
    },
    "duotone": {
      "dir": "assets/duotone",
      "suffix": "-duotone"
    }
  },
  "tags": "phosphor",
  "write": {
    "paths": "abs-commas",
    "oneLine": true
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

- **Grid:** 256. Shipped as **fills**: `fill="currentColor"` on the root, one `<path>`.
- **Line thickness, in units of 256:** thin 8, light 12, regular 16, bold 24. Rendered regular weight: median 1.64 px at 24 px.
- **Ends and joins:** round. An end is a radius-8 semicircle in regular (`a8,8,0,0,1`).
- **Size:** median 0.81 of the canvas. Margin can be 0: wide objects touch the edge.
- **Corner radius:** 8 on most boxes. Keyshapes sit on a 16/8 grid (24, 32, 40 … 232).

## Variants

`thin`, `light`, `regular`, `bold`, `fill`, `duotone`. Draw `regular`, `fill` and `duotone` by default.

## How it draws

- Absolute commands with commas (`M248,136a8,8,0,0,0-8,8v16H195.31`), integers and 2 decimals.
- Devices are often drawn tilted about 45° (`security-camera`). Copy the tilt only if neighbours of the same kind use it.

## File and naming

- Root: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="currentColor">`. The whole file is one line, with no line break at the end. `finalize.mjs` writes it that way.
- Names: kebab-case. Files carry the weight as a suffix (`security-camera-bold.svg`); regular has none.
- Each weight has its own folder under `assets/`.

## Is it really missing?

Phosphor ships tags (in `dist/index.mjs`), so `find.mjs` matches synonyms as well as names.

## Getting the real SVGs

The scripts read `@phosphor-icons/core` from the project's `node_modules`. If it isn't installed they download it once with `npm pack @phosphor-icons/core` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `assets/<weight>/`. Nothing from the library is bundled with this skill.

## Drawing each variant

- **thin, light, regular, bold:** line icons shipped as fills. Draw a *skeleton*: the same line drawing as strokes of that weight (8, 12, 16 or 24) with round caps and joins, then expand it with `node scripts/outline.mjs skeleton.svg out.svg`.
- **fill:** the body solid, the details cut out (12 units or more). Body with `fill="currentColor"`, cut-outs with `data-cut="true"`, then `outline.mjs`.
- **duotone:** the regular icon, plus the main body as its own path at `opacity="0.2"`, written **first**. In the skeleton add the body with `fill="currentColor" opacity="0.2"`. The two overlap; that is how Phosphor ships them.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 15.1% get at least one `check.mjs` FAIL (regular). Closest unrelated icon: median overlap 0.60; 24% are at 0.80 or more; 1.8% at 0.95 or more.
- **Same-object icons to name with `--same`:** the library's own icon for the object if it has one, e.g. `phosphor:regular:security-camera`.

## Use it next to the library

An icon Phosphor already has: `import { SecurityCamera } from "@phosphor-icons/react"`, then `<SecurityCamera weight="fill" />` for another weight. The component is the file name in PascalCase.

A new icon: `import { IconBase } from "@phosphor-icons/react"` and pass a `weights` Map of weight to `<path d="…"/>` elements, so `weight="fill"` and the others switch like built-in icons.

## Licence and attribution

MIT. Keep this notice with the project's third-party notices: `Copyright (c) 2023 Phosphor Icons`. A new icon is your own drawing in Phosphor's style; it is not part of Phosphor.

## Examples

None in this repo yet. The first PR that adds one puts it in `examples/phosphor/` (see "Contributing: add a library" in the README).

## Gotchas

- Never ship a stroke: every Phosphor file is a fill. `check.mjs` FAILs a file with `stroke-width` in it.
