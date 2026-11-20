'use strict';
/* Sesi 32: notifikasi lencana baru — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  /* Sesi 32: notifikasi lencana baru + kartu koleksi */
  (function () {
    const KEY = 'warbula-lencana-lihat';
    let seen = null;
    const rd = () => {
      try {
        return JSON.parse(localStorage.getItem(KEY));
      } catch {
        return null;
      }
    };
    const wr = v => {
      try {
        localStorage.setItem(KEY, JSON.stringify(v));
      } catch {}
    };
    const T = document.createElement('div');
    T.id = 'badgeToast';
    T.hidden = true;
    T.setAttribute('role', 'status');
    document.body.append(T);
    let tm = 0,
      queue = [];
    function show() {
      if (!queue.length || !T.hidden) return;
      const b = queue.shift();
      T.innerHTML = `<button type="button" class="bt-open"><span class="bt-i" aria-hidden="true">${b.i}</span><span><small>Lencana baru terbuka!</small><strong>${app.escape(b.n)}</strong></span></button><button type="button" class="bt-share" aria-label="Bagikan lencana ${app.escape(b.n)}" title="Bagikan"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg></button>`;
      T.dataset.n = b.n;
      T.hidden = false;
      clearTimeout(tm);
      tm = setTimeout(hide, 8000);
    }
    function hide() {
      T.hidden = true;
      setTimeout(show, 500);
    }
    T.addEventListener('click', e => {
      const sh = e.target.closest('.bt-share');
      if (sh) {
        const nm = T.dataset.n;
        hide();
        window.__shareBadgeByName && window.__shareBadgeByName(nm);
        return;
      }
      if (e.target.closest('.bt-open')) {
        hide();
        window.__openBadges && window.__openBadges();
      }
    });
    function check() {
      const L = app.badgeList(),
        ok = L.filter(b => b.ok).map(b => b.n);
      if (seen === null) {
        seen = rd();
        if (seen === null) {
          seen = ok;
          wr(seen);
          return;
        }
      }
      const baru = L.filter(b => b.ok && !seen.includes(b.n));
      if (!baru.length) return;
      if (document.querySelector('dialog[open]')) return;
      seen = [...seen, ...baru.map(b => b.n)];
      wr(seen);
      queue.push(...baru);
      show();
    }
    // Lencana hanya bisa berubah setelah pembaca berbuat sesuatu (ketuk, ketik, balik halaman),
    // jadi diperiksa sesudah aksi itu, bukan tiap 2 detik. Cadangan lambat untuk waktu baca (jam baca).
    let checkT = 0;
    const soon = () => {
      clearTimeout(checkT);
      checkT = setTimeout(check, 400);
    };
    ['click', 'keydown', 'change'].forEach(t => document.addEventListener(t, soon, true));
    document.addEventListener('warbula:halaman', soon);
    document.addEventListener('close', soon, true); // dialog ditutup: notifikasi yang tertahan boleh tampil
    setTimeout(check, 2500);
    setInterval(check, 15000);
    const D = document.getElementById('badgeDialog'),
      sb = document.getElementById('bgShare');
    function drawBadges() {
      const L = app.badgeList(),
        n = L.filter(b => b.ok).length,
        W = 1080,
        H = 1350,
        cv = document.createElement('canvas');
      cv.width = W;
      cv.height = H;
      const x = cv.getContext('2d'),
        g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#2f6a54');
      g.addColorStop(1, '#122a21');
      x.fillStyle = g;
      x.fillRect(0, 0, W, H);
      x.strokeStyle = '#d9a427';
      x.lineWidth = 6;
      x.strokeRect(46, 46, W - 92, H - 92);
      x.lineWidth = 2;
      x.strokeRect(64, 64, W - 128, H - 128);
      x.textAlign = 'center';
      x.fillStyle = '#e8d8a8';
      x.font = '600 34px Arial';
      x.fillText('W A R B U L A', W / 2, 150);
      x.font = '24px Arial';
      x.fillStyle = '#b9c7a8';
      x.fillText('LENCANA PENJELAJAH · KEBUDAYAAN NGAWI', W / 2, 194);
      x.fillStyle = '#fff';
      x.font = 'bold 120px Georgia';
      x.fillText(n + '/' + L.length, W / 2, 350);
      x.font = '30px Arial';
      x.fillStyle = '#e8d8a8';
      x.fillText('lencana terkumpul', W / 2, 400);
      const rows = Math.ceil(L.length / 2),
        st = Math.min(110, Math.floor(790 / rows)),
        h = st - 8,
        sc = Math.min(1.2, h / 82),
        sx = Math.min(1, sc);
      L.forEach((b, k) => {
        const c = k % 2,
          r = Math.floor(k / 2),
          bx = 110 + c * 450,
          by = 424 + r * st,
          w = 410;
        x.globalAlpha = b.ok ? 1 : 0.4;
        x.fillStyle = b.ok ? '#fbf2cf' : '#ffffff22';
        x.beginPath();
        x.roundRect(bx, by, w, h, 18);
        x.fill();
        x.strokeStyle = b.ok ? '#d9a427' : '#ffffff55';
        x.lineWidth = 3;
        x.stroke();
        x.textAlign = 'left';
        x.font = Math.round(42 * sc) + 'px Arial';
        x.fillStyle = '#000';
        x.fillText(b.ok ? b.i : '🔒', bx + 18, by + h * 0.68);
        x.fillStyle = b.ok ? '#243f34' : '#e8d8a8';
        x.font = 'bold ' + Math.round(27 * sc) + 'px Georgia';
        x.fillText(b.ok || !b.s ? b.n : '???', bx + 100 * sx, by + h * 0.41);
        x.font = Math.round(20 * sc) + 'px Arial';
        x.fillStyle = b.ok ? '#7a5a00' : '#b9c7a8';
        x.fillText(b.ok ? 'Terkumpul ✓' : 'Terkunci', bx + 100 * sx, by + h * 0.78);
        x.globalAlpha = 1;
      });
      x.textAlign = 'center';
      x.fillStyle = '#b9c7a8';
      x.font = '24px Arial';
      x.fillText('Mengenal, menghargai, melestarikan.', W / 2, H - 100);
      return { cv, n, t: L.length };
    }
    sb &&
      sb.addEventListener('click', () => {
        const d = drawBadges();
        app.shareText = `Aku mengumpulkan ${d.n} dari ${d.t} lencana di WARBULA. Ayo jelajahi kebudayaan Ngawi!`;
        document.getElementById('shareTitle').textContent = 'Bagikan koleksi lencana';
        document.querySelector('#shareDialog .eyebrow').textContent = 'KOLEKSI LENCANA';
        document.getElementById('shareImg').src = d.cv.toDataURL('image/png');
        document.getElementById('shareNote').textContent = '';
        app.shareBlob = null;
        d.cv.toBlob(b => {
          app.shareBlob = b;
        });
        D.close();
        app.shareDlg.showModal();
      });
  })();
});
