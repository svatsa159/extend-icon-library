# Hugeicons (free set)

Measured with `scripts/profile.mjs` on `@hugeicons/core-free-icons` 4.4 (December 2026). Re-run it on the version in front of you: libraries change.

```json library
{
  "name": "hugeicons",
  "title": "Hugeicons (free set)",
  "aliases": [
    "hugeicon",
    "@hugeicons/react",
    "@hugeicons/core-free-icons"
  ],
  "package": "@hugeicons/core-free-icons",
  "source": "https://github.com/hugeicons/hugeicons",
  "licence": "MIT (free tier only; never learn from Pro styles)",
  "attribution": "Copyright (c) 2025 Hugeicons",
  "built": "stroke",
  "naming": "PascalCase + Icon in code, kebab-case on the site (cctv-camera)",
  "defaultVariant": "stroke-rounded",
  "defaultVariants": [
    "stroke-rounded"
  ],
  "variants": {
    "stroke-rounded": {
      "dir": "dist/esm",
      "format": "hugeicons-js"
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
- **Size:** median 0.90 of the canvas.
- **Line weight as rendered:** median 1.63 px at 24 px.

## Variants

Free: `stroke-rounded` only. The other nine styles are Pro (paid, not open source). **Never learn from or imitate the Pro styles.**

## How it draws

- Many short paths. Curves are cubic beziers with 4 to 5 decimals.
- Secondary parts are sometimes at `opacity="0.4"`.

## File and naming

- The package ships icons as JS arrays, not SVG files. `libs.mjs` converts them to SVG once (into the cache) for measuring.
- Names: `PascalCase` plus `Icon` in code (`CctvCameraIcon`), kebab-case on the site (`cctv-camera`).

## Is it really missing?

The free package ships no tags, so `find.mjs` matches names only. Try more synonyms.

## Getting the real SVGs

The scripts read `@hugeicons/core-free-icons` from the project's `node_modules`. If it isn't installed they download it once with `npm pack @hugeicons/core-free-icons` into `~/.cache/extend-icon-library` (no install scripts run). The icons are JS files in `dist/esm/`; the converted SVGs land in `~/.cache/extend-icon-library/hugeicons-svg/<version>/`. Nothing from the library is bundled with this skill.

## Drawing each variant

Stroke-built: write the SVG directly, with absolute commands.

## Copy check

Run `similar.mjs` on every new icon (SKILL.md step 5). For this library:

- **FAIL (a copy):** overlap of 0.80 or more with an icon of the *same object* (named with `--same`), or 0.98 or more with *any* icon.
- **WARN (look at it):** 0.80 to 0.98 with an unrelated icon. Put the pair on a lineup.
- **How its own icons score** (December 2026, about 160 icons per set): not measured yet for this set.
- **Same-object icons to name with `--same`:** the library's own icon for the object if it has one, e.g. `hugeicons::cctv-camera`.

## Use it next to the library

An icon Hugeicons already has (free set): `import { HugeiconsIcon } from "@hugeicons/react"` and `import { Camera01Icon } from "@hugeicons/core-free-icons"`, then `<HugeiconsIcon icon={Camera01Icon} />`.

A new icon:

```js
const TiffinIcon = [["path", { d: "…", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: "1.5", key: "0" }]];
// then: <HugeiconsIcon icon={TiffinIcon} />
```

## Licence and attribution

The free set is MIT. Keep this notice with the project's third-party notices: `Copyright (c) 2025 Hugeicons`. The Pro styles are not open source. A new icon is your own drawing in the free set's style; it is not part of Hugeicons.

## Examples

None in this repo yet. The first PR that adds one puts it in `examples/hugeicons/` (see "Contributing: add a library" in the README).

## Gotchas

- Only the free `stroke-rounded` style may be studied. If a project uses a Pro style, say so and stop.
