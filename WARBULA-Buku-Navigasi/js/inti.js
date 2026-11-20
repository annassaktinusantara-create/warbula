'use strict';
const $ = s => document.querySelector(s);
/* Sinyal antar-file:
   - 'warbula:siap'    sekali, di akhir init() (buku, tab, rel, dsb. sudah dibuat)
   - 'warbula:halaman' setiap render() (halaman yang tampak berubah)
   File fitur memakai saatSiap(fn) alih-alih menunggu dengan setTimeout berulang. */
function saatSiap(fn) {
  if (window.__siap) fn();
  else document.addEventListener('warbula:siap', () => fn(), { once: true });
}
/* MUAT-ISI: content.js dimuat dengan nomor versi yang sama dengan file ini (?v=menu-N di index.html).
   build_single.py mengganti blok ini dengan setTimeout(init). */
const script = document.createElement('script');
script.src = './content.js' + new URL(document.currentScript.src).search;
script.onload = init;
script.onerror = () => {
  $('#book').textContent = 'Berkas isi belum dapat dimuat. Coba muat ulang halaman.';
};
document.head.append(script);
/* /MUAT-ISI */
function icon(type) {
  const paths = {
    book: 'M8 12q16-7 32 0v39q-16-7-32 0zm32 0q16-7 32 0v39q-16-7-32 0M40 12v39M15 22h17m-17 8h17m16-8h17m-17 8h17',
    museum: 'M7 27h66L40 8 7 27Zm6 5v28m54-28v28M25 32v28m30-28v28M7 62h66M5 69h70M36 19h8',
    fort: 'M8 66V26h16v11h32V26h16v40M24 66V37m32 29V37M32 66V51a8 8 0 0 1 16 0v15M8 26V16h5v5h6v-5h5v10m32 0V16h5v5h6v-5h5v10',
    monument:
      'M14 67h52M20 67V51h40v16M27 51V37h26v14M40 11a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-5 15h10l4 11H31l4-11Zm0 0v11m10-11v11',
    mask: 'M17 14q23-10 46 0v25q-1 24-23 31Q18 63 17 39V14Zm8 14q5-7 10 0m10 0q5-7 10 0M30 47q10 13 20 0M40 31v10h5',
    water: 'M40 8q-19 23-19 34a19 19 0 0 0 38 0Q59 31 40 8Zm-9 34q-1 9 8 11M9 69q8-7 16 0t16 0 16 0 16 0',
    dance:
      'M42 10a6 6 0 1 0 0 12 6 6 0 0 0 0-12Zm-3 15-5 18 20 18-7 9M34 43 19 62l-9-2M37 29 20 36l-8-9m28 0 16 10 13-13M32 43l19 4',
    leaf: 'M14 59Q7 13 65 11q9 55-45 49M15 69 55 23M29 49l-3-17m14 7 16-1',
    map: 'M8 19l21-9 22 9 21-9v51l-21 9-22-9-21 9V19Zm21-9v51m22-42v51M15 36l8 6m14-8 8-7m13 20 7-8'
  };
  return `<svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[type] || paths.book}"/></svg>`;
}
function init() {
  const data = window.WARBULA_CONTENT,
    pages = data.pages,
    chapters = data.chapters;
  let current = 0,
    saved = null;
  const mobile = () => matchMedia('(max-width:600px)').matches;
  const escape = s =>
    String(s || '').replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const title = s => escape(s).replace(/\n/g, '<br>');
  try {
    saved = JSON.parse(localStorage.getItem('warbula-bookmark'));
    if (!Number.isInteger(saved) || saved < 0 || saved >= pages.length) saved = null;
  } catch {}
  try {
    const last = Number(localStorage.getItem('warbula-last-page'));
    if (Number.isInteger(last) && last >= 0 && last < pages.length) current = last;
  } catch {}
  const navigationChapters = chapters.filter(c => c.page >= 4);
  function chapterRange(index) {
    if (index <= 2) return { start: 0, end: 2, title: 'Bagian awal', number: '' };
    let selected = 0;
    for (let k = 0; k < navigationChapters.length; k++) {
      if (navigationChapters[k].page - 1 <= index) selected = k;
    }
    const chapter = navigationChapters[selected];
    return {
      start: chapter.page - 1,
      end: navigationChapters[selected + 1] ? navigationChapters[selected + 1].page - 2 : pages.length - 1,
      title: chapter.menuTitle || chapter.title,
      number: chapter.number || ''
    };
  }
  const coverScene = document.querySelector('.book-scene');
  let activeRange = chapterRange(current);
  // Dengarkan: Web Speech API (suara bawaan perangkat), membacakan halaman yang terlihat lalu berpindah halaman sampai akhir bab.
  const speech =
    'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window ? window.speechSynthesis : null;
  let listening = false,
    spokenFirst = -1,
    speechRun = 0;

  let stamps = new Set();
  try {
    const raw = JSON.parse(localStorage.getItem('warbula-stamps') || '[]');
    if (Array.isArray(raw)) raw.forEach(n => stamps.add(String(n)));
  } catch {}
  const stampTotal = chapters.filter(c => c.number).length;
  const hasNextRange = () => activeRange.start >= 3 && activeRange.end < pages.length - 1;
  function footer(i) {
    return `<div class="folio"><nav class="page-nav" aria-label="Navigasi halaman"><button type="button" data-book-action="prev" aria-label="Kembali ke halaman sebelumnya"><span class="nav-symbol" aria-hidden="true">←</span><span>Kembali</span></button><span class="nav-divider"></span><button type="button" data-book-action="menu" aria-label="Kembali ke menu utama"><svg class="nav-home-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.7 12 3l9 7.7v9.1a1 1 0 0 1-1 1h-5.3v-6.1H9.3v6.1H4a1 1 0 0 1-1-1z"/></svg><span class="nav-text"><span>Menu</span><span class="nav-hint" aria-hidden="true">bab berikutnya</span></span></button><span class="nav-divider"></span><button type="button" data-book-action="next" aria-label="Lanjut ke halaman berikutnya"><span>Lanjut</span><span class="nav-symbol" aria-hidden="true">→</span></button></nav><span class="page-number">${i}</span></div>`;
  }
  function reserved(p) {
    return `<div class="reserved">${icon(p.icon)}<strong>${p.video ? 'Ruang video & cerita' : 'Ruang cerita'}</strong><p>${escape(p.text)}</p><span class="status-chip">Dalam penyusunan</span></div>`;
  }
  function renderPage(p, i) {
    if (!p) return '';
    let h = `<span class="page-kicker">${escape(p.label || 'Jelajah warisan budaya lokal')}</span>`;
    if (p.kind === 'cover')
      return `<img class="cover-art" src="./assets/cover.png?v=muslim-1" alt="Ilustrasi konseptual anak menjelajahi lanskap Ngawi"><div class="cover-title"><div class="cover-logos"><span class="ngawi-logo"><img src="./assets/logo-ngawi.png" alt="Lambang Kabupaten Ngawi"></span><img class="stkip-logo" src="./assets/logo-stkip.png?v=transparan-1" alt="Logo STKIP Modern Ngawi"></div><span class="tiny">BUKU SAKU DIGITAL · WARBULA</span><h2>Kebudayaan<br>Ngawi</h2><p>Warisan yang dekat dengan kita.</p></div><div class="cover-author"><button type="button" class="cv-go cv-start" data-book-action="start" aria-label="Mulai jelajah: buka menu utama 12 bab" title="Mulai jelajah"><svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.5"/><g class="cv-needle"><path d="M12 4l3.2 8h-6.4z" fill="#fff8e6"/><path d="M12 20l-3.2-8h6.4z" fill="#e2bd6f"/></g><circle cx="12" cy="12" r="1.4" fill="#1d4636"/></svg></button><div class="cv-by"><small>DITULIS OLEH</small><strong>Bagas Junianto</strong></div><button type="button" class="cv-go cv-side" data-book-action="overview" aria-label="Lihat semua halaman"></button></div>`;
    if (p.kind === 'back')
      return `<div class="back-art">${icon('leaf')}<h2>${title(p.title)}</h2><p>${escape(p.text)}</p><div class="divider"></div><p class="small">${escape(p.note)}</p><button class="solid-button" data-page="1">Kembali ke sampul ↑</button></div>`;
    if (p.kind === 'intro')
      return `<div class="page-body intro-page"><span class="page-kicker">${escape(p.label)}</span><h2>${title(p.title)}</h2><div class="welcome-bubble"><span class="bubble-rays" aria-hidden="true"></span><span class="bubble-rays bubble-rays-right" aria-hidden="true"></span><span class="bubble-tail bubble-tail-left" aria-hidden="true"></span><span class="bubble-tail bubble-tail-right" aria-hidden="true"></span><p>${escape(p.text).replace(' di WARBULA!', ' di<br>WARBULA!').replace(' mengenal warisan', ' mengenal<br>warisan').replace(' budaya lokal Ngawi.', ' budaya lokal<br>Ngawi.')}</p></div><img class="intro-mascots" src="${escape(p.image)}" alt="Dua maskot penjelajah menyapa pembaca; anak perempuan memakai hijab dan baju lengan panjang"><p class="intro-note">${escape(p.note)}</p><button class="intro-start" data-page="3">Pilih bab →</button></div>${footer(i)}`;
    if (p.kind === 'menu')
      return `<div class="page-body menu-page"><span class="page-kicker">${escape(p.label)}</span><h2>${title(p.title)}</h2><p class="menu-intro">${escape(p.text)}</p><nav class="chapter-grid" aria-label="Pilih bab">${chapters
        .filter(c => c.number)
        .map(
          c =>
            `<button class="chapter-tile" data-page="${c.page}" aria-label="${escape(c.menuTitle)}, bab ${c.number}"><span class="tile-number">${c.number}</span><span class="tile-icon"><img src="./assets/menu-icons/bab-${c.number}.png" alt="" width="91" height="43"></span><span class="tile-label">${escape(c.menuTitle)}</span></button>`
        )
        .join(
          ''
        )}</nav><div class="passport" aria-live="polite"><div class="passport-bar"><i></i></div><div class="passport-row"><span class="passport-text"></span><button type="button" class="passport-next" hidden></button></div></div><div class="menu-extra">${chapters
        .filter(c => ['Glosarium', 'Daftar pustaka'].includes(c.title))
        .map(c => `<button data-page="${c.page}">${escape(c.title)}</button>`)
        .join(
          ''
        )}<button type="button" data-badges>Lencana ${badgeList().filter(b => b.ok).length}/${badgeList().length}</button></div></div>${footer(i)}`;
    if (p.kind === 'title')
      return `<div class="page-body title-body"><span class="page-kicker">Selamat datang di WARBULA</span><div class="flourish">❧</div><h2>${title(p.title)}</h2><p class="lead">${escape(p.text)}</p><div class="divider"></div><p class="small">${escape(p.note)}</p></div>${footer(i)}`;
    if (p.kind === 'contents')
      h += `<h2>${title(p.title)}</h2><div class="toc-page">${chapters
        .slice(1)
        .map(
          (c, k) =>
            `<button data-page="${c.page}"><span>${escape(c.number || '·')}</span>${escape(c.title)}<span>${c.page}</span></button>`
        )
        .join('')}</div>`;
    else if (p.kind === 'goals')
      h += `<h2>${title(p.title)}</h2><p>${escape(p.text)}</p><ol>${p.items.map(s => `<li>${escape(s)}</li>`).join('')}</ol><div class="callout"><strong>CARA MEMBACA</strong><p>${escape(p.note)}</p></div>`;
    else if (p.kind === 'chapter')
      h += `<div class="chapter-top"><div class="chapter-number">${p.number}</div><span class="chapter-icon">${icon(p.icon)}</span></div><h2>${title(p.title)}</h2><div class="chapter-ornament"><span></span><span></span><span></span></div><p class="lead">${escape(p.text)}</p>${p.status ? `<span class="status-chip">${p.status}</span>` : ''}${p.note ? `<p class="small">${escape(p.note)}</p>` : ''}`;
    else if (p.kind === 'article')
      h += `<h2>${title(p.title)}</h2>${p.image ? `<figure class="history-photo"><img src="${escape(p.image)}" alt="${escape(p.imageAlt)}" width="1280" height="960"><figcaption>${escape(p.imageCaption)}</figcaption></figure>` : ''}<p>${escape(p.text)}</p>${(p.paragraphs || []).map(s => `<p>${escape(s)}</p>`).join('')}${p.note ? `<div class="callout"><strong>${p.note.includes('?') ? 'AYO PIKIRKAN' : 'CATATAN JELAJAH'}</strong><p>${escape(p.note)}</p></div>` : ''}`;
    else if (p.kind === 'video')
      h += `<h2>${title(p.title)}</h2><p>${escape(p.text)}</p><button type="button" class="video-card" data-video="${escape(p.videoId)}"><span aria-hidden="true">▶</span><strong>Buka video pengamatan</strong><small>Memerlukan koneksi internet</small></button><div class="callout"><strong>AYO AMATI</strong><p>${escape(p.note)}</p></div>`;
    else if (p.kind === 'quiz')
      h += `<h2>${title(p.title)}</h2><div class="quiz-pair">${p.questions.map(q => `<section class="quiz-card" data-question="${escape(q.id)}"><h3>${escape(q.prompt)}</h3><div class="quiz-options" role="group" aria-label="${escape(q.prompt)}">${q.options.map((opt, n) => `<button type="button" class="quiz-option" data-choice="${n}" aria-pressed="false"><span>${String.fromCharCode(65 + n)}</span>${escape(opt)}</button>`).join('')}</div><button type="button" class="quiz-check" data-check="${escape(q.id)}">Periksa</button><p class="quiz-feedback" role="status" aria-live="polite">Pilih satu jawaban, lalu periksa.</p></section>`).join('')}</div>`;
    else if (p.kind === 'quiz-summary')
      h += `<h2>${title(p.title)}</h2><p class="quiz-summary-intro">${escape(p.text)}</p><div class="quiz-score" role="status" aria-live="polite"></div><div class="quiz-review"></div><button type="button" class="quiz-reset" data-reset-quiz>Ulangi latihan</button><p class="quiz-privacy">Hasil hanya berlaku selama buku ini terbuka. Memuat ulang halaman akan menghapus jawaban.</p>`;
    else if (p.kind === 'glossary')
      h += `<h2>${title(p.title)}</h2><dl class="glossary-list">${p.entries.map(e => `<div><dt>${escape(e.term)}</dt><dd>${escape(e.definition)}</dd></div>`).join('')}</dl>`;
    else if (p.kind === 'map')
      h += `<h2>${title(p.title)}</h2><figure class="district-map"><img src="${escape(p.image)}" alt="${escape(p.imageAlt)}" width="1181" height="760"><figcaption>${escape(p.caption)}</figcaption><button class="map-enlarge" type="button" data-open-map>⤢ Jelajahi peta</button></figure><div class="region-stats">${p.stats.map(s => `<div><strong>${escape(s[0])}</strong><span>${escape(s[1])}</span></div>`).join('')}</div><div class="region-area"><span>LUAS WILAYAH</span><strong>${escape(p.area)}</strong></div>${p.population ? `<div class="region-population"><div><span>JUMLAH PENDUDUK</span><strong>${escape(p.population)}</strong></div><small>${escape(p.populationPeriod)}</small></div>` : ''}`;
    else if (p.kind === 'districts')
      h += `<h2>${title(p.title)}</h2><ol class="district-list">${p.items.map((s, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${escape(s)}</li>`).join('')}</ol>`;
    else if (p.kind === 'route')
      h += `<h2>${title(p.title)}</h2><div class="map-path">${chapters
        .slice(3, 10)
        .map(
          (c, k) =>
            `<button class="map-stop" data-page="${c.page}"><em>${k + 1}</em><span>${escape(c.title)}<small>Buka halaman ${c.page} ↗</small></span></button>`
        )
        .join('')}</div><p class="small">${escape(p.note)}</p>`;
    else if (p.kind === 'references')
      h += `<h2>${title(p.title)}</h2><div class="bibliography">${p.entries.map(e => `<section><span class="ref-type">${escape(e.type)}</span><h3>${escape(e.title)}</h3><p>${escape(e.text)}</p>${e.url ? `<a href="${escape(e.url)}" target="_blank" rel="noopener">${escape(e.linkLabel)} ↗</a>` : ''}${e.license ? `<a href="${escape(e.license)}" target="_blank" rel="noopener">${escape(e.licenseLabel)} ↗</a>` : ''}</section>`).join('')}</div>`;
    else if (p.kind === 'closing')
      h += `<div class="chapter-icon">${icon('leaf')}</div><h2>${title(p.title)}</h2><p class="lead">${escape(p.text)}</p><p>${escape(p.note)}</p><div class="divider"></div><p class="small">Mengenal, menghargai, melestarikan.</p><button class="solid-button" data-page="1">Kembali ke sampul ↑</button>`;
    else h += `<h2>${title(p.title)}</h2>${reserved(p)}<p class="question">${escape(p.note)}</p>`;
    return `<div class="page-body${p.kind === 'quiz' ? ' quiz-page' : ''}">${h}</div>` + footer(i);
  }

  // Learning progress is kept in memory for this reading session only.
  const quizQuestions = pages.flatMap((p, index) =>
      (p.questions || []).map(q => ({ ...q, page: index + 1 }))
    ),
    quizProgress = new Map();
  function updateQuizSummary() {
    const checked = [...quizProgress.values()].filter(s => s.checked),
      correct = checked.filter(s => s.correct).length;
    document.querySelectorAll('.quiz-score').forEach(el => {
      const total = quizQuestions.length,
        done = checked.length,
        finished = done === total,
        rank = !finished
          ? {
              t: 'Gelar belum terbuka',
              m: done
                ? `${done} dari ${total} soal diperiksa. Lanjutkan untuk membuka gelarmu.`
                : 'Jawab dan periksa semua soal untuk membuka gelar penjelajah.'
            }
          : correct === total
            ? { t: 'Pelestari Warisan', m: 'Semua jawabanmu benar. Kamu siap menjaga warisan budaya Ngawi!' }
            : correct >= total * 0.75
              ? {
                  t: 'Penjelajah Mahir',
                  m: 'Hampir sempurna. Baca ulang bagian bertanda ↻ untuk melengkapinya.'
                }
              : correct >= total * 0.5
                ? {
                    t: 'Penjelajah Muda',
                    m: 'Sudah separuh jalan. Buka lagi bab yang bertanda ↻, lalu coba kembali.'
                  }
                : {
                    t: 'Mari Jelajah Lagi',
                    m: 'Tidak apa-apa. Baca ulang bab bertanda ↻, lalu ulangi latihan.'
                  };
      el.className = 'quiz-score' + (finished ? ' finished' : '');
      el.style.setProperty('--pct', (finished ? (correct / total) * 100 : (done / total) * 100) + '%');
      el.innerHTML = `<div class="score-ring"><b>${correct}</b><span>benar dari ${total}</span></div><div class="score-text"><strong>${rank.t}</strong><p>${rank.m}</p></div>`;
    });
    document.querySelectorAll('.quiz-review').forEach(el => {
      el.innerHTML = quizQuestions
        .map((q, i) => {
          const state = quizProgress.get(q.id),
            status = !state?.checked ? 'Belum diperiksa' : state.correct ? 'Benar' : 'Baca ulang';
          return `<div class="${!state?.checked ? 'is-todo' : state.correct ? 'is-ok' : 'is-retry'}"><span>${i + 1}. ${escape(q.id === 'wilayah' ? 'Wilayah Ngawi' : q.id === 'trinil' ? 'Koleksi Trinil' : q.id === 'benteng' ? 'Fungsi benteng' : q.id === 'soerjo' ? 'Monumen Soerjo' : q.id === 'radjiman' ? 'Peran Radjiman' : q.id === 'penthul' ? 'Penthul Melikan' : q.id === 'keduk' ? 'Sumber air' : 'Tari Orek-Orek')}</span><button data-page="${state?.checked && !state.correct ? q.readPage : q.page}">${state?.checked ? (state.correct ? '✓ ' : '↻ ') : '○ '}${status}</button></div>`;
        })
        .join('');
    });
  }
  document.addEventListener('click', e => {
    const option = e.target.closest('[data-choice]'),
      check = e.target.closest('[data-check]');
    if (option) {
      const card = option.closest('[data-question]'),
        id = card.dataset.question;
      quizProgress.set(id, { choice: +option.dataset.choice, checked: false });
      card
        .querySelectorAll('.is-correct,.is-wrong')
        .forEach(b => b.classList.remove('is-correct', 'is-wrong'));
      card
        .querySelectorAll('[data-choice]')
        .forEach(b => b.setAttribute('aria-pressed', String(b === option)));
      card.querySelector('.quiz-feedback').textContent = 'Jawaban dipilih. Tekan Periksa.';
      card.querySelector('.quiz-feedback').removeAttribute('data-result');
      updateQuizSummary();
    }
    if (check) {
      const id = check.dataset.check,
        q = quizQuestions.find(q => q.id === id),
        state = quizProgress.get(id),
        feedback = check.closest('[data-question]').querySelector('.quiz-feedback');
      if (!state) {
        feedback.textContent = 'Pilih jawaban terlebih dahulu.';
        return;
      }
      state.checked = true;
      state.correct = state.choice === q.answer;
      feedback.dataset.result = state.correct ? 'correct' : 'retry';
      check
        .closest('[data-question]')
        .querySelectorAll('[data-choice]')
        .forEach(b => {
          b.classList.toggle('is-correct', +b.dataset.choice === q.answer);
          b.classList.toggle('is-wrong', +b.dataset.choice === state.choice && !state.correct);
        });
      feedback.textContent = (state.correct ? 'Benar. ' : 'Coba baca ulang. ') + q.explanation;
      updateQuizSummary();
    }
    if (e.target.closest('[data-reset-quiz]')) {
      quizProgress.clear();
      document
        .querySelectorAll('.is-correct,.is-wrong')
        .forEach(b => b.classList.remove('is-correct', 'is-wrong'));
      document.querySelectorAll('[data-choice]').forEach(b => b.setAttribute('aria-pressed', 'false'));
      document.querySelectorAll('.quiz-feedback').forEach(el => {
        el.textContent = 'Pilih satu jawaban, lalu periksa.';
        el.removeAttribute('data-result');
      });
      updateQuizSummary();
    }
  });

  /* Sesi 9: hasil kuis tersimpan + rekor terbaik */
  const QK = 'warbula-quiz',
    QB = 'warbula-quiz-best';
  function quizBest() {
    try {
      const n = Number(localStorage.getItem(QB));
      return Number.isInteger(n) && n > 0 ? n : 0;
    } catch {
      return 0;
    }
  }
  function quizMark() {
    const total = quizQuestions.length,
      st = [...quizProgress.values()].filter(s => s.checked),
      ok = st.filter(s => s.correct).length;
    if (st.length === total && ok > quizBest()) {
      try {
        localStorage.setItem(QB, String(ok));
      } catch {}
    }
    const best = quizBest();
    document.querySelectorAll('.quiz-score .score-text').forEach(t => {
      t.querySelector('.quiz-share')?.remove();
      if (st.length === total)
        t.insertAdjacentHTML(
          'beforeend',
          '<button type="button" class="quiz-share" data-share-card>Bagikan kartu ↗</button>'
        );
      t.querySelector('.quiz-best')?.remove();
      if (best)
        t.insertAdjacentHTML(
          'beforeend',
          `<small class="quiz-best">★ Rekor terbaikmu: ${best} dari ${total}${best === total ? ' · sempurna' : ''}</small>`
        );
    });
  }
  function quizSave() {
    try {
      localStorage.setItem(QK, JSON.stringify(Object.fromEntries(quizProgress)));
    } catch {}
    quizMark();
  }
  setTimeout(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(QK) || '{}');
      quizQuestions.forEach(q => {
        const s = raw[q.id];
        if (!s || !Number.isInteger(s.choice) || s.choice < 0 || s.choice >= (q.options || []).length) return;
        const card = document.querySelector(`[data-question="${q.id}"]`);
        quizProgress.set(q.id, {
          choice: s.choice,
          checked: !!s.checked,
          correct: !!s.checked && s.choice === q.answer
        });
        if (!card) return;
        card.querySelectorAll('[data-choice]').forEach(b => {
          const c = +b.dataset.choice;
          b.setAttribute('aria-pressed', String(c === s.choice));
          if (s.checked) {
            b.classList.toggle('is-correct', c === q.answer);
            b.classList.toggle('is-wrong', c === s.choice && s.choice !== q.answer);
          }
        });
        const f = card.querySelector('.quiz-feedback');
        if (f && s.checked) {
          const ok = s.choice === q.answer;
          f.dataset.result = ok ? 'correct' : 'retry';
          f.textContent = (ok ? 'Benar. ' : 'Coba baca ulang. ') + q.explanation;
        } else if (f) f.textContent = 'Jawaban dipilih. Tekan Periksa.';
      });
    } catch {}
    updateQuizSummary();
    quizMark();
  }, 0);

  /* Sesi 10: Kartu Penjelajah */
  function cardInfo() {
    const total = quizQuestions.length,
      st = [...quizProgress.values()].filter(s => s.checked),
      ok = st.filter(s => s.correct).length,
      gelar = document.querySelector('.quiz-score strong')?.textContent || 'Penjelajah',
      nb = chapters.filter(c => c.number).length;
    return { total, ok, gelar, cap: stamps.size, nb, best: quizBest() };
  }
  function drawCard() {
    const d = cardInfo(),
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
    x.fillText('W A R B U L A', W / 2, 170);
    x.font = '24px Arial';
    x.fillStyle = '#b9c7a8';
    x.fillText('KARTU PENJELAJAH · KEBUDAYAAN NGAWI', W / 2, 214);
    const cx = W / 2,
      cy = 520,
      r = 190;
    x.lineWidth = 26;
    x.strokeStyle = '#ffffff22';
    x.beginPath();
    x.arc(cx, cy, r, 0, 7);
    x.stroke();
    x.strokeStyle = '#d9a427';
    x.lineCap = 'round';
    x.beginPath();
    x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (d.ok / d.total));
    x.stroke();
    x.fillStyle = '#fff8e6';
    x.font = 'bold 150px Georgia';
    x.fillText(String(d.ok), cx, cy + 36);
    x.font = '30px Arial';
    x.fillStyle = '#cfd9bd';
    x.fillText('benar dari ' + d.total, cx, cy + 92);
    x.fillStyle = '#d9a427';
    x.font = '26px Arial';
    x.fillText('G E L A R', cx, 840);
    x.fillStyle = '#fff8e6';
    x.font = 'bold 82px Georgia';
    x.fillText(d.gelar, cx, 930);
    x.fillStyle = '#cfd9bd';
    x.font = '34px Arial';
    {
      const tp = pages.length - 1,
        rd = RD ? [...RD.set].filter(i => i >= 1 && i <= tp).length : 0;
      x.fillText(
        'Cap bab: ' +
          d.cap +
          ' dari ' +
          d.nb +
          (rd > 0 ? '  ·  Dibaca ' + Math.round((rd / tp) * 100) + '%' : ''),
        cx,
        1030
      );
    }
    if (d.best) x.fillText('★ Rekor terbaik: ' + d.best + ' dari ' + d.total, cx, 1086);
    {
      const L = badgeList(),
        got = L.filter(b => b.ok);
      x.fillStyle = '#cfd9bd';
      x.font = '26px Arial';
      x.fillText('Lencana ' + got.length + ' dari ' + L.length, cx, 1140);
      if (got.length) {
        {
          const t = got.map(b => b.i).join(' ');
          let fz = 44;
          do {
            x.font = fz + 'px Arial';
            fz -= 2;
          } while (x.measureText(t).width > 880 && fz > 20);
          x.fillStyle = '#000';
          x.fillText(t, cx, 1196);
        }
      }
    }
    x.fillStyle = '#8fa58a';
    x.font = 'italic 28px Georgia';
    x.fillText('Mengenal, menghargai, melestarikan.', cx, 1250);
    return cv;
  }
  const shareDlg = document.getElementById('shareDialog');
  let shareBlob = null,
    shareText = '';
  document.addEventListener('click', e => {
    if (e.target.closest('[data-share-card]')) {
      const cv = drawCard(),
        d = cardInfo();
      document.getElementById('shareTitle').textContent = 'Bagikan hasilmu';
      document.querySelector('#shareDialog .eyebrow').textContent = 'KARTU PENJELAJAH';
      shareText = `Aku mendapat gelar ${d.gelar} di WARBULA: ${d.ok} dari ${d.total} soal benar, ${d.cap} cap bab, ${badgeList().filter(b => b.ok).length} lencana. Ayo jelajahi kebudayaan Ngawi!`;
      document.getElementById('shareImg').src = cv.toDataURL('image/png');
      document.getElementById('shareNote').textContent = '';
      cv.toBlob(b => {
        shareBlob = b;
      });
      shareDlg.showModal();
    }
    if (e.target.closest('#closeShare')) shareDlg.close();
    if (e.target.closest('#shareNow')) {
      try {
        localStorage.setItem('warbula-bagi', '1');
      } catch {}
      const note = document.getElementById('shareNote'),
        f = shareBlob && new File([shareBlob], 'kartu-penjelajah-warbula.png', { type: 'image/png' });
      (async () => {
        try {
          if (f && navigator.canShare && navigator.canShare({ files: [f] }))
            await navigator.share({ files: [f], text: shareText });
          else if (navigator.share) await navigator.share({ text: shareText });
          else throw 0;
          note.textContent = 'Terkirim.';
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          try {
            await navigator.clipboard.writeText(shareText);
            note.textContent = 'Teks disalin. Tekan lama gambar untuk menyimpannya.';
          } catch {
            note.textContent = 'Tekan lama gambar untuk menyimpan, lalu bagikan.';
          }
        }
      })();
    }
  });

  /* Sesi 11: Bagikan halaman */
  function wrapText(x, t, maxW, maxLines) {
    const w = t.split(/\s+/),
      lines = [];
    let l = '';
    w.forEach(k => {
      const n = l ? l + ' ' + k : k;
      if (x.measureText(n).width > maxW && l) {
        lines.push(l);
        l = k;
      } else l = n;
    });
    if (l) lines.push(l);
    if (lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/[\s,.;:]*\S*$/, '') + '…';
    }
    return lines;
  }
  function seenPage() {
    const bb = book.getBoundingClientRect(),
      mid = bb.left + bb.width / 2,
      list = [...book.querySelectorAll('.book-page')].filter(el => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 40 &&
          r.left >= bb.left - 6 &&
          r.right <= bb.right + 6 &&
          r.bottom > bb.top &&
          r.top < bb.bottom &&
          !el.closest('.turn-leaf')
        );
      });
    list.sort((p, q) => p.getBoundingClientRect().left - q.getBoundingClientRect().left);
    return list[0] || null;
  }
  function pageInfo(el) {
    const idx = visibleIndices()[0] ?? 0,
      pg = el || seenPage() || book.querySelectorAll('.book-page')[idx],
      body = pg?.querySelector('.page-body'),
      title = (body?.querySelector('h2')?.innerText || 'Kebudayaan Ngawi').replace(/\s+/g, ' ').trim();
    let ex = '';
    if (body)
      for (const p of body.querySelectorAll('p')) {
        if (p.closest('button,nav,.folio,.quiz-feedback,.quiz-privacy,.status-chip,.passport,.callout'))
          continue;
        const t = (p.innerText || '').replace(/\s+/g, ' ').trim();
        if (t.length > 40) {
          ex = t;
          break;
        }
      }
    if (ex.length > 230) {
      ex = ex.slice(0, 230).replace(/\s+\S*$/, '') + '…';
    }
    const pn = (pg?.querySelector('.page-number')?.textContent || '').trim();
    return {
      idx,
      num: pn || String(idx),
      title,
      ex,
      label: activeRange.title || 'Jelajah warisan budaya lokal'
    };
  }
  function drawPageCard(d) {
    const W = 1080,
      H = 1350,
      cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const x = cv.getContext('2d'),
      g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#efe6cf');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = '#b99150';
    x.lineWidth = 5;
    x.strokeRect(46, 46, W - 92, H - 92);
    x.lineWidth = 2;
    x.strokeRect(64, 64, W - 128, H - 128);
    x.fillStyle = '#234b3d';
    x.fillRect(64, 64, W - 128, 150);
    x.textAlign = 'center';
    x.fillStyle = '#e8d8a8';
    x.font = '600 36px Arial';
    x.fillText('W A R B U L A', W / 2, 138);
    x.font = '22px Arial';
    x.fillStyle = '#b9c7a8';
    x.fillText('KEBUDAYAAN NGAWI', W / 2, 182);
    x.textAlign = 'left';
    x.fillStyle = '#8b916a';
    x.font = '600 26px Arial';
    x.fillText((d.label || '').toUpperCase().slice(0, 44), 130, 320);
    x.fillStyle = '#243f34';
    x.font = 'bold 74px Georgia';
    const tl = wrapText(x, d.title, 820, 3);
    tl.forEach((l, i) => x.fillText(l, 130, 420 + i * 88));
    let y = 420 + tl.length * 88 + 30;
    x.fillStyle = '#b99150';
    x.fillRect(130, y, 90, 5);
    y += 80;
    if (d.ex) {
      x.fillStyle = '#415940';
      x.font = 'italic 40px Georgia';
      wrapText(x, d.ex, 820, 9).forEach((l, i) => x.fillText(l, 130, y + i * 62));
    }
    x.textAlign = 'center';
    x.fillStyle = '#8b916a';
    x.font = '24px Arial';
    x.fillText('Halaman ' + d.num + ' · Mengenal, menghargai, melestarikan.', W / 2, H - 110);
    return cv;
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('#sharePageButton')) return;
    const d = pageInfo(),
      cv = drawPageCard(d);
    shareText = `${d.title}${d.ex ? ' — ' + d.ex : ''} (WARBULA · Kebudayaan Ngawi)`;
    document.getElementById('shareTitle').textContent = 'Bagikan halaman ini';
    document.querySelector('#shareDialog .eyebrow').textContent = 'KARTU HALAMAN';
    document.getElementById('shareImg').src = cv.toDataURL('image/png');
    document.getElementById('shareNote').textContent = '';
    shareBlob = null;
    cv.toBlob(b => {
      shareBlob = b;
    });
    shareDlg.showModal();
  });

  /* Sesi 12: Bagikan kutipan terpilih */
  const qBtn = document.createElement('button');
  qBtn.type = 'button';
  qBtn.id = 'quoteShare';
  qBtn.hidden = true;
  qBtn.textContent = '❝ Bagikan kutipan';
  document.body.append(qBtn);
  let quoteText = '',
    quotePage = null,
    qTimer = 0;
  function readSelection() {
    const sel = getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
    const r = sel.getRangeAt(0),
      n = r.commonAncestorContainer,
      host = (n.nodeType === 1 ? n : n.parentElement)?.closest('.page-body');
    if (!host || !book.contains(host)) return null;
    if (host.closest('.quiz-card,.folio,nav')) return null;
    const t = sel.toString().replace(/\s+/g, ' ').trim();
    if (t.length < 15) return null;
    return {
      t: t.length > 320 ? t.slice(0, 320).replace(/\s+\S*$/, '') + '…' : t,
      page: host.closest('.book-page'),
      rect: r.getBoundingClientRect()
    };
  }
  function updateQuoteBtn() {
    const d = readSelection();
    if (!d || !d.rect.width) {
      qBtn.hidden = true;
      return;
    }
    quoteText = d.t;
    quotePage = d.page;
    qBtn.hidden = false;
    const w = qBtn.offsetWidth || 150,
      x = Math.max(8, Math.min(innerWidth - w - 8, d.rect.left + d.rect.width / 2 - w / 2)),
      above = d.rect.top - 48;
    qBtn.style.left = x + 'px';
    qBtn.style.top = (above > 8 ? above : Math.min(innerHeight - 52, d.rect.bottom + 12)) + 'px';
  }
  document.addEventListener('selectionchange', () => {
    clearTimeout(qTimer);
    qTimer = setTimeout(updateQuoteBtn, 160);
  });
  qBtn.addEventListener('pointerdown', e => e.preventDefault());
  qBtn.addEventListener('click', () => {
    if (!quoteText) return;
    const d = pageInfo(quotePage);
    d.ex = '“' + quoteText + '”';
    const cv = drawPageCard(d);
    shareText = `“${quoteText}” — WARBULA · Kebudayaan Ngawi, ${d.title}, hlm ${d.num}`;
    document.getElementById('shareTitle').textContent = 'Bagikan kutipan';
    document.querySelector('#shareDialog .eyebrow').textContent = 'KUTIPAN';
    document.getElementById('shareImg').src = cv.toDataURL('image/png');
    document.getElementById('shareNote').textContent = '';
    shareBlob = null;
    cv.toBlob(b => {
      shareBlob = b;
    });
    qBtn.hidden = true;
    getSelection()?.removeAllRanges();
    shareDlg.showModal();
  });
  document.addEventListener('click', e => {
    if (e.target.closest('[data-choice],[data-check],[data-reset-quiz]')) quizSave();
  });
  updateQuizSummary();
  quizMark();

  // StPageFlip 2.0.7: keep HTML content and page numbers independent of spreads.
  const book = $('#book');
  book.innerHTML = pages
    .map(
      (p, i) =>
        `<article class="page book-page${p.kind === 'cover' ? ' cover' : ''}${p.kind === 'title' ? ' titlepage' : ''}${i === pages.length - 1 ? ' back-cover' : ''}" data-density="${i === 0 || i === pages.length - 1 ? 'hard' : 'soft'}" data-leaf="${i}" aria-label="${i === 0 ? 'Sampul depan' : i === pages.length - 1 ? 'Sampul belakang' : 'Halaman ' + i}"><div class="page-content">${renderPage(p, i)}</div></article>`
    )
    .join('');
  if (!window.St?.PageFlip) {
    book.textContent = 'Animasi buku belum dapat dimuat. Muat ulang halaman.';
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const flip = new St.PageFlip(book, {
    width: 480,
    height: 650,
    size: 'stretch',
    minWidth: 280,
    maxWidth: 510,
    minHeight: 379,
    maxHeight: 650,
    showCover: true,
    usePortrait: true,
    useMouseEvents: false,
    autoSize: true,
    drawShadow: true,
    maxShadowOpacity: 0.28,
    flippingTime: reduced.matches ? 1 : 850,
    mobileScrollSupport: false,
    clickEventForward: true,
    disableFlipByClick: false,
    showPageCorners: false,
    swipeDistance: 45,
    startPage: current
  });
  function visibleIndices() {
    let visible;
    if (flip.getOrientation() === 'portrait' || current === 0 || current === pages.length - 1)
      visible = [current];
    else {
      const left = current % 2 === 0 ? current - 1 : current;
      visible = [left, left + 1];
    }
    return visible.filter(i => i >= activeRange.start && i <= activeRange.end && i < pages.length);
  }
  function updateResume() {
    const s = book.querySelector('.cv-side');
    if (!s) return;
    let n = 0;
    try {
      n = +localStorage.getItem('warbula-last') || 0;
    } catch {}
    const ic = d =>
      `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    if (n >= 3 && n < pages.length - 1) {
      const rd = RD ? [...RD.set].filter(i => i >= 1 && i < pages.length).length : 0,
        pct = Math.round((rd / (pages.length - 1)) * 100),
        lab = pages[n].label || '';
      s.dataset.bookAction = 'resume';
      s.dataset.page = n;
      s.innerHTML = `<span class="cv-ring" style="--p:${pct}%">${ic('<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5"/><path d="M4.5 4.5v4h4"/>')}</span><span class="cv-txt"><b>Lanjut</b><small>hlm ${n}${pct ? ' · ' + pct + '%' : ''}</small></span>`;
      s.setAttribute(
        'aria-label',
        'Lanjutkan membaca dari halaman ' +
          n +
          (lab ? ': ' + lab : '') +
          ' (' +
          pct +
          ' persen halaman sudah dibaca)'
      );
      s.title = (lab ? 'Hlm ' + n + ' · ' + lab : 'Halaman ' + n) + ' · ' + pct + '% dibaca';
    } else {
      s.dataset.bookAction = 'overview';
      delete s.dataset.page;
      s.innerHTML = `<span class="cv-ring" style="--p:0%">${ic('<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/>')}</span><span class="cv-txt"><b>Peta</b><small>halaman</small></span>`;
      s.setAttribute('aria-label', 'Lihat semua halaman');
      s.title = 'Lihat semua halaman';
    }
  }
  function render() {
    queueMicrotask(() => document.dispatchEvent(new Event('warbula:halaman')));
    fitCanvases();
    try {
      window.fitText && window.fitText();
    } catch (e) {}
    current = flip.getCurrentPageIndex();
    if (current >= 3 && current < pages.length - 1) {
      try {
        localStorage.setItem('warbula-last', String(current));
      } catch {}
    }
    updateResume();
    const visible = visibleIndices();
    if (!visible.length) return;
    const first = visible[0],
      last = visible[visible.length - 1];
    book.classList.toggle('front-closed', current === 0);
    updateCoverAside();
    book.classList.toggle('back-closed', current === pages.length - 1);
    book.classList.toggle('portrait', flip.getOrientation() === 'portrait');
    // Exclude hidden leaves from keyboard navigation and assistive technology.
    book.querySelectorAll('.book-page').forEach((el, i) => {
      el.classList.toggle('outside-chapter', i < activeRange.start || i > activeRange.end);
      el.inert = !visible.includes(i);
      el.setAttribute('aria-hidden', String(!visible.includes(i)));
    });
    const sectionPageCount = activeRange.end - activeRange.start + 1,
      pageWithinSection = Math.max(1, Math.min(sectionPageCount, current - activeRange.start + 1)),
      firstWithinSection = Math.max(1, first - activeRange.start + 1),
      lastWithinSection = Math.max(
        firstWithinSection,
        Math.min(sectionPageCount, last - activeRange.start + 1)
      ),
      sectionPageLabel = `${firstWithinSection}${lastWithinSection !== firstWithinSection ? '–' + lastWithinSection : ''} dari ${sectionPageCount} halaman`,
      sectionName = activeRange.number ? `Bab ${activeRange.number}` : activeRange.title;
    $('#pageStatus').textContent = `${sectionPageLabel} · ${sectionName}`;
    $('#pageSlider').min = 1;
    $('#pageSlider').max = sectionPageCount;
    $('#pageSlider').value = pageWithinSection;
    $('#pageSlider').disabled = ['flipping', 'user_fold'].includes(flip.getState());
    $('#pageSlider').setAttribute(
      'aria-valuetext',
      `${pageWithinSection} dari ${sectionPageCount} halaman, ${sectionName}`
    );
    $('#sidePrev').disabled = first <= activeRange.start;
    const atEnd = last >= activeRange.end && current !== 2,
      nextRange = atEnd && hasNextRange() ? chapterRange(activeRange.end + 1) : null;
    if (activeRange.number && last >= activeRange.end && !stamps.has(activeRange.number)) {
      stamps.add(activeRange.number);
      try {
        localStorage.setItem('warbula-stamps', JSON.stringify([...stamps]));
      } catch {}
    }
    $('#sideNext').disabled = atEnd && !nextRange;
    $('#sideNext').setAttribute(
      'aria-label',
      nextRange
        ? `Lanjut ke ${nextRange.number ? 'bab ' + nextRange.number + ': ' : ''}${nextRange.title}`
        : 'Halaman berikutnya'
    );
    book.querySelectorAll('[data-book-action=prev]').forEach(b => {
      const d = first <= activeRange.start;
      b.disabled = d;
      if (b.nextElementSibling) b.nextElementSibling.style.visibility = d ? 'hidden' : '';
    });
    book.querySelectorAll('[data-book-action=next]').forEach(b => {
      b.disabled = atEnd;
      if (b.previousElementSibling) b.previousElementSibling.style.visibility = atEnd ? 'hidden' : '';
      b.classList.remove('next-chapter');
      b.firstElementChild.textContent = 'Lanjut';
      b.setAttribute('aria-label', atEnd ? 'Akhir bab ini' : 'Lanjut ke halaman berikutnya');
    });
    book.querySelectorAll('[data-book-action=menu]').forEach(b => {
      b.classList.toggle('glow', !!nextRange);
      b.setAttribute(
        'aria-label',
        nextRange
          ? `Kembali ke menu utama, lalu pilih ${nextRange.number ? 'bab ' + nextRange.number + ': ' : ''}${nextRange.title}`
          : 'Kembali ke menu utama'
      );
    });
    const upNext = chapters.filter(c => c.number).find(c => !stamps.has(c.number));
    book.querySelectorAll('.chapter-tile').forEach(t => {
      const n = t.querySelector('.tile-number').textContent;
      t.classList.toggle('stamped', stamps.has(n));
      const up = !!upNext && upNext.number === n;
      t.classList.toggle('next-up', up);
      if (up) t.dataset.hint = stamps.size ? 'Berikutnya' : 'Mulai di sini';
      else delete t.dataset.hint;
    });
    const done = [...stamps].filter(n => chapters.some(c => c.number === n)).length;
    book.querySelectorAll('.passport').forEach(el => {
      el.querySelector('i').style.width = (done / stampTotal) * 100 + '%';
      el.querySelector('.passport-text').textContent =
        done === stampTotal
          ? 'Paspor penuh! Semua bab sudah dijelajahi.'
          : `Paspor · ${done} dari ${stampTotal} bab`;
      let cb = el.querySelector('.passport-cert');
      if (done === stampTotal && !cb) {
        cb = document.createElement('button');
        cb.type = 'button';
        cb.className = 'passport-cert';
        cb.dataset.cert = '1';
        cb.textContent = '🏅 Ambil Sertifikat';
        el.append(cb);
      }
      if (cb) cb.hidden = done !== stampTotal;
      const nb = el.querySelector('.passport-next');
      nb.hidden = !upNext;
      if (upNext) {
        nb.dataset.page = upNext.page;
        nb.textContent = (done ? 'Lanjut: Bab ' : 'Mulai: Bab ') + upNext.number + ' →';
        nb.setAttribute(
          'aria-label',
          (done ? 'Lanjut membaca ' : 'Mulai membaca ') +
            'bab ' +
            upNext.number +
            ': ' +
            (upNext.menuTitle || upNext.title)
        );
      }
    });
    const marked = saved !== null && visible.includes(saved);
    $('#bookmark').classList.toggle('active', marked);
    $('#bookmark').setAttribute('aria-pressed', String(marked));
    $('#bookmark').setAttribute('aria-label', marked ? 'Hapus penanda halaman' : 'Tandai halaman ini');
    $('#bookmark').title = marked
      ? `Penanda tersimpan di halaman ${saved}; klik untuk menghapus`
      : 'Simpan halaman ini untuk dibaca kembali';
    $('#savedPage').hidden = saved === null;
    if (saved !== null) $('#savedPage').textContent = `↳ Buka penanda halaman ${saved}`;
    document.querySelectorAll('.chapter-link').forEach((el, i) => {
      const start = chapters[i].page - 1,
        end = chapters[i + 1]?.page - 1 || pages.length;
      el.classList.toggle(
        'active',
        visible.some(n => n >= start && n < end)
      );
    });
    window.__updateTabs && window.__updateTabs(visible, stamps);
    try {
      localStorage.setItem('warbula-last-page', first);
    } catch {}
    syncSpeech(first);
    trailSync();
    readSync();
  }
  function speechLines(indices) {
    const lines = [];
    indices.forEach(i => {
      const body = book.querySelectorAll('.book-page')[i]?.querySelector('.page-body');
      if (!body) return;
      body.querySelectorAll('h2,h3,p,li,figcaption,dt,dd').forEach(el => {
        if (el.closest('button,nav,.folio,.quiz-feedback,.quiz-privacy,.status-chip,.passport')) return;
        const t = (el.innerText || el.textContent).replace(/\s+/g, ' ').trim();
        if (t.length < 2) return;
        (t.match(/[^.!?]+[.!?]*/g) || [t]).forEach(x => {
          x = x.trim();
          if (x) lines.push(/[.!?]$/.test(x) ? x : x + '.');
        });
      });
    });
    return lines;
  }
  function setListenUI() {
    const b = $('#listenButton');
    b.setAttribute('aria-pressed', String(listening));
    b.classList.toggle('on', listening);
    b.setAttribute('aria-label', listening ? 'Hentikan pembacaan' : 'Dengarkan halaman ini');
    b.title = listening ? 'Hentikan pembacaan' : 'Dengarkan: buku dibacakan otomatis';
  }
  function stopListening() {
    listening = false;
    speechRun++;
    spokenFirst = -1;
    try {
      speech.cancel();
    } catch {}
    setListenUI();
  }
  function speakVisible() {
    const run = ++speechRun,
      lines = speechLines(visibleIndices());
    try {
      speech.cancel();
    } catch {}
    if (!lines.length) {
      advanceListening(run);
      return;
    }
    const voice = speech.getVoices().find(v => /^id/i.test(v.lang));
    lines.forEach((text, k) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'id-ID';
      if (voice) u.voice = voice;
      u.rate = 0.92;
      if (k === lines.length - 1) u.onend = () => advanceListening(run);
      u.onerror = ev => {
        if (ev.error === 'interrupted' || ev.error === 'canceled') return;
        if (run === speechRun) stopListening();
      };
      speech.speak(u);
    });
  }
  function advanceListening(run) {
    if (!listening || run !== speechRun) return;
    const v = visibleIndices();
    if (!v.length || v[v.length - 1] >= activeRange.end) {
      stopListening();
      return;
    }
    next();
  }
  function syncSpeech(first) {
    if (!listening || first === spokenFirst) return;
    spokenFirst = first;
    speakVisible();
  }
  function go(index, animate = true, selectChapter = true) {
    if (['flipping', 'user_fold'].includes(flip.getState())) return;
    let target = Math.max(0, Math.min(pages.length - 1, index));
    if (selectChapter) activeRange = chapterRange(target);
    else target = Math.max(activeRange.start, Math.min(activeRange.end, target));
    trailNote(target);
    if (animate && !reduced.matches) flip.flip(target);
    else flip.turnToPage(target);
    render();
  }
  const next = () => {
      if (current === 2) {
        go(3, !reduced.matches);
        return;
      }
      const v = visibleIndices();
      if (!v.length || ['flipping', 'user_fold'].includes(flip.getState())) return;
      if (v[v.length - 1] >= activeRange.end) {
        if (hasNextRange()) go(activeRange.end + 1, !reduced.matches);
        return;
      }
      reduced.matches ? flip.turnToNextPage() : flip.flipNext();
      render();
    },
    prev = () => {
      const v = visibleIndices();
      if (!v.length || v[0] <= activeRange.start || ['flipping', 'user_fold'].includes(flip.getState()))
        return;
      reduced.matches ? flip.turnToPrevPage() : flip.flipPrev();
      render();
    };
  // Page turns always pass through the chapter boundary checks, including touch swipes.
  let swipeStart = null;
  book.addEventListener(
    'touchstart',
    e => {
      if (e.target.closest('button,a,input') || e.touches.length !== 1) {
        swipeStart = null;
        return;
      }
      swipeStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    },
    { passive: true }
  );
  book.addEventListener(
    'touchend',
    e => {
      if (!swipeStart || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - swipeStart.x,
        dy = e.changedTouches[0].clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        e.preventDefault();
        dx < 0 ? next() : prev();
      }
    },
    { passive: false }
  );
  book.addEventListener(
    'touchcancel',
    () => {
      swipeStart = null;
    },
    { passive: true }
  );
  flip.on('flip', render);
  flip.on('changeOrientation', () => requestAnimationFrame(render));
  flip.on('init', () => requestAnimationFrame(render));
  flip.on('changeState', e => {
    book.classList.toggle('is-flipping', e.data !== 'read');
    if (e.data === 'read') render();
  });
  flip.loadFromHTML(book.querySelectorAll('.book-page'));
  function fitCanvases() {
    const bounds = flip.getBoundsRect();
    if (!bounds) return;
    const width = bounds.pageWidth || bounds.width / 2;
    book.querySelectorAll('.book-page .page-content').forEach(canvas => {
      canvas.style.transform = `scale(${width / 480},${bounds.height / 650})`;
    });
  }
  new ResizeObserver(fitCanvases).observe(book);
  fitCanvases();

  document.addEventListener('click', e => {
    const action = e.target.closest('[data-book-action]')?.dataset.bookAction;
    if (action === 'prev') prev();
    if (action === 'next') next();
    if (action === 'menu') go(2, false);
    if (action === 'start') go(2, !reduced.matches);
    if (action === 'resume') go(+e.target.closest('[data-book-action]').dataset.page, !reduced.matches);
  });
  $('#pageSlider').max = pages.length;
  $('#sideNext').onclick = next;
  $('#sidePrev').onclick = prev;
  $('#pageSlider').oninput = e => go(activeRange.start + +e.target.value - 1, false, false);
  $('#chapterList').innerHTML = chapters
    .map(
      (c, i) =>
        `<button class="chapter-link" data-page="${c.page}"><em>${escape(c.number || '·')}</em><span><b>${escape(c.menuTitle || c.title)}</b><small>${escape(c.group)} · HALAMAN ${c.page - 1}</small></span></button>`
    )
    .join('');
  function close() {
    $('#contents').hidden = $('#shade').hidden = true;
    $('#openContents').setAttribute('aria-expanded', 'false');
    $('#openContents').focus();
  }
  $('#openContents').onclick = () => {
    if (!$('#contents').hidden) {
      close();
      return;
    }
    $('#contents').hidden = $('#shade').hidden = false;
    $('#openContents').setAttribute('aria-expanded', 'true');
    $('#chapterList').querySelector('button')?.focus();
  };
  $('#homeButton').onclick = () => {
    go(2, false);
    if (!$('#contents').hidden) close();
  };
  $('.drawer .close').onclick = $('#shade').onclick = close;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-page]');
    if (b) {
      if (b.closest('#mapDialog')) mapDialog.close();
      go(+b.dataset.page - 1, false);
      if (!$('#contents').hidden) close();
    }
  });
  $('.brand').onclick = e => {
    e.preventDefault();
    go(0, false);
    if (!$('#contents').hidden) close();
  };
  $('#savedPage').onclick = () => {
    go(saved, false);
    close();
  };
  $('#bookmark').onclick = () => {
    saved = saved !== null && visibleIndices().includes(saved) ? null : visibleIndices()[0];
    try {
      localStorage.setItem('warbula-bookmark', JSON.stringify(saved));
    } catch {}
    render();
  };
  if (speech) {
    $('#listenButton').hidden = false;
    $('#listenButton').onclick = () => {
      if (listening) {
        stopListening();
        return;
      }
      listening = true;
      spokenFirst = -1;
      setListenUI();
      syncSpeech(visibleIndices()[0]);
    };
    window.addEventListener('pagehide', () => {
      try {
        speech.cancel();
      } catch {}
    });
  }
  $('#fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      $('#fullscreen span').textContent = 'Tidak tersedia';
    }
  };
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
  const chapterByNumber = n => chapters.find(c => c.number === n);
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
    info.innerHTML = `<b>Perhentian ${i + 1} dari ${tourStops.length}</b><span>${st[0]} · ${escape(c.menuTitle || c.title)} · Kecamatan ${st[1]}${stamps.has(st[0]) ? ' · ✓ sudah dibaca' : ''}</span><div class="map-links"><button type="button" data-page="${c.page}">Buka bab →</button>${i > 0 ? '<button type="button" class="ghost" data-tour="prev">← Sebelumnya</button>' : ''}${i < tourStops.length - 1 ? '<button type="button" class="ghost" data-tour="next">Berikutnya →</button>' : '<button type="button" class="ghost" data-tour="end">Selesai tur</button>'}</div>`;
    document
      .querySelector(`.map-spot[data-district="${st[1]}"]`)
      ?.scrollIntoView({ block: 'center', inline: 'center', behavior: reduced.matches ? 'auto' : 'smooth' });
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
              return `<button type="button" data-page="${c.page}">${n} · ${escape(c.menuTitle || c.title)} →</button>`;
            })
            .join('')}</div>`
        : '<span>Belum ada bab yang membahas kecamatan ini.</span>');
  }
  // Cari: indeks teks seluruh halaman isi, hasil dengan cuplikan, lalu sorot kata di halaman tujuan.
  const searchDialog = $('#searchDialog'),
    searchInput = $('#searchInput');
  const fold = t =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  const skipKinds = new Set(['cover', 'back', 'quiz', 'quiz-summary', 'references']),
    skipKeys = new Set([
      'image',
      'imageSource',
      'imageLicense',
      'source',
      'sourceName',
      'videoId',
      'icon',
      'kind',
      'number',
      'populationSource'
    ]);
  function collectText(v, out) {
    if (typeof v === 'string') {
      if (v.length > 2 && !/^(\.\/|https?:)/.test(v)) out.push(v);
    } else if (Array.isArray(v)) v.forEach(x => collectText(x, out));
    else if (v && typeof v === 'object')
      Object.entries(v).forEach(([k, x]) => {
        if (!skipKeys.has(k)) collectText(x, out);
      });
  }
  const searchIndex = pages
    .map((p, i) => {
      if (skipKinds.has(p.kind)) return null;
      const parts = [];
      collectText(p, parts);
      const text = parts.join(' \u2022 ').replace(/\s+/g, ' ');
      return { i, label: p.label || p.title || '', text, folded: fold(text) };
    })
    .filter(Boolean);
  const searchWords = q =>
    fold(q)
      .split(/\s+/)
      .filter(w => w.length > 1);
  function runSearch() {
    const q = searchInput.value.trim(),
      words = searchWords(q),
      list = $('#searchResults'),
      count = $('#searchCount');
    $('#searchChips').hidden = !!words.length;
    if (!words.length) {
      list.innerHTML = '';
      count.textContent = q ? 'Ketik minimal dua huruf.' : '';
      return;
    }
    const hits = searchIndex
      .map(e => {
        if (!words.every(w => e.folded.includes(w))) return null;
        let score = 0;
        words.forEach(w => {
          score += e.folded.split(w).length - 1;
        });
        return { e, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || a.e.i - b.e.i)
      .slice(0, 40);
    count.textContent = hits.length
      ? `${hits.length} halaman ditemukan`
      : `Tidak ada hasil untuk "${q}". Coba kata lain yang lebih pendek.`;
    const mark = t => {
      let out = '',
        rest = t;
      const f = fold(t);
      const spans = [];
      words.forEach(w => {
        let p = 0;
        while ((p = f.indexOf(w, p)) > -1) {
          spans.push([p, p + w.length]);
          p += w.length;
        }
      });
      spans.sort((a, b) => a[0] - b[0]);
      let pos = 0;
      spans.forEach(([a, b]) => {
        if (a < pos) return;
        out += escape(t.slice(pos, a)) + '<mark>' + escape(t.slice(a, b)) + '</mark>';
        pos = b;
      });
      return out + escape(t.slice(pos));
    };
    list.innerHTML = hits
      .map(({ e }) => {
        const f = e.folded,
          at = Math.max(0, f.indexOf(words.find(w => f.includes(w))));
        const a = Math.max(0, at - 55),
          snippet = (a > 0 ? '… ' : '') + e.text.slice(a, a + 170) + (a + 170 < e.text.length ? ' …' : '');
        return `<li><button type="button" data-search-page="${e.i}"><b>${escape(e.label)}</b><span>hlm ${e.i}</span><em>${mark(snippet)}</em></button></li>`;
      })
      .join('');
  }
  function openSearch() {
    try {
      localStorage.setItem('warbula-cari', '1');
    } catch {}
    searchDialog.showModal();
    searchInput.focus();
    searchInput.select();
    runSearch();
  }
  function flashHits(idx, words) {
    const body = book.querySelectorAll('.book-page')[idx]?.querySelector('.page-body');
    if (!body) return;
    const made = [];
    body.querySelectorAll('h2,h3,p,li,figcaption,dd,dt').forEach(el => {
      if (el.closest('button,nav,.folio')) return;
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT),
        nodes = [];
      while (w.nextNode()) nodes.push(w.currentNode);
      nodes.forEach(n => {
        const f = fold(n.data);
        let best = -1,
          len = 0;
        words.forEach(x => {
          const p = f.indexOf(x);
          if (p > -1 && (best < 0 || p < best)) {
            best = p;
            len = x.length;
          }
        });
        if (best < 0) return;
        const mid = n.splitText(best),
          end = mid.splitText(len),
          sp = document.createElement('span');
        sp.className = 'search-hit';
        mid.parentNode.replaceChild(sp, mid);
        sp.appendChild(mid);
        made.push(sp);
      });
    });
    setTimeout(
      () =>
        made.forEach(sp => {
          if (sp.parentNode) {
            sp.replaceWith(...sp.childNodes);
          }
        }),
      9000
    );
  }
  $('#searchButton').onclick = openSearch;
  $('#closeSearch').onclick = () => searchDialog.close();
  searchInput.addEventListener('input', runSearch);
  $('#searchChips').innerHTML = ['fosil', 'Radjiman', 'Soerjo', 'gajah', 'Trinil', 'benteng']
    .map(w => `<button type="button" data-chip="${w}">${w}</button>`)
    .join('');
  searchDialog.addEventListener('click', e => {
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      searchInput.value = chip.dataset.chip;
      runSearch();
      searchInput.focus();
      return;
    }
    const r = e.target.closest('[data-search-page]');
    if (r) {
      const idx = +r.dataset.searchPage,
        words = searchWords(searchInput.value);
      searchDialog.close();
      go(idx, !reduced.matches);
      setTimeout(() => flashHits(idx, words), reduced.matches ? 150 : 900);
    }
    if (e.target === searchDialog) searchDialog.close();
  });
  // Panel samping sampul (desktop): ringkasan isi buku + pintasan ke tur peta, kuis, dan pencarian.
  coverScene.insertAdjacentHTML(
    'beforeend',
    `<aside class="cover-aside left" id="asideLeft" hidden aria-label="Isi buku"><p class="aside-label">Di dalam buku</p><ul><li><b>${chapters.filter(c => c.number).length} bab</b><span>dari sejarah Ngawi sampai cara merawat warisan</span></li><li><b>Peta 19 kecamatan</b><span>ketuk untuk menemukan bab di sekitarnya</span></li><li><b>Kuis ${quizQuestions.length} soal</b><span>dengan gelar dan kartu penjelajah</span></li><li><b>Bisa dibacakan</b><span>dengarkan lewat tombol speaker di atas</span></li></ul></aside><aside class="cover-aside right" id="asideRight" hidden aria-label="Mulai cepat"><p class="aside-label">Mulai cepat</p><button type="button" data-aside="tour"><b>Tur peta Ngawi</b><span>5 perhentian bab berlokasi →</span></button><button type="button" data-aside="quiz"><b>Uji pengetahuan</b><span>langsung ke latihan →</span></button><button type="button" data-aside="timeline"><b>Lini masa</b><span>11 peristiwa dari naskah →</span></button><button type="button" data-aside="search"><b>Cari di buku</b><span>mis. fosil, Radjiman →</span></button></aside>`
  );
  function updateCoverAside() {
    const on = current === 0 && !book.classList.contains('portrait') && innerWidth >= 1100,
      half = book.offsetWidth / 4,
      avail = coverScene.offsetWidth / 2 - half - 24;
    const show = on && avail >= 190;
    coverScene.style.setProperty('--ch', half + 'px');
    coverScene.style.setProperty('--aw', Math.min(250, avail) + 'px');
    ['#asideLeft', '#asideRight'].forEach(id => {
      const el = $(id);
      if (el) el.hidden = !show;
    });
  }
  addEventListener('resize', () => setTimeout(updateCoverAside, 260));
  coverScene.addEventListener('click', e => {
    const a = e.target.closest('[data-aside]');
    if (!a) return;
    const k = a.dataset.aside;
    if (k === 'timeline') openTimeline();
    else if (k === 'search') openSearch();
    else if (k === 'quiz')
      go(
        pages.findIndex(p => p.kind === 'quiz'),
        !reduced.matches
      );
    else if (k === 'tour') {
      document.querySelector('[data-open-map]').click();
      runTour('start');
    }
  });
  // Galeri Jelajah: semua foto di halaman buku (kecuali sampul dan maskot) dalam satu kisi; ketuk untuk membuka halamannya.
  const galleryDialog = $('#galleryDialog');
  const galleryItems = pages
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => p.image && !['cover', 'intro'].includes(p.kind));
  function openGallery() {
    const g = $('#galleryGrid');
    if (!g.childElementCount)
      g.innerHTML = galleryItems
        .map(
          ({ p, i }) =>
            `<li><button type="button" data-gallery-page="${i}"><img src="${escape(p.image)}" alt="${escape(p.imageAlt || p.imageCaption || p.label || '')}" loading="lazy"><span class="g-cap">${escape(p.imageCaption || p.caption || p.label || '')}</span><span class="g-meta">hlm ${i}${p.imageCredit ? ' · foto: ' + escape(p.imageCredit) : ''}</span></button></li>`
        )
        .join('');
    galleryDialog.showModal();
  }
  $('#galleryButton').onclick = openGallery;
  $('#closeGallery').onclick = () => galleryDialog.close();

  const tlD = $('#timelineDialog'),
    tlEvents = [
      {
        y: '7 Juli 1358',
        t: 'Tanggal Hari Jadi Ngawi',
        x: 'Penelusuran merujuk Prasasti Canggu dari masa Raja Hayam Wuruk. Hasil kajian menjadi dasar pemilihan 7 Juli 1358 sebagai Hari Jadi Ngawi.',
        p: 5
      },
      {
        y: '31 Agustus 1830',
        t: 'Sempat dipakai sebagai hari jadi',
        x: 'Tanggal ini sempat dipakai sebagai hari jadi, kemudian ditinjau kembali karena berkaitan dengan pemerintahan kolonial Belanda.',
        p: 5
      },
      {
        y: '1891–1892',
        t: 'Penggalian Dubois di Trinil',
        x: 'Eugène Dubois melakukan penggalian di Trinil dan menemukan fosil yang penting bagi penelitian manusia purba.',
        p: 10
      },
      {
        y: '1945',
        t: 'BPUPK membahas kemerdekaan',
        x: 'Dr. Radjiman Wedyodiningrat dikenal sebagai ketua BPUPK, badan yang membahas persiapan kemerdekaan Indonesia pada 1945.',
        p: 22
      },
      {
        y: '11 November 1948',
        t: 'Rombongan Soerjo dihadang di Bogo',
        x: 'Buku Monumen Perjuangan Jawa Timur mencatat bahwa rombongan Soerjo dihadang di kawasan Bogo pada 11 November 1948.',
        p: 19
      },
      {
        y: '1973–1975',
        t: 'Pembangunan Monumen Soerjo',
        x: 'Pembangunan monumen dimulai pada 1973 dan selesai pada 1975.',
        p: 19
      },
      {
        y: '1975',
        t: 'Penelitian hari jadi dimulai',
        x: 'Penelitian hari jadi Ngawi dimulai melalui kajian peninggalan dan dokumen sejarah.',
        p: 5
      },
      {
        y: '1981',
        t: 'Tari Orek-Orek diperkenalkan',
        x: 'Bentuk tari karya Sri Widajati dikembangkan dari kesenian Orek-Orek dan diperkenalkan pada 1981.',
        p: 33
      },
      {
        y: '31 Desember 1986',
        t: 'DPRD menyetujui hari jadi',
        x: 'DPRD menyetujui tanggal Hari Jadi Ngawi pada 31 Desember 1986.',
        p: 6
      },
      {
        y: '14 Januari 1987',
        t: 'Keputusan bupati',
        x: 'Penetapan hari jadi dituangkan dalam keputusan bupati pada 14 Januari 1987.',
        p: 6
      },
      {
        y: '20 November 1991',
        t: 'Museum Trinil diresmikan',
        x: 'Museum Trinil diresmikan pada 20 November 1991.',
        p: 10
      }
    ];
  const tlK = {
    '7 Juli 1358': 1358.5,
    '31 Agustus 1830': 1830.67,
    '1891–1892': 1891,
    '1945': 1945,
    '11 November 1948': 1948.86,
    '1973–1975': 1973,
    '1975': 1975,
    '1981': 1981,
    '31 Desember 1986': 1986.99,
    '14 Januari 1987': 1987.04,
    '20 November 1991': 1991.89
  };
  tlEvents.forEach(e => (e.k = tlK[e.y]));
  function openTimeline() {
    try {
      localStorage.setItem('warbula-waktu', '1');
    } catch {}
    const l = $('#tlList');
    if (!l.childElementCount)
      l.innerHTML = tlEvents
        .map(
          (e, k) =>
            `<li><i aria-hidden="true"></i><span class="tl-year">${escape(e.y)}</span><strong>${escape(e.t)}</strong><p>${escape(e.x)}</p><span class="tl-src">${escape(pages[e.p]?.label || '')} · hlm ${e.p}</span><button type="button" data-tl="${e.p}">Buka halaman →</button></li>`
        )
        .join('');
    tlD.showModal();
  }
  $('#timelineButton').onclick = openTimeline;
  $('#tlPlay').onclick = () => {
    tlD.close();
    gsStart('w');
  };
  $('#tlClose').onclick = () => tlD.close();
  tlD.addEventListener('click', e => {
    if (e.target === tlD) tlD.close();
  });
  $('#tlList').addEventListener('click', e => {
    const b = e.target.closest('[data-tl]');
    if (!b) return;
    tlD.close();
    go(+b.dataset.tl, !reduced.matches);
  });
  const spD = $('#surpriseDialog'),
    spPool = pages.map((p, i) => ({ p, i })).filter(({ p }) => p.kind === 'article' && p.note && p.title);
  let spI = -1;
  function showSp() {
    let k;
    do {
      k = Math.floor(Math.random() * spPool.length);
    } while (spPool.length > 1 && k === spI);
    spI = k;
    const { p, i } = spPool[k],
      im = $('#spImg');
    $('#spLabel').textContent = p.label || '';
    $('#spTitle').textContent = String(p.title).replace(/\n/g, ' ');
    im.hidden = !p.image;
    if (p.image) {
      im.src = p.image;
      im.alt = p.imageAlt || '';
    }
    $('#spText').textContent = p.text || '';
    $('#spNote').textContent = p.note;
    spD.dataset.page = i;
  }
  $('#surpriseButton').onclick = () => {
    showSp();
    spD.showModal();
  };
  $('#spAgain').onclick = showSp;
  $('#spClose').onclick = () => spD.close();
  $('#spGo').onclick = () => {
    spD.close();
    go(+spD.dataset.page, !reduced.matches);
  };
  spD.addEventListener('click', e => {
    if (e.target === spD) spD.close();
  });
  const gsD = $('#guessDialog'),
    gsPool = galleryItems.filter(({ p }) => p.imageCaption || p.caption);
  let gsQ = [],
    gsN = 0,
    gsS = 0,
    gsDone = false;
  let gsM = 'p';
  const termPool = pages.flatMap((p, i) =>
    p.kind === 'glossary' ? p.entries.map(e => ({ p: { term: e.term, def: e.definition }, i })) : []
  );
  const gsCap = p => String(p.term || p.imageCaption || p.caption);
  function gsShow() {
    const q = gsQ[gsN];
    gsDone = false;
    $('#gsStep').textContent =
      `${gsM === 't' ? 'Tebak Istilah' : gsM === 'w' ? 'Mana Lebih Dulu' : 'Tebak Foto'} · ${gsN + 1} dari ${gsQ.length}`;
    $('#gsTitle').textContent =
      gsM === 't' ? 'Istilah apa ini?' : gsM === 'w' ? 'Mana lebih dulu?' : 'Foto apa ini?';
    $('#gsImg').hidden = gsM !== 'p';
    if (gsM === 'p') $('#gsImg').src = q.c.p.image;
    $('#gsQ').hidden = gsM === 'p';
    $('#gsQ').textContent =
      gsM === 't'
        ? q.c.p.def
        : gsM === 'w'
          ? 'Pilih peristiwa yang terjadi lebih dahulu menurut naskah buku.'
          : '';
    $('#gsFb').textContent = '';
    $('#gsNext').hidden = true;
    $('#gsGo').hidden = true;
    $('#gsOpts').innerHTML = q.o
      .map((o, k) => `<button type="button" data-k="${k}">${escape(gsCap(o.p))}</button>`)
      .join('');
  }
  const gsCh = p => String(p.label || '').split(' ')[0];
  function gsDecoys(c, sh) {
    const ok = sh((gsM === 't' ? termPool : gsPool).filter(x => gsCap(x.p) !== gsCap(c.p)));
    return [...ok.filter(x => gsCh(x.p) !== gsCh(c.p)), ...ok.filter(x => gsCh(x.p) === gsCh(c.p))].slice(
      0,
      2
    );
  }
  function gsStart(m) {
    gsM = m === 't' || m === 'w' ? m : 'p';
    const sh = a =>
      a
        .map(x => [Math.random(), x])
        .sort((m, n) => m[0] - n[0])
        .map(x => x[1]);
    if (gsM === 'w') {
      const used = new Set();
      gsQ = [];
      for (const x of sh(tlEvents)) {
        const y = sh(tlEvents).find(z => z !== x && Math.abs(z.k - x.k) >= 5 && !used.has(z));
        if (!y) continue;
        used.add(x);
        used.add(y);
        const [e, l] = x.k < y.k ? [x, y] : [y, x],
          w = v => ({ p: { term: v.t, y: v.y }, i: v.p }),
          c = w(e);
        gsQ.push({ c, o: sh([c, w(l)]) });
        if (gsQ.length === 5) break;
      }
    } else
      gsQ = sh(gsM === 't' ? termPool : gsPool)
        .slice(0, 5)
        .map(c => ({ c, o: sh([c, ...gsDecoys(c, sh)]) }));
    gsN = 0;
    gsS = 0;
    galleryDialog.close();
    gsShow();
    if (!gsD.open) gsD.showModal();
  }
  $('#guessStart').onclick = () => gsStart('p');
  $('#termStart').onclick = () => {
    spD.close();
    gsStart('t');
  };
  $('#gsClose').onclick = () => gsD.close();
  gsD.addEventListener('click', e => {
    if (e.target === gsD) gsD.close();
  });
  $('#gsOpts').addEventListener('click', e => {
    const b = e.target.closest('[data-k]');
    if (!b || gsDone) return;
    gsDone = true;
    const q = gsQ[gsN],
      ok = q.o[+b.dataset.k] === q.c;
    if (ok) gsS++;
    [...$('#gsOpts').children].forEach((x, k) => {
      x.disabled = true;
      if (q.o[k] === q.c) x.classList.add('ok');
      else if (x === b) x.classList.add('no');
    });
    $('#gsFb').textContent =
      (ok ? 'Benar! ' : 'Belum tepat. ') +
      (gsM === 'w'
        ? `${q.c.p.y} lebih dulu dari ${q.o.find(x => x !== q.c).p.y}. Peristiwa yang lebih dulu ada di halaman ${q.c.i}.`
        : gsM === 't'
          ? `Istilah ini ada di Glosarium, halaman ${q.c.i}.`
          : `Foto ini ada di halaman ${q.c.i}.`);
    $('#gsNext').textContent = gsN + 1 < gsQ.length ? 'Berikutnya →' : 'Lihat hasil';
    $('#gsNext').hidden = false;
    $('#gsGo').hidden = false;
  });
  $('#gsNext').onclick = () => {
    if (gsN + 1 < gsQ.length) {
      gsN++;
      gsShow();
      return;
    }
    $('#gsStep').textContent =
      gsM === 't' ? 'Hasil Tebak Istilah' : gsM === 'w' ? 'Hasil Mana Lebih Dulu' : 'Hasil Tebak Foto';
    $('#gsTitle').textContent = `Skor ${gsS} dari ${gsQ.length}`;
    $('#gsImg').hidden = true;
    $('#gsQ').hidden = true;
    $('#gsOpts').innerHTML = '';
    let gb = 0;
    try {
      gb =
        +localStorage.getItem(
          gsM === 't' ? 'warbula-istilah-best' : gsM === 'w' ? 'warbula-lini-best' : 'warbula-tebak-best'
        ) || 0;
      if (gsS > gb) {
        gb = gsS;
        localStorage.setItem(
          gsM === 't' ? 'warbula-istilah-best' : gsM === 'w' ? 'warbula-lini-best' : 'warbula-tebak-best',
          String(gb)
        );
      }
    } catch {}
    $('#gsFb').textContent =
      (gsS >= gb && gsS > 0
        ? '★ Rekor terbaikmu: ' + gb + ' dari ' + gsQ.length + '. '
        : '★ Rekor terbaikmu: ' + gb + '. ') +
      (gsS >= 4
        ? gsM === 't'
          ? 'Kamu menguasai istilah Ngawi!'
          : gsM === 'w'
            ? 'Kamu hafal urutan sejarah Ngawi!'
            : 'Kamu hafal foto-foto Ngawi!'
        : gsS >= 2
          ? 'Lumayan! Coba lagi.'
          : gsM === 'w'
            ? 'Baca Lini Masa dulu, lalu coba lagi.'
            : gsM === 't'
              ? 'Baca Glosarium dulu, lalu coba lagi.'
              : 'Jelajahi galeri dulu, lalu coba lagi.');
    $('#gsNext').textContent = '↻ Main lagi';
    $('#gsNext').onclick = () => {
      $('#gsNext').onclick = gsNextOrig;
      gsStart(gsM);
    };
    $('#gsGo').hidden = true;
  };
  const gsNextOrig = $('#gsNext').onclick;
  $('#gsGo').onclick = () => {
    const i = gsQ[gsN].c.i;
    gsD.close();
    go(i, !reduced.matches);
  };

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
    if (seen === today || !termPool.length) return;
    const n = st.d === today ? st.n : st.d === yest ? st.n + 1 : 1;
    try {
      localStorage.setItem('warbula-streak', JSON.stringify({ d: today, n }));
      localStorage.setItem('warbula-hari', today);
    } catch {}
    const day = Math.floor(new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() / 864e5),
      t = termPool[day % termPool.length],
      el = document.createElement('aside');
    el.className = 'day-toast';
    el.setAttribute('role', 'status');
    el.innerHTML = `<p class="dt-top"><span>Istilah hari ini</span><b>${n >= 2 ? '🔥 ' + n + ' hari berturut-turut' : st.d ? 'Selamat datang kembali' : 'Selamat datang'}</b></p><strong>${escape(t.p.term)}</strong><p class="dt-def">${escape(t.p.def)}</p><div class="dt-act"><button type="button" data-dt="go">Buka Glosarium →</button><button type="button" data-dt="x">Tutup</button></div>`;
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-dt]');
      if (!b) return;
      el.remove();
      if (b.dataset.dt === 'go') go(t.i, !reduced.matches);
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
    const all = termPool.map(x => x.p.term),
      save = () => {
        try {
          localStorage.setItem(KEY, JSON.stringify([...known]));
        } catch {}
      };
    const left = () => termPool.filter(x => !known.has(x.p.term));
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
      spD.close();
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
      if (i != null) go(i, !reduced.matches);
    };
    $('#kcReset').onclick = () => {
      known.clear();
      save();
      show();
    };
  })();

  // Lencana Penjelajah: dihitung dari data lokal yang sudah ada (tanpa pelacakan baru, tanpa login)
  function lsNum(k) {
    try {
      const n = Number(localStorage.getItem(k));
      return Number.isFinite(n) ? n : 0;
    } catch {
      return 0;
    }
  }
  function nextBadge() {
    let kartu = 0,
      streak = 0;
    try {
      kartu = (JSON.parse(localStorage.getItem('warbula-kartu')) || []).length;
    } catch {}
    try {
      streak = (JSON.parse(localStorage.getItem('warbula-streak')) || {}).n || 0;
    } catch {}
    const cap = stamps.size,
      R = {
        'Langkah Pertama': [1 - cap, 'cap lagi'],
        'Separuh Jalan': [6 - cap, 'cap lagi'],
        'Paspor Penuh': [stampTotal - cap, 'cap lagi'],
        'Kuis Sempurna': [quizQuestions.length - quizBest(), 'soal benar lagi'],
        'Mata Elang': [4 - lsNum('warbula-tebak-best'), 'skor lagi'],
        'Ahli Istilah': [4 - lsNum('warbula-istilah-best'), 'skor lagi'],
        'Ahli Waktu': [4 - lsNum('warbula-lini-best'), 'skor lagi'],
        'Penghafal': [9 - kartu, 'istilah lagi'],
        'Rajin Berkunjung': [3 - streak, 'hari lagi']
      };
    let best = null;
    badgeList().forEach(b => {
      if (b.ok || !R[b.n]) return;
      const [r, u] = R[b.n];
      if (r > 0 && (!best || r < best.r)) best = { n: b.n, i: b.i, r, u };
    });
    return best;
  }
  function badgeList() {
    let kartu = 0,
      streak = 0;
    try {
      kartu = (JSON.parse(localStorage.getItem('warbula-kartu')) || []).length;
    } catch {}
    try {
      streak = (JSON.parse(localStorage.getItem('warbula-streak')) || {}).n || 0;
    } catch {}
    const cap = stamps.size,
      qb = quizBest(),
      qt = quizQuestions.length;
    return [
      { i: '👣', n: 'Langkah Pertama', d: 'Selesaikan 1 bab (dapat cap paspor)', ok: cap >= 1 },
      { i: '🧭', n: 'Separuh Jalan', d: `Kumpulkan 6 dari ${stampTotal} cap paspor`, ok: cap >= 6 },
      { i: '🏅', n: 'Paspor Penuh', d: `Kumpulkan semua ${stampTotal} cap paspor`, ok: cap >= stampTotal },
      { i: '📝', n: 'Penjawab Kuis', d: 'Periksa semua soal kuis', ok: qb > 0 },
      { i: '🎓', n: 'Kuis Sempurna', d: `Jawab benar ${qt} dari ${qt} soal`, ok: qt > 0 && qb >= qt },
      {
        i: '📷',
        n: 'Mata Elang',
        d: 'Skor 4 atau lebih di Tebak Foto',
        ok: lsNum('warbula-tebak-best') >= 4
      },
      {
        i: '📚',
        n: 'Ahli Istilah',
        d: 'Skor 4 atau lebih di Tebak Istilah',
        ok: lsNum('warbula-istilah-best') >= 4
      },
      {
        i: '⏳',
        n: 'Ahli Waktu',
        d: 'Skor 4 atau lebih di Mana Lebih Dulu',
        ok: lsNum('warbula-lini-best') >= 4
      },
      { i: '🗂', n: 'Penghafal', d: 'Hafal 9 istilah di Kartu Hafalan', ok: kartu >= 9 },
      { i: '🔥', n: 'Rajin Berkunjung', d: 'Berkunjung 3 hari berturut-turut', ok: streak >= 3 },
      {
        i: '🗺',
        n: 'Pemandu Peta',
        d: 'Selesaikan Tur Terpandu sampai perhentian akhir',
        ok: lsNum('warbula-tur') >= 1
      },
      {
        i: '📣',
        n: 'Penyebar Budaya',
        d: 'Bagikan satu kartu, halaman, atau kutipan',
        ok: lsNum('warbula-bagi') >= 1
      },
      { i: '🕰', n: 'Penelusur Waktu', d: 'Buka Lini Masa Ngawi', ok: lsNum('warbula-waktu') >= 1 },
      { i: '🔎', n: 'Pemburu Kata', d: 'Gunakan fitur Cari di buku', ok: lsNum('warbula-cari') >= 1 },
      {
        i: '🌙',
        n: 'Pembaca Malam',
        d: 'Lencana kejutan: temukan sendiri',
        s: 1,
        ok: (() => {
          try {
            return localStorage.getItem('warbula-malam-pernah') === '1';
          } catch {
            return false;
          }
        })()
      },
      { i: '📅', n: 'Sepekan Bersama', d: 'Lencana kejutan: temukan sendiri', s: 1, ok: streak >= 7 },
      {
        i: '🌅',
        n: 'Pembaca Subuh',
        d: 'Lencana kejutan: temukan sendiri',
        s: 1,
        ok: lsNum('warbula-subuh') >= 1
      }
    ];
  }
  (function () {
    const D = $('#badgeDialog');
    let flt = 'all';
    function open() {
      const L = badgeList(),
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
      const nx = nextBadge();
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
                `<li class="${b.ok ? 'on' : 'off'}"${b.ok ? ` data-bi="${k}" tabindex="0" role="button" aria-label="Bagikan lencana ${escape(b.n)}"` : ''}><span class="bg-i" aria-hidden="true">${b.ok ? b.i : '🔒'}</span><strong>${b.ok || !b.s ? escape(b.n) : '???'}</strong><small>${b.ok ? 'Terkumpul ✓ · ketuk untuk bagikan' : escape(b.d)}</small></li>`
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
    book.addEventListener('click', e => {
      if (e.target.closest('[data-badges]')) open();
    });
  })();
  function drawCert(name) {
    const W = 1080,
      H = 1350,
      cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const x = cv.getContext('2d'),
      g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffaf0');
    g.addColorStop(1, '#efe6cf');
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    x.strokeStyle = '#b99150';
    x.lineWidth = 6;
    x.strokeRect(46, 46, W - 92, H - 92);
    x.lineWidth = 2;
    x.strokeRect(70, 70, W - 140, H - 140);
    x.textAlign = 'center';
    x.fillStyle = '#234b3d';
    x.fillRect(70, 70, W - 140, 170);
    x.fillStyle = '#e8d8a8';
    x.font = '600 34px Georgia, serif';
    x.fillText('WARBULA · KEBUDAYAAN NGAWI', W / 2, 140);
    x.font = '700 54px Georgia, serif';
    x.fillText('SERTIFIKAT PENJELAJAH', W / 2, 208);
    x.fillStyle = '#d9a427';
    x.beginPath();
    x.arc(W / 2, 380, 70, 0, 7);
    x.fill();
    x.fillStyle = '#234b3d';
    x.font = '700 70px Arial';
    x.fillText('12', W / 2, 404);
    x.font = '600 26px Arial';
    x.fillText('BAB', W / 2, 440);
    x.fillStyle = '#5b6b5e';
    x.font = 'italic 34px Georgia, serif';
    x.fillText('Dengan bangga diberikan kepada', W / 2, 560);
    let fs = 96;
    x.fillStyle = '#234b3d';
    do {
      x.font = '700 ' + fs + 'px Georgia, serif';
      fs -= 4;
    } while (x.measureText(name).width > W - 220 && fs > 36);
    x.fillText(name, W / 2, 690);
    x.strokeStyle = '#b99150';
    x.lineWidth = 3;
    x.beginPath();
    x.moveTo(220, 725);
    x.lineTo(W - 220, 725);
    x.stroke();
    x.fillStyle = '#3d5448';
    x.font = '34px Georgia, serif';
    ['telah menjelajahi seluruh 12 bab', 'buku saku digital WARBULA:', 'warisan budaya lokal Ngawi.'].forEach(
      (t, k) => x.fillText(t, W / 2, 810 + k * 52)
    );
    {
      const tp = pages.length - 1,
        rd = RD ? [...RD.set].filter(i => i >= 1 && i <= tp).length : 0;
      if (rd > 0) {
        x.fillStyle = '#3d5448';
        x.font = 'italic 30px Georgia, serif';
        x.fillText(
          'Halaman dibaca: ' + rd + ' dari ' + tp + ' (' + Math.round((rd / tp) * 100) + '%)',
          W / 2,
          1020
        );
      }
    }
    x.fillStyle = '#b99150';
    x.font = '600 30px Arial';
    x.fillText(
      new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      W / 2,
      1080
    );
    {
      const got = badgeList().filter(b => b.ok);
      if (got.length) {
        {
          const t = got.map(b => b.i).join(' ');
          let fz = 38;
          do {
            x.font = fz + 'px Arial';
            fz -= 2;
          } while (x.measureText(t).width > 860 && fz > 20);
          x.fillStyle = '#000';
          x.fillText(t, W / 2, 1146);
        }
      }
    }
    x.fillStyle = '#234b3d';
    x.font = '700 30px Arial';
    x.fillText('Mengenal, menghargai, melestarikan.', W / 2, 1210);
    return cv;
  }
  const certIn = document.getElementById('certName');
  let certMode = false;
  function certDraw() {
    const n = (certIn.value || '').trim() || 'Penjelajah Ngawi';
    try {
      localStorage.setItem('warbula-name', certIn.value.trim());
    } catch {}
    const cv = drawCert(n);
    shareText = `Aku sudah menjelajahi 12 bab WARBULA · Kebudayaan Ngawi! Ayo ikut menjelajah.`;
    document.getElementById('shareImg').src = cv.toDataURL('image/png');
    cv.toBlob(b => {
      shareBlob = b;
    });
  }
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-cert]')) return;
    certMode = true;
    try {
      certIn.value = localStorage.getItem('warbula-name') || '';
    } catch {}
    certIn.hidden = false;
    document.getElementById('shareTitle').textContent = 'Sertifikat Penjelajah';
    document.querySelector('#shareDialog .eyebrow').textContent = 'SELAMAT!';
    document.getElementById('shareNote').textContent = 'Ketik namamu, lalu bagikan atau simpan gambarnya.';
    certDraw();
    shareDlg.showModal();
  });
  certIn.addEventListener('input', certDraw);
  shareDlg.addEventListener('close', () => {
    certIn.hidden = true;
    certMode = false;
  });
  const glEntries = pages
    .flatMap((p, i) => (p.kind === 'glossary' ? p.entries.map(e => ({ ...e, pg: i })) : []))
    .filter(e => e.term.length >= 4)
    .sort((x, y) => y.term.length - x.term.length);
  const glTip = document.createElement('div');
  glTip.id = 'glossTip';
  glTip.hidden = true;
  glTip.setAttribute('role', 'status');
  document.body.append(glTip);
  setTimeout(() => {
    const kinds = ['article', 'intro', 'chapter', 'activity', 'districts'];
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    book.querySelectorAll('.book-page').forEach((pg, pi) => {
      if (!kinds.includes(pages[pi] && pages[pi].kind)) return;
      const used = new Set();
      pg.querySelectorAll('p:not(.page-kicker)').forEach(par => {
        const w = document.createTreeWalker(par, NodeFilter.SHOW_TEXT);
        const nodes = [];
        while (w.nextNode()) nodes.push(w.currentNode);
        nodes.forEach(n => {
          if (n.parentElement.closest('button,a,.gloss')) return;
          for (const e of glEntries) {
            if (used.has(e.term)) continue;
            const m = new RegExp('(^|[^\\p{L}])(' + esc(e.term) + ')(?![\\p{L}])', 'iu').exec(n.nodeValue);
            if (!m) continue;
            const at = m.index + m[1].length,
              mid = n.splitText(at);
            mid.splitText(m[2].length);
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'gloss';
            b.dataset.def = e.definition;
            b.dataset.pg = e.pg;
            b.textContent = mid.nodeValue;
            mid.replaceWith(b);
            used.add(e.term);
            return;
          }
        });
      });
    });
  }, 0);
  document.addEventListener(
    'click',
    e => {
      const g = e.target.closest('.gloss');
      if (!g) {
        glTip.hidden = true;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      glTip.innerHTML = `<strong>${escape(g.textContent)}</strong><span>${escape(g.dataset.def)}</span><small>Glosarium · hlm ${g.dataset.pg}</small>`;
      glTip.hidden = false;
      const r = g.getBoundingClientRect(),
        w = Math.min(300, innerWidth - 24);
      glTip.style.width = w + 'px';
      let l = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      glTip.style.left = l + 'px';
      glTip.style.top = '0px';
      const h = glTip.offsetHeight;
      glTip.style.top = (r.bottom + 8 + h > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8) + 'px';
    },
    true
  );
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') glTip.hidden = true;
  });
  const lb = $('#lightbox');
  setTimeout(() => {
    const set = new Set(galleryItems.map(x => x.i + '|' + x.p.image));
    book.querySelectorAll('.book-page').forEach((pg, pi) =>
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
    lbI = (n + galleryItems.length) % galleryItems.length;
    const { p, i } = galleryItems[lbI],
      im = $('#lbImg');
    lb.classList.remove('zoom');
    $('#lbZoom').textContent = 'Perbesar';
    im.src = p.image;
    im.alt = p.imageAlt || p.imageCaption || p.label || '';
    $('#lbCap').textContent = p.imageCaption || p.caption || p.label || '';
    $('#lbMeta').textContent =
      `hlm ${i} · ${lbI + 1} dari ${galleryItems.length}${p.imageCredit ? ' · foto: ' + p.imageCredit : ''}`;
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
    const i = galleryItems[lbI].i;
    lb.close();
    galleryDialog.close();
    go(i, !reduced.matches);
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
    if (!im || im.closest('.cover-art,.cover-logos,.cover-aside') || flip.getState() !== 'read') return;
    const pg = im.closest('.book-page'),
      pi = [...book.querySelectorAll('.book-page')].indexOf(pg),
      k = galleryItems.findIndex(x => x.i === pi && im.getAttribute('src') === x.p.image);
    if (k < 0) return;
    e.preventDefault();
    openLb(k);
  });
  galleryDialog.addEventListener('click', e => {
    const b = e.target.closest('[data-gallery-page]');
    if (b) {
      const k = galleryItems.findIndex(x => x.i === +b.dataset.galleryPage);
      openLb(k < 0 ? 0 : k);
    } else if (e.target === galleryDialog) galleryDialog.close();
  });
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
      const map = pages.find(p => p.kind === 'map');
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
  const videoDialog = $('#videoDialog'),
    videoFrame = $('#videoFrame');
  const videoIds = new Set(pages.filter(p => p.kind === 'video').map(p => p.videoId));
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-video]');
    if (!trigger || !videoIds.has(trigger.dataset.video)) return;
    const id = trigger.dataset.video;
    videoFrame.src = 'https://www.youtube-nocookie.com/embed/' + id;
    $('#videoOriginal').href = 'https://www.youtube.com/watch?v=' + id;
    videoDialog.showModal();
  });
  $('#closeVideo').onclick = () => videoDialog.close();
  videoDialog.addEventListener('close', () => {
    videoFrame.removeAttribute('src');
  });
  $('#openAbout').onclick = () => $('#about').showModal();
  $('#closeAbout').onclick = () => $('#about').close();
  $('#about').onclick = e => {
    if (e.target === $('#about')) {
      const r = $('#about').getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        $('#about').close();
    }
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('#contents').hidden) close();
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && !searchDialog.open) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (
      !$('#contents').hidden ||
      $('#about').open ||
      searchDialog.open ||
      galleryDialog.open ||
      gsD.open ||
      spD.open ||
      lb.open ||
      mapDialog.open ||
      videoDialog.open ||
      /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) ||
      e.target.closest('.book-page button,.book-page a')
    )
      return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    }
  });
  updateQuizSummary();
  render();
  window.__drawCard = drawCard;
  window.__drawCert = drawCert;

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
      wrapText(x, b.n, 860, 2).forEach((l, i) => x.fillText(l, W / 2, 930 + i * 96));
      x.fillStyle = '#cfd9bd';
      x.font = '34px Arial';
      wrapText(x, b.d, 860, 2).forEach((l, i) => x.fillText(l, W / 2, 1060 + i * 48));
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
      const L = badgeList(),
        b = L[k];
      if (!b || !b.ok) return;
      const n = L.filter(q => q.ok).length,
        cv = drawOne(b, n, L.length);
      shareText = `Aku mendapat lencana ${b.n} di WARBULA · Kebudayaan Ngawi! ${n} dari ${L.length} lencana terkumpul.`;
      document.getElementById('shareTitle').textContent = 'Bagikan lencana';
      document.querySelector('#shareDialog .eyebrow').textContent = 'LENCANA';
      document.getElementById('shareImg').src = cv.toDataURL('image/png');
      document.getElementById('shareNote').textContent = '';
      shareBlob = null;
      cv.toBlob(q => {
        shareBlob = q;
      });
      D.close();
      shareDlg.showModal();
    }
    window.__shareBadgeByName = nm => {
      const k = badgeList().findIndex(b => b.n === nm);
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
  /* Sesi 46: Peta Halaman (miniatur semua halaman, per bab) */
  (function () {
    const D = document.getElementById('overviewDialog'),
      G = document.getElementById('ovGrid');
    if (!D || !G) return;
    let built = false,
      sheet = null,
      io = null,
      ro = null;
    function scopedCSS() {
      const out = [];
      const walk = (rules, acc) => {
        for (const r of rules) {
          if (r.type === 1) {
            if (r.selectorText && r.selectorText.includes('#book'))
              acc.push(r.selectorText.split('#book').join('#ovGrid') + '{' + r.style.cssText + '}');
          } else if (r.type === 4) {
            const inner = [];
            walk(r.cssRules, inner);
            if (inner.length) acc.push('@media ' + r.conditionText + '{' + inner.join('') + '}');
          }
        }
      };
      for (const s of document.styleSheets) {
        try {
          walk(s.cssRules, out);
        } catch {}
      }
      return out.join('\n');
    }
    const clean = h =>
      h.replace(/\sid="[^"]*"/g, '').replace(/<img /g, '<img loading="lazy" decoding="async" ');
    const starts = chapters.map(c => c.page - 1).sort((x, y) => x - y);
    function groups() {
      const g = [];
      const first = starts[0] ?? pages.length;
      if (first > 0) g.push({ t: 'Awal buku', a: 0, b: first - 1 });
      chapters
        .slice()
        .sort((x, y) => x.page - y.page)
        .forEach((c, k, arr) => {
          const a = c.page - 1,
            b = (arr[k + 1] ? arr[k + 1].page - 1 : pages.length - 1) - (arr[k + 1] ? 1 : 0);
          g.push({ t: (c.number ? c.number + ' · ' : '') + (c.menuTitle || c.title), a, b: Math.max(a, b) });
        });
      return g;
    }
    function build() {
      if (built) return;
      built = true;
      sheet = document.createElement('style');
      sheet.textContent = scopedCSS();
      document.head.append(sheet);
      G.innerHTML = groups()
        .map(g => {
          let cells = '';
          for (let i = g.a; i <= g.b && i < pages.length; i++)
            cells += `<button type="button" class="ov-thumb" data-ov-go="${i}" aria-label="${i === 0 ? 'Sampul depan' : 'Halaman ' + i}${pages[i].label ? ': ' + escape(pages[i].label) : ''}"><span class="ov-box"><span class="ov-inner" inert data-i="${i}"></span></span><small>${i === 0 ? 'Sampul' : i}</small><i class="ov-flag" hidden></i></button>`;
          return `<section class="ov-group"><h3>${escape(g.t)}</h3><div class="ov-cells">${cells}</div></section>`;
        })
        .join('');
      io = new IntersectionObserver(
        es =>
          es.forEach(e => {
            if (!e.isIntersecting) return;
            const n = e.target;
            if (n.dataset.done) return;
            n.dataset.done = '1';
            const i = +n.dataset.i;
            n.innerHTML = `<article class="page book-page${pages[i].kind === 'cover' ? ' cover' : ''}${pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${clean(renderPage(pages[i], i))}</div></article>`;
            io.unobserve(n);
          }),
        { root: G, rootMargin: '400px 0px' }
      );
      G.querySelectorAll('.ov-inner').forEach(n => io.observe(n));
      ro = new ResizeObserver(() => {
        const b = G.querySelector('.ov-box');
        if (b && b.clientWidth) G.style.setProperty('--s', (b.clientWidth / 480).toFixed(4));
      });
      ro.observe(G);
    }
    function mark() {
      G.querySelectorAll('.ov-thumb').forEach(b => {
        const i = +b.dataset.ovGo,
          f = b.querySelector('.ov-flag');
        b.classList.toggle('here', i === current);
        b.classList.toggle('read', !!RD && RD.set.has(i));
        const bm = saved !== null && i === saved;
        f.hidden = !(i === current || bm);
        f.textContent = i === current ? 'Kamu di sini' : '★ Penanda';
      });
      G.querySelectorAll('.ov-group').forEach(g => {
        const cells = [...g.querySelectorAll('.ov-thumb')],
          n = cells.filter(b => RD && RD.set.has(+b.dataset.ovGo)).length,
          h = g.querySelector('h3');
        let sm = h.querySelector('small');
        if (!sm) {
          sm = document.createElement('small');
          h.append(sm);
        }
        sm.textContent = ' · ' + n + '/' + cells.length + ' dibaca';
      });
      const tot = document.getElementById('ovRead');
      if (tot && RD) {
        const all = pages.length - 1,
          n = [...RD.set].filter(i => i >= 1 && i < pages.length).length;
        tot.textContent = n + ' dari ' + all + ' halaman sudah dibaca';
      }
    }
    function open() {
      build();
      mark();
      if (!D.open) D.showModal();
      requestAnimationFrame(() => {
        const b = G.querySelector('.ov-box');
        if (b && b.clientWidth) G.style.setProperty('--s', (b.clientWidth / 480).toFixed(4));
        G.querySelector('.ov-thumb.here')?.scrollIntoView({ block: 'center' });
      });
    }
    window.__openOverview = open;
    G.addEventListener('click', e => {
      const b = e.target.closest('.ov-thumb');
      if (!b) return;
      const i = +b.dataset.ovGo;
      D.close();
      const c = document.getElementById('contents');
      if (c && !c.hidden) {
        c.hidden = true;
        const s = document.getElementById('shade');
        if (s) s.hidden = true;
      }
      go(i, false);
    });
    document.getElementById('ovClose').onclick = () => D.close();
    D.addEventListener('click', e => {
      if (e.target === D) D.close();
    });
    document.querySelectorAll('#ovSize button').forEach(
      b =>
        (b.onclick = () => {
          G.classList.toggle('big', b.dataset.sz === 'b');
          document
            .querySelectorAll('#ovSize button')
            .forEach(x => x.setAttribute('aria-pressed', String(x === b)));
          requestAnimationFrame(() => {
            const bx = G.querySelector('.ov-box');
            if (bx) G.style.setProperty('--s', (bx.clientWidth / 480).toFixed(4));
          });
        })
    );
    const ob = document.getElementById('openOverview');
    if (ob) ob.onclick = open;
    document.addEventListener('click', e => {
      if (e.target.closest('[data-book-action="overview"]')) open();
    });
    document.addEventListener('keydown', e => {
      if (
        (e.key === 'g' || e.key === 'G') &&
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
  })();
  /* Sesi 50: halaman yang sudah dibaca (lokal, warbula-dibaca) */
  var RD = null;
  function readSync() {
    if (!RD) return;
    const v = visibleIndices().join(',');
    if (RD.v === v) return;
    RD.v = v;
    clearTimeout(RD.tm);
    RD.tm = setTimeout(() => {
      if (visibleIndices().join(',') !== RD.v) return;
      let ch = false;
      visibleIndices().forEach(i => {
        if (i >= 1 && !RD.set.has(i)) {
          RD.set.add(i);
          ch = true;
        }
      });
      if (ch) {
        try {
          localStorage.setItem('warbula-dibaca', JSON.stringify([...RD.set]));
        } catch {}
        updateResume();
      }
    }, 1500);
  }
  (function () {
    let a = [];
    try {
      a = JSON.parse(localStorage.getItem('warbula-dibaca')) || [];
    } catch {}
    RD = { set: new Set(a.filter(Number.isInteger)), v: '', tm: 0 };
    readSync();
  })();
  /* Sesi 51: lanjut ke halaman belum dibaca + hapus riwayat */
  function nextUnread() {
    if (!RD) return false;
    const v = visibleIndices();
    v.forEach(i => {
      if (i >= 1) RD.set.add(i);
    });
    try {
      localStorage.setItem('warbula-dibaca', JSON.stringify([...RD.set]));
    } catch {}
    const from = v[v.length - 1] ?? 0;
    let t = -1;
    for (let k = 1; k < pages.length; k++) {
      const i = (from + k) % pages.length;
      if (i >= 1 && !RD.set.has(i)) {
        t = i;
        break;
      }
    }
    if (t < 0) return false;
    const D = document.getElementById('overviewDialog');
    if (D && D.open) D.close();
    const c = document.getElementById('contents');
    if (c && !c.hidden) {
      c.hidden = true;
      const sh = document.getElementById('shade');
      if (sh) sh.hidden = true;
    }
    go(t, !reduced.matches, true);
    return true;
  }
  (function () {
    const nb = document.getElementById('ovNext'),
      rb = document.getElementById('ovReset'),
      info = document.getElementById('ovRead');
    if (!nb || !rb) return;
    let armed = 0;
    nb.onclick = () => {
      if (!nextUnread() && info) info.textContent = 'Semua halaman sudah dibaca 🎉';
    };
    rb.onclick = () => {
      if (!armed) {
        armed = setTimeout(() => {
          armed = 0;
          rb.textContent = 'Hapus riwayat baca';
        }, 3500);
        rb.textContent = 'Ketuk lagi untuk menghapus';
        return;
      }
      clearTimeout(armed);
      armed = 0;
      rb.textContent = 'Hapus riwayat baca';
      RD.set = new Set();
      RD.v = '';
      try {
        localStorage.removeItem('warbula-dibaca');
      } catch {}
      window.__openOverview && window.__openOverview();
    };
    document.addEventListener('keydown', e => {
      if (
        (e.key === 'n' || e.key === 'N') &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault();
        nextUnread();
      }
    });
  })();
  /* Sesi 53: tombol Belum dibaca di bilah alat */
  (function () {
    const b = document.getElementById('unreadButton');
    if (!b) return;
    const sp = b.querySelector('span'),
      txt = sp.textContent;
    let tm = 0;
    b.onclick = () => {
      if (nextUnread()) return;
      sp.textContent = 'Semua dibaca 🎉';
      clearTimeout(tm);
      tm = setTimeout(() => {
        sp.textContent = txt;
      }, 2600);
    };
  })();
  /* Sesi 48: Jejak Baca (kembali ke halaman sebelum lompat jauh) */
  var TR = null;
  function trailTitle(i) {
    const h = book.querySelectorAll('.book-page')[i]?.querySelector('.page-body h2'),
      r = chapterRange(i);
    const t = ((h && h.innerHTML) || '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
    return { ch: (r.number ? 'Bab ' + r.number + ' · ' : '') + r.title, t: t || r.title };
  }
  function trailNote(target) {
    if (!TR) return;
    const solo = flip.getOrientation() === 'portrait' || current === 0 || current === pages.length - 1,
      left = solo ? current : current % 2 === 0 ? current - 1 : current,
      vis = solo ? [current] : [left, left + 1],
      from = vis[0];
    if (from === undefined || from < 3 || target === from || vis.includes(target)) return;
    if (Math.abs(target - from) < 3) return;
    const now = Date.now();
    if (now - TR.t < 1200) {
      TR.t = now;
      return;
    }
    TR.t = now;
    TR.list = TR.list.filter(e => e.i !== from);
    TR.list.push({ i: from });
    if (TR.list.length > 6) TR.list.shift();
  }
  function trailSync() {
    if (!TR) return;
    const vis = visibleIndices();
    TR.list = TR.list.filter(e => !vis.includes(e.i));
    const el = TR.el,
      top = TR.list[TR.list.length - 1];
    el.hidden = !top;
    if (!top) {
      TR.shut && TR.shut();
      return;
    }
    const m = trailTitle(top.i);
    TR.lb.textContent = 'Kembali ke hlm ' + top.i;
    TR.sub.textContent = m.t;
    TR.n.textContent = TR.list.length > 1 ? String(TR.list.length) : '';
    TR.n.hidden = TR.list.length < 2;
    TR.back.setAttribute(
      'aria-label',
      'Kembali ke halaman ' +
        top.i +
        ', ' +
        m.ch +
        (TR.list.length > 1 ? '. Ada ' + (TR.list.length - 1) + ' halaman lain di jejak.' : '')
    );
    TR.back.title = 'Kembali ke halaman ' + top.i + ' (tombol B)';
    const many = TR.list.length > 1;
    TR.more.hidden = !many;
    if (!many) TR.shut();
    TR.ul.innerHTML = TR.list
      .slice()
      .reverse()
      .map(e => {
        const m = trailTitle(e.i);
        return (
          '<li><button type="button" data-i="' +
          e.i +
          '"><b>hlm ' +
          e.i +
          '</b><span>' +
          m.t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) +
          '</span><small>' +
          m.ch.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]) +
          '</small></button></li>'
        );
      })
      .join('');
  }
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
    TR = {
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
      const top = TR.list.pop();
      if (!top) return;
      TR.t = 0;
      go(top.i, !reduced.matches, true);
    };
    TR.back.onclick = back;
    el.querySelector('.tp-x').onclick = () => {
      TR.list = [];
      trailSync();
    };
    const shut = () => {
      ul.hidden = true;
      TR.more.setAttribute('aria-expanded', 'false');
      TR.more.textContent = '▴';
    };
    TR.shut = shut;
    TR.more.onclick = () => {
      const o = ul.hidden;
      ul.hidden = !o;
      TR.more.setAttribute('aria-expanded', String(o));
      TR.more.textContent = o ? '▾' : '▴';
    };
    ul.addEventListener('click', e => {
      const b = e.target.closest('button[data-i]');
      if (!b) return;
      const i = +b.dataset.i;
      TR.list = TR.list.filter(x => x.i !== i);
      shut();
      TR.t = 0;
      go(i, !reduced.matches, true);
    });
    document.addEventListener('click', e => {
      if (!ul.hidden && !e.target.closest('.trail-list,.tp-more')) shut();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !ul.hidden) {
        shut();
        TR.more.focus();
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
        TR.list.length
      ) {
        e.preventDefault();
        back();
      }
    });
    trailSync();
  })();
  /* Sesi 44: jam baca */
  (function () {
    const t = () => {
      const h = new Date().getHours();
      if (h >= 4 && h < 7)
        try {
          localStorage.setItem('warbula-subuh', '1');
        } catch {}
    };
    t();
    setInterval(t, 60000);
  })();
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
      T.innerHTML = `<button type="button" class="bt-open"><span class="bt-i" aria-hidden="true">${b.i}</span><span><small>Lencana baru terbuka!</small><strong>${escape(b.n)}</strong></span></button><button type="button" class="bt-share" aria-label="Bagikan lencana ${escape(b.n)}" title="Bagikan"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg></button>`;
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
      const L = badgeList(),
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
      const L = badgeList(),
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
        shareText = `Aku mengumpulkan ${d.n} dari ${d.t} lencana di WARBULA. Ayo jelajahi kebudayaan Ngawi!`;
        document.getElementById('shareTitle').textContent = 'Bagikan koleksi lencana';
        document.querySelector('#shareDialog .eyebrow').textContent = 'KOLEKSI LENCANA';
        document.getElementById('shareImg').src = d.cv.toDataURL('image/png');
        document.getElementById('shareNote').textContent = '';
        shareBlob = null;
        d.cv.toBlob(b => {
          shareBlob = b;
        });
        D.close();
        shareDlg.showModal();
      });
  })();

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
      const i = Math.max(0, Math.min(pages.length - 1, activeRange.start + +S.value - 1));
      if (i !== last) {
        last = i;
        inner.innerHTML = `<article class="page book-page${pages[i].kind === 'cover' ? ' cover' : ''}${pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${renderPage(
          pages[i],
          i
        )
          .replace(/\sid="[^"]*"/g, '')
          .replace(/<img /g, '<img decoding="async" ')}</div></article>`;
        capB.textContent = i === 0 ? 'Sampul' : 'Halaman ' + i;
        const h = (pages[i].label || '').toString();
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
        inner.innerHTML = `<article class="page book-page${pages[i].kind === 'cover' ? ' cover' : ''}${pages[i].kind === 'title' ? ' titlepage' : ''}"><div class="page-content">${renderPage(
          pages[i],
          i
        )
          .replace(/\sid="[^"]*"/g, '')
          .replace(/<img /g, '<img decoding="async" ')}</div></article>`;
        capB.textContent = i === 0 ? 'Sampul' : 'Halaman ' + i;
        capS.textContent = (pages[i].label || '').toString();
      }
    }
    /* Sesi 64: Tab Pembatas Bab (indeks jempol di tepi atas buku) */
    var tabEls = null;
    window.__rb = {
      c: () => chapters,
      p: () => pages,
      t: () => tabEls,
      rd: () => (typeof RD !== 'undefined' ? RD : null),
      r: q => renderPage(pages[q], q)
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
      rail.innerHTML = chapters
        .filter(c => c.number)
        .map(c => {
          if (!(c.group in gk)) gk[c.group] = gi++ % 4;
          const t = c.menuTitle || c.title;
          return `<button type="button" class="bab-tab" data-g="${gk[c.group]}" data-page="${c.page}" aria-label="Bab ${c.number}: ${escape(t)}"><b>${c.number}</b><span>${escape(t)}</span></button>`;
        })
        .join('');
      chapters
        .filter(c => !c.number && ['Glosarium', 'Daftar pustaka', 'Penutup'].includes(c.title))
        .forEach(c =>
          rail.insertAdjacentHTML(
            'beforeend',
            `<button type="button" class="bab-tab extra" data-g="4" data-page="${c.page}" aria-label="${escape(c.title)}"><b>${c.title === 'Glosarium' ? 'Ab' : c.title === 'Penutup' ? '✦' : 'Pu'}</b><span>${escape(c.title)}</span></button>`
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
      const cn = tabEls.map(el => chapters.find(c => c.page === +el.dataset.page));
      let act = -1;
      tabEls.forEach((el, k) => {
        const s = cn[k].page - 1,
          i = chapters.indexOf(cn[k]),
          e = chapters[i + 1]?.page - 1 || pages.length;
        const on = visible.some(n => n >= s && n < e);
        el.classList.toggle('on', on);
        el.classList.toggle('done', !!stamps && stamps.has(cn[k].number));
        {
          const ci = chapters.indexOf(cn[k]),
            s0 = Math.max(1, cn[k].page - 1),
            e0 = chapters[ci + 1]?.page - 1 || pages.length;
          let tot = Math.max(1, e0 - s0),
            rd = 0;
          for (let q = s0; q < e0; q++) if (RD && RD.set.has(q)) rd++;
          el.style.setProperty('--rd', Math.round((rd / tot) * 100) + '%');
        }
        if (on) {
          act = k;
          el.setAttribute('aria-current', 'true');
        } else el.removeAttribute('aria-current');
      });
      tabEls.forEach(el => el.classList.remove('nudge'));
      if (act >= 0 && act < tabEls.length - 1) {
        const ci = chapters.indexOf(cn[act]),
          e0 = chapters[ci + 1]?.page - 1 || pages.length;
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
            behavior: reduced.matches ? 'auto' : 'smooth'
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
            pages.length - 1,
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
            go(it.i, false);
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
      sb.hidden = qBtn.hidden;
      if (qBtn.hidden) return;
      const w = sb.offsetWidth || 96,
        r = qBtn.offsetLeft + qBtn.offsetWidth + 6;
      sb.style.top = qBtn.style.top;
      sb.style.left = (r + w < innerWidth - 6 ? r : Math.max(6, qBtn.offsetLeft - w - 6)) + 'px';
    }
    new MutationObserver(place).observe(qBtn, { attributes: true, attributeFilter: ['hidden', 'style'] });
    sb.addEventListener('pointerdown', e => e.preventDefault());
    sb.addEventListener('click', () => {
      if (!quoteText) return;
      ld();
      const d = pageInfo(quotePage),
        i = [...book.querySelectorAll('.book-page')].indexOf(quotePage);
      const dup = L.some(x => x.t === quoteText);
      if (!dup) {
        L.push({ t: quoteText, n: d.num, i: i < 0 ? d.idx : i, ti: d.title, w: Date.now() });
        if (L.length > 100) L = L.slice(-100);
        st();
      }
      qBtn.hidden = true;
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
  window.__siap = true;
  document.dispatchEvent(new Event('warbula:siap'));
}
