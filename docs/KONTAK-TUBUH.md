# Kontak tubuh dan benda: Character–Object Interaction & Anti-Clipping

Nah, ini merupakan salah satu masalah paling penting dalam perpaduan karakter 2D dan lingkungan 3D, yaitu ketepatan posisi tubuh, kontak fisik, perspektif, dan interaksi dengan benda.

Contohnya:

- Karakter duduk tetapi kakinya menghilang.
- Karakter mendorong gerobak tetapi tubuhnya berada di atas gerobak.
- Tangan memegang gelas tetapi gelas melayang.
- Karakter duduk di kursi tetapi pantatnya tidak menyentuh kursi.
- Karakter berjalan menembus meja.
- Karakter berada di belakang mobil tetapi seluruh tubuhnya terlihat.
- Karakter membuka pintu tetapi tangannya tidak menyentuh gagang.
- Karakter mengendarai motor tetapi kakinya menembus bodi motor.

Untuk mengatasi semuanya, tambahkan aturan berikut.

## 1. Character & Object Spatial Awareness

Setiap karakter harus memiliki kesadaran posisi terhadap lingkungan 3D.

Meskipun visual karakter berbentuk 2D, karakter harus memiliki representasi fisik 3D yang tidak terlihat.

Setiap karakter memiliki:

- Posisi dunia X, Y, Z.
- Tinggi badan.
- Lebar tubuh.
- Ketebalan tubuh.
- Panjang tangan.
- Panjang kaki.
- Jangkauan tangan.
- Batas jangkauan kaki.
- Titik pusat gravitasi.
- Arah tubuh.
- Arah pandangan.
- Area kontak tubuh.
- Area tabrakan.

Gunakan Invisible 3D Character Proxy sebagai representasi fisik karakter kartun 2D.

Dengan demikian, karakter tetap mempunyai volume dan posisi nyata di dalam dunia 3D.

## 2. Sistem anatomi tubuh lengkap (Full Body Rig)

Setiap karakter wajib memiliki struktur tubuh lengkap meskipun sebagian tubuh sedang tertutup benda.

Struktur tubuh minimal:

- Kepala.
- Leher.
- Dada.
- Bahu kanan dan kiri.
- Lengan atas kanan dan kiri.
- Siku kanan dan kiri.
- Lengan bawah kanan dan kiri.
- Pergelangan tangan.
- Telapak tangan.
- Pinggang.
- Panggul.
- Paha kanan dan kiri.
- Lutut kanan dan kiri.
- Betis kanan dan kiri.
- Pergelangan kaki.
- Telapak kaki.

Dilarang menghilangkan anggota tubuh hanya karena sulit mengatur posisi interaksi.

Ketika karakter duduk, seluruh bagian kaki tetap dihitung dan dianimasikan. Bagian yang tertutup kursi atau meja disembunyikan berdasarkan kedalaman objek secara alami.

## 3. Sistem titik kontak benda (Interaction Anchors)

Setiap benda yang digunakan karakter harus memiliki titik interaksi khusus.

Kursi

- Seat anchor — posisi panggul.
- Backrest anchor — posisi punggung.
- Left foot target — posisi kaki kiri.
- Right foot target — posisi kaki kanan.
- Armrest anchor — posisi tangan jika tersedia.

Gerobak

- Left handle — pegangan tangan kiri.
- Right handle — pegangan tangan kanan.
- Operator position — posisi karakter.
- Push direction — arah dorongan.
- Wheel contact — kontak roda dengan tanah.
- Cargo area — tempat barang.

Motor

- Seat anchor.
- Handlebar kiri dan kanan.
- Footstep kiri dan kanan.
- Posisi pengendara.
- Posisi penumpang.
- Posisi roda.
- Titik kontak kaki dengan tanah.

Meja

- Permukaan meja.
- Area bawah meja.
- Posisi duduk.
- Area meletakkan benda.
- Area kontak tangan.
- Batas tepi meja.

Pintu

- Posisi gagang.
- Posisi engsel.
- Area berdiri.
- Arah bukaan.
- Batas putaran.
- Area bebas ketika pintu dibuka.

Titik interaksi harus mengikuti posisi, rotasi, dan ukuran benda secara otomatis.

## 4. Sistem duduk yang benar (Sitting System)

Ketika karakter akan duduk, gunakan urutan gerakan berikut.

1. Berjalan mendekati kursi.
2. Menyesuaikan posisi terhadap kursi.
3. Memutar tubuh membelakangi sandaran.
4. Mengatur posisi kaki.
5. Menekuk lutut.
6. Menurunkan panggul.
7. Panggul menyentuh permukaan dudukan.
8. Berat badan berpindah ke kursi.
9. Posisi punggung menyesuaikan sandaran.
10. Tangan dan kaki menyesuaikan posisi akhir.

Saat karakter sudah duduk:

- Panggul berada di atas permukaan dudukan.
- Paha tetap terlihat sesuai perspektif.
- Lutut menekuk secara natural.
- Betis mengarah ke bawah.
- Telapak kaki menyentuh lantai apabila terjangkau.
- Kaki dapat menggantung apabila kursi terlalu tinggi.
- Punggung tidak menembus sandaran.
- Tangan dapat berada di paha atau sandaran tangan.
- Tubuh tidak melayang maupun tenggelam di kursi.

Ketika duduk di depan meja, bagian kaki hanya tertutup jika memang terhalang meja dari sudut kamera.

## 5. Sistem mendorong dan menarik benda

Ketika karakter mendorong gerobak, troli, meja, atau benda lain, posisi karakter harus mengikuti fungsi benda tersebut.

Posisi karakter

- Berada di belakang pegangan sesuai arah dorongan.
- Kedua kaki berada di permukaan tanah.
- Tubuh tidak berada di atas benda.
- Tangan menyentuh titik pegangan.
- Siku sedikit menekuk.
- Bahu mengikuti posisi tangan.
- Tubuh condong ke depan sesuai beban.
- Kepala menghadap arah perjalanan.

Ketika bergerak

- Karakter memberikan dorongan awal.
- Gerobak mulai bergerak.
- Roda berputar berdasarkan jarak tempuh.
- Karakter berjalan mengikuti kecepatan gerobak.
- Tangan tetap terhubung dengan pegangan.
- Langkah kaki tidak meluncur.
- Beban memengaruhi percepatan.
- Barang di dalam gerobak merespons perubahan gerakan.

Ketika berhenti

- Karakter mengurangi dorongan.
- Tubuh menyesuaikan momentum.
- Gerobak mengalami perlambatan.
- Tangan tetap memegang pegangan sampai dilepaskan.
- Barang di dalam gerobak sedikit bergeser jika relevan.

Posisi operator dan posisi muatan harus selalu dibedakan.

Karakter tidak boleh ditempatkan di area muatan hanya karena titik pusat model gerobak berada di sana.

## 6. Inverse Kinematics (IK)

Gunakan sistem IK untuk menyesuaikan posisi anggota tubuh dengan target interaksi.

Contohnya ketika karakter memegang gagang pintu:

- Sistem mendeteksi posisi gagang.
- Karakter mendekati pintu.
- Bahu menyesuaikan posisi.
- Siku menekuk.
- Pergelangan tangan mengarah ke gagang.
- Telapak tangan menyentuh gagang.
- Tangan mengikuti gagang ketika pintu bergerak.

Gunakan IK pada:

- Tangan kanan dan kiri.
- Kaki kanan dan kiri.
- Bahu.
- Siku.
- Lutut.
- Pinggang.
- Panggul.
- Kepala dan leher.

Jika target terlalu jauh, karakter harus mendekat atau mengubah postur.

Dilarang memanjangkan tangan secara berlebihan untuk mencapai benda.

## 7. Sistem pencegahan tembus (Collision Detection)

Setiap karakter dan benda memiliki collider sesuai bentuk dan fungsinya.

Gunakan kombinasi:

- Capsule collider.
- Box collider.
- Sphere collider.
- Convex collider.
- Mesh collider untuk lingkungan statis yang membutuhkan detail.

Terapkan pemeriksaan tabrakan antara:

- Karakter dengan lantai.
- Karakter dengan dinding.
- Karakter dengan meja.
- Karakter dengan kursi.
- Karakter dengan kendaraan.
- Karakter dengan karakter lain.
- Tangan dengan objek.
- Kaki dengan objek.
- Benda dengan benda lain.
- Anggota tubuh dengan bagian tubuh lain apabila diperlukan.

Ketika terjadi potensi tabrakan, sistem harus menyesuaikan posisi, jalur gerakan, atau pose sebelum penetrasi terjadi.

## 8. Sistem kedalaman dan bagian tubuh yang tertutup (Occlusion)

Ini sangat penting karena kamu menggunakan karakter 2D di lingkungan 3D.

Jangan menggunakan satu layer karakter utuh yang selalu berada di depan atau belakang seluruh objek.

Setiap bagian tubuh harus dapat memiliki posisi kedalaman sendiri.

Contohnya:

Karakter duduk di depan meja

- Kepala berada di atas meja.
- Dada terlihat di belakang meja.
- Tangan dapat berada di atas permukaan meja.
- Panggul berada di kursi.
- Paha berada di bawah meja.
- Kaki terlihat apabila sudut kamera memungkinkan.

Karakter mendorong gerobak

- Tubuh berada di belakang gerobak.
- Lengan memanjang menuju pegangan.
- Telapak tangan berada pada pegangan.
- Sebagian tubuh dapat tertutup gerobak sesuai sudut kamera.
- Kaki tetap berada di tanah.

Karakter berada di dalam mobil

- Tubuh berada di dalam kabin.
- Kepala terlihat melalui jendela.
- Tangan berada pada kemudi.
- Kaki berada di area pedal.
- Bodi mobil menutupi bagian tubuh yang seharusnya tidak terlihat.

Gunakan:

- Depth testing.
- Depth mask.
- Occlusion mask.
- Body part depth sorting.
- Per-limb depth positioning.
- Stencil masking jika diperlukan.

Hindari trik menghapus kaki, tangan, atau tubuh hanya untuk menyembunyikan kesalahan posisi.

## 9. Sistem genggaman tangan (Object Gripping)

Setiap benda yang dapat dipegang memiliki titik genggaman yang sesuai.

Genggaman satu tangan

- HP.
- Gelas.
- Botol.
- Sendok.
- Kunci.
- Payung.
- Pulpen.

Genggaman dua tangan

- Kardus besar.
- Galon.
- Karung.
- Stang kendaraan.
- Gerobak.
- Barang berat.

Aturan genggaman

- Telapak tangan mengikuti bentuk pegangan.
- Orientasi tangan sesuai orientasi benda.
- Benda mengikuti gerakan tangan ketika diangkat.
- Berat benda memengaruhi pose tubuh.
- Kedua tangan mempertahankan jarak sesuai ukuran benda.
- Benda tidak berputar secara acak.
- Benda tidak melayang di depan tangan.
- Ketika dilepaskan, benda mengikuti gravitasi atau permukaan penyangga.

Karakter kartun dengan tangan bulat tetap bisa menggunakan variasi bentuk genggaman sederhana tanpa mengubah identitas visual.

## 10. Sistem kontak kaki dengan permukaan (Foot Planting)

Kaki karakter harus mendeteksi permukaan yang sedang diinjak.

- Tanah datar.
- Jalan menanjak.
- Jalan menurun.
- Tangga.
- Trotoar.
- Batu.
- Lantai.
- Permukaan tidak rata.
- Kendaraan bergerak.
- Pijakan tertentu.

Gunakan raycasting atau shape casting dari posisi kaki menuju permukaan.

Ketika menaiki tangga:

- Kaki pertama terangkat.
- Kaki melewati tepi anak tangga.
- Telapak kaki menyentuh permukaan berikutnya.
- Berat badan berpindah.
- Panggul ikut terangkat.
- Kaki kedua mengikuti.

Posisi telapak kaki harus terkunci terhadap permukaan selama fase menapak agar tidak terjadi foot sliding.

## 11. Sistem keseimbangan dan berat tubuh

Tubuh harus memberikan respons terhadap beban dan aktivitas.

Mengangkat barang berat

- Lutut menekuk.
- Panggul turun.
- Kedua tangan menggenggam barang.
- Tubuh menyesuaikan titik keseimbangan.
- Kaki memberikan dorongan.
- Bahu dan wajah menunjukkan usaha.
- Kecepatan berjalan menurun sesuai beban.

Membawa barang dengan satu tangan

- Bahu menyesuaikan beban.
- Tubuh sedikit mengimbangi berat.
- Tangan lainnya membantu menjaga keseimbangan.
- Langkah kaki menyesuaikan.

Menarik benda berat

- Tubuh condong ke belakang secukupnya.
- Kaki mencari pijakan.
- Tangan mempertahankan genggaman.
- Posisi tubuh berubah sesuai hambatan benda.

Hindari karakter mengangkat benda berat dengan gerakan yang sama seperti mengangkat selembar kertas.

## 12. Sistem skala dan proporsi dunia

Setiap benda harus memiliki ukuran yang masuk akal terhadap karakter.

Gunakan standar satuan dunia yang konsisten, misalnya 1 unit 3D = 1 meter.

Perhatikan:

- Tinggi kursi terhadap lutut.
- Tinggi meja terhadap pinggang.
- Tinggi gagang pintu terhadap tangan.
- Tinggi pegangan gerobak terhadap tubuh.
- Ukuran kendaraan terhadap pengendara.
- Ukuran gelas terhadap telapak tangan.
- Ukuran tempat tidur terhadap panjang tubuh.
- Tinggi anak tangga terhadap kaki.

Karena karakter memiliki proporsi kartun, titik interaksi harus disesuaikan dengan anatomi karakter tersebut.

Jangan memperbesar atau memperkecil karakter secara sembarangan hanya agar cocok dengan objek.

## 13. Sistem pose berdasarkan aktivitas (Action Pose Library)

Sediakan pustaka pose dan rangkaian gerakan yang dapat digunakan kembali.

- Berdiri.
- Berjalan.
- Berlari.
- Duduk.
- Berdiri dari kursi.
- Jongkok.
- Berlutut.
- Membungkuk.
- Berbaring.
- Bersandar.
- Memanjat.
- Menaiki tangga.
- Mendorong.
- Menarik.
- Mengangkat.
- Menggendong.
- Membawa barang.
- Mengendarai motor.
- Mengendarai mobil.
- Mengayuh sepeda.
- Membuka pintu.
- Menutup pintu.
- Mengambil benda.
- Meletakkan benda.
- Makan.
- Minum.
- Menggunakan HP.
- Menulis.
- Menyapu.
- Memasak.

Setiap aktivitas memiliki lima tahapan utama.

1. Approach — mendekati objek.
2. Alignment — menyesuaikan posisi.
3. Contact — melakukan kontak fisik.
4. Execution — menjalankan aktivitas.
5. Release — mengakhiri interaksi.

Jangan langsung berpindah dari pose berdiri menjadi pose duduk tanpa proses gerakan yang sesuai.

## 14. Sistem aturan fungsi benda (Object Affordance)

Setiap benda harus memiliki informasi mengenai cara penggunaannya.

Misalnya sebuah gerobak mempunyai informasi:

{
  "objectType": "push_cart",
  "allowedActions": [
    "push",
    "pull",
    "load",
    "unload",
    "park"
  ],
  "operatorPosition": "behind_handles",
  "requiredHandContacts": 2,
  "feetSupport": "ground",
  "movementType": "wheel_based",
  "anchors": [
    "left_handle",
    "right_handle",
    "operator_stand",
    "cargo_area",
    "wheel_contacts"
  ],
  "forbiddenStates": [
    "operator_inside_cargo_while_pushing",
    "floating_operator",
    "detached_hands_while_pushing",
    "feet_above_ground_while_standing",
    "body_intersection_with_cart"
  ]
}

Dengan sistem ini, Codex mempunyai acuan mengenai bagaimana sebuah benda digunakan secara benar.

## 15. Sistem validasi otomatis (Interaction Validation)

Sebelum render final, setiap interaksi harus diperiksa secara otomatis berdasarkan data posisi dan kontak.

Validasi anatomi

- [ ] Seluruh anggota tubuh tersedia.
- [ ] Tidak ada anggota tubuh terlepas.
- [ ] Tidak ada panjang anggota tubuh berubah secara tidak wajar.
- [ ] Tidak ada sendi terbalik.
- [ ] Tidak ada anggota tubuh hilang tanpa penghalang visual.

Validasi posisi

- [ ] Karakter berada pada posisi penggunaan benda yang benar.
- [ ] Karakter tidak melayang.
- [ ] Karakter tidak tenggelam di lantai.
- [ ] Karakter tidak menembus benda.
- [ ] Skala karakter dan objek konsisten.

Validasi duduk

- [ ] Panggul menyentuh dudukan.
- [ ] Paha dan betis tetap tersedia.
- [ ] Lutut menekuk secara benar.
- [ ] Kaki menapak atau menggantung secara natural.
- [ ] Punggung tidak menembus kursi.

Validasi interaksi

- [ ] Tangan menyentuh titik pegangan.
- [ ] Benda mengikuti genggaman.
- [ ] Karakter berada di sisi benda yang benar.
- [ ] Pergerakan benda mengikuti tindakan karakter.
- [ ] Posisi kaki sesuai aktivitas.
- [ ] Kontak fisik dan SFX sinkron.

Validasi kamera

- [ ] Urutan kedalaman tubuh sesuai perspektif.
- [ ] Tidak ada bagian tubuh muncul menembus objek.
- [ ] Tidak ada kesalahan layer.
- [ ] Pose terlihat benar dari sudut kamera yang digunakan.
- [ ] Perpindahan kamera tidak merusak posisi interaksi.

Jika ditemukan kesalahan, sistem harus melaporkan frame, karakter, objek, jenis kesalahan, dan melakukan koreksi jika memungkinkan sebelum render final.

## 16. Prompt aturan utama untuk Claude ai

CHARACTER–OBJECT INTERACTION, ANATOMY,
SPATIAL ACCURACY & ANTI-CLIPPING SYSTEM

Pertahankan karakter kartun 2D dengan identitas visual
asli dan lingkungan 3D semi-realistis.

Setiap karakter 2D wajib memiliki representasi fisik
3D tak terlihat yang digunakan untuk menghitung posisi,
volume tubuh, kontak, persendian, interaksi, perspektif,
keseimbangan dan tabrakan.

Implementasikan:

1. Invisible 3D Character Proxy.
2. Complete Full Body Skeleton.
3. Independent Body Part Rigging.
4. Full Body Inverse Kinematics.
5. Forward Kinematics.
6. Joint Rotation Limits.
7. Character Collision Detection.
8. Object Collision Detection.
9. Self Collision Prevention.
10. Foot Planting.
11. Ground Detection.
12. Hand Contact Detection.
13. Object Grip Anchors.
14. Seating Anchors.
15. Operator Position Anchors.
16. Action-Based Pose Library.
17. Weight Distribution.
18. Center of Mass Calculation.
19. Object Affordance System.
20. Dynamic Occlusion.
21. Per-Limb Depth Sorting.
22. Perspective Correction.
23. Motion Constraints.
24. Interaction State Machine.
25. Automatic Interaction Validation.

Setiap karakter harus memiliki anatomi lengkap
meskipun sebagian tubuh tertutup oleh benda.

Dilarang menghilangkan kaki, tangan, lengan, paha,
betis, atau bagian tubuh lain untuk menyelesaikan
masalah penempatan karakter.

Gunakan depth testing dan occlusion masking untuk
menyembunyikan bagian tubuh yang benar-benar
terhalang oleh objek dari perspektif kamera.

Karakter tidak boleh dirender sebagai satu sprite
datar yang selalu menghadap kamera untuk seluruh
jenis interaksi kompleks.

Gunakan struktur karakter 2D berlapis dengan
posisi kedalaman per anggota tubuh yang mengikuti
skeletal proxy 3D.

Setiap objek interaktif wajib memiliki:

- Unique object ID.
- World position.
- Rotation.
- Scale.
- Collision geometry.
- Interaction anchors.
- Allowed actions.
- Forbidden states.
- Contact points.
- Support surfaces.
- Operator position jika diperlukan.
- Physical properties.
- Interaction constraints.

Sebelum melakukan interaksi:

1. Tentukan fungsi benda.
2. Tentukan sisi penggunaan yang benar.
3. Tentukan posisi karakter yang diperlukan.
4. Periksa ruang gerak karakter.
5. Periksa jangkauan tangan dan kaki.
6. Periksa kemungkinan tabrakan.
7. Sesuaikan posisi dan arah tubuh.
8. Jalankan animasi pendekatan.
9. Lakukan kontak fisik.
10. Jalankan aktivitas utama.
11. Pertahankan kontak selama aktivitas.
12. Lepaskan kontak secara natural.
13. Validasi kondisi akhir.

ATURAN DUDUK

Panggul harus berada pada permukaan dudukan.
Paha harus tetap tersedia.
Lutut harus menekuk.
Betis harus tetap terhubung.
Telapak kaki harus menapak jika memungkinkan.
Kaki boleh menggantung jika dudukan terlalu tinggi.
Tubuh tidak boleh menembus sandaran.
Tidak boleh ada anggota tubuh menghilang
tanpa alasan perspektif yang benar.

ATURAN MENDORONG DAN MENARIK

Karakter harus berada pada operator anchor.
Tangan mengikuti handle anchor.
Kaki berada pada permukaan pijakan yang benar.
Posisi tubuh menyesuaikan arah gaya dan beban.
Karakter tidak boleh berada di atas benda,
di dalam area muatan, atau menembus benda
ketika melakukan aktivitas mendorong.

ATURAN MEMEGANG BENDA

Gunakan grip anchor dan attachment constraints.
Posisi tangan harus sesuai titik genggaman.
Benda mengikuti tangan selama dipegang.
Benda mengikuti gravitasi atau support surface
setelah dilepaskan.

ATURAN BERJALAN

Gunakan foot planting dan ground raycasting.
Pastikan kaki tidak meluncur selama fase menapak.
Sesuaikan tinggi panggul terhadap permukaan.
Hindari kaki menembus tangga, trotoar, dan lantai.

ATURAN KETIKA TARGET TIDAK TERJANGKAU

Karakter harus mendekat, mengubah orientasi,
membungkuk, atau menyesuaikan postur.

Dilarang melakukan perpanjangan anggota tubuh,
teleportasi, perubahan skala, atau penghapusan
anggota tubuh secara sembarangan.

ATURAN VALIDASI

Lakukan pemeriksaan setiap frame interaksi untuk
mendeteksi penetrasi, missing limbs, floating body,
foot sliding, detached hands, incorrect operator
position, wrong depth order, invalid joint angles,
dan incorrect object placement.

Gunakan toleransi kontak yang sesuai skala karakter.

Sediakan debug visualization yang dapat menampilkan:

- Skeleton.
- Collider.
- Contact points.
- Interaction anchors.
- Foot targets.
- Hand targets.
- Center of mass.
- Collision warnings.
- Joint limits.
- Depth layers.

Debug visualization tidak boleh muncul dalam
hasil render final.

Lakukan preview dari beberapa sudut kamera untuk
memverifikasi posisi interaksi sebelum render final.

Jika ditemukan kesalahan posisi, perbaiki pada
sumber pose, rigging, anchor, collider, dan transform.

Dilarang menyembunyikan kesalahan menggunakan
crop kamera, zoom berlebihan, subtitle, objek
tambahan, atau penghapusan anggota tubuh.

Seluruh perhitungan harus deterministic dan
kompatibel dengan rendering berbasis frame Remotion.

Target akhir adalah karakter 2D yang memiliki
keberadaan fisik konsisten di dalam dunia 3D,
anatomi lengkap, interaksi akurat, dan gerakan
yang sesuai dengan fungsi benda.
