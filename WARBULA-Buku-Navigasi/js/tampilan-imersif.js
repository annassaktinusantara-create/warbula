'use strict';
/* Mode baca imersif (desktop + tablet), sesuai mockup pemilik:
   saat buku dibuka (bukan sampul), bilah atas, tab bab, dok alat, dan footer disembunyikan; buku mengisi layar.
   <html data-layar="sampul|baca"> diperbarui tiap pindah halaman.
   <html data-alat> memunculkan bilah atas + dok sebagai lapisan (hanya lewat tombol "Alat"; klik di luar atau Esc menutup).
   Aturan tampilannya di css/06-tampilan.css; HP dan tablet tegak tidak terpengaruh. */
saatSiap(app => {
  const d = document.documentElement;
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

  // Zoom buku "− 100% +" di samping tombol Alat (komentar pemilik): 100% sampai 70%, langkah 10%;
  // selalu mulai 100% setiap dibuka (tidak disimpan)
  const zoom = document.createElement('div');
  zoom.id = 'zoomBuku';
  zoom.setAttribute('role', 'group');
  zoom.setAttribute('aria-label', 'Ukuran buku');
  zoom.innerHTML =
    '<button type="button" class="zm-kurang" aria-label="Perkecil buku"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg></button>' +
    '<span class="zm-nilai" aria-live="polite">100%</span>' +
    '<button type="button" class="zm-tambah" aria-label="Perbesar buku"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg></button>';
  const kurang = zoom.querySelector('.zm-kurang'),
    tambah = zoom.querySelector('.zm-tambah'),
    nilai = zoom.querySelector('.zm-nilai');
  let persen = 100;
  function pasangZoom() {
    d.style.setProperty('--zoom-buku', String(persen / 100));
    nilai.textContent = persen + '%';
    kurang.disabled = persen <= 70;
    tambah.disabled = persen >= 100;
    // flipbook menghitung ulang ukurannya saat jendela berubah ukuran
    window.dispatchEvent(new Event('resize'));
    setTimeout(() => window.dispatchEvent(new Event('resize')), 150);
  }
  zoom.addEventListener('click', e => {
    e.stopPropagation();
    if (e.target.closest('.zm-kurang')) persen = Math.max(70, persen - 10);
    else if (e.target.closest('.zm-tambah')) persen = Math.min(100, persen + 10);
    else return;
    pasangZoom();
  });
  document.body.append(zoom);
  tambah.disabled = true;

  new MutationObserver(() => btn.setAttribute('aria-expanded', String(d.hasAttribute('data-alat')))).observe(
    d,
    {
      attributes: true,
      attributeFilter: ['data-alat']
    }
  );

  // klik di luar bilah atas/dok/dialog menutup lapisan alat
  document.addEventListener('click', e => {
    if (!d.hasAttribute('data-alat')) return;
    if (e.target.closest('.topbar, .reader-tools, #bukaAlat, dialog, #moreSheet, #contents, .day-toast'))
      return;
    tutup();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && d.hasAttribute('data-alat') && !document.querySelector('dialog[open]')) tutup();
  });

  // Satu navigasi di tengah bawah bentangan buku (komentar pemilik), menggantikan navigasi di tiap halaman
  // pada desktop/tablet mendatar. Diletakkan di dalam #book agar gaya `#book .page-nav` dan pembaruan status
  // tombol (nonaktif, "bab berikutnya") dari inti.js ikut berlaku; klik ditangani lewat data-book-action.
  const book = document.getElementById('book');
  let navTengah = null;
  function pasangNav() {
    const contoh = [...book.querySelectorAll('.book-page .page-nav')].find(n => n.offsetParent);
    if (!contoh) return;
    if (!navTengah) {
      navTengah = contoh.cloneNode(true);
      navTengah.id = 'navTengah';
      navTengah.setAttribute('aria-label', 'Navigasi buku');
      book.append(navTengah);
    }
    // sejajarkan dengan baris navigasi halaman yang tampak
    const b = book.getBoundingClientRect(),
      r = contoh.getBoundingClientRect();
    // dipusatkan pada baris navigasi halaman; tinggi tidak dikunci agar tombol Menu yang menyala tetap di dalam
    navTengah.style.top = r.top - b.top + r.height / 2 + 'px';
    navTengah.style.minHeight = r.height + 'px';
  }
  const nanti = () => requestAnimationFrame(() => requestAnimationFrame(pasangNav));
  document.addEventListener('warbula:halaman', nanti);
  new ResizeObserver(nanti).observe(book);

  document.addEventListener('warbula:halaman', sync);
  sync();
  nanti();
});
