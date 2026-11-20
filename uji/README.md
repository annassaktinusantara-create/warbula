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
