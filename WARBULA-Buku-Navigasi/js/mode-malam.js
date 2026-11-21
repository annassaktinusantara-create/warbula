'use strict';
(function () {
  const b = document.getElementById('nightButton');
  if (!b) return;
  const root = document.documentElement,
    meta = document.querySelector('meta[name="theme-color"]');
  // Permintaan pemilik: setiap kali dibuka selalu mode terang (tidak mengikuti tema gelap perangkat
  // dan tidak mengingat pilihan sebelumnya). Tombol bulan tetap bisa menyalakan mode malam saat membaca.
  let on = false;
  function apply() {
    root.toggleAttribute('data-malam', on);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', on ? 'Matikan mode baca malam' : 'Mode baca malam');
    b.title = on ? 'Kembali ke mode siang' : 'Mode baca malam';
    if (meta) meta.content = on ? '#141a16' : '#234b3d';
  }
  b.onclick = () => {
    on = !on;
    try {
      localStorage.setItem('warbula-malam-pernah', '1'); // untuk lencana, bukan untuk mengingat mode
    } catch {}
    apply();
  };
  apply();
})();
