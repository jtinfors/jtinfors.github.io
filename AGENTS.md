# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a static personal portfolio/CV website for Jens Tinfors, hosted on GitHub Pages at `jenstinfors.com`. There is no build step, no framework, and no dependencies to install.

## Deployment

Changes pushed to the `master` branch are automatically deployed via GitHub Pages. The custom domain is configured in `CNAME`.

## Architecture

The site renders shared content into the **`tech` theme**: a clean, light, mobile-first design for the consulting offer (Geist + Geist Mono, a vermilion-to-magenta accent, the original `{;}` hexagon icon from `favicon.ico` as its mark). It leads with `headline`, `lead` and the CTA, then `services`, about, CV and a contact band. The CSS is written mobile first (base styles for phones, `min-width` queries at 640px and 960px). The older themes are kept and can be previewed with `?theme=<name>`; `workshop` (the woodworking brand design) is still used by the Kol, Utsikt and apartment pages.

- `index.html` — minimal shell; loads `js/main.js` and hides the body until the theme has rendered.
- `content.json` — **all site text** (headline, lead, services, intro, leadership, CV entries, CTA, links, buzzwords). Edit text here, never in themes. Strings are HTML snippets (use `&amp;`, `&#39;` etc.), except `buzzwords` which are plain text.
- `js/main.js` — `DEFAULT_THEME` (`tech`), theme list (`THEMES`), `?theme=<name>` override, loads CSS and renders.
- `js/shared.js` — helpers used by themes (period formatting, CTA/fact lines, footer links, SVG icons).
- `themes/<name>/theme.js` — exports `render(content)` returning the page markup, plus optional `fonts`, `stylesheets`, `bodyClass` and `init(content)` (for scripts like the typewriter).
- `themes/<name>/style.css` — that theme's styles.
- `images/` — logos and photos; `favicon.ico` (root) is the site favicon, `images/mark.svg` the curl mark (favicon of the product pages).

Themes: `tech` (default, the consulting design), `workshop` (woodworking brand design), `classic` (original gold header with typewriter, uses Tachyons), `brutalist`, `editorial`, `green`, `luxury`, `maximalist`, `minimalist`, `organic`, `playful`, `latent` (generative wood grain, dithered portrait, streaming intro).

To add a theme: create `themes/<name>/theme.js` + `style.css` and add the name to `THEMES` in `js/main.js` (set `DEFAULT_THEME` to make it the live design).

## Product page: Kol

`kol/` is a standalone page for the Kol dresser at `/kol/` (Swedish: `/kol/?lang=sv`). It uses the `workshop` theme's stylesheet and imports its brand graphics (`mark`, `shaving`, `endGrain`, `dovetail`, `rule`, `label`, `stamp`), so keep those exports.

- `kol/content.json` — all text in English and Swedish, plus `shop`: `priceSek`, `deliveryWeeks`, `paymentLink` (a Stripe Payment Link), `termsUrl`, `privacyUrl`. Until both the price and the payment link are set, the page shows an "Ask about Kol" button that uses `cta.url` from the main `content.json`.
- `kol/page.js` — renders the page. `kol/viewer.js` — the three.js viewer (three.js loads from jsDelivr through the import map in `kol/index.html`).
- `kol/kol.glb` — the 3D model; each part is a named node. `kol/images/` — pictures rendered from that model.

## House page: Utsikt

`utsikt/` is a standalone concept page for the 4 × 10 m house at `/utsikt/` (Swedish: `/utsikt/?lang=sv`), built like the Kol page and using the same brand graphics from the `workshop` theme.

- `utsikt/content.json` — all text in English and Swedish. `plan.rooms[].at` is each number's place on the floor plan, in percent from the left and top. The "Ask" button uses `cta.url` from the main `content.json`.
- `utsikt/page.js` — renders the page. `utsikt/viewer.js` — the three.js viewer (doors, roof, evening light, sizes).
- `utsikt/utsikt.glb` — the 3D model, with one node for the house, one for the roof and one per door. `utsikt/images/` — pictures rendered from that model.

## Apartment page: Lägenhet 1202

`lagenhet/` is a standalone page for an 85 m² apartment at `/lagenhet/` (Swedish: `/lagenhet/?lang=sv`), built like the Utsikt page and using the same brand graphics from the `workshop` theme.

- `lagenhet/content.json` — all text in English and Swedish. `plan.rooms[].at` is each number's place on the floor plan, in percent from the left and top. The "Ask" button uses `cta.url` from the main `content.json`.
- `lagenhet/page.js` — renders the page, including the empty/furnished picture sliders. `lagenhet/viewer.js` — the three.js viewer (from above, or walking around inside).
- `lagenhet/model/` — `lagenhet.glb` with one node per group and room, the baked light as `light-*.webp`, the view through the windows, and `rooms.json` with the room outlines and the boxes you cannot walk through. The baked light only fits this exact model, so replace them together.
- `lagenhet/viewer.js` changes two of three.js's own shaders. If a new three.js version words them differently, the page shows a picture instead of the model, so test it after changing the version.

## Apartment page: Kilen 3 1201

`kilen-3-1201/` is a standalone page for a 50 m² apartment at `/kilen-3-1201/` (Swedish: `/kilen-3-1201/?lang=sv`), built like the Lägenhet page and using the same brand graphics from the `workshop` theme. The apartment is shown empty, so there is no furniture button and no picture sliders.

- `kilen-3-1201/content.json` — all text in English and Swedish. `plan.rooms[].at` is each number's place on the floor plan, in percent from the left and top. The "Ask" button uses `cta.url` from the main `content.json`.
- `kilen-3-1201/page.js` — renders the page. `kilen-3-1201/viewer.js` — the three.js viewer (from above, or walking around inside).
- `kilen-3-1201/model/` — `kilen-3-1201.glb`, the baked light as `light-*.webp`, the view through the windows, and `rooms.json` with the room outlines, the floor you can walk on, the mirrors and the lids shown from above. The baked light only fits this exact model, so replace them together.

## Local development

ES modules and `fetch` need HTTP (not `file://`): run `python3 -m http.server` and open `http://localhost:8000/?theme=<name>`, `http://localhost:8000/kol/`, `http://localhost:8000/utsikt/`, `http://localhost:8000/lagenhet/` or `http://localhost:8000/kilen-3-1201/`.
