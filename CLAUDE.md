# Aturan Serial KOTA ZOMBIE

Aturan tetap untuk setiap part. Ikuti tanpa perlu diminta ulang.

## Struktur & durasi
- Satu part **di bawah 3 menit** (target 2:30–2:50).
- Setiap part **berakhir dengan cliffhanger**: potong tepat di momen paling bikin penasaran
  (contoh Part 2: suara dari dalam tandon air, sosoknya belum diperlihatkan, nama pembicara "???").
- Adegan yang tidak muat **dipindah ke part berikutnya, jangan dibuang**
  (simpan sebagai draf, mis. `draf_part3()` di `scripts/episode2.py`).
- Layar penutup "Bersambung" memuat pertanyaan untuk memancing komentar, sesuai cliffhanger-nya.
- Part yang sudah dinyatakan selesai **tidak disentuh dan tidak dirender ulang** (Part 1 sudah final).

## Isi adegan
- Tidak boleh ada adegan kosong atau lompatan yang membingungkan: tambahkan adegan penghubung
  bila alur meloncat (reaksi, sebab-akibat, jeda tenang sebelum ketegangan).
- Setiap adegan punya **dialog tokoh + narasi pembawa cerita** (narator WALRMAN) yang menjelaskan suasana/isi.
- Boleh menambah beberapa adegan baru bila membuat cerita lebih kuat, selama durasi tetap di bawah 3 menit.

## Tokoh & suara
- Nama, label, dan pengucapan nama harus benar dan konsisten.
- Satu tokoh = satu suara, **tidak boleh tiba-tiba ganti**:
  narator `walrman`, RAKA `rian`, MOCHI `yono`, NARA `mila`, KELABU `keling`, DODI `virman`.
- Setiap baris suara lolos QC (`scripts/suara-pilih.py --min-mirip 0.85`): jelas dan mirip suara tokohnya.
- Karakter blok orisinal, bukan aset/IP game lain.

## Gambar & animasi
- Tokoh tampil utuh (full body) atau medium yang jelas; tidak ada shot yang cuma wajah terpotong.
- Tokoh berjalan **menghadap arah geraknya**; tidak ada tembus/clipping antar tokoh atau dengan latar.
- Shot tidak boleh terhalang tokoh/benda lain; cek still per shot (lembar kontak) sebelum render penuh.
- Standar animasi profesional: 12 prinsip animasi, variasi shot dengan alasan, lip-sync mengikuti suara,
  bahasa tubuh sesuai emosi, crossfade halus antar adegan.

## Kesinambungan antar part
- Desain karakter harus konsisten dengan part sebelumnya.
- **Jangan mengubah suara dialog yang sudah selesai dibuat**: pakai ulang file suara lama (salin, jangan dibuat ulang).
- Adegan lama cukup ditingkatkan kualitasnya, bukan dibuat ulang tanpa alasan.
- Adegan baru harus punya kualitas visual & gerak yang sama dengan adegan lama.
- Standar animasi tiap part baru lebih tinggi dari part sebelumnya.
- Misteri dibangun bertahap lewat petunjuk; jangan cepat-cepat diungkap. Efek visual dipakai selektif,
  keheningan sesaat boleh dipakai untuk momen menyeramkan.
- Arah misteri Dodi: penonton **kasihan dulu → mulai curiga → mempertanyakan**. Identitas Dodi belum diungkap
  di Part 4 (Part 4: sosok bermata merah yang mengikuti; Part 5: petunjuk asal-usul Dodi) — usulan, bukan keharusan.

## Output
- Selalu kirim dua versi: **MUSIK** dan **TANPA-MUSIK**, 1080x1920, 30 fps.
- Verifikasi jumlah frame dan durasi sebelum dikirim.
- Musik unggahan pengguna tidak di-commit ke repo.
- Commit & push perubahan kode dan suara ke branch kerja.
