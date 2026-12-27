# Aturan video (dari pemilik repo, WAJIB)

**`docs/ATURAN-VIDEO.md` adalah aturan utama** (diberikan pemilik repo 27 Des 2026, menggantikan aturan sebelumnya). Baca utuh sebelum memilih ide, menulis naskah, menggambar tokoh, atau membuat adegan. Isinya jangan diubah tanpa permintaan. Bila berbeda dari berkas ini, dari dokumen `docs/` lain, atau dari skill mana pun, `docs/ATURAN-VIDEO.md` yang menang. Berlaku untuk video baru; video lama (termasuk "Sandal Satu Masjid Hilang Saat Salat") tidak diubah kecuali diminta.

Yang berubah dari aturan lama:

1. **Rasio tetap 9:16** (1080x1920). Dokumen baru tidak mengubahnya.
2. **Durasi 60-179 detik**, menggantikan 1:00-2:55.
3. **Tokoh** (bagian 0, terkunci): stickman kartun 2D, kepala putih besar, badan kacang tanpa leher, tangan dan kaki garis hitam tipis, tanpa hidung. Bentuk kepala boleh bervariasi (bagian 10). Tokoh berwarna kulit di `TokohBersendi` (Mang Ujo dkk.) hanya untuk video lama.
4. **Latar** (bagian 17-18): semi-realistis yang distilisasi, kira-kira 65% nyata dan 35% artistik, material PBR distilisasi dan **bukan tekstur foto**, tanpa garis hitam tebal, cahaya mengikuti jam.
5. **Judul** (bagian 1b): 4-7 kata, siapkan 3 pilihan, tandai satu saran, tunggu pilihan pemilik repo. Judul dan tema tidak boleh berulang: cek dan catat di `src/riwayat.json`.
6. **Suara** (bagian 0b dan 3): narator Irsal, Ibu Mila, Anak Lala, Bapak Damar.
7. **Naskah** (bagian 14-16): isi lembar rencana 16.13 sebelum membuat suara. CTA lahir dari tema, bukan "jangan lupa like".
8. **SFX dan musik** sesuai kejadian dan suasana (bagian 4). Buat sendiri lewat `scripts/buat-sfx.py` atau pakai yang lisensinya membolehkan; jangan bunyi asal.
9. **Penyerahan**: kirim ZIP (susunan bagian 8) beserta judul dan tag siap salin, total maksimal 100 huruf, tanpa caption. **Jangan merender video penuh**; pemilik repo merendernya sendiri. Periksa dengan gambar contoh tiap adegan.
10. Tokoh atau latar baru: kirim satu gambar contoh dulu dan tunggu persetujuan.

Belum ada di repo ini, padahal disebut dokumen: `PATOKAN-GAYA.png`, `PATOKAN-GERAK.mp4`, `Uji_Empat_Jam_v2.png`, `Uji_Gerak_10_Detik.mp4`, `Contoh_Gerak_Paus.mp4`, dan kode `tiga/...`, `kapal-pulau/...`, `src/kotak/hidup.ts`, `src/alami/`. Minta ke pemilik repo sebelum membuat video baru; jangan mengarang patokannya.

## Standar teknis

Dokumen lain di `docs/` melengkapi `docs/ATURAN-VIDEO.md` selama tidak bertentangan dengannya. Semua video baru mengikuti `docs/STANDAR-PRODUKSI.md` (dokumen pemilik repo, isinya jangan diubah tanpa permintaan). Baca utuh sebelum membuat atau mengubah adegan, dan jalankan daftar periksa poin 24 sebelum render final.

- Gaya visual: **karakter kartun 2D + lingkungan 3D semi-realistis**. Baca juga `docs/GAYA-LINGKUNGAN.md` secara utuh. Dokumen itu lebih baru, jadi untuk lingkungan, warna, material, dan cahaya ia menggantikan "stylized low-poly" dan "warna cerah" di `docs/STANDAR-PRODUKSI.md`. Aturan karakter tidak berubah.
- Prinsip yang tidak boleh dilanggar: karakter tetap 2D, kepala besar, bergaris hitam tebal, dan terlihat menyatu dengan dunia 3D yang hidup.
- Pencahayaan mengikuti `docs/PENCAHAYAAN.md` (baca utuh). Semua adegan luar ruangan memakai `src/LightingSystem` lewat `<Pencahayaan jam cuaca>`; jangan memasang matahari, langit, atau kabut sendiri di adegan. Penonton harus bisa menebak waktu dari cahayanya saja.
- Belum ada di `src/LightingSystem`: hujan/badai/basah, cahaya dalam ruangan, pantulan antarpermukaan, berkas cahaya, lampu kendaraan/HP. Tambahkan di sana saat cerita membutuhkannya.
- Dunia kampung ada di `src/sinema/kampung` (`GangDunia`: gang, rumah bergenteng, warung, pos ronda, gerobak; bahan PBR lewat `useBahan`, model lewat `Model`). Pakai ini untuk adegan luar baru, bukan `KolamDunia` yang masih low-poly. Pantulan langit dan olahan akhir (bayangan sela, pendar lampu, kabur jarak) ada di `src/LightingSystem` (`PantulanLangit`, `Olah`). Aset CC0 dan sumbernya di `public/dunia`.
- Pemilik repo menilai versi semi-realistis "terlalu nyata". `GangDunia` sekarang memakai gaya setengah kartun (`src/LightingSystem/GayaKartun.ts`: cahaya bertingkat dan tekstur disederhanakan; garis tepi di `Olah`; awan kartun). Pemilik repo menyetujuinya untuk klip lama ("Pas"). `gaya="nyata"` pada `GangDunia` (`GayaNyata.ts`, `CahayaLangit.ts`) memakai tekstur foto dan cahaya nyata; dibuat untuk video sandal, contohnya **belum disetujui**. Bila bangunan atau pohon berubah, jalankan `node scripts/hitung-langit.mjs`.
- Tokoh baru digambar per bagian tubuh di atas kerangka lewat `src/sinema/TokohBersendi.tsx`, bukan satu lembar `tokoh.ts`. Contoh lengkap (simulasi, kontak, suara, gambar): `src/sinema/dorongMobil.ts`, `dorongMobilKontak.ts`, `dorongMobilSuara.ts`, `KlipDorongMobil.tsx`. Benda adegan masuk lewat `children` `GangDunia`; mobil ada di `kampung/mobil.tsx`.
- `TokohBersendi` punya kepala tiga perempat dari samping; tangan telapak/santai/genggam/tunjuk; mimik mengejan, terengah, senang, bicara, marah, kaget, bingung, malu; peci, sarung, koko, kacamata, jenggot, dan kaki telanjang. Tampilan Mang Ujo sudah disetujui, jangan diubah. Belum ada: tampak depan/belakang, rambut dan pakaian yang bergerak, hubungan ke `Wajah`/`Kondisi`.
- Video "Sandal Satu Masjid Hilang Saat Salat" (naskah disetujui pemilik repo): denah dan letak 23 pasang sandal di `src/sinema/sandalTempat.ts`, pemeran di `sandalTokoh.ts`, bangunan dan benda di `kampung/masjid.tsx` (`Masjid`, `AirSelokan`, `Sumbatan`, `Sandal`, `Karung`, `LantaiBasah`; masjid aktif lewat prop `masjid` pada `GangDunia`), air di `src/WorldSystem/WaterSystem.ts` (`selokan`). Semua adegan ada di `sandalCerita.ts` (gerak, kamera, air, sandal, dialog), dibaca oleh `KlipSandal.tsx` (gambar), `sandalKontak.ts`, dan `sandalSuara.ts`. Urutan membuat video: `npm run audio`, `node scripts/render-sandal.mjs` (dunia 3D 720x1280 dicicil ke `out/sandal`), `scripts/campur-sandal.py` (ucapan + SFX + musik), lalu render komposisi `SandalAkhir`. Ucapannya tiruan suara orang: hanya di `public/uji/sandal`, jangan masuk repo.
- Belum ada di `src/sinema/kampung`: motor, orang/hewan yang lewat, bagian dalam rumah, dan sambungan ke `src/WorldSystem`.
- Benda dan kejadian mengikuti `docs/DUNIA-INTERAKTIF.md` (baca utuh) dan memakai `src/WorldSystem`: tulis kejadian pemicu, biarkan akibatnya lahir dari aturan sebab-akibat, dan baca kondisi benda lewat `kondisi(...)` supaya yang pecah tetap pecah. Contoh logika: `src/sinema/ruangTamuCerita.ts` (gambarnya belum dibuat).
- Belum ada di `src/WorldSystem`: IK/pegangan tangan karakter, hujan dan permukaan basah, percikan air dan riak di kaki, kerusakan bertingkat, suara menurut jarak dan ruangan, penyimpanan kondisi antarepisode.
- Suara mengikuti `docs/SUARA.md` (baca utuh) dan memakai `src/AudioSystem`. **Animasi dan SFX berasal dari kejadian yang sama**: tulis `src/sinema/<adegan>Suara.ts` yang membaca simulasi, jangan menulis nomor frame SFX dengan tangan. `npm run audio` membuat `public/audio/<adegan>.wav`; `npm run cek` gagal bila animasi berubah tetapi suaranya belum dibuat ulang.
- Belum ada di `src/AudioSystem`: suara mulut selain mengejan, terengah, dan lega (yang ada: `suara/mulut`, aset `mulut:<nama>`; yang baru harus rekaman berizin atau VoxCPM2 tanpa contoh suara orang karena repo publik), mesin motor dan mobil (yang ada baru ban menggelinding dan derit pegas), hujan, suasana per waktu selain sore, SFX komedi baru, dan normalisasi -14 LUFS untuk video berdialog.
- Tubuh dan benda mengikuti `docs/KONTAK-TUBUH.md` (baca utuh) dan memakai `src/CharacterSystem`: tokoh 2D selalu punya kerangka 3D lengkap, posisi diambil dari titik sentuh benda (`jangkar`), dan tangan/kaki lewat IK. Jangan menaruh tokoh dengan angka kira-kira, memanjangkan anggota tubuh, atau menyembunyikannya. Setiap adegan yang menyentuh benda didaftarkan di `src/sinema/<adegan>Kontak.ts`; `npm run cek` memeriksa setiap framenya. Contoh: `src/sinema/ujiKontak.ts`.
- Belum ada di `src/CharacterSystem`: tampilan debug, tabrakan antaranggota tubuh dan antartokoh, bentuk jari/genggaman, naik-turun motor, mobil, dan pose lain di poin 13.
- Aksi tubuh mengikuti `docs/KETEPATAN-AKSI.md` (baca utuh) dan memakai `src/CharacterSystem` (`Aksi`, `Gerak`, `Naskah`, `BuktiAksi`): uraikan kalimat naskah dengan `uraikan(...)`, gambar semua aksi termasuk penghubungnya, lalu isi `aksi` di `src/sinema/<adegan>Kontak.ts`. `npm run cek` menolak aksi yang tidak terlihat dari gerak tubuhnya. Jangan menggeser/memutar gambar utuh dan jangan mengganti aksi yang belum ada dengan pose berdiri. Perbaiki posenya, jangan melonggarkan pemeriksanya. Contoh: `src/sinema/ujiAksiKontak.ts`.
- Aksi yang sudah ada: berjalan (12 emosi), berlari, melompat, berbaring telentang, tidur, terpeleset, bangkit, jongkok, membungkuk, berlutut, merangkak; duduk, minum, mendorong, membuka pintu, dan naik motor contohnya di `src/sinema/ujiKontak.ts` (belum punya pembuktian `aksi`).
- Aksi yang belum ada: memanjat, berenang, merayap, makan, memakai HP, mengangkat, melempar, bangun tidur, baring miring/tengkurap, tersandung dan jenis jatuh lain, ekspresi wajah. Di tangga, betis masih bisa menyenggol bibir anak tangga (pemeriksa menangkapnya). Silent Action Test (menonton tanpa suara) harus dilakukan pada hasil gambar, belum pernah dilakukan.
- Kondisi tubuh mengikuti `docs/KONDISI-TUBUH.md` (baca utuh) dan memakai `src/CharacterSystem` (`Kondisi`, `Refleks`, `Lapisan`, `Wajah`, `BuktiKondisi`): tulis pemicunya di `kondisiTokoh`, tumpuk dengan `hidupkan(...)` di atas gerak utama, dan isi `hidup` di `src/sinema/<adegan>Kontak.ts`. Untuk berjalan pakai `jalanKondisi` supaya laju dan langkah ikut berubah. Adegan berikutnya **wajib** menerima `awal: <adegan sebelumnya>.kondisi.akhir`. Setiap tokoh punya `Kepribadian` sendiri. Bunyi diambil dari `bunyiTubuh(...)` dan jeda dialog dari `potongDialog(...)`, jangan menulis frame dengan tangan. Contoh: `src/sinema/ujiKondisiKontak.ts`.
- Belum ada untuk kondisi tubuh: suara mulut (aset `mulut:*`, perut keroncongan, dan garukan belum punya bunyi), gambar wajah dan tubuh yang membaca angka `Wajah` (keringat, air mata, basah, kelopak mata), rambut dan pakaian yang bergerak, uap napas, mencari tempat duduk/teduh/minuman (tulis sebagai aksi cerita), dan refleks membetulkan kacamata, mengibas baju/tangan, menggoyangkan kaki. Batuk ke siku belum ada; yang ada batuk ke telapak tangan.
- Aset luar hanya yang lisensinya membolehkan (Poly Haven dan ambientCG: CC0). Simpan salinannya di `public/`, jangan memuat dari internet saat render, dan catat sumbernya.
- Durasi memakai aturan 2 di atas (60-179 detik), bukan angka di poin 23.
- Setiap video punya CTA. Cuplikan episode berikutnya hanya untuk cerita bersambung.
- Semua gerak dihitung dari nomor frame dengan acak berbenih. `Math.random` dan jam sistem dilarang di `src/`.
- Bila ada poin standar yang belum terpenuhi, sebutkan ke pemilik repo saat menyerahkan video.

## Izin render

**Jangan merender apa pun (video, potongan, atau gambar uji) sampai pemilik repo menyuruh di percakapan itu.** Pemeriksaan tanpa render (`npm run cek`, `tsc`, uji logika) tetap boleh.

## Pemeriksaan

Jalankan `npm run cek` sebelum render. Pemeriksa itu mengecek rasio, durasi, jeda, judul/tema yang sama persis, dan keberadaan SFX. Kemiripan tema dan kecocokan SFX tetap harus dinilai sendiri dengan menonton dan mendengar hasilnya.
