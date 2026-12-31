---
name: "aturan-video-stickman"
description: "Aturan video animasi stickman kepala putih Arke (gaya terkunci, gerak, judul, durasi, suara, ZIP). Pakai tiap kali Arke minta video cerita gaya ini, ide/judul baru, atau ZIP film."
---

# Aturan video (ringkasan wajib)

Aturan lengkap (bagian 0-22, 40 poin animasi, Hybrid 2.5D, naskah dan komedi, penggerak cerita, gaya latar Stylized Semi-Realistic 3D, cahaya 24 jam, dan daftar tema terpakai) ada di file `/mnt/project-files/video/aturan/ATURAN-VIDEO.md` di channel pembuatan-video. Baca file itu seluruhnya sebelum mulai mengerjakan film. Bila file tidak ada, minta Arke mengirim ulang file ATURAN-VIDEO. Bila isi file dan ringkasan ini berbeda, file yang menang.

File patokan yang disebut aturan (PATOKAN-GAYA.png, PATOKAN-GERAK.mp4, Contoh_Gerak_Paus.mp4, kapal-pulau/film/kemas2.py, tiga/paus/proyek/src/kotak/hidup.ts) belum tentu ada. Bila tidak ada, bilang ke Arke dan minta dikirim; jangan mengarang isinya.

## 0. Gaya gambar (TERKUNCI)
- Kepala putih besar (bentuk boleh bervariasi per tokoh), bayangan ungu muda kanan bawah. Kulit selalu putih.
- Badan bentuk kacang tanpa leher, lebar penuh 1,2-1,8 r (lebih sempit daripada kepala), tinggi 2-2,5 r.
- Tangan dan kaki garis hitam tipis (0,15 r) dengan siku dan lutut. Jari garis pendek.
- Garis luar #17110f, 0,10-0,12 r. Mata hitam sederhana, alis tebal, tanpa hidung.
- Pembeda tokoh: rambut, penutup kepala, pakaian, benda bawaan, bentuk kepala, ukuran badan. Uji siluet harus lolos.
- Simbol komik boleh: urat marah, keringat, garis kaget.
- Latar 3D sungguhan, bervolume, minimal 8 benda, satu sumber cahaya kuat, bayangan ungu kebiruan, minimal 3 gerakan latar per adegan.
- Subtitle 1-3 kata, putih tebal bergaris hitam, sekitar 70% tinggi layar.
- Dilarang: kulit berwarna, hidung, leher, tangan/kaki berdaging, gaya balok/anime/kartun 3D plastik, model 3D unduhan, menyalin tokoh video contoh. Tokoh dibuat 3D bergaya tinta, bukan bidang 2D datar.
- Tiap tokoh atau tempat baru: buat satu gambar dulu, kirim ke Arke untuk disetujui sebelum dianimasikan.

## 0b. Gaya gerak (TERKUNCI)
- Cerita lewat percakapan dan tingkah tokoh, humor, kejutan di akhir.
- Mulut ikut huruf; bibir menutup di M, B, P.
- Mata bergerak dulu, lalu kepala. Ancang-ancang, aksi, sisa gerak.
- Tokoh diam tetap bereaksi. Kaki menapak tidak meluncur. Tidak menembus benda. Duduk dan berbaring benar.
- Kamera berganti mengikuti yang bicara atau bereaksi.
- Pemeran suara: narator Irsal, Ibu Mila, Anak Lala, Bapak Damar. Narator tidak berlebihan.

## Judul
- 4-7 kata (30-40 huruf); memancing "kok bisa?" tanpa membocorkan kejutan; benar; tanpa nama asing, tahun, emoji, VIRAL/WOW; nyambung dengan kalimat pertama.
- Pola: benda biasa + tindakan aneh; kenapa + hal berlawanan; sesuatu yang dihindari orang; orang + kelakuan janggal.
- Tema dan judul tidak boleh sama dengan yang pernah dibuat atau diusulkan (cek tabel di file lengkap).
- Siapkan 3 pilihan judul, tandai satu yang disarankan, lalu tunggu pilihan Arke.

## Hook, rasa, komedi akhir, judul, tag (bagian 24, saran Arke 31 Des 2026, WAJIB)
Rincian, contoh, dan daftar jenis ada di bagian 24 `docs/ATURAN-VIDEO.md`. Bila berbeda dengan bagian lain skill ini, bagian ini yang dipakai.
- Hook: gambar pertama langsung kejadian aneh, genting, atau lucu yang bergerak; kalimat pertama paling banyak 12 kata dan bertabrakan dengan gambarnya. Tidak dibuka dengan pengenalan tempat. Tulis 5 hook, pilih satu; jenisnya berbeda dari 3 video terakhir (jangan pocong terus).
- Rasa: satu keinginan, satu ketakutan, satu hubungan yang berubah, dan satu momen luka 2-3 detik tanpa narator. Narator tidak menjelaskan yang sudah terlihat.
- Komedi akhir: lelucon terakhir menutup video, lalu reaksi diam 1-2 detik. CTA sebelum lelucon itu atau menjadi bagiannya. Lelucon memanen hal yang ditanam minimal dua kali, diucapkan tokoh, paling banyak 6 kata. Tulis 5 pilihan akhir.
- Judul: tulis 10, saring jadi 3. Pola "Si Anu Ini ..." paling banyak satu dari tiga. Jangan membocorkan akhir.
- Tag: 3-5, khusus untuk cerita itu; paling banyak satu sama dengan 3 video terakhir. Jangan paket tetap #ceritaanimasi #lucu #edukasi.
- Sebelum membuat suara: isi `rencana` di naskah, jalankan `node scripts/cek-naskah.mjs <cerita>`.
- Gerbang (24.7): tunjukkan naskah lengkap ke Arke dan tunggu jawabannya sebelum suara; render perlu perintah tersendiri. Catat persetujuan lewat `node scripts/gerbang.mjs setuju`, hanya dengan kata-kata yang benar-benar ia ucapkan. Jangan mencari jalan melewati gerbang.

## Tokoh berganti, bentuk, pakaian, isi adegan, komedi (bagian 25, saran Arke 31 Des 2026, WAJIB)
Rincian ada di bagian 25 `docs/ATURAN-VIDEO.md`, patokan gambarnya `docs/patokan-tokoh.jpg` (baris atas ditiru, baris bawah dihindari). Gaya tokoh tetap terkunci. Bila berbeda dengan bagian lain skill ini, bagian ini yang dipakai.
- Tokoh: tokoh utama tidak sesosok (umur + bentuk tubuh) dengan 3 video terakhir. Ganti baju saja tidak cukup; kepala, rambut, jenis pakaian, dan aksesori juga berbeda. "Bapak bulat berkumis" diistirahatkan sampai Arke meminta.
- Bentuk: seperti video pantai dan listrik. Badan lebih sempit daripada kepala (1,2-1,8 r), kacang ramping, kaki panjang terlihat minimal 1,2 r, lengan terpisah dari badan, mata bulat putih besar yang melirik.
- **Patokan tokoh baru (25.7, disimpan 31 Des 2026)**: tiru `docs/patokan-tokoh-baru.jpg` (depan) dan `docs/patokan-tokoh-baru-belakang.jpg` (belakang, samping berjalan). Mata oval putih besar yang melirik, badan ramping berbahu sempit, kaki terlihat, garis kilau putih di tangan dan kaki, rambut berbentuk. Pakaian dibuat per potongan (baju, lengan, kerah, luaran, celana atau rok, sabuk, sepatu, aksesori) dengan tepi bergaris hitam dan motif rata. Enam orang di gambar itu contoh cara membuat, bukan pemeran tetap. Mesin: `src/tokoh3d/TokohBaju.tsx` (`busana` pada `Rupa`), contoh `src/sinema/stik3d/pemeran4.tsx`, lembar periksa komposisi `LembarBaju`.
- Pakaian: terlihat dipakai, bukan kain pembungkus. Ada kerah, lengan baju, keliman, celana dua pipa, dan minimal dua rincian. Kain bawah melebar hanya untuk rok, gaun, gamis. Tidak mengilap seperti plastik.
- Panjang: mengikuti cerita, tidak dipanjang-panjangkan dan tidak diburu-buru. Setiap adegan membawa hal baru, paling lama 10 detik tanpa hal baru. Adegan yang bisa dihapus tanpa merusak cerita dibuang.
- Komedi: dari sifat tokoh yang bertabrakan dengan keadaan, makin parah sampai tiga kali, terlihat dari perbuatan dan wajah, tidak dijelaskan. Hindari salah pencet, salah dengar, dan barang ketinggalan sebagai lelucon utama. Tulis 10 calon, lalu tunjukkan yang terpilih ke Arke bersama naskah.
- Isi `pemeran`, `adegan`, dan `lucu` di `rencana`; kirim satu lembar gambar tokoh utuh dan tunggu persetujuan sebelum menganimasikan.

## Durasi dan audio
- 60-179 detik, mengikuti kebutuhan cerita.
- Musik dan efek suara ikut suasana tiap adegan; boleh berhenti mendadak di momen lucu atau tegang.

## Teknis Remotion
- spring(), interpolate(), Easing; tanpa Math.random(), CSS animation, setTimeout().
- Berbasis useCurrentFrame() dan useVideoConfig(). Rig modular.

## Pengiriman
- Kirim ZIP saja, tanpa render video penuh (Arke merender sendiri di Studio Lab).
- Nama: `NN - Judul Video - tag1_tag2_tag3.zip`. Struktur ZIP mengikuti bagian 8 file lengkap; tanpa node_modules, MP4, rekaman suara asli.
- Sertakan judul dan tag terpisah, siap salin, total maksimal 100 huruf. Tanpa caption.
- Periksa dengan gambar contoh tiap adegan, typecheck, cek suara, uji buka ZIP. Bilang jujur bahwa gerakan penuh tidak dirender dan apa yang belum tercapai.

## Saat memakai skill ini
- Arke hanya pakai HP dan tidak memakai terminal. Jelaskan dalam bahasa Indonesia sederhana.