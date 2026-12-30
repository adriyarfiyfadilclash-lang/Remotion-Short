---
name: "aturan-video-stickman"
description: "Aturan video animasi stickman kepala putih Arke (gaya terkunci, gerak, judul, durasi, suara, ZIP). Pakai tiap kali Arke minta video cerita gaya ini, ide/judul baru, atau ZIP film."
---

# Aturan video (ringkasan wajib)

Aturan lengkap (bagian 0-22, 40 poin animasi, Hybrid 2.5D, naskah dan komedi, penggerak cerita, gaya latar Stylized Semi-Realistic 3D, cahaya 24 jam, dan daftar tema terpakai) ada di file `/mnt/project-files/video/aturan/ATURAN-VIDEO.md` di channel pembuatan-video. Baca file itu seluruhnya sebelum mulai mengerjakan film. Bila file tidak ada, minta Arke mengirim ulang file ATURAN-VIDEO. Bila isi file dan ringkasan ini berbeda, file yang menang.

File patokan yang disebut aturan (PATOKAN-GAYA.png, PATOKAN-GERAK.mp4, Contoh_Gerak_Paus.mp4, kapal-pulau/film/kemas2.py, tiga/paus/proyek/src/kotak/hidup.ts) belum tentu ada. Bila tidak ada, bilang ke Arke dan minta dikirim; jangan mengarang isinya.

## 0. Gaya gambar (TERKUNCI)
- Kepala putih besar (bentuk boleh bervariasi per tokoh), bayangan ungu muda kanan bawah. Kulit selalu putih.
- Badan bentuk kacang tanpa leher, lebar 1,1-1,8 r, tinggi 2-2,5 r.
- Tangan dan kaki garis hitam tipis (0,15 r) dengan siku dan lutut. Jari garis pendek.
- Garis luar #17110f, 0,10-0,12 r. Mata hitam sederhana, alis tebal, tanpa hidung.
- Pembeda tokoh: rambut, penutup kepala, pakaian, benda bawaan, bentuk kepala, ukuran badan. Uji siluet harus lolos.
- Simbol komik boleh: urat marah, keringat, garis kaget.
- Latar 3D sungguhan, bervolume, minimal 8 benda, satu sumber cahaya kuat, bayangan ungu kebiruan, minimal 3 gerakan latar per adegan.
- Subtitle 1-3 kata, putih tebal bergaris hitam, sekitar 70% tinggi layar.
- Dilarang: kulit berwarna, hidung, leher, tangan/kaki berdaging, gaya balok/anime/kartun 3D plastik, model 3D unduhan, menyalin tokoh video contoh. Tokoh dibuat 3D bergaya tinta (bagian 21), bukan bidang 2D datar.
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

## Durasi dan audio
- 60-179 detik.
- Musik dan efek suara ikut suasana tiap adegan; boleh berhenti mendadak di momen lucu atau tegang.

## Teknis Remotion
- spring(), interpolate(), Easing; tanpa Math.random(), CSS animation, setTimeout().
- Berbasis useCurrentFrame() dan useVideoConfig(). Rig modular.

## Teknik render latar 3D (bagian 19)
Untuk latar dan benda 3D saja, bukan tokoh 2D. Deterministik (seed, berbasis frame); bila terlalu berat untuk render --gl=swangle, pakai versi ringannya dan sebutkan saat kirim.
1. Displacement: tanah, batu, jalan, atap punya tonjolan nyata (displacementMap atau geser verteks).
2. Prosedural texture: kayu, batu, tanah, karat, noda dibuat dari noise ber-seed di kode.
3. Alpha-cut foliage: daun, rumput, semak dari bidang bertekstur dengan alphaTest, dipasang bersilang.
4. Instancing: benda banyak (rumput, daun, genteng, batu, orang jauh) pakai InstancedMesh dengan variasi dari seed.
5. Soft shadow: tepi bayangan lembut, makin kabur makin jauh; bayangan kontak tetap tajam.
6. Subsurface scattering: daun, buah, lilin, kain tipis menyala hangat saat cahaya dari belakang.
7. Planar reflection: lantai mengilap, genangan, kaca, air memantulkan benda, sedikit buram.
8. Animated normal: air, kain, daun beriak lewat normal map yang bergeser menurut frame.
9. Volumetric fog: kabut dan berkas cahaya mengikuti sumber cahaya, waktu, dan cuaca; tidak menutupi tokoh.
10. Emissive + bloom: lampu, layar, api, neon, jendela malam menyala dengan bloom secukupnya, tidak silau.
Cek: tiap adegan memakai minimal 4 teknik yang cocok dengan tempatnya, dibandingkan dengan gambar contoh sebelum dianimasikan.

## Teknik render latar 3D tambahan (bagian 20)
Melengkapi bagian 19, untuk latar dan benda 3D saja. Tetap deterministik (seed, berbasis frame); bila terlalu berat untuk render --gl=swangle, pakai versi ringannya dan sebutkan saat kirim.
1. Noise displacement: tanah, bukit, jalan rusak, tumpukan pasir digeser noise ber-seed berlapis, bukan bidang rata.
2. Procedural modeling: rumah, pagar, genteng, rak, tiang, kabel dibangun dari kode dengan variasi dari seed.
3. Instanced foliage: rumput, semak, pohon, daun gugur pakai InstancedMesh dengan variasi dan goyangan angin searah.
4. PBR material: tiap bahan punya warna, kekasaran, dan logam sendiri (kayu, seng, kaca, kain, aspal), tetap gaya kartun.
5. Shadow mapping: bayangan lampu utama cukup tajam, tanpa gerigi atau bocor; bayangan kontak tetap ada.
6. Water shader: air beriak, memantulkan langit, lebih gelap di dalam, berbuih di tepi.
7. Volumetric light: berkas cahaya terlihat lewat jendela, celah atap, lampu jalan, sela daun.
8. Sky lighting: langit dan cahayanya ikut waktu dan cuaca bagian 18, awan bergerak; saat badai kilat boleh menerangi sesaat.
9. Particle system: debu, asap, uap, percikan, hujan, daun terbang, kunang-kunang dengan gravitasi, angin, dan umur dari seed.
10. Bloom + color grading: pendar secukupnya; warna tiap adegan diselaraskan dengan waktu dan suasana, sama di tempat dan waktu yang sama.

## Tokoh 3D bergaya tinta (bagian 21, dipilih Arke 30 Des 2026)
Supaya tokoh tidak terlihat gepeng seperti kertas saat kamera berputar, naik, atau turun, tokoh dibuat sebagai benda 3D sungguhan, tetapi tampilannya tetap seperti gambar tinta bagian 0.
1. Bentuk: kepala putih besar, badan kacang tanpa leher, tangan dan kaki tabung hitam tipis (sekitar 0,15 r) bersendi siku dan lutut, jari garis pendek.
2. Garis tinta #17110f dengan inverted hull (0,10-0,12 r di kepala dan badan, lebih tipis di detail), terlihat dari semua sudut.
3. Arsiran toon dua tingkat (terang dan bayangan ungu), satu garis kilau, sisi terang ikut sumber cahaya adegan. Tanpa gradasi halus ala plastik. Motif pakaian boleh dari tekstur prosedural.
4. Wajah: mata hitam dan alis tebal sebagai bidang yang melengkung menempel di kepala; ekspresi dan mulut tetap ikut aturan gerak. Tanpa hidung.
5. Rambut, hijab, peci, dan benda bawaan bervolume dan jelas bentuknya dari belakang juga (hijab jatuh ke bahu, bukan bola polos).
6. Perspektif wajar boleh, tapi tidak ada skala X/Y berbeda dan tokoh tidak pernah tampak tipis.
7. Tokoh menerima bayangan benda lain, punya bayangan kontak, kaki menapak, tidak menembus benda.
8. Rig hierarkis dengan titik putar anatomis.
Acuan kode: /mnt/project-files/video/uji-gepeng/cara2-3d-tinta/sumber/ (src/c3d/Char3D.tsx, toon.ts).
Cek: ambil gambar tiap pergantian sudut dan saat orbit, high, dan low; bila terasa kartun 3D plastik atau garis tinta hilang, perbaiki dulu.

## Penyempurnaan gambar akhir (bagian 22)
Untuk seluruh gambar, secukupnya supaya gaya tinta tetap terbaca; bila terlalu berat untuk --gl=swangle, pakai versi ringan dan sebutkan saat kirim.
1. Ambient occlusion: sudut, kolong, sela benda, dan titik sentuh sedikit lebih gelap.
2. Tone mapping filmic (misalnya ACES): cahaya terang tidak jadi putih polos.
3. Depth of field: close-up dan medium close-up, latar sedikit buram, fokus di wajah; wide shot tetap tajam.
4. Rim light: garis cahaya tipis di tepi tokoh dari cahaya belakang, terutama malam.
5. Motion blur: hanya gerakan cepat (lompat, jatuh, lempar, kendaraan).
6. Vignette dan film grain halus (seed per frame), tidak mengganggu subtitle.
7. Anti-aliasing: garis tinta dan tepi benda halus, tidak bergerigi.
8. Garis tinta di latar: tepi benda latar bergaris tipis warna tinta, lebih tipis dari garis tokoh.
Urutan: tone mapping dan color grading, bloom, depth of field, motion blur, vignette, film grain, anti-aliasing.
Cek: bandingkan sebelum dan sesudah efek; subtitle dan wajah tetap jelas di layar HP.

## Kualitas dunia, penyatuan tokoh, dan gerak stabil (bagian 23, diminta Arke 30 Des 2026)
Daftar 15 teknik dari Arke; penjelasan dan baris "Cek" ditulis Claude dan boleh diubah. Bagian ini baru ada di skill, belum di file lengkap. Tetap deterministik; bila terlalu berat untuk --gl=swangle, pakai versi ringannya dan sebutkan saat kirim.

### Latar dan benda
1. Ambient Occlusion: melengkapi 22.1. Sudut ruangan, kolong, sela papan, dan titik sentuh lebih gelap, lembut, tanpa lingkaran gelap di sekeliling tokoh.
2. Bevel & Chamfer: tepi benda buatan (papan, meja, dinding, kotak) ditumpulkan sedikit supaya menangkap cahaya. Tidak ada sudut setajam silet.
3. Decal System: noda, retak, lumut, jejak kaki, poster, dan tulisan ditempel sebagai lapisan terpisah yang mengikuti permukaan, letaknya dari seed. Tidak berkedip dan tidak melayang.
4. Global Illumination: cahaya memantul dan membawa warna benda di dekatnya; bagian teduh tidak hitam. Boleh ditiru dengan cahaya langit, pantulan tanah, dan lampu pengisi.
5. Texture Anti-Tiling: corak tidak boleh terlihat berulang. Pakai noise dari letak dunia, putaran dan geseran acak ber-seed, serta belang besar.

### Dunia yang hidup
6. Global Wind System: satu sumber angin (arah, kekuatan, embusan) untuk daun, rumput, kain, rambut, asap, debu, dan riak air. Semua condong ke arah yang sama; benda ringan bergerak lebih banyak.
7. Environmental Cause and Effect: setiap kejadian punya akibat yang terlihat. Hujan membuat tanah basah, langkah di genangan memercik, benda jatuh menimbulkan debu dan bunyi.
8. Persistent Environment State: akibat itu menetap. Yang pecah tetap pecah, yang basah tetap basah, benda yang dipindah tetap di tempat barunya, juga setelah ganti kamera atau adegan.

### Tokoh menyatu dengan latar
9. Depth Occlusion: benda di depan menutupi tokoh dan sebaliknya, sesuai kedalaman sebenarnya. Mata dan mulut tidak tertutup saat tokoh bicara.
10. Character Light Matching: arah, warna, dan kekuatan cahaya tokoh sama dengan latarnya. Kulit dasar tetap putih dan wajah tetap terbaca.
11. Shadow Receiving: bayangan pohon, atap, dan tokoh lain jatuh di badan tokoh, tetap dengan arsiran dua tingkat.

### Gerak tubuh
12. Inverse Kinematics: tangan dan kaki mencapai titik sentuh benda lewat siku dan lutut; panjang lengan dan kaki tetap, arah tekuk wajar.
13. Foot Planting: kaki yang menapak terkunci di tanah sampai diangkat, telapak mengikuti kemiringan permukaan. Tidak meluncur, melayang, atau tenggelam.

### Kestabilan video
14. Deterministic Animation: semua gerak adalah fungsi nomor frame dan seed. Frame yang sama selalu menghasilkan gambar yang sama, walau dirender terpisah atau tidak berurutan.
15. Temporal Stability: tidak ada kedipan, getaran, atau lompatan antarframe pada bayangan, garis tinta, daun, tekstur, dan cahaya. Film grain halus boleh berubah tiap frame.

Cek sebelum kirim:
- Gambar diam: AO, tepi tumpul, corak tidak berulang, sisi terang dan bayangan tokoh cocok dengan benda di sebelahnya.
- Beberapa frame berurutan: kaki tidak meluncur, angin searah, tidak ada yang berkedip.
- Frame yang sama dirender dua kali: hasilnya sama.
- Awal dan akhir adegan: keadaan benda bersambung dengan adegan berikutnya.

## Pengiriman
- Kirim ZIP saja, tanpa render video penuh (Arke merender sendiri di Studio Lab).
- Nama: `NN - Judul Video - tag1_tag2_tag3.zip`. Struktur ZIP mengikuti bagian 8 file lengkap; tanpa node_modules, MP4, rekaman suara asli.
- Sertakan judul dan tag terpisah, siap salin, total maksimal 100 huruf. Tanpa caption.
- Periksa dengan gambar contoh tiap adegan, typecheck, cek suara, uji buka ZIP. Bilang jujur bahwa gerakan penuh tidak dirender dan apa yang belum tercapai.

## Saat memakai skill ini
- Arke hanya pakai HP dan tidak memakai terminal. Jelaskan dalam bahasa Indonesia sederhana.