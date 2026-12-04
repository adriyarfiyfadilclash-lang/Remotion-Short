"""Membangun src/serial/episode2.json (KOTA ZOMBIE Part 2: "Penjaga Ketujuh").

Aturan penataan supaya gambar jelas:
- Kamera dihitung otomatis (fungsi `bingkai`) supaya SEMUA tokoh yang dibingkai terlihat utuh dari kepala sampai kaki,
  di area atas layar (bawah layar untuk teks). Tidak ada lagi shot yang cuma wajah.
- Tokoh yang ada di lokasi tetap tampil walau tidak bicara, dan menghadap ke lawan bicaranya.
- Posisi tokoh tetap dari adegan ke adegan dan berjarak cukup supaya tidak saling tembus.
- Tokoh yang berjalan selalu menghadap arah jalannya (diatur mesin, `hadap` tidak dipakai saat bergerak).

Durasi tiap adegan otomatis menyesuaikan panjang suara di public/suara/episode2/.
Pemakaian: python3 scripts/episode2.py
"""
import json
import math
import os
import wave

from kamera import bingkai

SUARA = "public/suara/episode2"
Y = 8  # tinggi lantai atap


def durasi_suara(id_):
    p = f"{SUARA}/{id_}.wav"
    if not os.path.exists(p):
        return 0
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


def arah(a, b):
    """Sudut hadap (derajat) dari titik a ke titik b."""
    return round(math.degrees(math.atan2(b[0] - a[0], b[1] - a[1])))


def aktor(tokoh, pos, aksi="diam", ekspresi="datar", hadap=None, y=Y, **kw):
    a = {"tokoh": tokoh, "dari": [pos[0], pos[1]], "aksi": aksi, "ekspresi": ekspresi, "y": y}
    if hadap is not None:
        a["hadap"] = hadap
    a.update(kw)
    return a


# ---------- Posisi tetap ----------
# Atap Raka (platform x=-10, z=2)
R1_RAKA, R1_MOCHI = (-7.8, 1.6), (-8.6, 0.0)
# Atap Nara (platform x=10, z=-2; lantai x 6.8..13.2, z -5.7..1.7)
RAKA, MOCHI, NARA = (8.6, -0.6), (7.7, -1.9), (11.4, -1.0)
KELABU, Y_KOTAK = (11.8, -4.2), 9.2  # bertengger di kotak atap
TANDON, DODI = (8.2, -4.4), (9.7, -2.6)
# Atap ketiga (platform x=10, z=-16), disambung papan di x=10
R3_RAKA, R3_DODI, R3_NARA, R3_MOCHI = (9.2, -13.8), (10.9, -13.5), (8.6, -15.8), (11.2, -15.6)
R3_KELABU = (11.8, -18.2)

ZOMBIE_JALAN = [
    aktor("zombie1", (-1.5, -4), "zombie", "zombie", y=0, ke=[-1.2, -1]),
    aktor("zombie2", (1.5, -7), "zombie", "zombie", y=0, ke=[1.2, -4]),
    aktor("pakrt", (0, -10), "zombie", "zombie", y=0, ke=[0, -7]),
]

A = []


def adegan(id_, detik, kamera, aktor_, teks=None, pembicara=None, sfx=None, musik="misteri", **kw):
    a = {"id": id_, "detik": detik, "latar": kw.pop("latar", "atap"), "waktu": kw.pop("waktu", "malam"), "musik": musik,
         "kamera": kamera, "aktor": aktor_, "sfx": sfx or []}
    if teks:
        a["teks"] = teks
        a["pembicara"] = pembicara or ""
    a.update(kw)
    d = durasi_suara(id_)
    if d:
        a["suara"] = f"suara/episode2/{id_}.wav"
        a["detik"] = max(detik, round(d + a.get("suaraDetik", 0.1) + 0.7, 1))
    A.append(a)
    return a


def grup(*daftar, bicara=None, ekspresi=None, aksi=None):
    """Aktor di atap Nara. Pendengar menghadap tokoh yang bicara; yang bicara menghadap para pendengarnya."""
    pos = {"raka": RAKA, "mochi": MOCHI, "nara": NARA, "kelabu": KELABU, "dodi": DODI}
    ekspresi, aksi = ekspresi or {}, aksi or {}
    hasil = []
    for t in daftar:
        p = pos[t]
        if bicara and t != bicara:
            target = pos[bicara]
        else:
            lain = [pos[o] for o in daftar if o != t and o != "kelabu"] or [RAKA]
            target = (sum(q[0] for q in lain) / len(lain), sum(q[1] for q in lain) / len(lain))
        kw = {"y": Y_KOTAK} if t == "kelabu" else {}
        hasil.append(aktor(t, p, aksi.get(t, "diam"), ekspresi.get(t, "datar"), arah(p, target), bicara=(t == bicara), **kw))
    return hasil


def pilih(akt, *nama):
    return [x for x in akt if x["tokoh"] in nama]


# ---------- Babak 1: Pembukaan ----------
akt = [aktor("raka", R1_RAKA, "napas", "takut", 90), aktor("mochi", R1_MOCHI, "diam", "datar", 90)] + ZOMBIE_JALAN
adegan("pembuka", 4, {"dari": [-17, 14, 13.5], "ke": [-15.5, 13, 11], "lihat": [-9.5, 9.5, 2]}, akt,
       judul="KOTA ZOMBIE\n*PART 2*", sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 0.3, "jenis": "riser"}], musik="tegang")
adegan("rekap", 8, {"dari": [0, 19, 18], "ke": [0, 16, 9], "lihat": [0, 0, -16]},
       ZOMBIE_JALAN + [aktor("zombie3", (-1, -14), "zombie", "zombie", y=0, ke=[-1, -10]),
                       aktor("zombie4", (1.6, -18), "zombie", "zombie", y=0, ke=[1.4, -14]),
                       aktor("nara", NARA, "lambai", "senang", -90)],
       teks="Sebelumnya, seluruh kota berubah jadi *zombie.* Kucing Raka ternyata *bisa bicara.* Lalu muncul gadis misterius... *Nara.*",
       sfx=[{"detik": 0, "jenis": "whoosh"}, {"detik": 1, "jenis": "gerombolan"}])

# ---------- Babak 2: Lompatan ----------
# Nara memanggil dari atap sebelah; Raka & Mochi terlihat dari belakang di depan kamera
akt = [aktor("nara", NARA, "lambai", "senang", -95, bicara=True),
       aktor("raka", R1_RAKA, "diam", "kaget", 95), aktor("mochi", R1_MOCHI, "diam", "datar", 95)]
adegan("nara-panggil", 4, {"dari": [-16.5, 15, 9.5], "ke": [-15.8, 14.6, 8.6], "lihat": [2, 9.2, -0.6]}, akt,
       teks="Hei! Lompat ke sini, *cepat!*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])
akt = [aktor("raka", R1_RAKA, "panik", "kaget", 95, bicara=True), aktor("mochi", R1_MOCHI, "diam", "datar", 70)] + ZOMBIE_JALAN
adegan("raka-ragu", 4, bingkai(akt[:2], 125, miring=20, dorong=0.08) | {"guncang": 0.12}, akt,
       teks="Hah?! Lompat... *dari sini?!*", pembicara="RAKA", sfx=[{"detik": 0.3, "jenis": "erang"}], musik="tegang")
adegan("lompat", 5, {"dari": [0, 14, 19], "ke": [0, 13.5, 17], "lihat": [0, 10, 0]},
       [aktor("raka", R1_RAKA, "lompatJauh", "kaget", ke=list(RAKA)),
        aktor("mochi", R1_MOCHI, "lompatJauh", "datar", ke=list(MOCHI), tunda=0.4),
        aktor("nara", NARA, "diam", "kaget", -95)] + ZOMBIE_JALAN,
       teks="Aku nggak pernah lompat setinggi ini, *seumur hidupku.*", sfx=[{"detik": 0.2, "jenis": "whoosh"}, {"detik": 3.6, "jenis": "hit"}],
       musik="kejar")
akt = grup("raka", "mochi", "nara", bicara="mochi", ekspresi={"raka": "takut", "nara": "senang"}, aksi={"raka": "napas"})
adegan("mendarat", 4, bingkai(akt, -150, miring=16), akt,
       teks="Hati-hati, Raka. *Jangan terlalu percaya.*", pembicara="MOCHI", sfx=[{"detik": 0, "jenis": "pop"}])
akt = grup("raka", "mochi", "nara", bicara="nara", ekspresi={"nara": "senang"})
adegan("nara-santai", 4, bingkai(akt, -40), akt,
       teks="Tenang... aku *nggak gigit,* kok.", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])
akt = grup("raka", "mochi", "nara", bicara="raka", ekspresi={"raka": "takut"})
adegan("raka-tanya", 4, bingkai(akt, 45), akt,
       teks="Kamu... kenapa *nggak berubah* jadi zombie?", pembicara="RAKA")

# ---------- Babak 3: Penjaga ----------
akt = grup("raka", "mochi", "nara", bicara="nara", ekspresi={"nara": "sakti", "raka": "kaget"})
akt.append(aktor("kelabu", (16, -10), "terbang", "sakti", y=13, yKe=Y_KOTAK, ke=list(KELABU), selesai=3.2))
adegan("penjaga", 5, bingkai(akt[:3], -20, miring=10, tambah=[(KELABU[0], Y_KOTAK + 2, KELABU[1]), (14, 12.5, -8)]), akt,
       teks="Karena aku juga punya... *penjaga.*", pembicara="NARA", sfx=[{"detik": 0.5, "jenis": "riser"}, {"detik": 2.5, "jenis": "whoosh"}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="kelabu", ekspresi={"kelabu": "sakti", "raka": "kaget", "mochi": "sakti"})
adegan("kelabu-muncul", 5, bingkai(akt, -60, miring=26), akt,
       teks="Kucingmu benar, Raka. Kami *bukan hewan biasa.*", pembicara="KELABU", sfx=[{"detik": 0, "jenis": "zap"}])
akt = grup("mochi", "kelabu", "raka", "nara", bicara="mochi", ekspresi={"mochi": "sakti", "kelabu": "sakti"})
adegan("saling-kenal", 5, bingkai(pilih(akt, "mochi", "kelabu"), -70, miring=18), akt,
       teks="Kelabu... *sudah lama,* ya.", pembicara="MOCHI", sfx=[{"detik": 0, "jenis": "tick"}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="raka", ekspresi={"raka": "kaget", "nara": "senang"}, aksi={"raka": "panik"})
adegan("raka-kaget", 3, bingkai(akt, 55, dorong=0.12) | {"guncang": 0.25}, akt,
       teks="KALIAN *SALING KENAL?!*", pembicara="RAKA", sfx=[{"detik": 0, "jenis": "hit"}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="kelabu", ekspresi={"kelabu": "sakti", "raka": "takut"})
adegan("tujuh-penjaga", 6, bingkai(akt, -62, miring=26, geser=-6), akt,
       teks="Dulu ada *tujuh penjaga* di kota ini. Sekarang, tinggal *kami berdua.*", pembicara="KELABU",
       sfx=[{"detik": 0, "jenis": "riser"}])
adegan("narasi-tujuh", 4, {"dari": [0, 22, 20], "ke": [0, 20, 14], "lihat": [0, 0, -20]}, ZOMBIE_JALAN,
       teks="Tujuh penjaga... lalu ke mana *lima lainnya?*", sfx=[{"detik": 0, "jenis": "whoosh"}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="nara", aksi={"nara": "lihatTangan"}, ekspresi={"raka": "kaget"})
adegan("bekas-gigitan", 5, bingkai(pilih(akt, "raka", "mochi", "nara"), -45), akt,
       teks="Lihat. Aku juga digigit, *sama kayak kamu.*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}])

# ---------- Babak 4: Dodi ----------
# Dodi muncul dari dalam tandon (badan bawah tertutup tandon)
dodi_tandon = aktor("dodi", TANDON, "panik", "kaget", arah(TANDON, RAKA), y=9.6, bicara=True)
akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget"})
for x in akt:
    x["hadap"] = arah(x["dari"], TANDON)
adegan("suara-tandon", 4, bingkai(akt + [dodi_tandon], 25, miring=12) | {"guncang": 0.3}, akt + [dodi_tandon],
       teks="WOI! Ada orang?! *Tolongin aku dong!*", pembicara="DODI", tandon=True, tandonBuka=True,
       sfx=[{"detik": 0, "jenis": "gedor"}, {"detik": 0.4, "jenis": "pop"}], musik="tegang")
dodi_turun = aktor("dodi", TANDON, "lompatJauh", "senang", y=9.6, yKe=Y, ke=list(DODI), selesai=1.6)
akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget"})
for x in akt:
    x["hadap"] = arah(x["dari"], DODI)
adegan("dodi-muncul", 5, bingkai(akt + [dodi_turun], 20, miring=12), akt + [dodi_turun],
       teks="Ternyata, kami *bukan satu-satunya* yang selamat.", tandon=True, tandonBuka=True,
       sfx=[{"detik": 0, "jenis": "gelembung"}, {"detik": 1.5, "jenis": "pop"}], musik="santai")
akt = grup("dodi", "raka", "mochi", "nara", "kelabu", bicara="dodi", aksi={"dodi": "colek"}, ekspresi={"dodi": "senang"})
adegan("dodi-lapar", 5, bingkai(pilih(akt, "dodi", "raka", "mochi", "nara"), 30, miring=12), akt,
       teks="Aku ngumpet di tandon dari kemarin. *Lapar banget,* sumpah!", pembicara="DODI", tandon=True, tandonBuka=True,
       sfx=[{"detik": 0, "jenis": "pop"}], musik="santai")
akt = grup("mochi", "raka", "dodi", "nara", "kelabu", bicara="mochi", ekspresi={"mochi": "sakti", "dodi": "senang"})
for x in akt:
    if x["tokoh"] == "mochi":
        x["hadap"] = arah(MOCHI, DODI)
    if x["tokoh"] == "dodi":
        x["hadap"] = arah(DODI, NARA)
adegan("mochi-curiga", 5, bingkai(pilih(akt, "mochi", "dodi", "raka"), -40, miring=8, dorong=0.1) | {"guncang": 0.08},
       akt, teks="Dia nggak punya penjaga... tapi kenapa dia *nggak berubah?*", pembicara="MOCHI", tandon=True,
       sfx=[{"detik": 0, "jenis": "riser"}, {"detik": 2.4, "jenis": "zap"}], musik="tegang")

# ---------- Babak 5: Kabur ke rumah sakit ----------
akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="kelabu", ekspresi={"raka": "takut", "nara": "takut", "dodi": "takut"})
zombie_naik = [aktor("zombie1", (3, -1), "zombie", "zombie", y=0, ke=[5.5, -1.5]),
               aktor("zombie2", (2, -4), "zombie", "zombie", y=0, ke=[5.6, -3.5]),
               aktor("pakrt", (1, -7), "zombie", "zombie", y=0, ke=[5.4, -5.5]),
               aktor("zombie3", (0, 2), "zombie", "zombie", y=0, ke=[5.5, 1])]
adegan("zombie-berkumpul", 5, bingkai(akt, 60, miring=30, tambah=[(4.5, 0.5, -1.5), (4.5, 0.5, 1.5)]) | {"guncang": 0.15},
       akt + zombie_naik, teks="Mereka mencium bau kita. Kita harus pergi *sebelum tengah malam.*", pembicara="KELABU", tandon=True,
       sfx=[{"detik": 0, "jenis": "gerombolan"}, {"detik": 1.5, "jenis": "erang2"}], musik="tegang")
akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="nara", aksi={"nara": "tunjuk"})
for x in akt:
    x["hadap"] = arah(x["dari"], (-6, -62))  # semua menatap rumah sakit di kejauhan
# Kamera di belakang rombongan, rumah sakit terlihat jauh di depan
adegan("rumah-sakit", 5, {"dari": [15, 16, 9], "ke": [14.6, 16.2, 8.2], "lihat": [4, 9.6, -16]}, akt,
       teks="Ada tempat aman. *Rumah sakit kota,* di seberang jembatan.", pembicara="NARA", tandon=True)
akt = grup("raka", "nara", "mochi", "dodi", "kelabu", bicara="raka", ekspresi={"raka": "takut"})
adegan("ibu", 4, bingkai(pilih(akt, "raka", "nara", "mochi"), 60, miring=10, dorong=0.1), akt,
       teks="Rumah sakit... *Ibu kerja di sana!*", pembicara="RAKA", sfx=[{"detik": 0, "jenis": "ding"}])

# Menyeberang papan satu per satu (berjalan menghadap ke depan, jarak antartokoh tetap)
akt = [aktor("nara", (10, -4.6), "jalan", "takut", ke=[10, -15.0], selesai=4.2),
       aktor("raka", (10, -3.0), "jalan", "takut", ke=[10, -13.4], tunda=0.7, selesai=4.9),
       aktor("mochi", (10, -1.6), "jalan", "datar", ke=[10, -11.8], tunda=1.4, selesai=5.6),
       aktor("dodi", (10, -0.2), "diam", "takut", 180),
       aktor("kelabu", KELABU, "terbang", "sakti", y=Y_KOTAK, yKe=Y_KOTAK, ke=list(R3_KELABU), tunda=0.5, selesai=4.5)]
adegan("menyeberang", 6, {"dari": [25, 15.5, -3], "ke": [25, 15, -11], "lihat": [10, 9.2, -7.5], "lihatKe": [10, 9.2, -13.5]}, akt,
       teks="Kami menyeberang satu per satu. *Jangan lihat ke bawah.*", papan=True, sfx=[{"detik": 0, "jenis": "tick"}], musik="tegang")
akt = [aktor("dodi", (10, -8.4), "tergelincir", "takut", 180),
       aktor("raka", (10, -10.4), "panik", "kaget", 0, bicara=True),
       aktor("nara", R3_NARA, "diam", "takut", arah(R3_NARA, (10, -9))),
       aktor("mochi", R3_MOCHI, "diam", "datar", arah(R3_MOCHI, (10, -9))),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, (10, -9)), y=Y_KOTAK)]
adegan("dodi-tergelincir", 5, bingkai(akt[:2], 90, miring=12) | {"guncang": 0.3}, akt,
       teks="DODI! *Pegang tanganku!*", pembicara="RAKA", papan=True, sfx=[{"detik": 0, "jenis": "pecah"}, {"detik": 0.2, "jenis": "whoosh"}],
       musik="kejar")
akt = [aktor("dodi", R3_DODI, "diam", "senang", arah(R3_DODI, R3_RAKA), bicara=True),
       aktor("raka", R3_RAKA, "lihatTangan", "takut", arah(R3_RAKA, R3_DODI)),
       aktor("nara", R3_NARA, "diam", "datar", arah(R3_NARA, R3_DODI)),
       aktor("mochi", R3_MOCHI, "diam", "sakti", arah(R3_MOCHI, R3_DODI)),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, R3_DODI), y=Y_KOTAK)]
dingin = adegan("tangan-dingin", 6, bingkai(akt[:2], 20, miring=10, dorong=0.1), akt,
                teks="Makasih, bro! *Utang nyawa* nih.", pembicara="DODI", papan=True, sfx=[{"detik": 0, "jenis": "pop"}])
d_dodi, d_nar = durasi_suara("tangan-dingin"), durasi_suara("tangan-dingin-narasi")
if d_dodi:
    mulai = round(d_dodi + 0.4, 1)
    dingin["narasi"] = {"teks": "Tapi waktu aku pegang tangannya... tangannya *dingin sekali.*", "detik": mulai}
    if d_nar:
        dingin["narasi"]["suara"] = "suara/episode2/tangan-dingin-narasi.wav"
        dingin["detik"] = max(dingin["detik"], round(mulai + d_nar + 0.6, 1))
MATA = [-3, 1.6, -15]
akt = [aktor("kelabu", R3_KELABU, "diam", "sakti", -90, y=Y_KOTAK, bicara=True)]
for t, p in (("raka", R3_RAKA), ("dodi", R3_DODI), ("nara", R3_NARA), ("mochi", R3_MOCHI)):
    akt.append(aktor(t, p, "diam", "takut", -90))
adegan("mata-merah", 5, bingkai(akt, 75, miring=24, tambah=[tuple(MATA)]) | {"guncang": 0.1}, akt,
       teks="Awas... *ada yang mengikuti kita.*", pembicara="KELABU", papan=True, mataMerah=MATA,
       sfx=[{"detik": 0, "jenis": "riser"}, {"detik": 1.8, "jenis": "erang3"}], musik="tegang")

# ---------- Babak 6: Penutup ----------
adegan("bersambung", 7, {"dari": [0, 8, 18], "ke": [0, 11, 24], "lihat": [0, 3, -10]},
       [aktor(t, p, "diam", "datar", -150) for t, p in (("nara", R3_NARA), ("raka", R3_RAKA), ("dodi", R3_DODI))] + ZOMBIE_JALAN,
       akhir=True, mataMerah=MATA, papan=True,
       tanya="Siapa yang *mengikuti* mereka? Kenapa tangan Dodi *dingin?*\nTulis tebakanmu di *komentar!*",
       sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 1.2, "jenis": "ding"}], musik="tegang")

ep = {"judulSerial": "KOTA ZOMBIE", "part": 2, "lebar": 1080, "tinggi": 1920, "fps": 30, "adegan": A}
with open("src/serial/episode2.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
