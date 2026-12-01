# Ukrainian Type (`ukrainian-type`)

**An open-source Agent Skill that teaches AI coding agents to choose, verify, and integrate authentic Ukrainian and full-Cyrillic fonts instead of defaulting to Inter, Roboto, or Montserrat.**

[Українська версія (README.uk.md)](README.uk.md) · [Interactive Gallery (GitHub Pages)](https://getfrontend.github.io/ua-fonts-skill/) · [Agent Skills Standard](https://agentskills.io/specification)

![Before and after using the ukrainian-type Agent Skill](assets/hero-before-after.png)

---

## The Problem

When asked to build a Ukrainian website, document, poster, or app, AI agents almost always fall back to **Inter, Roboto, or Montserrat**:

- Existing font tools only filter by *"supports Cyrillic"* — they do not know about typefaces created by Ukrainian designers (**Arsenal, Fixel, Zakon Text, KyivType, Kobzar KS, Volja, NAMU, Nyght Serif, e-Ukraine, Misto, Ermilov, Kharkiv Tone**) and offer almost no curated handwritten options.
- In standard Google Fonts metadata, only ~290 of 1,923 families include full Cyrillic (popular defaults like *Syne*, *Archivo*, and *Space Grotesk* do not), and only ~15 handwritten fonts support Cyrillic.
- Agents frequently skip checking real binaries for Ukrainian-specific glyphs (`Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`, modifier apostrophe `ʼ` `U+02BC`, combining stress mark `U+0301`, hryvnia `₴`) or silently pick fonts with unverified licenses.

## How It Works

This repository contains **zero font binaries**. It ships:

1. **`SKILL.md`** — A 9-step procedure following the [Agent Skills open specification](https://agentskills.io/specification).
2. **`data/fonts.json`** — A curated, provenance-backed catalog (29 entries: 18 by Ukrainian designers, 14 programmatically verified against real binaries, plus 9 full-Cyrillic handwritten faces), validated against `data/fonts.schema.json`.
3. **`scripts/check_glyphs.py`** — Verifies real TTF, OTF, WOFF, WOFF2, and variable font binaries for all 33+33 Ukrainian letters, apostrophes (`U+02BC` & `U+2019`), guillemets (`«»`), nested quotes (`„“`), dashes (`—`, `–`), and optional stress mark (`U+0301`) & hryvnia (`₴`).
4. **`scripts/validate_catalog.py`** — Enforces JSON Schema, per-fact `source_url` provenance, canonical source rules, disallowed mirror blocklist, and human license verification rules.
5. **`index.html` + `gallery/`** — A zero-build static specimen gallery for GitHub Pages powered directly by `data/fonts.json` with lazy `IntersectionObserver` CDN font loading.

---

## Installation

`ukrainian-type` follows the open [Agent Skills specification](https://agentskills.io/specification) (`SKILL.md` with YAML frontmatter).

### Option 1: Install via `npx skills` (recommended — works with Claude Code, Cursor, Codex, OpenCode, and 75+ agents)

Per the official [`vercel-labs/skills`](https://github.com/vercel-labs/skills) CLI documentation (requires Node.js 22.20+):

```bash
# Install into the current project
npx skills add getFrontend/ua-fonts-skill

# Or install globally across projects
npx skills add getFrontend/ua-fonts-skill -g
```

### Option 2: Manual install for Claude Code

Per the official [Claude Code Skills documentation](https://code.claude.com/docs/en/skills), place the skill folder into your project's `.claude/skills/` or personal `~/.claude/skills/` directory:

```bash
# Project-level (shared with your team in git)
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git .claude/skills/ukrainian-type

# Personal (available across all your projects)
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git ~/.claude/skills/ukrainian-type
```

### Python Dependencies (for verification scripts)

```bash
pip install -r requirements.txt
```

Verify a real font file or the catalog:

```bash
python3 scripts/check_glyphs.py path/to/font.woff2
python3 scripts/check_glyphs.py --json path/to/font.woff2
python3 scripts/validate_catalog.py
```

---

## How to Verify a Font License

Agents **never** set `license.verified_by_human: true` automatically. Before promoting a font for commercial production or flipping `verified_by_human`:

1. Fetch the font strictly from its canonical source (`npm` package, pinned `GitHub` repo path, or `official_site` — never mirrors, VK, or Archive.org).
2. Read the actual `LICENSE`, `OFL.txt`, or EULA bundled inside that exact package or archive.
3. Confirm:
   - Whether **commercial use** is permitted.
   - Whether **self-hosted `@font-face` WOFF2 web embedding** is allowed.
   - Whether **format conversion or subsetting** is allowed (for example, `CC-BY-ND-4.0` on NAMU prohibits modifying font files).
   - Whether only specific weights are free (for example, `Bandera Text` Medium/Medium Italic or `Irpin Type` Regular/Bold).
4. Record the direct `license_url`, set `verified_by_human: true`, and set `verified_date: "YYYY-MM-DD"`.

See [`todo_for_human.md`](todo_for_human.md) for the current human review queue.

---

## How to Contribute a Font

1. Confirm the font has a **canonical source** (`npm`, `github`, `google_fonts`, or `official_site`). Never add font files to this repository.
2. Download the binary locally (outside the repo) and run:
   ```bash
   python3 scripts/check_glyphs.py /path/to/Font.woff2
   ```
3. Add a new entry to [`data/fonts.json`](data/fonts.json) with:
   - `source_url` and `fact_sources` URLs for every factual field (`designers`, `foundry`, `country_of_origin`, `year`, `ukrainian_features`, `license`).
   - `status: "verified"` only if you ran `check_glyphs.py` on a real binary and inspected the license file; otherwise use `status: "draft"`.
   - `license.verified_by_human: false` unless you personally completed the legal license review (in which case include `verified_date` and `license_url`).
4. Validate your changes:
   ```bash
   python3 scripts/validate_catalog.py
   ```
5. Open a Pull Request describing the canonical source and `check_glyphs.py` output.

---

## Repository Structure

```text
├── SKILL.md                      # Agent Skill instructions & YAML frontmatter
├── data/
│   ├── fonts.json                # Curated catalog (metadata only, no font binaries)
│   └── fonts.schema.json         # JSON Schema (Draft 2020-12)
├── scripts/
│   ├── check_glyphs.py           # Ukrainian glyph & OpenType verifier (TTF/OTF/WOFF2/VF)
│   └── validate_catalog.py       # Schema, provenance & mirror-blocklist validator
├── evals/
│   ├── evals.json                # 5 benchmark scenarios for testing agent behavior
│   └── README.md
├── examples/
│   ├── ukrainian-typography.css  # Self-hosted WOFF2 @font-face & Ukrainian CSS rules
│   └── pangram-render-test.html  # Browser render test with Ukrainian pangram
├── index.html                    # Static specimen gallery (GitHub Pages root)
├── gallery/                      # Gallery styles & lazy-loading JS
├── assets/hero-before-after.png  # Real-font before/after specimen poster
├── todo_for_human.md             # Checklist of licenses & draft fonts for human review
├── requirements.txt
├── LICENSE                       # MIT License (code & scripts)
└── LICENSE-DATA                  # CC BY 4.0 (catalog metadata in data/)
```

---

## License

- **Code, scripts, skill instructions, and gallery:** [MIT License](LICENSE).
- **Catalog data (`data/fonts.json`, `data/fonts.schema.json`):** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-DATA).
- **Third-party fonts referenced in the catalog:** Each typeface remains governed by its own upstream license listed in `data/fonts.json`. No third-party font files are distributed by this repository.
