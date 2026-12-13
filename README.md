# Popo dan Lentera Bintang

Game petualangan 3D untuk anak yang berjalan di browser. Pemain menjadi Popo, menjelajah dua pulau, mengumpulkan 9 lentera bintang, dan mengisi album 20 stiker lewat misi pendek seperti menyelamatkan anak bebek, berkebun, mancing, bersepeda, dan mendayung perahu.

## Cara main

Game ditayangkan dari folder `public/`. Di HP Android, buka tautan tayangnya di Chrome lalu pilih pasang, maka ikon Popo muncul di layar seperti aplikasi biasa. Game menyimpan kemajuan di penyimpanan browser dan tetap bisa dibuka tanpa internet setelah pernah dimuat.

## Isi repo

- `public/`: folder yang ditayangkan. Isinya `index.html` hasil rakitan, `three.min.js` (three.js r128, lisensi MIT), `manifest.webmanifest`, `sw.js`, ikon, dan `_headers`.
- `src/head.html`: tampilan, gaya, dan elemen layar.
- `src/game.js`: seluruh logika game.
- `src/audio.part.js`: musik dan efek suara yang dibuat lewat WebAudio.
- `fonts/`: huruf Fredoka dan Baloo 2 (lisensi SIL Open Font License).
- `build.py`: merakit `public/index.html` dari berkas di `src/` dan `fonts/`.

## Merakit ulang

```
python3 build.py
```

Hasil rakitan `public/index.html` ikut disimpan di repo, jadi tempat tayang tidak perlu menjalankan apa pun.

## Menayangkan di Cloudflare Pages

Sambungkan repo ini sebagai proyek Pages dengan cabang `main`, tanpa perintah build, dan folder keluaran `public`. Setiap push ke `main` langsung tayang. Pemain mendapat versi terbaru saat membuka game dalam keadaan tersambung internet.

Semua gambar, tokoh, dunia, dan suara dibuat sendiri lewat kode. Tidak ada aset pihak lain selain three.js dan dua huruf di atas.
