# Remotion-Short

Aturan semua video (rasio, durasi, tema baru, SFX) ada di `CLAUDE.md`. Daftar video yang sudah dibuat ada di `src/riwayat.json`.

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

### Suara narator (VoxCPM2)
- Kalimat narator ada di kolom `"narasi"` tiap adegan di `src/data.json`. Tulis angka dengan huruf ("seratus ribu") supaya dibaca benar.
- Karakter suaranya diatur di `"narator"` di file yang sama.
- Setelah kalimat diubah, cukup jalankan **Render Video** seperti biasa. Suara yang berubah dibuat ulang otomatis untuk video itu.
- Kalau narasi lebih panjang dari adegannya, adegan ikut memanjang. Total video tetap harus 60-179 detik.
- Suara dibuat AI. Sebaiknya beri label konten AI saat mengunggah.
- `"profil"` di `"narator"` memilih suara tiruan dari `suara/pribadi/<nama>.wav` (hanya dengan izin pemilik suara). Kosongkan untuk narator bawaan. Rekamannya tidak disimpan di repo ini, jadi narasi dengan profil dibuat oleh Claude, bukan oleh GitHub Actions.

### Bedah video contoh (rea-video)
Kirim video ke Claude dan minta "bedah video ini". Claude memakai [rea-video](https://github.com/JuneYaooo/rea-video) untuk membaca adegan, ritme, teks, dan suaranya, lalu bisa membuat versi Remotion yang baru. Langkahnya ada di `.claude/skills/bedah-video/SKILL.md`.

## Uji gaya video cerita (`src/sinema`)

Klip ±15 detik: satu dunia 3D, tokoh kartun bergaris tebal, kamera menyambar, teks per kata.
Pintu masuknya terpisah dari video utama: `npx remotion render src/sinema/index.tsx UjiGaya out/uji.mp4`.
Suaranya tidak disimpan di sini karena dibuat dari rekaman orang asli; tanpa file itu klip tetap jalan dengan efek suara saja.

### Uji pencahayaan siang-malam

Satu hari penuh di tempat yang sama: `npx remotion render src/sinema/index.tsx UjiCahaya out/cahaya.mp4`. Sistemnya ada di `src/LightingSystem`.
