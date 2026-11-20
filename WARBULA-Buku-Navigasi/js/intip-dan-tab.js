'use strict';
/* Sesi 54 Intip Halaman + Sesi 64 Tab Pembatas Bab — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  /* Sesi 54: Intip Halaman — pratinjau mengambang saat menggeser slider */
  (function () {
    const S = document.getElementById('pageSlider');
    if (!S) return;
    const P = document.createElement('div');
    P.id = 'sliderPeek';
    P.hidden = true;
    P.setAttribute('aria-hidden', 'true');
    P.innerHTML =
      '<div class="pk-box"><div class="ov-inner"></div></div><div class="pk-cap"><b></b><span></span></div>';
    document.body.append(P);
    const inner = P.querySelector('.ov-inner'),
      cap = P.querySelector('.pk-cap'),
      capB = cap.querySelector('b'),
      capS = cap.querySelector('span');
    let sheet = null,
      timer = 0,
      last = -1;
    function css() {
      const out = [];
      const walk = (rules, acc) => {
        for (const r of rules) {
          if (r.type === 1) {
            if (r.selectorText && r.selectorText.includes('#book'))
              acc.push(r.selectorText.split('#book').join('#sliderPeek') + '{' + r.style.cssText + '}');
          } else if (r.type === 4) {
            const x = [];
            walk(r.cssRules, x);
            if (x.length) acc.push('@media ' + r.conditionText + '{' + x.join('') + '}');
          }
        }
      };
      for (const s of document.styleSheets) {
        if (s.ownerNode && s.ownerNode.id === 'peekSheet') continue;
        try {
          walk(s.cssRules, out);
        } catch {}
      }
      return out.join('\n');
    }
    function show() {
      if (!sheet) {
        sheet = document.createElement('style');
        sheet.id = 'peekSheet';
        sheet.textContent = css();
        document.head.append(sheet);
      }
      const i = Math.max(0, Math.min(app.pages.length - 1, app.activeRange.start + +S.value - 1));
      if (i !== last) {
        last = i;
        inner.innerHTML = `<article class="page book-page${app.pages[i].kind === 'cover' ? ' cover' : ''}${app.pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${app
          .renderPage(app.pages[i], i)
          .replace(/\sid="[^"]*"/g, '')
          .replace(/<img /g, '<img decoding="async" ')}</div></article>`;
        capB.textContent = i === 0 ? 'Sampul' : 'Halaman ' + i;
        const h = (app.pages[i].label || '').toString();
        capS.textContent = h;
      }
      P.hidden = false;
      const r = S.getBoundingClientRect(),
        w = P.offsetWidth || (innerWidth >= 900 ? 210 : 132),
        mn = +S.min,
        mx = +S.max;
      const f = mx > mn ? (+S.value - mn) / (mx - mn) : 0;
      let x = r.left + f * r.width - w / 2;
      x = Math.max(8, Math.min(innerWidth - w - 8, x));
      P.style.left = x + 'px';
      P.style.top = Math.max(8, r.top - P.offsetHeight - 10) + 'px';
      clearTimeout(timer);
      timer = setTimeout(hide, 1400);
    }
    function hide() {
      P.hidden = true;
      last = -1;
    }
    function fill(i) {
      if (!sheet) {
        sheet = document.createElement('style');
        sheet.id = 'peekSheet';
        sheet.textContent = css();
        document.head.append(sheet);
      }
      if (i !== last) {
        last = i;
        inner.innerHTML = `<article class="page book-page${app.pages[i].kind === 'cover' ? ' cover' : ''}${app.pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${app
          .renderPage(app.pages[i], i)
          .replace(/\sid="[^"]*"/g, '')
          .replace(/<img /g, '<img decoding="async" ')}</div></article>`;
        capB.textContent = i === 0 ? 'Sampul' : 'Halaman ' + i;
        capS.textContent = (app.pages[i].label || '').toString();
      }
    }
    /* Sesi 64: Tab Pembatas Bab (indeks jempol di tepi atas buku) */
    var tabEls = null;
    window.__rb = {
      c: () => app.chapters,
      p: () => app.pages,
      t: () => tabEls,
      rd: () => (typeof app.RD !== 'undefined' ? app.RD : null),
      r: q => app.renderPage(app.pages[q], q)
    };
    (function () {
      const sc = document.querySelector('.book-scene');
      if (!sc) return;
      const gk = {};
      let gi = 0;
      const rail = document.createElement('nav');
      rail.className = 'tab-rail';
      rail.id = 'tabRail';
      rail.setAttribute('aria-label', 'Pembatas bab');
      rail.innerHTML = app.chapters
        .filter(c => c.number)
        .map(c => {
          if (!(c.group in gk)) gk[c.group] = gi++ % 4;
          const t = c.menuTitle || c.title;
          return `<button type="button" class="bab-tab" data-g="${gk[c.group]}" data-page="${c.page}" aria-label="Bab ${c.number}: ${app.escape(t)}"><b>${c.number}</b><span>${app.escape(t)}</span></button>`;
        })
        .join('');
      app.chapters
        .filter(c => !c.number && ['Glosarium', 'Daftar pustaka', 'Penutup'].includes(c.title))
        .forEach(c =>
          rail.insertAdjacentHTML(
            'beforeend',
            `<button type="button" class="bab-tab extra" data-g="4" data-page="${c.page}" aria-label="${app.escape(c.title)}"><b>${c.title === 'Glosarium' ? 'Ab' : c.title === 'Penutup' ? '✦' : 'Pu'}</b><span>${app.escape(c.title)}</span></button>`
          )
        );
      rail.addEventListener(
        'wheel',
        e => {
          if (rail.scrollWidth > rail.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            rail.scrollLeft += e.deltaY;
          }
        },
        { passive: false }
      );
      rail.addEventListener('keydown', e => {
        const t = [...rail.querySelectorAll('.bab-tab')],
          i = t.indexOf(document.activeElement);
        if (i < 0) return;
        let n = -1;
        if (e.key === 'ArrowRight') n = Math.min(t.length - 1, i + 1);
        else if (e.key === 'ArrowLeft') n = Math.max(0, i - 1);
        else if (e.key === 'Home') n = 0;
        else if (e.key === 'End') n = t.length - 1;
        if (n >= 0) {
          e.preventDefault();
          t[n].focus();
        }
      });
      document.addEventListener('keydown', e => {
        if (
          (e.key !== '[' && e.key !== ']') ||
          e.ctrlKey ||
          e.metaKey ||
          e.altKey ||
          /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
          document.querySelector('dialog[open]')
        )
          return;
        const t = [...rail.querySelectorAll('.bab-tab')],
          i = t.findIndex(x => x.classList.contains('on'));
        const n = e.key === ']' ? Math.min(t.length - 1, i + 1) : Math.max(0, i < 0 ? 0 : i - 1);
        if (n === i) return;
        e.preventDefault();
        t[n].click();
      });
      sc.parentNode.insertBefore(rail, sc);
      tabEls = [...rail.querySelectorAll('.bab-tab')];
    })();
    window.__updateTabs = function (visible, stamps) {
      if (!tabEls) return;
      window.__lastV0 = visible;
      const cn = tabEls.map(el => app.chapters.find(c => c.page === +el.dataset.page));
      let act = -1;
      tabEls.forEach((el, k) => {
        const s = cn[k].page - 1,
          i = app.chapters.indexOf(cn[k]),
          e = app.chapters[i + 1]?.page - 1 || app.pages.length;
        const on = visible.some(n => n >= s && n < e);
        el.classList.toggle('on', on);
        el.classList.toggle('done', !!stamps && stamps.has(cn[k].number));
        {
          const ci = app.chapters.indexOf(cn[k]),
            s0 = Math.max(1, cn[k].page - 1),
            e0 = app.chapters[ci + 1]?.page - 1 || app.pages.length;
          let tot = Math.max(1, e0 - s0),
            rd = 0;
          for (let q = s0; q < e0; q++) if (app.RD && app.RD.set.has(q)) rd++;
          el.style.setProperty('--rd', Math.round((rd / tot) * 100) + '%');
        }
        if (on) {
          act = k;
          el.setAttribute('aria-current', 'true');
        } else el.removeAttribute('aria-current');
      });
      tabEls.forEach(el => el.classList.remove('nudge'));
      if (act >= 0 && act < tabEls.length - 1) {
        const ci = app.chapters.indexOf(cn[act]),
          e0 = app.chapters[ci + 1]?.page - 1 || app.pages.length;
        if (visible.some(n => n >= e0 - 1)) {
          tabEls[act + 1].classList.add('nudge');
          tabEls[act + 1].title = 'Bab berikutnya';
        }
      }
      clearTimeout(window.__tabT);
      window.__tabT = setTimeout(() => {
        if (window.__lastV) window.__updateTabs(window.__lastV, stamps);
      }, 1400);
      window.__lastV = visible;
      const r = document.getElementById('tabRail');
      if (r) {
        const bw = document.querySelector('.book')?.getBoundingClientRect().width || 0;
        r.style.maxWidth = innerWidth < 900 && bw > 120 ? Math.round(bw + 4) + 'px' : '';
        r.classList.toggle('has-on', act >= 0);
        if (act >= 0 && r.scrollWidth > r.clientWidth) {
          const t = tabEls[act];
          r.scrollTo({
            left: t.offsetLeft - (r.clientWidth - t.offsetWidth) / 2,
            behavior: app.reduced.matches ? 'auto' : 'smooth'
          });
        }
      }
    };
    const SEL =
        '.chapter-link[data-page],.chapter-tile[data-page],.bab-tab[data-page],button[data-search-page]',
      CL = document;
    if (CL) {
      const at = el => {
        const b = el.closest && el.closest(SEL);
        if (!b) return;
        const i = Math.max(
          0,
          Math.min(
            app.pages.length - 1,
            b.dataset.searchPage !== undefined ? +b.dataset.searchPage : +b.dataset.page - 1
          )
        );
        const dl = b.closest('dialog') || document.body;
        if (P.parentNode !== dl) dl.append(P);
        fill(i);
        clearTimeout(timer);
        P.hidden = false;
        const r = b.getBoundingClientRect(),
          w = P.offsetWidth,
          h = P.offsetHeight;
        if (b.matches('[data-search-page]') && dl.tagName === 'DIALOG') {
          const d = dl.getBoundingClientRect();
          let sx = d.right + 14;
          if (sx + w > innerWidth - 8) sx = d.left - w - 14;
          if (sx >= 8) {
            P.style.left = sx + 'px';
            P.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2)) + 'px';
            return;
          }
        }
        if (b.matches('.chapter-tile,.bab-tab,[data-search-page]')) {
          let tx = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)),
            ty = r.top - h - 8;
          if (ty < 8) ty = Math.min(innerHeight - h - 8, r.bottom + 8);
          P.style.left = tx + 'px';
          P.style.top = ty + 'px';
          return;
        }
        let x = r.left - w - 14;
        if (x < 8) x = Math.min(innerWidth - w - 8, r.right + 14);
        const y = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2));
        P.style.left = x + 'px';
        P.style.top = y + 'px';
      };
      CL.addEventListener('pointerover', e => {
        if (e.pointerType === 'mouse' && e.target.closest && e.target.closest(SEL)) at(e.target);
      });
      CL.addEventListener('pointerout', e => {
        if (
          e.pointerType === 'mouse' &&
          !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest(SEL))
        )
          hide();
      });
      CL.addEventListener('focusin', e => {
        if (e.target.matches && e.target.matches(':focus-visible') && e.target.closest(SEL)) at(e.target);
      });
      CL.addEventListener('focusout', e => {
        if (e.target.closest && e.target.closest(SEL)) hide();
      });
      CL.addEventListener('click', hide);
      let lt = 0,
        lp = false,
        sx = 0,
        sy = 0;
      const KH = 'warbula-intip-tahan',
        HM = document.querySelector('#contents p.muted'),
        HT = HM ? HM.textContent : '';
      let hd = false;
      try {
        hd = localStorage.getItem(KH) === '1';
      } catch {}
      function hint(done) {
        if (!HM) return;
        if (done) {
          hd = true;
          try {
            localStorage.setItem(KH, '1');
          } catch {}
        }
        HM.textContent =
          !hd && matchMedia('(hover:none)').matches ? HT + ' Tahan satu bab untuk mengintip halamannya.' : HT;
      }
      hint(false);
      const stop = () => {
        clearTimeout(lt);
      };
      CL.addEventListener('pointerdown', e => {
        if (e.pointerType === 'mouse' || !(e.target.closest && e.target.closest(SEL))) return;
        lp = false;
        sx = e.clientX;
        sy = e.clientY;
        stop();
        const t = e.target;
        lt = setTimeout(() => {
          lp = true;
          at(t);
          hint(true);
          if (navigator.vibrate)
            try {
              navigator.vibrate(15);
            } catch {}
        }, 420);
      });
      CL.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse' && !lp && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) stop();
      });
      ['pointerup', 'pointercancel'].forEach(n =>
        CL.addEventListener(n, e => {
          if (e.pointerType === 'mouse') return;
          stop();
          if (lp) setTimeout(hide, 250);
        })
      );
      CL.addEventListener(
        'click',
        e => {
          if (lp) {
            e.stopImmediatePropagation();
            e.preventDefault();
            lp = false;
            hide();
          }
        },
        true
      );
      CL.addEventListener('contextmenu', e => {
        if (e.target.closest && e.target.closest(SEL)) e.preventDefault();
      });
    }
    S.addEventListener('input', show);
    S.addEventListener('pointerdown', () => {
      timer = setTimeout(hide, 1400);
    });
    ['pointerup', 'pointercancel', 'change', 'blur'].forEach(ev =>
      S.addEventListener(ev, () => {
        clearTimeout(timer);
        timer = setTimeout(hide, 500);
      })
    );
  })();
});
