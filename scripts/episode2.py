"""Membangun src/serial/episode2.json (KOTA ZOMBIE Part 2: "Penjaga Ketujuh").

Durasi tiap adegan otomatis menyesuaikan panjang suara di public/suara/episode2/ (kalau sudah ada).
Pemakaian: python3 scripts/episode2.py
"""
import json
import math
import os
import wave

SUARA = "public/suara/episode2"
Y = 8  # tinggi lantai atap


def durasi_suara(id_):
    p = f"{SUARA}/{id_}.wav"
    if not os.path.exists(p):
        return 0
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


def dekat(x, z, hadap, jarak=3.4, tinggi=11.6, lihat_y=11.2, geser=0.35):
    """Kamera close-up di depan tokoh yang menghadap `hadap` derajat (pelan mendekat)."""
    h = math.radians(hadap)
    dx, dz = math.sin(h), math.cos(h)
    dari = [round(x + dx * jarak, 2), tinggi, round(z + dz * jarak, 2)]
    ke = [round(x + dx * (jarak - geser), 2), tinggi - 0.1, round(z + dz * (jarak - geser), 2)]
    return {"dari": dari, "ke": ke, "lihat": [x, lihat_y, z]}


def aktor(tokoh, x, z, aksi="diam", ekspresi="datar", hadap=0, y=Y, **kw):
    a = {"tokoh": tokoh, "dari": [x, z], "aksi": aksi, "ekspresi": ekspresi, "hadap": hadap, "y": y}
    a.update(kw)
    return a


# Posisi di atap Nara (platform x=10, z=-2)
RAKA = (8.0, 0.6)
MOCHI = (8.6, 1.6)
NARA = (10.8, -0.6)
KELABU = (11.8, -4.2)  # di atas kotak atap, y = 9.2
DODI = (8.4, -2.6)

ZOMBIE_JALAN = [
    aktor("zombie1", -1.5, -4, "zombie", "zombie", y=0, ke=[-1.2, -1]),
    aktor("zombie2", 1.5, -7, "zombie", "zombie", y=0, ke=[1.2, -4]),
    aktor("pakrt", 0, -10, "zombie", "zombie", y=0, ke=[0, -7]),
]

A = []


def adegan(id_, detik, kamera, aktor_, teks=None, pembicara=None, sfx=None, musik="misteri", minimal=True, **kw):
    a = {"id": id_, "detik": detik, "latar": kw.pop("latar", "atap"), "waktu": kw.pop("waktu", "malam"), "musik": musik,
         "kamera": kamera, "aktor": aktor_, "sfx": sfx or []}
    if teks:
        a["teks"] = teks
        a["pembicara"] = pembicara or ""
    a.update(kw)
    d = durasi_suara(id_)
    if d:
        a["suara"] = f"suara/episode2/{id_}.wav"
        if minimal:
            a["detik"] = max(detik, round(d + a.get("suaraDetik", 0.1) + 0.6, 1))
    A.append(a)
    return a


# ---------- Babak 1: Pembukaan ----------
adegan("pembuka", 4, {"dari": [-16, 13, 11.5], "ke": [-13.5, 11.5, 7.5], "lihat": [-9.5, 9, 2.5]},
       [aktor("raka", -10.5, 2.5, "napas", "takut", 90), aktor("mochi", -9, 3.4, "diam", "datar", 90)] + ZOMBIE_JALAN,
       judul="KOTA ZOMBIE\n*PART 2*", sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 0.3, "jenis": "riser"}], musik="tegang")
adegan("rekap", 8, {"dari": [0, 19, 18], "ke": [0, 16, 9], "lihat": [0, 0, -16]},
       ZOMBIE_JALAN + [aktor("zombie3", -1, -14, "zombie", "zombie", y=0, ke=[-1, -10]),
                       aktor("zombie4", 1.6, -18, "zombie", "zombie", y=0, ke=[1.4, -14]),
                       aktor("nara", 9.5, -1.2, "lambai", "senang", -110)],
       teks="Sebelumnya... seluruh kota jadi *zombie.* Mochi bisa *bicara.* Lalu muncul... *Nara.*",
       pembicara="WALRMAN", sfx=[{"detik": 0, "jenis": "whoosh"}, {"detik": 1, "jenis": "gerombolan"}])

# ---------- Babak 2: Lompatan ----------
adegan("nara-panggil", 4, {"dari": [2.6, 11.6, -3.6], "ke": [3.8, 11.4, -3], "lihat": [9.5, 10.6, -1.2]},
       [aktor("nara", 9.5, -1.2, "lambai", "senang", -110, bicara=True)],
       teks="Hei! Lompat ke sini, *cepat!*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])
adegan("raka-ragu", 4, dekat(-7.6, 1.2, 100, jarak=3.8) | {"guncang": 0.15},
       [aktor("raka", -7.6, 1.2, "panik", "kaget", 100, bicara=True), aktor("mochi", -8.6, 2.4, "diam", "datar", 100)] + ZOMBIE_JALAN,
       teks="Hah?! Lompat... *dari sini?!*", pembicara="RAKA", sfx=[{"detik": 0.3, "jenis": "erang"}], musik="tegang")
adegan("lompat", 5, {"dari": [0, 14, 19], "ke": [0, 13.5, 17], "lihat": [0, 10, 0]},
       [aktor("raka", -7.5, 1.2, "lompatJauh", "kaget", ke=[7.6, 0.6]),
        aktor("mochi", -8.4, 2.2, "lompatJauh", "datar", ke=[8.6, 1.6], tunda=0.4)] + ZOMBIE_JALAN,
       teks="Aku nggak pernah lompat setinggi ini... *seumur hidupku.*", sfx=[{"detik": 0.2, "jenis": "whoosh"}, {"detik": 3.6, "jenis": "hit"}],
       musik="kejar")
adegan("mendarat", 4, dekat(*MOCHI, 100, jarak=3.4, tinggi=9.9, lihat_y=8.4),
       [aktor("mochi", *MOCHI, "diam", "datar", 100, bicara=True), aktor("raka", *RAKA, "napas", "takut", 60)],
       teks="Hati-hati, Raka. *Jangan terlalu percaya.*", pembicara="MOCHI", sfx=[{"detik": 0, "jenis": "pop"}])
adegan("nara-santai", 4, dekat(*NARA, -120),
       [aktor("nara", *NARA, "diam", "senang", -120, bicara=True)],
       teks="Tenang... aku *nggak gigit,* kok.", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])
adegan("raka-tanya", 4, dekat(*RAKA, 60),
       [aktor("raka", *RAKA, "diam", "takut", 60, bicara=True)],
       teks="Kamu... kenapa *nggak berubah* jadi zombie?", pembicara="RAKA")

# ---------- Babak 3: Penjaga ----------
adegan("penjaga", 5, {"dari": [4.2, 12, 3.6], "ke": [4.8, 11.8, 2.8], "lihat": [12, 11, -4]},
       [aktor("nara", *NARA, "diam", "sakti", -120, bicara=True), aktor("kelabu", 15, -9, "terbang", "sakti", -40, y=12, ke=[KELABU[0], KELABU[1]])],
       teks="Karena aku juga punya... *penjaga.*", pembicara="NARA", sfx=[{"detik": 0.5, "jenis": "riser"}, {"detik": 2.5, "jenis": "whoosh"}])
adegan("kelabu-muncul", 5, dekat(*KELABU, -140, jarak=2.6, tinggi=10.9, lihat_y=10.6),
       [aktor("kelabu", *KELABU, "diam", "sakti", -140, y=9.2, bicara=True)],
       teks="Kucingmu benar, Nak. Kami *bukan hewan biasa.*", pembicara="KELABU", sfx=[{"detik": 0, "jenis": "zap"}])
adegan("saling-kenal", 5, {"dari": [9.4, 10.8, 4.6], "ke": [9.6, 10.6, 3.8], "lihat": [10.6, 9.4, -1.8]},
       [aktor("mochi", 9.2, 0.6, "diam", "sakti", 140, bicara=True), aktor("kelabu", *KELABU, "diam", "sakti", -40, y=9.2)],
       teks="Kelabu... *sudah lama,* ya.", pembicara="MOCHI", sfx=[{"detik": 0, "jenis": "tick"}])
adegan("raka-kaget", 3, dekat(*RAKA, 60, jarak=2.6, geser=0.8) | {"guncang": 0.3},
       [aktor("raka", *RAKA, "panik", "kaget", 60, bicara=True)],
       teks="KALIAN *SALING KENAL?!*", pembicara="RAKA", sfx=[{"detik": 0, "jenis": "hit"}])
adegan("tujuh-penjaga", 6, dekat(*KELABU, -140, jarak=3.2, tinggi=11.2, lihat_y=10.6),
       [aktor("kelabu", *KELABU, "diam", "sakti", -140, y=9.2, bicara=True)],
       teks="Dulu ada *tujuh penjaga* di kota ini. Sekarang... tinggal *kami berdua.*", pembicara="KELABU",
       sfx=[{"detik": 0, "jenis": "riser"}])
adegan("narasi-tujuh", 4, {"dari": [0, 22, 20], "ke": [0, 20, 14], "lihat": [0, 0, -20]}, ZOMBIE_JALAN,
       teks="Tujuh penjaga... lalu ke mana *lima lainnya?*", sfx=[{"detik": 0, "jenis": "whoosh"}])
adegan("bekas-gigitan", 5, dekat(*NARA, -120, jarak=2.8),
       [aktor("nara", *NARA, "lihatTangan", "datar", -120, bicara=True)],
       teks="Lihat. Aku juga digigit... *sama kayak kamu.*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])

# ---------- Babak 4: Dodi ----------
adegan("suara-tandon", 4, {"dari": [2.4, 12.8, 2.6], "ke": [3, 12.6, 1.8], "lihat": [8.2, 12, -4.4], "guncang": 0.4},
       [aktor("dodi", 8.2, -4.4, "panik", "kaget", 120, y=9.6, bicara=True)],
       teks="WOI! Ada orang?! *Tolongin aku dong!*", pembicara="DODI", tandon=True, tandonBuka=True,
       sfx=[{"detik": 0, "jenis": "gedor"}, {"detik": 0.4, "jenis": "pop"}], musik="tegang")
adegan("dodi-muncul", 5, {"dari": [5, 12, 3], "ke": [5.4, 11.8, 2.2], "lihat": [8.4, 9.5, -2.6]},
       [aktor("dodi", 8.2, -4.4, "jalan", "senang", ke=[DODI[0], DODI[1]]),
        aktor("raka", *RAKA, "diam", "kaget", 160), aktor("nara", *NARA, "diam", "kaget", -150)],
       teks="Ternyata... kami *bukan satu-satunya* yang selamat.", tandon=True, tandonBuka=True, sfx=[{"detik": 0, "jenis": "gelembung"}],
       musik="santai")
adegan("dodi-lapar", 5, dekat(*DODI, 20),
       [aktor("dodi", *DODI, "colek", "senang", 20, bicara=True)],
       teks="Aku ngumpet di tandon dari kemarin. *Lapar banget,* sumpah!", pembicara="DODI", tandon=True, tandonBuka=True,
       sfx=[{"detik": 0, "jenis": "pop"}], musik="santai")
adegan("mochi-curiga", 5, dekat(*MOCHI, -10, jarak=2.8, tinggi=9.7, lihat_y=8.4) | {"guncang": 0.1},
       [aktor("mochi", *MOCHI, "diam", "sakti", -10, bicara=True)],
       teks="Dia nggak punya penjaga... tapi kenapa dia *nggak berubah?*", pembicara="MOCHI", tandon=True,
       sfx=[{"detik": 0, "jenis": "riser"}, {"detik": 2.4, "jenis": "zap"}], musik="tegang")

# ---------- Babak 5: Kabur ke rumah sakit ----------
adegan("zombie-berkumpul", 5, {"dari": [8.5, 13.5, 4], "ke": [8.2, 13, 3], "lihat": [3, 1, -2], "guncang": 0.2},
       [aktor("kelabu", *KELABU, "diam", "sakti", -140, y=9.2, bicara=True),
        aktor("zombie1", 3, -1, "zombie", "zombie", y=0, ke=[5.5, -1.5]), aktor("zombie2", 2, -4, "zombie", "zombie", y=0, ke=[5.6, -3.5]),
        aktor("pakrt", 1, -7, "zombie", "zombie", y=0, ke=[5.4, -5.5]), aktor("zombie3", 0, 2, "zombie", "zombie", y=0, ke=[5.5, 1])],
       teks="Mereka mencium bau kita. Kita harus pergi *sebelum tengah malam.*", pembicara="KELABU", tandon=True,
       sfx=[{"detik": 0, "jenis": "gerombolan"}, {"detik": 1.5, "jenis": "erang2"}], musik="tegang")
adegan("rumah-sakit", 5, {"dari": [12.5, 11.8, 3.5], "ke": [12.2, 12.3, 2.5], "lihat": [-2, 14, -60]},
       [aktor("nara", *NARA, "tunjuk", "datar", -160, bicara=True)],
       teks="Ada tempat aman. *Rumah sakit kota,* di seberang jembatan.", pembicara="NARA", tandon=True)
adegan("ibu", 4, dekat(*RAKA, 60, jarak=2.8),
       [aktor("raka", *RAKA, "diam", "takut", 60, bicara=True)],
       teks="Rumah sakit... *Ibu kerja di sana!*", pembicara="RAKA", sfx=[{"detik": 0, "jenis": "ding"}])
adegan("menyeberang", 6, {"dari": [21, 16, 0], "ke": [21, 15.6, -2], "lihat": [10, 8.5, -10]},
       [aktor("nara", 10, -6, "jalan", "takut", ke=[10, -13]), aktor("raka", 10, -3.5, "jalan", "takut", ke=[10, -9.5], tunda=1),
        aktor("mochi", 10.2, -2, "jalan", "datar", ke=[10.2, -6], tunda=1.5)],
       teks="Kami menyeberang satu per satu... *jangan lihat ke bawah.*", papan=True, sfx=[{"detik": 0, "jenis": "tick"}], musik="tegang")
adegan("dodi-tergelincir", 5, {"dari": [17, 12.5, -4], "ke": [16.6, 12.2, -4.4], "lihat": [10, 8.2, -9], "guncang": 0.35},
       [aktor("dodi", 10.4, -8.2, "tergelincir", "takut", -90), aktor("raka", 10, -10.2, "panik", "kaget", 0, bicara=True)],
       teks="DODI! *Pegang tanganku!*", pembicara="RAKA", papan=True, sfx=[{"detik": 0, "jenis": "pecah"}, {"detik": 0.2, "jenis": "whoosh"}],
       musik="kejar")
dingin = adegan("tangan-dingin", 6, dekat(10, -8.6, 70, jarak=3.2),
                [aktor("dodi", 10, -8.6, "diam", "senang", 70, bicara=True)],
                teks="Makasih, bro! *Utang nyawa* nih.", pembicara="DODI", papan=True, sfx=[{"detik": 0, "jenis": "pop"}], musik="misteri")
d_dodi, d_nar = durasi_suara("tangan-dingin"), durasi_suara("tangan-dingin-narasi")
if d_dodi:
    mulai = round(d_dodi + 0.3, 1)
    dingin["narasi"] = {"teks": "Tapi waktu aku pegang tangannya... tangannya *dingin sekali.*", "detik": mulai}
    if d_nar:
        dingin["narasi"]["suara"] = "suara/episode2/tangan-dingin-narasi.wav"
        dingin["detik"] = max(dingin["detik"], round(mulai + d_nar + 0.5, 1))
adegan("mata-merah", 5, {"dari": [4, 9, -10], "ke": [2.5, 7, -11.5], "lihat": [-3, 1.6, -15], "guncang": 0.15},
       [aktor("kelabu", 10.2, -10.5, "diam", "sakti", -120, y=Y, bicara=True)],
       teks="Diam. *Ada yang mengikuti kita.*", pembicara="KELABU", papan=True, mataMerah=[-3, 1.6, -15],
       sfx=[{"detik": 0, "jenis": "riser"}, {"detik": 1.8, "jenis": "erang3"}], musik="tegang")

# ---------- Babak 6: Penutup ----------
adegan("bersambung", 7, {"dari": [0, 8, 18], "ke": [0, 11, 24], "lihat": [0, 3, -10]},
       [aktor("nara", 10, -12, "diam", "datar", -150)] + ZOMBIE_JALAN, akhir=True, mataMerah=[-3, 1.6, -15], papan=True,
       tanya="Siapa yang *mengikuti* mereka?\nTulis tebakanmu di *komentar!*", sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 1.2, "jenis": "ding"}],
       musik="tegang")

ep = {"judulSerial": "KOTA ZOMBIE", "part": 2, "lebar": 1080, "tinggi": 1920, "fps": 30, "adegan": A}
with open("src/serial/episode2.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
