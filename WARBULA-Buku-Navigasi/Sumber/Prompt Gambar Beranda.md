# Prompt gambar Beranda WARBULA (pengganti latar sampul di tablet/desktop)

## Sumber foto awal
- `assets/cover.png` (1086x1448, tegak): ilustrasi sampul sekarang, dibuat dengan bantuan AI (lihat Daftar Pustaka 2 dari 16). Pakai sebagai **acuan gaya** (image-to-image / style reference).
- `assets/benteng-gerbang.jpg`: foto asli gerbang Benteng Van den Bosch (Wangi dkk., 2026, JEJAK 6(1), CC-BY). Pakai sebagai **acuan bentuk gerbang** agar benteng mirip aslinya.
- `assets/sendang-tawun.jpg`, `assets/tugu-gading.jpg`: opsional, acuan suasana Ngawi.

## Kebutuhan teknis
- Rasio **16:9**, minimal **2560x1440** (lebih baik 3840x2160), PNG/JPG.
- **Tanpa teks, logo, bingkai, atau tepi buku** (judul dan logo ditambahkan oleh halaman).
- **Langit kosong di sepertiga atas, bagian tengah**: tempat judul "Kebudayaan Ngawi".
- Objek penting di **tiga perempat kiri**: seperlima kanan tertutup panel Daftar Bab di desktop.
- Tiga objek ini harus jelas terlihat karena menjadi titik interaktif:
  gerbang benteng (Bab 04), sungai (Bab 01), peta di tangan anak-anak (Bab 02).

## Prompt (bahasa Inggris, untuk generator gambar)

```
Wide 16:9 storybook watercolor illustration of Ngawi, East Java, Indonesia, warm soft daylight.
Foreground lower-left: two children seen from behind, a boy with a canvas backpack and a girl
wearing a cream hijab and red skirt, holding an open hand-drawn paper map between them.
Middle ground left-center: the old colonial fort Benteng Van den Bosch (Benteng Pendem) —
low cream-white brick walls with rounded corner bastions and a central arched gateway with a
triangular pediment, set behind green rice fields.
Middle ground right: a calm wide river (Bengawan Solo) curving toward the viewer with smooth
rocks and small rapids; a traditional Javanese joglo house with a terracotta roof among trees.
Background: a soft blue mountain range and a pale sky.
Tall green bamboo clusters frame the far left and far right edges.
Upper third of the image: open, calm, light sky with no objects (space for a title).
Palette: sage and leaf greens, cream, warm ochre, soft sky blue, small red accents from
hibiscus flowers. Hand-painted watercolor texture, gentle linework, children's educational
book style, cohesive and calm.
No text, no letters, no logo, no watermark, no frame, no border, no book edges.
```

Prompt negatif (bila tersedia):
`text, letters, logo, watermark, signature, frame, border, book page, vignette, people facing camera, modern buildings, cars, blurry, photo-realistic`

## Setelah gambar jadi
Simpan sebagai `assets/beranda.png` (atau .jpg). Posisi tiga titik interaktif di `js/beranda.js` (konstanta `TITIK`)
perlu disesuaikan dengan gambar baru; koordinatnya dalam piksel gambar asli.
