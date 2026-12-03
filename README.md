# Remotion-Short

## Video: Cara Kerja Jantung (gaya ADRIY Anatomical 3D)

- Ukuran: 1080×1920 (9:16), 30 fps, durasi 2:35
- Semua teks dan urutan adegan ada di `src/data.json`
- Efek suara dan musik dibuat sendiri (bebas hak cipta) oleh `scripts/buat-sfx.py`
- Model jantung 3D adalah ilustrasi edukasi, bukan model medis
- Sumber fakta: NHLBI (NIH), Cleveland Clinic, Merck Manual

### Render dari HP
1. Buka tab **Actions** di repo ini
2. Pilih **Render Video**, lalu ketuk **Run workflow** dua kali
3. Tunggu tanda hijau, lalu unduh **video** di bagian **Artifacts**

## Serial: KOTA ZOMBIE (animasi karakter blok)

- Karakter blok **orisinal** (Raka, Nara, kucing Mochi, para zombie). Tidak memakai nama, logo, atau aset Roblox.
- Ukuran 1080×1920, 30 fps, durasi ±54 detik, diakhiri cliffhanger "Bersambung... Part 2"
- Cerita Part 1 ada di `src/serial/episode1.json`: latar, gerakan kamera, posisi & aksi tokoh, dialog, efek suara
- Tokoh baru ditambahkan di `TOKOH` pada `src/serial/Karakter.tsx`
- Komposisi: `Serial-Part1` (video) dan `Poster-Part1` (thumbnail)

### Membuat Part 2
1. Salin `src/serial/episode1.json` menjadi `episode2.json`, ubah `"part": 2` dan isi adegannya
2. Daftarkan di `src/Root.tsx` (contoh: `Serial-Part2`), lalu tambahkan ke pilihan di `.github/workflows/render.yml`

Pilihan yang bisa dipakai per tokoh:
- `aksi`: `diam`, `jalan`, `lari`, `zombie`, `panik`, `regang`, `napas`, `colek`, `tidur`
- `ekspresi`: `senang`, `kaget`, `takut`, `marah`, `datar`, `zombie`, `sakti`, `tidur`
- `latar`: `kamar`, `jalan`, `toko`; `waktu`: `pagi`, `mendung`, `malam`

### Render dari HP
Tab **Actions** → **Render Video** → **Run workflow** → pilih `Serial-Part1` → unduh **video** (berisi video + poster) di **Artifacts**
