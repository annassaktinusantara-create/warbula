Alat uji tampilan HP (Playwright + Chromium). Jalankan dari folder ini; server uji dijalankan otomatis.
  python3 crawl.py  <folder-proyek> <folder-screenshot> <lebar> <tinggi>   # contoh: ../WARBULA-Buku-Navigasi /tmp/s 390 780
      Menelusuri semua halaman: melaporkan COLLIDE (isi menabrak nomor halaman), CUT (keluar tepi), OVER (meluap), nsmall (elemen teks <9px efektif).
  python3 measure.py <folder-proyek> 390x780 360x640 375x667 412x915
      Mengukur posisi header, tab, buku, slider, bilah bawah; menandai bila slider tertutup bilah atau halaman perlu digulir.
  python3 audit.py  <folder-proyek>
      Daftar target ketuk <44px dan teks kecil di sampul dan menu.
Sebelum perubahan CSS HP: jalankan crawl.py dan catat hasilnya; sesudahnya jalankan lagi dan bandingkan.
  python3 boxes.py <folder-proyek> <lebar> <tinggi> [batas]   # jarak kotak berwarna/bergaris (callout, kartu kuis) ke bilah nomor halaman; negatif = meluap
  python3 callouts.py <lebar> <tinggi> '<font serif>' <url-file-html> <skala-font>   # ukur isi paling bawah tiap halaman vs garis folio; skala-font 1.3 mensimulasikan teks perangkat yang membesar
