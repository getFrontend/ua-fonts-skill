---
name: ukrainian-type
description: Curates, verifies, and integrates 148 Ukrainian-designed (63) and verified non-Russian full-Cyrillic (85) web fonts instead of generic or Russian-Cyrillicized defaults (Roboto, Montserrat, PT Sans, JetBrains Mono, Caveat). Use whenever building Ukrainian UI, websites, brands, posters, documents, or selecting Cyrillic or handwritten fonts for Ukrainian text.
license: MIT
compatibility: Requires Python 3.10+ with fonttools, brotli, and jsonschema (see requirements.txt) to verify real font binaries and validate the catalog. Network access is needed to fetch canonical font files from npm, GitHub, or official foundry pages.
metadata:
  author: getFrontend
  version: "2.1.0"
  catalog: data/fonts.json
---

# Ukrainian Type — Agent Skill

Teach your project to speak Ukrainian with authentic typography using a catalog of **148 vetted fonts** (**63 Ukrainian** — 40 fully free + 23 free individual weights — and **85 verified non-Russian** global web fonts), instead of falling back to generic defaults or fonts Cyrillicized by Russian studios.

This skill ships **metadata, verification scripts, and procedures only** — it never stores or redistributes font binaries. You fetch font files directly from canonical sources and verify both their license and their real Ukrainian glyph coverage before integrating them.

## Honesty, Provenance & Safety Rules

- **Never fabricate verification.** Do not claim a font has full Ukrainian glyphs or a commercial license unless you actually inspected the license text and ran `scripts/check_glyphs.py` on the real font binary.
- **Avoid Russian authorship and Russian Cyrillicization studios.** Check `exclusions[]` in [data/fonts.json](data/fonts.json) before recommending any font outside the catalog. Excluded families include ParaType/CSTM (`PT Sans`, `PT Serif`, `Roboto`, `Golos Text`), Cyreal / Alexei Vanyashin Cyrillicizations (`Montserrat`, `Nunito`, `Raleway`, `Lora`, `Playfair Display`, `Merriweather`, `Caveat`, `Amatic SC`, `Bad Script`, `Shantell Sans`), and other Russian authors/Cyrillicizers (`Manrope`, `JetBrains Mono`, `Fira Code`, `Playpen Sans`, `Neucha`, `Marck Script`). Users can audit live sites via [Шрифторіз](https://shryftoriz.online/).
- **Avoid lazy generic defaults.** Entries marked `avoid_as_generic_default: true` (`Inter`, `Open Sans`, `Arimo`, `Carlito`, `Tinos`, `Roboto Mono`, `Cousine`) are verified non-Russian fallbacks, not creative first picks — prefer expressive Ukrainian or distinct global faces unless the user explicitly asks for them.
- **Never use mirrors or aggregators.** Forbidden: VK, Archive.org, `ffont.ru`, `ofont.ru`, `dafontfree.io`, `befonts.com`, or random download portals.
- **Never set `verified_by_human: true`.** Only a human reviewer may set `verified_by_human: true` and `verified_date` in [data/fonts.json](data/fonts.json) after legal review.
- **If offline or blocked, state it plainly.** Ask the user to download the official archive and pass the local path to `scripts/check_glyphs.py`.

---

## Step-by-Step Procedure

Follow these nine steps in order whenever a Ukrainian typography task is triggered.

### 1. Trigger

Activate this skill when:
- Designing or coding a Ukrainian-language website, web app, UI, poster, landing page, brand, or official document.
- The user asks for Ukrainian fonts, Cyrillic pairings, monospace code fonts without Russian origin, or handwritten/script fonts in Ukrainian.
- You are about to choose `font-family` for any project containing Ukrainian text.

### 2. Clarify Context

Identify:
- **Mood & voice** (e.g., SaaS/product UI, civic/official document, warm artisan bakery, school notebook, cultural identity poster).
- **Role** (display headline, body text, UI labels, monospace code/tables, handwritten accent).
- **Constraints** (commercial use allowed, self-hosted WOFF2 vs Google Fonts/Fontsource CDN, Ukrainian-designer-only preference, strict stress mark `U+0301` or `₴` needs).

Ask **at most one** concise clarifying question if critical constraints (such as commercial vs. personal use) are ambiguous. Otherwise, state your assumptions explicitly and proceed.

### 3. Select Candidates from the Catalog

Read [data/fonts.json](data/fonts.json) (148 entries across `ukrainian_free`, `ukrainian_free_weights`, and `global_non_russian`).

- Pick **2–3 candidates** matching the requested `category`, `moods`, and `best_for` (checking `avoid_for` and skipping `avoid_as_generic_default: true` unless requested).
- Prioritize Ukrainian-designed faces first (`Fixel`, `Road UI`, `Road UA`, `Proba Nav2` [non-commercial], `Arsenal`, `Arsenal SC`, `Nyght Serif`, `Kyiv*Type`, `Zakon Text`, `e-Ukraine`, `Volja`, `NAMU`, `Misto`, `Ermilov`, `Kharkiv Tone`, `Kobzar KS`, `Козіяр`, `Propysy`), paired with verified non-Russian companions (`Geist Mono`, `IBM Plex Mono`, `Cascadia Code`, `Commissioner`, `Onest`, `Geologica`, `Unbounded`, `Source Serif 4`, `Bitter`, `Spectral`, `Brygada 1918`, `Pacifico`, `Pangolin`, `Andika`, `Handjet`).
- Propose a concrete **font pairing** and explain each font in **one sentence**.
- Check `glyph_check.has_all_ukrainian_letters`: **skip** any `draft` Google Font where `glyph_check` recorded missing `Є І Ї Ґ` in its Fontsource WOFF2 unless verified against a newer upstream binary.

### 4. Fetch from Canonical Source Only

Resolve font binaries strictly from `sources[]` in [data/fonts.json](data/fonts.json), in this priority order:

1. **`npm`** (`@fontsource/<pkg>`): install via `npm install @fontsource/<pkg>` and copy the WOFF2 files from `node_modules/@fontsource/<pkg>/files/`.
2. **`github`** (pinned `repo`, `path`, and `ref`): fetch from the exact repository path:
   - `MacPaw/Fixel` has no GitHub Releases — fetch WOFF2 from `fonts/webfonts/` or variable TTF from `fonts/variable/FixelVariable.ttf`.
   - `agentyzmin/Road-UI-Font` ships ready WOFF2 in `Road UI/WEB/`; `agentyzmin/Road-UA-Font` ships WOFF2 in `Road UA/WOFF, WOFF2/`; `agentyzmin/Proba-Nav-Font` ships WOFF2 in `ProbaNav2/WOFF, WOFF2/` (non-commercial `CC-BY-NC-ND-4.0`).
   - If the GitHub API hits a rate limit, fall back to `https://raw.githubusercontent.com/<repo>/<ref>/<path>` or `git clone --depth 1`.
3. **`official_site`**: direct the user to download the official archive from the foundry/Rentafont/institution page. **Rentafont tip:** downloading free Ukrainian fonts on Rentafont is free, while Rentafont's hosted Web CDN is paid — always self-host the downloaded files locally as WOFF2.

### 5. Verify License

Before integrating a font:
- Open the actual `LICENSE`, `OFL.txt`, or EULA file from the **same canonical source** you fetched the font from.
- Compare it against `license.spdx`, `license.commercial_use`, and `license.notes` in [data/fonts.json](data/fonts.json).
- Respect special license rules:
  - **`CC-BY-ND-4.0` / `CC-BY-NC-ND-4.0`** (`Road UI`, `Road UA`, `Proba Nav2` [non-commercial only], `Kyiv*Type`, `NAMU`, `UAF Memory`, `DR Refunk FREE`): **do NOT modify or subset font files** — ship the original webfont binaries unchanged and include author attribution.
  - **`ukrainian_free_weights` / Demo cuts**: verify whether the free weight covers **Web (`@font-face`)** or Desktop-only (e.g., `Otoiwo Grotesk` Extra Light, `Epoch YP Demo`, `Vernyhora Demo`).
  - **`Zakon Text (2026 beta)`**: only `Zakon Text` is open beta (`Zakon Decor` and `Zakon Letterpress` are closed-license); confirm commercial web terms in the official archive.
- **Stop and ask for human confirmation** before commercial deployment if `status` is `"draft"`, `commercial_use` is `"verify"`/`false`, or the bundled EULA differs from the catalog.

### 6. Verify Glyphs on the Real Font File

Run [scripts/check_glyphs.py](scripts/check_glyphs.py) on every font binary you plan to ship:

```bash
python3 scripts/check_glyphs.py path/to/font.woff2
python3 scripts/check_glyphs.py --json path/to/font.woff2
```

Required coverage:
- All **33 uppercase** and **33 lowercase** Ukrainian letters, especially `Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`.
- Ukrainian apostrophe `ʼ` (`U+02BC`) and right single quotation mark `’` (`U+2019`).
- Quotes `«»` and `„“`, dashes `—` and `–`.
- Optional (reported in output; fails only with `--strict-optional`): combining acute stress mark (`U+0301`), hryvnia sign `₴` (`U+20B4`), non-breaking space (`U+00A0`).

**Known real-world finding:** Some verified Ukrainian/global fonts (`Fixel v1.000`, `Hack v3.003`, `Wix Madefor`, `Yanone Kaffeesatz`, `Ruda`, `Gabriela`) include all 33+33 Ukrainian letters and `’` (`U+2019`), but omit `ʼ` (`U+02BC`). Document this honestly and either pass `--allow-u2019-fallback` (using `’` U+2019 consistently) or choose a font with full `U+02BC` support (`Road UI`, `Arsenal`, `IBM Plex Mono`, `Geist`, `Bitter`, `Pangolin`, `Pacifico`).

### 7. Integrate with Proper Ukrainian Web Typography

See [examples/ukrainian-typography.css](examples/ukrainian-typography.css). Always include:
1. **Self-hosted `@font-face` in WOFF2** with `font-display: swap;`.
2. **`<html lang="uk">`** in document markup.
3. **Fallback stack** from `fallback_stack` in [data/fonts.json](data/fonts.json).
4. **Ukrainian typography in copy:** apostrophe `ʼ` (`U+02BC`, or `’` `U+2019` where verified binary lacks `U+02BC`), guillemets `«…»` (nested `„…“`), non-breaking spaces `&nbsp;` after single-letter prepositions (`у`, `в`, `і`, `й`, `з`, `о`, `я`) and before `—`, en-dash `–` for ranges (`2026–2027`).

### 8. Render Test

Screenshot or inspect the rendered page in a browser with the Ukrainian pangram:

> «Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів!»

Verify via `document.fonts` that every target family loaded cleanly with zero fallback to system fonts and zero tofu (`□`).

### 9. Deliver a Concise Report

Conclude with: selected fonts & pairing (1-line rationale each), verified license (and any CC-BY-ND / human-review note), canonical source + exact version (npm version, git commit SHA, or download date), `check_glyphs.py` summary, render test result, and production CSS.
