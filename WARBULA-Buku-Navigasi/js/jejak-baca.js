'use strict';
/* Pil Jejak Baca — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  (function () {
    const el = document.createElement('div');
    el.className = 'trail-pill';
    el.hidden = true;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Jejak baca');
    el.innerHTML =
      '<button type="button" class="tp-back"><span class="tp-ic" aria-hidden="true">↩</span><span class="tp-txt"><b></b><small></small></span><i class="tp-n" hidden></i></button><button type="button" class="tp-more" hidden aria-expanded="false" aria-label="Pilih dari jejak baca">▴</button><button type="button" class="tp-x" aria-label="Tutup jejak baca">×</button>';
    document.body.append(el);
    const ul = document.createElement('ul');
    ul.className = 'trail-list';
    ul.hidden = true;
    ul.setAttribute('aria-label', 'Halaman yang baru kamu tinggalkan');
    document.body.append(ul);
    app.TR = {
      list: [],
      t: 0,
      ul,
      more: el.querySelector('.tp-more'),
      el,
      back: el.querySelector('.tp-back'),
      lb: el.querySelector('b'),
      sub: el.querySelector('small'),
      n: el.querySelector('.tp-n')
    };
    const back = () => {
      const top = app.TR.list.pop();
      if (!top) return;
      app.TR.t = 0;
      app.go(top.i, !app.reduced.matches, true);
    };
    app.TR.back.onclick = back;
    el.querySelector('.tp-x').onclick = () => {
      app.TR.list = [];
      app.trailSync();
    };
    const shut = () => {
      ul.hidden = true;
      app.TR.more.setAttribute('aria-expanded', 'false');
      app.TR.more.textContent = '▴';
    };
    app.TR.shut = shut;
    app.TR.more.onclick = () => {
      const o = ul.hidden;
      ul.hidden = !o;
      app.TR.more.setAttribute('aria-expanded', String(o));
      app.TR.more.textContent = o ? '▾' : '▴';
    };
    ul.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const i = +b.dataset.i;
      app.TR.list = app.TR.list.filter(x => x.i !== i);
      shut();
      app.TR.t = 0;
      app.go(i, !app.reduced.matches, true);
    });
    document.addEventListener('click', e => {
      if (!ul.hidden && !e.target.closest('.trail-list,.tp-more')) shut();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !ul.hidden) {
        shut();
        app.TR.more.focus();
      }
    });
    document.addEventListener('keydown', e => {
      if (
        (e.key === 'b' || e.key === 'B') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        !document.querySelector('dialog[open]') &&
        app.TR.list.length
      ) {
        e.preventDefault();
        back();
      }
    });
    app.trailSync();
  })();
});
