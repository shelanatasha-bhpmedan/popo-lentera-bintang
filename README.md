# Popo dan Lentera Bintang

Game petualangan 3D untuk anak yang berjalan di browser. Pemain menjadi Popo, menjelajah dua pulau, mengumpulkan 9 lentera bintang, dan mengisi album 20 stiker lewat misi pendek seperti menyelamatkan anak bebek, berkebun, mancing, bersepeda, dan mendayung perahu.

## Cara main

Buka `index.html` di browser bersama `three.min.js` di folder yang sama. Game ini satu halaman tanpa server dan menyimpan kemajuan di penyimpanan browser.

## Isi repo

- `index.html`: hasil rakitan yang siap dimainkan.
- `three.min.js`: pustaka three.js r128 (lisensi MIT).
- `src/head.html`: tampilan, gaya, dan elemen layar.
- `src/game.js`: seluruh logika game.
- `src/audio.part.js`: musik dan efek suara yang dibuat lewat WebAudio.
- `fonts/`: huruf Fredoka dan Baloo 2 (lisensi SIL Open Font License).
- `build.py`: merakit `index.html` dari berkas di `src/` dan `fonts/`.

## Merakit ulang

```
python3 build.py
```

Semua gambar, tokoh, dunia, dan suara dibuat sendiri lewat kode. Tidak ada aset pihak lain selain three.js dan dua huruf di atas.
