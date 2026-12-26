# Dunia Interaktif: Interactive 3D Environment & Reactive Object System

untuk bagian ini kita perlu menambahkan Interactive 3D Environment & Reactive Object System, yaitu sistem yang membuat lingkungan dan benda 3D mampu merespons tindakan karakter, perubahan cuaca, waktu, benturan, dan kejadian di sekitarnya.

Misalnya, ketika karakter membuka pintu, pintunya benar-benar berputar pada engsel, cahaya dari luar masuk, bayangan berubah, tirai bergerak karena angin, dan terdengar suara engsel.

Semua memiliki hubungan sebab dan akibat.

## 1. Sistem benda interaktif (Interactive Objects)

Setiap benda yang berpotensi digunakan dalam cerita harus memiliki fungsi dan kondisi masing-masing.

Pintu dan jendela

- Terbuka mengikuti dorongan atau tarikan.
- Berputar berdasarkan posisi engsel.
- Memiliki batas bukaan.
- Bergerak ketika tertiup angin jika tidak terkunci.
- Menghasilkan suara sesuai material.
- Memengaruhi cahaya dan udara yang masuk.
- Tetap terbuka sampai ada sesuatu yang menutupnya.

Kursi dan meja

- Bergeser ketika didorong.
- Menghasilkan gesekan dengan lantai.
- Bantalan sedikit tertekan ketika diduduki.
- Benda di atas meja ikut bereaksi ketika meja terguncang.
- Kursi dapat bergoyang jika kehilangan keseimbangan.

Barang elektronik

- Layar menampilkan perubahan gambar.
- Lampu indikator menyala dan mati.
- Kipas berputar sesuai kecepatan.
- Mesin menghasilkan getaran.
- Speaker menghasilkan suara sesuai posisi.
- Perangkat berhenti beroperasi ketika kehilangan daya.

Benda sehari-hari

- Gelas dapat diangkat, dipindahkan, dan diletakkan.
- Cairan mengikuti kemiringan gelas.
- Buku dapat dibuka dan halamannya dibalik.
- Tas berubah bentuk ketika diangkat.
- Kasur mengalami tekanan ketika digunakan.
- Botol dapat menggelinding ketika terjatuh.

## 2. Sistem fisika berdasarkan material

Setiap benda harus memiliki sifat fisik sesuai bahan pembuatannya.

Material	Respons

Kayu	Benturan padat, gesekan, dapat retak
Kaca	Refleksi, transparansi, dapat pecah
Besi	Berat, bunyi logam, pantulan cahaya
Plastik	Ringan, dapat memantul atau berubah bentuk
Karet	Elastis dan memiliki daya pantul
Kain	Melipat, berkibar, mengikuti gravitasi
Kertas	Mudah tertiup angin dan terlipat
Air	Mengalir, bergelombang dan terciprat
Tanah	Menghasilkan debu dan jejak
Pasir	Bergeser dan mengalami perubahan permukaan
Busa	Tertekan dan kembali ke bentuk awal


Setiap objek diberi parameter fisika seperti:

- Massa.
- Gravitasi.
- Gesekan.
- Elastisitas.
- Hambatan udara.
- Momentum.
- Inersia.
- Ketahanan terhadap benturan.
- Fleksibilitas.
- Tingkat kerusakan.

## 3. Respons lingkungan terhadap karakter 2D

Karakter 2D harus memiliki representasi fisik tak terlihat di dalam dunia 3D agar dapat berinteraksi secara akurat.

Ketika karakter berjalan

- Rumput tertekan.
- Genangan air menghasilkan riak.
- Debu sedikit terangkat.
- Daun kering bergeser.
- Lantai kayu dapat menghasilkan bunyi.
- Jejak kaki muncul pada permukaan yang sesuai.

Ketika karakter berlari

- Debu terangkat lebih banyak.
- Air terciprat.
- Benda ringan di dekatnya dapat bergerak jika terkena aliran udara atau kontak.
- Rumput tersibak.
- Pakaian dan aksesori mengikuti momentum.

Ketika karakter duduk

- Bantalan kursi tertekan.
- Kasur mengalami deformasi.
- Kursi sedikit bergeser jika terdorong.
- Bayangan tubuh menyesuaikan posisi.
- Posisi kaki mengikuti tinggi tempat duduk.

Ketika karakter menyentuh benda

- Tangan mengikuti titik kontak benda.
- Benda merespons tekanan.
- Benda berpindah mengikuti genggaman.
- Tubuh menyesuaikan berat benda.
- Benda kembali mengikuti gravitasi setelah dilepaskan.

Gunakan invisible 3D collider, attachment point, interaction anchor, dan inverse kinematics (IK) pada karakter.

## 4. Sistem respons berantai (Chain Reaction)

Ini yang akan membuat dunia animasi terasa jauh lebih hidup.

Satu tindakan dapat memicu beberapa respons sekaligus.

Contoh karakter membanting pintu

- Pintu menutup dengan cepat.
- Engsel menghasilkan suara.
- Kusen mengalami getaran ringan.
- Gantungan di pintu bergoyang.
- Cahaya dari luar terhalang.
- Bayangan dalam ruangan berubah.
- Karakter lain terkejut dan menoleh.
- Benda yang terguncang perlahan kembali stabil.

Contoh kendaraan melewati genangan air

- Ban menyentuh genangan.
- Air terdorong ke samping.
- Percikan mengenai benda sekitar.
- Permukaan yang terkena menjadi basah.
- Genangan menghasilkan gelombang.
- Karakter di dekatnya dapat bereaksi.
- Suara kendaraan perlahan menjauh.

Contoh listrik padam

- Lampu yang terhubung ke jaringan mati.
- Televisi mati.
- Kipas melambat secara bertahap.
- Suara mesin berhenti.
- Cahaya alami menjadi lebih dominan.
- Perangkat berbaterai tetap hidup.
- Karakter memberikan respons sesuai situasi.

Respons berantai harus mengikuti hubungan sebab dan akibat yang masuk akal.

## 5. Sistem angin global (Global Wind System)

Gunakan satu sistem angin yang memengaruhi seluruh dunia dengan memperhitungkan hambatan bangunan dan kondisi masing-masing lokasi.

Angin memengaruhi:

- Pepohonan.
- Rumput.
- Daun.
- Bendera.
- Spanduk.
- Jemuran.
- Rambut karakter.
- Pakaian karakter.
- Tirai.
- Asap.
- Debu.
- Permukaan air.
- Kertas.
- Plastik ringan.
- Kabel dan tali.

Setiap benda memiliki respons berbeda berdasarkan berat, bentuk, kekakuan, dan luas permukaannya.

Angin juga harus memiliki:

- Arah.
- Kecepatan.
- Turbulensi.
- Hembusan sesaat.
- Perubahan intensitas.
- Area terlindung.
- Pengaruh bukaan pintu dan jendela.

Hindari semua benda bergerak dengan kecepatan dan pola yang sama.

## 6. Sistem respons terhadap cuaca

Ketika hujan

- Jalan perlahan menjadi basah.
- Genangan terbentuk pada permukaan rendah.
- Air mengalir melalui atap dan talang.
- Daun bergoyang akibat tetesan.
- Kaca menghasilkan jejak air.
- Pakaian karakter menjadi basah.
- Permukaan tanah berubah warna.
- Kendaraan menghasilkan percikan.

Ketika hujan berhenti

- Tetesan air masih jatuh dari atap.
- Genangan tetap berada di tempatnya.
- Permukaan mengering secara bertahap.
- Pakaian tetap basah sampai mengering.
- Pantulan permukaan perlahan berkurang.

Ketika cuaca panas

- Permukaan basah lebih cepat mengering.
- Udara di atas jalan dapat mengalami distorsi panas.
- Bayangan mengikuti posisi matahari.
- Karakter berkeringat.
- Tanah kering lebih mudah menghasilkan debu.

## 7. Sistem simulasi air dan cairan

Air harus mampu merespons lingkungan dan benda yang berinteraksi dengannya.

- Riak akibat sentuhan.
- Gelombang akibat gerakan.
- Percikan akibat benturan.
- Perubahan volume.
- Perubahan ketinggian permukaan.
- Arus dan aliran.
- Pusaran.
- Gelembung udara.
- Pantulan lingkungan.
- Pembiasan objek di bawah air.
- Benda terapung atau tenggelam sesuai sifat fisiknya.
- Permukaan benda menjadi basah setelah terkena air.

Gunakan simulasi sederhana berbasis shader untuk kebutuhan umum dan simulasi cairan yang lebih kompleks untuk adegan utama.

## 8. Sistem kerusakan benda (Destruction System)

Benda memiliki tingkat ketahanan dan kondisi kerusakan.

- Normal.
- Tergores.
- Penyok.
- Retak.
- Rusak ringan.
- Rusak berat.
- Pecah.
- Hancur.

Kerusakan dapat memengaruhi:

- Bentuk objek.
- Tekstur.
- Warna.
- Fungsi.
- Suara.
- Pergerakan.
- Interaksi selanjutnya.

Contohnya, kursi yang sudah patah tidak boleh kembali normal ketika kamera berpindah.

## 9. Sistem kondisi permanen (Persistent World State)

Ini salah satu aturan yang paling penting untuk animasi bersambung.

Setiap benda memiliki identitas unik dan menyimpan kondisi terakhirnya.

Contohnya:

- Pintu yang sudah dibuka tetap terbuka.
- Gelas yang sudah dipindahkan tetap berada di posisi terakhir.
- Makanan yang sudah dimakan berkurang.
- Lampu yang dimatikan tetap mati.
- Baju yang terkena hujan tetap basah.
- Kendaraan yang sudah pergi tidak muncul kembali tanpa alasan.
- Barang yang pecah tetap pecah.
- Tanah yang berlumpur tetap berlumpur sampai mengering.
- Jam dinding mengikuti waktu dunia.

Kondisi tersebut harus konsisten antar-shot, antar-scene, bahkan antarepisode jika ceritanya berlanjut.

## 10. Sistem aktivitas benda otomatis

Beberapa benda harus tetap berfungsi tanpa interaksi langsung dengan karakter utama.

- Jam dinding terus berjalan.
- Kipas angin terus berputar.
- Lampu lalu lintas berganti warna.
- Mesin melakukan siklus operasi.
- Kendaraan bergerak mengikuti jalan.
- Pintu otomatis merespons keberadaan karakter.
- Air mengalir sesuai kondisi keran.
- Makanan mengeluarkan uap selama masih panas.
- Es mencair secara bertahap.
- Baterai perangkat berkurang sesuai penggunaan.

Semua aktivitas harus mengikuti waktu dunia dan kondisi benda.

## 11. Sistem respons suara

Setiap interaksi benda menghasilkan suara yang sesuai.

Suara dipengaruhi oleh:

- Material benda.
- Berat benda.
- Kecepatan benturan.
- Kekuatan benturan.
- Jarak dari kamera.
- Posisi sumber suara.
- Ukuran ruangan.
- Penghalang seperti tembok dan pintu.
- Kondisi lingkungan.

Contohnya, suara langkah kaki di lantai keramik, tanah, kayu, rumput, dan genangan air harus berbeda.

Suara dari luar ruangan juga menjadi lebih teredam ketika pintu ditutup.

## 12. Sistem prioritas simulasi

Agar render Remotion tidak terlalu berat, bagi objek menjadi empat tingkatan.

Tingkatan	Jenis objek	Sistem

Level 1	Objek utama cerita	Interaksi dan fisika detail
Level 2	Objek dekat karakter	Fisika sederhana dan respons dinamis
Level 3	Objek latar belakang	Animasi prosedural
Level 4	Objek sangat jauh	Animasi ringan atau statis


Gunakan simulasi kompleks hanya ketika hasilnya terlihat atau berpengaruh terhadap cerita.

## 13. Struktur sistem untuk Codex

WorldSystem/
├── WorldClock.ts
├── WorldState.ts
├── WorldEventBus.ts
├── ObjectRegistry.ts
├── InteractionSystem.ts
├── CharacterCollider.ts
├── AttachmentSystem.ts
├── PhysicsSystem.ts
├── CollisionSystem.ts
├── MaterialSystem.ts
├── WindSystem.ts
├── WeatherSystem.ts
├── WaterSystem.ts
├── ClothSystem.ts
├── VegetationSystem.ts
├── DestructionSystem.ts
├── WetnessSystem.ts
├── ElectricalSystem.ts
├── ChainReactionSystem.ts
├── EnvironmentalAudio.ts
├── LightingSystem.ts
├── NPCReactionSystem.ts
├── ContinuitySystem.ts
└── SimulationCache.ts

Seluruh sistem saling terhubung melalui WorldEventBus sebagai pusat penyampaian kejadian dunia.
