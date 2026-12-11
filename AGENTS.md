# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a static personal portfolio/CV website for Jens Tinfors, hosted on GitHub Pages at `jenstinfors.com`. There is no build step, no framework, and no dependencies to install.

## Deployment

Changes pushed to the `master` branch are automatically deployed via GitHub Pages. The custom domain is configured in `CNAME`.

## Architecture

The site renders shared content into the **`workshop` theme**, which implements the Tinfors Creative brand identity (Birch/Walnut wood tones, Tomato/Mustard/Robin's Egg accents, Fraunces + Instrument Sans + DM Mono, the curl mark, dovetails, end grain, shavings, the rule). The older themes are kept and can be previewed with `?theme=<name>`.

- `index.html` — minimal shell; loads `js/main.js` and hides the body until the theme has rendered.
- `content.json` — **all site text** (intro, leadership, CV entries, links, buzzwords). Edit text here, never in themes. Strings are HTML snippets (use `&amp;`, `&#39;` etc.), except `buzzwords` which are plain text.
- `js/main.js` — `DEFAULT_THEME` (`workshop`), theme list (`THEMES`), `?theme=<name>` override, loads CSS and renders.
- `js/shared.js` — helpers used by themes (period formatting, CTA/fact lines, footer links, SVG icons).
- `themes/<name>/theme.js` — exports `render(content)` returning the page markup, plus optional `fonts`, `stylesheets`, `bodyClass` and `init(content)` (for scripts like the typewriter).
- `themes/<name>/style.css` — that theme's styles.
- `images/` — logos and photos; `images/mark.svg` is the curl mark (favicon).

Themes: `workshop` (default, the brand design), `classic` (original gold header with typewriter, uses Tachyons), `brutalist`, `editorial`, `green`, `luxury`, `maximalist`, `minimalist`, `organic`, `playful`, `latent` (generative wood grain, dithered portrait, streaming intro).

To add a theme: create `themes/<name>/theme.js` + `style.css` and add the name to `THEMES` in `js/main.js` (set `DEFAULT_THEME` to make it the live design).

## Local development

ES modules and `fetch` need HTTP (not `file://`): run `python3 -m http.server` and open `http://localhost:8000/?theme=<name>`.
