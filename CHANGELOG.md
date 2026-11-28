# CHANGELOG WARBULA (Buku Navigasi Kebudayaan Ngawi)

Pola kerja: tiap sesi = lihat situs dulu, satu perubahan besar, selalu rilis, lalu terbitkan sebagai artifact.
Artifact akun A (sesi 1-7, 13-15): https://claude.ai/artifact/U4GBKTinZsMzeY9MHGCHfH (versi 11 = kondisi sesi 15, satu file mandiri)
Artifact akun B (sesi 8-12): https://claude.ai/artifact/7tBqMpnQaLiAL8GLm1t4WX (tidak bisa diperbarui dari akun A, dan sebaliknya)

## Sebelum sesi 1: audit
- Bug: app.js memakai variabel `turning` yang tidak didefinisikan, buku kosong. Diperbaiki memakai flip.getState().
- Temuan: 7 PDF sumber tidak ada di ZIP asli; PASANG-WARBULA.bat disebut tapi tidak ada; 12 file menu-icons/*.jpg tidak dirujuk (yang .png dipakai menu); PETUNJUK-GITHUB-PAGES.md menyebut 32 halaman dan ZIP ekspor yang tidak ada.
- Sampul: tombol besar "Mulai Jelajah" menuju Menu Utama.

## Sesi 1: Paspor Jelajah
- Cap bab saat halaman terakhir bab tercapai (localStorage `warbula-stamps`), centang di menu, bar kemajuan.
- Tombol Lanjut di akhir bab berubah jadi "Bab berikut" dan membuka bab berikutnya.

## Sesi 2: Mode Layar Pas
- Buku dipaskan ke tinggi jendela di desktop (tidak perlu menggulir di 1366x768), judul dibuang di layar pendek.
- Kicker halaman tidak tertimpa daun; tombol "Pilih bab" Pengantar tidak terpotong.

## Sesi 3: Kartu Hasil Penjelajah (kuis)
- Cincin skor + gelar (Pelestari Warisan / Penjelajah Mahir / Penjelajah Muda / Mari Jelajah Lagi).
- Lencana per soal (Benar / Baca ulang), jawaban benar-salah ditandai setelah Periksa. Halaman hasil dirapatkan agar muat.

## Sesi 4: Peta Jelajah
- 19 kecamatan bisa diketuk; penanda bab (03/05 Kedunggalar, 04 Ngawi, 07 Paron, 08 Kasreman) hanya untuk kecamatan yang disebut teks buku. Radjiman dan Orek-Orek belum punya lokasi di naskah.

## Sesi 5: Dengarkan
- Tombol di bilah atas memakai Web Speech API (id-ID), membacakan halaman lalu berpindah otomatis sampai akhir bab. Diuji dengan suara tiruan; suara asli belum diuji.

## Sesi 6: Tur Terpandu
- Tur 5 perhentian di peta mengikuti urutan bab, garis rute SVG, kartu perhentian dengan tombol Buka bab/Sebelumnya/Berikutnya, tanda "sudah dibaca" dari paspor.

## Sesi 7: Cari di seluruh buku
- Tombol "Cari" di bawah buku (atau tekan "/"): pencarian instan tanpa peduli huruf besar/kecil dan aksen, semua kata harus cocok, cuplikan dengan kata disorot, urut berdasarkan jumlah kemunculan.
- Mengetuk hasil membuka halaman dan menyorot kata di halaman itu selama 9 detik. Nomor "hlm" memakai nomor cetak halaman (indeks, sampul = 0).
- Kuis, sampul, belakang, dan daftar pustaka tidak diindeks. Panah keyboard tidak membalik halaman saat dialog cari terbuka.

## Sesi 8: Mode Baca Malam
- Tombol bulan di bilah atas membalik buku, daftar isi, dialog, dan footer ke tema gelap hangat (filter invert+sepia). Foto, peta, dan sampul dikembalikan ke warna asli; judul sampul dikembalikan agar tetap terbaca.
- Pilihan disimpan (localStorage `warbula-malam`); kunjungan pertama mengikuti prefers-color-scheme perangkat. theme-color ikut berubah.
- Diuji HP 390x780 dan desktop 1366x768: tanpa error JS, tombol menyala/mati, tersimpan.
- Build artifact berubah: build_single.py membuat SATU file HTML mandiri (aset di-inline, gambar besar dikecilkan ke WebP ~1100px, 3,2 MB). Pakai ini, bukan build_publish.py (versi lama bergantung pada folder assets yang tidak ikut terbit).
- Belum diperiksa: teks kuis dan dialog peta/cari di mode malam secara visual; suara asli Dengarkan.

## Sesi 9: Kuis tersimpan + Rekor Terbaik
- Jawaban, hasil periksa, dan skor kuis disimpan (localStorage `warbula-quiz`) dan dipulihkan saat dibuka lagi: pilihan, tanda benar/salah, penjelasan, cincin skor, gelar. Pemulihan tampilan ditunda (setTimeout 0) karena kartu kuis dibuat setelah kode kuis berjalan.
- Rekor terbaik (`warbula-quiz-best`) hanya dihitung saat semua soal sudah diperiksa; tetap ada setelah "Ulangi latihan". Tampil sebagai "★ Rekor terbaikmu" di kartu hasil.
- Diuji: jawab 8 soal, muat ulang, pulih (8 pilihan, 2 salah ditandai), reset mengosongkan jawaban tapi rekor tetap. Mode malam pada halaman kuis diperiksa: terbaca baik. Cache: menu-23.

## Sesi 10: Kartu Penjelajah (bagikan hasil kuis)
- Setelah semua soal diperiksa, kartu hasil menampilkan tombol "Bagikan kartu ↗". Kartu 1080x1350 digambar di canvas (cincin skor, gelar, cap bab, rekor) tanpa aset gambar.
- Dialog #shareDialog: tombol Bagikan memakai Web Share (file PNG bila didukung, lalu teks); jika tidak ada, teks disalin dan pengguna menekan lama gambar untuk menyimpan.
- Diuji HP dan desktop: tombol hanya muncul setelah selesai, kartu terbentuk, tanpa error. Web Share asli belum diuji (headless tidak mendukung). Cache: menu-24.

## Sesi 11: Bagikan Halaman
- Tombol "Bagikan" di bawah buku (sebelum Cari) membuat kartu 1080x1350 dari halaman yang sedang tampak: label bab, judul (h2), kutipan paragraf pertama dari naskah (maks 230 huruf, dipotong di batas kata), nomor halaman cetak. Hanya teks isi buku; tidak ada yang dikarang. Memakai #shareDialog dari sesi 10 (judul dialog menyesuaikan).
- Halaman dideteksi dari elemen .book-page yang benar-benar terlihat di dalam buku (seenPage), bukan dari indeks, karena indeks sempat bergeser satu dari nomor cetak. Pada desktop yang dipakai halaman kiri.
- Diuji HP dan desktop: dialog terbuka, nomor halaman kartu = folio di layar (9), tanpa error JS; dialog bagikan di mode malam terbaca baik. Web Share asli belum diuji. Cache: menu-25.

## Sesi 12: Bagikan Kutipan terpilih
- Pembaca menyorot teks di halaman buku (min. 15 huruf, di luar kuis/folio/navigasi) lalu muncul tombol melayang "❝ Bagikan kutipan" di atas sorotan (turun ke bawah bila tak cukup ruang). Memakai selectionchange (jeda 160 ms), jadi jalan juga untuk pilihan teks di HP.
- Klik tombol membuat kartu (drawPageCard dari sesi 11) berisi kutipan bertanda kutip (maks 320 huruf), judul, label bab, nomor halaman cetak dari halaman tempat teks dipilih; teks bagikan memuat kutipan + judul + hlm. Dialog #shareDialog dipakai ulang (judul "Bagikan kutipan").
- Diperiksa juga (utang sesi 8): dialog peta dan cari di mode malam terbaca baik, tidak ada perbaikan diperlukan.
- Diuji HP dan desktop dengan seleksi terprogram: tombol muncul/hilang, dialog terbuka, tanpa error JS. Belum diuji: sorotan dengan jari/mouse sungguhan (di desktop seret mouse bisa bersaing dengan gestur balik halaman), Web Share asli. Cache: menu-26.

## Sesi 13: Rute Jelajah (bab berikutnya di Menu Utama)
- Menu Utama menghitung bab pertama yang belum dicap. Petaknya diberi cincin emas berdenyut dan lencana "Mulai di sini" (belum ada cap) atau "Berikutnya".
- Baris paspor kini memuat tombol "Mulai: Bab 01 →" / "Lanjut: Bab 05 →" yang langsung membuka bab itu; hilang saat paspor penuh. Teks paspor dipendekkan ("Paspor · 4 dari 12 bab") agar muat satu baris.
- Diuji HP dan desktop: kunjungan baru (Bab 01), cap 01-04 (Bab 05), tombol membuka Bab 05, tanpa error JS. Build satu file diuji lewat file:// (12 gambar menu muncul). Cache: menu-27.
- Belum diuji: tampilan lencana di mode malam secara visual.
- Catatan: ZIP sesi 1-7 dari akun A dan sesi 8-12 dari akun B bertemu di sini; folder ini adalah yang terbaru (mencakup sesi 1-13).

## Sesi 14: Sampul desktop berisi (Di dalam buku + Mulai cepat)
- Utang sesi 13 dicek: lencana "Berikutnya" dan tombol Lanjut terbaca baik di mode malam; seret mouse untuk menyorot teks di desktop TIDAK membalik halaman dan memunculkan "Bagikan kutipan" (tidak ada bentrok gestur).
- Saat sampul tertutup di layar >= 1100 px, dua panel muncul di kiri-kanan sampul. Kiri "Di dalam buku": 12 bab, peta 19 kecamatan, kuis 8 soal (jumlah dihitung dari data), bisa dibacakan. Kanan "Mulai cepat": tombol Tur peta Ngawi (membuka peta dan memulai tur), Uji pengetahuan (langsung ke halaman kuis), Cari di buku.
- Panel disembunyikan di HP, saat sampul dibuka, dan bila ruang samping < 190 px. Posisi dihitung dari lebar buku (updateCoverAside, juga saat resize).
- Bug yang ditangkap tes: coverScene dipakai render() sebelum dideklarasikan (TDZ); deklarasi dipindah ke awal.
- Diuji 1366x768, 1920x1080, 1100x700 (panel tampil), 390x780 (tersembunyi); ketiga pintasan berfungsi; tanpa error JS. Mode malam untuk panel belum dicek visual. Cache: menu-28.

## Sesi 15: Galeri Jelajah
- Utang sesi 14 dicek: panel sampul terbaca baik di mode malam. Teks kecil di atas judul halaman (kicker) masih terbaca walau dekat daun; tidak diubah.
- Tombol "Galeri" di bawah buku (sebelum Cari) membuka dialog kisi 13 foto dari halaman buku (kecuali sampul dan maskot Pengantar): 3 kolom desktop, 2 kolom HP. Tiap kartu memuat foto, keterangan (imageCaption, atau caption untuk peta), nomor halaman cetak, dan kredit foto bila ada (mis. YT Arty).
- Ketuk kartu menutup galeri dan membuka halaman fotonya. Panah keyboard tidak membalik halaman saat galeri terbuka.
- Diuji HP dan desktop: 13 foto termuat, ketuk kartu ke-5 membuka Bab 04, tanpa error JS. Mode malam untuk galeri belum dicek visual. Cache: menu-29.

## Sesi 16: Lightbox Galeri (perbesar foto)
- Mengetuk kartu di Galeri kini membuka lightbox gelap berisi foto besar, keterangan, nomor halaman, kredit foto, dan "n dari 13". Tombol ‹ › (juga panah keyboard dan geser jari) berpindah antarfoto; tombol Perbesar/ketuk foto memperbesar 2,2x dan bisa digulir; tombol emas "Buka halaman →" menutup galeri dan membuka halaman foto itu (perilaku lama kartu pindah ke sini).
- Panah keyboard tidak membalik buku saat lightbox terbuka. Cache: menu-30.
- Diuji HP 390x780 dan desktop 1366x768 (buka, berikutnya, zoom, buka halaman), tanpa error JS. Belum diuji: pinch-zoom jari asli, lightbox di mode malam (tema gelap sendiri, seharusnya aman), Web Share asli, sorotan teks jari asli.

## Sesi 17: Lanjutkan membaca
- Halaman terakhir yang dibaca (hlm 3 sampai sebelum belakang) disimpan di localStorage `warbula-last`. Saat sampul tampil dan ada progres, muncul tombol "↺ Lanjutkan · hlm N · label bab" di bawah "Mulai Jelajah"; satu ketukan membuka halaman itu. Tidak muncul pada kunjungan pertama.
- Diuji HP 390x780 dan desktop 1366x768: kunjungan baru (tanpa tombol), progres hlm 9 (tombol benar, membuka hlm 9), tanpa error JS. Cache: menu-31.
- Catatan: gaya tombol di sampul masih mengikuti gaya tombol utama (hijau, lebar); bisa dipercantik. Belum diuji: mode malam untuk tombol ini, pinch-zoom lightbox jari asli.

## Sesi 18: Acak (fakta kejutan dari buku)
- Tombol "Acak" di bawah buku (setelah Galeri) membuka dialog berisi satu halaman artikel acak: label bab, judul, foto, teks, dan catatan (note) dari content.js; tombol "↻ Acak lagi" (tidak mengulang yang sama berturut-turut) dan "Buka halaman →". Hanya isi naskah, tidak ada yang dikarang.
- Panah keyboard tidak membalik buku saat dialog terbuka. Cache: menu-32.
- Diuji HP 390x780 dan desktop 1366x768: dialog terbuka, acak lagi berganti, buka halaman menutup dialog, tanpa error JS. Belum diuji: dialog Acak di mode malam secara visual; baris tombol HP kini 5 tombol (membungkus ke 2 baris), mungkin perlu dirapikan.

## Sesi 19: Bilah alat HP yang rapi
- Di HP (<= 600 px) lima tombol di bawah buku (Bagikan, Galeri, Acak, Cari, Layar penuh) kini satu baris grid 5 kolom, ikon di atas label, tinggi 54 px, mudah diketuk. Sebelumnya membungkus ke dua baris.
- Utang sesi 18 dicek: dialog Acak di mode malam terbaca baik. Diuji HP 390x780 (Menu Utama + dialog Acak), tanpa error JS. Cache: menu-33.
- Belum diuji: desktop setelah perubahan ini (aturan hanya untuk <= 600 px, seharusnya tak berubah), tombol Lanjutkan di mode malam, pinch-zoom lightbox jari asli, Web Share asli.

## Sesi 20: Tebak Foto (mini-game dari Galeri)
- Di dialog Galeri ada tombol "🎯 Main Tebak Foto": 5 soal acak, tiap soal menampilkan satu foto buku dan 3 pilihan keterangan (imageCaption/caption dari naskah; dua pengecoh diambil dari foto lain). Jawaban ditandai hijau/merah, umpan balik menyebut nomor halaman foto, tombol "Buka halaman" membuka halaman itu. Akhir: skor x dari 5, pesan singkat, tombol "↻ Main lagi". Tidak ada fakta baru.
- Panah keyboard tidak membalik buku saat dialog terbuka. Cache: menu-34.
- Diuji HP 390x780 dan desktop 1366x768: 5 soal sampai hasil, main lagi memulai soal 1, tanpa error JS. Belum diuji: Tebak Foto di mode malam; pilihan yang dinonaktifkan tampak agak pudar (bisa dipertegas).
- Catatan: keterangan beberapa foto mirip (mis. dua foto Sendang Tawun) sehingga pengecoh bisa membingungkan; bisa dipilih pengecoh dari bab lain.

## Sesi 21: Sertifikat Penjelajah
- Saat paspor penuh (12 dari 12 cap), baris paspor di Menu Utama menampilkan tombol emas berdenyut "🏅 Ambil Sertifikat" (hilang selama belum penuh). Membuka #shareDialog dengan kolom nama (disimpan di `warbula-name`, kartu digambar ulang tiap ketikan; kosong = "Penjelajah Ngawi"). Kartu canvas 1080x1350: judul, lencana 12 BAB, nama, teks "telah menjelajahi seluruh 12 bab", tanggal hari itu (id-ID), semboyan. Tombol Bagikan memakai alur sesi 10 (Web Share/salin teks).
- Kolom nama disembunyikan lagi saat dialog ditutup, sehingga kartu hasil kuis, halaman, dan kutipan tak terpengaruh. Cache: menu-35.
- Diuji HP 390x780 dan desktop 1366x768: kunjungan baru tanpa tombol, paspor penuh memunculkan tombol, dialog + nama tampil, tanpa error JS. Belum diuji: Web Share asli, sertifikat dengan nama sangat panjang secara visual (ukuran huruf mengecil otomatis), tombol sertifikat di mode malam.
- Utang lama: Tebak Foto (pengecoh dari bab lain, pilihan nonaktif pudar, mode malam).

## Sesi 22: Tebak Foto lebih adil + Rekor
- Pengecoh kini diutamakan dari bab lain (kunci bab = angka awal label), baru bab sama bila kurang, sehingga foto mirip tidak membingungkan. Hasil akhir menampilkan "★ Rekor terbaikmu: n dari 5" (localStorage `warbula-tebak-best`, tetap ada setelah main lagi) dan pesan singkat. Pilihan yang dinonaktifkan tidak lagi pudar (hanya yang tak dipilih sedikit redup).
- Utang sesi 20-21 dicek: Tebak Foto di mode malam terbaca baik. Diuji HP (mode malam) dan desktop, tanpa error JS. Cache: menu-36.
- Belum diuji: tombol sertifikat di mode malam, nama sertifikat sangat panjang, Web Share asli, pinch-zoom lightbox jari asli.
- Aturan tanpa login tetap berlaku (lihat HANDOFF-PROMPT.md).

## Sesi 23: Putar Foto (slideshow di lightbox)
- Lightbox Galeri punya tombol "▶ Putar": foto berganti otomatis tiap 5 detik berikut keterangan, kredit, dan nomor halaman; "❚❚ Jeda" menghentikan. Berhenti sendiri saat lightbox ditutup atau saat Perbesar ditekan; ‹ › mengulang hitungan 5 detik. Berguna untuk dipajang di kelas atau pameran tanpa login.
- Utang sesi 21-22 dicek: sertifikat di mode malam terbaca baik; nama panjang (maks 40 huruf) mengecil otomatis dan tetap muat. Diuji HP dan desktop (putar maju, jeda menahan), tanpa error JS. Cache: menu-37.
- Belum diuji: pinch-zoom jari asli, Web Share asli, suara asli Dengarkan.

## Sesi 24: Ketuk foto di halaman untuk memperbesar
- 13 foto di halaman buku (yang sama dengan Galeri) kini bisa diketuk langsung: membuka lightbox pada foto itu (zoom, geser ‹ ›, Putar, Buka halaman). Kursor zoom-in dan tooltip "Ketuk untuk memperbesar". Tidak aktif untuk sampul, logo, maskot, atau saat halaman sedang membalik (flip.getState()!=='read').
- Diuji HP 390x780 dan desktop 1366x768: 13 foto bertanda, Bab 03 dibuka, ketuk foto membuka lightbox "hlm 9 · 3 dari 13", tanpa error JS. Cache: menu-38.
- Belum diuji: bentrok dengan gestur balik halaman pada jari/mouse asli (klik hanya dihitung bila tidak sedang membalik), pinch-zoom asli, Web Share asli.

## Sesi 25: Istilah bergaris emas (glosarium di dalam teks)
- Istilah dari halaman Glosarium (>= 4 huruf, 18 istilah unik terpasang) otomatis diberi garis putus-putus emas di paragraf artikel, intro, bab, aktivitas, kecamatan (kemunculan pertama per halaman, tanpa membedakan huruf besar/kecil, tidak menyentuh tombol/tautan). Ketuk = kartu kecil berisi istilah, definisi dari naskah, dan nomor halaman glosarium; ketuk di luar atau Esc menutup. Definisi hanya dari content.js, tidak dikarang.
- Pemasangan memecah simpul teks lewat DOM (setTimeout 0 setelah buku dibuat); kata tetap terbaca di pencarian dan Dengarkan karena teks tak berubah. Cache: menu-39.
- Diuji HP 390x780 dan desktop 1366x768: 39 pemasangan, ketuk "Kecamatan" memunculkan kartu (hlm 52), tanpa error JS. Belum diuji: kartu istilah di mode malam, sorotan hasil Cari pada istilah yang terbungkus, Dengarkan asli, bentrok ketukan dengan gestur balik halaman jari asli.

## Sesi 26: Tebak Istilah
- Dialog Acak punya tombol "🎯 Tebak Istilah". Memakai ulang dialog Tebak Foto dengan mode 't': 5 soal acak, tiap soal menampilkan definisi dari Glosarium dan 3 pilihan istilah (dua pengecoh dari istilah lain). Jawaban hijau/merah, umpan balik menyebut halaman Glosarium, tombol Buka halaman, skor akhir, "↻ Main lagi", rekor sendiri (`warbula-istilah-best`, terpisah dari rekor Tebak Foto). Mode Tebak Foto tetap berjalan (mode ditandai gsM).
- Utang sesi 25 dicek: kartu istilah dan Tebak Istilah terbaca baik di mode malam; sorotan Cari bekerja per kata sehingga istilah terbungkus tidak mengganggu. Diuji HP (mode malam) dan desktop: 5 soal sampai hasil, main lagi, lalu Tebak Foto masih normal, tanpa error JS. Cache: menu-40.
- Belum diuji: Web Share asli, pinch-zoom asli, suara asli Dengarkan.

## Sesi 27: Lini Masa Ngawi
- Tombol "Lini masa" di bawah buku (sebelum Cari) membuka dialog garis waktu vertikal berisi 11 peristiwa yang tanggalnya disebut di naskah, urut kronologis (7 Juli 1358 sampai 20 November 1991). Tiap peristiwa memuat tanggal, judul singkat, kalimat dari naskah, label bab + nomor halaman, dan tombol "Buka halaman →" yang menutup dialog dan membuka halaman itu. Tidak ada fakta baru; pembangunan monumen ditulis 1973-1975 (tanggal peresmian 23/28 Oktober 1975 yang berbeda antarsumber sengaja tidak dipakai).
- Bilah alat HP kini 6 kolom (Bagikan, Galeri, Acak, Lini masa, Cari, Layar penuh), font label 9,5 px. Cache: menu-41.
- Diuji HP 390x780 dan desktop 1366x768: 11 peristiwa, tombol ke-3 membuka Bab 03 (hlm 10), mode malam terbaca baik, tanpa error JS.
- Belum diuji: Web Share asli, pinch-zoom asli, suara asli Dengarkan. Ide lanjutan: pintasan Lini masa di panel "Mulai cepat" sampul desktop.

## Sesi 28: Mana Lebih Dulu (kuis urutan waktu)
- Di dialog Lini Masa ada tombol "🎯 Main Mana Lebih Dulu": 5 soal acak, tiap soal dua peristiwa dari Lini Masa (selisih waktu >= 5 tahun), pembaca memilih yang lebih dulu. Umpan balik menyebut kedua tanggal dan halaman peristiwa yang lebih dulu; tombol Buka halaman, skor akhir, "↻ Main lagi", rekor sendiri (`warbula-lini-best`). Memakai ulang dialog Tebak Foto/Istilah dengan mode 'w'; kedua mode lama diuji tetap normal. Tanpa fakta baru.
- Panel "Mulai cepat" di sampul desktop kini punya pintasan "Lini masa" (membuka dialog Lini Masa). Pesan skor rendah kini menyesuaikan mode. Ikon Lini masa diberi gaya agar tampil benar di desktop. Cache: menu-42.
- Diuji HP 390x780 dan desktop 1366x768: 5 soal sampai hasil, main lagi, Tebak Foto masih normal, pintasan sampul membuka Lini Masa, tanpa error JS.
- Mode malam untuk kuis ini diperiksa dan terbaca baik. Belum diuji: Web Share asli, pinch-zoom asli, suara asli Dengarkan.

## Sesi 29: Istilah Hari Ini + rangkaian hari
- Sekali per hari, setelah muat (jeda 1,4 dtk, hanya bila tak ada dialog terbuka), muncul kartu melayang di bawah layar: "Istilah hari ini" (istilah + definisi dari Glosarium di content.js, dipilih per tanggal: hari ke-N mod jumlah istilah, jadi semua pembaca melihat istilah sama pada hari yang sama), penanda "🔥 N hari berturut-turut" (mulai 2 hari; kunjungan pertama "Selamat datang", kunjungan kembali "Selamat datang kembali"), tombol "Buka Glosarium →" dan "Tutup". Hilang sendiri setelah 16 detik. Tidak mengubah tata letak halaman buku.
- Data lokal: `warbula-streak` ({d:'YYYY-MM-DD', n}) dan `warbula-hari` (tanggal kartu terakhir tampil). Tanpa login, tanpa server. Tidak ada fakta baru.
- Diuji HP 390x780 dan desktop 1366x768: kunjungan baru, rangkaian 3 hari (simulasi kemarin n=2), muat ulang di hari sama tidak memunculkan lagi, Buka Glosarium membuka bab Glosarium, tanpa error JS. Cache: menu-43.
- Mode malam diperiksa pada build satu file dan terbaca baik. Belum diuji: kartu saat hari berganti tengah malam, Web Share asli, pinch-zoom asli, suara asli Dengarkan.

## Sesi 30: Kartu Hafalan (belajar istilah Glosarium)
- Dialog Acak punya tombol "🗂 Kartu Hafalan". Kartu menampilkan satu istilah Glosarium (18 istilah); ketuk untuk membalik dan melihat arti dari naskah, lalu pilih "Hafal ✓" (istilah keluar dari tumpukan) atau "Belum hafal" (kembali muncul acak). "Buka Glosarium →" membuka halaman Glosarium. Bilah kemajuan "Hafal n dari 18 istilah"; saat semua hafal tampil pesan selesai + "↻ Mulai ulang". Tanpa fakta baru, tanpa login: daftar hafal disimpan di localStorage `warbula-kartu`.
- Diuji HP 390x780 dan desktop 1366x768: hafal 1, belum hafal, muat ulang (progres tetap), selesaikan semua, mulai ulang, buka Glosarium, tanpa error JS. Cache: menu-44.
- Mode malam diperiksa pada build satu file dan terbaca baik. Belum diuji: Web Share asli, pinch-zoom asli, suara asli Dengarkan.

## Sesi 31: Lencana Penjelajah
- Menu Utama punya tautan ketiga di baris bawah (setelah Glosarium dan Daftar pustaka): "Lencana n/10". Mengetuk membuka dialog kisi 2 kolom berisi 10 lencana: Langkah Pertama (1 cap), Separuh Jalan (6 cap), Paspor Penuh (12 cap), Penjawab Kuis (semua soal diperiksa), Kuis Sempurna (8 dari 8), Mata Elang (Tebak Foto >= 4), Ahli Istilah (Tebak Istilah >= 4), Ahli Waktu (Mana Lebih Dulu >= 4), Penghafal (>= 9 istilah di Kartu Hafalan), Rajin Berkunjung (rangkaian >= 3 hari). Lencana terkumpul berwarna emas; yang terkunci pudar dengan 🔒 dan syarat singkat.
- Semua status DIHITUNG dari data lokal yang sudah ada (`warbula-stamps`, `warbula-quiz-best`, `warbula-tebak-best`, `warbula-istilah-best`, `warbula-lini-best`, `warbula-kartu`, `warbula-streak`); tidak ada pelacakan baru, tanpa login, tanpa fakta baru. Fungsi: badgeList() di app.js (daftar di satu tempat; tambah lencana dengan menambah satu baris).
- Diuji HP 390x780 dan desktop 1366x768: pembaca baru (0/10) dan simulasi pembaca aktif (7/10, cocok dengan data), Menu Utama tetap muat satu layar, tanpa error JS. Cache: menu-45.
- Mode malam diperiksa pada build satu file dan terbaca baik. Belum diuji: localStorage rusak/diblokir, Web Share asli, pinch-zoom asli, suara asli Dengarkan. Ide lanjutan: bagikan kartu lencana, notifikasi saat lencana baru terbuka.

## Sesi 32: Lencana baru terbuka + bagikan koleksi
- Saat sebuah lencana baru terpenuhi, muncul pemberitahuan emas di bawah layar ("Lencana baru terbuka!" + nama lencana, hilang sendiri 6 detik; ketuk untuk membuka dialog Lencana). Beberapa lencana sekaligus diantre. Tidak muncul saat ada dialog terbuka (ditunda sampai tertutup).
- Pembaca lama tidak dibanjiri: saat pertama kali dimuat, lencana yang sudah ada dicatat diam-diam sebagai baseline (`warbula-lencana-lihat`, localStorage). Pengecekan tiap 2 detik dari badgeList() yang sama.
- Dialog Lencana punya tombol "Bagikan koleksi ↗": kartu 1080x1350 (n/10, kisi 10 lencana, terkunci diredupkan) lewat #shareDialog yang sudah ada. Tanpa login, tanpa server, tanpa fakta baru.
- Kode baru berada DI DALAM fungsi init() di app.js (badgeList tidak terlihat di luar init).
- Diuji HP 390x780 dan desktop 1366x768: toast muncul, ketuk membuka dialog, bagikan membuka kartu, tanpa error JS. Cache: menu-46.
- Belum diuji: Web Share asli, localStorage diblokir, pinch-zoom asli, suara asli Dengarkan. Ide lanjutan: lencana untuk Lini Masa/Peta, Lencana tampil di Kartu Penjelajah.

## Sesi 33: Lencana di Kartu Penjelajah
- Kartu hasil kuis (1080x1350) kini memuat "Lencana n dari 10" dan deretan ikon lencana yang sudah terkumpul; teks bagikan ikut menyebut jumlah lencana. Dihitung dari badgeList(), tanpa data baru, tanpa login.
- `window.__drawCard` dibuka untuk pengujian. Diuji HP dan desktop (simulasi 4 lencana), tanpa error JS. Cache: menu-47.
- Ide lanjutan: lencana untuk Lini Masa/Peta/Tur, lencana di Sertifikat, mode malam untuk toast lencana.

## Sesi 34: Dua lencana baru (Pemandu Peta, Penyebar Budaya)
- Lencana jadi 12. "Pemandu Peta" 🗺: Tur Terpandu mencapai perhentian terakhir (`warbula-tur`, dicatat di showStop). "Penyebar Budaya" 📣: menekan tombol Bagikan pada kartu/halaman/kutipan/lencana (`warbula-bagi`; dicatat saat ditekan, bukan jaminan berhasil terkirim).
- Kartu koleksi lencana dirapatkan agar 12 lencana (6 baris) muat 1080x1350. Toast lencana baru otomatis berlaku untuk dua lencana ini.
- Diuji HP dan desktop: tur sampai akhir menyalakan lencana, dialog 12 lencana muat, kartu koleksi terbaca, tanpa error JS. Cache: menu-48.
- Catatan: baseline lencana dibuat sekali saat pertama dimuat; lencana yang terpenuhi setelah itu akan diumumkan lewat toast.
- Ide lanjutan: lencana Lini Masa/Cari, lencana di Sertifikat, mode malam untuk toast lencana.

## Sesi 35: Lencana Penelusur Waktu + Pemburu Kata, toast mode malam
- Lencana jadi 14. "Penelusur Waktu" 🕰 (membuka Lini Masa, `warbula-waktu`) dan "Pemburu Kata" 🔎 (membuka Cari, termasuk pintasan "/", `warbula-cari`). Dicatat saat dialog dibuka, bukan saat dipakai sungguh-sungguh.
- Toast lencana kini ikut gaya mode malam (sama dengan .day-toast). Kartu koleksi dirapatkan lagi agar 14 lencana (7 baris) muat.
- Diuji HP dan desktop: tekan "/" mencatat Cari, toast Penelusur Waktu muncul, klik Bagikan asli mencatat `warbula-bagi`, kartu 14 lencana terbaca di HP, toast mode malam terlihat di HP, tanpa error JS. Cache: menu-49.
- Belum jelas: pada sesi 34 hitungan lencana desktop sempat 3 sedangkan HP 2 pada alur uji yang sama (belum ditelusuri). Belum diuji: Web Share asli, localStorage diblokir.
- Ide lanjutan: lencana di Sertifikat, filter "lencana terkunci" di dialog, bagikan lencana tunggal.

## Sesi 36: Lencana di Sertifikat Penjelajah
- Sertifikat (1080x1350) menampilkan deretan ikon lencana yang sudah terkumpul di bawah tanggal, dari badgeList(). Bila belum ada lencana, baris tidak digambar. `window.__drawCert` dibuka untuk pengujian.
- Misteri sesi 34 (desktop 3 vs HP 2 lencana): kemungkinan besar desktop menampilkan dua halaman sehingga halaman terakhir Bab 02 ikut terlihat dan memberi cap; belum dibuktikan.
- Diuji HP (screenshot) dan desktop (tanpa error JS), 7 lencana disimulasikan. Cache: menu-50.
- Ide lanjutan: bagikan satu lencana, filter lencana terkunci, sertifikat dengan 14 lencana penuh (belum dilihat).

## Sesi 37: Bagikan satu lencana
- Di dialog Lencana, lencana yang sudah terkumpul bisa diketuk (juga lewat keyboard Enter/Spasi; ada keterangan "ketuk untuk bagikan"). Mengetuk membuka kartu 1080x1350 berisi ikon besar, nama, syarat, dan "Lencana n dari 14 terkumpul" lewat #shareDialog. Lencana terkunci tidak bisa diketuk. Fungsi drawOne di blok "Sesi 37" app.js.
- Sertifikat dengan 14 lencana penuh diperiksa: baris ikon muat (HP, screenshot).
- Diuji HP dan desktop: ketuk membuka dialog bagikan dan menutup dialog lencana, tanpa error JS (desktop tidak dilihat gambarnya). Cache: menu-51.
- Belum diuji: Web Share asli, mode malam untuk kartu/dialog ini secara visual. Ide lanjutan: filter lencana terkunci, lencana tersembunyi/kejutan, bagikan lencana dari toast.

## Sesi 38: Bagikan langsung dari toast lencana
- Toast "Lencana baru terbuka!" kini punya dua tombol: area lencana (membuka dialog Lencana) dan "Bagikan ↗" yang langsung membuka kartu lencana tunggal (window.__shareBadgeByName, memakai oneIdx dari sesi 37). Toast berubah dari <button> menjadi <div> berisi dua tombol; tampil 8 detik (sebelumnya 6).
- Diuji HP (screenshot) dan desktop (tanpa error JS): toast muncul, Bagikan membuka dialog dan menyembunyikan toast. Cache: menu-52.
- Belum diuji: Web Share asli, toast di mode malam secara visual setelah perubahan ini, toast saat beberapa lencana antre. Ide lanjutan: filter lencana terkunci, lencana kejutan.

## Sesi 39: Saring lencana (Semua / Terkumpul / Terkunci)
- Dialog Lencana punya tiga tombol saring (#bgFilter, aria-pressed). "Terkumpul" dan "Terkunci" menampilkan pesan bila kosong. open() kini tidak memanggil showModal ulang bila dialog sudah terbuka (variabel flt di IIFE lencana, tidak disimpan antar sesi). Indeks data-bi tetap indeks asli badgeList() sehingga bagikan satu lencana tetap benar.
- Diuji HP (screenshot) dan desktop: jumlah 14/2/12/14 benar, dialog tetap terbuka, kondisi kosong, tanpa error JS. Cache: menu-53.
- Belum diuji: filter di mode malam secara visual, Web Share asli. Ide lanjutan: lencana kejutan, petunjuk "lencana berikutnya paling dekat".

## Sesi 40: Petunjuk "Berikutnya" di dialog Lencana
- Di bawah hitungan lencana muncul kotak emas: "Berikutnya: 🧭 Separuh Jalan — 1 cap lagi", memilih lencana terkunci yang paling sedikit sisa langkahnya (fungsi nextBadge() di app.js, dihitung dari data lokal yang sama dengan badgeList()). Lencana yang tidak berbasis hitungan (Penjawab Kuis, Penyebar Budaya, Pemandu Peta, Penelusur Waktu, Pemburu Kata) tidak dimasukkan. Disembunyikan bila tidak ada kandidat.
- Catatan perawatan: kalau menambah lencana berbasis hitungan, tambahkan juga di peta R di nextBadge().
- Diuji HP (screenshot) dan desktop: 0 cap, 5 cap, 12 cap + rangkaian 2 hari, tanpa error JS. Cache: menu-54.
- Belum diuji: mode malam secara visual, kasus seri (sisa sama; dipilih yang paling awal di daftar), Web Share asli. Ide lanjutan: lencana kejutan, tampilkan petunjuk ini di Menu Utama.

## Sesi 41: Lencana kejutan "Pembaca Malam"
- Lencana ke-15 🌙 Pembaca Malam: terbuka saat pembaca menekan tombol bulan (mode malam; `warbula-malam`='1'). Ini lencana kejutan (properti `s:1` di badgeList): selama terkunci namanya tampil "???" dan syaratnya "Lencana kejutan: temukan sendiri", baik di dialog maupun kartu koleksi; setelah terbuka tampil normal. Tidak masuk petunjuk "Berikutnya". Mode malam otomatis dari pengaturan perangkat tidak menulis `warbula-malam`, jadi tidak membuka lencana ini.
- Kartu koleksi dirapatkan lagi untuk 15 lencana (8 baris, muat di HP; screenshot).
- Diuji HP dan desktop: terkunci tampil ???, menekan tombol bulan memunculkan toast Pembaca Malam, tanpa error JS. Cache: menu-55. Perbaikan: lencana memakai bendera tetap `warbula-malam-pernah` (ditulis saat tombol bulan ditekan), sehingga mematikan mode malam lagi tidak menghilangkan lencana (diuji: tekan dua kali, muat ulang, tetap 1 dari 15). Pembaca lama yang sudah memakai mode malam sebelum sesi ini belum punya bendera itu; lencana terbuka saat mereka menekan tombol bulan lagi.
- Belum diuji: Web Share asli, kartu 15 lencana di desktop secara visual.

## Sesi 42: Lencana kejutan kedua "Sepekan Bersama"
- Lencana ke-16 📅 Sepekan Bersama (rangkaian kunjungan >= 7 hari, dari `warbula-streak`), lencana kejutan (s:1): tampil "???" saat terkunci. Dua lencana kejutan kini: Pembaca Malam dan Sepekan Bersama. Tidak masuk petunjuk "Berikutnya".
- Deretan ikon di Kartu Penjelajah dan Sertifikat kini mengecilkan ukuran otomatis (maks lebar 880/860 px) agar 16 ikon tetap muat. Kartu koleksi 16 lencana (8 baris penuh) muat di HP, agak rapat dengan tagline.
- Diuji HP (screenshot koleksi dan Kartu Penjelajah) dan desktop (tanpa error JS; gambar tidak dilihat): 16/16, dua kejutan terkunci tampil ??? pada pembaca baru. Sertifikat 16 lencana tidak dilihat. Cache: menu-56.
- Catatan: streak 7 hari hanya bisa diuji lewat simulasi data; belum diuji lintas hari sungguhan. Bila menambah lencana lagi, kartu koleksi perlu dirapatkan (baris ke-9 akan menabrak tagline).
- Ide lanjutan: petunjuk "Berikutnya" di Menu Utama, kartu koleksi dua halaman, atau lencana kejutan berbasis jam baca.

## Sesi 43: Uji penyimpanan diblokir + peringatan di dialog Lencana
- Diuji dengan localStorage yang melempar SecurityError (simulasi mode privat/diblokir) di HP dan desktop: buku termuat (72 halaman), dialog Lencana, tombol malam, pintasan "/", 75 kali ArrowRight, peta + tur, lini masa, dan Bagikan berjalan tanpa error JS.
- Baru: bila penyimpanan browser tidak bisa ditulis, kotak di dialog Lencana (#bgNext.warn) menampilkan peringatan merah "Penyimpanan browser mati (mungkin mode privat): lencana dan kemajuanmu tidak akan tersimpan." Mode normal tetap menampilkan petunjuk "Berikutnya". Diuji kedua kondisi di HP (screenshot) dan desktop.
- Dicoba lalu DIBATALKAN: petunjuk "Berikutnya" di Menu Utama. Di desktop elemennya terpotong (menu-page melebihi area), jadi dilepas; kode dan gaya sudah dihapus. Menu Utama desktop punya overflow bawaan 3 px (bukan dari perubahan ini; tidak terlihat bermasalah).
- Cache: menu-57. Belum diuji: Web Share asli; peringatan di mode malam secara visual; Safari privat asli (hanya simulasi).
- Ide lanjutan: lencana kejutan berbasis jam baca, kartu koleksi lebih padat bila lencana bertambah.

## Sesi 44: Lencana kejutan ketiga "Pembaca Subuh" (berbasis jam baca)
- Lencana ke-17 🌅 Pembaca Subuh: terbuka bila buku dibuka (atau dibiarkan terbuka) antara pukul 04.00 dan 06.59 waktu perangkat; dicatat ke `warbula-subuh` oleh blok "Sesi 44" di app.js (cek saat dimuat dan tiap menit). Lencana kejutan (s:1): ??? saat terkunci. Tidak masuk petunjuk "Berikutnya". Bila terbuka tepat pada pemuatan pertama sebelum baseline toast dibuat, tidak ada toast (diam-diam masuk baseline).
- Kartu koleksi dirapatkan lagi untuk 17 lencana (9 baris: langkah 90, tinggi 82). Muat di HP (screenshot). Batas: kira-kira 18 lencana (9 baris penuh); lebih dari itu perlu tata letak 3 kolom atau dua kartu.
- Diuji dengan jam palsu Playwright di HP dan desktop: 05.30 mencatat lencana, 13.00 tidak; tanpa error JS. Cache: menu-58. Belum diuji: zona waktu lain, Web Share asli, sertifikat dan Kartu Penjelajah dengan 17 ikon (ukuran otomatis mengecil, tidak dilihat).
- Ide lanjutan: lencana kejutan "Malam Jumat/akhir pekan", kartu koleksi dua halaman, ringkasan lencana di Tentang buku.

## Sesi 45: Kartu koleksi lencana adaptif
- Tata letak kartu koleksi (drawBadges) kini menghitung langkah baris dari jumlah lencana: rows=ceil(n/2), langkah=min(110, 790/rows), tinggi=langkah-8, dan ukuran font/ikon ikut diskala (maks 1,2x). Menjamin kartu tetap muat saat lencana bertambah; tidak perlu dirapatkan manual lagi (menggantikan catatan batas ~18 dari sesi 44).
- Diuji di HP (screenshot): 17 lencana nyata terbaca baik; 25 lencana simulasi (8 lencana uji disuntik lewat route Playwright, bukan di kode) tetap muat, teks kecil tetapi terbaca. Tanpa error JS. Cache: menu-59.
- Belum diuji: desktop (hanya HP yang dilihat), Web Share asli, sertifikat/Kartu Penjelajah dengan >17 ikon (ukuran ikon sudah otomatis).
- Ide lanjutan: lencana kejutan akhir pekan, ringkasan lencana di Tentang buku, kartu koleksi dua halaman bila >30 lencana.

## Sesi 46: Peta Halaman (miniatur semua halaman, per bab)
- Arah baru atas permintaan pemilik: lencana dihentikan dulu; fokus ke tata letak/navigasi. Di Daftar isi ada tombol "▦ Lihat semua halaman" yang membuka dialog #overviewDialog berisi miniatur ASLI seluruh 72 halaman (bukan gambar), dikelompokkan per bab (Awal buku, Pengantar, 01 ... 12), bernomor, dengan penanda "Kamu di sini" (emas) dan "★ Penanda" bila ada penanda halaman. Mengetuk miniatur membuka halaman itu (go(i,false)) dan menutup dialog + Daftar isi. Pilihan ukuran Kecil/Besar. Otomatis menggulir ke halaman aktif.
- Cara kerja: renderPage() dipakai ulang; stylesheet halaman disalin saat runtime dengan selektor `#book` diganti `#ovGrid` (fungsi scopedCSS, termasuk @media), sehingga miniatur setia pada gaya buku dan mode malam. Miniatur 480x650 diskala lewat variabel --s (ResizeObserver), diisi malas lewat IntersectionObserver (13 halaman pertama saat dibuka), id dihapus dari klon, konten `inert` agar tombol di dalam tidak aktif, gambar lazy.
- Aturan tata letak tetap: tidak mengubah format halaman 480x650 atau teks; Peta Halaman hanya tampilan baca.
- Diuji HP 390x780 dan desktop 1366x768 (pengembangan dan build satu file lewat file://): 72 miniatur, 17 kelompok, lompat ke halaman 20 benar, mode malam terbaca (desktop), tanpa error JS, tanpa id ganda. Cache: menu-60.
- Catatan: lencana/fitur lama tidak diubah. Belum diuji: ukuran "Besar" secara visual di HP (hanya jalan), pembacaan layar (aria-label per miniatur ada), kinerja di HP lama dengan menggulir cepat, Web Share asli.
- Ide lanjutan (tata letak): pintasan keyboard G untuk Peta Halaman, "Halaman sebelumnya yang kubaca" (riwayat lompat), tombol di bilah alat desktop, kisi miniatur bab saat menggeser slider halaman.

## Sesi 47: Dok sampul (Mulai = ikon kompas, Lanjut = ikon cincin + teks kecil) + pintasan G
- Permintaan pemilik: tombol di halaman sampul dipadatkan dan ditaruh di KIRI dan KANAN tulisan "Bagas Junianto". Tombol lebar "Mulai Jelajah →" beserta chip "12 bab · peta · kuis · glosarium" dan tombol "Lanjutkan" lama dihapus (elemen .cover-start/.cover-resume tidak dipakai lagi di app.js; sisa CSS lamanya masih ada, tidak berbahaya).
- Dok baru ada di dalam .cover-author (grid 1fr auto 1fr): KIRI .cv-start = bulat 62 unit, HANYA ikon kompas (jarum berayun pelan, cincin denyut; aria-label "Mulai jelajah: buka menu utama 12 bab", title "Mulai jelajah") dan menonjol di atas pita; KANAN .cv-side = ikon dengan CINCIN KEMAJUAN (conic-gradient = persentase halaman terbaca) + teks kecil "Lanjut / hlm N" bila pernah membaca lebih dari halaman 3; bila belum, tombol kanan menjadi "Peta halaman" (ikon kisi 2x2) yang membuka Peta Halaman sesi 46. aria-label Lanjut memuat bab dan persen buku. updateResume() menulis ulang tombol kanan tiap render. Aksi baru data-book-action="overview".
- Pintasan keyboard G membuka Peta Halaman (tidak aktif saat mengetik atau ada dialog terbuka).
- Ukuran ketuk (setelah skala halaman; Mulai 66 dan sisi 65 unit desain): HP 390 -> 49 dan 48 px; HP kecil 360x640 -> 45 dan 44 px; desktop 55 dan 54 px. Gerak dihormati prefers-reduced-motion. Mode malam: tombol dibalik-warna ulang (.cover-author .cv-go) seperti elemen sampul lain; Mulai tampak sedikit pucat di mode malam (bisa dipercantik).
- Diuji HP 390x780 dan desktop 1366x768: tata letak dengan/ tanpa progres, ketuk Peta membuka dialog, G membuka, Mulai membuka Menu Utama, tanpa error JS; screenshot HP (terang+malam) dan desktop (terang) dilihat. Cache: menu-61.
- Catatan: di 360x640 kartu "Istilah hari ini" (fitur sesi 29, muncul pada kunjungan pertama hari itu) menutupi dok sampul sampai ditutup; belum diubah. Belum diuji: layar mendatar HP, nama penulis sangat panjang, Web Share asli, pembaca layar sungguhan.
- Ide lanjutan (tata letak): riwayat "kembali ke halaman yang tadi kubaca", miniatur bab saat menggeser slider, mode malam Mulai yang lebih hidup.

## Sesi 48: Jejak Baca (tombol "Kembali ke halaman tadi" setelah lompat jauh)
- Arah pemilik tetap: tanpa lencana baru; fokus navigasi/pengalaman baca. Setiap lompatan jauh (>= 3 halaman) dari dalam isi buku (halaman >= 3) lewat go() -- Peta Halaman, Daftar isi, Cari, Lini masa, Peta Ngawi, tombol Menu, penanda, kuis -- mencatat halaman asal. Muncul pil mengambang di tengah bawah: "↩ Kembali ke hlm N" + judul halaman asal (h2, tag br jadi spasi). Satu ketukan (atau tombol B) kembali ke sana.
- Perilaku "bolak-balik": setelah kembali, pil menawarkan kembali ke tempat yang baru ditinggalkan (seperti alt-tab antar dua posisi baca). Maksimal 6 jejak (desak yang tertua); halaman yang sama tidak dobel; jejak yang halamannya sedang terlihat dibuang otomatis; lompatan beruntun < 1,2 detik (geser slider) hanya mencatat asal pertama; lencana angka kecil bila jejak > 1; tombol x menghapus semua jejak.
- Hanya di memori (tanpa localStorage, tanpa login). Pil disembunyikan selama kartu "Istilah hari ini" tampil (menutupi navigasi halaman di HP), muncul lagi setelah ditutup. Ketuk 48 px (tombol x 44 px). aria-label memuat bab dan jumlah jejak; B tidak aktif saat mengetik atau dialog terbuka. Gerak dihormati prefers-reduced-motion. Mode malam: pil dibiarkan gelap-hijau emas (filter invert tidak dipakai).
- Kode: hook trailNote(target) di go() dan trailSync() di akhir render(); blok "Sesi 48" di app.js setelah Peta Halaman (state `var TR` supaya tidak kena TDZ saat go() dipanggil sebelum blok berjalan). Asal lompatan dihitung dari `current` (bukan visibleIndices(), karena activeRange sudah berganti saat hook jalan dan hasilnya kosong).
- Diuji (HP 390x780, 360x640, desktop 1366x768; server dan build file://): lompat 12->40, B kembali, klik pil bolak-balik, x menghapus, tombol Menu mencatat asal, toast menyembunyikan pil dan pil muncul lagi setelah toast ditutup, tanpa error JS; screenshot HP terang+malam dan desktop dilihat. Cache: menu-62.
- Artifact: artifact lama H8jdnWQnXz2gz4L7yuy8NM tidak bisa diperbarui dari akun sesi 48; diterbitkan baru: https://claude.ai/artifact/5uhjSzE6oeQ2ovvcukQWLZ (perbarui yang ini di sesi berikutnya bila bisa, bila tidak terbitkan baru).
- Belum diuji: pembaca layar sungguhan, layar mendatar HP, banyak jejak (lencana angka > 1) secara visual, Web Share asli.
- Ide lanjutan (navigasi): daftar jejak (ketuk lencana angka untuk memilih dari 6 halaman terakhir), miniatur bab saat menggeser slider, mode malam Mulai yang lebih hidup, riwayat jejak ikut Peta Halaman ("Baru dibaca").

## Sesi 49: Daftar Jejak (pilih dari halaman yang baru ditinggalkan)
- Bila jejak > 1, pil Jejak Baca punya tombol ▴ di antara Kembali dan x. Mengetuknya membuka daftar mengambang (urut terbaru dulu): lencana "hlm N", judul halaman, dan bab asalnya. Mengetuk entri membawa ke halaman itu dan membuangnya dari jejak; daftar menutup. Tutup juga lewat ketuk di luar atau Esc (fokus kembali ke tombol). aria-expanded diperbarui; ketuk 48 px.
- Daftar disembunyikan bersama pil (juga saat kartu "Istilah hari ini" tampil). State tetap di memori (`TR.list`), tanpa penyimpanan.
- Diuji HP 390x780 dan desktop 1366x768: lompat 12->30->50->20, daftar memuat 3 entri, memilih entri ke-2 membuka hlm 30, tanpa error JS; screenshot HP dilihat. Cache: menu-63.
- Belum diuji: mode malam untuk daftar secara visual, pembaca layar, layar mendatar HP.
- Ide lanjutan: miniatur bab saat menggeser slider, "Baru dibaca" di Peta Halaman, mode malam Mulai.

## Sesi 50: Peta Halaman menandai halaman yang sudah dibaca
- Halaman yang tampil >= 1,5 detik dicatat sebagai dibaca (localStorage `warbula-dibaca`, daftar indeks; sampul tidak dihitung; geser cepat/slider tidak menghitung halaman yang dilewati). Hook readSync() di akhir render(); state `var RD` (hindari TDZ).
- Peta Halaman: miniatur dibaca diberi centang hijau, yang belum agak pudar (opacity .62; halaman "Kamu di sini" tetap penuh); judul tiap bab memuat "n/m dibaca"; ringkasan "N dari 71 halaman sudah dibaca" di bawah teks petunjuk (#ovRead). Dihitung ulang tiap Peta Halaman dibuka (mark()).
- Tanpa login/server; data hanya di peramban pembaca. Belum ada tombol hapus riwayat baca (ide: tombol "Mulai dari awal" di Peta Halaman).
- Diuji HP 390x780 dan desktop 1366x768: membaca 3 halaman, muat ulang, catatan tersimpan, centang dan hitungan benar, tanpa error JS; screenshot HP dilihat. Cache: menu-64.
- Belum diuji: mode malam untuk centang, tampilan "Besar", pembaca layar. Catatan: halaman awal saat dimuat tidak dihitung bila pembaca langsung membalik sebelum 1,5 detik.
- Ide lanjutan: tombol hapus riwayat baca, persen baca di sampul, "Lanjut ke halaman belum dibaca berikutnya".

## Sesi 51: Lanjut ke halaman belum dibaca + hapus riwayat baca
- Peta Halaman: tombol "Lanjut ke yang belum dibaca →" (#ovNext) dan pintasan keyboard **N** (tidak aktif saat mengetik/dialog terbuka) membuka halaman pertama yang belum dibaca setelah halaman sekarang (berputar ke awal bila perlu). Halaman yang sedang terlihat langsung dihitung dibaca. Bila semua sudah dibaca: "Semua halaman sudah dibaca 🎉". Dialog dan Daftar isi menutup sendiri; lompatan ini juga tercatat di Jejak Baca.
- Tombol "Hapus riwayat baca" (#ovReset) perlu dua ketukan (label berubah "Ketuk lagi untuk menghapus", kembali setelah 3,5 detik); menghapus `warbula-dibaca` dan menyegarkan Peta Halaman.
- Diuji HP dan desktop: N dari hlm 12 (13-17 sudah dibaca) -> 18, tombol -> 19, hapus dua ketukan -> 0 dari 71 dan kunci hilang, tanpa error JS; screenshot HP dilihat. Cache: menu-65.
- Catatan: baris tombol menambah tinggi kepala Peta Halaman di HP (kisi tetap bisa digulir). Belum diuji: mode malam, pembaca layar, layar mendatar.
- Ide lanjutan: persen baca di sampul, tombol N di bilah alat desktop, mode malam Mulai.

## Sesi 52: Persen baca di sampul (cincin = halaman yang benar-benar dibaca)
- Cincin kemajuan tombol "Lanjut" di dok sampul (sesi 47) dulu memakai posisi halaman terakhir; kini memakai jumlah halaman yang sudah dibaca (`warbula-dibaca`, sesi 50) dibagi 71 halaman isi. Teks kecil menjadi "hlm 20 · 25%"; aria-label dan title memuat "25 persen halaman sudah dibaca". Sampul menyegarkan diri saat catatan baca bertambah (updateResume dipanggil dari readSync).
- Pembaca lama (belum ada catatan sesi 50) melihat cincin kosong dan tanpa persen sampai halaman terbaca; tombol Lanjut tetap membuka halaman terakhir.
- Diuji HP 390x780, 360x640, desktop 1366x768 dengan 18 halaman terbaca (25%); lebar dok 97/89/110 px; screenshot 360x640 dilihat, muat dan terbaca; tanpa error JS. Cache: menu-66.
- Belum diuji: mode malam untuk dok, nama penulis sangat panjang, layar mendatar.
- Ide lanjutan: tombol N di bilah alat desktop, mode malam Mulai, sertifikat/kartu penjelajah memuat persen baca.

## Sesi 53: Tombol "Belum dibaca" di bilah alat + Jejak Baca di atas pada HP pendek
- Bilah alat di bawah buku punya tombol ke-7 "Belum dibaca" (#unreadButton, ikon lingkaran-panah; setelah Cari) yang memanggil nextUnread() (sesi 51, sama dengan tombol N). Bila semua sudah dibaca, label sesaat berubah "Semua dibaca 🎉" (2,6 detik).
- HP: grid bilah alat 7 kolom (font 9px, celah 3px); lebar tombol 48 px (390) dan 44 px (360), tinggi 54 px, satu baris, tanpa gulir mendatar. Ikon tombol baru diberi gaya sendiri (#unreadButton svg) karena ikon bilah alat tidak punya gaya bersama.
- Temuan tes: di 360x640 pil Jejak Baca (bawah) menutupi bilah alat. Aturan baru `@media(max-width:600px) and (max-height:700px)`: pil dan daftar jejak dipindah ke atas (di bawah header, top 62/116 px) agar tidak menutup tombol; screenshot dilihat, tidak menutup teks halaman.
- Diuji HP 390x780, 360x640, desktop 1366x768: tombol membuka halaman belum dibaca berikutnya (13-15 terbaca, dari 12 -> 16), pesan semua-dibaca, tanpa error JS. Cache: menu-67.
- Belum diuji: mode malam untuk tombol baru, layar mendatar HP, pembaca layar.
- Ide lanjutan: mode malam Mulai yang lebih hidup, persen baca di sertifikat/Kartu Penjelajah, kisi miniatur bab saat menggeser slider.

## Sesi 54: Intip Halaman (pratinjau mengambang saat menggeser slider)
- Saat slider halaman digeser (sentuh, mouse, atau panah keyboard), muncul kartu pratinjau 132 px di atas ibu jari slider: miniatur ASLI halaman tujuan (renderPage dipakai ulang, gaya buku disalin dengan selektor `#book` -> `#sliderPeek`, seperti Peta Halaman) + keterangan "Halaman N" dan judul/label halaman. Mengikuti posisi slider, tertahan dalam layar, hilang 0,5-1,4 detik setelah gerakan berhenti. Tanpa lencana, tanpa login, tanpa penyimpanan; hanya tampilan (pointer-events none, aria-hidden). Gerak dihormati prefers-reduced-motion.
- Kode: blok "Sesi 54" di dalam init() app.js (setelah blok Jejak/Lencana, sebelum penutup init); CSS `#sliderPeek` di akhir style.css. Perhatian: blok harus di dalam init() agar `pages`/`activeRange` terlihat.
- Diuji HP 390x780, 360x640, desktop 1366x768 (server): pratinjau muncul, isi halaman benar (hlm 19 Monumen Soerjo), tanpa error JS; screenshot HP dilihat. Cache: menu-68.
- Artifact lama 5uhjSzE6oeQ2ovvcukQWLZ tidak bisa diperbarui lagi; diterbitkan baru: https://claude.ai/artifact/PTY7EcBa1wtxrKqigBZB9B (perbarui yang ini di sesi berikutnya bila bisa, bila tidak terbitkan baru).
- Belum diuji: mode malam, layar mendatar HP, sentuhan sungguhan, pembaca layar, build file:// satu berkas.
- Ide lanjutan: pratinjau di desktop dengan ukuran lebih besar, pratinjau juga saat melayang di Daftar isi, mode malam Mulai.

## Sesi 55: Intip Halaman lebih besar di desktop + mode malam
- Intip Halaman (sesi 54) kini 210 px lebar di layar >= 900 px (keterangan 13 px; HP tetap 132 px). Mode malam: kartu pratinjau memakai filter malam yang sama dengan buku (sebelumnya terang karena berada di luar main) dan bingkai emas lebih redup.
- Diuji HP 390x780 mode malam (screenshot dilihat, serasi) dan desktop 1366x768 (kartu 210x329), tanpa error JS. Cache: menu-69.
- Belum diuji: layar mendatar HP, sentuhan sungguhan, pembaca layar.
- Ide lanjutan: pratinjau saat melayang di Daftar isi, mode malam Mulai, persen baca di sertifikat/Kartu Penjelajah.

## Sesi 56: Intip Halaman di Daftar isi (sorot bab -> lihat halamannya)
- Di Daftar isi, menyorot butir bab dengan mouse (atau memfokuskannya dengan Tab/keyboard) menampilkan kartu Intip Halaman (sama dengan slider, sesi 54-55) berisi miniatur halaman pembuka bab itu, di sisi kiri butir (pindah ke kanan bila tak muat), tetap di dalam layar. Hilang saat pointer keluar daftar, fokus pindah, atau butir diklik. Sentuhan tidak memicu (hanya mouse/keyboard). Kode: blok Sesi 54 di app.js (fungsi fill() dipakai bersama); z-index kartu 200 agar di atas drawer. Cache: menu-70.
- Diuji desktop 1366x768: sorot butir 05 -> kartu "Halaman 17 · Monumen Soerjo" (cocok dengan "HALAMAN 17" di daftar), hilang saat mouse keluar, tanpa error JS; screenshot dilihat.
- Belum diuji: fokus keyboard secara visual, mode malam di drawer, HP (sengaja tak aktif).
- Ide lanjutan: tekan-tahan di HP untuk mengintip bab, mode malam Mulai, persen baca di sertifikat.

## Sesi 57: Tekan-tahan butir Daftar isi di HP untuk mengintip halaman
- Di layar sentuh, menekan dan menahan butir bab di Daftar isi (>= 0,42 detik, tanpa menggeser > 10 px) memunculkan kartu Intip Halaman (sama dengan sesi 54-56) + getar singkat bila didukung; kartu tampil di sisi butir (kanan bila kiri tak muat). Saat jari diangkat, kartu hilang 0,25 detik kemudian dan klik susulan DIBATALKAN (bab tidak terbuka, Daftar isi tetap terbuka). Ketukan biasa tetap membuka bab; menggulir daftar membatalkan tekan-tahan. Menu konteks (tekan lama) pada butir dinonaktifkan, teks butir tak bisa dipilih. Kode: blok Sesi 54 di app.js (di dalam if(CL)). Cache: menu-71.
- Diuji HP 390x780 (emulasi sentuh, event pointer disintesis): tekan-tahan butir 05 -> kartu "Halaman 17 · Monumen Soerjo"; klik susulan tidak menutup Daftar isi; ketukan biasa butir 03 menutup dan membuka bab; tanpa error JS; screenshot dilihat.
- Belum diuji: jari sungguhan (pengujian gestur pada perangkat nyata), pembaca layar (TalkBack/VoiceOver: tekan-tahan bisa bentrok dengan gestur aksesibilitas), mode malam, layar mendatar.
- Ide lanjutan: petunjuk "Tahan untuk mengintip" satu kali di Daftar isi, mode malam Mulai, persen baca di sertifikat.

## Sesi 58: Petunjuk "Tahan satu bab untuk mengintip" di Daftar isi (layar sentuh)
- Agar tekan-tahan (sesi 57) mudah ditemukan, teks di bawah judul Daftar isi bertambah satu kalimat pada perangkat tanpa hover: "Pilih bab untuk mulai menjelajah. Tahan satu bab untuk mengintip halamannya." Kalimat hilang selamanya setelah pembaca berhasil tekan-tahan sekali (localStorage `warbula-intip-tahan` = 1; tanpa login). Desktop (hover) tidak melihat kalimat itu. Teks asli dibaca dari HTML saat berjalan, jadi tidak ada teks ganda. Kode: blok Sesi 54 di app.js (fungsi hint()). Cache: menu-72.
- Diuji HP 390x780 (emulasi sentuh): petunjuk tampil dua baris, hilang setelah tekan-tahan, tetap hilang setelah muat ulang; desktop 1366x768 tanpa petunjuk; tanpa error JS; screenshot dilihat (muat, tidak menutupi tombol "Lihat semua halaman").
- Belum diuji: jari sungguhan, mode malam, pembaca layar.
- Ide lanjutan: mode malam Mulai, persen baca di sertifikat/Kartu Penjelajah, tekan-tahan juga pada ubin Menu Utama dan miniatur Peta Halaman.

## Sesi 59: Intip Halaman juga untuk ubin bab di Menu Utama
- Ubin bab di halaman Menu Utama (.chapter-tile) kini ikut Intip Halaman: sorot dengan mouse / fokus keyboard, atau tekan-tahan di layar sentuh (klik susulan dibatalkan, ketukan biasa tetap membuka bab). Handler sesi 56-57 dipindah ke tingkat dokumen dengan penyaring SEL = `.chapter-link[data-page],.chapter-tile[data-page]` (pointerover/out, focusin/out, pointerdown tekan-tahan hanya bila target cocok, sehingga klik di tempat lain tidak ikut tertahan). Cache: menu-73.
- Diuji desktop 1366x768: sorot ubin 03 -> "Halaman 9 · 03 Museum Trinil", hilang saat mouse keluar, tanpa error JS; screenshot dilihat (kartu di sisi kiri ubin, menutupi sebagian ubin tetangga selama disorot).
- Belum diuji: tekan-tahan ubin di HP (hanya Daftar isi yang diuji sentuh, sesi 57), pengaruh ke geseran halaman StPageFlip di sentuhan, mode malam.
- Ide lanjutan: letak kartu di atas/bawah ubin agar tidak menutupi tetangga, mode malam Mulai, persen baca di sertifikat.

## Sesi 60: Intip Halaman di Menu Utama diuji sentuh + kartu tepat di atas ubin
- Uji HP 390x780 (emulasi sentuh) untuk ubin Menu Utama: tekan-tahan menampilkan kartu; klik susulan dibatalkan (halaman tidak pindah, status tetap "Bagian awal"); ketukan biasa membuka bab (status "Bab 03"); tanpa error JS; screenshot dilihat.
- Perubahan: untuk ubin (.chapter-tile) kartu kini diletakkan terpusat tepat di ATAS ubin (di bawahnya bila atas tak muat), tidak lagi di sisi kiri yang menimpa ubin tetangga. Butir Daftar isi tetap di sisi. Kode: fungsi at() blok Sesi 54 di app.js. Cache: menu-74.
- Belum diuji: jari sungguhan, pengaruh ke geseran halaman StPageFlip di sentuhan nyata, mode malam, layar mendatar.
- Ide lanjutan: mode malam Mulai, persen baca di sertifikat/Kartu Penjelajah, tekan-tahan pada tautan "Lanjut/Kembali" bilah halaman.

## Sesi 61: Tombol Mulai sampul lebih hidup di mode malam
- Catatan lama ("Mulai tampak pucat di mode malam") ditangani: di mode malam tombol Mulai (kompas, dok sampul) kini emas (gradien #f6dc86 -> #c9952a) dengan cincin dan cahaya emas yang berdenyut pelan (animasi cvGlow 3,2 dtk, mati bila prefers-reduced-motion); jarum kompas digelapkan (utara hijau tua, selatan cokelat) agar kontras di atas emas. Warna ditulis sebagai warna akhir karena elemen sudah memakai filter pemulih (invert + hue-rotate) di mode malam. Mode terang tidak berubah (gradien hijau tetap). Hanya CSS di akhir style.css. Cache: menu-75.
- Diuji HP 390x780 mode malam (screenshot sebelum/sesudah dilihat) dan mode terang (latar tetap hijau), tanpa error JS.
- Belum diuji: desktop mode malam, layar mendatar, tampilan di 360x640.
- Ide lanjutan: persen baca di sertifikat/Kartu Penjelajah, tekan-tahan pada "Lanjut/Kembali", pratinjau halaman untuk hasil Cari.

## Sesi 62: Intip Halaman untuk hasil Cari
- Hasil pencarian (button[data-search-page]) ikut Intip Halaman: sorot/fokus dengan mouse atau keyboard, atau tekan-tahan di layar sentuh, menampilkan miniatur halaman hasil itu (indeks = angka "hlm N"). Karena Cari adalah <dialog> (lapisan atas), kartu dipindah ke dalam dialog yang terbuka (append ke closest('dialog'), kembali ke body untuk slider). Letak: di samping dialog (kanan, atau kiri bila tak muat) sejajar hasil; bila tak ada ruang (HP) di atas/bawah butir seperti ubin. SEL di blok Sesi 54 diperluas. Cache: menu-76.
- Diuji desktop 1366x768: cari "Soerjo" (4 hasil), sorot hasil ke-2 -> "Halaman 18 · Monumen Soerjo · tokoh" cocok dengan "hlm 18", kartu di kanan dialog, tanpa error JS; screenshot dilihat.
- Belum diuji: HP (tekan-tahan hasil Cari, letak di atas/bawah), mode malam di dialog Cari, Lini Masa dan dialog lain.
- Ide lanjutan: persen baca di sertifikat/Kartu Penjelajah, tekan-tahan pada "Lanjut/Kembali", pratinjau untuk Lini Masa dan penanda halaman.

## Sesi 63: Intip Halaman di dialog Cari diuji di HP + perbaikan mode malam
- Uji HP 390x780 (emulasi sentuh) mode malam: tekan-tahan hasil Cari ke-2 menampilkan kartu "Halaman 18 · Monumen Soerjo · tokoh" di dalam dialog (di atas butir); klik susulan dibatalkan (dialog tetap terbuka); ketukan biasa menutup dialog dan membuka hlm 18 (status "Bab 05"); tanpa error JS.
- Bug ditemukan: kartu di dalam <dialog> mode malam terkena filter dialog (invert) DAN filter malam kartu sendiri -> halaman tampak terang, keterangan pucat. Perbaikan CSS (akhir style.css): `html[data-malam] dialog #sliderPeek .pk-box{filter:none}` (halaman memakai filter dialog saja) dan `.pk-cap{filter:invert(1) hue-rotate(180deg)}` (keterangan dipulihkan). Screenshot sesudah perbaikan: halaman gelap serasi. Cache: menu-77.
- Catatan: kartu di luar dialog (slider, Daftar isi, Menu Utama) tetap memakai aturan sesi 55; bingkai emas di dalam dialog malam sedikit redup (diterima).
- Belum diuji: dialog lain (Lini Masa, Lencana) bila nanti memakai kartu; layar mendatar; jari sungguhan.
- Ide lanjutan: persen baca di sertifikat/Kartu Penjelajah, tekan-tahan pada "Lanjut/Kembali" bilah halaman, pratinjau untuk penanda halaman.

## Sesi 64: Tab Pembatas Bab (indeks jempol di tepi atas buku)
- Fitur tata letak/navigasi baru (bukan lencana): deretan 12 tab bernomor (01-12) menempel di tepi atas buku, seperti pembatas indeks pada buku cetak. Warna tab menurut kelompok bab (hijau = Mengenal/Panduan, emas = Jejak masa lampau, terakota = Seni dan tradisi, biru = Belajar dan beraksi). Ketuk tab = lompat ke bab itu; tab bab yang sedang dibaca naik lebih tinggi, terang, dan (di layar >= 760 px) melebar menampilkan nama bab. Di HP deret bisa digeser mendatar dan otomatis menggulir ke tab aktif. aria-label "Bab NN: judul", aria-current pada tab aktif.
- Intip Halaman ikut: menyorot tab (mouse/keyboard) atau tekan-tahan (sentuh) menampilkan miniatur halaman pembuka bab (selektor `.bab-tab[data-page]` ditambahkan ke SEL; letak kartu seperti ubin).
- Kode: blok "Sesi 64" di app.js (sebelum `const SEL`), memasang `<nav id="tabRail">` sebelum `.book-scene`; pembaruan tab aktif lewat `window.__updateTabs(visible)` yang dipanggil di render() setelah penyorotan .chapter-link. CSS `.tab-rail`/`.bab-tab` di akhir style.css (tanpa aturan mode malam tambahan: nav berada di dalam main yang sudah terkena filter malam). Navigasi memakai handler klik umum `[data-page]` -> go(). Cache: menu-78.
- Diuji HP 390x780, HP 360x640, desktop 1366x768: klik tab 05 -> status "Bab 05", tab aktif benar, tanpa error JS; hover tab 08 di desktop -> kartu "Halaman 29"; mode malam desktop (screenshot dilihat, serasi). Bug awal (updateTabs tak terbaca dari render) diperbaiki dengan window.__updateTabs.
- Belum diuji: layar mendatar HP, jari sungguhan, pembaca layar, tab saat sampul tampil di HP 360x640, build satu berkas file://.
- Ide lanjutan: tanda kecil di tab untuk bab yang sudah dijelajahi (paspor), tab untuk Glosarium/Daftar pustaka, geser tab mendatar dengan mouse wheel, persen baca di sertifikat.

## Sesi 65: Tab Pembatas Bab menandai bab yang sudah dijelajahi + tab Glosarium/Pustaka
- Tab bab yang sudah masuk paspor (stamps, localStorage `warbula-stamps`) kini bertanda centang kecil di sudut. Dua tab abu-abu ditambahkan di ujung deret: "Ab" (Glosarium) dan "Pu" (Daftar pustaka), memakai data-page seperti tab lain (Intip Halaman ikut). Tab aktif dihitung dari data-page tiap tab (bukan indeks bab).
- Kode: blok Sesi 64 di app.js (window.__updateTabs(visible,stamps), dipanggil di render()); CSS "Sesi 65" di akhir style.css. Cache: menu-79.
- Diuji HP 390x780 dan desktop 1366x768: 14 tab, klik "Ab" membuka Glosarium dan menandainya aktif, centang muncul pada 01/03/05 (screenshot dilihat), tanpa error JS.
- Belum diuji: layar mendatar, jari sungguhan, mode malam untuk centang.
- Ide lanjutan: gulir tab dengan roda mouse, persen baca di sertifikat, tab Penutup.

## Sesi 66: Garis kemajuan baca di tiap tab + panah keyboard + roda mouse
- Tiap tab bab menampilkan garis putih tipis di dasar tab sepanjang persen halaman bab yang benar-benar terbaca (dari `warbula-dibaca`, RD.set; variabel CSS --rd). Diperbarui saat pindah halaman dan 1,4 detik kemudian (setelah halaman tercatat terbaca). Tab Glosarium/Pustaka tanpa garis.
- Deret tab: panah kiri/kanan, Home, End memindahkan fokus antar tab (Intip Halaman ikut muncul untuk fokus keyboard); roda mouse menggulir deret mendatar bila meluber (HP/layar sempit).
- Kode: blok Sesi 64 di app.js (window.__updateTabs, wheel/keydown di rail); CSS "Sesi 66" di akhir style.css. Cache: menu-80.
- Diuji desktop 1366x768 dan HP 390x780 dengan data baca buatan: --rd 75%/50%/75%/100%/25%/0% benar, Tab+fokus tampak (screenshot dilihat), tanpa error JS.
- Belum diuji: roda mouse nyata di layar sempit, layar mendatar, mode malam untuk garis, pembaca layar.
- Ide lanjutan: persen baca di sertifikat, tab Penutup, tombol "Lanjut ke bab berikutnya" di akhir bab yang menyorot tab berikutnya.

## Sesi 67: Tab bab berikutnya berdenyut di halaman terakhir bab
- Saat halaman terakhir sebuah bab terlihat, tab bab BERIKUTNYA naik sedikit dan berdenyut dengan cincin emas (title "Bab berikutnya"); ketuk untuk langsung lanjut. Hilang begitu pindah halaman. Dengan prefers-reduced-motion: cincin emas statis tanpa gerak. Tidak ada di bab terakhir bernomor ke tab Glosarium (tab ekstra ikut sebagai "berikutnya" bila bab 12 adalah tab sebelumnya).
- Kode: blok Sesi 64 di app.js (__updateTabs); CSS "Sesi 67" di akhir style.css. Cache: menu-81.
- Diuji desktop 1366x768 (halaman 3-4 bab 03 -> tab 04 berdenyut; bab 04 -> tab 05) dan HP 390x780 (halaman 4 dari 4 bab 03 -> tab 04), tanpa error JS.
- Belum diuji: tampilan visual denyut (hanya status kelas diperiksa), layar mendatar, mode malam, pembaca layar.
- Ide lanjutan: persen baca di sertifikat, tab Penutup, menyorot tab berikutnya juga lewat sentuhan geser di tepi.

## Sesi 68: Persen baca di Sertifikat Penjelajah
- Sertifikat (drawCert) kini memuat baris "Halaman dibaca: N dari M (P%)" (huruf miring Georgia, di atas tanggal, y=1020) dari riwayat baca lokal (`warbula-dibaca`, RD.set, halaman 1..M-1). Baris tidak muncul bila belum ada halaman tercatat terbaca. Kartu Penjelajah tidak diubah (barisnya sudah padat).
- Kode: fungsi drawCert di app.js. Cache: menu-82.
- Diuji HP 390x780 dengan data buatan (40 halaman, 12 cap): kanvas sertifikat diambil dan dilihat, tata letak rapi ("40 dari 71 (56%)"), tanpa error JS.
- Belum diuji: sertifikat tanpa riwayat baca (baris disembunyikan), nama sangat panjang, berbagi/unduh nyata.
- Ide lanjutan: tab Penutup, persen baca di Kartu Penjelajah bila ada ruang, geser tepi untuk ganti bab.

## Sesi 69: Tab Penutup di deret tab
- Deret tab kini punya tab ketiga di ujung: "✦" (Penutup, halaman 71), setelah "Ab" (Glosarium) dan "Pu" (Daftar pustaka). Total 15 tab. Perilaku sama (aktif, Intip Halaman, tab berikutnya berdenyut dari Pustaka ke Penutup).
- Kode: daftar judul di blok Sesi 64 app.js. Cache: menu-83.
- Diuji desktop 1366x768 dan HP 390x780: klik tab Penutup -> status "1 dari 2 halaman · Penutup", tab aktif benar, deret tergulir ke tab itu di HP (screenshot dilihat), tanpa error JS.
- Belum diuji: layar mendatar, mode malam, pembaca layar (aria-label tab Penutup = "Penutup").
- Ide lanjutan: geser tepi layar untuk ganti bab, kelompok warna tab ekstra, tab pembatas di bawah buku untuk HP pendek.

## Sesi 70: Pintasan [ dan ] untuk pindah bab
- Tombol `]` membuka bab berikutnya dan `[` bab sebelumnya (lewat tab pembatas: menekan tab yang bersangkutan, jadi semua perilaku tab ikut). Dari sampul/menu `]` membuka bab 01. Tidak aktif saat mengetik atau dialog terbuka. Petunjuk "· tombol [ ] pindah bab" muncul di bilah petunjuk hanya pada perangkat hover lebar >= 900 px.
- Kode: blok Sesi 64 di app.js (keydown), index.html (span .kbd-hint), CSS "Sesi 70". Cache: menu-84.
- Diuji desktop 1366x768: ] ] ] -> Bab 01, 02, 03; [ [ -> 02, 01; [ di bab 01 tetap di 01; tanpa error JS.
- Belum diuji: tampilan visual petunjuk (screenshot tidak dibuka), keyboard non-QWERTY, HP.
- Ide lanjutan: geser tepi untuk ganti bab, tab pembatas di bawah buku untuk HP pendek, persen baca di Kartu Penjelajah.

## Sesi 71: Persen baca di Kartu Penjelajah
- Baris cap di Kartu Penjelajah (drawCard) kini "Cap bab: N dari 12  ·  Dibaca P%" (persen halaman terbaca dari `warbula-dibaca`); bagian "Dibaca" hilang bila belum ada halaman terbaca. Menyelesaikan ide lama "persen baca di sertifikat/Kartu Penjelajah" (sertifikat: sesi 68).
- Kode: fungsi drawCard di app.js. Cache: menu-85.
- Diuji HP 390x780 dengan data buatan (40 halaman, 3 cap): kanvas kartu dilihat, baris muat dan rapi ("Cap bab: 3 dari 12 · Dibaca 56%"), tanpa error JS. Tombol "Bagikan kartu" asli hanya muncul setelah kuis selesai; pengujian memicunya lewat tombol sintetis data-share-card.
- Belum diuji: kartu setelah kuis sungguhan selesai, berbagi/unduh nyata.
- Ide lanjutan: geser tepi untuk ganti bab, tab pembatas di bawah buku untuk HP pendek.

## Sesi 72: Deret tab selebar buku di HP mendatar + uji 360x640 dan layar mendatar
- Uji layar yang belum pernah diuji: HP 360x640 (tab tampak baik, bab 05 aktif, deret tergulir) dan HP mendatar 780x360. Temuan: di layar mendatar deret tab (max-width 420) lebih lebar dari buku satu halaman (~280 px) sehingga tab menjorok ke kiri-kanan buku. Perbaikan: pada lebar viewport < 900 px, max-width deret = lebar .book + 4 px (diatur lewat JS di __updateTabs setiap render); di desktop tetap pakai aturan CSS. Hasil: deret sama lebar dengan buku dan bisa digeser mendatar (screenshot dilihat).
- Catatan: kartu "Istilah hari ini" (sesi 29) masih menutupi bagian bawah buku di layar mendatar/pendek sampai ditutup (belum diubah).
- Kode: blok Sesi 64 di app.js (__updateTabs). Cache: menu-86.
- Diuji HP 360x640 dan 780x360, tanpa error JS.
- Belum diuji: mode malam mendatar, pembaca layar, jari sungguhan.
- Ide lanjutan: kartu Istilah hari ini lebih kecil/di bawah di layar pendek, geser tepi untuk ganti bab.

## Sesi 73: Kartu "Istilah hari ini" ringkas di layar pendek
- Kartu .day-toast (sesi 29) menutupi buku di layar pendek. Kini: tinggi layar <= 700 px -> padding, judul, definisi (2 baris), dan tombol lebih kecil (360x640: tinggi 128 px dari ~170); tinggi <= 480 px (HP mendatar) -> kartu kecil 300 px di pojok kanan bawah tanpa definisi dan tanpa teks "Selamat datang", sehingga buku tidak tertutup. Hanya CSS di akhir style.css. Cache: menu-87.
- Diuji HP 360x640, 780x360, 390x780 (screenshot dilihat), tanpa error JS.
- Belum diuji: mode malam kartu, pembaca layar, kartu dengan rangkaian hari ("🔥 N hari") di layar mendatar (teks itu disembunyikan di <= 480 px).
- Ide lanjutan: geser tepi untuk ganti bab, kartu Istilah hari ini menghilang otomatis setelah beberapa detik di layar pendek.

## Sesi 74: Mode Fokus Baca
- Tombol "Fokus" di bilah alat (sebelum Layar penuh) dan tombol F: bilah atas, judul, tab bab, bilah alat, dan footer disembunyikan; buku dibesarkan memenuhi tinggi layar dan diletakkan di tengah (desktop 1366x768: dari 798x540 menjadi 981x664; 1920x1080 tetap 1020 lebar). Kontrol Kembali/Menu/Berikutnya dan slider halaman tetap ada.
- Pil mengambang di atas ("hlm/bab" + tombol "Keluar fokus Esc") tampil 3,6 detik saat masuk, lalu hilang; muncul lagi saat mouse ke tepi atas, ketukan di tepi atas, atau panah keyboard. Keluar: tombol pil, F, atau Esc (Esc tidak aktif saat dialog terbuka atau layar penuh browser). Tidak disimpan antar kunjungan (sengaja, agar pembaca baru tidak bingung).
- HP mendatar (tinggi <= 520 px): ukuran buku tidak berubah dari sebelumnya, hanya chrome disembunyikan.
- Kode: blok Sesi 74 di akhir app.js, CSS Sesi 74 di akhir style.css. Cache: menu-88.
- Diuji desktop 1366x768 dan 1920x1080, HP 390x780, HP mendatar 780x360 (screenshot dilihat), tanpa error JS; keluar lewat Esc berfungsi.
- Belum diuji: mode malam secara visual, pembaca layar, jari sungguhan, Layar penuh browser bersama Fokus.
- Catatan: kartu lencana baru (toast) tetap bisa menutupi slider di bawah buku.
- Ide lanjutan: geser tepi untuk ganti bab, ingat pilihan Fokus per perangkat, label pil berisi judul bab.

## Sesi 75: Rel Bab di Mode Fokus (jalur bab di tepi bawah + sisa baca)
- Di Mode Fokus tab bab disembunyikan, sehingga pembaca kehilangan peta posisinya. Kini ada "Rel Bab": jalur tipis di tepi bawah layar, satu segmen per tab (12 bab + Glosarium, Pustaka, Penutup = 15 segmen), lebar segmen sebanding jumlah halaman bab. Isi emas = persen halaman yang sudah dibaca (RD); segmen bab yang sedang dibuka lebih tebal. Ketuk/klik segmen = pindah ke bab itu (memakai klik tab yang sama dengan Tab Pembatas, jadi Jejak Baca ikut bekerja). Tombol bisa difokus keyboard; aria-label = nama bab.
- Pil Fokus kini dua baris: baris atas tetap "hlm/bab", baris bawah "sisa N hlm · ≈M mnt" (jumlah kata halaman tersisa di bab dari naskah, 190 kata/menit) atau "Akhir bab". Tidak ada fakta baru.
- Kode: blok Sesi 75 di akhir app.js memakai jembatan window.__rb (dipasang di dekat `var tabEls=null;`) karena app.js tidak membuka lingkup chapters/pages/tabEls ke luar; CSS Sesi 75 di akhir style.css. Padding bawah Fokus dinaikkan agar Kembali/Menu/Berikutnya tidak tertimpa rel. Cache: menu-93.
- Diuji desktop 1366x768, HP 390x780, HP mendatar 780x360 (screenshot desktop dan mendatar dilihat), tanpa error JS; klik segmen ke-7 pindah bab dan sisa baca ikut berubah.
- Catatan: pada HP mendatar halaman sudah bisa digulir sebelumnya (tinggi 444 dari 360); rel tetap menempel di tepi layar.
- Publikasi artifact sesi ini TIDAK disetujui pemilik (publish ke DRouz9ZhV54BfVRmwXb9Ps ditolak "No approval received"); versi terbaru ada di warbula.html (build_single) dan zip ini. Terbitkan ulang di sesi berikut.
- Belum diuji: mode malam secara visual, ketukan jari sungguhan di rel (zona 22 px dekat indikator rumah iOS), pembaca layar.
- Ide lanjutan: ingat pilihan Fokus per perangkat, geser jari di rel untuk menggulung antar-bab dengan pratinjau Intip Halaman, label pil memuat judul bab.

## Sesi 76: Geser di Rel Bab (scrub) dengan balon judul bab
- Rel Bab (Mode Fokus) kini bisa digeser: tekan/sentuh lalu geser menyusuri segmen, balon di atas rel menampilkan judul bab yang disorot (segmen menebal); lepas jari = pindah ke bab itu (memakai klik segmen yang sama, jadi Jejak Baca ikut). Di desktop balon muncul saat kursor melayang; fokus keyboard juga menampilkan balon. Ketukan biasa tetap bekerja.
- Kode: blok Sesi 76 di akhir app.js (pointer events + setPointerCapture, touch-action:none di rel), CSS Sesi 76 di akhir style.css. Bug saat uji: klik sintetis ikut tertelan flag skip; diperbaiki dengan memanggil klik sebelum flag. Cache: menu-93.
- Diuji desktop 1366x768 (screenshot dilihat) dan HP 390x780: balon tampil, lepas = pindah bab, tanpa error JS. Catatan: di HP kartu "Istilah hari ini" bisa menutupi rel sebelum ditutup.
- Belum diuji: jari sungguhan, mode malam secara visual, pratinjau halaman (Intip) di balon. Ide lanjutan: pratinjau Intip Halaman di balon, ingat pilihan Fokus per perangkat, judul bab di pil Fokus.

## Sesi 77: Mode Fokus diingat per perangkat
- Pilihan Mode Fokus kini disimpan di localStorage `warbula-fokus` (1/0): bila pembaca keluar saat Fokus menyala, buku dibuka kembali dalam Fokus (tombol #focusButton diklik otomatis setelah 600 ms); Esc/Keluar fokus menyimpan 0. Tanpa login, hanya di peramban. Cache: menu-93.
- Diuji HP 390x780 dan desktop 1366x768: nyalakan, muat ulang, tetap Fokus; Esc menyimpan 0; tanpa error JS. Belum diuji: localStorage diblokir (dibungkus try/catch), jari sungguhan.
- Ide lanjutan: pratinjau Intip Halaman di balon scrub, judul bab di pil Fokus, kedipan transisi saat Fokus dipulihkan.

## Sesi 78: Judul bab muncul sebentar di Rel saat pindah bab (Mode Fokus)
- Di Mode Fokus, tiap kali bab yang sedang dibuka berganti (ketuk tab, geser rel, tombol Bab berikut, pintasan [ ]), balon judul bab (mis. "Bab 05: Monumen Soerjo") muncul 2,4 detik di atas segmen bab itu lalu hilang. Memakai balon .rb-tip sesi 76; tidak muncul saat pembaca sedang menggeser rel, saat 2,5 detik pertama setelah muat, atau di luar Fokus. Cache: menu-93.
- Diuji HP 390x780 (screenshot dilihat) dan desktop 1366x768: balon tampil lalu hilang, tanpa error JS. Bug saat uji: perpindahan pertama dari sampul tertelan; diperbaiki dengan jeda awal berbasis waktu. Belum diuji: jari sungguhan, mode malam secara visual.
- Ide lanjutan: pratinjau Intip Halaman di balon scrub, kedipan transisi saat Fokus dipulihkan, getar halus (vibrate) saat scrub melewati batas bab di HP.

## Sesi 79: Rel Bab: getar halus saat scrub + navigasi panah di rel
- Saat menggeser rel di HP, ponsel yang mendukung navigator.vibrate bergetar 8 ms tiap melewati batas segmen bab (tanpa dukungan: diam, tanpa error). Di rel, fokus keyboard kini bisa dipindah dengan panah kiri/kanan/atas/bawah, Home, dan End (balon judul ikut muncul lewat focusin sesi 76); Enter/Spasi membuka bab. Cache: menu-93.
- Diuji HP 390x780 dan desktop 1366x768 dengan navigator.vibrate tiruan: End memfokus segmen ke-15, geser melewati 4+ segmen memanggil getar, tanpa error JS. Belum diuji: getaran perangkat sungguhan, pembaca layar.
- Ide lanjutan: pratinjau Intip Halaman di balon scrub, kedipan transisi saat Fokus dipulihkan, pengaturan "getar" bisa dimatikan.

## Sesi 80: Intip Bab (kartu pratinjau di atas Rel Bab)
- Saat pembaca menggeser rel (HP) atau melayangkan kursor / memfokus segmen dengan keyboard (desktop) di Mode Fokus, kini muncul kartu pratinjau di atas balon judul: foto pertama bab (bila ada; maskot dilewati), judul halaman pembuka, kalimat pembuka dari naskah (maks 128 huruf, dipotong di batas kata), dan "N hlm · dibaca X%". Semua dari content.js, tidak ada fakta baru. Lepas jari tetap pindah bab; kartu hilang bersama balon.
- Kode: blok Sesi 80 di akhir app.js (MutationObserver pada kelas .rb-pick), CSS Sesi 80 di akhir style.css. Cache: menu-94.
- Diuji desktop 1366x768 (screenshot dilihat), HP 390x780 saat geser (screenshot dilihat, kartu muat 8-272 px), HP mendatar 780x360, tanpa error JS.
- Catatan: bab 07 (Penthul Melikan) tidak punya foto (hanya video), jadi kartunya teks saja; kartu "Istilah hari ini" di HP masih menutupi rel sampai ditutup (tes memakai penutupan manual).
- Belum diuji: jari sungguhan, mode malam secara visual, pembaca layar.
- Ide lanjutan: kartu Istilah hari ini otomatis menyingkir di Mode Fokus, kedipan transisi saat Fokus dipulihkan, pengaturan getar bisa dimatikan.

## Sesi 81: Kartu Istilah hari ini menyingkir di Mode Fokus
- Di Mode Fokus kartu .day-toast naik 34 px sehingga Rel Bab tetap terlihat dan bisa digeser, lalu memudar sendiri setelah 6 detik (tombol tak bisa diketuk lagi setelah itu; istilahnya tetap bisa dibuka lewat Glosarium). Hanya CSS di akhir style.css; di luar Fokus kartu tidak berubah. Prefers-reduced-motion: tanpa gerak, hilang setelah 6 detik. Cache: menu-95.
- Diuji HP 390x780 (screenshot dilihat): awal terlihat di atas rel, setelah 6 detik visibility hidden, tanpa error JS. Belum diuji: desktop/HP mendatar setelah perubahan, mode malam, jari sungguhan.
- Ide lanjutan: kedipan transisi saat Fokus dipulihkan, pengaturan getar bisa dimatikan.

## Sesi 82: Tombol Getar di pil Fokus
- Pil Fokus kini punya tombol ikon "〰" (nyala) / "〰✕" (mati) di sebelah "Keluar fokus", hanya bila perangkat mendukung navigator.vibrate. Mematikannya membungkam getar 8 ms di Rel Bab (sesi 79); pilihan disimpan di localStorage `warbula-getar` (nyala bawaan), aria-pressed + aria-label "Getar di rel bab: nyala/mati". Menyalakan kembali memberi getar uji 12 ms. Kode: blok Sesi 82 di akhir app.js, CSS di akhir style.css. Cache: menu-96.
- Diuji HP 390x780 dan desktop 1366x768 dengan navigator.vibrate tiruan: scrub 4 getar saat nyala, 0 saat mati, tanpa error JS. Label teks awalnya memotong "hlm/bab" di pil HP, jadi diganti ikon.
- Belum diuji: getaran perangkat sungguhan, mode malam, pembaca layar, desktop/HP mendatar setelah perubahan sesi 81.
- Ide lanjutan: kedipan transisi saat Fokus dipulihkan, pratinjau Intip Bab menyorot halaman terakhir dibaca.

## Sesi 83: Istilah hari ini jadi pil ringkas (tidak menutupi sampul)
- Kartu .day-toast yang menutupi bagian bawah sampul dan tombol alat saat buka pertama kini muncul sebagai pil satu baris (titik emas, "Istilah hari ini", nama istilah, tanda ›). Ketuk atau Enter/Spasi membuka kartu penuh seperti semula (Buka Glosarium / Tutup). Di desktop pil berada di kiri bawah, di HP di tengah bawah, jauh dari tombol alat. Kode: blok Sesi 83 di akhir app.js (MutationObserver), CSS Sesi 83 di akhir style.css. Cache: menu-97.
- Diuji HP 390x780 dan desktop 1366x768 (screenshot dilihat), HP mendatar 780x360 (kelas dt-mini terpasang), ketuk membuka kartu penuh, tanpa error JS. Belum diuji: mode malam secara visual, pembaca layar, jari sungguhan.
- Ide lanjutan (arah UI/UX): kedipan transisi saat Fokus dipulihkan, ritme jarak dan bayangan tombol alat, pratinjau Intip Bab menyorot halaman terakhir dibaca.

## Sesi 84: Kisi alat baca 4x2 di HP + pil Istilah memudar sendiri
- Di HP (<=600px) tombol alat di bawah buku kini kisi 4 kolom x 2 baris (8 tombol, tidak ada tombol yatim), label 11px, tombol bergradasi lembut dengan garis dan bayangan halus, efek tekan. Pil Istilah hari ini (sesi 83) memudar sendiri setelah 8 detik supaya tidak menutupi baris alat kedua; di Mode Fokus aturan sesi 81 tetap berlaku. Hanya CSS di akhir style.css. Cache: menu-98.
- Diuji HP 390x780 (screenshot dilihat, termasuk setelah pil hilang), HP 360x640 dan desktop 1366x768 tanpa error JS. Belum diuji: mode malam secara visual, jari sungguhan.
- Ide lanjutan: kedipan transisi saat Fokus dipulihkan, ikon Layar penuh sedikit lebih besar, ritme jarak bilah kemajuan halaman.

## Sesi 85: Dok alat desktop satu baris
- Di desktop/tablet (>600px) alat di bawah buku kini satu "dok" pil melayang (latar gradasi lembut, garis tipis, bayangan) berisi 9 tombol dalam SATU baris; sebelumnya "Layar penuh" membungkus jadi tombol yatim di baris kedua. Fokus dan Layar penuh dipisah garis tipis, hover/tekan berwarna, ikon seragam 16px, petunjuk keyboard dipindah ke bawah dok. HP tidak berubah (kisi 4x2 sesi 84). Hanya CSS di akhir style.css. Cache: menu-99.
- Diuji desktop 1366x768, 1024x700, tablet 768x900 (screenshot dilihat; satu baris, tanpa gulir mendatar) dan HP 390x780, tanpa error JS. Belum diuji: mode malam secara visual, jari sungguhan.
- Tambahan 85b (permintaan pemilik): dok sampul ditata ulang — "Peta halaman" di KIRI, tombol kompas Mulai di KANAN, keduanya diperkecil (46px) dan sejajar tengah dengan nama penulis (margin -20px kompas dihapus). CSS Sesi 85b di akhir style.css. Cache: menu-100.
- 85c (tombol play di pojok kanan sampul) DIBATALKAN atas permintaan pemilik; kembali ke dok 85b (Peta kiri, kompas Mulai kanan, 46px sejajar). Cache: menu-102.
- Ide lanjutan: kedipan transisi saat Fokus dipulihkan, ikon Layar penuh SVG seragam, pratinjau Intip Bab menyorot halaman terakhir dibaca.

## Sesi 86: Buku Catatan (simpan kutipan pilihan, lokal)
- Fitur pengalaman baca baru (bukan lencana). Saat pembaca menyorot teks di halaman, di samping "❝ Bagikan kutipan" muncul tombol "✎ Simpan". Kutipan (min. 15 huruf, maks 320) disimpan di localStorage `warbula-catatan` (maks 100; teks, nomor halaman cetak, indeks halaman, judul halaman; duplikat ditolak) dan muncul toast "Tersimpan di Buku Catatan (n)" dengan tombol "Lihat".
- Dialog "Buku Catatan" (#noteDialog, dibuat lewat JS): daftar kutipan terbaru dulu, tiap butir punya "Buka halaman →" (menutup dialog, Peta Halaman, dan Daftar isi lalu go(i,false)) dan "Hapus"; "Salin semua" menyalin semua kutipan beserta judul dan hlm. Teks pembaca dimasukkan dengan textContent (aman dari HTML). Pintu masuk: toast, tombol \"📓 Buku Catatan (n)\" di baris tombol Peta Halaman (tombol G), dan pintasan keyboard **C** (tidak aktif saat mengetik/ada dialog terbuka). Tanpa login, tanpa server, tanpa fakta baru.
- Kode: blok "Sesi 86" DI DALAM init() app.js (sebelum penutup init, butuh quoteText/quotePage/pageInfo/book/go); tombol Simpan mengikuti posisi tombol kutipan lewat MutationObserver pada #quoteShare. CSS "Sesi 86" di akhir style.css. `window.__notes` untuk pengujian. Cache: menu-103.
- Diuji HP 390x780 (emulasi sentuh) dan desktop 1366x768: sorot paragraf -> dua tombol tampil berdampingan, Simpan -> toast dan 1 catatan (hlm 9, indeks 9 cocok dengan folio), Lihat membuka dialog (screenshot dilihat), Buka halaman dari bab lain kembali ke hlm 9, tersimpan setelah muat ulang, Hapus -> 0, tanpa error JS.
- Belum diuji: mode malam secara visual, jari sungguhan (sorot dengan sentuhan nyata), pembaca layar, localStorage diblokir (dibungkus try/catch), sorot teks yang melintasi dua halaman di desktop.
- Artifact: Vpj5Q557... sudah tidak bisa diperbarui; terbit baru: https://claude.ai/artifact/Gq7CQw8pykowT2wFMbFrou (perbarui yang ini di sesi berikutnya bila bisa).
- Ide lanjutan: tanda kecil di halaman/tab yang punya catatan, menyorot ulang kutipan tersimpan di halaman, bagikan satu catatan sebagai kartu, ekspor catatan.

## Sesi 87: Poles UI/UX (arah baru dari pemilik: perbaikan dan percantik UI/UX)
- Audit HP 390x780, 360x640, desktop 1366x768 (screenshot dilihat). Temuan: baris alat kedua terpotong di dasar layar HP; ikon \"Layar penuh\" masih karakter teks kecil (tidak seragam); deret tab terpotong di kanan tanpa petunjuk bisa digeser.
- Perbaikan: ikon Layar penuh jadi SVG (panah diagonal, beda dari Fokus); semua ikon alat 18px, garis seragam; efek tekan halus; cincin fokus emas 3px untuk keyboard di semua tombol/tautan; judul \"Ngawi, dalam lembar cerita.\" dipadatkan di HP <=860 px tinggi (subjudul disembunyikan) dan tombol alat 48 px sehingga kedua baris alat muat di 390x780 (dasar alat 756 dari 780); deret tab HP memudar di tepi yang masih bisa digeser (kelas fade-l/fade-r, diatur interval kecil di akhir app.js).
- Cache: menu-104. Diuji tiga ukuran, tanpa error JS. Belum diuji: mode malam secara visual, 360x640 masih perlu gulir sedikit (alat dasar 715 dari 640), jari sungguhan.
- Tugas sesi berikut: lanjut poles (ritme jarak, kontras teks kecil, Menu Utama, sampul, dialog) bukan fitur baru.

## Sesi 88: Tampilan HP mengikuti mockup dari pemilik (hp.jpg)
- Hanya layar <=600 px. Header: ikon bulat krem (Dengarkan, Malam, Penanda, Daftar isi; tombol Home header disembunyikan karena ada Beranda di bawah). Sampul: judul \"Ngawi, dalam lembar cerita.\" dan deret tab disembunyikan selama sampul tampil (kelas body `on-cover`, dihitung tiap 500 ms dari posisi .cover-art); dok lama .cv-start/.cv-side di sampul disembunyikan di HP.
- Pil hijau lebar #cvPill di bawah sampul: ikon kompas kiri, \"Lanjut Membaca\" + \"Halaman N · P% selesai\" (dari `warbula-last` dan `warbula-dibaca`; belum pernah baca: \"Mulai Menjelajah\" + \"12 bab · peta · kuis\"), ikon perahu kanan; ketuk mengklik .cv-side/.cv-start yang sudah ada.
- Bilah tab bawah tetap (fixed) 5 item datar: Beranda (membuka Menu utama lewat #homeButton), Galeri, Acak, Lini masa, Lainnya. \"Lainnya\" membuka lembar kecil #moreSheet berisi Bagikan, Cari, Belum dibaca, Fokus, Layar penuh (tombol proxy yang meng-klik tombol asli, jadi semua fitur lama tetap jalan; tombol asli itu disembunyikan di HP). Bilah dan pil disembunyikan di Mode Fokus (body.fokus). Pil Istilah hari ini dan toast catatan dinaikkan agar tidak tertimpa bilah.
- Kode: blok \"Sesi 88\" di akhir app.js dan CSS \"Sesi 88\" di akhir style.css. Cache: menu-105.
- Diuji HP 390x780 (screenshot dilihat): sampul, pil (\"Halaman 9 · 6% selesai\"), Lainnya -> Cari membuka dialog, pil membuka halaman terakhir, Fokus menyembunyikan bilah, tanpa error JS.
- Belum diuji: mode malam untuk bilah/pil, 360x640 dan HP mendatar, desktop tidak berubah, jari sungguhan. Ide: penanda aktif pada item bilah, slider gaya bambu seperti mockup, ikon header 4 bulat bertema (mockup memakai ikon catur/tanaman/jejak: belum diterapkan, tetap fungsi asli).

## Sesi 89: Percantik HP tanpa menghilangkan fitur
- Permintaan pemilik: jangan hilangkan fitur, cukup diperbaiki. Perubahan awal sesi 89 (logo buku dihapus, ikon Penanda/Daftar isi diganti, tab Lainnya dipindah ke tombol ⋯, label "Bagian awal" dipotong) DIKEMBALIKAN seperti sesi 88: 5 tab bawah termasuk Lainnya, semua ikon dan label asli.
- Yang dipertahankan (hanya gaya): slider halaman bergaya bambu dengan kenop bulat, sudut atas bilah bawah membulat. Cache: menu-107. 89c: pil Mulai Menjelajah/Lanjut Membaca diperkecil dan dipadatkan (tinggi 46px, ikon 34px). Cache: menu-108.
- Ide: ikon header bertema HANYA bila pemilik minta; sampul selebar layar; hiasan sungai.

## Sesi 90: Laci alat HP
- Lembar Lainnya jadi laci (Semua alat): Bagikan, Cari, Belum dibaca, Fokus, Layar penuh, Peta halaman, Halaman tersimpan, Mode malam, Dengarkan, Tentang & ekspor (proxy klik, tidak ada fitur dihapus). Cache: menu-109.

## Sesi 91: Header HP 2 tombol
- Header HP hanya: Tentang & ekspor (#aboutHeader, proxy #openAbout) + Daftar isi. Dengarkan, Mode malam, Tandai halaman dipindah ke laci (Semua alat; tombol asli disembunyikan di HP, fitur tetap). Cache: menu-110.

## Sesi 92: Footer HP disembunyikan, slider bambu dan status halaman dipadatkan
- Footer (WARBULA, slogan, Tentang buku & ekspor) disembunyikan di HP (Tentang sudah di header). Slider bambu 9px, kenop 18px, teks status 11px. Cache: menu-111.

## Sesi 93: Baris bambu di tengah ruang kosong HP
- main jadi flex kolom; .reader-controls margin auto sehingga baris bambu berada di tengah ruang antara pil dan bilah bawah. Cache: menu-112.

## Sesi 94: Audit UI/UX HP dan perbaikan (hanya CSS, blok "Sesi 94" di akhir style.css; tanpa fitur baru)
Temuan dan perbaikan (diukur dengan Playwright di 360x640, 375x667, 390x740, 390x780, 393x852, 412x915):
- Daftar isi tertimpa bilah bawah, pil, dan toast (z-index 20/21 vs 45-90): .shade 100, .drawer 101; tombol tutup 48px; kontras teks drawer dinaikkan dari 2,3-3,6:1 ke >=4,5:1 (berlaku semua lebar).
- HP pendek harus digulir ±21px dan slider tertutup bilah: ukuran buku kini min(420px, lebar-16px, (tinggi - --chrome) x 0,7385); --chrome 244px, 213px untuk tinggi <=760px (judul "Ngawi, dalam lembar cerita." disembunyikan dan header 54px di tinggi itu). Margin main 18 -> 8px. Skala halaman 390px: 0,737 -> 0,778; 412px: 0,783 -> 0,825; 360x640: 0,675 -> 0,656 (turun sedikit demi tanpa gulir).
- Slider bambu sulit digeser: area sentuh 9 -> 30px (garis tetap 9px, kenop 26px) dan .reader-controls dinaikkan (z-index 6) karena .book-viewport (padding bawah 10px, transparan) menutupi bagian atas slider sejak dulu.
- Tombol Kembali/Menu/Lanjut dalam halaman: area ketuk ±15px -> penuh tinggi pil + perluasan tak terlihat 8px (::after). Pil 35 -> 38 unit.
- Teks kecil dalam buku dinaikkan (kicker 10,5; nomor kartu 10,5; opsi dan tombol kuis 13; tautan Glosarium/Pustaka/Lencana 13; sampul 9,5-10). Rata-rata elemen teks <9px efektif per halaman: 7,3 -> 3,3 (390px). Kartu kuis dirapatkan agar tidak bertabrakan dengan nomor halaman (sisa ruang 11,7-15,5 unit, tetap setelah Periksa).
- Tab bab 31x32 -> 35x36 (aktif 40x42). Header: subjudul merek 6 -> 9px. Baris "Ditulis oleh" di sampul kini di tengah.
- Pil "Istilah hari ini" menimpa tombol Mulai Menjelajah di layar pendek dan mencegat ketukan: disembunyikan di tinggi <=720px (istilah tetap lewat Glosarium dan Acak); di layar lebih tinggi dirampingkan dan diletakkan tepat di atas bilah. Toast lencana diangkat di atas bilah.
- Cacat lama mode malam: html[data-malam] main{filter} menjadikan <main> containing block sehingga bilah bawah (fixed) naik ±96px, menutupi buku/slider, dan laci Lainnya menutupi tombolnya sendiri. Filter dipindah ke html[data-malam] main>*. Laci Lainnya kini ikut gelap.
- HP mendatar: header 65 -> 50px, subjudul dan judul pembuka disembunyikan. Buku tetap perlu digulir (menyusutkannya membuat teks tak terbaca); gunakan mode Fokus.
Uji: crawl 70 halaman x 3 ukuran (390x780, 360x640, 412x915): 0 tabrakan/terpotong/overflow, 0 error JS. Alat uji disimpan di folder uji-hp.
Belum diuji: Safari iOS dan jari sungguhan. Catatan salinan untuk pemilik (tidak diubah): dialog Tentang memuat teks pengembang (GitHub Pages, PETUNJUK-GITHUB-PAGES.md).
Susulan (komentar pemilik di artifact): kotak di logo sampul mode gelap. assets/logo-stkip.png berlatar putih tidak transparan (kotaknya hanya ditutupi mix-blend-mode:multiply yang gagal di mode gelap karena .cover-title membuat grup filter terpisah), dan warna kedua logo terbalik 3x (filter main>* + penyeimbang .cover-title + aturan ".page-content img"). Perbaikan: latar logo STKIP dibuat transparan (flood-fill dari tepi + matte putih di pita tepi 2px; berkas asli disimpan sebagai assets/logo-stkip-asli.png) dan html[data-malam] .cover-title img{filter:none}. src logo-stkip diberi ?v=transparan-1. Cache: menu-114.

## Sesi 95: Header dikecilkan dan dipadatkan (komentar pemilik di artifact; hanya CSS, blok "Sesi 95" di akhir style.css)
- Komentar: "ini dikecilkan dan dipadatkan, logo jangan hilang". Header HP (<=800px) 54 -> 46px, nama WARBULA 13px, subjudul 7,5px, logo buku 27x30 (tetap tampil di semua ukuran, termasuk HP mendatar), tombol header 38px. Desktop 76 -> 64px, WARBULA 16px, logo 36x39.
- Subjudul "WARISAN BUDAYA LOKAL" kini tetap tampil juga di HP mendatar (sebelumnya disembunyikan).
- Uji Playwright 390x780, 360x640, 740x360, 1366x768: logo terlihat, 0 error JS, tanpa overflow baru (overflow mendatar 98px di HP mendatar sudah ada sebelumnya). Cache: menu-115.
- Komentar kedua: "yg ngawi itu taruh atas di header, cukup ngawi". Judul "Ngawi, dalam lembar cerita." di atas buku dihapus; header kini memuat satu judul "Ngawi" (Georgia, di tengah antara merek dan tombol) di semua ukuran, termasuk HP (sebelumnya judul header disembunyikan di <=800px). Teks "Buku Jelajah / Kebudayaan Ngawi" di header diganti. Blok "Sesi 95b" di akhir style.css. Uji 390x780, 360x640, 740x360, 1366x768: 0 error JS. Cache: menu-116.
- Komentar ketiga: "dua tombol ini diperindah, dibuat inovasi icon nya, penempatan indah sejajar presisi" (tombol Tentang dan Daftar isi di header). Ikon baru: Tentang = lencana bersudut tak simetris (gema bentuk logo) berisi "i"; Daftar isi = buku terbuka dengan baris daftar dan pita penanda. Ikon Tentang di kamus ikon app.js (kunci about) ikut diganti. Gaya semua tombol header seragam: gradasi krem-emas, tepi emas, bayangan lembut, keadaan tekan. Penempatan diukur: pusat tombol = pusat header (23px di HP), ikon tepat di tengah tombol (selisih 0px), jarak antartombol 8px, margin kiri logo = margin kanan tombol = 12px. Tombol HP 38 -> 36px agar tidak menyentuh pita hias. Blok "Sesi 95c" di akhir style.css. Cache: menu-117.
- Komentar keempat: "bagian bab berikutnya dihapus saja, ganti menu yang menyala, menu menyala ada tulisan kecil bab berikutnya; tulisan selanjutnya hilang/transparan sekali" (nav dalam halaman Kembali | Menu | Lanjut). Tombol hijau "Bab berikut" dihapus. Di halaman akhir bab, tombol Menu menyala (krem-emas berdenyut lembut, mati bila prefers-reduced-motion) dengan tulisan kecil "bab berikutnya"; mengetuknya membuka Menu utama tempat ubin bab berikut bertanda "Berikutnya". Lanjut di akhir bab nonaktif tetapi kini terbaca (opacity 1, warna #587058, kontras ~5:1; sebelumnya opacity .38-.4). app.js: footer() memuat .nav-text/.nav-hint, logika next/menu di pembaruan halaman (kelas .glow di tombol menu; kelas next-chapter tidak dipakai lagi). Panah samping desktop, tombol ] dan tab bab tetap bisa pindah bab. Blok "Sesi 95d" di akhir style.css. Uji: crawl 70 halaman di 390x780 dan 360x640 tanpa tabrakan/terpotong/meluap, 0 error JS. Cache: menu-118.
- Koreksi komentar kelima: "tombol yang tidak berfungsi dalam kasus tertentu dibuat transparan hilang, jangan kelihatan". Tombol nav dalam halaman yang nonaktif (Lanjut di akhir bab, Kembali di halaman pertama bab) kini tidak terlihat sama sekali (visibility:hidden, posisi tombol lain tetap) beserta pembatas di sebelahnya (diatur di app.js). Ini menggantikan gaya "nonaktif tetap terbaca" di Sesi 95d. Cache: menu-119.
- Komentar keenam (tombol Menu menyala): "tambahi cahaya glowing loop, kurang rapi masih keluar batas, rapikan, sejajar, perkecil". Tombol diperkecil (tinggi 30 satuan di bilah 38, lebar min 92; teks Menu 11px, hint 6,5px, ikon 11px), kini sepenuhnya di dalam bilah (celah atas = bawah, 2,6-3,3px di 360-412px), pusat tombol = pusat bilah (selisih <1px), ikon dan teks tepat di tengah vertikal tombol (selisih 0px). Glow luar yang keluar batas dihapus; cahaya hanya di dalam tombol: denyut cahaya dalam (inset) dan kilau putih yang menyapu kiri ke kanan, berulang tanpa henti; dimatikan bila prefers-reduced-motion. Blok "Sesi 95f" di akhir style.css. Cache: menu-120.

## Sesi 96: Sungai di latar bawah HP + bilah bawah transparan (dari gambar generate pemilik)
- Latar sungai: assets/sungai-hp.svg (watercolor teal, riak putih, tepi hijau) dipasang sebagai body::after fixed di dasar layar HP (<=600px), di belakang pil, slider bambu, dan bilah bawah; pointer-events none, hilang di Mode Fokus, lebih gelap di mode malam. main diberi z-index 1 agar buku tetap di atas sungai.
- Bilah tab bawah: latar krem 42% transparan + blur 6px sehingga sungai tampak tembus; teks tetap terbaca. Mode malam memakai inversi bawaan (bilah masuk main>*), teks diberi warna lebih gelap pra-inversi.
- build_single.py: svg kini bermime image/svg+xml. Blok "Sesi 96" di akhir style.css. Cache: menu-121.
- 96b (komentar: gambar kurang dalam/jauh): sungai digambar ulang dengan perspektif lewat gen_sungai.py (jalankan dari folder proyek; menulis assets/sungai-hp.svg): ujung jauh menyempit dan berkabut, kelokan S, air makin gelap dan lebar ke arah pembaca, riak makin besar/jarang di dekat, batu berbuih, rumput tepi membesar, pohon jauh buram. Tinggi lapisan min(330px,43dvh). Cache: menu-122, svg ?v=sungai-2.
- 96c: sungai kini memakai gambar cat air dari pemilik (assets/sungai-latar.webp, latar kertas dipotong jadi transparan, memudar di atas); CSS body::after: tinggi min(330px,42dvh), posisi 62% bawah, mask fade atas. sungai-hp.svg/gen_sungai.py tidak dipakai lagi (cadangan). Mode malam: sungai opacity .55 gelap, bilah bawah lebih pekat agar teks terbaca. Cache: menu-123, webp ?v=sungai-3.
- 96d (komentar: kapalnya bisa bergerak mengarungi lautan): ikon kapal di pil Mulai Menjelajah/Lanjut Membaca dipecah jadi grup kapal (.bt) + dua garis gelombang (.wv, .wv2) di app.js; CSS "Sesi 96d": kapal berayun dan naik-turun 4,2 dtk, gelombang bergulir terus ke kiri (2,4 dtk dan 3,8 dtk), mati bila prefers-reduced-motion. Cache: menu-124.
- 96e (permintaan pemilik: bab 10 "Dalam penyusunan" diisi): content.js bab 10 "Beragam bentuk. Satu warisan kita.": halaman pembuka kini berisi kalimat pengantar + catatan (chip "Dalam penyusunan" dihapus); halaman "Temukan persamaan dan bedanya" diubah dari kind activity (kotak Ruang cerita) menjadi article berisi perbandingan tiga kelompok (tempat sejarah, seni pertunjukan, tradisi masyarakat) + pertanyaan fungsi museum/monumen. Isi HANYA dari naskah bab 3-9 (tanpa fakta baru). Jumlah halaman tetap, nomor halaman tidak berubah. crawl 70 halaman 390x780 dan 360x640: 0 tabrakan/meluap. Cache: menu-125.
- 96f (komentar: yang ada garis dan warna dirapikan, tulisan tepat tidak meluap): kotak hijau "Ayo pikirkan" di halaman 38 menumpuk di bawah bilah nomor halaman (-3,9 satuan). Teks halaman 38 dipadatkan; kini jarak kotak ke bilah 40 satuan di 390x780 dan 360x640. Alat baru uji-hp/boxes.py mengukur jarak semua kotak berwarna/bergaris ke bilah di semua halaman: hanya kartu kuis bab 12 yang sempit (4,7-8,5 satuan di 360x640, masih di dalam). Cache: menu-126.
- Uji Playwright 390x780 terang dan malam: 0 error JS. Belum diuji: 360x640 dan HP mendatar, jari sungguhan.

- Sesi 97 (komentar pemilik pada artifact): tombol "Bagikan ↗" di toast lencana (#badgeToast .bt-share) diganti ikon bagikan SVG saja, tanpa teks; lingkaran 44x44, rata tengah vertikal, teks lencana (.bt-open) mengisi sisa ruang. Label aria dan title "Bagikan" tetap. Tombol Bagikan di dialog koleksi lencana tidak diubah. Belum diuji visual di HP. Cache: menu-127.

- Sesi 98 (permintaan pemilik, tangkapan layar dialog "Bagikan lencana"): judul terpecah dua baris dan label/judul bergeser ke kiri karena tombol tutup memakai float:right. Kini #shareDialog: tombol tutup absolut di pojok kanan atas (lingkaran 44px), label "LENCANA" dengan garis emas di kiri-kanan, judul Georgia tebal satu baris (clamp 24-30px, text-wrap:balance) dengan garis emas pendek di bawahnya, semuanya rata tengah. Berlaku untuk semua isi dialog Bagikan (hasil, halaman, kutipan, lencana, sertifikat). Diukur Playwright 407x900 dan 360x640: pusat label = pusat judul = pusat dialog, judul tidak menimpa tombol tutup, 0 error JS. Cache: menu-128.

- Sesi 99 (komentar pemilik pada kartu bab di menu): cahaya emas kartu "Berikutnya" (.chapter-tile.next-up, cincin 2-7px + animasi nextUp) terpotong rata di tepi kiri/kanan karena .page-body.menu-page memakai overflow:hidden persis selebar kisi. Perbaikan: #book .page-body.menu-page diperlebar 14 satuan ke kiri-kanan (margin -14px, padding 14px) sehingga ukuran kartu tidak berubah, tetapi cahaya punya ruang. Diukur Playwright untuk 12 kartu di 390x780, 360x640, dan 1366x768: ruang bebas kiri/kanan 4,6-5,8 px, atas/bawah jauh dari tepi, 0 error JS. Cache: menu-129.

- Sesi 100 (komentar pemilik: kotak "Catatan Jelajah" dan isi halaman banyak terpotong di semua bab): diukur di 73 halaman, pada ukuran teks normal isi paling bawah 590 dari batas 602 (garis folio), jadi kanvas 480x650 CUKUP dan tidak diperpanjang. Penyebab terkuat: ukuran font perangkat pemilik membesar (judul dialog tampak ~1,4x), teks halaman ikut membengkak lalu menabrak folio dan terpotong. Simulasi font 1,3x: 48 halaman menabrak folio, 38 terpotong. Perbaikan: html,body{text-size-adjust:100%} (kunci ukuran teks; kanvas fixed). Belum terbukti di HP pemilik: jika masih terpotong, kemungkinan WebView mengabaikan CSS ini; langkah berikut = deteksi faktor pembesaran dengan elemen probe dan perpanjang kanvas seragam (ATURAN-TATA-LETAK mengizinkan jumlah halaman bertambah; tinggi kanvas 650 baru boleh diubah atas izin pemilik, yang kini diberikan pada komentar ini). Skrip ukur: /tmp/callouts.py (tidak ikut zip). Cache: menu-130.

- Sesi 101 (tangkapan layar pemilik: kotak "Catatan Jelajah" bab 03 hlm 1 tertimpa pil Menu/Lanjut; text-size-adjust sesi 100 tidak cukup): di HP pemilik teks tampil lebih besar/lebar daripada di Chromium uji (font bawaan atau text-zoom WebView). Perbaikan: window.fitText() di akhir app.js, dipanggil tiap render() dan setelah document.fonts.ready. Untuk tiap halaman yang tampak (kecuali menu), bila isi paling bawah melewati garis folio, font-size dan line-height seluruh isi halaman itu diperkecil bertahap 3% sampai muat (batas bawah 72%); halaman yang sudah muat tidak disentuh (data-fit). Diuji 390x780, 360x640, 1366x768 dengan font-size-adjust:0.62 (teks ~20% lebih besar): 4 halaman meluap tanpa perbaikan, 0 setelahnya (pengecilan 3-9%), 0 error JS. Alat uji: t101.py (tidak ikut zip). Belum terbukti di HP pemilik; bila masih terpotong, minta tangkapan layar baru. Cache: menu-131. Artifact baru (akun saat ini): https://claude.ai/artifact/EyCTgFMTUfHrnS2cFoZ9q8

- Sesi 102 (perapian kode tahap A, tampilan TIDAK berubah): app.js (satu file 134 KB, baris ribuan huruf) diformat ulang dengan Prettier lalu dipecah ke folder js/: inti.js (renderer + init), mode-malam.js, mode-fokus.js (sesi 74-82), tampilan-hp.js (sesi 87-91), muat-teks.js (sesi 101). style.css, content.js, index.html juga diformat ulang. Pohon sintaks JS dibuktikan identik sebelum/sesudah format. Perbaikan: content.js dulu dimuat dengan ?v=menu-13 yang tertanam di app.js sehingga perubahan naskah tidak pernah memaksa muat ulang; kini ikut nomor versi inti.js. build_single.py ditulis ulang: membaca urutan <link>/<script> dari index.html (memecah file tidak perlu mengubah skrip build), blok pemuat ditandai MUAT-ISI. build_publish.py (usang sejak sesi 8) dihapus. Alat uji baru di folder uji/ (lihat uji/README.md): screenshot 72 halaman x 7 ukuran (HP 360/390/412, tablet 768x1024 dan 1024x768, desktop 1366x768 dan 1920x1080), deterministik, dan pembanding piksel. Hasil: 0 dari 504 halaman berbeda dari patokan, 0 error JS; build satu file 3,55 MB tanpa rujukan luar. Proyek kini di git (F:/rancangan program/warbula). Cache: menu-132.

- Sesi 103 (perapian kode tahap B, tampilan TIDAK berubah): (1) Polling diganti sinyal: inti.js mengirim event `warbula:siap` di akhir init() dan `warbula:halaman` tiap render(); helper `saatSiap(app => ...)`. 7 loop boot setTimeout berulang di mode-fokus.js dan 4 setInterval 500-700 ms di tampilan-hp.js (pil sampul, laci Lainnya, tombol Tentang header, fade deret tab) dihapus, diganti event/ResizeObserver/matchMedia. Cek lencana tiap 2 detik diganti cek sesudah aksi pembaca (klik, ketik, balik halaman, tutup dialog) + cadangan 15 detik. Sisa setInterval: slideshow galeri (5 dtk, hanya saat diputar), cek Pembaca Subuh (60 dtk), cadangan lencana (15 dtk). (2) BUG diperbaiki: tombol Kartu Hafalan tidak membuka dialog (ReferenceError `P` di show(), sisa salin dari fitur Intip). (3) init() dipecah: 9 blok fitur (44 KB) dipindah ke js/istilah.js, lencana.js, peta-halaman.js, jejak-baca.js, lencana-notifikasi.js, intip-dan-tab.js, catatan.js; rujukan ke variabel init() diganti `app.<nama>` lewat analisis scope (eslint-scope), objek `window.__app` berisi 25 getter (3 dengan setter: TR, shareBlob, shareText). inti.js 3773 -> 2627 baris. (4) uji/perilaku.py: 24 pemeriksaan interaksi (laci HP, pil sampul, Fokus diingat, Rel Bab, Kartu Hafalan, notifikasi lencana, Peta Halaman, Koleksi Lencana, Buku Catatan, Intip slider, tab bab). Hasil: 0/504 screenshot beda dari patokan, perilaku 24/24 (sebelum perapian Kartu Hafalan gagal), build satu file 3,56 MB tanpa error. Cache: menu-134.

- Sesi 104 (perapian CSS, tampilan TIDAK berubah): style.css (160 KB, 1423 aturan, tambalan 95 sesi) dibersihkan lalu dipecah ke css/01-dasar.css, 02-fitur-awal.css, 03-fitur-tengah.css, 04-tab-fokus-catatan.css, 05-hp.css (dimuat berurutan, isi gabungan terbukti sama dengan hasil bersih). Yang dibuang, hanya yang pasti tidak berpengaruh: 418 deklarasi yang tertimpa aturan berselektor identik dalam konteks @media identik (bukan cadangan dvh/svh dsb.), 70 selektor untuk kelas/id yang tidak dibuat di mana pun (HTML, JS, content.js, pustaka flipbook; mis. .reader-heading, .menu-button, .cover-start, .photo-credit), 95 aturan/blok kosong. Hasil 142 KB (-12%); build satu file 3,56 -> 3,35 MB karena 2 gambar latar ter-inline di deklarasi tertimpa ikut hilang. Alamat gambar di CSS jadi ../assets/ (build_single.py menerima ./ dan ../). Alat uji baru uji/gaya.py: merekam gaya terhitung (getComputedStyle, termasuk ::before/::after dan elemen tersembunyi) 626 ribu elemen di 203 keadaan (7 ukuran x 15 halaman + malam, fokus, daftar isi, cari, peta halaman, lencana, catatan, hafalan, tentang, laci, bagikan, intip, sudah-dibaca); properti diurutkan karena browser menyebut variabel CSS dalam urutan acak. Hasil: 202/203 keadaan identik, 1 sisanya hanya garis kemajuan baca (--rd) yang juga berubah-ubah antar dua rekaman versi lama; screenshot sama kecuali pil Istilah hari ini yang tertangkap sedang muncul (berganti halaman tiap putaran); perilaku 24/24. Catatan alat: uji/gaya.py ~15 menit; jangan jalankan bersamaan dengan snap_all.py (beban membuat waktu habis). Cache: menu-135.

- Sesi 105 (pecah init() lanjutan, dipandu graph pengetahuan graphify; tampilan dan perilaku TIDAK berubah): tiga kelompok fitur yang menurut graph panggilan tidak saling bergantung dengan sisa init() dipindah ke file sendiri: js/peta.js (Peta Jelajah: kecamatan, tur terpandu, rute, zoom), js/cari.js (indeks, cuplikan, sorot hasil, pintasan /), js/galeri.js (Galeri + lightbox: putar, zoom, geser). Alat baru _alat/move2.cjs memindah per rentang baris dengan analisis scope; nama yang dipindah tetapi masih dipakai inti (runTour, mapDialog, openSearch, searchDialog, lb) diekspor lewat Object.assign(app, {...}) dan dirujuk inti sebagai window.__app.<nama> (hanya di dalam handler, sesudah sinyal siap). galleryItems/galleryDialog tetap di inti karena dipakai juga permainan Tebak Foto; objek app mendapat getter baru flip, galleryDialog, galleryItems, stamps. inti.js 2630 -> 2183 baris. uji/perilaku.py jadi 36 pemeriksaan (tambah: peta 19 kecamatan, tur, kecamatan->bab, zoom 150%, tombol /, cari fosil, ketuk hasil + sorot, galeri, lightbox buka/berikutnya/Escape); 36/36 sama di versi sebelum dan sesudah. Screenshot 0/504 beda dari patokan baru (keadaan sesudah WIP tiga tampilan). graphify-out/ (cache graphify) masuk .gitignore. Berikutnya menurut graph: Dengarkan (ganti panggilan dari render() dengan sinyal warbula:halaman), data lencana sebagai modul bersama, lalu Kuis + Kartu. Cache: menu-137.

- Sesi 106 (permintaan pemilik: "setiap buka otomatis light mode"): mode malam tidak lagi menyala otomatis saat dibuka. Sebelumnya (sejak sesi 8) kunjungan pertama mengikuti tema gelap perangkat (prefers-color-scheme) dan pilihan terakhir diingat di localStorage warbula-malam; kini setiap buka selalu terang. Tombol bulan tetap menyalakan mode malam selama membaca; warbula-malam-pernah tetap dicatat untuk lencana. uji/gaya.py: keadaan malam kini dibuat dengan mengetuk tombol bulan. Diuji: tema gelap perangkat + bekas pilihan malam -> terang; ketuk bulan -> malam; muat ulang -> terang; perilaku 36/36. Cache: menu-138.

- Sesi 107 (dasar tiga tampilan, lanjutan WIP sesi 105): <html data-tampilan="hp|tablet|desktop" data-orientasi="tegak|mendatar"> diatur skrip kecil di <head> (hp: lebar <=600 atau layar sentuh dengan sisi pendek <=500; tablet: layar sentuh lain atau jendela <900; desktop: sisanya); window.tampilan(). css/06-tampilan.css hanya berlaku untuk tablet/desktop. Tablet tegak: satu halaman besar (768x1024: 349 -> 542 px lebar halaman), dok dua baris, footer disembunyikan. Tablet: tombol header dan dok >=44 px, petunjuk keyboard dan panah samping disembunyikan. Tablet mendatar + desktop: pil Istilah hari ini pindah ke bilah atas (sebelumnya menimpa tombol Beranda/Bagikan). Desktop tinggi >=900: main 1440 px dan batas halaman flipbook dinaikkan (maxWidth 640/maxHeight 867 untuk non-HP), 1920x1080: 510 -> 613 px. HP terbukti tidak berubah (0/216 screenshot beda dari patokan sebelum WIP). Alat uji/tampilan.py: 11 ukuran (HP, HP mendatar, 5 tablet, 3 desktop, jendela sempit) mengukur jumlah/lebar halaman, gulir, tombol tertimpa, tombol <40 px. Rencana tampilan berikutnya (disetujui pemilik): bilah atas HP berornamen + pil Daftar Bab; mode baca desktop mengisi layar dengan navigasi di dalam buku; Beranda bergambar lebar + panel Daftar Bab; tablet tegak dengan laci. Cache: menu-139.

- Sesi 108 (mockup pemilik: bilah atas HP): HP tegak mendapat bilah atas baru di css/06-tampilan.css: hijau tua dengan ornamen sulur emas tipis di dua pojok (SVG data URI di .topbar::before), merek WARBULA / WARISAN BUDAYA LOKAL ber-huruf serif, lalu kanan berurutan: pil "Daftar Bab" (tombol #openContents yang sama, kini dengan label dan ikon bambu yang disisipkan tampilan-hp.js), Tandai halaman (#bookmark), Mode malam (#nightButton) sebagai ikon krem tanpa kotak. Judul "Ngawi" dan tombol Tentang tidak tampil di bilah atas HP; Tentang & ekspor pindah ke laci Lainnya (11 alat). Diukur 360/390/412 px: tanpa gulir samping, semua muat; ukuran halaman buku tetap 374x506 di 390x844. Tampilan tablet/desktop dan HP mendatar tidak berubah. Perilaku 36/36. Cache: menu-140.

- Sesi 109 (mockup pemilik: mode baca desktop): js/tampilan-imersif.js + bagian "Mode baca imersif" di css/06-tampilan.css, berlaku untuk desktop dan tablet mendatar. <html data-layar="sampul|baca"> mengikuti halaman (sampul = halaman 0). Saat baca: bilah atas, tab bab, dok alat, footer, pil Istilah disembunyikan; buku mengisi layar (tinggi = min(867, layar-64, (lebar-120)/1,4769)); status + slider tetap tipis di bawah buku; navigasi Kembali | Menu | Lanjut sudah ada di kaki halaman. Tombol "Alat" di pojok kanan atas (dan kursor di tepi atas pada desktop) memunculkan bilah atas + dok sebagai lapisan (<html data-alat>); klik di luar atau Esc menutup. Ukuran halaman: 1366x768 399x540 -> 520x704; 1280x720 -> 484x656; 1920x1080 640x867; tablet 1024x768 -> 452x612, 1180x820 530x718, 1366x1024 623x844; tanpa gulir, tanpa tombol tertimpa. Sampul tetap tampilan lama (akan diganti Beranda). HP dan tablet tegak terbukti tidak berubah (0/216 screenshot beda dari commit sebelumnya). Perilaku 36/36. Belum: satu pil navigasi di tengah bentangan + garis bambu seperti mockup (sekarang tiap halaman punya pil sendiri). Cache: menu-141.

- Sesi 110 (mockup pemilik: Beranda): js/beranda.js + bagian "Beranda" di css/06-tampilan.css, untuk desktop dan tablet mendatar; menggantikan sampul buku (selalu tampil saat dibuka dan saat buku kembali ke halaman 0; <html data-beranda>). Kiri: ilustrasi sampul (assets/cover.png, sementara, dipotong object-fit cover; pemilik perlu ilustrasi lebar 16:9 tanpa bingkai) dengan logo Ngawi + STKIP, pil WARBULA, navigasi pil Beranda/Galeri/Acak/Lini Masa (meneruskan klik ke tombol yang sudah ada), judul "Kebudayaan Ngawi" berornamen, dan 3 titik interaktif yang hanya memakai tautan berdasar naskah: gerbang benteng -> Bab 04 Benteng, sungai -> Bab 01 (naskah: bambu di tepian Bengawan Solo dan Madiun), peta di tangan anak -> Bab 02 Peta Ngawi (posisi dihitung ulang mengikuti potongan gambar; label tampil saat hover, selalu tampil di tablet; titik yang terpotong layar disembunyikan). Kanan: panel kertas (300 px, tablet 270 px) dengan ikon Cari/Halaman tersimpan/Malam/Layar penuh/Lainnya, Daftar Bab bergaris waktu (titik selesai = punya cap bab, setengah = sudah mulai dibaca, lingkaran besar = bab yang sedang dibaca + "Halaman N · P% selesai" dari warbula-last/warbula-dibaca), dan tombol Mulai Menjelajah / Lanjut Membaca (ikon kapal). Merek WARBULA di bilah atas membuka Beranda tanpa memuat ulang. Selama Beranda terbuka, isi di belakangnya inert dan tidak bisa digulir. Mode malam: ilustrasi diredupkan, panel gelap. uji/perilaku.py jadi 48 pemeriksaan (tambah alur Beranda: tampil, Lanjut, bab kini + persen, cap selesai, Lanjut -> mode baca, tombol Alat, merek -> Beranda, klik bab, Galeri, malam); 48/48. uji/snap.py menutup Beranda untuk halaman selain 0. HP dan tablet tegak terbukti tidak berubah (0/216). Cache: menu-143.

- Sesi 111 (tablet tegak): Beranda dan mode baca imersif kini juga berlaku untuk tablet tegak (semua tablet + desktop; HP tidak). Beranda tegak bertumpuk: ilustrasi di atas (judul dinaikkan, potongan 50% 58% agar benteng, sungai, dan peta terlihat), panel kertas di bawah dengan sudut membulat, ikon alat, Daftar Bab dua kolom, tombol Mulai/Lanjut. Mode baca tegak: satu halaman 559x757 (lebar #book dijaga < 560 px agar flipbook tetap satu halaman), tanpa bilah alat (tombol "Alat" 44 px), buku + status di tengah layar secara vertikal. Diukur 768x1024, 820x1180, jendela 800x900: tanpa gulir. Perilaku 48/48; HP terbukti tidak berubah (0/216). Cache: menu-145.

- Sesi 112 (uji akhir + build): build satu file 3,69 MB (18 skrip) diuji langsung di HP 390x844, tablet tegak 768x1024, tablet mendatar 1024x768, desktop 1366x768: tanpa error JS, tanpa rujukan file luar; Beranda tampil di tablet/desktop, tidak di HP. Perbaikan: titik interaktif Beranda meleset di build satu file karena cover.png dikecilkan ke 825x1100; koordinat kini diskalakan terhadap ukuran asli 1086x1448 (posisi build = situs). Belum diterbitkan sebagai artifact. Cache: menu-146.

- Sesi 113 (terbit): seluruh isi naskah (content.js) dibaca ulang sebelum terbit; build dipindai: tanpa skrip/gaya/fetch dari luar, rujukan luar hanya tautan sumber Daftar Pustaka dan pemutar YouTube (youtube-nocookie). Artifact lama milik akun lain, jadi diterbitkan sebagai artifact baru (akun sekarang): https://claude.ai/artifact/3WPb5kiPGQMbKWhGvKEe8U (versi 1, 3,69 MB, privat; bagikan lewat menu Share di halaman). Untuk memperbarui: python build_single.py WARBULA-Buku-Navigasi _uji/warbula.html lalu publish file itu ke url di atas.

- Sesi 114 (pengaturan Prettier di repo): .prettierrc (printWidth 110, tabWidth 2, semi, singleQuote, quoteProps preserve, trailingComma none, arrowParens avoid, endOfLine lf; sama dengan yang dipakai sejak sesi 102), .prettierignore (assets/vendor, Sumber, _uji, graphify-out, node_modules, *.md, *.txt), package.json dengan devDependency prettier 3.3.3 dan skrip "npm run rapikan" / "npm run cek-rapi"; node_modules di .gitignore. Enam file yang disunting lewat skrip setelah perapian dirapikan: pohon sintaks JS identik (beranda.js, peta.js, tampilan-imersif.js), isi CSS identik (01-dasar.css, 06-tampilan.css), index.html hanya pemenggalan baris skrip kecil di head; perilaku 48/48. Pasang sekali: npm install (di folder warbula).

- Sesi 115 (komentar pemilik pada artifact: "hapus background hijau" di lambang Ngawi Beranda): assets/logo-ngawi-transparan.png dibuat dari logo-ngawi.png (latar hijau #167232 yang menyambung ke tepi dihapus dengan isi banjir, tepi dihaluskan, dipotong ke batas lambang 539x700); Beranda memakai file ini. Sampul buku dan halaman lain tetap memakai logo lama (dibingkai). Artifact versi 2 terbit; HTML satu file di F:/rancangan program/WARBULA-Kebudayaan-Ngawi.html diperbarui (3,84 MB). Cache: menu-147.

- Sesi 116 (komentar pemilik: kapal di tombol Beranda "bisa gerak seperti smartphone"): tombol Mulai/Lanjut Beranda memakai SVG kapal + dua gelombang yang sama dengan #cvPill HP, dengan animasi btRock (goyang 4,2 dtk) dan wvFlow (gelombang 2,4/3,8 dtk) dari 05-hp.css; mati bila prefers-reduced-motion. Artifact versi 3; HTML satu file diperbarui. Cache: menu-148.

- Sesi 117 (komentar pemilik: navigasi desktop/tablet dijadikan satu di tengah bawah buku): js/tampilan-imersif.js mengkloning .page-nav halaman yang tampak menjadi #navTengah di dalam #book (gaya #book .page-nav dan pembaruan status tombol dari inti.js ikut berlaku; klik lewat data-book-action), disejajarkan dengan baris navigasi halaman tiap pindah halaman/ukuran. Desktop + tablet mendatar mode baca: navigasi di tiap halaman disembunyikan, #navTengah tampil di tengah bentangan (min 360 px), nomor halaman kiri dipindah ke pojok luar (folio row-reverse) agar tidak tertutup. HP dan tablet tegak tetap navigasi per halaman (terbukti 0/144 screenshot beda). Perilaku 48/48; build: tombol Lanjut di navigasi tengah memindah halaman. Artifact versi 4. Cache: menu-150.

- Sesi 118 (komentar pemilik: bilah atas di mode baca jangan muncul saat didekati kursor): pemicu kursor di tepi atas (mousemove clientY < 8) dihapus dari js/tampilan-imersif.js beserta fungsi aktif() yang jadi tak terpakai; bilah atas + dok hanya muncul lewat tombol Alat (tutup: klik di luar / Esc). Diuji: kursor ke tepi atas tidak memunculkan bilah, klik Alat memunculkan; perilaku 48/48. Artifact versi 5. Cache: menu-151.

- Sesi 119 (komentar pemilik: "bawah navigasi juga sama", Mode Fokus): di desktop/tablet, pil Mode Fokus tidak lagi muncul sendiri (peek() di js/mode-fokus.js hanya untuk HP: kursor/ketukan di tepi atas, panah, saat masuk fokus) dan Rel Bab di bawah disembunyikan; keduanya tampil hanya bila <html data-alat> (tombol Alat). HP tidak berubah. Diuji 1366x768 (kursor di atas: pil/rel tidak tampil; klik Alat: tampil) dan 390x844 (rel tetap tampil); perilaku 48/48. Artifact versi 6. Cache: menu-152.

- Sesi 120 (komentar pemilik: slider halaman desktop/tablet disamakan dengan HP): #pageSlider di desktop/tablet memakai gaya slider bambu HP (track 9 px repeating-linear-gradient hijau beruas, kenop 26 px radial hijau berbingkai #e9dcae, area sentuh 30 px, status #2e4a3c). Diperiksa visual 1366, 768, 390; perilaku 48/48. Artifact versi 7. Cache: menu-153.

- Sesi 121 (komentar pemilik: navigasi buku "rapi masuk kolom" di semua mode): tombol nonaktif di .page-nav dulu visibility:hidden (kolomnya tetap terpakai, tombol tersisa tidak di tengah); kini display:none (05-hp.css) dan garis pemisah di sebelahnya ikut display:none (inti.js, sebelumnya style.visibility). Diukur dengan _alat/navcek.py di 1366 (navTengah), 1024, 768x1024, 390, 360 untuk 3 tombol, 2 tombol, dan Menu menyala: selisih ruang kiri-kanan 0 px, tidak ada yang keluar bingkai. Berlaku juga di HP (screenshot halaman dengan tombol nonaktif berubah, disengaja). Perilaku 48/48. Artifact versi 8. Cache: menu-154.

- Sesi 122 (tangkapan layar pemilik): (1) tombol Menu menyala menonjol keluar dari navigasi tengah di banyak halaman (huruf Georgia di Windows lebih tinggi; tinggi #navTengah dulu dikunci = tinggi navigasi halaman): kini height:auto + min-height, dipusatkan pada baris navigasi halaman (translate -50%,-50%); diuji juga dengan huruf diperbesar. (2) Panah kiri/kanan di luar buku (.side-arrow) disembunyikan di desktop/tablet mode baca. (3) Tombol zoom #zoomBuku "100%/90%" di samping tombol Alat: mengalikan --tinggi-buku dengan --zoom-buku (1 atau 0,9), flipbook dihitung ulang lewat event resize; selalu 100% setiap dibuka (tidak disimpan). Buku + status diletakkan di tengah vertikal (main padding-top dihitung). Diukur 1680x896: halaman 614x832 -> 553x749 di 90%; 1366: 520x704 -> 468x634; 1024: 452 -> 407; tanpa gulir. Perilaku 48/48. Artifact versi 9. Cache: menu-156.

- Sesi 123 (tangkapan layar pemilik: Daftar Bab Beranda jangan ada scroll): .br-bab kini overflow hidden + flex kolom; 16 baris berbagi tinggi panel (button max 44 px); <=760 px tinggi: huruf diperkecil; <=640 px: keterangan "Halaman N" disembunyikan. Tablet tegak: grid 2 kolom x 8 baris berbagi tinggi. Diukur 1280x720 (baris 32 px), 1366x768 (35), 1680x896 (43), 1920x1080 (55), 1024x768, 1180x820, 768x1024: gulir 0, semua baris di dalam, tidak tumpang tindih. Perilaku 48/48. Artifact versi 10. Cache: menu-157.

- Sesi 124 (gambar Beranda baru dari pemilik, dibuat dari prompt Sumber/Prompt Gambar Beranda.md): assets/beranda.webp (1376x768, 16:9) menggantikan cover.png di Beranda (sampul buku di HP tetap cover.png). Titik interaktif dipindah ke koordinat gambar baru: gerbang benteng (683,440) -> Bab 04, sungai (1000,595) -> Bab 01, peta di tangan anak (465,625) -> Bab 02; skala koordinat kini terhadap lebar 1376. object-position 45% 50% (desktop dan tablet tegak); aturan lama 50% 70% yang tertimpa dihapus. Diperiksa 1366x768, 1920x1080, 1024x768, 768x1024: ketiga titik tepat pada objeknya. Catatan: resolusi 1376 px membuat gambar sedikit diperbesar di layar besar (1920x1080: ~1,4x). Perilaku 48/48. Build 4,14 MB. Artifact versi 11. Cache: menu-158.

- Sesi 125 (permintaan pemilik: masukkan ke GitHub dan terbitkan di sana): repo publik https://github.com/annassaktinusantara-create/warbula (branch main). GitHub Pages lewat workflow .github/workflows/pages.yml: tiap push ke main menerbitkan hanya file situs (index.html, content.js, .nojekyll, css, js, assets) dari WARBULA-Buku-Navigasi; folder Sumber, catatan .md/.txt, dan peluncur lokal ada di repo tetapi tidak di situs (dicek: /Sumber/... dan /CHANGELOG.md 404). Situs: https://annassaktinusantara-create.github.io/warbula/ (dicek terbuka, Beranda tampil, tanpa error konsol). GitHub CLI dipasang (winget) dan login sekali oleh pemilik. Memperbarui situs: commit lalu git push.

- Sesi 126 (gambar latar dari pemilik, dibuat di Gemini dari prompt latar 21:9): assets/bg-warbula.jpg (1584x672) dipasang sebagai latar body di desktop + tablet saat mode baca (cover, tengah, fixed); HP tidak berubah (0/144 screenshot beda). Mode malam: latar diredupkan (lapisan #0e1411 70%). Buku diberi bayangan lembut; baris status + slider diberi alas krem tipis agar terbaca di atas ilustrasi. Beranda tetap memakai gambarnya sendiri. Catatan: di tablet tegak (sempit-tinggi) ilustrasi samping terpotong, yang tampak terutama kertasnya. Perilaku 48/48. Artifact versi 12. Cache: menu-159.

- Sesi 127 (GitHub Pages): penerbitan sesi 126 gagal dua kali di langkah deploy-pages ("No artifacts named github-pages were found") padahal unggahan berhasil; workflow diubah ke pola templat resmi GitHub: job "siapkan" (checkout, configure-pages, kumpulkan file situs, upload-pages-artifact) lalu job "terbit" (needs: siapkan, deploy-pages). Penerbitan berikutnya lulus; bg-warbula.jpg dan CSS baru tayang di https://annassaktinusantara-create.github.io/warbula/.

- Sesi 128 (foto tablet pemilik: tombol zoom menutupi ikon bilah atas; zoom ingin sampai 70%): (1) #zoomBuku kini kontrol "− 100% +" (role=group): langkah 10%, 100% -> 70%, tombol - nonaktif di 70% dan + di 100%; tetap mulai 100% tiap dibuka. (2) Saat bilah atas dimunculkan lewat Alat, .header-actions diberi margin-right = max(0, 258px - ruang kanan bilah) sehingga ikon tidak tertutup kontrol zoom + Alat; tablet tegak menyembunyikan judul "Ngawi" di bilah atas agar ikon tidak menimpanya. Diukur 1024x768, 1180x820, 1366x1024, 768x1024, 1366x768, 1680x896, 1920x1080: 0 ikon tertutup; zoom 70% contoh 1366x768 halaman 520x704 -> 364x493. Perilaku 48/48. Artifact versi 13. Cache: menu-161.

- Sesi 129 (pemilik: "pastikan iconnya simpel"): tombol − dan + pada kontrol zoom memakai ikon garis SVG tipis (stroke 1,8, ujung bulat) yang sama gayanya dengan ikon tombol Alat, bukan karakter teks. Perilaku 48/48. Artifact versi 14. Cache: menu-162.

- Sesi 130 (permintaan pemilik: video TikTok untuk Monumen Soerjo dan Museum Radjiman, konsep seperti video Tari Orek-Orek): dua halaman "Ruang pengamatan" baru (kind video, platform tiktok, videoUrl): "Mengamati Monumen Soerjo" (TikTok @moch_dzikry 7710895073403227400) setelah "Peristiwa yang dikenang", dan "Mengamati Rumah Radjiman" (7711124636267810056) setelah "Benda sederhana, cerita berharga". Kalimat pengantar hanya memakai fakta yang sudah ada di naskah (patung tiga tokoh, alas segi lima, relief; patung, perabot, alat rumah tangga, benda pusaka) dan ajakan mengamati berupa pertanyaan, karena isi video tidak diperiksa. Pemutar: inti.js memilih tiktok.com/player/v1/<id> (dialog .tegak 9:16) atau YouTube; tautan cadangan "buka video di TikTok"; kartu video bertuliskan "Video TikTok". Kedua video dicantumkan di Daftar pustaka 16 dari 16 (judul jadi "Foto dan video pengamatan"). Total halaman 72 -> 74; nomor halaman bab 06 dst. dan readPage kuis digeser dan dicek menunjuk halaman yang benar. Semua halaman baru muat tanpa pengecilan (HP 360/390, desktop). Perilaku 48/48; tata letak 11 ukuran tanpa gulir. Catatan: halaman terakhir pembaca lama (localStorage) bisa bergeser 1-2 halaman sekali. Cache: menu-163.

## Aturan konsep (dari pemilik proyek)
- Tanpa login: tidak ada halaman login/akun; pembaca perorangan langsung membaca. Semua fitur harus jalan tanpa login (data disimpan di localStorage). Tercatat juga di HANDOFF-PROMPT.md.

## Catatan teknis
- Cache-busting: query ?v=menu-N di index.html (terakhir menu-163). Naikkan tiap rilis.
- Tes lokal: `python3 -m http.server` di folder proyek, uji dengan Playwright (HP 390x780, desktop 1366x768).
- Artifact: `python3 build_single.py WARBULA-Buku-Navigasi /mnt/user-data/outputs/warbula.html`, lalu publish file itu dengan url artifact sesi 8.
- Aturan tata letak: baca ATURAN-TATA-LETAK.md; isi tiap halaman harus muat tanpa terpotong.

## Ide berikutnya
- Sesi 16: belum ditentukan (ide: cek galeri di mode malam; perbesar foto (lightbox) dengan zoom; uji sorotan teks dengan mouse/jari asli dan atasi bentrok dengan gestur balik halaman, uji Web Share di HP asli, lokasi Radjiman/Orek-Orek bila naskah menyebut, rute tur berdasarkan jarak).
- Lokasi Radjiman dan Orek-Orek di peta bila naskah menyebutnya.
- Rute tur berdasarkan jarak, bukan urutan bab.
