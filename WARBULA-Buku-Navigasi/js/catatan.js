'use strict';
/* Sesi 86: Buku Catatan — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  /* Sesi 86: Buku Catatan (simpan kutipan pilihan, lokal) */
  (function () {
    const K = 'warbula-catatan';
    let L = [];
    const ld = () => {
        try {
          L = JSON.parse(localStorage.getItem(K) || '[]');
          if (!Array.isArray(L)) L = [];
        } catch (e) {
          L = [];
        }
      },
      st = () => {
        try {
          localStorage.setItem(K, JSON.stringify(L));
        } catch (e) {}
      };
    ld();
    const dlg = document.createElement('dialog');
    dlg.id = 'noteDialog';
    dlg.setAttribute('aria-labelledby', 'ntTitle');
    dlg.innerHTML =
      '<div class="search-head"><div><p class="eyebrow">Kutipan pilihanmu</p><h2 id="ntTitle">Buku Catatan</h2></div><button type="button" id="ntClose" aria-label="Tutup">×</button></div><p id="ntHint"></p><ol id="ntList"></ol><div class="nt-foot"><button type="button" id="ntCopy">Salin semua</button></div>';
    document.body.append(dlg);
    const list = dlg.querySelector('#ntList'),
      hint = dlg.querySelector('#ntHint'),
      copy = dlg.querySelector('#ntCopy');
    const sb = document.createElement('button');
    sb.type = 'button';
    sb.id = 'quoteSave';
    sb.hidden = true;
    sb.textContent = '✎ Simpan';
    document.body.append(sb);
    const tt = document.createElement('div');
    tt.id = 'noteToast';
    tt.hidden = true;
    tt.setAttribute('role', 'status');
    tt.innerHTML = '<span></span><button type="button">Lihat</button>';
    document.body.append(tt);
    let tm = 0;
    function toast(m) {
      tt.firstChild.textContent = m;
      tt.hidden = false;
      clearTimeout(tm);
      tm = setTimeout(() => {
        tt.hidden = true;
      }, 4200);
    }
    function paint() {
      list.textContent = '';
      hint.textContent = L.length
        ? L.length + ' kutipan tersimpan di perangkat ini saja.'
        : 'Belum ada catatan. Pilih (sorot) teks di halaman buku, lalu ketuk “✎ Simpan”.';
      copy.hidden = !L.length;
      L.slice()
        .reverse()
        .forEach(it => {
          const li = document.createElement('li'),
            q = document.createElement('blockquote'),
            m = document.createElement('p'),
            a = document.createElement('div'),
            go1 = document.createElement('button'),
            del = document.createElement('button');
          q.textContent = '“' + it.t + '”';
          m.className = 'nt-meta';
          m.textContent = 'hlm ' + it.n + ' · ' + it.ti;
          go1.type = del.type = 'button';
          go1.textContent = 'Buka halaman →';
          del.textContent = 'Hapus';
          del.className = 'nt-del';
          go1.onclick = () => {
            dlg.close();
            const o = document.getElementById('overviewDialog');
            if (o && o.open) o.close();
            const c = document.getElementById('contents');
            if (c && !c.hidden) {
              c.hidden = true;
              const s = document.getElementById('shade');
              if (s) s.hidden = true;
            }
            app.go(it.i, false);
          };
          del.onclick = () => {
            L = L.filter(x => x !== it);
            st();
            paint();
            syncOv();
          };
          a.className = 'nt-act';
          a.append(go1, del);
          li.append(q, m, a);
          list.append(li);
        });
    }
    function open() {
      ld();
      paint();
      if (!dlg.open) dlg.showModal();
    }
    dlg.querySelector('#ntClose').onclick = () => dlg.close();
    dlg.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
    copy.onclick = () => {
      const tx = L.map(x => '“' + x.t + '” — WARBULA, ' + x.ti + ', hlm ' + x.n).join('\n\n');
      (navigator.clipboard ? navigator.clipboard.writeText(tx) : Promise.reject()).then(
        () => {
          copy.textContent = 'Tersalin ✓';
        },
        () => {
          copy.textContent = 'Tidak bisa menyalin';
        }
      );
      setTimeout(() => {
        copy.textContent = 'Salin semua';
      }, 2200);
    };
    tt.querySelector('button').onclick = () => {
      tt.hidden = true;
      open();
    };
    function place() {
      sb.hidden = app.qBtn.hidden;
      if (app.qBtn.hidden) return;
      const w = sb.offsetWidth || 96,
        r = app.qBtn.offsetLeft + app.qBtn.offsetWidth + 6;
      sb.style.top = app.qBtn.style.top;
      sb.style.left = (r + w < innerWidth - 6 ? r : Math.max(6, app.qBtn.offsetLeft - w - 6)) + 'px';
    }
    new MutationObserver(place).observe(app.qBtn, { attributes: true, attributeFilter: ['hidden', 'style'] });
    sb.addEventListener('pointerdown', e => e.preventDefault());
    sb.addEventListener('click', () => {
      if (!app.quoteText) return;
      ld();
      const d = app.pageInfo(app.quotePage),
        i = [...app.book.querySelectorAll('.book-page')].indexOf(app.quotePage);
      const dup = L.some(x => x.t === app.quoteText);
      if (!dup) {
        L.push({ t: app.quoteText, n: d.num, i: i < 0 ? d.idx : i, ti: d.title, w: Date.now() });
        if (L.length > 100) L = L.slice(-100);
        st();
      }
      app.qBtn.hidden = true;
      sb.hidden = true;
      getSelection()?.removeAllRanges();
      toast(dup ? 'Kutipan ini sudah ada di Buku Catatan' : 'Tersimpan di Buku Catatan (' + L.length + ')');
      syncOv();
    });
    function syncOv() {
      const b = document.getElementById('ovNotes');
      if (b) b.textContent = '📓 Buku Catatan' + (L.length ? ' (' + L.length + ')' : '');
    }
    const oa = document.querySelector('#overviewDialog .ov-actions');
    if (oa) {
      const b = document.createElement('button');
      b.type = 'button';
      b.id = 'ovNotes';
      b.onclick = open;
      oa.append(b);
      syncOv();
    }
    document.addEventListener('keydown', e => {
      if (
        (e.key === 'c' || e.key === 'C') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        open();
      }
    });
    window.__notes = { open, get: () => L.slice() };
  })();
});
