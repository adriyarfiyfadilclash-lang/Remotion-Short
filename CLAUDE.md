# Aturan Proyek Video Animasi

Aturan tetap. Ikuti tanpa perlu diminta ulang.

- **Bagian A** berlaku untuk **semua video, semua tema/serial/genre** (horor, komedi, edukasi, petualangan, dll.).
- **Bagian B** khusus serial KOTA ZOMBIE.

Kalau ada video atau serial baru, bagian A tetap dipakai. Aturan khusus serial baru ditulis sebagai bagian tersendiri, seperti bagian B.

---

# A. ATURAN UMUM (semua tema)

## A1. Struktur & durasi
- Video pendek/Shorts: satu part **di bawah 3 menit** (target 2:30–2:50), kecuali pengguna meminta lain.
- Serial bersambung: setiap part **berakhir dengan cliffhanger**, dipotong tepat di momen paling bikin penasaran.
- Layar penutup memuat pertanyaan untuk memancing komentar, sesuai cliffhanger atau isi video.
- Adegan yang tidak muat **dipindah ke part berikutnya, jangan dibuang** (simpan sebagai fungsi draf).
- Part/video yang sudah dinyatakan selesai **tidak disentuh dan tidak dirender ulang**.

## A2. Isi adegan & cerita
- Tidak boleh ada adegan kosong atau lompatan yang membingungkan. Tambahkan adegan penghubung bila alur meloncat
  (reaksi, sebab-akibat, jeda tenang sebelum ketegangan).
- Setiap adegan punya **dialog tokoh + narasi pembawa cerita** yang menjelaskan suasana/isi.
- Setiap adegan punya fungsi cerita. Tidak mengulang narasi/dialog yang isinya sama.
- Boleh menambah adegan baru bila membuat cerita lebih kuat, selama durasi tetap dalam batas.
- Petunjuk/informasi penting ditampilkan jelas di layar. Misteri dibangun bertahap, tidak cepat-cepat diungkap.
- Efek visual dipakai selektif dan singkat. Keheningan sesaat boleh dipakai untuk momen menegangkan atau emosional.

## A3. Tokoh & suara
- Nama, label, dan pengucapan nama benar dan konsisten.
- Satu tokoh = satu suara, **tidak boleh tiba-tiba ganti** di dalam video maupun antar part.
- Setiap baris suara lolos QC (`scripts/suara-pilih.py --min-mirip 0.85`): jelas dan mirip suara tokohnya.
- **Suara yang sudah selesai dibuat tidak diubah**: pakai ulang filenya (salin, jangan dibuat ulang).
- Karakter dan aset orisinal, bukan aset/IP game, film, atau merek lain.

## A4. Kamera & penataan tokoh (staging)
- Tokoh tampil utuh (full body) atau medium yang jelas. Tidak ada shot yang cuma wajah terpotong.
- Tokoh yang **sedang bicara selalu terlihat wajahnya** (dari depan atau 3/4). Dilarang shot yang hanya
  memperlihatkan punggung/belakang kepala orang lain, termasuk over-the-shoulder yang menutupi pembicara.
- Shot tidak boleh terhalang tokoh/benda lain. Pakai fungsi kamera yang mengecek halangan (`depan()`).
  Setiap "PERINGATAN: shot terhalang" **wajib diperbaiki** sebelum render dengan menggeser kamera ke sisi
  yang kosong atau mengatur ulang posisi tokoh.
- Utamakan menggeser sudut ke samping. Kamera tinggi (wajah tak terlihat dari atas) hanya pilihan terakhir.
- Kamera tidak boleh berada di dalam/menempel tokoh atau benda, dan tidak boleh terlalu dekat
  (lensa terasa tele, tokoh terpotong). Tokoh kecil (hewan, burung, anak) dibingkai dari celah yang terbuka.
- **Jarak antar tokoh lega** (±1,8–3 unit) supaya gerak tangan & badan terlihat. Tokoh tidak menempel ke
  tiang, dinding, atau benda. Tokoh kecil tidak berdiri tepat di depan pembicara.
- Variasi shot dengan alasan: wide/establishing, medium, close-up (badan tetap terlihat), reaction, tracking.
  Hindari sudut yang sama berulang tanpa alasan.
- Shot tracking: kamera cukup jauh (±8–12 unit), tokoh menghadap atau menyamping ke kamera, jalur pandang bersih.

## A5. Gerak (animasi)
- Standar profesional: 12 prinsip animasi, lip-sync mengikuti suara, bahasa tubuh sesuai emosi,
  crossfade/transisi halus antar adegan.
- Gerakan **tenang dan jelas, tidak berkedut/gemetar cepat** ("ayam disiram air panas" = dilarang).
  Frekuensi gerak idle & gestur pelan; tidak ada osilasi cepat terus-menerus.
- Gestur bicara mengikuti keras-lembut suara yang **dihaluskan** (rata-rata beberapa frame), bukan per frame.
- Pakai antisipasi, slow in/slow out, follow-through & overlapping action. Reaksi kaget terjadi sekali, lalu tenang.
- Tokoh berjalan **menghadap arah geraknya**. Tidak ada tembus/clipping antar tokoh atau dengan latar.
- Berjalan di tempat sempit/berbahaya: tangan terentang, langkah kecil, pijakan bergoyang wajar.

## A6. Latar
- Bangunan/benda latar tidak boleh tanpa sengaja mirip wajah, makhluk, atau tokoh (pareidolia). Contoh yang
  harus dihindari: dua jendela menyala berpasangan seperti "mata", atau warna dinding sama dengan kulit monster.
  Gunakan deretan jendela kecil yang menyala acak dan warna yang tidak bentrok dengan tokoh.
- Benda latar tidak boleh menembus lantai, pijakan, atau tokoh. Atur tingginya bila ada tumpukan level.
- Tidak ada benda yang tiba-tiba terangkat/muncul/hilang tanpa sebab. Setiap gerak benda punya penyebab di cerita.

## A7. Kesinambungan
- **Posisi awal tokoh di adegan berikutnya = posisi akhir di adegan sebelumnya.** Tidak ada lompatan tempat.
  Bila tokoh harus pindah tempat, tampilkan ia berjalan ke sana.
- Simpan titik posisi penting sebagai konstanta bernama dan pakai ulang di semua adegan.
- Arah hadap sebelum berjalan diatur (`hadapAwal`) supaya tokoh tidak memutar badan tiba-tiba.
- Desain karakter, warna baju, dan proporsi konsisten dengan video/part sebelumnya.
- Adegan lama cukup ditingkatkan kualitasnya, bukan dibuat ulang tanpa alasan. Adegan baru setara kualitasnya.
- Standar animasi tiap part/video baru lebih tinggi dari sebelumnya.

## A8. Editing & teks
- Subtitle dibatasi sesuai panjang suara, mudah dibaca, dan tidak tertutup elemen lain.
- Suara sinkron dengan gambar. Transisi antar adegan halus.

## A9. Alur kerja QC (wajib, tanpa perlu diminta)
1. Bangun naskah — **nol peringatan** shot terhalang.
2. Buat lembar kontak still per shot untuk semua adegan, lalu periksa: wajah pembicara terlihat, tidak terhalang,
   tidak terlalu dekat, tidak ada benda menembus, latar tidak mirip wajah/makhluk.
3. Setelah render, buat lembar kontak dari video jadi (1–2 frame/detik), lalu periksa kesinambungan posisi,
   benda yang terangkat/muncul tiba-tiba, dan gerak yang berkedut.
4. Kirim hanya bila semua lolos. Laporkan dengan jujur bagian yang belum sempurna.

## A10. Output
- Selalu kirim dua versi: **MUSIK** dan **TANPA-MUSIK**, 1080x1920, 30 fps (kecuali diminta lain).
- Verifikasi jumlah frame dan durasi sebelum dikirim.
- Musik unggahan pengguna tidak di-commit ke repo.
- Commit & push perubahan kode dan suara ke branch kerja.
- Judul & tag: terpisah, siap salin, masing-masing maksimal 98 karakter.

---

# B. KHUSUS SERIAL KOTA ZOMBIE

- Part 1 sudah final. Part 2 contoh cliffhanger: suara dari dalam tandon air, sosoknya belum diperlihatkan,
  nama pembicara "???". Draf adegan lanjutan disimpan di `draf_part3()` (`scripts/episode2.py`).
- Suara tokoh: narator `walrman`, RAKA `rian`, MOCHI `yono`, NARA `mila`, KELABU `keling`, DODI `virman`.
- Gaya visual: voxel/blok orisinal, kota malam.
- Arah misteri Dodi: penonton **kasihan dulu → mulai curiga → mempertanyakan**. Identitas Dodi belum diungkap
  di Part 4 (Part 4: sosok bermata merah yang mengikuti; Part 5: petunjuk asal-usul Dodi). Ini usulan, bukan keharusan.
- Efek mata merah Dodi singkat & halus, dan hanya dilihat tokoh yang ditentukan.
