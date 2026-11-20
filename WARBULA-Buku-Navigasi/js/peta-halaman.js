'use strict';
/* Sesi 46: Peta Halaman — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  /* Sesi 46: Peta Halaman (miniatur semua halaman, per bab) */
  (function () {
    const D = document.getElementById('overviewDialog'),
      G = document.getElementById('ovGrid');
    if (!D || !G) return;
    let built = false,
      sheet = null,
      io = null,
      ro = null;
    function scopedCSS() {
      const out = [];
      const walk = (rules, acc) => {
        for (const r of rules) {
          if (r.type === 1) {
            if (r.selectorText && r.selectorText.includes('#book'))
              acc.push(r.selectorText.split('#book').join('#ovGrid') + '{' + r.style.cssText + '}');
          } else if (r.type === 4) {
            const inner = [];
            walk(r.cssRules, inner);
            if (inner.length) acc.push('@media ' + r.conditionText + '{' + inner.join('') + '}');
          }
        }
      };
      for (const s of document.styleSheets) {
        try {
          walk(s.cssRules, out);
        } catch {}
      }
      return out.join('\n');
    }
    const clean = h =>
      h.replace(/\sid="[^"]*"/g, '').replace(/<img /g, '<img loading="lazy" decoding="async" ');
    const starts = app.chapters.map(c => c.page - 1).sort((x, y) => x - y);
    function groups() {
      const g = [];
      const first = starts[0] ?? app.pages.length;
      if (first > 0) g.push({ t: 'Awal buku', a: 0, b: first - 1 });
      app.chapters
        .slice()
        .sort((x, y) => x.page - y.page)
        .forEach((c, k, arr) => {
          const a = c.page - 1,
            b = (arr[k + 1] ? arr[k + 1].page - 1 : app.pages.length - 1) - (arr[k + 1] ? 1 : 0);
          g.push({ t: (c.number ? c.number + ' · ' : '') + (c.menuTitle || c.title), a, b: Math.max(a, b) });
        });
      return g;
    }
    function build() {
      if (built) return;
      built = true;
      sheet = document.createElement('style');
      sheet.textContent = scopedCSS();
      document.head.append(sheet);
      G.innerHTML = groups()
        .map(g => {
          let cells = '';
          for (let i = g.a; i <= g.b && i < app.pages.length; i++)
            cells += `<button type="button" class="ov-thumb" data-ov-go="${i}" aria-label="${i === 0 ? 'Sampul depan' : 'Halaman ' + i}${app.pages[i].label ? ': ' + app.escape(app.pages[i].label) : ''}"><span class="ov-box"><span class="ov-inner" inert data-i="${i}"></span></span><small>${i === 0 ? 'Sampul' : i}</small><i class="ov-flag" hidden></i></button>`;
          return `<section class="ov-group"><h3>${app.escape(g.t)}</h3><div class="ov-cells">${cells}</div></section>`;
        })
        .join('');
      io = new IntersectionObserver(
        es =>
          es.forEach(e => {
            if (!e.isIntersecting) return;
            const n = e.target;
            if (n.dataset.done) return;
            n.dataset.done = '1';
            const i = +n.dataset.i;
            n.innerHTML = `<article class="page book-page${app.pages[i].kind === 'cover' ? ' cover' : ''}${app.pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${clean(app.renderPage(app.pages[i], i))}</div></article>`;
            io.unobserve(n);
          }),
        { root: G, rootMargin: '400px 0px' }
      );
      G.querySelectorAll('.ov-inner').forEach(n => io.observe(n));
      ro = new ResizeObserver(() => {
        const b = G.querySelector('.ov-box');
        if (b && b.clientWidth) G.style.setProperty('--s', (b.clientWidth / 480).toFixed(4));
      });
      ro.observe(G);
    }
    function mark() {
      G.querySelectorAll('.ov-thumb').forEach(b => {
        const i = +b.dataset.ovGo,
          f = b.querySelector('.ov-flag');
        b.classList.toggle('here', i === app.current);
        b.classList.toggle('read', !!app.RD && app.RD.set.has(i));
        const bm = app.saved !== null && i === app.saved;
        f.hidden = !(i === app.current || bm);
        f.textContent = i === app.current ? 'Kamu di sini' : '★ Penanda';
      });
      G.querySelectorAll('.ov-group').forEach(g => {
        const cells = [...g.querySelectorAll('.ov-thumb')],
          n = cells.filter(b => app.RD && app.RD.set.has(+b.dataset.ovGo)).length,
          h = g.querySelector('h3');
        let sm = h.querySelector('small');
        if (!sm) {
          sm = document.createElement('small');
          h.append(sm);
        }
        sm.textContent = ' · ' + n + '/' + cells.length + ' dibaca';
      });
      const tot = document.getElementById('ovRead');
      if (tot && app.RD) {
        const all = app.pages.length - 1,
          n = [...app.RD.set].filter(i => i >= 1 && i < app.pages.length).length;
        tot.textContent = n + ' dari ' + all + ' halaman sudah dibaca';
      }
    }
    function open() {
      build();
      mark();
      if (!D.open) D.showModal();
      requestAnimationFrame(() => {
        const b = G.querySelector('.ov-box');
        if (b && b.clientWidth) G.style.setProperty('--s', (b.clientWidth / 480).toFixed(4));
        G.querySelector('.ov-thumb.here')?.scrollIntoView({ block: 'center' });
      });
    }
    window.__openOverview = open;
    G.addEventListener('click', e => {
      const b = e.target.closest('.ov-thumb');
      if (!b) return;
      const i = +b.dataset.ovGo;
      D.close();
      const c = document.getElementById('contents');
      if (c && !c.hidden) {
        c.hidden = true;
        const s = document.getElementById('shade');
        if (s) s.hidden = true;
      }
      app.go(i, false);
    });
    document.getElementById('ovClose').onclick = () => D.close();
    D.addEventListener('click', e => {
      if (e.target === D) D.close();
    });
    document.querySelectorAll('#ovSize button').forEach(
      b =>
        (b.onclick = () => {
          G.classList.toggle('big', b.dataset.sz === 'b');
          document
            .querySelectorAll('#ovSize button')
            .forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          requestAnimationFrame(() => {
            const bx = G.querySelector('.ov-box');
            if (bx) G.style.setProperty('--s', (bx.clientWidth / 480).toFixed(4));
          });
        })
    );
    const ob = document.getElementById('openOverview');
    if (ob) ob.onclick = open;
    document.addEventListener('click', e => {
      if (e.target.closest('[data-book-action="overview"]')) open();
    });
    document.addEventListener('keydown', e => {
      if (
        (e.key === 'g' || e.key === 'G') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        open();
      }
    });
  })();
});
