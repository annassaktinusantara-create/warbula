'use strict';
/* Sesi 74: Mode Fokus Baca (bilah atas, tab, alat disembunyikan; buku memenuhi layar) */
(function () {
  const root = document.body,
    tools = document.querySelector('.tool-buttons');
  if (!tools) return;
  const btn = document.createElement('button');
  btn.id = 'focusButton';
  btn.type = 'button';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Mode fokus baca (tombol F)');
  btn.title = 'Mode fokus baca (F)';
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg> <span>Fokus</span>';
  const fs = document.getElementById('fullscreen');
  fs ? tools.insertBefore(btn, fs) : tools.append(btn);
  const pill = document.createElement('div');
  pill.className = 'fokus-pill';
  pill.hidden = true;
  pill.innerHTML =
    '<span class="fp-label" id="fpLabel" aria-hidden="true"></span><button type="button" id="fpExit" aria-label="Keluar dari mode fokus">Keluar fokus <kbd>Esc</kbd></button>';
  document.body.append(pill);
  const st = document.getElementById('pageStatus'),
    lab = pill.querySelector('#fpLabel');
  let hideT = 0,
    on = false;
  const sync = () => {
    lab.textContent = ((st && st.textContent) || '').trim();
  };
  if (st) new MutationObserver(sync).observe(st, { childList: true, characterData: true, subtree: true });
  const relayout = () => {
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
    setTimeout(() => window.dispatchEvent(new Event('resize')), 420);
  };
  function peek(ms) {
    pill.classList.add('show');
    clearTimeout(hideT);
    hideT = setTimeout(() => pill.classList.remove('show'), ms || 2600);
  }
  function set(v, quiet) {
    if (v === on) return;
    on = v;
    root.classList.toggle('fokus', on);
    btn.setAttribute('aria-pressed', String(on));
    pill.hidden = !on;
    sync();
    if (on) {
      peek(3600);
      const m = document.querySelector('.book-scene');
      if (m) window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      pill.classList.remove('show');
      clearTimeout(hideT);
      if (!quiet) btn.focus({ preventScroll: true });
    }
    relayout();
  }
  btn.onclick = () => set(!on);
  pill.querySelector('#fpExit').onclick = () => set(false);
  document.addEventListener('keydown', e => {
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      document.querySelector('dialog[open]')
    )
      return;
    if (e.key === 'f' || e.key === 'F') {
      e.preventDefault();
      set(!on);
    } else if (e.key === 'Escape' && on && !document.fullscreenElement) {
      set(false);
    }
  });
  /* gerak di tepi atas / ketukan di tepi atas memanggil pil sebentar */
  document.addEventListener(
    'pointermove',
    e => {
      if (on && e.pointerType === 'mouse' && e.clientY < 70) peek(2200);
    },
    { passive: true }
  );
  document.addEventListener(
    'pointerdown',
    e => {
      if (on && e.clientY < 46 && !e.target.closest('.fokus-pill')) peek(3200);
    },
    { passive: true }
  );
  document.addEventListener(
    'keydown',
    e => {
      if (on && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) peek(1400);
    },
    { passive: true }
  );
  window.__setFokus = set;
})();

/* Sesi 75: Rel Bab di Mode Fokus (jalur bab di tepi bawah layar + sisa baca di pil) */
(function () {
  let tries = 0;
  function boot() {
    const R = window.__rb,
      tabEls = R && R.t(),
      lab = document.getElementById('fpLabel');
    if (!tabEls || !lab || !window.__updateTabs) {
      if (++tries < 60) setTimeout(boot, 250);
      return;
    }
    const chapters = R.c(),
      pages = R.p();
    const rel = document.createElement('nav');
    rel.className = 'rel-bab';
    rel.setAttribute('aria-label', 'Rel bab (mode fokus)');
    const seg = tabEls.map(el => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'rb-seg';
      b.setAttribute('aria-label', el.getAttribute('aria-label'));
      b.title = el.getAttribute('aria-label');
      b.innerHTML = '<i></i>';
      b.onclick = () => el.click();
      rel.append(b);
      return { b, c: chapters.find(x => x.page === +el.dataset.page) };
    });
    document.body.append(rel);
    const box = document.createElement('span');
    box.className = 'fp-txt';
    lab.before(box);
    box.append(lab);
    const sisa = document.createElement('span');
    sisa.className = 'fp-sisa';
    sisa.setAttribute('aria-hidden', 'true');
    box.append(sisa);
    const wc = {},
      words = q =>
        wc[q] ??
        (wc[q] = (
          R.r(q)
            .replace(/<[^>]*>/g, ' ')
            .match(/\S+/g) || []
        ).length);
    function upd(v) {
      if (!v || !v.length) return;
      const cur = Math.max(...v),
        RD = R.rd();
      let on = -1;
      seg.forEach((o, k) => {
        const ci = chapters.indexOf(o.c),
          s = o.c.page - 1,
          e = chapters[ci + 1]?.page - 1 || pages.length;
        o.e = e;
        let rd = 0;
        for (let q = Math.max(1, s); q < e; q++) if (RD && RD.set && RD.set.has(q)) rd++;
        o.b.firstChild.style.width = Math.round((rd / Math.max(1, e - s)) * 100) + '%';
        o.b.style.flexGrow = Math.max(1, e - s);
        const is = cur >= s && cur < e;
        o.b.classList.toggle('on', is);
        if (is) {
          on = k;
          o.b.setAttribute('aria-current', 'true');
        } else o.b.removeAttribute('aria-current');
      });
      if (on < 0) {
        sisa.textContent = '';
        return;
      }
      const o = seg[on],
        rem = o.e - 1 - cur;
      let w = 0;
      for (let q = cur + 1; q < o.e; q++) w += words(q);
      sisa.textContent =
        rem <= 0
          ? 'Akhir bab'
          : 'sisa ' + rem + ' hlm \u00b7 \u2248' + Math.max(1, Math.round(w / 190)) + ' mnt';
    }
    const old = window.__updateTabs;
    window.__updateTabs = function (v) {
      const r = old && old.apply(this, arguments);
      try {
        upd(v);
      } catch (e) {}
      return r;
    };
    new MutationObserver(() => {
      if (document.body.classList.contains('fokus'))
        try {
          upd(window.__lastV0);
        } catch (e) {}
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    try {
      upd(window.__lastV0);
    } catch (e) {}
  }
  boot();
})();

/* Sesi 76: Geser di Rel Bab (scrub) dengan balon judul bab; lepas jari = pindah bab */
(function () {
  let n = 0;
  function boot() {
    const rel = document.querySelector('.rel-bab');
    if (!rel) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    const tip = document.createElement('div');
    tip.className = 'rb-tip';
    tip.setAttribute('aria-hidden', 'true');
    rel.append(tip);
    let drag = false,
      moved = false,
      cur = null,
      skip = false;
    const segs = () => Array.from(rel.querySelectorAll('.rb-seg'));
    function show(b) {
      if (!b) return;
      if (cur) cur.classList.remove('rb-pick');
      cur = b;
      b.classList.add('rb-pick');
      tip.textContent = b.getAttribute('aria-label') || '';
      const r = rel.getBoundingClientRect(),
        s = b.getBoundingClientRect();
      tip.style.display = 'block';
      const w = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(r.width - w, s.left - r.left + s.width / 2 - w / 2)) + 'px';
    }
    function hide() {
      tip.style.display = 'none';
      if (cur) cur.classList.remove('rb-pick');
      cur = null;
    }
    function at(x) {
      const l = segs();
      let best = l[0],
        d = 1e9;
      l.forEach(b => {
        const r = b.getBoundingClientRect(),
          c = Math.abs(x - (r.left + r.width / 2)),
          i = x >= r.left && x <= r.right ? -1 : c;
        if (i < d) {
          d = i;
          best = b;
        }
      });
      return best;
    }
    rel.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      drag = true;
      moved = false;
      try {
        rel.setPointerCapture(e.pointerId);
      } catch (x) {}
      show(at(e.clientX));
    });
    rel.addEventListener('pointermove', e => {
      if (drag) {
        moved = true;
        show(at(e.clientX));
      } else if (e.pointerType === 'mouse') show(at(e.clientX));
    });
    rel.addEventListener('pointerup', e => {
      if (!drag) return;
      drag = false;
      const b = at(e.clientX);
      if (moved) {
        if (b) b.click();
        skip = true;
        setTimeout(() => (skip = false), 80);
      }
      hide();
    });
    rel.addEventListener('pointercancel', () => {
      drag = false;
      hide();
    });
    rel.addEventListener('pointerleave', () => {
      if (!drag) hide();
    });
    rel.addEventListener(
      'click',
      e => {
        if (skip) {
          e.stopPropagation();
          e.preventDefault();
        }
      },
      true
    );
    rel.addEventListener('focusin', e => {
      if (e.target.classList && e.target.classList.contains('rb-seg')) show(e.target);
    });
    rel.addEventListener('focusout', () => {
      if (!drag) hide();
    });
  }
  boot();
})();

/* Sesi 77: Mode Fokus diingat per perangkat (localStorage warbula-fokus) */
(function () {
  let n = 0,
    ready = false;
  function boot() {
    const b = document.getElementById('focusButton');
    if (!b) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    let want = false;
    try {
      want = localStorage.getItem('warbula-fokus') === '1';
    } catch (e) {}
    if (want && !document.body.classList.contains('fokus')) b.click();
    ready = true;
    new MutationObserver(() => {
      if (!ready) return;
      try {
        localStorage.setItem('warbula-fokus', document.body.classList.contains('fokus') ? '1' : '0');
      } catch (e) {}
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  setTimeout(boot, 600);
})();

/* Sesi 78: Judul bab muncul sebentar di Rel saat pindah bab di Mode Fokus */
(function () {
  let n = 0;
  function boot() {
    const rel = document.querySelector('.rel-bab'),
      tip = rel && rel.querySelector('.rb-tip');
    if (!tip) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    let last = null,
      t = 0;
    const t0 = Date.now();
    function check() {
      const on = rel.querySelector('.rb-seg.on');
      if (!on) return;
      if (Date.now() - t0 < 2500) {
        last = on;
        return;
      }
      if (on === last) return;
      last = on;
      if (!document.body.classList.contains('fokus') || rel.querySelector('.rb-pick')) return;
      tip.textContent = on.getAttribute('aria-label') || '';
      tip.style.display = 'block';
      const r = rel.getBoundingClientRect(),
        s = on.getBoundingClientRect(),
        w = tip.offsetWidth;
      tip.style.left = Math.max(0, Math.min(r.width - w, s.left - r.left + s.width / 2 - w / 2)) + 'px';
      clearTimeout(t);
      t = setTimeout(() => {
        if (!rel.querySelector('.rb-pick')) tip.style.display = 'none';
      }, 2400);
    }
    new MutationObserver(check).observe(rel, { attributes: true, attributeFilter: ['class'], subtree: true });
    check();
  }
  setTimeout(boot, 900);
})();

/* Sesi 79: Rel Bab: getar halus saat scrub melewati batas bab (HP) + panah kiri/kanan/Home/End di rel */
(function () {
  let n = 0;
  function boot() {
    const rel = document.querySelector('.rel-bab');
    if (!rel) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    const segs = () => Array.from(rel.querySelectorAll('.rb-seg'));
    let lastPick = null;
    new MutationObserver(() => {
      const p = rel.querySelector('.rb-pick');
      if (p && p !== lastPick) {
        if (lastPick !== null && navigator.vibrate)
          try {
            navigator.vibrate(8);
          } catch (e) {}
      }
      lastPick = p || null;
    }).observe(rel, { attributes: true, attributeFilter: ['class'], subtree: true });
    rel.addEventListener(
      'keydown',
      e => {
        const l = segs(),
          i = l.indexOf(document.activeElement);
        if (i < 0) return;
        let j = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = Math.min(l.length - 1, i + 1);
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = Math.max(0, i - 1);
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = l.length - 1;
        if (j < 0) return;
        e.preventDefault();
        e.stopPropagation();
        l[j].focus();
      },
      true
    );
  }
  setTimeout(boot, 900);
})();

/* Sesi 80: Intip Bab: kartu pratinjau (foto, judul, kalimat pembuka, sisa baca) di atas Rel Bab saat menggeser/melayang; isi dari naskah */
(function () {
  let n = 0;
  function boot() {
    const R = window.__rb,
      rel = document.querySelector('.rel-bab'),
      tip = rel && rel.querySelector('.rb-tip');
    if (!R || !tip || !R.c()) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    const chapters = R.c(),
      pages = R.p(),
      segs = () => Array.from(rel.querySelectorAll('.rb-seg'));
    const card = document.createElement('div');
    card.className = 'rb-peek';
    card.setAttribute('aria-hidden', 'true');
    rel.append(card);
    const clean = s =>
      String(s || '')
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const cut = (s, m) => {
      if (s.length <= m) return s;
      const k = s.lastIndexOf(' ', m);
      return s.slice(0, k > 40 ? k : m).replace(/[,;:\s]+$/, '') + '\u2026';
    };
    const esc = s =>
      String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    function info(b) {
      const i = segs().indexOf(b),
        el = window.__rb.t()[i];
      const c = el && chapters.find(x => x.page === +el.dataset.page);
      if (!c) return null;
      const ci = chapters.indexOf(c),
        s = c.page - 1,
        e = chapters[ci + 1] ? chapters[ci + 1].page - 1 : pages.length - 1;
      let img = '',
        txt = '',
        ttl = '';
      for (let q = Math.max(0, s); q < e && q < pages.length; q++) {
        const p = pages[q];
        if (!p) continue;
        if (!ttl && p.title) ttl = clean(p.title);
        if (!txt && p.text) txt = clean(p.text);
        if (!img && p.image && !/maskot/.test(p.image)) img = p.image;
        if (img && txt && ttl) break;
      }
      return { c, img, txt: cut(txt, 128), ttl: ttl || c.title, n: Math.max(1, e - s) };
    }
    function render(b) {
      const d = info(b);
      if (!d) {
        card.style.display = 'none';
        return;
      }
      const w = (b.firstChild && b.firstChild.style.width) || '0%';
      card.innerHTML =
        (d.img ? '<img alt="" src="' + esc(d.img) + '">' : '') +
        '<div><b>' +
        esc(d.ttl) +
        '</b>' +
        (d.txt ? '<span>' + esc(d.txt) + '</span>' : '') +
        '<em>' +
        d.n +
        ' hlm \u00b7 dibaca ' +
        esc(w) +
        '</em></div>';
      card.style.display = 'flex';
      const r = rel.getBoundingClientRect(),
        s = b.getBoundingClientRect(),
        cw = card.offsetWidth;
      card.style.left = Math.max(0, Math.min(r.width - cw, s.left - r.left + s.width / 2 - cw / 2)) + 'px';
    }
    let shown = null;
    function sync() {
      const p = rel.querySelector('.rb-pick');
      if (p === shown) return;
      shown = p || null;
      if (p)
        try {
          render(p);
        } catch (e) {
          card.style.display = 'none';
        }
      else card.style.display = 'none';
    }
    new MutationObserver(sync).observe(rel, { attributes: true, attributeFilter: ['class'], subtree: true });
    sync();
  }
  setTimeout(boot, 1000);
})();

/* Sesi 82: tombol Getar di pil Fokus (hanya bila perangkat mendukung navigator.vibrate); pilihan di localStorage warbula-getar */
(function () {
  let n = 0;
  function boot() {
    const ex = document.getElementById('fpExit');
    if (!ex) {
      if (++n < 60) setTimeout(boot, 250);
      return;
    }
    if (!navigator.vibrate || document.getElementById('fpGetar')) return;
    let off = false;
    try {
      off = localStorage.getItem('warbula-getar') === '0';
    } catch (e) {}
    const orig = navigator.vibrate.bind(navigator);
    try {
      navigator.vibrate = function () {
        return off ? false : orig.apply(null, arguments);
      };
    } catch (e) {}
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'fpGetar';
    b.className = 'fp-getar';
    function paint() {
      b.setAttribute('aria-pressed', off ? 'false' : 'true');
      b.setAttribute('aria-label', off ? 'Getar di rel bab: mati' : 'Getar di rel bab: nyala');
      b.title = b.getAttribute('aria-label');
      b.textContent = off ? '\u3030\u2715' : '\u3030';
    }
    b.onclick = e => {
      e.stopPropagation();
      off = !off;
      try {
        localStorage.setItem('warbula-getar', off ? '0' : '1');
      } catch (x) {}
      paint();
      if (!off)
        try {
          orig(12);
        } catch (x) {}
    };
    paint();
    ex.before(b);
  }
  setTimeout(boot, 900);
})();
