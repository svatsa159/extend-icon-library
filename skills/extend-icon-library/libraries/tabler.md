# Tabler Icons

Measured with `scripts/profile.mjs` on `@tabler/icons` 3.56 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "tabler",
  "title": "Tabler Icons",
  "aliases": [
    "@tabler/icons",
    "@tabler/icons-react"
  ],
  "package": "@tabler/icons",
  "source": "https://github.com/tabler/tabler-icons",
  "licence": "MIT",
  "attribution": "Copyright (c) 2020-2026 Paweł Kuna",
  "built": "stroke",
  "naming": "kebab-case, often category prefix (device-cctv)",
  "defaultVariant": "outline",
  "defaultVariants": [
    "outline",
    "filled"
  ],
  "variants": {
    "outline": {
      "dir": "icons/outline"
    },
    "filled": {
      "dir": "icons/filled"
    }
  },
  "tags": "tabler",
  "write": {
    "multilineRoot": true,
    "firstChild": "<path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />",
    "classInRoot": "icon-tabler-[\\w-]+"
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

- **Grid:** 24. Stroke 2, round caps and joins.
- **Size:** median 0.83 of the canvas, margin about 2 units (a smaller live area than Lucide's).
- **Line weight as rendered:** median 2.18 px at 24 px.
- **Corner radius:** 1 to 2 for most bodies; a few large ones use 3 (`vault`, `server-2`).

## Variants

`outline` and `filled` (fewer icons; filled with `currentColor`). Draw both unless the project uses one.

## How it draws

- `<path>` only. Circles are two arcs (`a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`), never `<circle>`.
- Dots are `l.01 0`. Commands are space-separated with an explicit `0` (`a1 1 0 0 1 1 -1`).
- One `<path>` per part of the object. No drawn path ends in `z` (none of the 5,543 outline icons has one): a closed body returns to its start with a last line (`v-14`, `l0 -14`).
- A tall upright body is 12 or 14 wide and 18 high with radius 2 (`device-mobile` is 12 wide; `wash-machine`, `cooker` and `notes` are 14).
- The first child is always the invisible `<path stroke="none" d="M0 0h24v24H0z" fill="none" />`. `finalize.mjs` adds it.

## File and naming

- Multi-line root with `class="icon icon-tabler icons-tabler-outline icon-tabler-<name>"`.
- Names are often category-prefixed: `device-cctv`, `brand-x`, `tools-kitchen-2`.

## Is it really missing?

Tabler ships tags and categories (`icons.json`), so `find.mjs` matches synonyms as well as names.

## Getting the real SVGs

The scripts read `@tabler/icons` from the project's `node_modules`. If it isn't installed they download it once with `npm pack @tabler/icons` into `~/.cache/extend-icon-library` (no install scripts run). The icons are in `icons/outline/` and `icons/filled/`. Nothing from the library is bundled with this skill.

## Drawing each variant

- **outline:** stroke-built. Write the SVG directly.
- **filled:** the body becomes one filled silhouette and the details become cut-outs at least 1 display px wide. Draw a skeleton (`fill="currentColor"` body, `data-cut="true"` cut-outs) and run `outline.mjs`.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): 8.4% get at least one `check.mjs` FAIL (outline). Closest unrelated icon: median overlap 0.79; 48% are at 0.80 or more; 6.1% at 0.95 or more.
- **Same-object icons to name with `--same`:** the library's own icon for the object if it has one, e.g. `tabler:outline:device-cctv`.

Tabler is heavily memorised by models. In testing, a "fresh" Tabler fridge came out byte-identical to the real file (overlap 1.00).

## Use it next to the library

An icon Tabler already has: `import { IconScooter } from "@tabler/icons-react"` (`Icon` plus the file name in PascalCase; a filled one adds `Filled`, as in `IconMotorbikeFilled`). In the webfont it is `<i class="ti ti-scooter"></i>`.

A new icon:

```js
import { createReactComponent } from "@tabler/icons-react";
export const IconTiffin = createReactComponent("outline", "tiffin", "Tiffin", [
  ["path", { d: "…", key: "svg-0" }],
  ["path", { d: "…", key: "svg-1" }],
]);
```

## Licence and attribution

MIT. Keep this notice with the project's third-party notices: `Copyright (c) 2020-2026 Paweł Kuna`. A new icon is your own drawing in Tabler's style; it is not part of Tabler Icons.

## Examples

None in this repo yet. The first PR that adds one puts it in `examples/tabler/` (see "Contributing: add a library" in the README).

## Gotchas

- Use `<path>` for everything, circles included, or `check.mjs` will WARN about foreign elements.
