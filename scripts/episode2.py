"""Membangun src/serial/episode2.json (KOTA ZOMBIE Part 2: "Penjaga Ketujuh").

Aturan penataan supaya gambar jelas:
- Kamera dihitung otomatis (fungsi `bingkai`) supaya SEMUA tokoh yang dibingkai terlihat utuh dari kepala sampai kaki,
  di area atas layar (bawah layar untuk teks). Tidak ada lagi shot yang cuma wajah.
- Tokoh yang ada di lokasi tetap tampil walau tidak bicara, dan menghadap ke lawan bicaranya.
- Posisi tokoh tetap dari adegan ke adegan dan berjarak cukup supaya tidak saling tembus.
- Tokoh yang berjalan selalu menghadap arah jalannya (diatur mesin, `hadap` tidak dipakai saat bergerak).

Penyutradaraan (pass animasi profesional):
- Tiap adegan bisa terdiri dari beberapa shot (`shot`): wide/establishing, medium, close-up, over-the-shoulder,
  reaction shot, low/high angle, tracking. Potongan hanya dipakai bila ada alasannya (reaksi, informasi baru, ketegangan).
- Jeda dramatis sebelum kalimat penting (`suaraDetik`), reaksi tokoh lewat `ganti` (ekspresi berubah di tengah adegan).
- Gerak mulut mengikuti keras-lembut suara (`mulut`: amplop per frame dari file suara).
- SFX langkah kaki & kepakan sayap dibuat otomatis dari gerak tokoh; angin malam sebagai suasana.

Durasi tiap adegan otomatis menyesuaikan panjang suara di public/suara/episode2/.
Pemakaian: python3 scripts/episode2.py
"""
import json
import math
import os
import wave

import numpy as np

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


def amplop(id_, fps=30):
    """Keras-lembut suara per frame (digit 0-9) untuk menggerakkan mulut tokoh yang bicara."""
    with wave.open(f"{SUARA}/{id_}.wav") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32767
    n = sr // fps
    rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n + 1, n)])
    rms = rms / (np.percentile(rms, 97) or 1)
    # Buka cepat, tutup sedikit lebih lambat (lebih alami)
    hasil, v = [], 0.0
    for r in rms:
        v = r if r > v else v * 0.35 + r * 0.65
        hasil.append(v)
    return "".join(str(int(min(9, max(0, round((q - 0.08) / 0.92 * 9))))) for q in hasil)


def langkah(akt_, jeda=0.34):
    """SFX langkah kaki untuk tokoh yang berjalan (selama tunda..selesai)."""
    hasil = []
    for a in akt_:
        if a["aksi"] in ("jalan", "lari") and "ke" in a:
            t, j = a.get("tunda", 0) + 0.15, 0
            akhir = a.get("selesai", 99) - 0.1
            while t < akhir:
                hasil.append({"detik": round(t, 2), "jenis": "langkah" if j % 2 == 0 else "langkah2"})
                t += jeda * (0.6 if a["aksi"] == "lari" else 1)
                j += 1
    return hasil


def kepak(a, dari=0.0, sampai=None, jeda=0.3):
    t, hasil = a.get("tunda", 0) + dari, []
    sampai = sampai if sampai is not None else a.get("selesai", 3)
    while t < sampai:
        hasil.append({"detik": round(t, 2), "jenis": "kepak"})
        t += jeda
    return hasil


# Benda yang bisa menghalangi kamera: (x, z, jari-jari, y bawah, y atas)
HALANGAN = [(11.8, -4.2, 0.75, 7.5, 9.2), (-11.8, -0.2, 0.75, 7.5, 9.2), (11.8, -18.2, 0.75, 7.5, 9.2),
            (8.2, -4.4, 1.15, 8.0, 11.5)]
PLATFORM = [(-10, 2), (10, -2), (10, -16)]


def _kotak_layar(cam, lihat, cx, cz, r, ya, yb):
    from kamera import _proyeksi
    T = np.array([(cx + dx, yy, cz + dz) for dx in (-r, r) for dz in (-r, r) for yy in (ya, yb)], float)
    xs, ys, zc = _proyeksi(T, np.array(cam, float), np.array(lihat, float))
    return xs.min(), xs.max(), ys.min(), ys.max(), zc.min()


def _terhalang(k, target, semua):
    """True bila tokoh target tertutup (di layar) oleh tokoh lain/benda yang lebih dekat ke kamera, atau gedung."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(target["tokoh"], UKURAN_ORANG)
    y0 = target.get("y", Y)
    # Kotak tempat target berdiri tidak dihitung sebagai penghalang
    benda = [(ox, oz, r, ya, yb) for ox, oz, r, ya, yb in HALANGAN
             if (ox - target["dari"][0]) ** 2 + (oz - target["dari"][1]) ** 2 > 1.0]
    for o in semua:
        if o is target:
            continue
        ow, oh = UKURAN.get(o["tokoh"], UKURAN_ORANG)
        for px, pz in {tuple(o["dari"]), tuple(o.get("ke", o["dari"]))}:
            benda.append((px, pz, ow, o.get("y", Y), o.get("y", Y) + oh))
    cam = k["dari"]
    if any(abs(cam[0] - px) < 3.4 and abs(cam[2] - pz) < 3.9 and cam[1] < 8.2 for px, pz in PLATFORM):
        return True
    for ujung in {tuple(target["dari"]), tuple(target.get("ke", target["dari"]))}:
        x0, x1, y0s, y1, zt = _kotak_layar(cam, k["lihat"], ujung[0], ujung[1], lw * 0.8, y0 + h * 0.3, y0 + h)
        luas = (x1 - x0) * (y1 - y0s)
        for ox, oz, r, ya, yb in benda:
            a0, a1, b0, b1, zo = _kotak_layar(cam, k["lihat"], ox, oz, r, ya, yb)
            if zo >= zt or zo <= 0.2:
                if zo <= 0.2 and zo > -r:  # benda menempel di kamera
                    return True
                continue
            irisan = max(0, min(x1, a1) - max(x0, a0)) * max(0, min(y1, b1) - max(y0s, b0))
            if irisan > 0.12 * luas:
                return True
            # Benda besar di latar depan yang memenuhi layar bagian bawah/samping
            if zo < 3 and max(0, min(1, a1) - max(-1, a0)) * max(0, min(1, b1) - max(-1, b0)) > 0.15:
                return True
    return False


def depan(a, sisi=0, semua=(), miring=6, **kw):
    """Kamera di depan tokoh `a` (sisi = geser sudut, derajat) untuk medium/close-up/reaction shot.
    Sudut digeser otomatis bila pandangan tertutup tokoh lain, tandon/kotak, atau gedung."""
    dasar = a.get("hadap", 0) + sisi
    for off in (0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80):
        for tm in (0, 8, 16, 24, 32):
            k = bingkai([a], dasar + off, miring=miring + tm, **kw)
            lantai = Y if a.get("y", Y) >= Y else a.get("y", 0)
            if k["dari"][1] < lantai + 1.3 or k["ke"][1] < lantai + 1.3:
                continue
            if not _terhalang(k, a, semua) and not _terhalang(k | {"dari": k["ke"]}, a, semua):
                return k
    print("PERINGATAN: shot terhalang untuk", a["tokoh"])
    return bingkai([a], dasar, miring=miring + 16, **kw)


# Low angle pada Kelabu di atas kotak: kamera di celah antara Nara & Dodi, menatap ke atas
KELABU_LOW = {"dari": [10.25, 9.15, -1.3], "ke": [10.4, 9.2, -1.6], "lihat": [11.8, 10.35, -4.2]}


def LEBAR(akt_):
    """Shot lebar rombongan di atap Nara, selalu dari sisi yang sama (arah kota) supaya arah layar konsisten."""
    return bingkai([x for x in akt_ if x.get("y", Y) >= Y - 0.5], -30, miring=18, dorong=0.05)


def cari(akt_, nama):
    return next(x for x in akt_ if x["tokoh"] == nama)


# Narasi pembawa cerita setelah dialog tiap adegan (suara: public/suara/episode2/narasi-<id>.wav)
NARASI = {
    "pembuka": "Malam itu, aku dan Mochi terjebak di atas atap. Di bawah, *zombie ada di mana-mana.*",
    "nara-panggil": "Nara memanggil dari atap sebelah. *Jaraknya jauh sekali.*",
    "raka-ragu": "Di bawah, para zombie sudah *menunggu kami jatuh.*",
    "mendarat": "Mochi berbisik pelan. Dia *belum percaya* pada Nara.",
    "nara-santai": "Nara tersenyum, seolah dia *sama sekali tidak takut.*",
    "raka-tanya": "Nara terdiam sebentar, lalu *menatap ke langit.*",
    "penjaga": "Seekor *burung hantu besar* turun dari langit malam.",
    "kelabu-muncul": "Burung hantu itu *bisa bicara,* sama seperti Mochi.",
    "saling-kenal": "Mochi dan Kelabu saling menatap, seperti *teman lama.*",
    "raka-kaget": "Ternyata Mochi menyimpan *banyak rahasia.*",
    "tujuh-penjaga": "Suara Kelabu terdengar *sedih* saat menceritakannya.",
    "bekas-gigitan": "Bekas gigitan di tangan Nara, *sama persis* dengan punyaku.",
    "pak-rt": "Di antara mereka, ada *Pak RT.* Dia terus *menatap ke arahku.*",
    "kenapa-aku": "Mochi tidak menjawab. Dia hanya *menatap langit malam.*",
    "istirahat": "Untuk pertama kalinya malam itu, semuanya *terasa tenang.*",
    "bunyi-tandon": "Bunyi itu datang dari *tandon air* di pojok atap.",
    "suara-tandon": "Ada seseorang... *di dalam tandon air itu!*",
    "dodi-lapar": "Namanya Dodi. Anak *paling berisik* yang pernah kukenal.",
    "mochi-curiga": "Mochi terus menatap Dodi. *Ada yang aneh* dengannya.",
    "zombie-berkumpul": "Dari bawah, para zombie mulai *memanjat dinding.*",
    "rumah-sakit": "Jauh di sana, lampu rumah sakit *masih menyala.*",
    "ibu": "Ibu... semoga Ibu *masih ada di sana.*",
    "dodi-tergelincir": "Papan itu bergoyang, dan Dodi *hampir jatuh!*",
    "mata-merah": "Di kegelapan, sepasang *mata merah* sedang menatap kami.",
}
JEDA_NARASI = 0.35


def mulai_narasi(id_, suara_detik=0.1):
    """Detik mulai narasi pembawa cerita: sesudah dialog selesai + jeda singkat."""
    return round(suara_detik + durasi_suara(id_) + JEDA_NARASI, 1)


def adegan(id_, detik, kamera, aktor_, teks=None, pembicara=None, sfx=None, musik="misteri", ekor=0.45, **kw):
    """Shot dengan "detik" berupa teks "n+X" dimulai X detik setelah narasi mulai."""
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
        if any(x.get("bicara") for x in aktor_):
            a["mulut"] = amplop(id_)
    dn = durasi_suara(f"narasi-{id_}")
    if id_ in NARASI and dn:
        m = mulai_narasi(id_, a.get("suaraDetik", 0.1))
        a["narasi"] = {"teks": NARASI[id_], "detik": m, "suara": f"suara/episode2/narasi-{id_}.wav"}
        a["detik"] = round(m + dn + ekor, 1)
    for sh in a.get("shot", []):
        if isinstance(sh["detik"], str):
            sh["detik"] = round(a["narasi"]["detik"] + float(sh["detik"][1:] or 0), 2) if "narasi" in a else None
    a["shot"] = [sh for sh in a.get("shot", []) if sh["detik"] is not None and sh["detik"] < a["detik"] - 0.3]
    if not a["shot"]:
        a.pop("shot")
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
       judul="KOTA ZOMBIE\n*PART 2*", sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 0.3, "jenis": "riser"}], musik="tegang",
       transisi="gelap", shot=[{"detik": "n+0.9", "kamera": {"dari": [-6.2, 13.2, 3.4], "ke": [-5.4, 12.6, 2.6], "lihat": [0, 0, -5]}}])
# Rekap: kota zombie (high angle) -> Raka & Mochi -> Nara, mengikuti isi narasi
r1 = [aktor("raka", R1_RAKA, "diam", "takut", 60), aktor("mochi", R1_MOCHI, "diam", "sakti", 75)]
nara_lambai = aktor("nara", NARA, "lambai", "senang", -90)
adegan("rekap", 8, {"dari": [0, 19, 18], "ke": [0, 17, 12], "lihat": [0, 0, -16]},
       ZOMBIE_JALAN + [aktor("zombie3", (-1, -14), "zombie", "zombie", y=0, ke=[-1, -10]),
                       aktor("zombie4", (1.6, -18), "zombie", "zombie", y=0, ke=[1.4, -14]), nara_lambai] + r1,
       teks="Sebelumnya, seluruh kota berubah jadi *zombie.* Kucing Raka ternyata *bisa bicara.* Lalu muncul gadis misterius... *Nara.*",
       sfx=[{"detik": 0, "jenis": "whoosh"}, {"detik": 1, "jenis": "gerombolan"}],
       shot=[{"detik": 2.9, "kamera": bingkai(r1, 68, miring=12, dorong=0.08)},
             {"detik": 5.0, "kamera": depan(nara_lambai, semua=[], sisi=10, miring=8, badan=0.8, dorong=0.08)}])

# ---------- Babak 2: Lompatan ----------
# Over-the-shoulder dari belakang Raka & Mochi ke Nara, lalu reaction shot Raka
akt = [aktor("nara", NARA, "lambai", "senang", -95, bicara=True),
       aktor("raka", R1_RAKA, "diam", "datar", 95, ganti={"detik": 0.4, "ekspresi": "kaget"}),
       aktor("mochi", R1_MOCHI, "diam", "datar", 95)]
adegan("nara-panggil", 4, {"dari": [-16.5, 15, 9.5], "ke": [-15.8, 14.6, 8.6], "lihat": [2, 9.2, -0.6]}, akt,
       teks="Hei! Lompat ke sini, *cepat!*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}],
       # Narasi "jaraknya jauh": shot lebar memperlihatkan celah antara dua atap
       shot=[{"detik": "n", "kamera": bingkai(akt, 5, miring=16, dorong=0.04)}])
akt = [aktor("raka", R1_RAKA, "panik", "kaget", 95, bicara=True), aktor("mochi", R1_MOCHI, "diam", "datar", 70)] + ZOMBIE_JALAN
adegan("raka-ragu", 4, bingkai(akt[:2], 125, miring=20, dorong=0.08) | {"guncang": 0.12}, akt,
       teks="Hah?! Lompat... *dari sini?!*", pembicara="RAKA", sfx=[{"detik": 0.3, "jenis": "erang"}], musik="tegang",
       # High angle: sudut pandang Raka menatap ke bawah, ke zombie di jalan
       shot=[{"detik": "n", "kamera": {"dari": [-6.2, 12.6, 1.4], "ke": [-5.6, 12.2, 1.0], "lihat": [0, 0, -5]}}])
# Raka melihat Pak RT di antara zombie di bawah: rasa bersalah sebelum melompat
PAKRT = (-2.2, 2.4)
zombie_bawah = [aktor("pakrt", PAKRT, "lihatAtas", "zombie", arah(PAKRT, R1_RAKA), y=0),
                aktor("zombie1", (-1.2, 4.4), "lihatAtas", "zombie", arah((-1.2, 4.4), R1_RAKA), y=0),
                aktor("zombie2", (-1.4, 0.2), "lihatAtas", "zombie", arah((-1.4, 0.2), R1_RAKA), y=0)]
akt = [aktor("raka", R1_RAKA, "diam", "sedih", arah(R1_RAKA, PAKRT), bicara=True),
       aktor("mochi", R1_MOCHI, "diam", "datar", arah(R1_MOCHI, R1_RAKA))] + zombie_bawah
adegan("pak-rt", 5, depan(akt[0], semua=akt[:2], sisi=-15, miring=4, badan=0.65, dorong=0.06), akt,
       teks="Pak RT... *maafin aku,* Pak.", pembicara="RAKA", suaraDetik=0.4,
       sfx=[{"detik": 0, "jenis": "erang"}], musik="misteri",
       # Sudut pandang Raka ke bawah: Pak RT dan zombie lain menengadah ke arahnya
       shot=[{"detik": "n", "kamera": {"dari": [-5.8, 12.8, 4.6], "ke": [-5.5, 12.4, 4.2], "lihat": [-2.0, 0.8, 2.3]}}])

# Tracking: kamera mengikuti lompatan (ancang-ancang -> melayang -> mendarat)
akt = [aktor("raka", R1_RAKA, "lompatJauh", "kaget", ke=list(RAKA), selesai=2.6, hadap=arah(RAKA, NARA)),
       aktor("mochi", R1_MOCHI, "lompatJauh", "datar", ke=list(MOCHI), tunda=0.5, selesai=3.0, hadap=arah(MOCHI, NARA)),
       aktor("nara", NARA, "diam", "kaget", -95, ganti={"detik": 2.4, "ekspresi": "senang"})] + ZOMBIE_JALAN
adegan("lompat", 5, {"dari": [-6, 13.5, 17], "ke": [5, 13.2, 16], "lihat": [-7.8, 9.6, 1.4], "lihatKe": [8.4, 9.6, -0.8]}, akt,
       shot=[{"detik": 2.7, "kamera": bingkai([x | {"dari": x.get("ke", x["dari"])} for x in akt[:3]], -40, miring=12, dorong=0.08)}],
       teks="Aku nggak pernah lompat setinggi ini, *seumur hidupku.*",
       sfx=[{"detik": 0.5, "jenis": "whoosh"}, {"detik": 2.2, "jenis": "hit"}, {"detik": 2.75, "jenis": "pop"}], musik="kejar")
akt = grup("raka", "mochi", "nara", bicara="mochi", ekspresi={"raka": "takut", "nara": "senang", "mochi": "curiga"}, aksi={"raka": "napas"})
adegan("mendarat", 4, bingkai(pilih(akt, "mochi", "raka"), cari(akt, "mochi")["hadap"] + 10, miring=22, dorong=0.06), akt,
       teks="Hati-hati, Raka. *Jangan terlalu percaya.*", pembicara="MOCHI", sfx=[{"detik": 0, "jenis": "pop"}],
       shot=[{"detik": "n", "kamera": LEBAR(akt)}])
akt = grup("raka", "mochi", "nara", bicara="nara", ekspresi={"nara": "senang", "raka": "takut"})
cari(akt, "raka")["ganti"] = {"detik": mulai_narasi("nara-santai"), "ekspresi": "datar"}
adegan("nara-santai", 4, bingkai(pilih(akt, "nara", "raka"), arah(NARA, RAKA) + 25, miring=10), akt,
       teks="Tenang... aku *nggak gigit,* kok.", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}],
       shot=[{"detik": "n", "kamera": depan(cari(akt, "nara"), semua=akt, sisi=-10, miring=6, badan=0.6, dorong=0.06)}])
akt = grup("raka", "mochi", "nara", bicara="raka", ekspresi={"raka": "takut", "nara": "datar"})
adegan("raka-tanya", 4, bingkai(pilih(akt, "raka", "nara"), arah(RAKA, NARA) + 25, miring=10, dorong=0.1), akt,
       teks="Kamu... kenapa *nggak berubah* jadi zombie?", pembicara="RAKA", suaraDetik=0.3,
       shot=[{"detik": "n", "kamera": LEBAR(akt)}])

# ---------- Babak 3: Penjaga ----------
akt = grup("raka", "mochi", "nara", bicara="nara", ekspresi={"nara": "sakti", "raka": "datar"})
n_penjaga = mulai_narasi("penjaga", 0.4)
cari(akt, "raka")["ganti"] = {"detik": n_penjaga + 1.2, "ekspresi": "kaget"}
kelabu_terbang = aktor("kelabu", (16, -10), "terbang", "sakti", y=13, yKe=Y_KOTAK, ke=list(KELABU),
                       tunda=n_penjaga - 0.2, selesai=n_penjaga + 2.6)
akt.append(kelabu_terbang)
adegan("penjaga", 5, depan(cari(akt, "nara"), semua=akt, sisi=0, miring=8, badan=0.6, dorong=0.08), akt,
       teks="Karena aku juga punya... *penjaga.*", pembicara="NARA", suaraDetik=0.4,
       sfx=[{"detik": 0.5, "jenis": "riser"}, {"detik": n_penjaga + 0.4, "jenis": "whoosh"}] + kepak(kelabu_terbang, 0.2),
       # Low angle: burung hantu datang dari langit saat narasi
       shot=[{"detik": "n-0.3", "kamera": bingkai(akt[:3], -20, miring=3, tambah=[(KELABU[0], Y_KOTAK + 2, KELABU[1]), (14, 12.5, -8)])}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="kelabu", ekspresi={"kelabu": "sakti", "raka": "kaget", "mochi": "sakti"})
adegan("kelabu-muncul", 5, KELABU_LOW, akt,
       teks="Kucingmu benar, Raka. Kami *bukan hewan biasa.*", pembicara="KELABU", sfx=[{"detik": 0, "jenis": "zap"}],
       shot=[{"detik": "n", "kamera": bingkai(akt, -60, miring=26)}])
akt = grup("mochi", "kelabu", "raka", "nara", bicara="mochi", ekspresi={"mochi": "sakti", "kelabu": "sakti"})
adegan("saling-kenal", 5, bingkai(pilih(akt, "mochi", "kelabu"), -70, miring=18), akt,
       teks="Kelabu... *sudah lama,* ya.", pembicara="MOCHI", suaraDetik=0.3, sfx=[{"detik": 0, "jenis": "tick"}],
       shot=[{"detik": "n", "kamera": KELABU_LOW}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="raka", ekspresi={"raka": "kaget", "nara": "senang"}, aksi={"raka": "panik"})
adegan("raka-kaget", 3, depan(cari(akt, "raka"), semua=akt, sisi=0, miring=4, badan=0.55, dorong=0.04) | {"guncang": 0.25}, akt,
       teks="KALIAN *SALING KENAL?!*", pembicara="RAKA", sfx=[{"detik": 0, "jenis": "hit"}], transisi="kilat",
       shot=[{"detik": "n", "kamera": bingkai(pilih(akt, "mochi", "raka"), cari(akt, "mochi")["hadap"] + 10, miring=22, dorong=0.06)}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="kelabu", ekspresi={"kelabu": "sakti", "raka": "takut"})
adegan("tujuh-penjaga", 6, bingkai(akt, -62, miring=26, geser=-6), akt,
       teks="Dulu ada *tujuh penjaga* di kota ini. Sekarang, tinggal *kami berdua.*", pembicara="KELABU", suaraDetik=0.4,
       sfx=[{"detik": 0, "jenis": "riser"}],
       # "...tinggal kami berdua": dua penjaga dalam satu bingkai
       shot=[{"detik": "n", "kamera": KELABU_LOW}])
adegan("narasi-tujuh", 4, {"dari": [0, 22, 20], "ke": [0, 20, 14], "lihat": [0, 0, -20]}, ZOMBIE_JALAN,
       teks="Tujuh penjaga... lalu ke mana *lima lainnya?*", sfx=[{"detik": 0, "jenis": "whoosh"}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="mochi", ekspresi={"mochi": "sakti", "raka": "datar", "kelabu": "sakti"})
cari(akt, "mochi")["hadap"] = arah(MOCHI, RAKA)
cari(akt, "raka")["hadap"] = arah(RAKA, MOCHI)
d_pilih = durasi_suara("mochi-pilih")
cari(akt, "raka")["ganti"] = {"detik": round(d_pilih * 0.62, 1), "ekspresi": "kaget"}
adegan("mochi-pilih", 5, bingkai(pilih(akt, "mochi", "raka"), arah(MOCHI, RAKA) - 60, miring=12, dorong=0.08), akt,
       teks="Setiap penjaga melindungi satu manusia. Dan aku *memilihmu,* Raka.", pembicara="MOCHI", suaraDetik=0.3,
       sfx=[{"detik": 0, "jenis": "zap"}], ekor=0.8,
       # Reaction shot: Raka terkejut saat namanya disebut
       shot=[{"detik": round(d_pilih * 0.62, 1), "kamera": depan(cari(akt, "raka"), semua=akt, sisi=10, miring=4, badan=0.55, dorong=0.05)}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="raka", ekspresi={"raka": "datar", "mochi": "sakti", "kelabu": "sakti"})
cari(akt, "mochi")["hadap"] = arah(MOCHI, RAKA)
cari(akt, "raka")["hadap"] = arah(RAKA, MOCHI)
n_aku = mulai_narasi("kenapa-aku", 0.5)
cari(akt, "mochi")["ganti"] = {"detik": n_aku - 0.2, "ekspresi": "sakti", "aksi": "lihatAtas"}
adegan("kenapa-aku", 4, depan(cari(akt, "raka"), semua=akt, sisi=-10, miring=6, badan=0.6, dorong=0.06), akt,
       teks="Kenapa... *aku?*", pembicara="RAKA", suaraDetik=0.5, ekor=0.9,
       # Mochi menatap langit: kamera rendah di depan Mochi, langit malam di belakangnya
       shot=[{"detik": "n-0.2", "kamera": bingkai(pilih(akt, "mochi", "raka"), arah(MOCHI, RAKA) - 65, miring=-4, dorong=0.08)}])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="nara", aksi={"nara": "lihatTangan"}, ekspresi={"raka": "datar"})
cari(akt, "raka")["ganti"] = {"detik": 1.6, "ekspresi": "kaget"}
adegan("bekas-gigitan", 5, depan(cari(akt, "nara"), semua=akt, sisi=-25, miring=10, badan=0.7, dorong=0.06), akt,
       teks="Lihat. Aku juga digigit, *sama kayak kamu.*", pembicara="NARA", sfx=[{"detik": 0, "jenis": "ding"}],
       shot=[{"detik": "n", "kamera": bingkai(pilih(akt, "raka", "mochi", "nara"), -45)}])

# ---------- Babak 4: Malam yang tenang... lalu bunyi dari tandon ----------
TANDON_ATAS = (TANDON[0], 10.2, TANDON[1])
akt = grup("raka", "mochi", "nara", "kelabu", bicara="nara", ekspresi={"nara": "senang", "raka": "datar", "kelabu": "sakti"})
cari(akt, "raka")["ganti"] = {"detik": mulai_narasi("istirahat"), "ekspresi": "senang"}
adegan("istirahat", 5, depan(cari(akt, "nara"), semua=akt, sisi=-15, miring=6, badan=0.65, dorong=0.06), akt,
       teks="Malam ini kita *istirahat* di sini dulu. Besok kita cari *jalan keluar.*", pembicara="NARA", tandon=True,
       sfx=[{"detik": 0, "jenis": "ding"}], musik="santai", ekor=0.9,
       # Shot lebar yang tenang: semua di atap, tandon air terlihat di pojok
       shot=[{"detik": "n", "kamera": bingkai(akt, 30, miring=14, tambah=[TANDON_ATAS], geser=-5)}])
GEDOR1 = [0.0, 0.45]
akt = grup("raka", "mochi", "nara", "kelabu", bicara="raka", ekspresi={"raka": "curiga", "nara": "datar", "mochi": "curiga"})
for x in akt:
    if x["tokoh"] != "kelabu":
        x["hadap"] = arah(x["dari"], TANDON)
cari(akt, "nara")["ganti"] = {"detik": 0.2, "ekspresi": "kaget"}
n_bunyi = mulai_narasi("bunyi-tandon", 0.9)
GEDOR2 = [round(n_bunyi + 0.1, 2), round(n_bunyi + 0.5, 2)]
adegan("bunyi-tandon", 5, depan(cari(akt, "raka"), semua=akt, sisi=20, miring=4, badan=0.6, dorong=0.04), akt,
       teks="Ssst... kalian *dengar itu?*", pembicara="RAKA", tandon=True, tandonGoyang=GEDOR1 + GEDOR2, suaraDetik=0.9,
       sfx=[{"detik": t, "jenis": "gedor"} for t in GEDOR1 + GEDOR2], musik="misteri", transisi="potong",
       # Dorong pelan ke tandon dari belakang rombongan
       shot=[{"detik": "n", "kamera": {"dari": [6.0, 11.4, 3.6], "ke": [6.9, 10.8, 0.4], "lihat": [8.2, 10.0, -4.4]}}])
GEDOR3 = [0.0, 0.3, 0.6, 1.1]
akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget", "mochi": "curiga", "kelabu": "sakti"})
for x in akt:
    x["hadap"] = arah(x["dari"], TANDON)
cari(akt, "raka")["aksi"] = "panik"
cari(akt, "raka")["ganti"] = {"detik": 2.0, "ekspresi": "takut", "aksi": "diam"}
n_tandon = mulai_narasi("suara-tandon", 0.2)
GEDOR4 = [round(n_tandon + durasi_suara("narasi-suara-tandon") + 0.35, 2)]
adegan("suara-tandon", 5, {"dari": [1.8, 11.6, 0.6], "ke": [3.2, 11.0, -0.8], "lihat": [8.2, 10.0, -4.4], "guncang": 0.25}, akt,
       teks="WOI! Ada orang?! *Tolongin aku dong!*", pembicara="???", tandon=True, tandonGoyang=GEDOR3 + GEDOR4,
       sfx=[{"detik": t, "jenis": "gedor"} for t in GEDOR3 + GEDOR4] + [{"detik": n_tandon, "jenis": "riser"}],
       musik="tegang", suaraDetik=0.2, ekor=1.5,
       # Wajah-wajah kaget menatap tandon -> kembali ke tandon yang terguncang (gedoran terakhir)
       shot=[{"detik": "n", "kamera": bingkai(pilih(akt, "raka", "mochi", "nara"), arah(RAKA, TANDON) - 10, miring=8, badan=0.75, dorong=0.05)},
             {"detik": GEDOR4[0] - 0.15, "kamera": {"dari": [2.6, 11.2, -0.6], "ke": [3.6, 10.9, -1.6], "lihat": [8.2, 10.1, -4.4], "guncang": 0.35}}])

# ---------- Babak 5: Penutup (cliffhanger) ----------
akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "takut", "nara": "takut", "mochi": "curiga", "kelabu": "sakti"})
for x in akt:
    x["hadap"] = arah(x["dari"], TANDON)
adegan("bersambung", 7, {"dari": [3.5, 12.5, 6.5], "ke": [0.5, 14.5, 12], "lihat": [8.6, 9.6, -3.4]}, akt,
       akhir=True, tandon=True, tandonGoyang=[0.4, 0.75, 2.6, 2.9, 5.0],
       tanya="Siapa yang ada di dalam *tandon air* itu?\nKawan... atau *lawan?*\nTulis tebakanmu di *komentar!*",
       sfx=[{"detik": 0, "jenis": "hit"}] + [{"detik": t, "jenis": "gedor"} for t in (0.4, 0.75, 2.6, 2.9, 5.0)], musik="tegang")


def draf_part3():
    """Adegan lanjutan (Dodi keluar dari tandon, kabur ke rumah sakit, tangan dingin, mata merah).
    Dipindah ke Part 3 supaya Part 2 berakhir penasaran di suara dari dalam tandon. Belum dipanggil."""
    global akt
    # ---------- Babak 4: Dodi ----------
    # Dodi muncul dari dalam tandon (badan bawah tertutup tandon)
    dodi_tandon = aktor("dodi", TANDON, "panik", "kaget", arah(TANDON, RAKA), y=9.6, bicara=True)
    akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget"})
    for x in akt:
        x["hadap"] = arah(x["dari"], TANDON)
    adegan("suara-tandon", 4, bingkai(akt + [dodi_tandon], 25, miring=12) | {"guncang": 0.3}, akt + [dodi_tandon],
           teks="WOI! Ada orang?! *Tolongin aku dong!*", pembicara="DODI", tandon=True, tandonBuka=True, transisi="kilat",
           sfx=[{"detik": 0, "jenis": "gedor"}, {"detik": 0.4, "jenis": "pop"}], musik="tegang",
           shot=[{"detik": "n", "kamera": bingkai([dodi_tandon | {"y": 9.6}], arah(TANDON, RAKA), miring=-2, badan=0.6, dorong=0.05)}])
    dodi_turun = aktor("dodi", TANDON, "lompatJauh", "senang", y=9.6, yKe=Y, ke=list(DODI), selesai=1.8, hadap=arah(DODI, RAKA))
    akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget"})
    for x in akt:
        x["hadap"] = arah(x["dari"], DODI)
    cari(akt, "mochi")["ganti"] = {"detik": 2.6, "ekspresi": "curiga"}  # Mochi mulai curiga
    cari(akt, "raka")["ganti"] = {"detik": 2.0, "ekspresi": "senang"}
    adegan("dodi-muncul", 5, bingkai(akt + [dodi_turun], 20, miring=12), akt + [dodi_turun],
           teks="Ternyata, kami *bukan satu-satunya* yang selamat.", tandon=True, tandonBuka=True,
           sfx=[{"detik": 0, "jenis": "gelembung"}, {"detik": 1.6, "jenis": "pop"}], musik="santai")
    akt = grup("dodi", "raka", "mochi", "nara", "kelabu", bicara="dodi", aksi={"dodi": "colek"}, ekspresi={"dodi": "senang", "mochi": "curiga"})
    adegan("dodi-lapar", 5, depan(cari(akt, "dodi"), semua=akt, sisi=10, miring=8, badan=0.75, dorong=0.06), akt,
           teks="Aku ngumpet di tandon dari kemarin. *Lapar banget,* sumpah!", pembicara="DODI", tandon=True, tandonBuka=True,
           sfx=[{"detik": 0, "jenis": "pop"}], musik="santai",
           shot=[{"detik": "n", "kamera": bingkai(pilih(akt, "dodi", "raka", "mochi", "nara"), 30, miring=12)}])
    akt = grup("mochi", "raka", "dodi", "nara", "kelabu", bicara="mochi", ekspresi={"mochi": "curiga", "dodi": "senang"})
    for x in akt:
        if x["tokoh"] == "mochi":
            x["hadap"] = arah(MOCHI, DODI)
        if x["tokoh"] == "dodi":
            x["hadap"] = arah(DODI, NARA)
    adegan("mochi-curiga", 5, bingkai(pilih(akt, "mochi", "raka"), cari(akt, "mochi")["hadap"] + 15, miring=24, dorong=0.08) | {"guncang": 0.04},
           akt, teks="Dia nggak punya penjaga... tapi kenapa dia *nggak berubah?*", pembicara="MOCHI", tandon=True, suaraDetik=0.4,
           sfx=[{"detik": 0, "jenis": "riser"}, {"detik": mulai_narasi("mochi-curiga", 0.4), "jenis": "zap"}], musik="tegang",
           # Reaction shot: Dodi tersenyum, tidak sadar sedang dicurigai
           shot=[{"detik": "n", "kamera": depan(cari(akt, "dodi"), semua=akt, sisi=-20, miring=4, badan=0.55, dorong=0.06)}])

    # ---------- Babak 5: Kabur ke rumah sakit ----------
    akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="kelabu", ekspresi={"raka": "takut", "nara": "takut", "dodi": "takut"})
    zombie_naik = [aktor("zombie1", (3, -1), "zombie", "zombie", y=0, ke=[5.5, -1.5]),
                   aktor("zombie2", (2, -4), "zombie", "zombie", y=0, ke=[5.6, -3.5]),
                   aktor("pakrt", (1, -7), "zombie", "zombie", y=0, ke=[5.4, -5.5]),
                   aktor("zombie3", (0, 2), "zombie", "zombie", y=0, ke=[5.5, 1])]
    adegan("zombie-berkumpul", 5, bingkai(pilih(akt, "raka", "nara", "dodi"), 150, miring=20, badan=0.8, dorong=0.05),
           akt + zombie_naik, teks="Mereka mencium bau kita. Kita harus pergi *sebelum tengah malam.*", pembicara="KELABU", tandon=True,
           sfx=[{"detik": 0, "jenis": "gerombolan"}, {"detik": 1.5, "jenis": "erang2"}], musik="tegang",
           # Narasi "zombie memanjat dinding": high angle ke zombie di bawah atap
           shot=[{"detik": "n", "kamera": bingkai(akt, 60, miring=30, tambah=[(4.5, 0.5, -1.5), (4.5, 0.5, 1.5)]) | {"guncang": 0.15}}])
    akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="nara", aksi={"nara": "tunjuk"})
    for x in akt:
        x["hadap"] = arah(x["dari"], (-6, -62))  # semua menatap rumah sakit di kejauhan
    # Kamera di belakang rombongan, rumah sakit terlihat jauh di depan
    adegan("rumah-sakit", 5, {"dari": [15, 16, 9], "ke": [14.6, 16.2, 8.2], "lihat": [4, 9.6, -16]}, akt,
           teks="Ada tempat aman. *Rumah sakit kota,* di seberang jembatan.", pembicara="NARA", tandon=True,
           shot=[{"detik": "n", "kamera": {"dari": [12, 13.5, -6], "ke": [10.5, 13.2, -12], "lihat": [-6, 9, -62]}}])
    akt = grup("raka", "nara", "mochi", "dodi", "kelabu", bicara="raka", ekspresi={"raka": "takut", "nara": "datar"})
    adegan("ibu", 4, depan(cari(akt, "raka"), semua=akt, sisi=20, miring=6, badan=0.6, dorong=0.14), akt,
           teks="Rumah sakit... *Ibu kerja di sana!*", pembicara="RAKA", suaraDetik=0.3, sfx=[{"detik": 0, "jenis": "ding"}])

    # Menyeberang papan satu per satu (berjalan menghadap ke depan, jarak antartokoh tetap)
    akt = [aktor("nara", (10, -4.6), "jalan", "takut", ke=[10, -15.0], selesai=4.2),
           aktor("raka", (10, -3.0), "jalan", "takut", ke=[10, -13.4], tunda=0.7, selesai=4.9),
           aktor("mochi", (10, -1.6), "jalan", "datar", ke=[10, -11.8], tunda=1.4, selesai=5.6),
           aktor("dodi", (10, -0.2), "diam", "takut", 180),
           aktor("kelabu", KELABU, "terbang", "sakti", y=Y_KOTAK, yKe=Y_KOTAK, ke=list(R3_KELABU), tunda=0.5, selesai=4.5)]
    lacak = {"dari": [25, 15.5, -3], "ke": [25, 15, -11], "lihat": [10, 9.2, -7.5], "lihatKe": [10, 9.2, -13.5]}
    adegan("menyeberang", 6, {"dari": lacak["dari"], "ke": [25, 15.3, -6], "lihat": lacak["lihat"], "lihatKe": [10, 9.2, -9.7]}, akt,
           teks="Kami menyeberang satu per satu. *Jangan lihat ke bawah.*", papan=True, musik="tegang",
           sfx=[{"detik": 0, "jenis": "tick"}] + langkah(akt[:2]) + langkah(akt[2:3], 0.24) + kepak(akt[4], 0, 1.6, 0.35),
           # "Jangan lihat ke bawah": sudut pandang dari papan ke jalan jauh di bawah, lalu kembali mengikuti rombongan
           shot=[{"detik": 2.3, "kamera": {"dari": [24, 22, -2], "ke": [23.2, 22.6, -4.5], "lihat": [10, 2.5, -10.5], "lihatKe": [10, 4, -12.5]}}])
    akt = [aktor("dodi", (10, -8.4), "tergelincir", "takut", 180),
           aktor("raka", (10, -10.4), "panik", "kaget", 0, bicara=True),
           aktor("nara", R3_NARA, "diam", "takut", arah(R3_NARA, (10, -9))),
           aktor("mochi", R3_MOCHI, "diam", "datar", arah(R3_MOCHI, (10, -9))),
           aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, (10, -9)), y=Y_KOTAK)]
    adegan("dodi-tergelincir", 5, bingkai(akt[:2], 90, miring=-3) | {"guncang": 0.3}, akt,
           teks="DODI! *Pegang tanganku!*", pembicara="RAKA", papan=True, transisi="kilat",
           sfx=[{"detik": 0, "jenis": "pecah"}, {"detik": 0.2, "jenis": "whoosh"}], musik="kejar",
           shot=[{"detik": 1.4, "kamera": depan(akt[1], semua=akt, sisi=30, miring=10, badan=0.6) | {"guncang": 0.12}},
                 {"detik": "n", "kamera": bingkai(akt[:2], 90, miring=12)}])
    akt = [aktor("dodi", R3_DODI, "diam", "senang", arah(R3_DODI, R3_RAKA), bicara=True),
           aktor("raka", R3_RAKA, "diam", "senang", arah(R3_RAKA, R3_DODI)),
           aktor("nara", R3_NARA, "diam", "datar", arah(R3_NARA, R3_DODI)),
           aktor("mochi", R3_MOCHI, "diam", "curiga", arah(R3_MOCHI, R3_DODI)),
           aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, R3_DODI), y=Y_KOTAK)]
    d_dodi, d_nar = durasi_suara("tangan-dingin"), durasi_suara("tangan-dingin-narasi")
    m_dingin = round(d_dodi + 0.1 + 0.7, 1)  # jeda hening sebelum narasi yang menegangkan
    # Saat narasi: Raka menatap tangannya, senyum hilang
    akt[1]["ganti"] = {"detik": m_dingin - 0.3, "ekspresi": "takut", "aksi": "lihatTangan"}
    dingin = adegan("tangan-dingin", 6, bingkai(akt[:2], 20, miring=10, dorong=0.1), akt,
                    teks="Makasih, bro! *Utang nyawa* nih.", pembicara="DODI", papan=True, sfx=[{"detik": 0, "jenis": "pop"}],
                    shot=[{"detik": m_dingin - 0.3, "kamera": depan(akt[1], semua=akt, sisi=-20, miring=14, badan=0.8, dorong=0.06)}])
    dingin["narasi"] = {"teks": "Tapi waktu aku pegang tangannya... tangannya *dingin sekali.*", "detik": m_dingin}
    if d_nar:
        dingin["narasi"]["suara"] = "suara/episode2/tangan-dingin-narasi.wav"
        dingin["detik"] = max(dingin["detik"], round(m_dingin + d_nar + 0.8, 1))
    MATA = [-3, 1.6, -15]
    akt = [aktor("kelabu", R3_KELABU, "diam", "sakti", -90, y=Y_KOTAK, bicara=True)]
    for t, p in (("raka", R3_RAKA), ("dodi", R3_DODI), ("nara", R3_NARA), ("mochi", R3_MOCHI)):
        akt.append(aktor(t, p, "diam", "datar" if t != "mochi" else "curiga", -90, ganti={"detik": 1.0, "ekspresi": "takut"}))
    cari(akt, "dodi")["ganti"] = {"detik": 1.0, "ekspresi": "datar"}  # hanya Dodi yang tidak takut
    adegan("mata-merah", 5, bingkai(akt, 75, miring=24, tambah=[tuple(MATA)]) | {"guncang": 0.1}, akt,
           teks="Awas... *ada yang mengikuti kita.*", pembicara="KELABU", papan=True, mataMerah=MATA, suaraDetik=0.6,
           sfx=[{"detik": 0, "jenis": "riser"}, {"detik": mulai_narasi("mata-merah", 0.6), "jenis": "erang3"}], musik="tegang", ekor=1.6,
           # Narasi "mata merah": extreme close-up sepasang mata di kegelapan, lalu wajah-wajah yang ketakutan
           shot=[{"detik": "n", "kamera": {"dari": [-0.6, 2.4, -10.4], "ke": [-1.6, 2.0, -12.4], "lihat": MATA}},
                 {"detik": f"n+{durasi_suara('narasi-mata-merah'):.2f}", "kamera": bingkai(pilih(akt, "raka", "dodi", "nara"), -70, miring=6, badan=0.6, dorong=0.05)}])

    # (penutup lama)
    adegan("bersambung", 7, {"dari": [0, 8, 18], "ke": [0, 11, 24], "lihat": [0, 3, -10]},
           [aktor(t, p, "diam", "datar", -150) for t, p in (("nara", R3_NARA), ("raka", R3_RAKA), ("dodi", R3_DODI))] + ZOMBIE_JALAN,
           akhir=True, mataMerah=MATA, papan=True,
           tanya="Siapa yang *mengikuti* mereka? Kenapa tangan Dodi *dingin?*\nTulis tebakanmu di *komentar!*",
           sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 1.2, "jenis": "ding"}], musik="tegang")



ep = {"judulSerial": "KOTA ZOMBIE", "part": 2, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "adegan": A}
with open("src/serial/episode2.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
