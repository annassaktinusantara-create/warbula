'use strict';
(function () {
  const b = document.getElementById('nightButton');
  if (!b) return;
  const root = document.documentElement,
    meta = document.querySelector('meta[name="theme-color"]');
  let on;
  try {
    const s = localStorage.getItem('warbula-malam');
    on = s === null ? matchMedia('(prefers-color-scheme: dark)').matches : s === '1';
  } catch {
    on = false;
  }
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
      localStorage.setItem('warbula-malam', on ? '1' : '0');
      localStorage.setItem('warbula-malam-pernah', '1');
    } catch {}
    apply();
  };
  apply();
})();
