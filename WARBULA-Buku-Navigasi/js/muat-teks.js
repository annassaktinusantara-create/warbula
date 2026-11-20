'use strict';
/* Sesi 101: muat-otomatis teks. Font bawaan HP (Roboto/Noto) lebih lebar dari font uji, sehingga isi bisa menabrak
   nomor halaman/pil Menu-Lanjut. Bila isi melewati garis folio, ukuran huruf halaman itu diperkecil bertahap
   (paling banyak 28%) sampai muat. Halaman yang sudah muat tidak diubah. */
window.fitText = function () {
  const MIN = 0.72,
    STEP = 0.03;
  document.querySelectorAll('#book .book-page').forEach(p => {
    const body = p.querySelector('.page-body'),
      fo = p.querySelector('.folio'),
      pc = p.querySelector('.page-content');
    if (!body || !fo || !pc || body.classList.contains('menu-page')) return;
    const R = pc.getBoundingClientRect();
    if (R.width < 50 || R.right < 0 || R.left > innerWidth) return;
    const els = [body, ...body.querySelectorAll('*')].filter(
      e => e.tagName !== 'IMG' && e.tagName !== 'SVG' && e.tagName !== 'svg' && !e.closest('svg')
    );
    els.forEach(e => {
      if (e.dataset.fs0 === undefined) {
        const cs = getComputedStyle(e),
          lh = parseFloat(cs.lineHeight);
        e.dataset.fs0 = parseFloat(cs.fontSize);
        e.dataset.lh0 = isNaN(lh) ? '' : lh;
      }
    });
    const apply = k =>
      els.forEach(e => {
        const f = +e.dataset.fs0;
        if (!f) return;
        e.style.fontSize = (f * k).toFixed(2) + 'px';
        if (e.dataset.lh0 !== '') e.style.lineHeight = (+e.dataset.lh0 * k).toFixed(2) + 'px';
      });
    const sc = R.width / 480;
    const over = () => {
      const limit = fo.getBoundingClientRect().top - 4;
      let m = 0;
      body.querySelectorAll('*').forEach(e => {
        if (e.closest('svg') || e.closest('.folio')) return;
        const cs = getComputedStyle(e);
        if (cs.display === 'none' || cs.position === 'absolute' || cs.position === 'fixed') return;
        const r = e.getBoundingClientRect();
        if (r.height > 0 && r.bottom > m) m = r.bottom;
      });
      return (m - limit) / sc;
    };
    apply(1);
    let k = 1;
    while (over() > 0 && k > MIN + 0.001) {
      k = Math.max(MIN, +(k - STEP).toFixed(2));
      apply(k);
    }
    if (k === 1)
      els.forEach(e => {
        e.style.removeProperty('font-size');
        e.style.removeProperty('line-height');
      });
    p.dataset.fit = k;
  });
};
if (document.fonts && document.fonts.ready)
  document.fonts.ready.then(() => setTimeout(() => window.fitText && window.fitText(), 300));
