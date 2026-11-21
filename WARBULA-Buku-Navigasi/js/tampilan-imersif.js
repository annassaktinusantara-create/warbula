'use strict';
/* Mode baca imersif (desktop + tablet mendatar), sesuai mockup pemilik:
   saat buku dibuka (bukan sampul), bilah atas, tab bab, dok alat, dan footer disembunyikan; buku mengisi layar.
   <html data-layar="sampul|baca"> diperbarui tiap pindah halaman.
   <html data-alat> memunculkan bilah atas + dok sebagai lapisan (tombol "Alat", kursor di tepi atas, Esc menutup).
   Aturan tampilannya di css/06-tampilan.css; HP dan tablet tegak tidak terpengaruh. */
saatSiap(app => {
  const d = document.documentElement;
  const aktif = () =>
    d.dataset.tampilan === 'desktop' || (d.dataset.tampilan === 'tablet' && d.dataset.orientasi === 'mendatar');
  const tutup = () => d.removeAttribute('data-alat');

  function sync() {
    d.dataset.layar = app.current === 0 ? 'sampul' : 'baca';
    if (d.dataset.layar === 'sampul') tutup();
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'bukaAlat';
  btn.setAttribute('aria-label', 'Tampilkan alat dan menu');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg><span>Alat</span>';
  btn.onclick = e => {
    e.stopPropagation();
    d.toggleAttribute('data-alat');
  };
  document.body.append(btn);
  new MutationObserver(() => btn.setAttribute('aria-expanded', String(d.hasAttribute('data-alat')))).observe(d, {
    attributes: true,
    attributeFilter: ['data-alat']
  });

  // desktop: kursor menyentuh tepi atas memunculkan bilah atas
  document.addEventListener('mousemove', e => {
    if (aktif() && d.dataset.layar === 'baca' && e.clientY < 8) d.setAttribute('data-alat', '');
  });
  // klik di luar bilah atas/dok/dialog menutup lapisan alat
  document.addEventListener('click', e => {
    if (!d.hasAttribute('data-alat')) return;
    if (e.target.closest('.topbar, .reader-tools, #bukaAlat, dialog, #moreSheet, #contents, .day-toast')) return;
    tutup();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && d.hasAttribute('data-alat') && !document.querySelector('dialog[open]')) tutup();
  });

  document.addEventListener('warbula:halaman', sync);
  sync();
});
