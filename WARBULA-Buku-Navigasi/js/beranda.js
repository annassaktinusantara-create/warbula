'use strict';
/* Beranda (mockup pemilik) untuk desktop + tablet: pengganti sampul buku.
   Ilustrasi selebar layar dengan judul, navigasi pil (Beranda, Galeri, Acak, Lini Masa), titik interaktif ke bab,
   dan panel kanan: ikon alat, Daftar Bab dengan kemajuan baca, tombol Lanjut Membaca.
   <html data-beranda> = Beranda terbuka. Tampil saat dibuka dan saat buku kembali ke sampul (halaman 0).
   Navigasi ke bab memakai atribut data-page (ditangani inti.js: go(page - 1)).
   Titik interaktif hanya untuk tautan yang ada dasarnya di naskah (content.js). */
saatSiap(app => {
  const d = document.documentElement;
  const aktif = () => d.dataset.tampilan === 'desktop' || d.dataset.tampilan === 'tablet';
  const esc = s =>
    String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const ch = n => app.chapters.find(c => c.number === n);
  const IC = {
    cari: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    simpan: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4z"/>',
    malam: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
    penuh: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    lain: '<circle cx="5.5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18.5" cy="12" r="1.4"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  // titik interaktif: [koordinat x, y pada assets/beranda.webp 1376x768, nomor bab]
  const TITIK = [
    [683, 440, '04'], // gerbang benteng -> Benteng
    [1000, 595, '01'], // sungai -> Sejarah (nama Ngawi: bambu di tepian Bengawan Solo dan Madiun)
    [465, 625, '02'] // peta di tangan anak-anak -> Peta Ngawi
  ].filter(t => ch(t[2]));

  const B = document.createElement('section');
  B.id = 'beranda';
  B.setAttribute('aria-label', 'Beranda WARBULA');
  B.innerHTML = `
    <div class="br-hero">
      <img class="br-art" src="./assets/beranda.webp?v=1" alt="Ilustrasi konseptual dua anak membaca peta di dekat benteng, sawah, dan sungai di Ngawi">
      <div class="br-atas">
        <div class="br-merek">
          <img src="./assets/logo-ngawi-transparan.png" alt="Lambang Kabupaten Ngawi">
          <img src="./assets/logo-stkip.png?v=transparan-1" alt="Logo STKIP Modern Ngawi">
          <span class="br-pil-merek">WARBULA</span>
        </div>
        <nav class="br-nav" aria-label="Navigasi utama">
          <button type="button" aria-current="page">Beranda</button>
          <button type="button" data-klik="galleryButton">Galeri</button>
          <button type="button" data-klik="surpriseButton">Acak</button>
          <button type="button" data-klik="timelineButton">Lini Masa</button>
        </nav>
      </div>
      <div class="br-judul">
        <h1>Kebudayaan<br><span>Ngawi</span></h1>
        <p>Warisan yang dekat dengan kita.</p>
      </div>
      <div class="br-titik">${TITIK.map(
        ([x, y, n]) =>
          `<button type="button" class="br-spot" data-x="${x}" data-y="${y}" data-page="${ch(n).page}" aria-label="Bab ${n}: ${esc(ch(n).menuTitle)}"><i></i><span>Bab ${n} · ${esc(ch(n).menuTitle)}</span></button>`
      ).join('')}</div>
    </div>
    <aside class="br-panel">
      <div class="br-ikon">
        <button type="button" data-klik="searchButton" aria-label="Cari di buku" title="Cari">${svg('cari')}</button>
        <button type="button" data-klik="savedPage" aria-label="Halaman tersimpan" title="Halaman tersimpan">${svg('simpan')}</button>
        <button type="button" data-klik="nightButton" aria-label="Mode baca malam" title="Mode malam">${svg('malam')}</button>
        <button type="button" data-klik="fullscreen" aria-label="Layar penuh" title="Layar penuh">${svg('penuh')}</button>
        <button type="button" data-klik="tabMore" aria-label="Alat lainnya" title="Lainnya">${svg('lain')}</button>
      </div>
      <h2>Daftar Bab</h2>
      <ol class="br-bab"></ol>
      <button type="button" class="br-lanjut"><span></span><span class="br-kapal" aria-hidden="true"><svg viewBox="0 0 48 34"><g class="bt"><path d="M24 3v18M24 4c7 3 11 9 12 16H24zM22 7c-5 3-8 8-9 13h9zM8 23h32l-5 6H13z"/></g><path class="wv" d="M0 31c4-3 8 3 12 0s8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0 8 3 12 0"/><path class="wv wv2" d="M-6 33.6c4-2 8 2 12 0s8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0 8 2 12 0"/></svg></span></button>
    </aside>`;
  document.body.append(B);
  const list = B.querySelector('.br-bab'),
    lanjut = B.querySelector('.br-lanjut'),
    art = B.querySelector('.br-art');

  function baca() {
    let last = 0,
      dibaca = new Set();
    try {
      last = +localStorage.getItem('warbula-last') || 0;
      dibaca = new Set(JSON.parse(localStorage.getItem('warbula-dibaca') || '[]') || []);
    } catch (e) {}
    return { last, dibaca };
  }
  function isi() {
    const { last, dibaca } = baca();
    const ps = app.chapters.map(c => c.page - 1),
      total = app.pages.length - 1,
      persen = Math.round((dibaca.size / total) * 100);
    const kini =
      last >= 3
        ? app.chapters.findIndex((c, i) => last >= ps[i] && (i === ps.length - 1 || last < ps[i + 1]))
        : -1;
    list.innerHTML = app.chapters
      .map((c, i) => {
        const a = ps[i],
          b = i + 1 < ps.length ? ps[i + 1] : app.pages.length;
        let n = 0;
        for (let k = a; k < b; k++) if (dibaca.has(k)) n++;
        const st = app.stamps.has(c.number) ? 'selesai' : n ? 'mulai' : '';
        return `<li class="${st}${i === kini ? ' kini' : ''}"><button type="button" data-page="${c.page}"><b>${esc(c.number || '·')}</b><span class="br-nama">${esc(c.menuTitle || c.title)}</span>${
          i === kini ? `<small>Halaman ${last} · ${persen}% selesai</small>` : ''
        }</button></li>`;
      })
      .join('');
    const res = last >= 3;
    lanjut.dataset.page = res ? last + 1 : 3; // data-page = indeks + 1
    lanjut.querySelector('span').innerHTML = res
      ? `Lanjut Membaca <small>Halaman ${last}</small>`
      : 'Mulai Menjelajah <small>12 bab · peta · kuis</small>';
  }
  // posisi titik mengikuti potongan gambar (object-fit: cover)
  function tata() {
    const W = art.clientWidth,
      H = art.clientHeight,
      iw = art.naturalWidth || 1376,
      ih = art.naturalHeight || 768;
    const s = Math.max(W / iw, H / ih),
      pos = getComputedStyle(art)
        .objectPosition.split(' ')
        .map(v => parseFloat(v) / 100);
    const ox = (W - iw * s) * pos[0],
      oy = (H - ih * s) * pos[1];
    const k = iw / 1376; // koordinat TITIK mengacu ke ukuran asli gambar; build satu file bisa mengecilkannya
    B.querySelectorAll('.br-spot').forEach(b => {
      const x = ox + +b.dataset.x * k * s,
        y = oy + +b.dataset.y * k * s;
      b.style.left = x + 'px';
      b.style.top = y + 'px';
      b.hidden = x < 24 || y < 24 || x > W - 24 || y > H - 24; // titik yang terpotong layar tidak ditampilkan
    });
  }

  // isi halaman di belakang Beranda tidak bisa dijangkau keyboard/pembaca layar selama Beranda terbuka
  const latar = () => document.querySelectorAll('body > header.topbar, body > main, body > footer, #cvPill');
  const buka = () => {
    if (!aktif()) return;
    isi();
    d.setAttribute('data-beranda', '');
    latar().forEach(e => (e.inert = true));
    requestAnimationFrame(tata);
  };
  const tutup = () => {
    d.removeAttribute('data-beranda');
    latar().forEach(e => (e.inert = false));
  };
  window.__beranda = { buka, tutup };

  B.addEventListener('click', e => {
    const k = e.target.closest('[data-klik]');
    if (k) {
      const t = document.getElementById(k.dataset.klik);
      if (k.dataset.klik === 'savedPage') {
        // halaman tersimpan: tombol di laci isi; bila belum ada, buka Daftar isi
        if (t && !t.hidden) t.click();
        else document.getElementById('openContents')?.click();
      } else if (t) t.click();
      return;
    }
    if (e.target.closest('[data-page]')) tutup(); // inti.js lalu membuka halamannya
  });
  // merek di bilah atas membuka Beranda tanpa memuat ulang
  document.querySelector('.topbar .brand')?.addEventListener('click', e => {
    if (!aktif()) return;
    e.preventDefault();
    buka();
  });
  // buku kembali ke sampul -> Beranda
  document.addEventListener('warbula:halaman', () => {
    if (app.current === 0) buka();
    else if (d.hasAttribute('data-beranda')) isi();
  });
  addEventListener('resize', () => {
    if (!aktif()) tutup();
    else if (d.hasAttribute('data-beranda')) tata();
  });
  art.addEventListener('load', tata);
  buka(); // selalu mulai dari Beranda
});
