'use strict';
/* Galeri Jelajah + lightbox (putar otomatis, zoom, geser) — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  function openGallery() {
    const g = $('#galleryGrid');
    if (!g.childElementCount)
      g.innerHTML = app.galleryItems
        .map(
          ({ p, i }) =>
            `<li><button type="button" data-gallery-page="${i}"><img src="${app.escape(p.image)}" alt="${app.escape(p.imageAlt || p.imageCaption || p.label || '')}" loading="lazy"><span class="g-cap">${app.escape(p.imageCaption || p.caption || p.label || '')}</span><span class="g-meta">hlm ${i}${p.imageCredit ? ' · foto: ' + app.escape(p.imageCredit) : ''}</span></button></li>`
        )
        .join('');
    app.galleryDialog.showModal();
  }

  $('#galleryButton').onclick = openGallery;

  $('#closeGallery').onclick = () => app.galleryDialog.close();

  const lb = $('#lightbox');

  setTimeout(() => {
    const set = new Set(app.galleryItems.map(x => x.i + '|' + x.p.image));
    app.book.querySelectorAll('.book-page').forEach((pg, pi) =>
      pg.querySelectorAll('img').forEach(im => {
        if (set.has(pi + '|' + im.getAttribute('src'))) {
          im.dataset.zoomable = '1';
          im.title = 'Ketuk untuk memperbesar';
        }
      })
    );
  }, 0);

  let lbI = 0;

  function showLb(n) {
    lbI = (n + app.galleryItems.length) % app.galleryItems.length;
    const { p, i } = app.galleryItems[lbI],
      im = $('#lbImg');
    lb.classList.remove('zoom');
    $('#lbZoom').textContent = 'Perbesar';
    im.src = p.image;
    im.alt = p.imageAlt || p.imageCaption || p.label || '';
    $('#lbCap').textContent = p.imageCaption || p.caption || p.label || '';
    $('#lbMeta').textContent =
      `hlm ${i} · ${lbI + 1} dari ${app.galleryItems.length}${p.imageCredit ? ' · foto: ' + p.imageCredit : ''}`;
    $('#lbStage').scrollTo(0, 0);
  }

  let lbT = null;

  function lbStop() {
    clearInterval(lbT);
    lbT = null;
    const b = $('#lbPlay');
    b.textContent = '▶ Putar';
    b.setAttribute('aria-pressed', 'false');
  }

  function lbTick() {
    clearInterval(lbT);
    lbT = setInterval(() => showLb(lbI + 1), 5000);
  }

  $('#lbPlay').onclick = () => {
    if (lbT) {
      lbStop();
      return;
    }
    const b = $('#lbPlay');
    b.textContent = '❚❚ Jeda';
    b.setAttribute('aria-pressed', 'true');
    lb.classList.remove('zoom');
    $('#lbZoom').textContent = 'Perbesar';
    showLb(lbI + 1);
    lbTick();
  };

  function openLb(n) {
    showLb(n);
    if (!lb.open) lb.showModal();
  }

  function lbZoom() {
    if (lbT) lbStop();
    const z = lb.classList.toggle('zoom');
    $('#lbZoom').textContent = z ? 'Perkecil' : 'Perbesar';
  }

  $('#lbPrev').onclick = () => {
    showLb(lbI - 1);
    if (lbT) lbTick();
  };

  $('#lbNext').onclick = () => {
    showLb(lbI + 1);
    if (lbT) lbTick();
  };

  lb.addEventListener('close', lbStop);

  $('#lbClose').onclick = () => lb.close();

  $('#lbZoom').onclick = lbZoom;

  $('#lbImg').onclick = lbZoom;

  $('#lbGo').onclick = () => {
    const i = app.galleryItems[lbI].i;
    lb.close();
    app.galleryDialog.close();
    app.go(i, !app.reduced.matches);
  };

  lb.addEventListener('click', e => {
    if (e.target === lb) lb.close();
  });

  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') showLb(lbI + 1);
    if (e.key === 'ArrowLeft') showLb(lbI - 1);
  });

  let lx = null;

  $('#lbStage').addEventListener(
    'touchstart',
    e => {
      lx = lb.classList.contains('zoom') ? null : e.touches[0].clientX;
    },
    { passive: true }
  );

  $('#lbStage').addEventListener('touchend', e => {
    if (lx == null) return;
    const d = e.changedTouches[0].clientX - lx;
    if (Math.abs(d) > 60) showLb(lbI + (d < 0 ? 1 : -1));
    lx = null;
  });

  document.addEventListener('click', e => {
    const im = e.target.closest('.book-page img');
    if (!im || im.closest('.cover-art,.cover-logos,.cover-aside') || app.flip.getState() !== 'read') return;
    const pg = im.closest('.book-page'),
      pi = [...app.book.querySelectorAll('.book-page')].indexOf(pg),
      k = app.galleryItems.findIndex(x => x.i === pi && im.getAttribute('src') === x.p.image);
    if (k < 0) return;
    e.preventDefault();
    openLb(k);
  });

  app.galleryDialog.addEventListener('click', e => {
    const b = e.target.closest('[data-gallery-page]');
    if (b) {
      const k = app.galleryItems.findIndex(x => x.i === +b.dataset.galleryPage);
      openLb(k < 0 ? 0 : k);
    } else if (e.target === app.galleryDialog) app.galleryDialog.close();
  });
  // dipakai juga oleh inti.js (lewat window.__app)
  Object.assign(app, { lb });
});
