(() => {
  'use strict';

  const DEFAULT_PANGRAM = '«Чуєш їх, доцю, га? Кумедна ж ти, прощайся без ґольфів!»';

  const CATEGORY_LABELS_UK = {
    sans: 'Гротеск',
    serif: 'Антиква',
    display: 'Акцидентний',
    handwriting: 'Рукописний',
    mono: 'Моноширинний',
    slab: 'Брусковий',
  };

  const COMPARE_SCENARIOS = {
    tech: {
      beforeMeta: 'Roboto (ParaType) + JetBrains Mono (РФ-слід)',
      beforeHtml: `
        <p class="comp-stage__kicker">TELEMETRY // LIVE</p>
        <h3 class="comp-stage__title">Огляд вузлів мережі</h3>
        <p class="comp-stage__body">Затримка 14 ms · 99.98% аптайм · Київ-01</p>
      `,
      beforeNote: 'Шаблонний стек із російським слідом кирилізації (ParaType) та без індивідуальності.',
      afterMeta: 'Fixel Display (MacPaw) + IBM Plex Mono (OFL-1.1)',
      afterCdn: [],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'IBM Plex Mono',monospace;">ТЕЛЕМЕТРІЯ // КИЇВ-01</p>
        <h3 class="comp-stage__title" style="font-family:'Fixel Display',sans-serif;font-weight:700;letter-spacing:-0.02em;">Огляд вузлів мережі</h3>
        <p class="comp-stage__body" style="font-family:'IBM Plex Mono',monospace;font-size:0.86rem;">Затримка 14 ms · 99.98% · 12&nbsp;400&nbsp;₴/міс</p>
      `,
      afterNote: 'Український Fixel (MacPaw × AlfaBravo) або Road UI + перевірений IBM Plex Mono (OFL-1.1, без РФ-сліду).',
    },
    bakery: {
      beforeMeta: 'Montserrat / Caveat (кирилізація Cyreal)',
      beforeHtml: `
        <p class="comp-stage__kicker">ПЕКАРНЯ «ЖИТНІЙ ХЛІБ»</p>
        <h3 class="comp-stage__title">Свіжа випічка щодня</h3>
        <p class="comp-stage__body">Закваска, житнє борошно та м'ята. Ціна від 85 грн.</p>
      `,
      beforeNote: 'Агент бере популярний шрифт із російською кирилізацією та прямим апострофом \'.',
      afterMeta: 'Pacifico (Lettersoup BG) + Arsenal (OFL-1.1 · ґ є і ї ʼ ₴ ✓)',
      afterCdn: ['https://cdn.jsdelivr.net/npm/@fontsource/pacifico@latest/index.css'],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Arsenal',sans-serif;letter-spacing:0.12em;">ПЕКАРНЯ «ЖИТНІЙ ХЛІБ» · ЛЬВІВ</p>
        <h3 class="comp-stage__title" style="font-family:'Pacifico',cursive;font-size:1.7rem;line-height:1.25;">Свіжа випічка щоранку</h3>
        <p class="comp-stage__body" style="font-family:'Arsenal',sans-serif;">Житня закваска, льон і&nbsp;мʼята&nbsp;— буханець 85&nbsp;₴.</p>
      `,
      afterNote: 'Неросійський Pacifico (кирилиця болгарської Lettersoup) + український Arsenal, справжній апостроф ʼ і ₴.',
    },
    doc: {
      beforeMeta: 'Times New Roman / PT Serif (ParaType)',
      beforeHtml: `
        <p class="comp-stage__kicker">НАКАЗ № 4764-IX</p>
        <h3 class="comp-stage__title">Про візуальну мову документів</h3>
        <p class="comp-stage__body">Використання російських гарнітур ParaType у бланках.</p>
      `,
      beforeNote: 'Застарілий або російський візуальний код без перевірки українських гліфів.',
      afterMeta: 'Arsenal SC + Arsenal (OFL-1.1 · ґ є і ї ʼ ́ ✓)',
      afterCdn: ['https://cdn.jsdelivr.net/npm/@fontsource/arsenal-sc@latest/index.css'],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Arsenal SC',sans-serif;font-size:0.95rem;letter-spacing:0.06em;">Постанова № 4764-IX</p>
        <h3 class="comp-stage__title" style="font-family:'Arsenal',sans-serif;font-weight:700;">Про візуальну мову державних документів</h3>
        <p class="comp-stage__body" style="font-family:'Arsenal',sans-serif;">Український Arsenal (А.&nbsp;Шевченко), національна антиква Zakon Text або Brygada 1918.</p>
      `,
      afterNote: 'Автентична українська ділова типографіка з наголосом U+0301, ʼ та «ялинками».',
    },
    kids: {
      beforeMeta: 'Comic Sans / Neucha (РФ-автор)',
      beforeHtml: `
        <p class="comp-stage__kicker">1 КЛАС · АБЕТКА</p>
        <h3 class="comp-stage__title">Їжак і ґава у школі</h3>
        <p class="comp-stage__body">Натисни на букву, щоб почути звук і наголос.</p>
      `,
      beforeNote: 'Випадковий шрифт із РФ-автором або без наголосу U+0301.',
      afterMeta: 'Pangolin + Andika (OFL-1.1 · ґ є і ї ʼ ́ ✓)',
      afterCdn: [
        'https://cdn.jsdelivr.net/npm/@fontsource/pangolin@latest/index.css',
        'https://cdn.jsdelivr.net/npm/@fontsource/andika@latest/index.css',
      ],
      afterHtml: `
        <p class="comp-stage__kicker" style="font-family:'Andika',sans-serif;">1 КЛАС · ЗОШИТ У КЛІТИНКУ</p>
        <h3 class="comp-stage__title" style="font-family:'Pangolin',cursive;font-size:1.65rem;">Їжак і&nbsp;ґава вчать абетку!</h3>
        <p class="comp-stage__body" style="font-family:'Andika',sans-serif;">Постав на́голос у&nbsp;слові «замóк» і&nbsp;«мʼята».</p>
      `,
      afterNote: 'Перевірений Pangolin + освітній Andika (SIL, підвищена розбірливість літер) або українські Propysy.',
    },
  };

  const state = {
    fonts: [],
    exclusions: [],
    references: [],
    activeTab: 'all',
    searchQuery: '',
    verifiedOnly: false,
    sampleText: DEFAULT_PANGRAM,
    loadedAssets: new Map(),
  };

  let observer = null;
  let toastTimer = null;

  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 2800);
  }

  async function copyText(text, successMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(successMsg);
    }
  }

  function loadStylesheetOnce(url) {
    if (!url || state.loadedAssets.has(url)) return Promise.resolve();
    state.loadedAssets.set(url, true);
    return new Promise((resolve) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = url;
      link.onload = resolve;
      link.onerror = resolve;
      document.head.appendChild(link);
    });
  }

  async function loadWoff2FaceOnce(family, url) {
    const key = `woff2:${family}:${url}`;
    if (!url || state.loadedAssets.has(key)) return;
    state.loadedAssets.set(key, true);
    if ('FontFace' in window) {
      try {
        const face = new FontFace(family, `url(${url}) format('woff2')`, {
          display: 'swap',
        });
        await face.load();
        document.fonts.add(face);
      } catch {
        // Fallback stack handles errors cleanly
      }
    }
  }

  async function loadInlineSvgOnce(url, containerEl) {
    if (!url || !containerEl) return;
    try {
      let svgMarkup = state.loadedAssets.get(`svg:${url}`);
      if (!svgMarkup) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        svgMarkup = await res.text();
        state.loadedAssets.set(`svg:${url}`, svgMarkup);
      }
      const parser = new DOMParser();
      const doc = parser.parseFromString(svgMarkup, 'image/svg+xml');
      const svgEl = doc.querySelector('svg');
      if (!svgEl || doc.querySelector('parsererror')) {
        throw new Error('Invalid SVG');
      }
      svgEl.querySelectorAll('script, foreignObject').forEach((el) => el.remove());
      svgEl.classList.add('specimen-svg__graphic');
      svgEl.setAttribute('aria-hidden', 'true');
      containerEl.replaceChildren(document.importNode(svgEl, true));
    } catch {
      const img = document.createElement('img');
      img.src = url;
      img.alt = containerEl.dataset.specimenAlt || '';
      img.className = 'specimen-svg__img';
      img.loading = 'lazy';
      containerEl.replaceChildren(img);
    }
  }

  function loadPreviewForFont(font, cardEl) {
    const preview = font.preview;
    if (!preview || preview.mode === 'manual_only') return;

    const stage = cardEl.querySelector('.specimen-stage, .specimen-static');
    if (preview.mode === 'fontsource_cdn' && preview.css_url) {
      if (state.loadedAssets.has(preview.css_url)) return;
      if (stage) stage.classList.add('is-loading');
      loadStylesheetOnce(preview.css_url).finally(() => {
        if (stage) stage.classList.remove('is-loading');
      });
    } else if (
      (preview.mode === 'jsdelivr_github' || preview.mode === 'gallery_cdn') &&
      preview.woff2_url
    ) {
      const familyName = (preview.font_family_css || font.family).split(',')[0].replace(/['"]/g, '').trim();
      if (stage) stage.classList.add('is-loading');
      loadWoff2FaceOnce(familyName, preview.woff2_url).finally(() => {
        if (stage) stage.classList.remove('is-loading');
      });
    } else if (preview.mode === 'static_specimen' && preview.svg_url) {
      const slot = cardEl.querySelector('.specimen-svg-slot');
      if (!slot) return;
      if (stage) stage.classList.add('is-loading');
      loadInlineSvgOnce(preview.svg_url, slot).finally(() => {
        if (stage) stage.classList.remove('is-loading');
      });
    }
  }

  function initObserver() {
    if (observer) observer.disconnect();
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const card = entry.target;
          const font = state.fonts.find((f) => f.id === card.dataset.fontId);
          if (font) loadPreviewForFont(font, card);
          observer.unobserve(card);
        }
      },
      { rootMargin: '240px 0px' }
    );
  }

  function buildCssSnippet(font) {
    const npmSrc = font.sources.find((s) => s.type === 'npm');
    const ghSrc = font.sources.find((s) => s.type === 'github');
    const primarySource = npmSrc
      ? `npm install ${npmSrc.package}`
      : ghSrc
        ? `GitHub: ${ghSrc.repo} (${ghSrc.path} @ ${ghSrc.ref})`
        : `Official source: ${font.source_url}`;

    const weight = font.weights.includes(400) ? 400 : font.weights[0];
    const ndWarn = font.license.spdx === 'CC-BY-ND-4.0'
      ? `/* CC BY-ND 4.0: do NOT modify or subset the font binary; include author attribution. */\n`
      : font.license.spdx === 'CC-BY-NC-ND-4.0'
        ? `/* CC BY-NC-ND 4.0: NON-COMMERCIAL use only; do NOT modify or subset the font binary; include author attribution. */\n`
        : '';
    return [
      `/* ${font.family} — License: ${font.license.spdx} (${font.license.license_url || font.source_url}) */`,
      `/* Canonical source: ${primarySource} */`,
      `${ndWarn}/* Always set <html lang="uk"> and verify with scripts/check_glyphs.py */`,
      `@font-face {`,
      `  font-family: '${font.family}';`,
      `  font-style: normal;`,
      `  font-weight: ${weight};`,
      `  font-display: swap;`,
      `  src: url('/fonts/${font.id}-cyrillic-${weight}.woff2') format('woff2');`,
      `}`,
      ``,
      `.uk-typography {`,
      `  font-family: ${font.fallback_stack};`,
      `}`,
    ].join('\n');
  }

  function buildAgentPrompt(font) {
    const canonical = font.sources[0];
    const sourceHint =
      canonical.type === 'npm'
        ? `npm package ${canonical.package}`
        : canonical.type === 'github'
          ? `GitHub ${canonical.repo} (path: ${canonical.path}, ref: ${canonical.ref})`
          : `official source ${canonical.url}`;
    const pairs = font.pairs_with.length ? ` Pair it with ${font.pairs_with.slice(0, 2).join(' or ')}.` : '';
    const statusNote =
      font.status === 'draft'
        ? ' Note: this entry is draft in data/fonts.json, so pause and verify both the official LICENSE text and check_glyphs.py output before commercial use.'
        : '';

    return `Use the ukrainian-type skill to integrate "${font.family}" for this Ukrainian project. Fetch it strictly from its canonical source (${sourceHint}), read and verify the LICENSE file (${font.license.spdx}), run scripts/check_glyphs.py on the real WOFF2/TTF binary, self-host with font-display: swap and <html lang="uk">, and verify rendering with the Ukrainian pangram.${pairs}${statusNote}`;
  }

  function renderGlyphBadge(font) {
    const gc = font.glyph_check;
    if (!gc) {
      return `<span class="badge badge--draft" title="Запустіть scripts/check_glyphs.py на офіційному файлі">Перевірити гліфи</span>`;
    }
    if (!gc.has_all_ukrainian_letters) {
      return `<span class="badge badge--glyph-fail" title="check_glyphs.py виявив відсутні українські літери у WOFF2 Fontsource — див. примітку">Увага: неповна укр. кирилиця</span>`;
    }
    if (gc.has_u02bc_apostrophe) {
      const extras = [
        gc.has_stress_mark_u0301 ? '́' : null,
        gc.has_hryvnia_u20b4 ? '₴' : null,
      ]
        .filter(Boolean)
        .join(' ');
      return `<span class="badge badge--glyph-ok" title="Перевірено check_glyphs.py: 33/33 + 33/33, ґ є і ї, U+02BC ʼ${extras ? ', ' + extras : ''}">ґ є і ї ʼ ✓${extras ? ' ' + extras : ''}</span>`;
    }
    return `<span class="badge badge--glyph-warn" title="Усі 33/33 літери ґ є і ї та апостроф U+2019 (’) присутні, але U+02BC (ʼ) відсутній">ґ є і ї · ’ ✓ (без U+02BC)</span>`;
  }

  function renderSourceLabel(font) {
    const s = font.sources[0];
    if (s.type === 'npm') return `npm: ${s.package} ↗`;
    if (s.type === 'github') return `GitHub: ${s.repo} ↗`;
    if (s.type === 'google_fonts') return `Google Fonts ↗`;
    return `Офіційне джерело ↗`;
  }

  function matchesTab(font, tabKey) {
    if (tabKey === 'ukrainian') return font.country_of_origin === 'Ukraine';
    if (tabKey === 'ukrainian-free') return font.origin_group === 'ukrainian_free';
    if (tabKey === 'ukrainian-weights') return font.origin_group === 'ukrainian_free_weights';
    if (tabKey === 'handwriting') return font.category === 'handwriting';
    if (tabKey === 'sans') return font.category === 'sans';
    if (tabKey === 'serif') return ['serif', 'slab'].includes(font.category);
    if (tabKey === 'mono') return font.category === 'mono';
    if (tabKey === 'display') return font.category === 'display';
    return true;
  }

  function matchesNonTabFilters(font) {
    if (state.verifiedOnly && font.status !== 'verified') return false;

    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const hay = [
        font.family,
        font.designers.join(' '),
        font.foundry || '',
        font.country_of_origin || '',
        font.notes,
        font.best_for.join(' '),
        font.license.spdx,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  }

  function matchesFilters(font) {
    return matchesNonTabFilters(font) && matchesTab(font, state.activeTab);
  }

  function renderTabCounts() {
    const baseFonts = state.fonts.filter(matchesNonTabFilters);
    document.querySelectorAll('[data-tab-count]').forEach((el) => {
      const tabKey = el.dataset.tabCount || 'all';
      const n = baseFonts.filter((f) => matchesTab(f, tabKey)).length;
      el.textContent = `(${n})`;
    });
  }

  function renderChart() {
    const container = document.getElementById('category-chart');
    if (!container) return;

    const uaFree = state.fonts.filter((f) => f.origin_group === 'ukrainian_free').length;
    const uaWeights = state.fonts.filter((f) => f.origin_group === 'ukrainian_free_weights').length;
    const globalFonts = state.fonts.filter((f) => f.origin_group === 'global_non_russian');
    const gSans = globalFonts.filter((f) => f.category === 'sans' || ['wix-madefor-display', 'unbounded', 'sofia-sans-extra-condensed', 'fira-sans-extra-condensed', 'tektur', 'yanone-kaffeesatz', 'balsamiq-sans'].includes(f.id)).length;
    const gSerif = globalFonts.filter((f) => ['serif', 'slab'].includes(f.category) || ['spectral-sc', 'bona-nova-sc', 'vollkorn-sc', 'noto-serif-display'].includes(f.id)).length;
    const gMono = globalFonts.filter((f) => f.category === 'mono').length;
    const gDisplay = globalFonts.length - gSans - gSerif - gMono;

    const bars = [
      { label: 'Українські (повністю безкоштовні)', count: uaFree, cls: 'chart-row__fill--ua', tab: 'ukrainian-free' },
      { label: 'Неросійські Sans-Serif / Variable', count: gSans, cls: 'chart-row__fill--global', tab: 'sans' },
      { label: 'Українські (безкоштовні окремі ваги)', count: uaWeights, cls: 'chart-row__fill--ua-soft', tab: 'ukrainian-weights' },
      { label: 'Неросійські Serif / Editorial / Slab', count: gSerif, cls: 'chart-row__fill--global-soft', tab: 'serif' },
      { label: 'Неросійські Monospace (код і таблиці)', count: gMono, cls: 'chart-row__fill--global', tab: 'mono' },
      { label: 'Неросійські Display / Pixel / Script', count: gDisplay, cls: 'chart-row__fill--global-soft', tab: 'display' },
    ];
    const maxVal = Math.max(...bars.map((b) => b.count), 1);

    container.innerHTML = bars
      .map(
        (b) => `
          <button type="button" class="chart-row" data-chart-tab="${b.tab}" title="Показати цю категорію в каталозі">
            <span class="chart-row__label">${escapeHtml(b.label)}</span>
            <span class="chart-row__track">
              <span class="chart-row__fill ${b.cls}" style="width: ${(b.count / maxVal * 100).toFixed(1)}%; display: block;"></span>
            </span>
            <span class="chart-row__val">${b.count}</span>
          </button>
        `
      )
      .join('');
  }

  function renderExclusionsAndSources() {
    const exEl = document.getElementById('exclusions-list');
    if (exEl && state.exclusions.length) {
      exEl.innerHTML = state.exclusions
        .map(
          (item) =>
            `<li><strong>${escapeHtml(item.group)}:</strong> ${escapeHtml(item.fonts.join(', '))}.</li>`
        )
        .join('');
    }

    const srcEl = document.getElementById('sources-list');
    if (srcEl && state.references.length) {
      srcEl.innerHTML = state.references
        .map(
          (ref) =>
            `<li><a href="${escapeAttr(ref.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ref.title)}</a></li>`
        )
        .join('');
    }
  }

  function renderCards() {
    renderTabCounts();
    const listEl = document.getElementById('specimen-list');
    const countEl = document.getElementById('result-count');
    if (!listEl) return;

    const filtered = state.fonts.filter(matchesFilters);
    if (countEl) {
      countEl.textContent = `Показано ${filtered.length} із ${state.fonts.length}`;
    }

    if (!filtered.length) {
      listEl.innerHTML = `<div class="specimen-card specimen-card--featured"><p class="sample-md">За запитом нічого не знайдено. Спробуйте змінити пошук або перемкнути вкладку.</p></div>`;
      return;
    }

    initObserver();
    const featuredIds = new Set(['fixel', 'road-ui', 'arsenal', 'unbounded']);

    listEl.innerHTML = '';
    filtered.forEach((font, idx) => {
      const card = document.createElement('article');
      const isFeatured =
        featuredIds.has(font.id) &&
        state.activeTab === 'all' &&
        !state.searchQuery;
      const previewMode = font.preview ? font.preview.mode : 'manual_only';
      const isManual = previewMode === 'manual_only';
      const isStaticSvg = previewMode === 'static_specimen';

      card.className = [
        'specimen-card',
        isFeatured ? 'specimen-card--featured' : '',
        font.status === 'draft' ? 'specimen-card--draft' : '',
      ]
        .filter(Boolean)
        .join(' ');
      card.dataset.fontId = font.id;

      const indexLabel = String(idx + 1).padStart(2, '0');
      const designerLine = [
        font.designers.join(', '),
        font.foundry ? font.foundry : null,
        font.country_of_origin && font.country_of_origin !== 'Ukraine' ? font.country_of_origin : null,
        font.year ? String(font.year) : null,
      ]
        .filter(Boolean)
        .join(' · ');

      const uaBadge =
        font.country_of_origin === 'Ukraine'
          ? `<span class="badge badge--ua">Україна</span>`
          : '';
      const weightsBadge =
        font.origin_group === 'ukrainian_free_weights'
          ? `<span class="badge badge--weights">Окремі ваги</span>`
          : '';
      const catBadge = `<span class="badge badge--license">${CATEGORY_LABELS_UK[font.category] || font.category}</span>`;
      const licSuffix =
        font.license.commercial_use === false
          ? ' · некомерц.'
          : font.license.commercial_use === 'verify'
            ? ' · перевірити'
            : '';
      const licBadge = `<span class="badge badge--license">${escapeHtml(font.license.spdx)}${licSuffix}</span>`;

      const familyCss = font.preview && font.preview.font_family_css ? font.preview.font_family_css : font.fallback_stack;
      const sampleBody = isManual
        ? `
          <div class="specimen-dossier">
            <p class="specimen-dossier__title">Самохостинг WOFF2 · Файли не розміщуються на сторонньому CDN</p>
            ${font.free_weights_note ? `<p class="specimen-dossier__weights">Безкоштовно: ${escapeHtml(font.free_weights_note)}</p>` : ''}
            <p class="specimen-dossier__text">${escapeHtml(font.notes)}</p>
          </div>
        `
        : isStaticSvg
          ? `
            <div class="specimen-static">
              <div
                class="specimen-svg-slot"
                role="img"
                aria-label="${escapeAttr(`Векторний зразок шрифту ${font.family}: ${font.preview.specimen_text || DEFAULT_PANGRAM}`)}"
                data-specimen-alt="${escapeAttr(`Зразок шрифту ${font.family}`)}"
              ></div>
              <div class="specimen-static__caption">
                <span>Векторний зразок (SVG) · Ліцензія вимагає самохостинг із офіційного джерела</span>
                ${font.free_weights_note ? `<span class="specimen-static__weights">Безкоштовно: ${escapeHtml(font.free_weights_note)}</span>` : ''}
              </div>
            </div>
          `
          : `
            <div class="specimen-stage" style="font-family: ${escapeAttr(familyCss)};">
              <p class="sample-xl" data-sample-text>${escapeHtml(state.sampleText)}</p>
              <p class="sample-md" data-sample-text>${escapeHtml(state.sampleText)}</p>
              <p class="sample-sm">Аа Бб Вв Гг Ґґ Дд Ее Єє Жж Зз Ии Іі Її Йй Кк Лл Мм Нн Оо Пп Рр Сс Тт Уу Фф Хх Цц Чч Шш Щщ Ьь Юю Яя · ʼ ’ «» — ₴</p>
            </div>
          `;

      const pairNames = font.pairs_with
        .map((pid) => state.fonts.find((f) => f.id === pid)?.family || pid)
        .join(', ');

      card.innerHTML = `
        <div>
          <div class="specimen-card__top">
            <div>
              <div class="specimen-card__id-line">
                <span class="specimen-num">${indexLabel}</span>
                <h2 class="specimen-name">${escapeHtml(font.family)}</h2>
                ${uaBadge}
                ${weightsBadge}
              </div>
              <p class="specimen-byline">${escapeHtml(designerLine)}</p>
            </div>
            <div class="badge-row">
              ${catBadge}
              ${renderGlyphBadge(font)}
              ${licBadge}
            </div>
          </div>

          ${sampleBody}

          <div class="specimen-meta">
            <span><strong>Найкраще для:</strong> ${escapeHtml(font.best_for.slice(0, 2).join(', '))}</span>
            ${pairNames ? `<span><strong>Пари:</strong> ${escapeHtml(pairNames)}</span>` : ''}
          </div>
        </div>

        <div class="specimen-card__footer">
          <div class="specimen-actions">
            <button type="button" class="btn btn--secondary btn--small" data-copy-css="${escapeAttr(font.id)}">
              Скопіювати CSS
            </button>
            <button type="button" class="btn btn--ghost btn--small" data-copy-prompt="${escapeAttr(font.id)}">
              Підказка для агента
            </button>
          </div>
          <a
            class="source-link"
            href="${escapeAttr(font.sources[0].url)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${escapeHtml(renderSourceLabel(font))}
          </a>
        </div>
      `;

      listEl.appendChild(card);

      if (!isManual) {
        if (observer) {
          observer.observe(card);
        } else {
          loadPreviewForFont(font, card);
        }
      }
    });
  }

  function selectTab(tabKey) {
    state.activeTab = tabKey || 'all';
    document.querySelectorAll('.cat-tab').forEach((t) => {
      const active = t.dataset.tab === state.activeTab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
    });
    renderCards();
  }

  function updateLiveSampleText(newText) {
    state.sampleText = newText.trim() || DEFAULT_PANGRAM;
    document.querySelectorAll('[data-sample-text]').forEach((el) => {
      el.textContent = state.sampleText;
    });
  }

  function renderComparator(scenarioKey) {
    const scenario = COMPARE_SCENARIOS[scenarioKey];
    if (!scenario) return;

    (scenario.afterCdn || []).forEach((url) => loadStylesheetOnce(url));

    document.getElementById('before-meta').textContent = scenario.beforeMeta;
    document.getElementById('before-stage').innerHTML = scenario.beforeHtml;
    document.getElementById('before-note').textContent = scenario.beforeNote;

    document.getElementById('after-meta').textContent = scenario.afterMeta;
    document.getElementById('after-stage').innerHTML = scenario.afterHtml;
    document.getElementById('after-note').textContent = scenario.afterNote;

    document.querySelectorAll('.comp-tab').forEach((btn) => {
      const active = btn.dataset.scenario === scenarioKey;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function initTheme() {
    const saved = localStorage.getItem('ua-type-theme');
    const preferred =
      saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    applyTheme(preferred);

    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem('ua-type-theme', next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const label = document.getElementById('theme-label');
    if (label) label.textContent = theme === 'dark' ? 'Світла' : 'Темна';
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str);
  }

  function bindEvents() {
    const input = document.getElementById('sample-input');
    const search = document.getElementById('search-input');

    input?.addEventListener('input', (e) => updateLiveSampleText(e.target.value));
    search?.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim();
      renderCards();
    });

    document.getElementById('reset-sample')?.addEventListener('click', () => {
      if (input) input.value = DEFAULT_PANGRAM;
      updateLiveSampleText(DEFAULT_PANGRAM);
    });

    document.querySelectorAll('.preset-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.text || DEFAULT_PANGRAM;
        if (input) input.value = text;
        updateLiveSampleText(text);
      });
    });

    document.querySelectorAll('.cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab.dataset.tab));
    });

    document.getElementById('category-chart')?.addEventListener('click', (e) => {
      const row = e.target.closest('[data-chart-tab]');
      if (!row) return;
      state.searchQuery = '';
      if (search) search.value = '';
      selectTab(row.dataset.chartTab);
      document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
    });

    document.querySelectorAll('[data-quick-search]').forEach((link) => {
      link.addEventListener('click', () => {
        const q = link.dataset.quickSearch || '';
        state.searchQuery = q;
        if (search) search.value = q;
        selectTab('all');
      });
    });

    document.getElementById('verified-only')?.addEventListener('change', (e) => {
      state.verifiedOnly = Boolean(e.target.checked);
      renderCards();
    });

    document.getElementById('specimen-list')?.addEventListener('click', (e) => {
      const cssBtn = e.target.closest('[data-copy-css]');
      if (cssBtn) {
        const font = state.fonts.find((f) => f.id === cssBtn.dataset.copyCss);
        if (font) copyText(buildCssSnippet(font), `CSS для «${font.family}» скопійовано`);
        return;
      }

      const promptBtn = e.target.closest('[data-copy-prompt]');
      if (promptBtn) {
        const font = state.fonts.find((f) => f.id === promptBtn.dataset.copyPrompt);
        if (font) copyText(buildAgentPrompt(font), `Підказку для агента («${font.family}») скопійовано`);
      }
    });

    document.querySelectorAll('.comp-tab').forEach((btn) => {
      btn.addEventListener('click', () => renderComparator(btn.dataset.scenario));
    });

    document.getElementById('copy-install-btn')?.addEventListener('click', () => {
      copyText(
        'npx skills add getFrontend/ua-fonts-skill',
        'Команду встановлення скопійовано: npx skills add getFrontend/ua-fonts-skill'
      );
    });
  }

  async function init() {
    initTheme();
    bindEvents();
    renderComparator('tech');

    try {
      const res = await fetch('./data/fonts.json?v=2.1.0');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const catalog = await res.json();
      state.fonts = catalog.fonts || [];
      state.exclusions = catalog.exclusions || [];
      state.references = catalog.references || [];

      const uaFreeCount = state.fonts.filter((f) => f.origin_group === 'ukrainian_free').length;
      const uaWeightsCount = state.fonts.filter((f) => f.origin_group === 'ukrainian_free_weights').length;
      const verifiedCount = state.fonts.filter((f) => f.status === 'verified').length;

      document.getElementById('hero-num').textContent = String(state.fonts.length);
      document.getElementById('hero-total').textContent = String(state.fonts.length);
      document.getElementById('stat-total').textContent = String(state.fonts.length);
      document.getElementById('stat-ua').textContent = `${uaFreeCount + uaWeightsCount} (${uaFreeCount}+${uaWeightsCount})`;
      document.getElementById('stat-verified').textContent = String(verifiedCount);

      renderChart();
      renderExclusionsAndSources();
      renderCards();
    } catch (err) {
      const errEl = document.getElementById('catalog-error');
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent =
          `Не вдалося завантажити data/fonts.json (${err.message}). ` +
          `Якщо ви відкрили index.html локально через file://, запустіть локальний HTTP-сервер (python3 -m http.server).`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
