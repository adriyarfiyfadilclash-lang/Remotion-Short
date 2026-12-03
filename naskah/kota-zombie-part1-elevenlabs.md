# KOTA ZOMBIE – Part 1: Naskah Voice (gaya ElevenLabs)

Durasi video 2:17. Naskah ini ditulis untuk **ElevenLabs Eleven v3**, model yang membaca *audio tag* di dalam kurung siku seperti `[whispers]` atau `[gasps]`.

## Cara pakai di ElevenLabs

1. Buka **Text to Speech**, lalu pilih model **Eleven v3**. Bahasa Indonesia didukung.
2. Pakai satu voice per tokoh (lihat tabel di bawah) dan buat setiap baris sebagai file terpisah.
3. Salin teks dari kolom **Naskah ElevenLabs** apa adanya, termasuk tag dalam `[ ]` dan tanda `...`, karena itulah yang membuat suaranya hidup.
4. Jangan ubah tag ke Bahasa Indonesia. Tag paling stabil dibaca dalam Bahasa Inggris, sedangkan dialognya tetap berbahasa Indonesia.
5. Kalau hasilnya terlalu panjang untuk adegannya (lihat kolom **Maks**), buat ulang (*regenerate*) atau buang satu ad-lib.

Tips supaya lebih hidup:
- Tanda `...` membuat jeda dan napas tertahan. Huruf KAPITAL membuat kata ditekan atau diteriakkan.
- Buat 2–3 versi tiap baris (*generations*), lalu pilih yang emosinya paling pas.
- Stability rendah (**Creative**) membuat suara lebih ekspresif, sedangkan **Natural** membuatnya lebih stabil.

## Casting voice (nama voice ElevenLabs, Voice Library bahasa Indonesia)

Nama dan label voice diambil dari daftar pihak ketiga ([json2video](https://json2video.com/ai-voices/elevenlabs/languages/indonesian/)), jadi dengarkan dulu preview-nya di Voice Library ElevenLabs.

| Tokoh | Voice utama | Cadangan | Label di Voice Library | Stability |
|---|---|---|---|---|
| **RAKA** | **Dakocan** | Senandika, Rafiq | Male, Young: "Expressive, Cheerful and Clear" | Creative |
| **NARATOR** | **Janu** | Fikri, Bagas | Male, Young: "Calm Narrator" | Natural |
| **MOCHI** | **Eyang** | Cageur, Mizan | Male, Old: "Deep, Calm and Mysterious" | Natural |
| **PAK RT** | **Bowo** | Abi, Bambang | Male, Old: "Intimidating and Hoarse" | Creative |
| **NARA** | **Cahaya** | Zulfa, Kira | Female, Young: "Youthful, Clear and Engaging" | Creative |

Kalau voice di atas tidak ketemu, buat lewat **Voice Design** dengan deskripsi ini:
- Raka: "Indonesian teenage boy, 14 years old, energetic and expressive, slightly high-pitched, natural Indonesian accent"
- Narator: "Indonesian young man in his twenties, calm, low and mysterious storytelling voice, natural Indonesian accent"
- Mochi: "Mysterious ancient magical creature, deep calm voice, slow and wise, slightly whispery, natural Indonesian accent"
- Pak RT: "Old Indonesian man turned into a zombie, very hoarse, raspy and croaking, slow and creepy"
- Nara: "Indonesian teenage girl, 14 years old, bright, loud and cheerful voice, natural Indonesian accent"

---|---|---|---|
| **RAKA** | Anak laki-laki 13–14 tahun, enerjik, gampang panik | Creative | Pilih voice remaja dari Voice Library, atau buat lewat *Voice Design*: "Indonesian teenage boy, 14 years old, energetic, expressive" |
| **NARATOR** | Raka dewasa yang mengenang kejadian ini, tenang dan misterius | Natural | Bisa memakai voice Raka dengan stability lebih tinggi, atau voice lain yang sedikit lebih berat |
| **MOCHI** | Kucing ajaib, suaranya dalam, pelan, bijak, agak berbisik | Natural | *Voice Design*: "mysterious ancient creature, deep calm voice, slow, slightly whispery" |
| **PAK RT** | Bapak-bapak yang sudah jadi zombie, serak dan mengerang | Creative | *Voice Design*: "old man zombie, raspy, croaking, slow, creepy" |
| **NARA** | Anak perempuan 14 tahun, berteriak dari jauh, ceria tapi ada yang janggal | Creative | *Voice Design*: "Indonesian teenage girl, bright loud voice, shouting from a distance" |

---

## Naskah per adegan

**Maks** = panjang maksimal hasil suara supaya pas dengan adegan. Baris bertanda ➕ adalah tambahan baru (sebelumnya tidak ada suaranya) supaya video lebih hidup.

### Babak 1: Pagi yang terlalu sepi

| Waktu | Adegan | Tokoh | Naskah ElevenLabs | Maks |
|---|---|---|---|---|
| 0:00 | hook ➕ | NARATOR | `[breathing heavily] Aku bangun... dan SEMUA ORANG... [whispers] jadi zombie.` | 3,8 dtk |
| 0:04 | tidur | NARATOR | `[softly] Pagi itu... Mochi membangunkanku lebih awal dari biasanya.` | 3,8 dtk |
| 0:08 | bangun | RAKA | `[yawns] Hoaahm... Ibu? Ayah? [confused] Kok rumah sepi banget...?` | 4,7 dtk |
| 0:13 | jendela | NARATOR | `[mysterious] Mochi terus menggaruk jendela... [pause] seperti mau kasih tahu sesuatu.` | 4,8 dtk |
| 0:18 | jalan-kosong | RAKA | `[shouting, echoing] Halooo...? [nervous] Ada orang...?` | 5,5 dtk |
| 0:24 | mobil | RAKA | `[whispers] Mobil Pak Budi... [gulps] pintunya masih kebuka.` | 4,7 dtk |

### Babak 2: Mereka datang

| Waktu | Adegan | Tokoh | Naskah ElevenLabs | Maks |
|---|---|---|---|---|
| 0:29 | pak-rt | RAKA | `[relieved] Pak RT! [gasps] Eh... kok... mukanya HIJAU?` | 4,7 dtk |
| 0:34 | pak-rt-dekat | PAK RT | `[growling slowly] Raaa... kaaa... [groans]` | 3,8 dtk |
| 0:38 | gerombolan ➕ | RAKA | `[terrified, stuttering] J-jangan... jangan mendekat!` | 2,5 dtk (SFX gerombolan zombie tetap jalan) |
| 0:43 | lari | RAKA | `[screaming] LARI, MOCHI!! [panting] Lari, lari, LARI!` | 5,5 dtk |
| 0:49 | buntu | RAKA | `[panting] [panicked] Di depan... JUGA ADA?!` | 4,7 dtk |
| 0:54 | mochi-tunjuk | MOCHI | `[urgent] MEONG!` (atau pakai SFX meong asli) | 1,5 dtk |

### Babak 3: Toko Bu Sari

| Waktu | Adegan | Tokoh | Naskah ElevenLabs | Maks |
|---|---|---|---|---|
| 0:58 | masuk-toko | NARATOR | `[tense] Kami sembunyi... di toko Bu Sari, di ujung jalan.` | 4,7 dtk |
| 1:03 | sembunyi | RAKA | `[whispers, catching breath] Kenapa... kenapa cuma kita berdua yang nggak berubah?` | 5,7 dtk |
| 1:09 | gedor ➕ | RAKA | `[whispers, terrified] Ssst... Mochi... jangan bergerak...` | 3 dtk (diletakkan di antara bunyi BRAK) |
| 1:14 | lampu-mati | NARATOR | `[slowly] Lalu... [pause] semua lampu... mati.` | 3,8 dtk |
| 1:18 | mochi-bicara | MOCHI | `[calm, deep] Tenang. [pause] Aku yang melindungimu... Raka.` | 5,7 dtk |
| 1:24 | reaksi | RAKA | `[gasps] [shouting] MOCHI BISA NGOMONG?!` | 2,8 dtk |
| 1:27 | mochi-jelaskan | MOCHI | `[whispers] Semalam... aku menggigit jarimu. [pause] Itu yang bikin kamu... kebal.` | 5,7 dtk |
| 1:33 | raka-jari | RAKA | `[shocked, quietly] Jadi... luka kecil ini...?` | 3,8 dtk |
| 1:37 | pintu-pecah ➕ | RAKA | `[screams] AAAAH!` (pas setelah bunyi PRANGG) | 2 dtk |
| 1:41 | kabur | MOCHI | `[commanding] Lewat tangga belakang! [shouting] IKUTI AKU!` | 4,7 dtk |

### Babak 4: Atap dan gadis misterius

| Waktu | Adegan | Tokoh | Naskah ElevenLabs | Maks |
|---|---|---|---|---|
| 1:46 | atap | NARATOR | `[out of breath] [quietly] Dari atap... aku baru sadar...` | 6,5 dtk |
| 1:53 | seluruh-kota | NARATOR | `[ominous] ...SELURUH KOTA... [whispers] sudah berubah.` | 5,7 dtk |
| 1:59 | nara | NARA | `[shouting from afar] HEEEI! [excited] Kalian... JUGA MANUSIA?!` | 4,7 dtk |
| 2:04 | raka-senang | RAKA | `[laughs with relief] Ada yang selamat!` | 2,8 dtk |
| 2:07 | mochi-curiga | MOCHI | `[whispers, serious] Jangan percaya dia, Raka... [pause] dia bukan manusia.` | 4,8 dtk |
| 2:12 | bersambung ➕ | NARATOR | `[mysterious] Nara itu manusia... [pause] atau bukan? [playful] Tulis tebakanmu di komentar!` | 4,8 dtk |

---

## Teks utuh per tokoh (untuk Studio / Projects)

Bagian ini memudahkan kalau mau membuat semua baris satu tokoh sekaligus, lalu memotongnya per adegan.

**RAKA**
```
[yawns] Hoaahm... Ibu? Ayah? [confused] Kok rumah sepi banget...?
[shouting, echoing] Halooo...? [nervous] Ada orang...?
[whispers] Mobil Pak Budi... [gulps] pintunya masih kebuka.
[relieved] Pak RT! [gasps] Eh... kok... mukanya HIJAU?
[terrified, stuttering] J-jangan... jangan mendekat!
[screaming] LARI, MOCHI!! [panting] Lari, lari, LARI!
[panting] [panicked] Di depan... JUGA ADA?!
[whispers, catching breath] Kenapa... kenapa cuma kita berdua yang nggak berubah?
[whispers, terrified] Ssst... Mochi... jangan bergerak...
[gasps] [shouting] MOCHI BISA NGOMONG?!
[shocked, quietly] Jadi... luka kecil ini...?
[screams] AAAAH!
[laughs with relief] Ada yang selamat!
```

**NARATOR**
```
[breathing heavily] Aku bangun... dan SEMUA ORANG... [whispers] jadi zombie.
[softly] Pagi itu... Mochi membangunkanku lebih awal dari biasanya.
[mysterious] Mochi terus menggaruk jendela... [pause] seperti mau kasih tahu sesuatu.
[tense] Kami sembunyi... di toko Bu Sari, di ujung jalan.
[slowly] Lalu... [pause] semua lampu... mati.
[out of breath] [quietly] Dari atap... aku baru sadar...
[ominous] ...SELURUH KOTA... [whispers] sudah berubah.
[mysterious] Nara itu manusia... [pause] atau bukan? [playful] Tulis tebakanmu di komentar!
```

**MOCHI**
```
[urgent] MEONG!
[calm, deep] Tenang. [pause] Aku yang melindungimu... Raka.
[whispers] Semalam... aku menggigit jarimu. [pause] Itu yang bikin kamu... kebal.
[commanding] Lewat tangga belakang! [shouting] IKUTI AKU!
[whispers, serious] Jangan percaya dia, Raka... [pause] dia bukan manusia.
```

**PAK RT**
```
[growling slowly] Raaa... kaaa... [groans]
```

**NARA**
```
[shouting from afar] HEEEI! [excited] Kalian... JUGA MANUSIA?!
```

---

## Narasi tambahan (pembawa cerita di sela dialog)

Supaya video tidak sunyi, **Janu** (narator, sudut pandang Raka yang sedang bercerita) bicara lagi **setelah** dialog karakter di 14 adegan. Suara karakter tetap ada; narasi masuk sesudahnya dan teks di layar ikut berganti.

Tips: jangan pakai tag `[pause]` di sini dan jangan terlalu lambat. Waktunya pendek, jadi patuhi kolom **Maks**. Generate dengan urutan seperti tabel ini (nomor 1–14) supaya tidak tertukar.

| No | Adegan | Waktu | Teks untuk ElevenLabs (Janu) | Maks |
|---|---|---|---|---|
| 1 | bangun | 0:12 | `[worried, softly] Biasanya jam segini, Ibu sudah masak.` | 2,6 dtk |
| 2 | jalan-kosong | 0:22 | `[uneasy] Jalanan sepi. Nggak ada motor... nggak ada siapa-siapa.` | 3,9 dtk |
| 3 | mobil | 0:29 | `[suspicious] Kuncinya masih nyantol... seperti ditinggal buru-buru.` | 3,2 dtk |
| 4 | pak-rt | 0:36 | `[ominous, low] Itu bukan Pak RT yang kukenal.` | 3,1 dtk |
| 5 | lari | 0:53 | `[out of breath] Kami lari... tanpa tahu mau ke mana.` | 3,0 dtk |
| 6 | buntu | 0:58 | `[desperate] Jalan keluar... tertutup semua.` | 2,9 dtk |
| 7 | mochi-tunjuk | 1:02 | `[hopeful] Tapi Mochi seperti tahu jalannya.` | 2,9 dtk |
| 8 | sembunyi | 1:13 | `[whispers] Pertanyaan itu bikin aku merinding.` | 2,7 dtk |
| 9 | mochi-bicara | 1:29 | `[amazed, whispering] Suara itu... datang dari kucingku sendiri.` | 3,1 dtk |
| 10 | raka-jari | 1:44 | `[realizing, softly] Gigitan itu... ternyata yang menyelamatkanku.` | 3,4 dtk |
| 11 | pintu-pecah | 1:49 | `[panicked] Mereka berhasil masuk!` | 2,6 dtk |
| 12 | kabur | 1:54 | `[urgent] Kami naik ke atap secepat mungkin.` | 2,9 dtk |
| 13 | seluruh-kota | 2:07 | `[sad, quietly] Dan kami... mungkin yang terakhir.` | 3,1 dtk |
| 14 | nara | 2:13 | `[surprised] Suara anak perempuan... dari atap sebelah!` | 3,0 dtk |

**Siap salin (Janu, urut 1–14):**
```
[worried, softly] Biasanya jam segini, Ibu sudah masak.
[uneasy] Jalanan sepi. Nggak ada motor... nggak ada siapa-siapa.
[suspicious] Kuncinya masih nyantol... seperti ditinggal buru-buru.
[ominous, low] Itu bukan Pak RT yang kukenal.
[out of breath] Kami lari... tanpa tahu mau ke mana.
[desperate] Jalan keluar... tertutup semua.
[hopeful] Tapi Mochi seperti tahu jalannya.
[whispers] Pertanyaan itu bikin aku merinding.
[amazed, whispering] Suara itu... datang dari kucingku sendiri.
[realizing, softly] Gigitan itu... ternyata yang menyelamatkanku.
[panicked] Mereka berhasil masuk!
[urgent] Kami naik ke atap secepat mungkin.
[sad, quietly] Dan kami... mungkin yang terakhir.
[surprised] Suara anak perempuan... dari atap sebelah!
```

Di JSON, tiap baris ini ada di field `narasi` adegannya: `{"teks": ..., "detik": <mulai>, "suara": "suara/episode1-elevenlabs/narasi-<adegan>.wav"}`.

## Memasang hasil ElevenLabs ke video

1. Simpan setiap baris dengan nama adegannya, misalnya `bangun.wav` atau `lari.wav`. Format MP3 juga bisa, tapi ubah dulu ke WAV 44,1 kHz mono.
2. Taruh semua file di `public/suara/episode1/`. File lama hasil VoxCPM2 akan tertimpa.
3. Untuk baris ➕ yang baru (hook, gerombolan, gedor, pintu-pecah, bersambung), tambahkan `"suara": "suara/episode1/<nama>.wav"` pada adegannya di `src/serial/episode1.json`.
4. Jalankan `python3 scripts/mix-audio-serial.py src/serial/episode1.json out/audio.wav`, lalu gabungkan dengan video, atau minta Claude yang mengerjakannya.
