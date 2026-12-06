# KOTA ZOMBIE – Part 6 v2: "Pasien Tiga Belas B"

**Status:** NASKAH v2 (revisi dari masukan pengguna atas v1). Sumber adegan: `scripts/episode6.py`.
v1 (sudah dikirim) tetap tersimpan: naskah `naskah/kota-zombie-part6.md`, kode di commit `08f0b43`.
Baris suara baru: `naskah/part6-v2-baris.json` → `public/suara/episode6/` (baris v1 yang dipakai ulang tidak dibuat ulang).

## Perubahan dari v1 (masukan pengguna)

| # | Masukan | Perubahan di v2 |
|---|---|---|
| 1 | Jangan tiba-tiba "ini tulisan Ibu" | Nara melihat buku jaga lebih dulu dan memanggil Raka. Raka berjalan ke meja, insert buku, baru Raka membaca. |
| 2 | Berjalan dulu baru terpisah; "ketemu di kamar 13" harus jelas | Narasi buku kini menyebut tujuan (kamar 13, lantai 2). Adegan baru **jalan**: rombongan berjalan bersama ke tangga di ujung koridor A, dengan narasi tujuan. Baru setelah itu pintu darurat menutup. Nara: "Raka, naik duluan! Kami cari jalan lain. Ketemu di kamar tiga belas!" |
| 3 | Setelah terpisah: siapa bersama siapa | Narasi: "Raka, Mochi, dan Dodi naik lewat tangga. Nara, Kelabu, dan Dodi kedua memutar lewat koridor B." Label lokasi di layar pada dua adegan jalur. |
| 4 | Kenapa tiba-tiba bertemu; adegan dramatis | Adegan **bertemu** baru: kedua kelompok masuk dari dua ujung lorong lantai 2, saling melihat, Raka & Nara berlari bertemu. Nara: "Raka! Syukurlah... kalian semua selamat!" Narasi: dua jalan berujung di lorong yang sama, lorong kamar 13. |
| 5 | Kenapa masuk kamar 13B | Adegan **pintu13**: stiker 13A/13B + ISOLASI, Kelabu membaca, Raka: "Ibu yang nulis nama Dodi di kamar ini. Aku harus lihat ke dalam." Raka melangkah ke ambang pintu. |
| 6 | Membaca tulisan di dinding | Nara membaca papan tulis dua baris: "Tiga belas A... boleh pulang. Tiga belas B... jangan dibuka." |
| 7 | Lampu mati, satu Dodi hilang, CTA penasaran | Cliffhanger tetap. CTA bersuara baru: "...Yang tersisa... boleh pulang, atau tidak boleh keluar? Tulis tebakanmu: tiga belas A, atau tiga belas B?" |

Perbaikan teknis ikut v2: subtitle panjang dipecah per halaman (maks ±2 baris), kata bertanda hubung tidak
terpotong di tanda hubung, label lokasi kecil di bawah lencana.

## Naskah

```
ADEGAN 0 — REKAP (sama dengan v1)
Raka: Dodi! Tunggu, jangan masuk!
Narator: Sebelumnya... dua Dodi berjalan masuk ke rumah sakit. Ke arah kamar tiga belas.

ADEGAN 1 — LOBI (sama dengan v1)
Dodi kedua: Aku pernah di sini. Aku... masih ingat bau lantainya.
Raka: Dod, tangan kamu dingin banget. Kamu nggak apa-apa?
Narator: Rumah sakit ini sunyi. Tapi Dodi berjalan seperti... orang yang pulang.

ADEGAN 2 — PINTU KACA (sama dengan v1)
Nara: Tutup pintunya! Cepat, ganjal pakai apa aja!
Narator: Pintu itu satu-satunya jalan keluar. Dan malam itu... kami menguncinya sendiri.

ADEGAN 3 — BUKU JAGA (v2)
(Nara sampai di meja jaga, menunduk ke buku, lalu menoleh ke Raka yang masih di pintu.)
Nara: Raka, sini! Ada nama Dodi di buku jaga ini. Dua kali!
(Raka berjalan ke meja. Insert buku: dua baris "DODI · masuk".)
Raka: Ini tulisan Ibu. Aku hafal cara Ibu nulis huruf ka.
Narator: Ibu menulis nama Dodi dua kali. Dua-duanya pasien kamar tiga belas, di lantai dua.

ADEGAN 4 — JALAN (baru)
(Label: KORIDOR A · menuju tangga. Rombongan berjalan bersama; Mochi di depan mengendus.)
Narator: Kami harus naik ke lantai dua. Satu-satunya jalan... tangga di ujung koridor ini.

ADEGAN 5 — TERPISAH
Mochi: Raka... baunya makin kuat. Dari lantai atas.
(Kaca lobi pecah, alarm, pintu darurat menutup sendiri di antara mereka.)
Nara (dari balik jendela pintu): Raka, naik duluan! Kami cari jalan lain. Ketemu di kamar tiga belas!
Narator: Kami terpisah. Raka, Mochi, dan Dodi naik lewat tangga. Nara, Kelabu, dan Dodi kedua memutar lewat koridor B.

ADEGAN 6 — JALUR RAKA (label: TANGGA A · Raka, Mochi, Dodi) — dialog sama dengan v1
ADEGAN 7 — JALUR NARA (label: KORIDOR B · Nara, Kelabu, Dodi kedua) — dialog sama dengan v1

ADEGAN 8 — BERTEMU (baru)
(Label: LANTAI 2 · lorong kamar 13. Dua kelompok masuk dari dua ujung lorong, berhenti, saling melihat.
Raka dan Nara berlari bertemu di tengah, di depan kamar 13.)
Nara: Raka! Syukurlah... kalian semua selamat!
Narator: Dua jalan yang berbeda... ternyata berujung di lorong yang sama. Lorong kamar tiga belas.

ADEGAN 9 — PINTU 13 (baru, lanjutan langsung tanpa narasi)
(Insert stiker 13A | 13B dan pita ISOLASI.)
Kelabu: Isolasi. Mereka dikunci di kamar ini.
Raka: Ibu yang nulis nama Dodi di kamar ini. Aku harus lihat ke dalam.
(Raka melangkah ke ambang pintu yang sudah terbuka.)

ADEGAN 10 — KAMAR 13 (Raka masuk lebih dulu)
Narator: Dua ranjang. Yang satu rapi. Yang satu lagi... talinya putus.

ADEGAN 11 — PAPAN TULIS
Nara: Tiga belas A... boleh pulang. Tiga belas B... jangan dibuka.
Narator: Tulisan Ibu. Dua pasien bernama Dodi... dan malam ini, dua-duanya ada di kamar ini.

ADEGAN 12 — CLIFFHANGER (sama dengan v1)
(Lampu padam. Lampu darurat merah. Hanya satu Dodi tersisa di pintu.)
Raka: Dodi... kamu yang mana? Jawab aku!

ADEGAN 13 — PENUTUP
Narator: Satu Dodi hilang dalam gelap. Yang tersisa... boleh pulang, atau tidak boleh keluar?
Tulis tebakanmu: tiga belas A, atau tiga belas B?
```

## Suara (F1)

Narator `walrman`, Raka `rian`, Mochi `yono`, Nara `mila`, Kelabu `keling`, Dodi `virman` — sama dengan v1.
Baris baru v2: buku-nara, narasi-buku2, narasi-jalan, terpisah-nara2, narasi-terpisah2, bertemu-nara,
narasi-bertemu2, pintu13-raka, papan-nara2, narasi-papan2, bersambung2. Laporan QC: `public/suara/episode6/laporan.json`.
