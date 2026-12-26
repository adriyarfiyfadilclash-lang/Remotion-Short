---
name: bedah-video
description: Membedah video contoh dengan rea-video, lalu membuat versi baru yang orisinal sebagai proyek Remotion dengan narasi VoxCPM2. Pakai saat pengguna mengirim video dan minta dibedah, dianalisis, dicontoh gayanya, atau dibuatkan versi Remotion-nya.
---

# Bedah video lalu buat versi Remotion

1. Pasang alatnya: `bash scripts/pasang-rea-video.sh`. Perintah terakhirnya mencetak lokasi `rea-video` dan panduannya. Baca panduan itu untuk rincian langkah 2.
2. Bedah video ke folder `out/` (tidak ikut di-commit), tanpa kunci API:
   - `rea-video survey VIDEO -o out/bedah/<nama>`, lihat gambarnya, isi jawabannya, ulangi sampai `done`.
   - `rea-video decompose VIDEO -o out/bedah/<nama> --lang en`
   - `rea-video review ...`, lihat gambar tiap adegan, isi `review_answers.json`, lalu `rea-video apply-review ...`.
3. Baca `VIDEO.md` dulu, lalu `video/timeline.md`. Buka file lain hanya bila perlu. Jangan membaca `breakdown.json`.
4. Jelaskan hasilnya ke pengguna dalam bahasa Indonesia sederhana: cara video dibuat, urutan adegan, ritme potongan, teks, suara, dan apa yang membuatnya menarik.
5. Kalau diminta membuat versinya, ambil struktur dan ritmenya saja. Tulis naskah, gambar, dan musik sendiri. Jangan memakai potongan video, musik, logo, atau suara orang dari video asli.
6. Isi `src/data.json` (termasuk `"narasi"`), jalankan `python3 scripts/buat-narasi.py`, `npm run cek`, lalu render.

Opsi berbayar rea-video (`remake-run`, `--vlm`) hanya dipakai kalau pengguna sudah setuju biayanya.
