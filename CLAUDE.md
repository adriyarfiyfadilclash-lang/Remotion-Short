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

## Kamera & penataan tokoh (staging)
- Tokoh yang **sedang bicara selalu terlihat wajahnya** (dari depan atau 3/4). Dilarang shot yang hanya
  memperlihatkan punggung/belakang kepala orang lain, termasuk over-the-shoulder yang menutupi pembicara.
- Pakai `depan()` (cek halangan otomatis) untuk shot pembicara. Setiap "PERINGATAN: shot terhalang" **wajib
  diperbaiki** sebelum render: geser kamera ke sisi yang kosong, atau atur ulang posisi tokoh.
- Utamakan menggeser sudut ke samping; kamera tinggi (wajah tak terlihat dari atas) hanya pilihan terakhir.
- Kamera tidak boleh berada di dalam/menempel tokoh atau benda, dan tidak boleh terlalu dekat
  (lensa terasa tele, tokoh terpotong). Tokoh kecil (Mochi, Kelabu) dibingkai dari celah yang terbuka.
- **Jarak antar tokoh lega** (±1,8–3 unit) supaya gerak tangan & badan terlihat; tokoh tidak menempel
  ke tiang, tandon, atau kotak. Tokoh kecil tidak berdiri tepat di depan pembicara.
- Variasi shot: wide/establishing, medium, close-up (tetap kelihatan badan), reaction, tracking; hindari
  sudut yang sama berulang tanpa alasan.
- Shot tracking: kamera cukup jauh (±8–12 unit), tokoh menghadap atau menyamping ke kamera, jalur pandang bersih.

## Gerak (animasi)
- Gerakan **tenang dan jelas, tidak berkedut/gemetar cepat** ("ayam disiram air panas" = dilarang).
  Frekuensi gerak idle & gestur pelan; tidak ada osilasi cepat terus-menerus.
- Gestur bicara mengikuti keras-lembut suara yang **dihaluskan** (rata-rata beberapa frame), bukan per frame.
- Pakai antisipasi, slow in/slow out, follow-through & overlapping action; reaksi kaget sekali lalu tenang.
- Menyeberang/berjalan di tempat sempit: tangan terentang, langkah kecil, papan bergoyang wajar.

## Latar
- Rumah/gedung tidak boleh mirip wajah atau zombie: di malam hari jangan dinding hijau, jendela tidak
  berpasangan simetris seperti "mata" (pakai deretan jendela kecil yang menyala acak).
- Benda latar tidak boleh menembus lantai atap, papan, atau tokoh (atap rumah di bawah atap tokoh dibatasi tingginya).
- Tidak ada benda yang tiba-tiba terangkat/muncul tanpa sebab; setiap gerak benda punya penyebab di cerita.

## Kesinambungan posisi antar adegan
- **Posisi awal tokoh di adegan berikutnya = posisi akhir di adegan sebelumnya.** Tidak ada lompatan
  (mis. dari papan tiba-tiba kembali ke ujung). Bila tokoh harus pindah tempat, tampilkan ia berjalan ke sana.
- Simpan titik penting sebagai konstanta bernama (mis. `MENYEBERANG_NARA`, `R3_RAKA`) dan pakai ulang.
- Arah hadap sebelum berjalan diatur (`hadapAwal`) supaya tokoh tidak memutar badan tiba-tiba.

## Misteri & editing
- Petunjuk misteri ditampilkan jelas (mis. roti utuh di tangan), efek mata merah singkat & halus,
  hanya dilihat tokoh yang ditentukan; identitas tidak diungkap terlalu cepat.
- Tidak mengulang narasi/dialog yang isinya sama; subtitle dibatasi sesuai panjang suara dan mudah dibaca.
- Setiap adegan punya fungsi cerita; adegan hening boleh untuk momen menegangkan.

## Alur kerja QC (wajib, tanpa perlu diminta)
1. Bangun naskah (`python3 scripts/episodeN.py`) — **nol peringatan** shot terhalang.
2. Lembar kontak still per shot (`cek3.sh`) untuk semua adegan; periksa: wajah pembicara terlihat, tidak
   terhalang, tidak terlalu dekat, tidak ada benda menembus, rumah tidak mirip wajah.
3. Setelah render, buat lembar kontak dari video jadi (1–2 frame/detik) dan periksa kesinambungan posisi,
   benda yang terangkat/muncul tiba-tiba, dan gerak yang berkedut.
4. Baru kirim bila semua lolos; laporkan jujur bagian yang belum sempurna.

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
