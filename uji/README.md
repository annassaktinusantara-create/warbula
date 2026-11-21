# Uji patokan (screenshot)

Pengaman saat merapikan kode: tampilan sesudah perubahan dibandingkan dengan patokan.

Sekali pasang (Windows):

```
pip install playwright pillow
python -m playwright install chromium
```

Pakai (dari folder `warbula`). Uji interaksi: `python uji/perilaku.py` (24 pemeriksaan, ~1 menit).

Screenshot:

```
python uji/snap_all.py _uji/patokan          # ambil patokan (sebelum mengubah apa pun)
python uji/snap_all.py _uji/baru             # sesudah mengubah kode
python uji/diff.py _uji/patokan _uji/baru 0.05
```

- 7 ukuran: HP 360x640, 390x844, 412x915; tablet 768x1024, 1024x768; desktop 1366x768, 1920x1080.
- Tiap ukuran memotret 72 halaman (kunjungan pertama, localStorage kosong). Jam dibekukan,
  Math.random diberi benih, animasi dimatikan, jadi dua kali jalan hasilnya sama
  (sisa beda acak <= 0,015%, maka toleransi 0,05%).
- Hanya ukuran tertentu: `python uji/snap_all.py _uji/baru hp-390x844 desk-1366x768`
- Halaman yang berbeda digambar ulang dengan piksel beda berwarna merah di `_uji/baru/<ukuran>/_beda/`.
- Error JS per halaman tercatat di `laporan.json` dan dicetak oleh diff.py.
- Folder `_uji/` tidak ikut git (lihat .gitignore). Jalankan sekitar 3-4 menit.

## Gaya terhitung (lebih ketat dari screenshot, untuk perubahan CSS)

```
python uji/gaya.py rekam _uji/gaya-patokan.json        # sebelum mengubah CSS (~15 menit)
python uji/gaya.py rekam _uji/gaya-baru.json
python uji/gaya.py banding _uji/gaya-patokan.json _uji/gaya-baru.json
python uji/gaya.py ulang _uji/gaya-patokan.json _uji/gaya-baru.json <folder-situs-lama>   # periksa ulang yang beda, satu per satu
python uji/gaya.py rinci <keadaan> "<kunci-elemen>"    # tampilkan semua properti satu elemen
```

- Merekam getComputedStyle setiap elemen (termasuk ::before/::after dan yang tersembunyi) di 203 keadaan:
  7 ukuran x 15 halaman, plus malam, fokus, daftar isi, cari, peta halaman, lencana, catatan, hafalan,
  tentang, laci, bagikan, intip, sudah-dibaca.
- Rekam patokan dan versi baru dengan PORT_UJI yang sama (alamat server ikut tersimpan di url()).
  Situs lain: `SITUS=<folder> PORT_UJI=8768 python uji/gaya.py rekam ...` (mis. git worktree versi lama).
- Jangan jalankan bersamaan dengan snap_all.py: beban membuat halaman telat dimuat.
- Garis kemajuan baca (--rd di tab bab dan Rel Bab) bergantung waktu; beda di situ bukan karena CSS.
