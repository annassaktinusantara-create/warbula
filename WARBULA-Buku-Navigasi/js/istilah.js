'use strict';
/* Istilah hari ini + Kartu Hafalan — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  // Istilah Hari Ini + rangkaian hari berkunjung (lokal, tanpa login)
  (function () {
    const ymd = d =>
        d.getFullYear() +
        '-' +
        String(d.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(d.getDate()).padStart(2, '0'),
      now = new Date(),
      today = ymd(now),
      yest = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
    let st = { d: '', n: 0 },
      seen = '';
    try {
      st = JSON.parse(localStorage.getItem('warbula-streak')) || st;
      seen = localStorage.getItem('warbula-hari') || '';
    } catch {}
    if (seen === today || !app.termPool.length) return;
    const n = st.d === today ? st.n : st.d === yest ? st.n + 1 : 1;
    try {
      localStorage.setItem('warbula-streak', JSON.stringify({ d: today, n }));
      localStorage.setItem('warbula-hari', today);
    } catch {}
    const day = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 864e5),
      t = app.termPool[day % app.termPool.length],
      el = document.createElement('aside');
    el.className = 'day-toast';
    el.setAttribute('role', 'status');
    el.innerHTML = `<p class="dt-top"><span>Istilah hari ini</span><b>${n >= 2 ? '🔥 ' + n + ' hari berturut-turut' : st.d ? 'Selamat datang kembali' : 'Selamat datang'}</b></p><strong>${app.escape(t.p.term)}</strong><p class="dt-def">${app.escape(t.p.def)}</p><div class="dt-act"><button type="button" data-dt="go">Buka Glosarium →</button><button type="button" data-dt="x">Tutup</button></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-dt]');
      if (!b) return;
      el.remove();
      if (b.dataset.dt === 'go') app.go(t.i, !app.reduced.matches);
    });
    setTimeout(() => {
      if (!document.querySelector('dialog[open]')) {
        document.body.append(el);
        setTimeout(() => el.remove(), 16000);
      }
    }, 1400);
  })();

  // Kartu Hafalan: istilah Glosarium, progres tersimpan lokal
  (function () {
    const D = $('#cardDialog'),
      KEY = 'warbula-kartu';
    let known = new Set(),
      cur = null,
      flipped = false;
    try {
      known = new Set(JSON.parse(localStorage.getItem(KEY)) || []);
    } catch {}
    const all = app.termPool.map(x => x.p.term),
      save = () => {
        try {
          localStorage.setItem(KEY, JSON.stringify([...known]));
        } catch {}
      };
    const left = () => app.termPool.filter(x => !known.has(x.p.term));
    function paint() {
      const n = all.filter(t => known.has(t)).length;
      $('#kcCount').textContent = `Hafal ${n} dari ${all.length} istilah`;
      $('#kcBar').style.width = (all.length ? (n / all.length) * 100 : 0) + '%';
    }
    function show() {
      paint();
      const rest = left();
      const isEnd = !rest.length;
      $('#kcNo').hidden = $('#kcYes').hidden = $('#kcGo').hidden = true;
      $('#kcReset').hidden = !isEnd;
      if (isEnd) {
        cur = null;
        $('#kcSide').textContent = 'Selesai';
        $('#kcFace').textContent = 'Semua istilah sudah kamu hafal! 🎉';
        $('#kcCard').disabled = true;
        return;
      }
      $('#kcCard').disabled = false;
      const pool = rest.length > 1 ? rest.filter(x => x !== cur) : rest;
      cur = pool[Math.floor(Math.random() * pool.length)];
      flipped = false;
      $('#kcSide').textContent = 'Istilah · ketuk untuk melihat arti';
      $('#kcFace').textContent = cur.p.term;
      $('#kcCard').classList.remove('back');
    }
    function flip() {
      if (!cur || flipped) return;
      flipped = true;
      $('#kcSide').textContent = 'Arti · ' + cur.p.term;
      $('#kcFace').textContent = cur.p.def;
      $('#kcCard').classList.add('back');
      $('#kcNo').hidden = $('#kcYes').hidden = $('#kcGo').hidden = false;
    }
    $('#cardStart').onclick = () => {
      app.spD.close();
      show();
      D.showModal();
    };
    $('#kcClose').onclick = () => D.close();
    D.addEventListener('click', e => {
      if (e.target === D) D.close();
    });
    $('#kcCard').onclick = flip;
    $('#kcNo').onclick = show;
    $('#kcYes').onclick = () => {
      if (cur) {
        known.add(cur.p.term);
        save();
      }
      show();
    };
    $('#kcGo').onclick = () => {
      const i = cur && cur.i;
      D.close();
      if (i != null) app.go(i, !app.reduced.matches);
    };
    $('#kcReset').onclick = () => {
      known.clear();
      save();
      show();
    };
  })();
});
