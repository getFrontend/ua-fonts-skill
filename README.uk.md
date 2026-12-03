# Ukrainian Type (`ukrainian-type`)

**Open-source Agent Skill і каталог зі 148 перевірених вебшрифтів (63 українських + 85 неросійських), який вчить ШІ-агентів підбирати, перевіряти й інтегрувати автентичну українську типографіку замість шаблонних або російських кирилізацій.**

[English version (README.md)](README.md) · [Інтерактивна галерея (GitHub Pages)](https://getfrontend.github.io/ua-fonts-skill/) · [Специфікація Agent Skills](https://agentskills.io/specification)

![Порівняння до і після використання скілу ukrainian-type](assets/hero-before-after.png)

---

## У чому проблема

Коли ви просите ШІ-агента створити сайт, бренд, афішу чи документ українською мовою, він зазвичай бере **Roboto, Montserrat, PT Sans, JetBrains Mono, Caveat або Inter**:

- Багато популярних шрифтів Google Fonts мають західного автора латиниці, але їхню кирилицю малювали чи консультували російські студії (**ParaType**, **Cyreal / Alexei Vanyashin**, **CSTM Fonts**, **Jovanny Lemonad**, **Denis Masharov**).
- Існуючі інструменти не знають про **63 українські шрифти** (**Fixel, Road UI, Road UA, Proba Nav2, Arsenal, Arsenal SC, Kyiv\*Type, e-Ukraine, Nyght Serif, Zakon Text, KTF Metro, UAF Memory, NAMU, Volja, Kharkiv Tone, Misto, Ermilov, Kobzar KS, Козіяр, Rutenia, Propysy** та 23 сімейства з безкоштовними вагами).
- Навіть серед шрифтів Google Fonts із позначкою «Cyrillic» частина не містить `Є, І, Ї, Ґ` — наш автоматичний бінарний аудит через `check_glyphs.py` виявив 10 таких пакетів WOFF2.

## Що всередині

Репозиторій **не зберігає жодного шрифтового файлу**:

1. **`SKILL.md`** — 9-крокова процедура за стандартом [Agent Skills](https://agentskills.io/specification) із правилами фільтрації РФ-сліду, `CC BY-ND 4.0` та самохостингу WOFF2.
2. **`data/fonts.json`** — **148 гарнітур** (`40` повністю безкоштовних українських + `23` українські з безкоштовними окремими вагами + `85` перевірених неросійських світових), з яких **137 програмно перевірені** на реальних файлах WOFF2/OTF/TTF, а **100% (148/148)** мають живий або векторний зразок у галереї, плюс структуровані `exclusions[]` і `references[]`.
3. **`scripts/check_glyphs.py`** — перевіряє реальні TTF, OTF, WOFF, WOFF2 і змінні шрифти на всі 33+33 літери української абетки (`Ґ/ґ`, `Є/є`, `І/і`, `Ї/ї`), апострофи (`U+02BC`, `U+2019`), лапки (`«»`, `„“`), тире (`—`, `–`), наголос (`U+0301`) і гривню (`₴`).
4. **`scripts/validate_catalog.py`** — перевіряє JSON-схему, `source_url`, канонічність джерел, чорний список дзеркал і правило `verified_by_human`.
5. **`scripts/build_previews.py`** — генератор превʼю для галереї (Варіант А): готує WOFF2 в окремий відкритий CDN-репо для ліцензій `OFL-1.1` / `CC-BY*` (без модифікації `CC-BY-ND-4.0`), рендерить векторні SVG-зразки для решти ліцензій і проганяє `check_glyphs.py`.
6. **`index.html` + `gallery/`** — статична галерея на GitHub Pages із діаграмою розподілу 148 шрифтів, швидкими рекомендаціями на 2026–2027 роки, пошуком, тестером тексту, ледачим CDN- та SVG-підвантаженням, блоком виключень і джерелами.

---

## Встановлення

### Варіант 1: через `npx skills` (рекомендовано — Claude Code, Cursor, Codex, OpenCode та 75+ агентів)

За офіційною документацією [`vercel-labs/skills`](https://github.com/vercel-labs/skills) (Node.js 22.20+):

```bash
# У поточний проєкт
npx skills add getFrontend/ua-fonts-skill

# Або глобально
npx skills add getFrontend/ua-fonts-skill -g
```

### Варіант 2: ручне встановлення для Claude Code

За офіційною документацією [Claude Code Skills](https://code.claude.com/docs/en/skills):

```bash
# Для проєкту
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git .claude/skills/ukrainian-type

# Персонально для всіх проєктів
git clone --depth 1 https://github.com/getFrontend/ua-fonts-skill.git ~/.claude/skills/ukrainian-type
```

### Скрипти перевірки та генерації превʼю (Python)

```bash
pip install -r requirements.txt
python3 scripts/check_glyphs.py path/to/font.woff2
python3 scripts/validate_catalog.py

# Список 57 шрифтів без превʼю (20 відкритих для CDN + 37 для SVG-зразків)
python3 scripts/build_previews.py --list-targets

# Обробка локально завантажених офіційних архівів
python3 scripts/build_previews.py \
  --input-dir ~/Downloads/ua-fonts \
  --cdn-dir ../ua-fonts-cdn \
  --cdn-repo getFrontend/ua-fonts-cdn \
  --cdn-ref <COMMIT_SHA> \
  --update-catalog
```

---

## Технічні й ліцензійні правила

- **Локальний WOFF2 замість платного CDN Rentafont:** завантажуйте безкоштовні шрифти на Rentafont і підключайте локально через `@font-face`.
- **Обережно з `CC BY-ND 4.0`** (`Road UI`, `Road UA`, `Kyiv*Type`, `NAMU`, `UAF Memory`, `DR Refunk FREE`): не модифікуйте й не сабсетьте файли, вказуйте авторство.
- **Промо- й демо-накреслення:** перевіряйте наявність Web-ліцензії (`Otoiwo Grotesk`, `Epoch YP Demo`, `Vernyhora Demo`, `Zakon Text` бета).
- **Аудит готового сайту:** перевіряйте походження шрифтів сервісом [Шрифторіз](https://shryftoriz.online/).

Список людських перевірок і 10 виявлених неповних WOFF2 зібрано в [`todo_for_human.md`](todo_for_human.md).

---

## Ліцензія

- **Код, скрипти, скіл і галерея:** [MIT License](LICENSE).
- **Метадані каталогу (`data/`):** [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE-DATA).
- **Сторонні шрифти:** кожна гарнітура підпорядковується власній ліцензії; бінарні файли шрифтів у репозиторії не зберігаються.
