'use strict';
/* Koleksi lencana + bagikan satu lencana — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  (function () {
    const D = $('#badgeDialog');
    let flt = 'all';
    function open() {
      const L = app.badgeList(),
        n = L.filter(b => b.ok).length;
      $('#bgCount').textContent =
        n === L.length
          ? `Semua ${L.length} lencana terkumpul! 🎉`
          : `${n} dari ${L.length} lencana terkumpul`;
      let sok = true;
      try {
        localStorage.setItem('warbula-uji', '1');
        localStorage.removeItem('warbula-uji');
      } catch {
        sok = false;
      }
      const nx = app.nextBadge();
      const bn = $('#bgNext');
      bn.classList.toggle('warn', !sok);
      bn.textContent = !sok
        ? '⚠ Penyimpanan browser mati (mungkin mode privat): lencana dan kemajuanmu tidak akan tersimpan.'
        : nx
          ? `Berikutnya: ${nx.i} ${nx.n} — ${nx.r} ${nx.u}`
          : '';
      bn.hidden = sok && !nx;
      document
        .querySelectorAll('#bgFilter button')
        .forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === flt)));
      const vis = L.map((b, k) => ({ b, k })).filter(o => flt === 'all' || (flt === 'on') === o.b.ok);
      $('#bgGrid').innerHTML = !vis.length
        ? `<li class="bg-empty">${flt === 'on' ? 'Belum ada lencana. Mulai jelajah dulu!' : 'Semua lencana sudah terkumpul. Hebat!'}</li>`
        : vis
            .map(
              ({ b, k }) =>
                `<li class="${b.ok ? 'on' : 'off'}"${b.ok ? ` data-bi="${k}" tabindex="0" role="button" aria-label="Bagikan lencana ${app.escape(b.n)}"` : ''}><span class="bg-i" aria-hidden="true">${b.ok ? b.i : '🔒'}</span><strong>${b.ok || !b.s ? app.escape(b.n) : '???'}</strong><small>${b.ok ? 'Terkumpul ✓ · ketuk untuk bagikan' : app.escape(b.d)}</small></li>`
            )
            .join('');
      if (!D.open) D.showModal();
    }
    window.__openBadges = open;
    $('#bgFilter').addEventListener('click', e => {
      const x = e.target.closest('button[data-f]');
      if (x) {
        flt = x.dataset.f;
        open();
      }
    });
    $('#bgClose').onclick = () => D.close();
    D.addEventListener('click', e => {
      if (e.target === D) D.close();
    });
    app.book.addEventListener('click', e => {
      if (e.target.closest('[data-badges]')) open();
    });
  })();

  /* Sesi 37: bagikan satu lencana */
  (function () {
    const D = document.getElementById('badgeDialog'),
      G = document.getElementById('bgGrid');
    function drawOne(b, n, t) {
      const W = 1080,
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
      x.fillStyle = '#fbf2cf';
      x.beginPath();
      x.arc(W / 2, 560, 250, 0, 7);
      x.fill();
      x.strokeStyle = '#d9a427';
      x.lineWidth = 10;
      x.stroke();
      x.fillStyle = '#000';
      x.font = '260px Arial';
      x.fillText(b.i, W / 2, 650);
      x.fillStyle = '#fff8e6';
      x.font = 'bold 84px Georgia';
      app.wrapText(x, b.n, 860, 2).forEach((l, i) => x.fillText(l, W / 2, 930 + i * 96));
      x.fillStyle = '#cfd9bd';
      x.font = '34px Arial';
      app.wrapText(x, b.d, 860, 2).forEach((l, i) => x.fillText(l, W / 2, 1060 + i * 48));
      x.fillStyle = '#d9a427';
      x.font = '600 30px Arial';
      x.fillText('Lencana ' + n + ' dari ' + t + ' terkumpul', W / 2, 1190);
      x.fillStyle = '#8fa58a';
      x.font = 'italic 28px Georgia';
      x.fillText('Mengenal, menghargai, melestarikan.', W / 2, 1250);
      return cv;
    }
    function one(li) {
      oneIdx(+li.dataset.bi);
    }
    function oneIdx(k) {
      const L = app.badgeList(),
        b = L[k];
      if (!b || !b.ok) return;
      const n = L.filter(q => q.ok).length,
        cv = drawOne(b, n, L.length);
      app.shareText = `Aku mendapat lencana ${b.n} di WARBULA · Kebudayaan Ngawi! ${n} dari ${L.length} lencana terkumpul.`;
      document.getElementById('shareTitle').textContent = 'Bagikan lencana';
      document.querySelector('#shareDialog .eyebrow').textContent = 'LENCANA';
      document.getElementById('shareImg').src = cv.toDataURL('image/png');
      document.getElementById('shareNote').textContent = '';
      app.shareBlob = null;
      cv.toBlob(q => {
        app.shareBlob = q;
      });
      D.close();
      app.shareDlg.showModal();
    }
    window.__shareBadgeByName = nm => {
      const k = app.badgeList().findIndex(b => b.n === nm);
      if (k >= 0) oneIdx(k);
    };
    G.addEventListener('click', e => {
      const li = e.target.closest('li[data-bi]');
      if (li) one(li);
    });
    G.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const li = e.target.closest('li[data-bi]');
      if (li) {
        e.preventDefault();
        one(li);
      }
    });
  })();
});
