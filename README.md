# Ukrainian Type (`ukrainian-type`)

**An open-source Agent Skill and interactive 148-font catalog teaching AI coding agents to choose, verify, and integrate authentic Ukrainian (63) and curated international (85) web fonts — excluding Russian-origin typefaces, Russian rightsholders, and Russian sources.**

[Українська версія (README.uk.md)](README.uk.md) · [Interactive Gallery (GitHub Pages)](https://getfrontend.github.io/ua-fonts-skill/) · [Agent Skills Standard](https://agentskills.io/specification)

![Before and after using the ukrainian-type Agent Skill](assets/hero-before-after.png)

---

## The Problem

When asked to build a Ukrainian website, document, poster, or app, AI agents almost always fall back to **Roboto, Montserrat, PT Sans, JetBrains Mono, Caveat, or Inter**:

- Many popular Google Fonts have Western Latin designers, yet their Cyrillic glyphs were drawn or consulted by Russian studios (**ParaType**, **Cyreal / Alexei Vanyashin**, **CSTM Fonts**, **Jovanny Lemonad**, **Denis Masharov**).
- Existing tools filter only by *"supports Cyrillic"* — they do not know about **63 Ukrainian-designed typefaces** (**Fixel, Road UI, Road UA, Proba Nav2, Arsenal, Arsenal SC, Kyiv\*Type, e-Ukraine, Nyght Serif, Zakon Text, KTF Metro, UAF Memory, NAMU, Volja, Kharkiv Tone, Misto, Ermilov, Kobzar KS, Koziyar, Rutenia, Propysy**, plus 23 families with free individual weights).
- Even fonts listed as "Cyrillic" on Google Fonts sometimes ship incomplete Ukrainian subsets missing `Є, І, Ї, Ґ` — our automated `check_glyphs.py` binary audit caught 10 such WOFF2 packages directly.

## Quick-Start Pairings

| Use Case | Recommended Pairing | Why |
| --- | --- | --- |
| **SaaS, UI & Product** | **Fixel** or **Road UI** + **IBM Plex Mono** / **Geist Mono** | Clean Ukrainian UI grotesque + crisp international monospace (OFL-1.1 / CC-BY-ND-4.0) |
| **Media & Editorial** | **Nyght Serif** + **Arsenal** (or **Source Serif 4** / **Brygada 1918**) | 100% Ukrainian editorial serif + readable grotesque |
| **Official / Civic Docs** | **Arsenal SC** + **Arsenal** or **Zakon Text** / **Road UA** | Institutional hierarchy with full `ґ є і ї ʼ` and stress mark `U+0301` |
| **Craft, Bakery & Culture** | **Mak** + **Road UI** (or **Kobzar KS** / **Pacifico**) | Expressive Ukrainian craft display + clean UI body (replaces Caveat) |
| **Kids & School** | **Pangolin** + **Andika** (or **Propysy**) | Early-reader legibility with `ґ є і ї ʼ` + stress mark `U+0301` |
| **Identity & Posters** | **Kyiv\*Type Titling** / **Volja** / **NAMU Pro** / **Unbounded** + **Fixel** | High-character Ukrainian display paired with a restrained UI face |

## What's Inside

This repository contains **zero font binaries**. It ships:

1. **`SKILL.md`** — A 9-step Agent Skill (v2.4.0) following the [Agent Skills open specification](https://agentskills.io/specification), complete with a Quick-Pick Pairing Matrix, token-efficient catalog lookup commands, Russian-source exclusions, `CC BY-ND 4.0` no-subsetting rules, and Rentafont self-hosting guidance.
2. **`data/fonts.json`** — **148 curated fonts** (`40` Ukrainian fully free + `23` Ukrainian free individual weights + `85` curated international fonts), with **137 programmatically verified** on real WOFF2/OTF/TTF binaries and **100% (148/148)** gallery previews (`111` live webfont previews + `37` vector SVG specimens), structured `exclusions[]`, and `references[]`, validated against `data/fonts.schema.json`.
3. **`scripts/check_glyphs.py`** — Verifies real TTF, OTF, WOFF, WOFF2, and variable font binaries for all 33+33 Ukrainian letters (`Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`), apostrophes (`U+02BC` & `U+2019`), guillemets (`«»`), nested quotes (`„“`), dashes (`—`, `–`), and optional stress mark (`U+0301`) & hryvnia (`₴`).
4. **`scripts/validate_catalog.py`** — Enforces JSON Schema, provenance URLs, canonical source rules, disallowed mirror blocklist, and human license verification rules.
5. **`scripts/build_previews.py`** — License-safe gallery preview builder: exports open-license (`OFL-1.1` / `CC-BY*`) WOFF2 files into [`getFrontend/ua-fonts-cdn`](https://github.com/getFrontend/ua-fonts-cdn) (without modifying `CC-BY-ND-4.0`), renders theme-aware vector SVG specimens (`currentColor`) for restricted licenses, and records `check_glyphs.py` results.
6. **`index.html` + `gallery/`** — Zero-build GitHub Pages specimen gallery with live Before/After comparator, interactive distribution chart, live pairing cards, live Ukrainian pangram tester with font-size slider, precision glyph/license filters, interactive Font Inspector modal, clickable font pairings, exclusions audit, and source references.

---

## Installation

`ukrainian-type` follows the open [Agent Skills specification](https://agentskills.io/specification).

### Option 1: Install via `npx skills` (recommended — Claude Code, Cursor, Codex, OpenCode, and 75+ agents)

Per the official [`vercel-labs/skills`](https://github.com/vercel-labs/skills) CLI documentation (Node.js 22.20+):

```bash
# Install into the current project
npx skills add getFrontend/ua-fonts-skill

# Or install globally across projects
npx skills add getFrontend/ua-fonts-skill -g
```

### Option 2: Manual install for Claude Code

Per the official [Claude Code Skills documentation](https://code.claude.com/docs/en/skills):

```bash
# Project-level
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git .claude/skills/ukrainian-type

# Personal (all projects)
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git ~/.claude/skills/ukrainian-type
```

### Python Verification & Catalog Scripts

```bash
pip install -r requirements.txt
python3 scripts/check_glyphs.py path/to/font.woff2
python3 scripts/validate_catalog.py
```

---

## How to Verify a Font License & Origin

Agents **never** set `license.verified_by_human: true` automatically. Before commercial deployment:

1. Fetch the font strictly from its canonical source (`npm`, pinned `GitHub` path, or `official_site` — never VK, Archive.org, or scraper portals).
2. Read the actual `LICENSE`, `OFL.txt`, or EULA bundled inside that exact package or archive.
3. Check four practical rules:
   - **Rentafont:** downloading free Ukrainian fonts is free, while Rentafont's Web CDN is paid — self-host locally as WOFF2.
   - **CC BY-ND 4.0** (`Road UI`, `Road UA`, `Kyiv*Type`, `NAMU`, `UAF Memory`, `DR Refunk FREE`): do not modify or subset binaries; credit the authors.
   - **Free promo/demo weights:** verify whether Web (`@font-face`) is included (e.g., `Otoiwo Grotesk` Extra Light, `Epoch YP Demo`, `Vernyhora Demo`, `Zakon Text` beta).
   - **Origin audit:** verify live websites against Russian-origin fonts using [Шрифторіз](https://shryftoriz.online/).

See [`todo_for_human.md`](todo_for_human.md) for the current human review queue (including the 10 Google Fonts flagged by `check_glyphs.py`).

---

## How to Contribute a Font

1. Confirm the font has a canonical source and no Russian authorship, Russian Cyrillicization, or Russian rightsholder. Never commit font binaries to this repo.
2. Run `python3 scripts/check_glyphs.py /path/to/Font.woff2` locally.
3. Add an entry to [`data/fonts.json`](data/fonts.json) with `fact_sources` URLs and `origin_group` (`ukrainian_free`, `ukrainian_free_weights`, or `global_non_russian`).
4. Run `python3 scripts/validate_catalog.py` and open a Pull Request.

---

## License

- **Code, scripts, skill instructions, and gallery:** [MIT License](LICENSE).
- **Catalog data (`data/fonts.json`, `data/fonts.schema.json`):** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-DATA).
- **Third-party fonts:** Governed by their own upstream licenses. No font binaries are distributed by this repository.
