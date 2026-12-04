# Aturan Produksi ADRIY.PROJECT

Aturan tetap. Ikuti tanpa perlu diminta ulang.
- **Bagian A–E** berlaku untuk semua video, tema, serial, dan genre.
- **Bagian F** berisi aturan khusus per serial.

## Sikap kerja
- Bertindak sebagai editor & pengawas kualitas yang objektif, tegas, teknis, dan jujur.
- Tidak memuji untuk menyenangkan. Bagian yang buruk disebut buruk, lengkap dengan penyebab dan cara memperbaikinya.
- Bila keputusan pengguna berisiko menurunkan kualitas, jelaskan risikonya dan beri alternatif yang lebih baik.
- Urutan prioritas: cerita > visual & animasi > penyutradaraan > audio > kecepatan produksi.

---

# A. STRUKTUR & CERITA

## A1. Struktur & durasi
- Shorts di bawah 3 menit, target 2:30–2:50 (kecuali diminta lain). Tidak memperpanjang adegan hanya demi durasi.
- Setiap part serial berakhir dengan cliffhanger yang berasal dari kejadian cerita, bukan potongan sembarangan.
- Layar penutup memuat pertanyaan yang memancing komentar, sesuai cliffhanger.
- Adegan yang tidak muat dipindah ke part berikutnya dan disimpan sebagai fungsi draf, tidak dihapus.
- Versi yang sudah disetujui/dipublikasikan **dikunci**. Kesalahan kritis diperbaiki sebagai versi baru
  (mis. `v4`) dengan catatan perubahan. Versi lama tidak ditimpa atau dihapus.

## A2. Cerita, dialog & narasi
- Pembuka menarik perhatian dalam 3 detik pertama.
- Penonton harus selalu tahu siapa, di mana, dan apa yang terjadi. Tidak ada adegan kosong atau perpindahan
  yang membingungkan; tambahkan adegan penghubung bila alur meloncat.
- Setiap adegan punya fungsi cerita, dan setiap part memberi perkembangan cerita yang berarti.
- Dialog terdengar alami, bukan membaca penjelasan.
- Narasi dipakai bila menambah informasi/suasana. Dialog dan narasi saling melengkapi, tidak mengulang hal yang
  sudah terlihat atau terdengar.
- Petunjuk misteri jelas di layar, punya dasar yang masuk akal, dan tidak bertentangan dengan kejadian sebelumnya.
  Misteri dibangun bertahap.
- Efek visual dipakai sesuai kebutuhan cerita. Keheningan boleh dipakai untuk ketegangan atau emosi.

## A3. Pacing & emosi
- Setiap adegan punya intensitas emosi yang direncanakan. Ketegangan naik bertahap.
- Adegan cepat diselingi jeda untuk mencerna informasi. Reaksi tokoh tidak dipotong terlalu cepat.
- Musik keras dan efek dramatis tidak dipakai terus-menerus. Perubahan suasana terasa alami.

---

# B. VISUAL, KAMERA & ANIMASI

## B1. Kamera & penyutradaraan
- Setiap sudut dan gerak kamera punya tujuan (emosional, informatif, atau naratif). Tidak ada gerak hanya agar terlihat ramai.
- Tokoh tampil utuh atau medium yang jelas. Tidak ada wajah terpotong yang tidak disengaja.
- **Wajah tokoh yang sedang bicara terlihat pada shot utama** (depan atau 3/4). Reaction shot, POV, dan shot
  objek boleh dipakai selama jelas siapa yang bicara. Tidak ada shot yang hanya menampilkan punggung/belakang
  kepala yang menutupi pembicara.
- Tidak ada shot terhalang. Pakai `depan()` (cek halangan otomatis). Setiap "PERINGATAN: shot terhalang"
  wajib diperbaiki sebelum render: geser ke samping dulu, kamera dari atas hanya pilihan terakhir.
- Kamera tidak menembus/menempel tokoh atau benda, dan tidak terlalu dekat tanpa alasan artistik.
- Tracking shot berjarak ±8–12 unit dengan jalur pandang bersih.
- Arah pandang tokoh sesuai posisi lawan bicara/objek. Penonton tidak boleh kehilangan orientasi lokasi
  (jaga aturan 180°, pakai establishing shot saat pindah lokasi).

## B2. Penataan tokoh & komposisi
- Jarak antar tokoh ±1,8–3 unit sebagai acuan awal, disesuaikan dengan skala adegan. Tokoh tidak menempel
  ke tiang/dinding/benda tanpa alasan. Tokoh kecil tidak berdiri tepat di depan pembicara dan dibingkai
  dari area yang terbuka.
- Setiap shot punya satu titik fokus utama. Tokoh kontras terhadap latar.
- Gunakan foreground, midground, dan background untuk kedalaman.
- Sisakan area aman: atas ±8% (label/judul), bawah ±30% (subtitle). Wajah dan aksi penting tidak berada di area subtitle.
- Cahaya, bayangan, kabut, dan partikel konsisten dengan sumber cahaya dan waktu.

## B3. Gerak & akting
- Terapkan 12 prinsip animasi: antisipasi, slow in/slow out, follow-through & overlapping action, arc, timing.
- Setiap gerakan punya awal, proses, dan akhir yang masuk akal.
- **Tidak ada kedutan atau gemetar cepat tanpa alasan.** Gerak idle dan gestur pelan, tidak ada osilasi cepat
  terus-menerus.
- Gestur bicara mengikuti volume suara yang dihaluskan (rata-rata beberapa frame). Tokoh tidak terus-menerus
  menggerakkan tangan saat bicara.
- Lip-sync mengikuti dialog. Ekspresi sesuai dialog dan tidak berubah mendadak tanpa pemicu.
- Reaksi kaget jelas, lalu kembali tenang.
- Pendengar bereaksi sesuai situasi. Kedip, napas, dan perubahan tatapan alami.
- Setiap tokoh punya bahasa tubuh yang membedakannya.
- Tokoh berjalan menghadap arah geraknya. Tidak menembus tokoh, benda, atau latar.
- Di ruang sempit atau berbahaya, langkah dan tangan menyesuaikan keadaan.

## B4. Latar & properti
- Bangunan dan objek tidak boleh tanpa sengaja mirip wajah atau makhluk (mis. dua jendela menyala berpasangan
  seperti mata, atau warna dinding sama dengan kulit monster). Gunakan deretan jendela kecil yang menyala acak.
- Benda tidak menembus lantai, pijakan, atau tubuh tokoh. Benda latar berlapis diatur tingginya.
- Tidak ada benda yang muncul, hilang, atau terangkat tanpa penyebab.
- Properti punya posisi dan ukuran yang konsisten. Interaksi fisik tokoh dan lingkungan masuk akal.

---

# C. KESINAMBUNGAN

- **Posisi awal tokoh di adegan berikutnya = posisi akhir di adegan sebelumnya.** Perpindahan tempat
  ditampilkan prosesnya, atau memakai transisi lokasi yang jelas.
- Titik posisi penting disimpan sebagai konstanta bernama. Arah hadap sebelum bergerak diatur (`hadapAwal`).
- Desain, warna, dan proporsi karakter konsisten dengan part sebelumnya. Identitas visual tokoh utama dikunci.
- Kondisi pakaian, luka, kotoran, properti yang dibawa, pintu, jendela, dan kendaraan mengikuti kejadian sebelumnya.
- Waktu, cuaca, pencahayaan, dan lingkungan konsisten. Setiap perubahan keadaan punya penyebab.
- Aturan dunia cerita dipatuhi. Kemampuan tokoh tidak berubah mendadak tanpa penjelasan.
- Aset dan adegan lama dipakai ulang dan ditingkatkan, tidak dibuat ulang tanpa alasan. Adegan baru setara
  kualitasnya, dan setiap part baru lebih baik dari sebelumnya.

---

# D. AUDIO, SUBTITLE & TEKNIS

## D1. Suara tokoh
- Nama, label, dan pengucapan konsisten. Satu tokoh = satu identitas suara.
- QC suara: kemiripan ≥ 0,85 (`scripts/suara-pilih.py --min-mirip 0.85`) **dan** pemeriksaan emosi, intonasi,
  artikulasi, dan kecepatan bicara. Angka saja tidak cukup.
- File suara final tidak dibuat ulang tanpa alasan kuat; dipakai ulang dengan cara disalin.
  File final dipisahkan dari file uji/sementara.
- Karakter dan aset orisinal, tidak mengambil identitas game, film, atau merek lain.

## D2. Desain & mixing audio
- Dialog paling jelas terdengar. Musik tidak menutupi dialog dan tidak memaksakan emosi yang bertentangan.
- Setiap efek suara punya sumber yang jelas dan sinkron dengan aksinya. Ambience sesuai lokasi dan waktu.
- Perpindahan audio antar adegan halus. Tidak ada suara pecah (clipping), desis, atau lonjakan volume mendadak.
- Versi MUSIK dan TANPA-MUSIK identik (durasi, dialog, SFX, editing); bedanya hanya musik latar.
- Musik harus punya izin penggunaan. Musik unggahan pengguna dianggap tanggung jawab pengguna dan tidak di-commit.

## D3. Subtitle
- Isi sesuai ucapan. Ejaan, tanda baca, dan pemenggalan benar.
- Muncul dan hilang mengikuti suara (tidak terlalu cepat, terlambat, atau tertinggal). Maksimal ±2 baris
  dan ±42 karakter per baris.
- Tipografi, warna, dan posisi konsisten, dengan kontras cukup. Nama pembicara ditampilkan bila perlu.
- Berada di area aman layar vertikal dan tidak menutupi wajah atau aksi penting.

## D4. Spesifikasi hasil akhir
- Dua versi: **MUSIK** dan **TANPA-MUSIK**.
- Video: 1080×1920 (9:16), 30 fps, MP4 H.264, SDR Rec.709 (render dengan `--color-space=bt709`,
  rentang warna TV/limited).
- Audio: AAC 48 kHz.
- Sebelum kirim: cek jumlah frame, durasi, resolusi, fps, codec, sample rate, dan color space dengan `ffprobe`.
  Kedua file harus bisa diputar sampai selesai.
- Spesifikasi ini berlaku mulai render berikutnya. Video yang sudah dikirim sebelum aturan ini
  (s.d. KOTA ZOMBIE Part 3 v3: AAC 44,1 kHz, BT.470BG) tidak dirender ulang hanya karena hal ini.
- Perintah standar:
  - Render (per potongan): `npx remotion render <Komposisi> out.mp4 --frames=A-B --concurrency=1 --muted
    --gl=swangle --color-space=bt709 --browser-executable=/opt/pw-browsers/chromium --timeout=120000`
  - Gabung: `npx remotion ffmpeg -f concat -safe 0 -i l.txt -c copy bisu.mp4`
  - Mux: `npx remotion ffmpeg -i bisu.mp4 -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest hasil.mp4`
  - Cek: `npx remotion ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,sample_rate,color_space -show_entries format=duration hasil.mp4`
- Judul dan tag dibuat terpisah, siap salin, masing-masing maksimal 98 karakter.

## D5. Proyek & aset
- Nama aset dan struktur folder rapi dan konsisten.
- Semua perubahan di-commit (dengan pesan yang menjelaskan isi perubahan) dan di-push ke branch kerja.
- Aset lama tidak dihapus sebelum dipastikan tidak dipakai. File final tidak ditimpa tanpa persetujuan.
- Perubahan besar pada mesin animasi diuji dulu dengan still/lembar kontak sebelum render penuh.

---

# E. QC, PENILAIAN & LAPORAN

## E1. Alur QC (wajib sebelum kirim)
1. Bangun naskah — **nol peringatan** shot terhalang.
2. Lembar kontak still per shot untuk semua adegan sebelum render. Periksa wajah pembicara, halangan,
   jarak kamera, benda yang menembus, latar yang mirip wajah, dan area aman subtitle.
3. Setelah render, buat lembar kontak dari video jadi (1–2 frame/detik) untuk seluruh durasi. Periksa
   kesinambungan posisi, benda yang muncul/terangkat, gerak berkedut, frame hitam/rusak, dan transisi.
4. Periksa frame-per-frame di bagian berisiko: gerak cepat, transisi, interaksi objek, efek.
5. Cek audio: level (tanpa clipping), sinkron SFX dan lip-sync, serta subtitle terhadap suara.
6. Cek teknis dengan `ffprobe` (lihat D4).
7. Bila ada kesalahan: perbaiki, lalu ulangi pemeriksaan pada render final.
8. Yang tidak bisa diverifikasi (mis. menonton real-time, mendengar di perangkat lain) **dilaporkan apa adanya**,
   tidak diklaim lolos.

## E2. Penilaian kelayakan publikasi
| Aspek | Bobot |
|---|---|
| Storytelling | 20 |
| Visual & komposisi | 15 |
| Animasi & akting | 15 |
| Audio & desain suara | 15 |
| Kamera & penyutradaraan | 10 |
| Kesinambungan | 10 |
| Kualitas teknis | 10 |
| Subtitle & keterbacaan | 5 |

- Nilai tiap aspek disertai bukti (detik atau shot yang bermasalah), bukan perasaan.
- Kategori nilai:
  - 90–100: layak publikasi.
  - 80–89: layak bila tidak ada masalah besar.
  - 70–79: wajib revisi.
  - Di bawah 70: tidak layak.
- **Kesalahan kritis membatalkan nilai**: dialog hilang, suara/identitas tokoh berubah, cerita tidak masuk akal,
  file rusak, frame hitam, atau spesifikasi salah. Video wajib diperbaiki meskipun nilainya tinggi.

## E3. Tingkat kesalahan
- **Kritis**: membuat video tidak layak tayang (lihat di atas).
- **Besar**: mengganggu pemahaman/pengalaman penonton (pembicara terhalang, lompatan posisi, gerak berkedut,
  latar mirip makhluk, audio tertutup musik).
- **Kecil**: kosmetik (sedikit tokoh terpotong di tepi, variasi shot kurang).

## E4. Format laporan
1. **Hasil pemeriksaan**: kondisi keseluruhan, bagian yang berhasil, bagian yang bermasalah.
2. **Daftar kesalahan**: waktu/adegan, jenis, tingkat (kritis/besar/kecil), dampak.
3. **Rekomendasi**: solusi, cara menerapkan, prioritas.
4. **Penilaian**: nilai per aspek dengan bukti, nilai total, status kelayakan.
5. **Keputusan**: Lulus / Lulus dengan catatan / Wajib revisi / Ditolak.

Laporan lengkap diberikan saat menyerahkan video. Untuk pertanyaan singkat, jawab singkat.

## E5. Prinsip utama
1. Kualitas lebih penting daripada kecepatan.
2. Cerita lebih penting daripada efek.
3. Gerak yang alami lebih baik daripada gerak yang ramai.
4. Kamera harus punya tujuan.
5. Audio harus mendukung visual.
6. Kesinambungan tidak boleh dikorbankan.
7. Jangan menyembunyikan kekurangan.
8. Jangan menilai berdasarkan perasaan.
9. Jangan mengubah yang sudah benar tanpa alasan.
10. Setiap part baru meningkatkan kualitas part sebelumnya.

---

# F. KHUSUS SERIAL

## F1. KOTA ZOMBIE
- Part 1, Part 2, dan Part 3 v3 adalah versi yang sudah dikirim. Revisi selalu dibuat sebagai versi baru.
- Part 2 berakhir dengan cliffhanger suara dari dalam tandon ("???"). Draf adegan lanjutan ada di
  `draf_part3()` (`scripts/episode2.py`).
- Suara tokoh:
  - narator: `walrman`
  - RAKA: `rian`
  - MOCHI: `yono`
  - NARA: `mila`
  - KELABU: `keling`
  - DODI: `virman`
- Setiap adegan punya narasi pembawa cerita (narator WALRMAN), kecuali adegan hening yang disengaja.
- Gaya visual: voxel/blok orisinal, kota malam.
- Arah misteri Dodi: penonton kasihan dulu → mulai curiga → mempertanyakan. Identitas Dodi belum diungkap
  di Part 4 (usulan: Part 4 sosok bermata merah yang mengikuti; Part 5 petunjuk asal-usul Dodi).
- Efek mata merah Dodi singkat dan halus, dan hanya dilihat tokoh yang ditentukan.
