# Aturan video (dari pemilik repo, WAJIB)

Berlaku untuk semua video baru di repo ini. Bila berbeda dari skill mana pun (misalnya durasi 2:00-2:58), aturan ini yang menang.

1. **Rasio 9:16** (1080x1920).
2. **Durasi minimal 1:00 dan maksimal 2:55.** Sesuaikan dengan cerita dan beri ruang napas: ada jeda setelah kalimat penting, adegan tidak berganti tepat saat kalimat habis, dan penutup tidak terpotong. Incar 1:10-2:45. Jangan memanjangkan cerita hanya untuk mengejar durasi.
3. **Judul dan tema harus berbeda dari semua video sebelumnya.** Baca `src/riwayat.json` sebelum memilih ide, lalu catat video baru di sana. Tema video contoh yang dibedah juga tidak boleh ditiru.
4. **SFX harus sesuai kejadian di layar** dan tepat waktunya. Buat sendiri lewat `scripts/buat-sfx.py`; bila bunyi yang cocok belum ada (air, mesin, langkah kaki), tambahkan, jangan memakai bunyi asal.

Jalankan `npm run cek` sebelum render. Pemeriksa itu mengecek rasio, durasi, jeda, judul/tema yang sama persis, dan keberadaan SFX. Kemiripan tema dan kecocokan SFX tetap harus dinilai sendiri dengan menonton dan mendengar hasilnya.
