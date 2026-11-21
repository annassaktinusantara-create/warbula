'use strict';
// Sesi 83: kartu Istilah hari ini muncul sebagai pil ringkas; ketuk/Enter membuka kartu penuh
(function () {
  const mini = n => {
    if (!n.classList || !n.classList.contains('day-toast') || n.dataset.mini) return;
    n.dataset.mini = '1';
    n.classList.add('dt-mini');
    n.tabIndex = 0;
    n.setAttribute('aria-label', 'Istilah hari ini, ketuk untuk membuka');
    const open = () => {
      if (!n.classList.contains('dt-mini')) return;
      n.classList.remove('dt-mini');
      n.removeAttribute('tabindex');
      n.removeAttribute('aria-label');
    };
    n.addEventListener('click', open);
    n.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  };
  new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(mini))).observe(document.body, {
    childList: true
  });
})();

/* Sesi 87: petunjuk geser pada deret tab (fade tepi) */
(function () {
  function sync() {
    const r = document.getElementById('tabRail');
    if (!r) return;
    const o = r.scrollWidth - r.clientWidth > 4;
    r.classList.toggle('fade-r', o && r.scrollLeft < r.scrollWidth - r.clientWidth - 4);
    r.classList.toggle('fade-l', o && r.scrollLeft > 4);
  }
  document.addEventListener(
    'scroll',
    e => {
      if (e.target && e.target.id === 'tabRail') sync();
    },
    true
  );
  addEventListener('resize', sync);
  document.addEventListener('warbula:halaman', sync);
  saatSiap(() => {
    sync();
    const r = document.getElementById('tabRail');
    if (r) new ResizeObserver(sync).observe(r);
    if (document.fonts) document.fonts.ready.then(sync);
  });
})();

/* Sesi 88: Tampilan HP sesuai mockup (pil Lanjut Membaca, bilah tab bawah, tombol Lainnya) */
(function () {
  const mq = matchMedia('(max-width:600px)');
  const SV = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  function build() {
    const sc = document.querySelector('.book-scene'),
      tb = document.querySelector('.tool-buttons');
    if (!sc || !tb || document.getElementById('cvPill')) return;
    const pill = document.createElement('button');
    pill.type = 'button';
    pill.id = 'cvPill';
    pill.innerHTML = `<span class="cp-ic">${SV('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>')}</span><span class="cp-tx"><strong></strong><small></small></span><span class="cp-boat"><svg viewBox="0 0 48 34" aria-hidden="true"><g class="bt"><path d="M24 3v18M24 4c7 3 11 9 12 16H24zM22 7c-5 3-8 8-9 13h9zM8 23h32l-5 6H13z"/></g><path class="wv" d="M0 31c4-3 8 3 12 0s8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0"/><path class="wv wv2" d="M-6 33.6c4-2 8 2 12 0s8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0"/></svg></span>`;
    sc.after(pill);
    pill.addEventListener('click', () => {
      const s = document.querySelector('.cv-side');
      if (s && s.dataset.bookAction === 'resume') s.click();
      else {
        const g = document.querySelector('.cv-start');
        if (g) g.click();
      }
    });
    const home = document.createElement('button');
    home.type = 'button';
    home.id = 'tabHome';
    home.setAttribute('aria-label', 'Beranda: menu utama');
    home.innerHTML =
      SV('<path d="M3 10.8 12 3l9 7.8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>') +
      '<span>Beranda</span>';
    home.onclick = () => document.getElementById('homeButton')?.click();
    tb.prepend(home);
    const more = document.createElement('button');
    more.type = 'button';
    more.id = 'tabMore';
    more.setAttribute('aria-expanded', 'false');
    more.setAttribute('aria-label', 'Alat lainnya');
    more.innerHTML =
      SV(
        '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>'
      ) + '<span>Lainnya</span>';
    tb.append(more);
    const sh = document.createElement('div');
    sh.id = 'moreSheet';
    sh.hidden = true;
    document.body.append(sh);
    const close = () => {
      sh.hidden = true;
      more.setAttribute('aria-expanded', 'false');
    };
    more.onclick = e => {
      e.stopPropagation();
      if (!sh.hidden) {
        close();
        return;
      }
      if (!sh.childElementCount) {
        [
          ['sharePageButton', 'Bagikan'],
          ['searchButton', 'Cari'],
          ['unreadButton', 'Belum dibaca'],
          ['focusButton', 'Fokus'],
          ['fullscreen', 'Layar penuh']
        ].forEach(([id, l]) => {
          const o = document.getElementById(id);
          if (!o) return;
          const b = document.createElement('button');
          b.type = 'button';
          b.innerHTML = (o.querySelector('svg')?.outerHTML || '') + '<span>' + l + '</span>';
          b.onclick = () => {
            close();
            o.click();
          };
          sh.append(b);
        });
      }
      sh.hidden = false;
      more.setAttribute('aria-expanded', 'true');
    };
    document.addEventListener('click', e => {
      if (!sh.hidden && !e.target.closest('#moreSheet')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') close();
    });
  }
  function sync() {
    build();
    const cv = document.querySelector('.cover-art'),
      pill = document.getElementById('cvPill');
    if (!cv || !pill) return;
    const r = cv.getBoundingClientRect(),
      on = mq.matches && r.width > 0 && r.right > 0 && r.left < innerWidth && r.bottom > 0;
    document.body.classList.toggle('on-cover', on);
    if (!on) return;
    let n = 0,
      rd = 0;
    try {
      n = +localStorage.getItem('warbula-last') || 0;
      rd = (JSON.parse(localStorage.getItem('warbula-dibaca') || '[]') || []).length;
    } catch (e) {}
    const T = (window.WARBULA_CONTENT?.pages.length || 72) - 1,
      pc = Math.round((rd / T) * 100),
      res = n >= 3;
    pill.querySelector('strong').textContent = res ? 'Lanjut Membaca' : 'Mulai Menjelajah';
    pill.querySelector('small').textContent = res
      ? 'Halaman ' + n + ' · ' + pc + '% selesai'
      : '12 bab · peta · kuis';
    pill.setAttribute(
      'aria-label',
      res ? 'Lanjut membaca, halaman ' + n + ', ' + pc + ' persen selesai' : 'Mulai menjelajah buku'
    );
  }
  saatSiap(sync);
  document.addEventListener('warbula:halaman', sync);
  addEventListener('resize', sync);
  mq.addEventListener('change', sync);
})();

/* Sesi 90: Laci alat di bilah bawah HP (semua alat muat, tanpa menghapus fitur) */
(function () {
  const I = {
    share: '<path d="M12 15V4M8 8l4-4 4 4M5 12v7h14v-7"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    unread: '<path d="M5 4h11l3 3v13H5zM9 11h6M9 15h6"/>',
    focus: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    full: '<path d="M4 10V4h6M20 10V4h-6M4 14v6h6M20 14v6h-6"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>',
    saved: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
    about:
      '<path d="M5 3.5h9a6.5 6.5 0 0 1 6.5 6.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M12 11.5v5M12 7.8h.01"/>',
    night: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    listen: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12"/>'
  };
  const L = [
    ['sharePageButton', 'Bagikan', 'share'],
    ['searchButton', 'Cari', 'search'],
    ['unreadButton', 'Belum dibaca', 'unread'],
    ['focusButton', 'Fokus', 'focus'],
    ['fullscreen', 'Layar penuh', 'full'],
    ['openOverview', 'Peta halaman', 'map'],
    ['savedPage', 'Halaman tersimpan', 'saved'],
    ['nightButton', 'Mode malam', 'night'],
    ['listenButton', 'Dengarkan', 'listen'],
    ['bookmark', 'Tandai halaman', 'saved'],
    ['openAbout', 'Tentang & ekspor', 'about']
  ];
  function fill() {
    const sh = document.getElementById('moreSheet'),
      more = document.getElementById('tabMore');
    if (!sh || !more || sh.dataset.laci) return;
    sh.dataset.laci = 1;
    sh.innerHTML = '<div class="laci-grip" aria-hidden="true"></div><div class="laci-title">Semua alat</div>';
    const close = () => {
      sh.hidden = true;
      more.setAttribute('aria-expanded', 'false');
    };
    L.forEach(([id, t, k]) => {
      const o = document.getElementById(id);
      if (!o) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg><span>${t}</span>`;
      b.onclick = () => {
        close();
        setTimeout(() => o.click(), 60);
      };
      sh.append(b);
    });
  }
  saatSiap(fill); // sesudah blok Sesi 88 membuat #moreSheet (urutan saatSiap dijaga)
})();

/* Sesi 91: header HP hanya 2 tombol (Tentang & ekspor + Daftar isi); alat lain pindah ke laci */
(function () {
  function mk() {
    const act = document.querySelector('.header-actions'),
      oa = document.getElementById('openAbout'),
      oc = document.getElementById('openContents');
    if (!act || !oa || !oc || document.getElementById('aboutHeader')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'aboutHeader';
    b.className = 'header-icon';
    b.setAttribute('aria-label', 'Tentang buku dan ekspor');
    b.title = 'Tentang & ekspor';
    b.innerHTML =
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h9a6.5 6.5 0 0 1 6.5 6.5v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5z"/><path d="M12 11.5v5M12 7.8h.01"/></svg>';
    b.onclick = () => oa.click();
    act.insertBefore(b, oc);
    // pil "Daftar Bab" untuk bilah atas HP (label + ikon bambu; disembunyikan CSS di tampilan lain)
    if (!oc.querySelector('.dbab-label')) {
      oc.insertAdjacentHTML(
        'beforeend',
        '<span class="dbab-label">Daftar Bab</span><svg class="dbab-ic" viewBox="0 0 20 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 2v20M6 8h4M6 15h4"/><path d="M8.5 10c2.5-3 6-4 9-3-2 3-5.5 4-9 3zM8.5 18c2-2 5-2.5 7.5-1.5-2 2-4.5 2.5-7.5 1.5z" fill="currentColor" fill-opacity=".35"/></svg>'
      );
    }
  }
  saatSiap(mk);
})();
