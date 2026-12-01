---
name: ukrainian-type
description: Curates, verifies, and integrates expressive Ukrainian-designed and full-Cyrillic fonts (including handwritten scripts) instead of generic defaults like Inter, Roboto, or Montserrat. Use whenever building Ukrainian UI, websites, brands, posters, documents, or selecting Cyrillic or handwritten fonts for Ukrainian text.
license: MIT
compatibility: Requires Python 3.10+ with fonttools, brotli, and jsonschema (see requirements.txt) to verify real font binaries and validate the catalog. Network access is needed to fetch canonical font files from npm, GitHub, or official foundry pages.
metadata:
  author: getFrontend
  version: "1.0.0"
  catalog: data/fonts.json
---

# Ukrainian Type — Agent Skill

Teach your project to speak Ukrainian with authentic typography instead of falling back to Inter, Roboto, or Montserrat.

This skill ships **metadata, verification scripts, and procedures only** — it never stores or redistributes font binaries. You fetch the latest font files directly from canonical sources and verify both their license and their real Ukrainian glyph coverage before integrating them.

## Honesty & Safety Rules

- **Never fabricate verification.** Do not claim a font has full Ukrainian glyphs or a commercial license unless you actually inspected the license text and ran `scripts/check_glyphs.py` on the real font binary.
- **If offline or blocked, state it plainly.** Ask the user to download the font archive from the canonical `official_site` URL and pass the local path to `scripts/check_glyphs.py`.
- **Never use mirrors or aggregators.** Forbidden: VK, Archive.org, `ffont.ru`, `ofont.ru`, `dafontfree.io`, `befonts.com`, or random download portals.
- **Never set `verified_by_human: true`.** Only a human reviewer may set `verified_by_human: true` and `verified_date` in [data/fonts.json](data/fonts.json) after legal review.
- **`country_of_origin` is factual metadata only.** Do not filter fonts out by country of origin unless the user explicitly asks for Ukrainian-origin-only fonts.

---

## Step-by-Step Procedure

Follow these nine steps in order whenever a Ukrainian typography task is triggered.

### 1. Trigger

Activate this skill when:
- Designing or coding a Ukrainian-language website, web app, UI, poster, landing page, brand, or official document.
- The user asks for Ukrainian fonts, Cyrillic pairings, or handwritten/script fonts in Ukrainian.
- You are about to choose `font-family` for any project containing Ukrainian text.

### 2. Clarify Context

Identify:
- **Mood & voice** (e.g., civic/official, warm artisanal bakery, sharp tech startup, school notebook, cultural identity poster).
- **Role** (display headline, body text, UI labels, monospace data, handwritten accent).
- **Constraints** (commercial use allowed, self-hosted WOFF2, offline bundle, variable font preference, Ukrainian-designer-only preference).

Ask **at most one** concise clarifying question if critical constraints (such as commercial vs. personal use) are ambiguous. Otherwise, state your assumptions explicitly and proceed.

### 3. Select Candidates from the Catalog

Read [data/fonts.json](data/fonts.json).

- Pick **2–3 candidates** matching the requested `moods`, `category`, and `best_for` (checking `avoid_for`).
- Propose a concrete **font pairing** (e.g., display/accent + readable body or UI face using `pairs_with`).
- Explain each recommendation in **one sentence**.
- **Do not pick generic defaults** (`Inter`, `Roboto`, `Montserrat`, `Open Sans`, `Arial`) unless the user explicitly requested them.
- Prefer `status: "verified"` entries when immediate commercial self-hosting is needed; highlight `status: "draft"` Ukrainian fonts clearly with their verification caveat when they are the strongest aesthetic match.

### 4. Fetch from Canonical Source Only

Resolve font binaries strictly from `sources[]` in [data/fonts.json](data/fonts.json), in this priority order:

1. **`npm`** (`@fontsource/<pkg>`): install via `npm install @fontsource/<pkg>` or inspect version via `npm view @fontsource/<pkg> version` and copy the WOFF2 files from `node_modules/@fontsource/<pkg>/files/`.
2. **`github`** (pinned `repo`, `path`, and `ref`): fetch from the exact repository path (for example, `MacPaw/Fixel` has no GitHub Releases — its WOFF2 files live directly under `fonts/webfonts/` and variable TTF under `fonts/variable/FixelVariable.ttf`).
   - If the GitHub REST API hits a rate limit, fall back to `https://raw.githubusercontent.com/<repo>/<ref>/<path>` or `git clone --depth 1`.
3. **`official_site`**: direct the user to download the official archive from the foundry/institution URL when automated download requires login or manual acceptance (e.g., Rentafont, MyFonts, Tunera, Ministry of Culture).

Never substitute unofficial mirrors if a canonical source is unreachable; instead ask the user to supply the downloaded font file.

### 5. Verify License

Before integrating a font:
- Open the actual `LICENSE`, `OFL.txt`, or EULA file from the **same canonical source** you fetched the font from (e.g., `node_modules/@fontsource/<pkg>/LICENSE` or `<repo>/OFL.txt`).
- Compare it against `license.spdx`, `license.commercial_use`, and `license.notes` in [data/fonts.json](data/fonts.json).
- **Stop and ask for human confirmation** before commercial deployment if:
  - the entry has `status: "draft"`,
  - `license.commercial_use` is `false` or `"verify"`,
  - the downloaded license text differs from the catalog, or
  - the license carries special conditions (e.g., `CC-BY-ND-4.0` prohibiting subsetting/modification, freemium weight limits like Bandera Text / Irpin Type, or custom restrictions like Misto).

### 6. Verify Glyphs on the Real Font File

Run [scripts/check_glyphs.py](scripts/check_glyphs.py) on every font binary you plan to ship:

```bash
python3 scripts/check_glyphs.py path/to/font.woff2
# Machine-readable output:
python3 scripts/check_glyphs.py --json path/to/font.woff2
```

Required coverage checked by the script:
- All **33 uppercase** and **33 lowercase** Ukrainian letters, especially `Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`.
- Ukrainian apostrophe `ʼ` (`U+02BC`) and right single quotation mark `’` (`U+2019`).
- Quotes `«»` (`U+00AB`/`U+00BB`) and `„“` (`U+201E`/`U+201C`), plus em-dash `—` (`U+2014`) and en-dash `–` (`U+2013`).
- Optional (reported in output, fails only with `--strict-optional`): combining acute stress mark (`U+0301`), hryvnia sign `₴` (`U+20B4`), non-breaking space (`U+00A0`), ellipsis (`U+2026`).

**Known real-world note:** Some otherwise excellent Ukrainian fonts (such as `Fixel v1.000`, `Marck Script`, and `Neucha`) contain all 33+33 Ukrainian letters and `’` (`U+2019`), but omit `ʼ` (`U+02BC`). When `check_glyphs.py` reports only `U+02BC` missing, document that fact, either pass `--allow-u2019-fallback` and use `’` (`U+2019`) consistently in copy, or pick a font with full `U+02BC` support (such as `Arsenal`, `Playpen Sans`, `Caveat`, `Bitter`, or `IBM Plex Mono`).

### 7. Integrate with Proper Ukrainian Web Typography

See [examples/ukrainian-typography.css](examples/ukrainian-typography.css) for a complete template. Always include:

1. **Self-hosted `@font-face` in WOFF2** with `font-display: swap;` and explicit `font-weight` / `font-style`.
2. **Document language attribute:** `<html lang="uk">` (enables proper hyphenation, screen-reader pronunciation, and OpenType `cyrl/UKR` `locl` rules where supported).
3. **Fallback stack** from `fallback_stack` in [data/fonts.json](data/fonts.json) with matching category metrics.
4. **Ukrainian typographic conventions in copy:**
   - Use Ukrainian apostrophe `ʼ` (`U+02BC`, or `’` `U+2019` if verified binary lacks `U+02BC`) — never straight ASCII `'` in prose (e.g., `мʼята`, `обʼєкт`, `подвірʼя`).
   - Use guillemets `«…»` for primary quotes and `„…“` for nested quotes.
   - Use non-breaking spaces (`\u00A0` / `&nbsp;`) after single-letter prepositions/conjunctions (`у`, `в`, `і`, `й`, `з`, `о`, `я`) and before em-dashes (`—`) so they never orphan at line ends.
   - Use em-dash `—` surrounded by spaces for clause pauses and en-dash `–` for numeric ranges (`2014–2026`).

### 8. Render Test

Render the actual page in a browser (or headless browser screenshot) with the Ukrainian pangram:

> «Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів!»

Also test an apostrophe word (`мʼята / м’ята`) and price (`250 ₴`) if relevant. Confirm:
- `document.fonts` reports each target family as `loaded` (no silent fallback to Arial/Times/system sans).
- Diacritics on `ґ`, `є`, `і`, `ї`, `й`, quotes `«»`, and apostrophe render cleanly without tofu (`□`) or mismatched fallback glyphs.

### 9. Deliver a Concise Report

Conclude every task with a short structured summary containing:
- **Selected fonts & pairing** (1-line rationale each).
- **License** (SPDX/terms, commercial status, whether human sign-off is still required).
- **Canonical source & exact version** (npm package version, git commit SHA, or download date).
- **Glyph check result** (exact `check_glyphs.py` output summary).
- **Render test confirmation** (or explicit note if a headless browser was unavailable).
- **Production CSS snippet** (`@font-face` + font stack).

---

## Bundled Files

- [data/fonts.json](data/fonts.json) — Curated catalog of Ukrainian-designed and full-Cyrillic fonts with per-fact `source_url` provenance.
- [data/fonts.schema.json](data/fonts.schema.json) — JSON Schema (Draft 2020-12) for catalog entries.
- [scripts/check_glyphs.py](scripts/check_glyphs.py) — Font binary coverage verifier (TTF, OTF, WOFF, WOFF2, variable).
- [scripts/validate_catalog.py](scripts/validate_catalog.py) — Catalog schema, provenance, and mirror-blocklist validator.
- [examples/ukrainian-typography.css](examples/ukrainian-typography.css) — Production `@font-face` and Ukrainian typography baseline.
- [evals/evals.json](evals/evals.json) — Five evaluation scenarios testing skill triggering, selection, verification, and reporting.
