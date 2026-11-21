'use strict';
/* Peta Jelajah: kecamatan, tur terpandu, rute, zoom peta — dipindah dari init() (inti.js). Variabel bersama lewat objek app (lihat inti.js). */
saatSiap(app => {
  // Titik kecamatan pada peta (koordinat dalam % dari gambar 1181 x 760). Bab hanya ditautkan bila teks buku menyebut kecamatannya.
  const mapSpots = [
    ['Karanganyar', 23, 18],
    ['Pitu', 52, 33],
    ['Ngawi', 60, 37],
    ['Mantingan', 12.5, 39],
    ['Widodaren', 25, 44],
    ['Kedunggalar', 39.5, 48],
    ['Kasreman', 73, 40.5],
    ['Bringin', 84.5, 42],
    ['Padas', 74.5, 54],
    ['Paron', 47.5, 58],
    ['Geneng', 62, 60],
    ['Karangjati', 82.5, 60.5],
    ['Pangkur', 77, 67],
    ['Kwadungan', 71.5, 71.5],
    ['Gerih', 54.5, 73],
    ['Ngrambe', 22.5, 69],
    ['Sine', 14.7, 71],
    ['Jogorogo', 28.5, 79.5],
    ['Kendal', 36.5, 83.5]
  ];

  const mapChapters = { Kedunggalar: ['03', '05'], Ngawi: ['04'], Paron: ['07'], Kasreman: ['08'] };

  const chapterByNumber = n => app.chapters.find(c => c.number === n);

  // Tur Terpandu: urutan perhentian mengikuti urutan bab di buku (hanya bab yang lokasinya disebut teks).
  const tourStops = [
    ['03', 'Kedunggalar', -1.6],
    ['04', 'Ngawi', 0],
    ['05', 'Kedunggalar', 1.6],
    ['07', 'Paron', 0],
    ['08', 'Kasreman', 0]
  ];

  let tourIndex = -1;

  const stopPoint = st => {
    const sp = mapSpots.find(m => m[0] === st[1]);
    return [(sp[1] + st[2]) * 11.81, (sp[2] + 4.6) * 7.6];
  };

  function drawRoute(i) {
    const svg = $('#mapRoute'),
      pts = tourStops
        .map(stopPoint)
        .map(p => p.join(','))
        .join(' '),
      done = tourStops
        .slice(0, i + 1)
        .map(stopPoint)
        .map(p => p.join(','))
        .join(' ');
    svg.innerHTML = `<polyline class="route-all" points="${pts}"/><polyline class="route-done" points="${done}"/>`;
    svg.classList.toggle('on', i >= 0);
  }

  function showStop(i) {
    tourIndex = i;
    if (i === tourStops.length - 1)
      try {
        localStorage.setItem('warbula-tur', '1');
      } catch {}
    const st = tourStops[i],
      c = chapterByNumber(st[0]),
      info = $('#mapInfo');
    document
      .querySelectorAll('.map-spot')
      .forEach(b => b.classList.toggle('active', b.dataset.district === st[1]));
    drawRoute(i);
    info.innerHTML = `<b>Perhentian ${i + 1} dari ${tourStops.length}</b><span>${st[0]} · ${app.escape(c.menuTitle || c.title)} · Kecamatan ${st[1]}${app.stamps.has(st[0]) ? ' · ✓ sudah dibaca' : ''}</span><div class="map-links"><button type="button" data-page="${c.page}">Buka bab →</button>${i > 0 ? '<button type="button" class="ghost" data-tour="prev">← Sebelumnya</button>' : ''}${i < tourStops.length - 1 ? '<button type="button" class="ghost" data-tour="next">Berikutnya →</button>' : '<button type="button" class="ghost" data-tour="end">Selesai tur</button>'}</div>`;
    document
      .querySelector(`.map-spot[data-district="${st[1]}"]`)
      ?.scrollIntoView({
        block: 'center',
        inline: 'center',
        behavior: app.reduced.matches ? 'auto' : 'smooth'
      });
  }

  function runTour(a) {
    if (a === 'start') showStop(0);
    else if (a === 'next') showStop(Math.min(tourStops.length - 1, tourIndex + 1));
    else if (a === 'prev') showStop(Math.max(0, tourIndex - 1));
    else if (a === 'end') {
      tourIndex = -1;
      drawRoute(-1);
      $('#mapInfo').innerHTML =
        '<b>Tur selesai.</b><span>Kamu sudah melihat semua lokasi bab di peta. Ketuk kecamatan mana pun untuk menjelajah lebih jauh.</span><div class="map-links"><button type="button" class="ghost" data-tour="start">↻ Ulangi tur</button></div>';
    }
  }

  function buildMapPins() {
    const box = $('#mapPins');
    if (box.childElementCount) return;
    if (!$('#mapRoute'))
      box.insertAdjacentHTML(
        'beforebegin',
        '<svg id="mapRoute" viewBox="0 0 1181 760" preserveAspectRatio="none" aria-hidden="true"></svg>'
      );
    box.innerHTML = mapSpots
      .map(([name, x, y]) => {
        const nums = mapChapters[name] || [];
        return `<button type="button" class="map-spot${nums.length ? ' has-chapter' : ''}" data-district="${name}" style="left:${x}%;top:${y}%" aria-label="Kecamatan ${name}${nums.length ? ', ada ' + nums.length + ' bab' : ''}">${nums.length ? `<i>${nums.join('·')}</i>` : ''}</button>`;
      })
      .join('');
    showDistrict(null);
  }

  function showDistrict(name) {
    const info = $('#mapInfo');
    if (tourIndex >= 0) {
      tourIndex = -1;
      drawRoute(-1);
    }
    document
      .querySelectorAll('.map-spot')
      .forEach(b => b.classList.toggle('active', b.dataset.district === name));
    if (!name) {
      info.innerHTML =
        '<b>Ketuk kecamatan</b> <span>untuk melihat bab yang terkait. Penanda hijau bernomor menunjukkan lokasi bab.</span> <button type="button" class="tour-start" data-tour="start">▶ Mulai tur 5 perhentian</button>';
      return;
    }
    const nums = mapChapters[name] || [];
    info.innerHTML =
      `<b>Kecamatan ${name}</b>` +
      (nums.length
        ? `<span>Ada di buku:</span><div class="map-links">${nums
            .map(n => {
              const c = chapterByNumber(n);
              return `<button type="button" data-page="${c.page}">${n} · ${app.escape(c.menuTitle || c.title)} →</button>`;
            })
            .join('')}</div>`
        : '<span>Belum ada bab yang membahas kecamatan ini.</span>');
  }

  const mapDialog = $('#mapDialog'),
    mapStage = $('#mapStage'),
    mapImage = $('#mapImage');

  let mapZoom = 1;

  function setMapZoom(value) {
    mapZoom = Math.max(1, Math.min(4, value));
    $('#mapFrame').style.width = mapZoom * 100 + '%';
    $('#mapZoomLabel').textContent = Math.round(mapZoom * 100) + '%';
    $('#mapZoomOut').disabled = mapZoom === 1;
    $('#mapZoomIn').disabled = mapZoom === 4;
  }

  document.addEventListener('click', e => {
    const tour = e.target.closest('[data-tour]');
    if (tour) runTour(tour.dataset.tour);
    const spot = e.target.closest('.map-spot');
    if (spot) showDistrict(spot.dataset.district);
    if (e.target.closest('[data-open-map]')) {
      const map = app.pages.find(p => p.kind === 'map');
      mapImage.src = map.image;
      mapImage.alt = map.imageAlt;
      setMapZoom(1);
      buildMapPins();
      showDistrict(null);
      drawRoute(-1);
      mapDialog.showModal();
      mapStage.scrollTop = mapStage.scrollLeft = 0;
    }
  });

  $('#closeMap').onclick = () => mapDialog.close();

  $('#mapZoomIn').onclick = () => setMapZoom(mapZoom + 0.5);

  $('#mapZoomOut').onclick = () => setMapZoom(mapZoom - 0.5);

  $('#mapZoomReset').onclick = () => {
    setMapZoom(1);
    mapStage.scrollTop = mapStage.scrollLeft = 0;
  };
  // dipakai juga oleh inti.js (lewat window.__app)
  Object.assign(app, { runTour, mapDialog });
});
