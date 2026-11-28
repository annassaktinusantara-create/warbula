'use strict';
/* Cari di seluruh buku (indeks, cuplikan, sorot hasil) — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  // Cari: indeks teks seluruh halaman isi, hasil dengan cuplikan, lalu sorot kata di halaman tujuan.
  const searchDialog = $('#searchDialog'),
    searchInput = $('#searchInput');

  const fold = t =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const skipKinds = new Set(['cover', 'back', 'quiz', 'quiz-summary', 'references']),
    skipKeys = new Set([
      'image',
      'imageSource',
      'imageLicense',
      'source',
      'sourceName',
      'videoId',
      'videoUrl',
      'platform',
      'icon',
      'kind',
      'number',
      'populationSource'
    ]);

  function collectText(v, out) {
    if (typeof v === 'string') {
      if (v.length > 2 && !/^(\.\/|https?:)/.test(v)) out.push(v);
    } else if (Array.isArray(v)) v.forEach(x => collectText(x, out));
    else if (v && typeof v === 'object')
      Object.entries(v).forEach(([k, x]) => {
        if (!skipKeys.has(k)) collectText(x, out);
      });
  }

  const searchIndex = app.pages
    .map((p, i) => {
      if (skipKinds.has(p.kind)) return null;
      const parts = [];
      collectText(p, parts);
      const text = parts.join(' \u2022 ').replace(/\s+/g, ' ');
      return { i, label: p.label || p.title || '', text, folded: fold(text) };
    })
    .filter(Boolean);

  const searchWords = q =>
    fold(q)
      .split(/\s+/)
      .filter(w => w.length > 1);

  function runSearch() {
    const q = searchInput.value.trim(),
      words = searchWords(q),
      list = $('#searchResults'),
      count = $('#searchCount');
    $('#searchChips').hidden = !!words.length;
    if (!words.length) {
      list.innerHTML = '';
      count.textContent = q ? 'Ketik minimal dua huruf.' : '';
      return;
    }
    const hits = searchIndex
      .map(e => {
        if (!words.every(w => e.folded.includes(w))) return null;
        let score = 0;
        words.forEach(w => {
          score += e.folded.split(w).length - 1;
        });
        return { e, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.e.i - b.e.i)
      .slice(0, 40);
    count.textContent = hits.length
      ? `${hits.length} halaman ditemukan`
      : `Tidak ada hasil untuk "${q}". Coba kata lain yang lebih pendek.`;
    const mark = t => {
      let out = '',
        rest = t;
      const f = fold(t);
      const spans = [];
      words.forEach(w => {
        let p = 0;
        while ((p = f.indexOf(w, p)) > -1) {
          spans.push([p, p + w.length]);
          p += w.length;
        }
      });
      spans.sort((a, b) => a[0] - b[0]);
      let pos = 0;
      spans.forEach(([a, b]) => {
        if (a < pos) return;
        out += app.escape(t.slice(pos, a)) + '<mark>' + app.escape(t.slice(a, b)) + '</mark>';
        pos = b;
      });
      return out + app.escape(t.slice(pos));
    };
    list.innerHTML = hits
      .map(({ e }) => {
        const f = e.folded,
          at = Math.max(0, f.indexOf(words.find(w => f.includes(w))));
        const a = Math.max(0, at - 55),
          snippet = (a > 0 ? '… ' : '') + e.text.slice(a, a + 170) + (a + 170 < e.text.length ? ' …' : '');
        return `<li><button type="button" data-search-page="${e.i}"><b>${app.escape(e.label)}</b><span>hlm ${e.i}</span><em>${mark(snippet)}</em></button></li>`;
      })
      .join('');
  }

  function openSearch() {
    try {
      localStorage.setItem('warbula-cari', '1');
    } catch {}
    searchDialog.showModal();
    searchInput.focus();
    searchInput.select();
    runSearch();
  }

  function flashHits(idx, words) {
    const body = app.book.querySelectorAll('.book-page')[idx]?.querySelector('.page-body');
    if (!body) return;
    const made = [];
    body.querySelectorAll('h2,h3,p,li,figcaption,dd,dt').forEach(el => {
      if (el.closest('button,nav,.folio')) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
        nodes = [];
      while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(n => {
        const f = fold(n.data);
        let best = -1,
          len = 0;
        words.forEach(x => {
          const p = f.indexOf(x);
          if (p > -1 && (best < 0 || p < best)) {
            best = p;
            len = x.length;
          }
        });
        if (best < 0) return;
        const mid = n.splitText(best),
          end = mid.splitText(len),
          sp = document.createElement('span');
        sp.className = 'search-hit';
        mid.parentNode.replaceChild(sp, mid);
        sp.appendChild(mid);
        made.push(sp);
      });
    });
    setTimeout(
      () =>
        made.forEach(sp => {
          if (sp.parentNode) {
            sp.replaceWith(...sp.childNodes);
          }
        }),
      9000
    );
  }

  $('#searchButton').onclick = openSearch;

  $('#closeSearch').onclick = () => searchDialog.close();

  searchInput.addEventListener('input', runSearch);

  $('#searchChips').innerHTML = ['fosil', 'Radjiman', 'Soerjo', 'gajah', 'Trinil', 'benteng']
    .map(w => `<button type="button" data-chip="${w}">${w}</button>`)
    .join('');

  searchDialog.addEventListener('click', e => {
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      searchInput.value = chip.dataset.chip;
      runSearch();
      searchInput.focus();
      return;
    }
    const r = e.target.closest('[data-search-page]');
    if (r) {
      const idx = +r.dataset.searchPage,
        words = searchWords(searchInput.value);
      searchDialog.close();
      app.go(idx, !app.reduced.matches);
      setTimeout(() => flashHits(idx, words), app.reduced.matches ? 150 : 900);
    }
    if (e.target === searchDialog) searchDialog.close();
  });
  // dipakai juga oleh inti.js (lewat window.__app)
  Object.assign(app, { searchDialog, openSearch });
});
