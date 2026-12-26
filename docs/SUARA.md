# Suara: Object Interaction & SFX Synchronization System

Sekarang kita tambahkan Object Interaction & SFX Synchronization System, yaitu sistem sinkronisasi antara gerakan benda, interaksi karakter, simulasi fisika, dan efek suara.

Tujuannya agar setiap suara terasa benar-benar berasal dari benda dan kejadian yang terlihat di dalam animasi.

## 1. Sinkronisasi gerakan benda dan SFX

Setiap interaksi memiliki beberapa tahapan suara sesuai proses gerakannya.

Membuka pintu

- Tangan menyentuh gagang → suara kontak ringan.
- Gagang ditekan → bunyi mekanisme pengunci.
- Pintu bergerak → suara engsel.
- Pintu terbuka → suara lingkungan luar menjadi lebih jelas.
- Pintu berhenti → suara benturan ringan jika mengenai pembatas.
- Pintu ditutup → suara benturan dan pengunci.

Mengambil gelas

- Tangan menyentuh gelas → suara kontak.
- Gelas sedikit bergeser → suara gesekan.
- Gelas diangkat → suara kontak dengan meja berhenti.
- Air bergerak → suara cairan jika gerakannya cukup kuat.
- Gelas diletakkan → suara benturan sesuai material meja.

Menyalakan motor

- Kunci dimasukkan.
- Kunci diputar.
- Sakelar dinyalakan.
- Starter bekerja.
- Mesin menyala.
- Mesin bergetar dalam kondisi langsam.
- Suara mesin berubah mengikuti putaran mesin dan beban.
- Suara perlahan menjauh ketika motor pergi.

Setiap tahapan yang terdengar harus mengikuti kejadian visualnya.

## 2. Sinkronisasi suara berdasarkan frame

Karena kamu menggunakan Remotion dengan 30 FPS, gunakan frame sebagai acuan waktu utama.

- 1 frame = 33,33 milidetik.
- 3 frame = 0,1 detik.
- 15 frame = 0,5 detik.
- 30 frame = 1 detik.

Contoh ketika karakter menjatuhkan botol:

Frame	Animasi	SFX

0	Tangan memegang botol	Gesekan ringan jika bergerak
10	Botol dilepaskan	Suara pelepasan jika relevan
11–24	Botol jatuh	Desiran ringan jika diperlukan
25	Botol menyentuh lantai	Benturan utama
31	Botol memantul	Benturan kedua
36	Pantulan kecil	Benturan lebih pelan
37–55	Botol menggelinding	Suara bergulir
56	Botol berhenti	Suara mereda


Target sinkronisasi benturan utama maksimal meleset ±1 frame. Puncak awal suara benturan harus bertepatan dengan kontak visual.

## 3. SFX berdasarkan kombinasi material

Bunyi benda bergantung pada material benda yang bersentuhan.

Interaksi	Karakter suara

Kayu dengan kayu	Tok padat
Besi dengan besi	Dentingan logam
Kaca dengan keramik	Denting tajam
Plastik dengan beton	Benturan ringan
Karet dengan lantai	Gesekan dan decitan
Kain dengan kain	Gesekan lembut
Sepatu dengan tanah	Langkah teredam
Sepatu dengan keramik	Langkah lebih nyaring
Benda dengan air	Percikan
Benda dengan pasir	Benturan teredam
Kertas dengan meja	Gesekan tipis
Besi dengan beton	Benturan keras dan pendek


Benda yang sama dapat menghasilkan suara berbeda ketika berinteraksi dengan permukaan berbeda.

## 4. SFX berdasarkan kekuatan dan berat benda

Sistem suara harus mempertimbangkan:

- Massa benda.
- Kecepatan gerakan.
- Kekuatan benturan.
- Ketinggian jatuh.
- Sudut benturan.
- Material.
- Ukuran benda.
- Kondisi benda.
- Tingkat kerusakan.

Gunakan variasi suara berdasarkan intensitas.

- Light impact — benturan ringan.
- Medium impact — benturan sedang.
- Heavy impact — benturan berat.
- Breaking impact — benturan yang menyebabkan kerusakan.
- Secondary impact — benturan lanjutan.

Jangan hanya memperbesar volume satu sampel suara untuk menggambarkan seluruh tingkat benturan.

## 5. Sistem suara karakter (Character Foley)

Gerakan karakter juga harus memiliki suara pendukung yang relevan.

Gerakan tubuh

- Langkah kaki.
- Gesekan pakaian.
- Gerakan jaket.
- Pergeseran sandal.
- Gesekan tangan.
- Gerakan aksesori.
- Tarikan napas.
- Embusan napas.

Aktivitas karakter

- Duduk.
- Berdiri.
- Berlari.
- Melompat.
- Mendarat.
- Membungkuk.
- Mengangkat benda berat.
- Mendorong benda.
- Menarik benda.
- Terjatuh.

Respons emosional

- Menelan ludah.
- Menghela napas.
- Terengah-engah.
- Mendengus.
- Menahan tawa.
- Terkesiap.
- Batuk.
- Berdeham.

Suara karakter harus menyesuaikan usia, kondisi fisik, emosi, dan aktivitas.

## 6. Sinkronisasi langkah kaki (Footstep System)

Setiap langkah mengikuti posisi aktual kaki karakter.

- Kaki kanan menyentuh tanah → suara langkah kanan.
- Kaki kiri menyentuh tanah → suara langkah kiri.
- Kaki terangkat → suara pelepasan jika relevan.
- Berlari → interval langkah mengikuti animasi.
- Berhenti mendadak → suara gesekan.
- Mendarat → suara berdasarkan kekuatan pendaratan.

Bedakan juga jenis alas kaki:

- Sandal jepit.
- Sepatu olahraga.
- Sepatu formal.
- Sepatu boot.
- Kaki telanjang.
- Sepatu hak tinggi.

Hindari penggunaan audio langkah kaki berulang yang tidak mengikuti kontak kaki dengan tanah.

## 7. Sistem suara benda bergerak terus-menerus

Benda yang beroperasi dalam waktu lama membutuhkan beberapa kondisi audio.

Kipas angin

- Bunyi tombol.
- Motor mulai bekerja.
- Putaran meningkat.
- Suara angin stabil.
- Kecepatan berubah.
- Motor dimatikan.
- Putaran melambat sampai berhenti.

Kendaraan

- Startup.
- Idle.
- Akselerasi.
- Perubahan putaran mesin.
- Pengereman.
- Gesekan ban.
- Getaran kendaraan.
- Mesin dimatikan.

Mesin dan peralatan

- Power on.
- Startup.
- Operating loop.
- Perubahan beban.
- Getaran.
- Gangguan mekanis jika terjadi.
- Shutdown.
- Cooldown.

Gunakan transisi audio yang halus dan hindari sambungan loop yang terdengar terputus.

## 8. Spatial Audio 3D

Setiap suara harus memiliki posisi di dalam dunia animasi.

Arah suara

- Objek di kiri terdengar lebih dominan di kiri.
- Objek di kanan terdengar lebih dominan di kanan.
- Objek bergerak menghasilkan perubahan posisi suara.
- Objek yang mendekat terdengar semakin jelas.
- Objek yang menjauh perlahan meredup.

Jarak suara

- Jarak dekat → detail suara lebih jelas.
- Jarak menengah → volume dan detail berkurang.
- Jarak jauh → suara lebih samar dan frekuensi tinggi berkurang.

Doppler Effect

Gunakan perubahan nada yang natural pada sumber suara berkecepatan tinggi seperti kendaraan yang melintas.

Karena mayoritas penonton menggunakan HP, pastikan seluruh suara penting tetap jelas ketika audio diputar melalui satu speaker atau dalam mode mono.

## 9. Audio mengikuti kondisi ruangan

Tambahkan karakteristik akustik berdasarkan lokasi.

Di dalam rumah

- Pantulan suara sesuai ukuran ruangan.
- Suara luar lebih teredam.
- Suara langkah mengikuti material lantai.

Kamar mandi

- Pantulan suara lebih kuat.
- Suara air lebih dominan.
- Reverb pendek dan jelas.

Lapangan terbuka

- Pantulan suara lebih sedikit.
- Suara angin dan lingkungan lebih terasa.

Lorong

- Pantulan suara memanjang.
- Langkah kaki lebih bergema.

Ruangan kosong

- Suara lebih bergema dibandingkan ruangan dengan banyak perabotan.

Gunakan sistem reverb, reflection, audio occlusion, dan low-pass filter sesuai kondisi lingkungan.

## 10. Sinkronisasi antara pintu, dinding, dan suara

Ini detail yang sering terlewat dalam animasi.

Ketika pintu tertutup:

- Suara dari luar lebih pelan.
- Frekuensi tinggi lebih teredam.
- Suara mesin dan kendaraan terdengar samar.

Ketika pintu mulai terbuka:

- Suara lingkungan luar meningkat secara bertahap.
- Detail suara semakin jelas.
- Suara angin dapat masuk.
- Karakteristik akustik ruangan berubah.

Ketika pintu kembali ditutup, seluruh kondisi audio tersebut ikut berubah.

Gunakan tingkat bukaan pintu sebagai salah satu parameter pengontrol audio.

## 11. SFX lingkungan berdasarkan waktu dan cuaca

Suara lingkungan harus mengikuti sistem pencahayaan dan waktu dunia yang sebelumnya kita buat.

Subuh

- Burung mulai berkicau.
- Ayam berkokok.
- Aktivitas masyarakat masih sedikit.
- Kendaraan sesekali melintas.

Pagi

- Aktivitas masyarakat meningkat.
- Kendaraan semakin ramai.
- Suara pedagang.
- Aktivitas rumah tangga.

Siang

- Suara kendaraan.
- Aktivitas pekerjaan.
- Serangga sesuai lingkungan.
- Kipas angin dan mesin.

Sore

- Anak-anak bermain.
- Kendaraan pulang kerja.
- Aktivitas masyarakat sekitar rumah.

Malam

- Jangkrik.
- Aktivitas rumah.
- Televisi dari kejauhan.
- Kendaraan yang semakin jarang.

Hujan

- Tetesan pada genteng.
- Tetesan pada seng.
- Tetesan pada kaca.
- Air mengalir melalui talang.
- Percikan kendaraan.
- Suara hujan teredam di dalam ruangan.

Setiap permukaan yang terkena hujan memiliki karakter suara berbeda.

## 12. Sistem respons suara berantai

Satu kejadian dapat menghasilkan berbagai suara dengan waktu dan intensitas berbeda.

Contoh karakter menabrak meja

1. Suara tubuh mengenai meja.
2. Suara kaki meja bergeser.
3. Suara benda di atas meja bergetar.
4. Gelas kehilangan keseimbangan.
5. Gelas jatuh.
6. Suara gelas pecah ketika menyentuh lantai.
7. Suara pecahan kecil menyebar.
8. Suara cairan terciprat.
9. Karakter lain terkesiap.
10. Suara lingkungan kembali dominan.

Semua suara tersebut mengikuti urutan kejadian fisik. Jangan memutar seluruh efek secara bersamaan pada awal benturan.

## 13. Sistem variasi suara (Anti-Repetition)

Hindari menggunakan satu SFX yang sama secara berulang.

Untuk setiap kategori suara yang sering digunakan, sediakan jika memungkinkan:

- Minimal 5–10 variasi sampel.
- Variasi volume ringan.
- Variasi pitch sekitar ±3–5% sesuai jenis suara.
- Variasi durasi.
- Variasi material.
- Variasi intensitas.
- Variasi karakteristik ruangan.
- Sistem pencegahan pengulangan sampel secara langsung.

Gunakan seeded randomness agar variasi tetap konsisten ketika video dirender ulang.

## 14. SFX komedi dan penekanan cerita

Bedakan suara yang benar-benar berasal dari dunia animasi dengan efek suara tambahan untuk kepentingan penyutradaraan.

SFX fisik

- Benturan.
- Gesekan.
- Langkah kaki.
- Pintu.
- Kendaraan.
- Aktivitas benda.

SFX editorial

- Whoosh.
- Pop.
- Boing.
- Record scratch.
- Dramatic impact.
- Comedy sting.
- Tension riser.
- Surprise hit.
- Awkward silence.

Gunakan SFX editorial hanya ketika memperkuat emosi, komedi, kejutan, atau perubahan fokus.

Hindari memberikan efek whoosh pada setiap gerakan tangan, kepala, kamera, dan pergantian adegan.

## 15. Audio mixing dan prioritas suara

Gunakan pengaturan prioritas agar suara tidak saling menutupi.

Urutan prioritas:

1. Dialog utama.
2. Narasi.
3. SFX penting yang berkaitan dengan cerita.
4. Respons emosional karakter.
5. Foley dan aktivitas benda.
6. Musik latar.
7. Suara lingkungan.
8. Detail suara latar belakang.

Sebagai titik awal mixing untuk video pendek:

- Dialog menjadi acuan utama.
- SFX penting sekitar 3–8 dB di bawah dialog saat keduanya bersamaan.
- Foley sekitar 8–15 dB di bawah dialog.
- Musik latar sekitar 12–20 dB di bawah dialog.
- Ambience sekitar 18–26 dB di bawah dialog.
- Target audio akhir sekitar −14 LUFS integrated.
- True peak maksimal −1 dBTP.

Gunakan audio ducking untuk menurunkan suara pendukung secara halus ketika dialog berlangsung. Sesuaikan kembali berdasarkan hasil dengar di speaker HP.

## 16. Sistem teknis untuk CLAUDE AI dan Remotion

Gunakan satu sistem kejadian bersama antara animasi dan SFX.

AudioSystem/
├── AudioManager.ts
├── AudioEventBus.ts
├── AudioTimeline.ts
├── SoundRegistry.ts
├── ObjectSFX.ts
├── CharacterFoley.ts
├── FootstepSystem.ts
├── MaterialSoundSystem.ts
├── CollisionAudio.ts
├── InteractionAudio.ts
├── MechanicalAudio.ts
├── SpatialAudio.ts
├── AudioOcclusion.ts
├── RoomAcoustics.ts
├── EnvironmentalAudio.ts
├── WeatherAudio.ts
├── SoundVariation.ts
├── ComedySFX.ts
├── AudioDucking.ts
├── AudioMixer.ts
└── AudioValidation.ts

Contoh alur sinkronisasi sistem:

flowchart TD
    A["Karakter melakukan tindakan"] --> B["World Event"]
    B --> C["Perubahan animasi"]
    B --> D["Simulasi fisika"]
    D --> E["Deteksi kontak dan benturan"]
    E --> F["Pemilihan SFX sesuai material"]
    F --> G["Pengaturan volume dan posisi"]
    G --> H["Audio Timeline"]
    C --> I["Render Remotion"]
    H --> I

Dengan sistem ini, ketika waktu benturan berubah karena revisi animasi, waktu pemutaran SFX ikut diperbarui secara otomatis.

## 17. Prompt aturan tambahan untuk Clude AI

OBJECT INTERACTION & FRAME-ACCURATE SFX SYNCHRONIZATION

Implementasikan sistem sinkronisasi antara animasi
karakter 2D, objek 3D, simulasi fisika, lingkungan,
dan sound effects secara terpusat.

Gunakan satu sumber data kejadian dunia sebagai
dasar pengaturan animasi dan audio.

Hindari penggunaan timeline SFX manual yang terpisah
dari kejadian animasi apabila kejadian tersebut
dapat dihasilkan dari data interaksi atau simulasi.

Implementasikan sistem berikut:

1. Frame-Accurate Audio Synchronization.
2. Event-Driven Sound Effects.
3. Object Interaction Audio.
4. Material-Based Collision Audio.
5. Character Foley System.
6. Footstep Contact Detection.
7. Mechanical Sound System.
8. Continuous Object Audio.
9. Spatial Audio Positioning.
10. Distance-Based Attenuation.
11. Audio Occlusion.
12. Room Acoustic Simulation.
13. Doppler Effect.
14. Environmental Audio.
15. Weather-Based Audio.
16. Time-Based Ambient Audio.
17. Chain Reaction Audio.
18. Dynamic Audio Mixing.
19. Automatic Audio Ducking.
20. Sound Variation System.
21. Audio Continuity.
22. Audio Synchronization Validation.

Setiap kejadian audio minimal memiliki:

- Event ID.
- Object ID.
- Event type.
- Start frame atau waktu kontak yang presisi.
- Duration.
- Source position.
- Source material.
- Target material jika ada.
- Impact intensity.
- Velocity.
- Volume.
- Pitch.
- Stereo position.
- Acoustic environment.
- Priority.
- Sound asset ID.

Gunakan kontak fisik aktual sebagai pemicu suara
benturan, langkah kaki, pendaratan, gesekan,
pecahan, percikan, dan interaksi benda.

Pastikan onset SFX sesuai dengan frame kejadian.
Perhitungkan bagian hening di awal file audio.

Target sinkronisasi benturan utama maksimal ±1 frame
pada 30 FPS, kecuali terdapat penundaan suara yang
disengaja berdasarkan jarak atau kebutuhan cerita.

Objek yang bergerak terus-menerus memiliki kondisi
startup, operating loop, intensity change, shutdown,
dan cooldown sesuai karakteristik objek.

Suara mengikuti perubahan posisi, jarak, kecepatan,
material, kondisi lingkungan, dan kondisi objek.

Suara tidak boleh berhenti secara mendadak ketika
kamera berpindah apabila sumber suara masih aktif
dan seharusnya terdengar.

Gunakan audio crossfade untuk perubahan ambience,
perpindahan lokasi, dan perubahan kondisi objek.

Gunakan variasi sampel suara dengan seeded randomness
untuk menghindari repetisi dan menjaga konsistensi.

Seluruh audio harus menggunakan aset suara asli,
rekaman yang diizinkan, aset berlisensi sesuai
kebutuhan, atau efek suara hasil sintesis yang sesuai.

Jangan menggunakan bunyi beep atau placeholder
sebagai pengganti SFX final.

Gunakan audio 48 kHz dan pertahankan kualitas sumber.

Untuk Remotion:

- Gunakan frame-based audio scheduling.
- Gunakan deterministic event timeline.
- Gunakan precomputed collision events.
- Gunakan cached physics simulation.
- Gunakan Sequence dan komponen audio yang sesuai.
- Gunakan pre-rendered spatial audio jika diperlukan.
- Jangan bergantung pada waktu komputer.
- Jangan bergantung pada urutan rendering frame.
- Hindari event audio ganda akibat rendering ulang.

Lakukan validasi sebelum final render:

- Tidak ada suara benturan sebelum kontak visual.
- Tidak ada langkah kaki tanpa kontak kaki.
- Tidak ada suara benda aktif setelah benda berhenti,
  kecuali resonansi atau suara sisa yang sesuai.
- Tidak ada suara mekanis tanpa sumber yang relevan.
- Tidak ada pengulangan sampel yang mengganggu.
- Tidak ada loop audio yang terputus.
- Tidak ada clipping atau distorsi.
- Tidak ada SFX yang menutupi dialog penting.
- Tidak ada perubahan ambience mendadak tanpa alasan.
- Tidak ada file audio hilang.
- Tidak ada ketidaksesuaian material dan suara.
- Tidak ada audio ganda.
- Seluruh audio penting tetap jelas dalam mode mono.

Gunakan keheningan secara sengaja.
Tidak semua gerakan kecil membutuhkan efek suara.

Prioritaskan realisme interaksi, keterbacaan dialog,
kenyamanan pendengaran, dan kebutuhan penyutradaraan.

Target akhir adalah animasi dengan hubungan yang
akurat antara gerakan visual, kontak fisik, respons
benda, perubahan lingkungan, dan efek suara.

Aturan terpentinguntuk clude ai adalah animasi dan SFX harus berasal dari kejadian yang sama. Ketika animasi direvisi, posisi benda berubah, kecepatan gerak berubah, atau durasi adegan diperpanjang, seluruh SFX yang berkaitan harus ikut menyesuaikan secara otomatis.
