"""Membangun src/serial/episode4.json (KOTA ZOMBIE Part 4: "Yang Mengikuti dari Belakang").

Naskah: naskah/kota-zombie-part4.md (FINAL v1). Dibangun adegan per adegan; tiap adegan diperiksa pengguna
sebelum adegan berikutnya ditambahkan. Mesin, kamera, dan aturan penataan sama dengan Part 3 (scripts/episode3.py).
Pemakaian: python3 scripts/episode4.py
"""
import json
import math
import os
import wave

import numpy as np

from kamera import bingkai

SUARA = "public/suara/episode4"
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
# Atap ketiga (platform x=10, z=-16) — posisi akhir Part 3 (adegan mata-dodi) = posisi awal Part 4
R3_KELABU = (11.8, -18.2)
AKHIR_P3 = {"nara": (8.6, -19.0), "raka": (9.4, -18.2), "dodi": (10.6, -17.0), "mochi": (11.0, -15.5)}
RS = (-6, -62)  # rumah sakit (arah tujuan)
# Adegan 1: Mochi memutari Dodi lalu berhenti di samping kaki Raka
MOCHI_LEWAT, MOCHI_RAKA = (9.6, -16.2), (8.0, -17.0)
# Nara maju ke tepi atap (memeriksa jalan turun) supaya rombongan tidak berdesakan
NARA_TEPI = (7.3, -19.2)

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
        if a["aksi"] in ("jalan", "lari") and "ke" in a and not a.get("diangkut"):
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
            (8.2, -4.4, 1.15, 8.0, 11.5),
            # mobil boks di mulut gang (Latar.tsx MOBIL: x 14,95, z -45,6, 3,4 x 2,0, tinggi 3,4)
            (14.1, -45.6, 1.0, 0.0, 3.4), (15.8, -45.6, 1.0, 0.0, 3.4)]
PLATFORM = [(-10, 2), (10, -2), (10, -16)]
KLIP_LAYAR = False  # diaktifkan mulai adegan 8 agar adegan yang sudah disetujui tidak berubah


def _kotak_layar(cam, lihat, cx, cz, r, ya, yb):
    from kamera import _proyeksi
    T = np.array([(cx + dx, yy, cz + dz) for dx in (-r, r) for dz in (-r, r) for yy in (ya, yb)], float)
    xs, ys, zc = _proyeksi(T, np.array(cam, float), np.array(lihat, float))
    return xs.min(), xs.max(), ys.min(), ys.max(), zc.min()


def _terhalang(k, target, semua, wajah=False):
    """True bila tokoh target tertutup (di layar) oleh tokoh lain/benda yang lebih dekat ke kamera, atau gedung."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(target["tokoh"], UKURAN_ORANG)
    h *= 0.62 if target.get("aksi") == "jongkok" else 1
    y0 = target.get("y", Y)
    # Kotak tempat target berdiri tidak dihitung sebagai penghalang
    benda = [(ox, oz, r, ya, yb) for ox, oz, r, ya, yb in HALANGAN
             if (ox - target["dari"][0]) ** 2 + (oz - target["dari"][1]) ** 2 > 1.0]
    for o in semua:
        if o is target:
            continue
        ow, oh = UKURAN.get(o["tokoh"], UKURAN_ORANG)
        oh *= 0.62 if o.get("aksi") == "jongkok" else 1
        for px, pz in {tuple(o["dari"]), tuple(o.get("ke", o["dari"]))}:
            # adegan 8 dst.: lebar penghalang mendekati lebar badan voxel (0,5), bukan kotak 0,8 yang terlalu longgar
            benda.append((px, pz, ow * (0.65 if KLIP_LAYAR else 1), o.get("y", Y), o.get("y", Y) + oh))
    cam = k["dari"]
    if any(abs(cam[0] - px) < 3.4 and abs(cam[2] - pz) < 3.9 and cam[1] < 8.2 for px, pz in PLATFORM):
        return True
    for ujung in {tuple(target["dari"]), tuple(target.get("ke", target["dari"]))}:
        x0, x1, y0s, y1, zt = _kotak_layar(cam, k["lihat"], ujung[0], ujung[1], lw * 0.8, y0 + h * (0.62 if wajah else 0.3), y0 + h)
        if KLIP_LAYAR:  # hanya bagian target yang ada di layar yang dihitung (adegan 8 dst.)
            x0, x1, y0s, y1 = max(x0, -1), min(x1, 1), max(y0s, -1), min(y1, 1)
            if x1 <= x0 or y1 <= y0s:
                continue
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


def depan(a, sisi=0, semua=(), miring=6, wajah=False, **kw):
    """Kamera di depan tokoh `a` (sisi = geser sudut, derajat) untuk medium/close-up/reaction shot.
    Sudut digeser otomatis bila pandangan tertutup tokoh lain, tandon/kotak, atau gedung."""
    dasar = a.get("hadap", 0) + sisi
    # Utamakan geser ke samping dulu; kamera tinggi (wajah jadi tak terlihat) hanya sebagai pilihan terakhir
    for off, tm in [(o, t) for t in (0, 6) for o in (0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80)] + \
                   [(o, t) for t in (12, 18) for o in (0, 20, -20, 40, -40, 60, -60)]:
        if True:
            k = bingkai([a], dasar + off, miring=miring + tm, **kw)
            lantai = Y if a.get("y", Y) >= Y else a.get("y", 0)
            if k["dari"][1] < lantai + 1.3 or k["ke"][1] < lantai + 1.3:
                continue
            if not _terhalang(k, a, semua, wajah) and not _terhalang(k | {"dari": k["ke"]}, a, semua, wajah):
                return k
    print("PERINGATAN: shot terhalang untuk", a["tokoh"], "di adegan ke-", len(A) + 1)
    return bingkai([a], dasar, miring=miring + 16, **kw)


def lebar(target, semua, sudut_list, **kw):
    """Shot lebar/establishing: sudut pertama dari daftar yang membuat SEMUA tokoh target terlihat (tidak terhalang)."""
    for sd in sudut_list:
        k = bingkai(target, sd, **kw)
        if all(not _terhalang(k, t, [o for o in semua if o is not t]) and
               not _terhalang(k | {"dari": k["ke"]}, t, [o for o in semua if o is not t]) for t in target):
            return k
    print("PERINGATAN: shot lebar terhalang di adegan ke-", len(A) + 1)
    return bingkai(target, sudut_list[0], **kw)


def dekat(a, semua=(), jarak=(4.0, 5.0, 6.0), naik=(0.6, 1.4, 2.2), maks_sisi=75, dorong=0.1, lihat_naik=None, x_rentang=None):
    """Close/medium shot di ruang sempit: kamera di lingkaran sekitar tokoh `a`, menatap wajahnya.
    Dipilih sudut paling dekat ke depan wajah yang wajahnya tidak terhalang dan kameranya tidak menempel tokoh lain."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(a["tokoh"], UKURAN_ORANG)
    y0 = a.get("y", Y)
    wajah_y = y0 + h * 0.8
    ly = wajah_y if lihat_naik is None else y0 + lihat_naik
    x0, z0 = a["dari"]
    calon = []
    for off in sorted(range(-maks_sisi, maks_sisi + 1, 5), key=abs):
        for r in jarak:
            for dy in naik:
                sd = math.radians(a.get("hadap", 0) + off)
                cx, cz = x0 + math.sin(sd) * r, z0 + math.cos(sd) * r
                cy = wajah_y + dy
                if any(math.hypot(cx - o["dari"][0], cz - o["dari"][1]) < 1.3 for o in semua if o is not a):
                    continue
                if x_rentang and not x_rentang[0] <= cx <= x_rentang[1]:  # mis. di dalam gang: kamera tidak menembus dinding
                    continue
                ux, uz = (x0 - cx) / r, (z0 - cz) / r
                k = {"dari": [round(cx, 2), round(cy, 2), round(cz, 2)],
                     "ke": [round(cx + ux * r * dorong, 2), round(cy, 2), round(cz + uz * r * dorong, 2)],
                     "lihat": [x0, round(ly, 2), z0]}
                if not _terhalang(k, a, semua, True) and not _terhalang(k | {"dari": k["ke"]}, a, semua, True):
                    return k
    print("PERINGATAN: shot terhalang untuk", a["tokoh"], "di adegan ke-", len(A) + 1)
    return bingkai([a], a.get("hadap", 0), miring=20)


def keliling(a, off, r, naik, dorong=0.1, lihat_y=None):
    """Kamera eksplisit di sekitar tokoh: `off` derajat dari arah hadapnya, jarak r, setinggi wajah + naik."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(a["tokoh"], UKURAN_ORANG)
    h *= 0.62 if a.get("aksi") == "jongkok" else 1
    wy = a.get("y", Y) + h * 0.8
    sd = math.radians(a.get("hadap", 0) + off)
    x0, z0 = a["dari"]
    cx, cz = x0 + math.sin(sd) * r, z0 + math.cos(sd) * r
    ux, uz = -math.sin(sd), -math.cos(sd)
    return {"dari": [round(cx, 2), round(wy + naik, 2), round(cz, 2)],
            "ke": [round(cx + ux * r * dorong, 2), round(wy + naik, 2), round(cz + uz * r * dorong, 2)],
            "lihat": [x0, round(wy if lihat_y is None else lihat_y, 2), z0]}


def pov(dari, ke, y_kam, y_lihat, mundur=1.0, samping=0.0, dorong=0.12):
    """Kamera eksplisit dari dekat titik `dari` menatap titik `ke` (POV/over-the-shoulder/shot rendah).
    mundur = jarak ke belakang dari `dari` (menjauhi `ke`), samping = geser tegak lurus (positif = kanan)."""
    dx, dz = ke[0] - dari[0], ke[1] - dari[1]
    n = math.hypot(dx, dz) or 1
    ux, uz = dx / n, dz / n
    px, pz = -uz, ux
    cx, cz = dari[0] - ux * mundur + px * samping, dari[1] - uz * mundur + pz * samping
    return {"dari": [round(cx, 2), y_kam, round(cz, 2)],
            "ke": [round(cx + ux * dorong, 2), y_kam, round(cz + uz * dorong, 2)],
            "lihat": [ke[0], y_lihat, ke[1]]}


def cari(akt_, nama):
    return next(x for x in akt_ if x["tokoh"] == nama)


# Narasi pembawa cerita setelah dialog tiap adegan (suara: public/suara/episode4/narasi-<id>.wav)
NARASI = {}  # diisi di bawah
NARASI_HAL = {}  # narasi panjang dipecah per halaman (maks 2 baris): [(teks, detik sejak narasi mulai)]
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
    sid = kw.pop("sid", id_)  # file suara dialog (bisa memakai ulang suara lama)
    nid = kw.pop("nid", f"narasi-{id_}")  # file suara narasi
    balas = kw.pop("balas", [])  # balasan tokoh lain: [{"tokoh", "pembicara", "sid", "teks", "jeda" | "detik"}]
    a.update(kw)
    d = durasi_suara(sid)
    akhir_suara = 0.0
    if d:
        a["suara"] = f"suara/episode4/{sid}.wav"
        a["detik"] = max(detik, round(d + a.get("suaraDetik", 0.1) + 0.7, 1))
        akhir_suara = a.get("suaraDetik", 0.1) + d
        if any(x.get("bicara") for x in aktor_):
            a["mulut"] = amplop(sid)
    if balas:
        a["balas"] = []
        for b in balas:
            mulai = b["detik"] if "detik" in b else round(akhir_suara + b.get("jeda", 0.35), 2)
            db = durasi_suara(b["sid"])
            assert db, f"suara balasan {b['sid']} belum ada"
            a["balas"].append({"tokoh": b["tokoh"], "pembicara": b["pembicara"], "teks": b["teks"],
                               "suara": f"suara/episode4/{b['sid']}.wav", "detik": mulai, "mulut": amplop(b["sid"])})
            akhir_suara = mulai + db
        a["detik"] = max(a["detik"], round(akhir_suara + 0.7, 1))
    dn = durasi_suara(nid)
    narasi_mulai = kw.get("narasiMulai")
    a.pop("narasiMulai", None)
    if id_ in NARASI and dn:
        m = narasi_mulai if narasi_mulai is not None else mulai_narasi(sid, a.get("suaraDetik", 0.1))
        if balas:
            if narasi_mulai is not None and m < akhir_suara + 0.25:
                print(f"PERINGATAN: narasi {id_} menumpuk balasan ({m} < {akhir_suara + 0.25:.2f})")
            m = max(m, round(akhir_suara + JEDA_NARASI, 1))
        a["narasi"] = {"teks": NARASI[id_], "detik": m, "suara": f"suara/episode4/{nid}.wav"}
        if id_ in NARASI_HAL:
            a["narasi"]["halaman"] = [{"teks": t, "detik": round(m + d, 2)} for t, d in NARASI_HAL[id_]]
        a["detik"] = round(m + dn + ekor, 1)
    for i, bl in enumerate(a.get("balas", [])):  # subtitle balasan tampil sampai balasan berikutnya / narasi / akhir adegan
        nxt = a["balas"][i + 1]["detik"] if i + 1 < len(a["balas"]) else a["narasi"]["detik"] if "narasi" in a else a["detik"]
        bl["sampai"] = round(min(nxt - 0.05, bl["detik"] + durasi_suara(bl["suara"].split("/")[-1][:-4]) + 0.35), 2)
    for sh in a.get("shot", []):
        if isinstance(sh["detik"], str):
            sh["detik"] = round(a["narasi"]["detik"] + float(sh["detik"][1:] or 0), 2) if "narasi" in a else None
    a["shot"] = [sh for sh in a.get("shot", []) if sh["detik"] is not None and sh["detik"] < a["detik"] - 0.3]
    if not a["shot"]:
        a.pop("shot")
    A.append(a)
    return a


def pilih(akt, *nama):
    return [x for x in akt if x["tokoh"] in nama]




def m_n(sid, sd=0.1):
    """Detik mulai narasi bila dialognya memakai file suara `sid`."""
    return round(sd + durasi_suara(sid) + JEDA_NARASI, 1)


def hadapkan(akt_, target, kecuali=()):
    for x in akt_:
        if x["tokoh"] not in kecuali:
            x["hadap"] = arah(x["dari"], target)


NARASI.update({
    "pembuka-raka": "Aku tidak mau percaya. *Tidak pada temanku sendiri.*",
})

# ================= ADEGAN 0 — KILAS BALIK AKHIR PART 3 =================
# Penonton baru perlu tahu kenapa Mochi panik: Dodi tergelincir & tangannya dingin, lalu mata merah yang
# hanya dilihat Mochi (pementasan sama dengan Part 3: dodi-tergelincir & mata-dodi, posisi identik).
NARASI.update({
    "rekap": "*Sebelumnya...* Dodi hampir jatuh dari papan. Aku berhasil menangkap tangannya. Tapi tangannya... *dingin sekali.*",
    "lihat-merah": "Aku tidak melihatnya. Tapi Mochi... *melihat semuanya.*",
})
# Halaman subtitle mengikuti jeda ucapan pada file suara (dicek dengan deteksi hening)
NARASI_HAL.update({
    "rekap": [("*Sebelumnya...* Dodi hampir jatuh dari papan.", 0), ("Aku berhasil menangkap tangannya.", 2.95),
              ("Tapi tangannya... *dingin sekali.*", 5.1)],
    "lihat-merah": [("Aku tidak melihatnya.", 0), ("Tapi Mochi... *melihat semuanya.*", 2.05)],
})
Y_KOTAK = 9.2
kelabu = lambda h: aktor("kelabu", R3_KELABU, "diam", "sakti", h, y=Y_KOTAK)
DODI_PAPAN, RAKA_PAPAN, DODI_G = (10, -8.3), (10, -10.4), (10, -8.25)
TIBA_NARA, TIBA_MOCHI = (10, -15.6), (10, -13.6)  # titik tiba di atap ketiga (Part 3)
# selaras narasi: tergelincir saat "Dodi hampir jatuh", digenggam saat "menangkap tangannya"
GELINCIR, RAIH = 1.6, 3.4
dodi0 = aktor("dodi", DODI_PAPAN, "goyah", "takut", 180, ganti={"detik": GELINCIR, "ekspresi": "takut", "aksi": "tergelincir"})
dodi0["ganti2"] = {"detik": RAIH + 0.3, "ekspresi": "datar", "aksi": "raih"}  # wajah Dodi mendadak kosong saat digenggam
raka0 = aktor("raka", RAKA_PAPAN, "diam", "takut", 0, ganti={"detik": GELINCIR, "ekspresi": "kaget", "aksi": "panik"})
raka0["ganti2"] = {"detik": RAIH, "ekspresi": "kaget", "aksi": "raih"}
akt = [dodi0, raka0, aktor("nara", TIBA_NARA, "diam", "takut", arah(TIBA_NARA, (10, -9))),
       aktor("mochi", TIBA_MOCHI, "diam", "datar", arah(TIBA_MOCHI, (10, -9))), kelabu(arah(R3_KELABU, (10, -9)))]
adegan("rekap", 6, bingkai(akt[:1], 90, miring=6, badan=0.9, dorong=0.05), akt,
       judul="KOTA ZOMBIE\n*PART 4*", judulSampai=2.2, papan=True, papanGoyang=[0.5, GELINCIR], musik="misteri", ekor=0.7,
       sfx=[{"detik": 0.5, "jenis": "tick"}, {"detik": GELINCIR, "jenis": "pecah"}, {"detik": GELINCIR + 0.05, "jenis": "whoosh"}],
       # oleng -> lebar terguncang saat tergelincir -> Raka meraih -> wajah Dodi yang kosong ("dingin sekali")
       shot=[{"detik": GELINCIR, "kamera": bingkai(akt[:2], 90, miring=-3) | {"guncang": 0.3}},
             {"detik": RAIH - 0.2, "kamera": depan(raka0, semua=akt, sisi=30, miring=10, badan=0.6) | {"guncang": 0.1}},
             {"detik": "n+5.2",  # "Tapi tangannya... dingin sekali."
              "kamera": dekat(dodi0, akt, jarak=(4.5, 5.5), naik=(0.6, 1.2), dorong=0.05)}])

# 0b. Atap ketiga: Mochi menoleh, Dodi menatapnya, mata merah menyala sesaat. Raka & Nara membelakangi.
P = dict(AKHIR_P3)
MERAH = (2.4, 3.2)
dodi_m = aktor("dodi", P["dodi"], "diam", "datar", arah(P["dodi"], P["mochi"]), mataMerah=list(MERAH))
# Mochi menatap Dodi, 'dicurangi' 40° ke arah kamera supaya wajahnya terbaca (≈ arah lari Mochi di awal adegan 1)
MOCHI_HADAP0 = arah(P["mochi"], P["dodi"]) + 40
mochi_m = aktor("mochi", (11.2, -15.0), "jalan", "datar", ke=list(P["mochi"]), selesai=1.0, hadap=MOCHI_HADAP0,
                ganti={"detik": 1.3, "ekspresi": "curiga"})
mochi_m["ganti2"] = {"detik": MERAH[1] + 0.05, "ekspresi": "takut"}
akt = [dodi_m, mochi_m, aktor("raka", P["raka"], "diam", "datar", arah(P["raka"], RS)),
       aktor("nara", P["nara"], "diam", "datar", arah(P["nara"], RS)), kelabu(arah(R3_KELABU, RS))]
mochi_diam = mochi_m | {"dari": list(P["mochi"])}
akt_d = [mochi_diam if x is mochi_m else x for x in akt]
_muka = [(o, r) for o in (-15, 15, -30, 30, 0) for r in (5.8, 5.0)
         if not _terhalang(k := keliling(mochi_diam, o, r, 1.3, dorong=0.06, lihat_y=8.7), mochi_diam, akt_d, True)
         and not _terhalang(k | {"dari": k["ke"]}, mochi_diam, akt_d, True)]
O_MOCHI, R_MOCHI = _muka[0]
muka_mochi = keliling(mochi_diam, O_MOCHI, R_MOCHI, 1.3, dorong=0.06, lihat_y=8.7)
# shot akhir: sudut sama, kamera menunduk lebih rendah supaya wajah Mochi naik keluar dari area subtitle
muka_mochi2 = keliling(mochi_diam, O_MOCHI, R_MOCHI, 1.3, dorong=0.1, lihat_y=7.9)
adegan("lihat-merah", 5, bingkai([mochi_diam], arah(P["mochi"], P["dodi"]) + 60, miring=10, badan=1.0, dorong=0.05), akt,
       papan=True, musik="misteri", suaraDetik=MERAH[1] + 0.4, ekor=0.8, keluarGelap=0.6, sfx=[{"detik": MERAH[0], "jenis": "detak"}],
       # POV rendah Mochi ke wajah Dodi -> mata merah -> Mochi ketakutan -> lebar: Raka & Nara tidak sadar -> Mochi
       shot=[{"detik": 1.9, "kamera": depan(dodi_m, semua=akt, sisi=0, miring=-8, badan=0.5, dorong=0.06)},
             {"detik": MERAH[1] + 0.05, "kamera": muka_mochi},
             {"detik": "n", "kamera": bingkai(akt[:4], arah(P["dodi"], P["mochi"]) + 40, miring=14, dorong=0.04)},
             {"detik": "n+2.05",  # "Tapi Mochi... melihat semuanya."
              "kamera": muka_mochi2}])

# ================= ADEGAN 1 — PEMBUKA: ATAP KETIGA =================
P = dict(AKHIR_P3)

# 1a. Mochi berlari kecil memutari Dodi, berhenti di kaki Raka, menarik celananya, lalu berbisik.
#     Nara melangkah ke tepi atap memeriksa jalan turun (motivasi adegan 3).
LARI = (0.4, 2.2)
# Mochi menatap Raka, sedikit 'dicurangi' ke arah kamera supaya wajahnya terbaca
MOCHI_HADAP = arah(MOCHI_RAKA, AKHIR_P3["raka"]) - 50
TARIK = 2.3
mochi = aktor("mochi", P["mochi"], "lari", "takut", ke=list(MOCHI_RAKA), lewat=list(MOCHI_LEWAT),
              tunda=LARI[0], selesai=LARI[1], hadap=MOCHI_HADAP, bicara=True,
              ganti={"detik": TARIK, "ekspresi": "takut", "aksi": "colek"})
nara = aktor("nara", P["nara"], "jalan", "datar", ke=list(NARA_TEPI), tunda=0.5, selesai=2.6, hadap=arah(NARA_TEPI, RS))
raka = aktor("raka", P["raka"], "diam", "datar", arah(P["raka"], RS))
raka["ganti"] = {"detik": TARIK + 0.2, "ekspresi": "kaget"}
akt = [mochi, raka, aktor("dodi", P["dodi"], "diam", "datar", arah(P["dodi"], P["mochi"])), nara, kelabu(arah(R3_KELABU, RS))]
mochi_akhir = mochi | {"dari": list(MOCHI_RAKA)}
adegan("pembuka", 6.7,
       # Tracking samping (±9 unit) mengikuti Mochi berlari melewati kaki Dodi menuju Raka
       {"dari": [0.4, 11.8, -15.4], "ke": [0.7, 11.7, -16.4], "lihat": [11.0, 10.5, -15.5], "lihatKe": [8.0, 10.5, -17.0]},
       akt, teks="Raka! Matanya *merah!* Aku lihat *sendiri!*", pembicara="MOCHI", suaraDetik=2.5,
       papan=True, musik="tegang", transisi="gelap",  # kembali dari kilas balik: pudar lewat hitam
       sfx=langkah([mochi], 0.2) + langkah([nara]) + [{"detik": TARIK, "jenis": "pop"}],
       # Mochi bicara: 3/4 dari sisi kota (sisi garis aksi Mochi–Raka yang dipakai di seluruh adegan 1)
       shot=[{"detik": 2.3, "kamera": keliling(mochi_akhir, -25, 5.8, 1.3, dorong=0.06, lihat_y=8.7)}])

# 1b. Raka menunduk ke Mochi: "Kamu capek." Dodi menoleh, tersenyum kecil dan ramah. Mochi kembali curiga.
mochi_b = aktor("mochi", MOCHI_RAKA, "diam", "takut", MOCHI_HADAP)
raka_b = aktor("raka", P["raka"], "diam", "datar", arah(P["raka"], MOCHI_RAKA), bicara=True)
dodi_b = aktor("dodi", P["dodi"], "diam", "datar", -80)
akt = [raka_b, mochi_b, dodi_b, aktor("nara", NARA_TEPI, "diam", "datar", arah(NARA_TEPI, RS)), kelabu(arah(R3_KELABU, RS))]
BALAS1 = round(0.1 + durasi_suara("pembuka-raka") + 0.3, 2)    # Mochi langsung menyanggah
n1 = round(BALAS1 + durasi_suara("pembuka-raka-balas") + JEDA_NARASI, 1)
mochi_b["ekspresi"] = "takut"
dodi_b["ganti"] = {"detik": n1 + 0.4, "ekspresi": "senang"}
mochi_b["ganti"] = {"detik": BALAS1, "ekspresi": "marah"}
mochi_b["ganti2"] = {"detik": n1 + 2.0, "ekspresi": "curiga"}
adegan("pembuka-raka", 4, dekat(raka_b, akt, jarak=(4.5, 5.5), naik=(0.2, 0.8, 1.4)), akt,
       teks="Kamu capek, *Mochi.*", pembicara="RAKA", papan=True, musik="misteri", ekor=0.8,
       balas=[{"tokoh": "mochi", "pembicara": "MOCHI", "sid": "pembuka-raka-balas", "teks": "Aku *nggak* capek! Aku lihat *sendiri,* Raka!", "detik": BALAS1}],
       shot=[{"detik": round(BALAS1 - 0.1, 2), "kamera": keliling(mochi_b, -25, 5.8, 1.3, dorong=0.06, lihat_y=8.7)},
             {"detik": "n", "kamera": dekat(dodi_b, akt, jarak=(5.0, 6.0))},
             {"detik": "n+1.8", "kamera": keliling(mochi_b, -25, 5.8, 1.3, dorong=0.06, lihat_y=8.7)}])

# ================= ADEGAN 2 — RAKA MEMBELA DODI =================
NARASI.update({"raka-membela": "Mochi tidak membantah lagi. Tapi matanya *tidak pernah lepas dari Dodi.*"})
NARASI_HAL.update({"raka-membela": [("Mochi tidak membantah lagi.", 0), ("Tapi matanya *tidak pernah lepas dari Dodi.*", 1.75)]})
# Posisi = akhir adegan 1b. Mochi berbalik menghadap Raka yang berjongkok di depannya.
MOCHI_KE_RAKA = arah(MOCHI_RAKA, P["raka"])
KEPALA_MOCHI = (MOCHI_RAKA[0] + 0.55 * math.sin(math.radians(MOCHI_KE_RAKA)),
                MOCHI_RAKA[1] + 0.55 * math.cos(math.radians(MOCHI_KE_RAKA)))


def hadap_elus(pos, sasaran, samping=0.86):
    """Arah hadap supaya tangan kanan (bahu di x lokal +0.86) jatuh tepat di atas `sasaran`."""
    terbaik = None
    for h in range(-180, 180):
        r = math.radians(h)
        # titik lokal (samping, maju) -> dunia; maju dipilih sebagai jarak sisa
        lx = (sasaran[0] - pos[0]) * math.cos(r) - (sasaran[1] - pos[1]) * math.sin(r)
        if terbaik is None or abs(lx - samping) < terbaik[0]:
            maju = (sasaran[0] - pos[0]) * math.sin(r) + (sasaran[1] - pos[1]) * math.cos(r)
            if maju > 0:
                terbaik = (abs(lx - samping), h, maju)
    return terbaik[1], round(terbaik[2], 2)


RAKA_ELUS, JANGKAU = hadap_elus(P["raka"], KEPALA_MOCHI)
JONGKOK_MAJU = round(max(0.0, JANGKAU - 1.0), 2)  # jangkauan tangan saat berjongkok ±1,0 dari pusat badan
print("adegan 2: hadap Raka", RAKA_ELUS, "jangkau", JANGKAU, "maju", JONGKOK_MAJU)
SD2 = 0.8  # Raka bicara setelah selesai berjongkok
d_rm = durasi_suara("raka-membela")
ELUS = round(SD2 + d_rm + 0.5, 2)          # selesai bicara -> jeda -> mengelus
PALING = round(SD2 + d_rm + 0.2, 2)        # Mochi menunduk & memalingkan muka (ke arah Dodi)
BERDIRI = round(ELUS + 1.7, 2)
raka2 = aktor("raka", P["raka"], "jongkok", "datar", arah(P["raka"], MOCHI_RAKA), bicara=True, jongkokMaju=JONGKOK_MAJU,
              putarKe={"detik": ELUS - 0.5, "hadap": RAKA_ELUS},
              ganti={"detik": ELUS, "ekspresi": "senang", "aksi": "elus"})
raka2["ganti2"] = {"detik": BERDIRI, "ekspresi": "datar", "aksi": "berdiri"}
mochi2 = aktor("mochi", MOCHI_RAKA, "diam", "curiga", MOCHI_HADAP, putarKe={"detik": 0.3, "hadap": MOCHI_KE_RAKA},
               paling=arah(MOCHI_RAKA, P["dodi"]) - MOCHI_KE_RAKA,
               ganti={"detik": PALING, "ekspresi": "curiga", "aksi": "paling"})
dodi2 = aktor("dodi", P["dodi"], "diam", "senang", -80)
akt = [raka2, mochi2, dodi2, aktor("nara", NARA_TEPI, "diam", "datar", arah(NARA_TEPI, RS)), kelabu(arah(R3_KELABU, RS))]
# untuk perhitungan kamera: Raka dalam posisi berjongkok (lebih rendah), Mochi sudah menghadap Raka
raka2_k = raka2 | {"hadap": RAKA_ELUS}
mochi2_k = mochi2 | {"hadap": MOCHI_KE_RAKA}
akt_k = [raka2_k, mochi2_k] + akt[2:]
# Shot 1: Raka berjongkok & bicara, kamera mencari sudut wajah Raka yang bersih (Mochi di bawah bingkai depan)
dua_2 = dekat(raka2_k, akt_k, jarak=(5.5, 6.5), naik=(-0.6, 0.2), maks_sisi=70, dorong=0.05, lihat_naik=1.8)
# Shot 2 & 4: wajah Mochi yang berpaling ke arah Dodi
mochi2_p = mochi2 | {"hadap": arah(MOCHI_RAKA, P["dodi"])}
akt_k2 = [mochi2_p if x is mochi2_k else x for x in akt_k]
_m = dekat(mochi2_p, akt_k2, jarak=(4.0, 5.0, 6.0), naik=(0.4, 1.2, 2.0, 2.8), maks_sisi=85, dorong=0.06, lihat_naik=1.0)
# sudut sama, titik lihat diturunkan & dipusatkan ke kepala Mochi: wajah di tengah, di atas area subtitle
muka_mochi_2 = _m | {"lihat": [KEPALA_MOCHI[0], Y + 0.2, KEPALA_MOCHI[1]]}
muka_mochi_2b = muka_mochi_2 | {"ke": [round(muka_mochi_2["dari"][q] + (muka_mochi_2["ke"][q] - muka_mochi_2["dari"][q]) * 2.5, 2) for q in range(3)]}
print("adegan 2 kamera:", dua_2["dari"], muka_mochi_2["dari"])
adegan("raka-membela", 6, dua_2, akt,
       teks="Dia teman *sekelasku.* Aku *kenal* dia.", pembicara="RAKA", suaraDetik=SD2, papan=True, musik="misteri", ekor=1.2,
       # Raka berjongkok & bicara -> Mochi memalingkan muka, tangan Raka mengelus -> sudut pandang Mochi ke Dodi -> Mochi
       shot=[{"detik": PALING, "kamera": muka_mochi_2},
             {"detik": "n+1.75", "kamera": pov(MOCHI_RAKA, P["dodi"], Y + 1.5, Y + 3.2, mundur=1.2, samping=0.7, dorong=0.15)},
             {"detik": "n+3.4", "kamera": muka_mochi_2b}])


# ================= ADEGAN 3 — TURUN DARI ATAP =================
# 3a. Kelabu terbang memeriksa jalan besar (penuh zombie), kembali ke kotak, lalu memutuskan: lewat gang.
#     Posisi = akhir adegan 2 (Raka berdiri menghadap -91, Mochi menghadap Raka, Dodi -80, Nara di tepi barat).
INTAI = (2.5, -31.0)        # titik putar Kelabu di atas jalan besar
TERBANG = (0.5, 4.3)        # detik lepas landas .. mendarat kembali di kotak
SD3 = 4.7                   # Kelabu bicara setelah mendarat
GANG_LIHAT = (15.4, -24.0)  # gang di belakang gedung (sisi timur)
d_ta = durasi_suara("turun-atap")
LEWAT_GANG = SD3 + 1.75     # "...Kita lewat gang." (jeda ucapan di file suara)
kel3 = aktor("kelabu", R3_KELABU, "terbang", "sakti", arah(R3_KELABU, P["raka"]), y=Y_KOTAK, ke=list(R3_KELABU), lewat=list(INTAI),
             tunda=TERBANG[0], selesai=TERBANG[1], bicara=True, putarKe={"detik": LEWAT_GANG - 0.3, "hadap": 90})
lihat_k = lambda pos: [{"detik": 0.6, "hadap": arah(pos, INTAI)}, {"detik": TERBANG[1] - 0.2, "hadap": arah(pos, R3_KELABU)},
                       {"detik": LEWAT_GANG + 0.2, "hadap": arah(pos, (13.2, -15.0))}]
raka3 = aktor("raka", P["raka"], "diam", "datar", -91, putarKe=lihat_k(P["raka"]))
mochi3 = aktor("mochi", MOCHI_RAKA, "diam", "curiga", MOCHI_KE_RAKA, putarKe=lihat_k(MOCHI_RAKA)[:2])
dodi3 = aktor("dodi", P["dodi"], "diam", "datar", -80, putarKe=lihat_k(P["dodi"]))
nara3 = aktor("nara", NARA_TEPI, "diam", "datar", arah(NARA_TEPI, RS), putarKe=lihat_k(NARA_TEPI))
nara3["ganti"] = {"detik": SD3 + 0.6, "ekspresi": "takut"}
zombie3 = [aktor(t, p0, "zombie", "zombie", y=0, ke=p1) for t, p0, p1 in [
    ("zombie1", (-1.6, -27.0), [-1.0, -24.5]), ("zombie2", (1.8, -33.0), [1.4, -30.4]), ("zombie3", (-0.4, -37.5), [0.2, -35.0]),
    ("zombie1", (3.2, -40.0), [2.6, -37.6]), ("zombie2", (-2.8, -43.0), [-2.2, -40.5]), ("zombie3", (0.9, -24.0), [1.6, -21.8])]]
akt = [kel3, raka3, mochi3, dodi3, nara3] + zombie3
kel3_d = kel3 | {"aksi": "diam", "hadap": arah(R3_KELABU, P["raka"])}
akt_d = [kel3_d] + akt[1:5]
nara3_k = nara3 | {"hadap": arah(NARA_TEPI, (13.2, -15.0))}  # Nara sudah menoleh ke arah tangga
adegan("turun-atap", 6, dekat(kel3_d, akt_d, jarak=(4.5, 5.5), naik=(0.0, 0.6, 1.2), dorong=0.05), akt,
       teks="Jalan besar *penuh zombie.* Kita lewat *gang.*", pembicara="KELABU", suaraDetik=SD3, papan=True, gang=True,
       musik="tegang", ekor=0.9,
       sfx=kepak(kel3, 0, TERBANG[1], 0.28) + [{"detik": 1.6, "jenis": "erang"}],
       # Kelabu lepas landas -> lebar di atas jalan besar: zombie di mana-mana -> Kelabu kembali & bicara
       # -> "lewat gang": sudut pandang dari tepi timur ke gang di bawah (establishing gang)
       shot=[{"detik": 1.1, "kamera": {"dari": [9.8, 15.2, -18.5], "ke": [9.4, 15.0, -19.6], "lihat": [1.6, 4.0, -31.0]}},
             {"detik": TERBANG[1] - 0.15, "kamera": dekat(kel3_d, akt_d, jarak=(4.5, 5.5), naik=(0.0, 0.6, 1.2), dorong=0.06)},
             {"detik": LEWAT_GANG, "kamera": {"dari": [13.7, 11.0, -13.0], "ke": [13.9, 10.6, -13.8], "lihat": [15.4, 0.4, -30.0]}},
             {"detik": SD3 + d_ta + 0.15, "kamera": dekat(nara3_k, [nara3_k if x is nara3 else x for x in akt_d], jarak=(4.5, 5.5, 6.5), naik=(0.0, 0.6, 1.2, 1.8), maks_sisi=90, dorong=0.05)}])

def langkah_tangga(a, sampai=None):
    """SFX pijakan di anak tangga besi: tiap akhir langkah turun (sama dengan rumus aksi "panjat" di Serial.tsx)."""
    t0, t1 = a.get("tunda", 0), a["selesai"]
    datar = min(max(1 / 30, t1 - t0 - 0.2), math.hypot(a["ke"][0] - a["dari"][0], a["ke"][1] - a["dari"][1]) / 2)
    n = max(1, round(abs(a["yKe"] - a["y"]) / 0.94))
    return [{"detik": round(t0 + datar + k / n * (t1 - t0 - datar), 2), "jenis": "langkah" if k % 2 else "langkah2"}
            for k in range(1, n + 1) if sampai is None or t0 + datar + k / n * (t1 - t0 - datar) < sampai]


# 3b. Gang: Nara turun duluan lewat tangga besi, Raka menyusul menggendong Mochi, Dodi paling akhir.
#     Kelabu melayang turun ke atas tong sampah. Mochi melompat dari punggung Raka lalu menatap Dodi yang turun.
TANGGA_X, TANGGA_Z = 14.15, -15.0           # titik berdiri di tangga (rel di x 13,53), menghadap dinding (-90)
ATAS = (12.6, -15.0)                        # tepi atap tepat di depan tangga
NARA_GANG, RAKA_GANG, MOCHI_GANG = (16.0, -21.6), (15.0, -19.6), (15.5, -16.3)  # Raka & Nara maju mengawasi gang
KELABU_GANG = (16.9, -19.5)                 # di atas tong sampah (tinggi 1,2)
GENDONG_X, GENDONG_Y = 0.8, 1.9             # Mochi di punggung Raka: di belakang (arah +x saat Raka menghadap -90) & tinggi
TUNGGU = (11.3, -15.0)                       # Raka menunggu giliran di atap, membelakangi tangga
N_TURUN = (0.0, 3.0)                         # Nara: tunda, selesai (sampai tanah)
R_TURUN = (1.6, 5.4)                         # Raka
LOMPAT = 5.55                                # Mochi melompat dari punggung
R_JALAN = (6.1, 7.8)
D_JALAN, D_TURUN = (3.0, 4.1), (5.9, 9.4)    # Dodi maju ke tepi atap, lalu turun
nara_t = aktor("nara", ATAS, "panjat", "datar", -90, ke=[TANGGA_X, TANGGA_Z], yKe=0, tunda=N_TURUN[0], selesai=N_TURUN[1],
               tampil=[0, N_TURUN[1] + 0.1])
nara_g = aktor("nara", (TANGGA_X, TANGGA_Z), "jalan", "datar", 180, y=0, ke=list(NARA_GANG), hadapAwal=-90,
               tunda=N_TURUN[1] + 0.1, selesai=N_TURUN[1] + 2.4, tampil=[N_TURUN[1] + 0.1, 99])
raka_t = aktor("raka", TUNGGU, "panjat", "datar", -90, ke=[TANGGA_X, TANGGA_Z], yKe=0, tunda=R_TURUN[0], selesai=R_TURUN[1],
               tampil=[0, R_JALAN[0]])
mochi_t = aktor("mochi", (TUNGGU[0] + GENDONG_X, TUNGGU[1]), "digendong", "takut", -90, y=Y + GENDONG_Y,
                ke=[TANGGA_X + GENDONG_X, TANGGA_Z], yKe=GENDONG_Y, tunda=R_TURUN[0], selesai=R_TURUN[1], tampil=[0, LOMPAT])
raka_g = aktor("raka", (TANGGA_X, TANGGA_Z), "jalan", "datar", 180, y=0, ke=list(RAKA_GANG), hadapAwal=-90,
               tunda=R_JALAN[0], selesai=R_JALAN[1], tampil=[R_JALAN[0], 99])
MOCHI_KE_TANGGA = arah(MOCHI_GANG, (TANGGA_X, TANGGA_Z))
mochi_g = aktor("mochi", (TANGGA_X + GENDONG_X, TANGGA_Z), "lompatJauh", "datar", MOCHI_KE_TANGGA, y=GENDONG_Y, yKe=0,
                ke=list(MOCHI_GANG), tunda=LOMPAT, selesai=LOMPAT + 0.75, tampil=[LOMPAT, 99],
                putarKe={"detik": LOMPAT + 0.9, "hadap": MOCHI_KE_TANGGA},
                ganti={"detik": D_TURUN[0] + 0.3, "ekspresi": "curiga", "aksi": "lihatAtas"})
dodi_a = aktor("dodi", (11.2, -16.7), "jalan", "datar", -90, ke=[TUNGGU[0], TUNGGU[1]], tunda=D_JALAN[0], selesai=D_JALAN[1],
               hadapAwal=90, tampil=[0, D_TURUN[0]])
dodi_t = aktor("dodi", TUNGGU, "panjat", "datar", -90, ke=[TANGGA_X, TANGGA_Z], yKe=0, tunda=D_TURUN[0], selesai=D_TURUN[1],
               tampil=[D_TURUN[0], 99])
kel_t = aktor("kelabu", R3_KELABU, "terbang", "sakti", 180, y=Y_KOTAK, yKe=1.2, ke=list(KELABU_GANG), tunda=3.2, selesai=4.7)
akt = [nara_t, nara_g, raka_t, mochi_t, raka_g, mochi_g, dodi_a, dodi_t, kel_t]
# kamera: titik target di tanah / di tangga
mochi_gd = mochi_g | {"dari": list(MOCHI_GANG), "y": 0, "aksi": "diam"}
semua_g = [mochi_gd, aktor("dodi", (TANGGA_X, TANGGA_Z), y=0), aktor("raka", RAKA_GANG, y=0), aktor("nara", NARA_GANG, y=0), aktor("kelabu", KELABU_GANG, y=1.2)]
NARASI.update({"turun-tangga": "Untuk pertama kalinya malam itu, *kami meninggalkan atap.*"})
n3 = R_TURUN[1] + 0.25
adegan("turun-tangga", 6, {"dari": [16.5, 1.3, -24.2], "ke": [16.3, 1.4, -23.4], "lihat": [13.9, 6.2, -15.0]}, akt,
       papan=True, gang=True, musik="tegang", nid="narasi-turun-atap", narasiMulai=n3, ekor=1.0,
       sfx=langkah_tangga(nara_t) + langkah_tangga(raka_t) + langkah_tangga(dodi_t, 99)
           + [{"detik": LOMPAT + 0.6, "jenis": "pop"}] + langkah([nara_g, raka_g]) + kepak(kel_t, 0, 4.7, 0.35),
       # rendah dari gang: Nara turun, Raka menunggu -> mengikuti Raka turun -> Raka menapak, Mochi melompat
       # -> sudut pandang Mochi menatap Dodi yang turun paling akhir -> wajah Mochi
       shot=[{"detik": R_TURUN[0] + 0.9, "kamera": {"dari": [16.9, 10.6, -7.6], "ke": [16.9, 3.6, -7.6],
                                                    "lihat": [TANGGA_X, 9.6, TANGGA_Z], "lihatKe": [TANGGA_X, 2.6, TANGGA_Z]}},
             {"detik": R_TURUN[1] - 0.2, "kamera": {"dari": [16.6, 3.3, -6.6], "ke": [16.5, 3.2, -7.4], "lihat": [14.9, 1.9, -16.5]}},
             {"detik": R_JALAN[1] - 0.4, "kamera": pov(MOCHI_GANG, (TANGGA_X, TANGGA_Z), 2.1, 5.2, mundur=1.4, samping=-0.4, dorong=0.15)},
             {"detik": D_TURUN[1] - 0.9, "kamera": keliling(mochi_gd, 30, 5.5, 1.6, dorong=0.06, lihat_y=0.5)}])


# ================= ADEGAN 4 — GANG: DUA TITIK MERAH (hening, tanpa dialog & narasi) =================
# Kelabu melompat-terbang pendek dari tong sampah ke bahu kiri Nara, lalu rombongan berjalan pelan ke selatan.
# Urutan: Nara (depan) - Raka - Dodi - Mochi (paling belakang, menjaga jarak dari Dodi).
# Kamera mundur di depan rombongan, menatap ke belakang melewati mereka: di ujung gang (dekat tangga) dua titik
# merah menyala ±1,2 detik lalu padam. Tidak ada yang menoleh.
JALAN4 = 1.6                                   # rombongan mulai melangkah
N4 = (NARA_GANG, (15.9, -30.6)); R4 = (RAKA_GANG, (14.9, -28.6))
D4 = ((TANGGA_X, TANGGA_Z), (15.1, -26.2)); M4 = (MOCHI_GANG, (16.2, -21.6))  # sisi timur supaya terlihat di belakang rombongan
S4 = 8.3                                       # selesai berjalan (di akhir adegan)
MERAH4 = (4.6, 5.8)
MATA4 = [16.3, 3.7, -12.6]                     # di kegelapan dekat kaki tangga, di belakang rombongan
nara4 = aktor("nara", N4[0], "jalan", "datar", 180, y=0, ke=list(N4[1]), tunda=JALAN4, selesai=S4)
raka4 = aktor("raka", R4[0], "jalan", "datar", 180, y=0, ke=list(R4[1]), tunda=JALAN4 + 0.3, selesai=S4, hadapAwal=180)
dodi4 = aktor("dodi", D4[0], "jalan", "datar", 180, y=0, ke=list(D4[1]), tunda=JALAN4 + 0.1, selesai=S4, hadapAwal=-90)
mochi4 = aktor("mochi", M4[0], "jalan", "curiga", 180, y=0, ke=list(M4[1]), tunda=JALAN4 + 0.9, selesai=S4,
               hadapAwal=MOCHI_KE_TANGGA)
KEL4 = ((14.7, -24.0), (14.7, -32.2))
# Kelabu tidak bertengger di bahu (ukurannya ±setengah tinggi Nara: proporsi rusak); ia meluncur turun dari tong
# lalu berjalan di tanah di depan Raka
kel4a = aktor("kelabu", KELABU_GANG, "terbang", "sakti", 180, y=1.2, yKe=0, ke=list(KEL4[0]), tunda=0.3, selesai=1.3,
              tampil=[0, JALAN4 + 0.2])
kel4b = aktor("kelabu", KEL4[0], "jalan", "sakti", 180, y=0, ke=list(KEL4[1]), tunda=JALAN4 + 0.2, selesai=S4,
              tampil=[JALAN4 + 0.2, 99])
akt = [nara4, raka4, dodi4, mochi4, kel4a, kel4b]
# Tracking: kamera ±9,5 unit di depan Raka, ikut mundur dengan kecepatan rombongan
t_tr = 0.0
def _pos(a, t):
    u = min(1, max(0, (t - a["tunda"]) / (a["selesai"] - a["tunda"])))
    return a["dari"][0] + (a["ke"][0] - a["dari"][0]) * u, a["dari"][1] + (a["ke"][1] - a["dari"][1]) * u
rz0, rz1 = _pos(raka4, t_tr)[1], _pos(raka4, 8.6)[1]
tracking4 = {"dari": [15.6, 6.2, round(rz0 - 12.5, 2)], "ke": [15.6, 6.0, round(rz1 - 12.5, 2)],
             "lihat": [15.5, 2.6, round(rz0 + 6, 2)], "lihatKe": [15.5, 2.6, round(rz1 + 6, 2)]}
T_MOCHI4 = MERAH4[1] + 0.8   # titik merah padam -> Mochi di barisan belakang, menatap punggung Dodi di depannya
_m0, _m1 = _pos(mochi4, T_MOCHI4), _pos(mochi4, 8.6)
mochi_tr = {"dari": [16.95, 2.0, round(_m0[1] - 3.9, 2)], "ke": [16.95, 2.0, round(_m1[1] - 3.9, 2)],
            "lihat": [round(_m0[0] - 0.3, 2), 1.2, _m0[1]], "lihatKe": [round(_m1[0] - 0.3, 2), 1.2, _m1[1]]}
adegan("gang", 8.6, tracking4, akt, papan=True, gang=True, musik="misteri",
       mataMerah=MATA4, mataMerahDetik=list(MERAH4), shot=[{"detik": T_MOCHI4, "kamera": mochi_tr}],
       sfx=langkah([nara4, raka4, dodi4], 0.42) + kepak(kel4a, 0, 1.3, 0.3) + [{"detik": MERAH4[0] + 0.1, "jenis": "detak"}],
       )


# ================= ADEGAN 5 — ADA YANG MENGIKUTI =================
# Posisi = akhir adegan 4 (semua sudah berhenti, menghadap 180). Kelabu berhenti, melompat-kepak ke atas tong sampah
# (16,9, -29, tinggi 1,2), lalu kepalanya berputar pelan ke belakang memeriksa gang. Ia bicara pelan.
# Semua langsung berbalik ke arah gang (utara). Gang kosong: hening 2 detik, hanya tetesan air. Lalu narasi.
NARASI.update({"ada-yang-ikut": "Kami menunggu. Tidak ada apa-apa. *Justru itu yang membuatku takut.*"})
NARASI_HAL.update({"ada-yang-ikut": [("Kami menunggu.", 0), ("Tidak ada apa-apa.", 1.1), ("*Justru itu yang membuatku takut.*", 2.75)]})
P5 = {"nara": N4[1], "raka": R4[1], "dodi": D4[1], "mochi": M4[1], "kelabu": KEL4[1]}
TONG = (16.9, -29.0)
GANG_X = (13.6, 17.2)       # kamera tetap di dalam gang (tembok barat x 13,05, gedung timur x 17,6)
LOMPAT5 = (0.4, 1.3)
PUTAR5 = 1.6                # kepala Kelabu mulai berputar ke belakang
SD5 = 2.9                   # Kelabu bicara setelah kepalanya sampai di belakang
d_ayi = durasi_suara("ada-yang-ikut")
BALIK = round(SD5 + d_ayi + 0.15, 2)   # semua langsung menoleh/berbalik
HENING = 2.0
kel5 = aktor("kelabu", P5["kelabu"], "terbang", "sakti", 180, y=0, yKe=1.2, ke=list(TONG), lewat=[16.5, -32.3],
             tunda=LOMPAT5[0], selesai=LOMPAT5[1], bicara=True, paling=170,
             ganti={"detik": PUTAR5, "ekspresi": "sakti", "aksi": "putarKepala"})
def balik(t, p, eks="takut", tunda=0.0):
    a = aktor(t, p, "diam", "datar", 180, y=0, putarKe={"detik": BALIK + tunda, "hadap": 0})
    a["ganti"] = {"detik": BALIK + tunda, "ekspresi": eks}
    return a
nara5, raka5, dodi5 = balik("nara", P5["nara"]), balik("raka", P5["raka"], tunda=0.1), balik("dodi", P5["dodi"], "datar", 0.25)
mochi5 = balik("mochi", P5["mochi"], tunda=0.05)
mochi5["ekspresi"] = "curiga"
akt = [kel5, nara5, raka5, dodi5, mochi5]
# kamera: semua dalam posisi akhir masing-masing
kel5_k = aktor("kelabu", TONG, "diam", "sakti", 180 + 170, y=1.2)        # wajah Kelabu menghadap ke belakang (utara)
akt5_k = [kel5_k] + [x | {"hadap": 0} for x in akt[1:]]
raka5_k = akt5_k[2]
lebar5 = {"dari": tracking4["ke"], "ke": [tracking4["ke"][0], tracking4["ke"][1] - 0.15, tracking4["ke"][2] + 0.8],
          "lihat": tracking4["lihatKe"]}   # sudut sama dengan akhir adegan 4: gang kini kosong
n5 = round(BALIK + HENING, 2)
adegan("ada-yang-ikut", 6, {"dari": [16.6, 7.0, -37.4], "ke": [16.55, 6.8, -36.8], "lihat": [16.0, 0.9, -30.4]}, akt,
       teks="Yang di gang tadi... dia *masih mengikuti kita.*", pembicara="KELABU", suaraDetik=SD5, papan=True, gang=True,
       musik="misteri", narasiMulai=n5, ekor=0.8, teksSampai=round(SD5 + d_ayi + 0.4, 2),
       sfx=kepak(kel5, 0, LOMPAT5[1], 0.25) + [{"detik": round(BALIK + 0.05, 2), "jenis": "whoosh"}]
           + [{"detik": round(t, 2), "jenis": "tetes"} for t in (BALIK + 0.6, BALIK + 1.45, n5 + 1.5, n5 + 3.4)],
       # Kelabu melompat ke tong -> kepala berputar & bicara (wajah ke arah gang) -> semua berbalik: lebar ke gang kosong
       # (sudut adegan 4) -> Mochi (paling belakang, paling dekat ke gang kosong) menatap gelap ("Justru itu yang membuatku takut").
       # Wajah Raka tidak bisa diambil: Dodi tepat di depannya dan gang terlalu sempit untuk sudut samping
       shot=[{"detik": PUTAR5, "kamera": dekat(kel5_k, akt5_k, jarak=(4.0, 5.0), naik=(0.0, 0.5, 1.0), maks_sisi=80, dorong=0.06, x_rentang=GANG_X)},
             {"detik": BALIK + 0.35, "kamera": lebar5},
             {"detik": "n+2.6", "kamera": dekat(akt5_k[4], akt5_k, jarak=(4.5, 5.5), naik=(0.4, 1.0, 1.6), maks_sisi=60, dorong=0.06, x_rentang=GANG_X, lihat_naik=0.6)}])


# ================= ADEGAN 6 — DODI BERKORBAN =================
# Posisi = akhir adegan 5: semua menghadap utara (gang), Kelabu di tong dengan kepala menoleh ke belakang.
# Penataan: Dodi maju menyerong mendekati Raka (±1,8 unit, diagonal melintang gang) dan Nara bergeser ke sisi barat,
# supaya di gang selebar ±4 unit wajah Dodi dan Raka sama-sama bisa diambil 3/4 tanpa saling menutupi.
P6 = dict(P5)
# Penataan ulang (gang lebar ±4 unit): sumbu dialog Dodi–Raka searah gang (utara–selatan) supaya wajah masing-masing
# bisa diambil 3/4 dari ujung gang melewati bahu lawan bicara, tanpa tertutup. Kelabu pindah dari tong (yang berada
# di jalur kamera selatan) ke tong utara: ia tetap mengawasi arah gang tempat titik merah tadi muncul.
D6 = (16.3, -26.4)                       # Dodi maju ke sisi timur, di depan Raka
NARA6 = (13.9, -30.4)                    # Nara menepi ke sisi barat, di belakang Raka (keluar dari jalur pandang ujung selatan)
SD6 = 1.6
d_db = durasi_suara("dodi-berkorban")
TONG_U = (16.9, -19.5)                   # tong utara (dekat Mochi)
BALIK6, TERBANG6 = 0.15, (0.75, 1.55)
kel6a = aktor("kelabu", TONG, "diam", "sakti", 180, y=1.2, paling=170, kepalaTetap=True,
              ganti={"detik": -3, "ekspresi": "sakti", "aksi": "putarKepala"},
              putarKe={"detik": BALIK6, "hadap": 350}, tampil=[0, TERBANG6[0]])
kel6b = aktor("kelabu", TONG, "terbang", "sakti", 0, y=1.2, yKe=1.2, ke=list(TONG_U), lewat=[16.7, -24.6],
              tunda=TERBANG6[0], selesai=TERBANG6[1], hadapAwal=350, tampil=[TERBANG6[0], 99])
def kel6_diam(**kw):
    return aktor("kelabu", TONG_U, "diam", "sakti", 0, y=1.2, **kw)
D_KE_R = arah(D6, P6["raka"]); R_KE_D = arah(P6["raka"], D6)
dodi6 = aktor("dodi", P6["dodi"], "jalan", "datar", D_KE_R, y=0, ke=list(D6), tunda=0.3, selesai=1.2, bicara=True, hadapAwal=0)
raka6 = aktor("raka", P6["raka"], "diam", "takut", 0, y=0, putarKe={"detik": 0.9, "hadap": R_KE_D})
raka6["ganti"] = {"detik": SD6 + 0.6, "ekspresi": "datar"}
N_KE_D = arah(P6["nara"], D6)
N_KE_D = arah(NARA6, D6)
nara6 = aktor("nara", P6["nara"], "jalan", "takut", N_KE_D, y=0, ke=list(NARA6), tunda=0.5, selesai=1.4, hadapAwal=0)
M_KE_D = arah(P6["mochi"], D6)
mochi6 = aktor("mochi", P6["mochi"], "diam", "takut", 0, y=0, putarKe={"detik": 0.6, "hadap": M_KE_D})
mochi6["ganti"] = {"detik": round(SD6 + d_db * 0.6, 2), "ekspresi": "curiga"}
akt = [dodi6, raka6, nara6, mochi6, kel6a, kel6b]
dodi6_k = dodi6 | {"dari": list(D6), "aksi": "diam"}
raka6_k = raka6 | {"hadap": R_KE_D}
nara6_k = nara6 | {"dari": list(NARA6), "aksi": "diam"}
mochi6_k = mochi6 | {"hadap": M_KE_D}
kel6_k = kel6_diam()
akt6_k = [dodi6_k, raka6_k, nara6_k, mochi6_k, kel6_k]

def tunggal(a, sudut_dunia, r, naik=0.6, turun=0.9, dorong=0.05):
    """Medium shot 3/4: kamera di arah `sudut_dunia` dari tokoh, menatap dada (wajah di sepertiga atas, di atas subtitle)."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(a["tokoh"], UKURAN_ORANG)
    off = sudut_dunia - a["hadap"]
    return keliling(a, off, r, naik, dorong=dorong, lihat_y=round(a.get("y", Y) + h * 0.8 - turun, 2))

def cari_tunggal(a, semua, sudut_list, r_list, naik_list=(0.6, 1.2, 1.8), **kw):
    """Medium shot 3/4 pertama (sudut x jarak x tinggi) yang kameranya di dalam gang dan wajah `a` tidak terhalang."""
    lain = [o for o in semua if o is not a]
    for sd, r, nk in ((sd, r, nk) for nk in naik_list for sd in sudut_list for r in r_list):
            k = tunggal(a, sd, r, naik=nk, turun=0.9 + nk - 0.6, **kw)
            if not GANG_X[0] <= k["dari"][0] <= GANG_X[1]:
                continue
            if not _terhalang(k, a, lain, True) and not _terhalang(k | {"dari": k["ke"]}, a, lain, True):
                return k
    return cek(a["tokoh"], tunggal(a, sudut_list[0], r_list[0], **kw), a, semua)

def cek(nama, k, a, semua):
    if _terhalang(k, a, [o for o in semua if o is not a], True) or _terhalang(k | {"dari": k["ke"]}, a, [o for o in semua if o is not a], True):
        lain = [o for o in semua if o is not a]
        sebab = [o["tokoh"] for o in lain if _terhalang(k, a, [o], True) or _terhalang(k | {"dari": k["ke"]}, a, [o], True)]
        print("PERINGATAN: shot terhalang untuk", nama, "di adegan ke-", len(A) + 1, "oleh", sebab or "latar/benda", k["dari"])
    return k

# Dodi dari ujung selatan gang (sisi timur), melewati bahu kiri Raka: wajah 3/4
DODI6_CAM = cari_tunggal(dodi6_k, akt6_k, [172, 174, 176, 170, 168, 178], [6.0, 6.5, 5.5, 7.0])
# Raka dari arah utara (sisi barat), melewati bahu Dodi: wajah 3/4
RAKA6_CAM = cari_tunggal(raka6_k, akt6_k, [-10, -12, -14, -8, -16, -6, -18], [5.8, 6.3, 5.3, 6.8])
# Lebar pembuka: tinggi dari selatan-timur, Kelabu pindah ke tong utara, Dodi maju ke depan Raka
LEBAR6 = {"dari": [16.9, 8.6, -37.5], "ke": [16.85, 8.4, -36.9], "lihat": [15.6, 1.6, -26.0]}
muka_mochi6 = dekat(mochi6_k, akt6_k, jarak=(3.0, 3.5, 4.0), naik=(0.4, 1.0, 1.6), maks_sisi=80, dorong=0.06, x_rentang=GANG_X,
                    lihat_naik=0.6)
adegan("dodi-berkorban", 4, LEBAR6, akt,
       teks="Kalau ada apa-apa, aku yang lari duluan. Biar kalian *selamat.*", pembicara="DODI", suaraDetik=SD6,
       papan=True, gang=True, musik="santai", ekor=0.5, sfx=langkah([dodi6, nara6]) + kepak(kel6b, TERBANG6[0], TERBANG6[1], 0.25),
       # Lebar: Kelabu pindah tong, Dodi maju -> Dodi bicara 3/4 -> reaction: Mochi menatap Dodi
       shot=[{"detik": SD6 - 0.25, "kamera": DODI6_CAM},
             {"detik": round(SD6 + d_db * 0.6, 2), "kamera": muka_mochi6}])

# 6b. Raka menjawab sambil menatap Dodi, lalu pada "Kita pergi bersama" maju setengah langkah dan menepuk bahu Dodi.
#     Dodi tersenyum kecil lalu menunduk lelah. Mochi memperhatikan dengan ragu. Narasi: "Mungkin... Mochi memang salah lihat."
SD6b = 0.7
d_rb = durasi_suara("raka-bersama")
TEPUK = round(SD6b + 2.35, 2)           # pada "Kita pergi bersama" (jeda ucapan di file suara)
# Raka maju ke SAMPING Dodi (sisi barat, sejajar): sumbu keduanya melintang gang, jadi tepukan terlihat dari ujung selatan
RAKA_TEPUK = (round(D6[0] - 1.3, 2), D6[1])
SENYUM = round(SD6b + d_rb + 0.15, 2)
MENUNDUK = round(SENYUM + 1.1, 2)
raka6b = aktor("raka", P6["raka"], "jalan", "datar", 90, y=0, ke=list(RAKA_TEPUK), tunda=round(TEPUK - 0.9, 2),
               selesai=round(TEPUK - 0.05, 2), bicara=True, hadapAwal=R_KE_D,
               ganti={"detik": TEPUK, "ekspresi": "senang", "aksi": "tepuk"})
dodi6b = aktor("dodi", D6, "diam", "sedih", D_KE_R, y=0, ganti={"detik": SENYUM, "ekspresi": "senang"},
               putarKe=[{"detik": round(TEPUK - 0.5, 2), "hadap": -90},              # menoleh ke Raka yang datang
                        {"detik": round(SENYUM - 0.6, 2), "hadap": -125}])           # berpaling sedikit, tersenyum kecil
dodi6b["ganti2"] = {"detik": MENUNDUK, "ekspresi": "sedih", "aksi": "paling"}
dodi6b["paling"] = 0
nara6b = aktor("nara", NARA6, "diam", "datar", N_KE_D, y=0)
mochi6b = aktor("mochi", P6["mochi"], "diam", "curiga", M_KE_D, y=0)
akt = [raka6b, dodi6b, nara6b, mochi6b, kel6_diam()]
raka6b_k = raka6b | {"aksi": "diam"}          # saat bicara (sebelum melangkah)
akt6b_k = [raka6b_k, dodi6b] + akt[2:]
akt6b_k2 = [raka6b | {"dari": list(RAKA_TEPUK), "aksi": "diam"}, dodi6b | {"hadap": -125}] + akt[2:]
RAKA6B_CAM = cari_tunggal(raka6b_k, akt6b_k, [-10, -12, -14, -8, -16, -6, -18], [5.8, 6.3, 5.3, 6.8])
# Senyum lalu menunduk: lebih rapat dari sudut yang sama, Raka (yang kini di depan Dodi) berada di luar bingkai
DODI6B_CAM = cari_tunggal(akt6b_k2[1], akt6b_k2, [176, 178, 174, 180, 172, 170], [5.2, 5.6, 4.8, 6.0])
# Tepukan: over-the-shoulder lebih lebar dari ujung selatan: wajah Dodi 3/4, Raka maju & tangannya di bahu Dodi
_tp = [akt6b_k2[0] | {"hadap": 90}, akt6b_k2[1] | {"hadap": -90}] + akt6b_k2[2:]
TEPUK6_CAM = None
for _x in (round((RAKA_TEPUK[0] + D6[0]) / 2, 2), 15.9, 16.3, 16.7, 17.0, 17.2, 15.5):
    for _z in (-34.6, -35.4, -33.8, -36.5, -32.8):
        for _y in (5.0, 5.8, 4.4, 6.6, 3.8):
            _k = {"dari": [_x, _y, _z], "ke": [_x, _y - 0.05, _z + 0.4], "lihat": [round((RAKA_TEPUK[0] + D6[0]) / 2, 2), 2.0, D6[1]]}
            if all(not _terhalang(_k, t, [o for o in _tp if o is not t]) and not _terhalang(_k | {"dari": _k["ke"]}, t, [o for o in _tp if o is not t])
                   for t in _tp[:2]):
                TEPUK6_CAM = _k
                break
        if TEPUK6_CAM: break
    if TEPUK6_CAM: break
if TEPUK6_CAM is None:
    _k = {"dari": [15.9, 5.0, -34.6], "ke": [15.9, 4.95, -34.2], "lihat": [15.62, 2.0, -26.4]}
    for t in _tp[:2]:
        print(t["tokoh"], [o["tokoh"] for o in _tp if o is not t and _terhalang(_k, t, [o])])
    print("PERINGATAN: shot tepukan terhalang di adegan ke-", len(A) + 1)
    TEPUK6_CAM = {"dari": [15.9, 5.0, -34.6], "ke": [15.9, 4.95, -34.2], "lihat": [15.62, 2.0, -26.4]}
NARASI.update({"raka-bersama": "Mungkin... *Mochi memang salah lihat.*"})
adegan("raka-bersama", 6, RAKA6B_CAM, akt,
       teks="Kita nggak akan ninggalin siapa pun. Kita *pergi bersama.*", pembicara="RAKA", suaraDetik=SD6b,
       papan=True, gang=True, musik="santai", ekor=0.8,
       balas=[{"tokoh": "dodi", "pembicara": "DODI", "sid": "raka-bersama-balas2", "teks": "Makasih, Raka... Kamu memang *teman yang baik.*", "detik": SENYUM}],
       sfx=langkah([raka6b], 0.35) + [{"detik": round(TEPUK + 0.45, 2), "jenis": "tepuk"}, {"detik": round(TEPUK + 0.85, 2), "jenis": "tepuk"}],
       # Raka bicara 3/4 -> lebar saat maju & menepuk bahu -> Dodi tersenyum lalu menunduk -> Mochi ragu (narasi)
       shot=[{"detik": round(TEPUK - 0.9, 2), "kamera": TEPUK6_CAM},
             {"detik": round(SENYUM - 0.1, 2), "kamera": DODI6B_CAM},
             {"detik": "n+1.1", "kamera": dekat(mochi6b, akt6b_k2, jarak=(3.0, 3.5, 4.0), naik=(0.4, 1.0, 1.6), maks_sisi=80, dorong=0.06,
                                                x_rentang=GANG_X, lihat_naik=0.6)}])


def rangkai(tokoh, tahap, y=0, **umum):
    """Satu tokoh dengan beberapa tahap gerak berurutan (jalan -> lari -> jongkok ...): tiap tahap = aktor
    tersendiri yang tampil dari awal tahapnya sampai awal tahap berikutnya. tahap: dict(aksi, dari, ke?, t0, t1?, ...)."""
    hasil = []
    for i, t in enumerate(tahap):
        t = dict(t)
        t0 = t.pop("t0")
        t1 = t.pop("t1", None)
        aksi, dari = t.pop("aksi"), t.pop("dari")
        eks = t.pop("ekspresi", umum.get("ekspresi", "datar"))
        a = aktor(tokoh, dari, aksi, eks, t.pop("hadap", None), y=t.pop("y", y), **{k: v for k, v in umum.items() if k != "ekspresi"})
        a.update(t)
        if aksi in ("jalan", "lari", "zombie", "terbang") or "ke" in t:
            a["tunda"] = t0
            if t1 is not None:
                a["selesai"] = t1
        elif aksi in ("jongkok", "berdiri"):
            a["tunda"] = t0
        sampai = tahap[i + 1]["t0"] if i + 1 < len(tahap) else 99
        a["tampil"] = [t0, sampai] if (i > 0 or i + 1 < len(tahap)) else None
        if a["tampil"] is None:
            a.pop("tampil")
        if i > 0:
            a["hadapAwal"] = a.get("hadapAwal", hasil[-1].get("hadap", 180))
        hasil.append(a)
    return hasil


def posisi(a, t):
    """Posisi (x, z) aktor berjalan pada detik t (linier; cukup untuk penempatan kamera)."""
    if "ke" not in a:
        return tuple(a["dari"])
    t0, t1 = a.get("tunda", 0), a.get("selesai", t)
    u = 1 if t1 <= t0 else min(1, max(0, (t - t0) / (t1 - t0)))
    return (a["dari"][0] + (a["ke"][0] - a["dari"][0]) * u, a["dari"][1] + (a["ke"][1] - a["dari"][1]) * u)


# ================= ADEGAN 7 — ZOMBIE LEWAT (mulut gang, mobil boks) =================
# Lompatan waktu singkat (crossfade + shot tinggi establishing): rombongan sudah berjalan pelan menuju mulut gang,
# formasi sama dengan akhir adegan 6 (Nara di depan, Raka-Dodi, Mochi di belakang; Kelabu berjalan di tanah).
# Erangan dari jalan -> Nara berhenti & mengangkat tangan: "Sembunyi!" -> semua bergegas merunduk di balik mobil boks.
# Kaki zombie terlihat lewat kolong mobil. Narasi.
SEMBUNYI = {  # titik sembunyi di balik mobil (sisi utara), semua menghadap mobil (selatan)
    "raka": (13.75, -43.5), "mochi": (14.45, -43.95), "nara": (14.95, -42.8), "dodi": (16.2, -43.6), "kelabu": (13.65, -42.4)}
AWAL7 = {"nara": (14.7, -35.0), "raka": (14.3, -32.6), "dodi": (16.1, -32.3), "mochi": (15.7, -29.6), "kelabu": (15.0, -30.8)}
HENTI7 = {"nara": (14.75, -39.2), "raka": (14.35, -36.6), "dodi": (16.1, -36.3), "mochi": (15.7, -33.4), "kelabu": (15.0, -34.6)}
ERANG7, ANGKAT7, SD7 = 0.9, 1.45, 1.75
d_zl = durasi_suara("zombie-lewat")
LARI7 = round(SD7 + d_zl + 0.15, 2)          # semua bergegas setelah "Sembunyi!"
RUNDUK7 = {"nara": LARI7 + 0.75, "raka": LARI7 + 0.9, "dodi": LARI7 + 0.95, "mochi": LARI7 + 1.05, "kelabu": LARI7 + 1.1}
akt7 = []
for t in ("nara", "raka", "dodi", "mochi", "kelabu"):
    eks = "takut" if t != "dodi" else "datar"
    tahap = [dict(aksi="jalan", dari=AWAL7[t], ke=list(HENTI7[t]), t0=0, t1=ERANG7 + 0.35, hadap=180, ekspresi="datar")]
    if t == "nara":
        tahap.append(dict(aksi="angkatTangan", dari=HENTI7[t], t0=ERANG7 + 0.35, hadap=180, ekspresi="takut", bicara=True,
                          ganti={"detik": ANGKAT7, "ekspresi": "takut", "aksi": "angkatTangan"}))
        tahap[-1]["aksi"] = "diam"
    else:
        tahap.append(dict(aksi="diam", dari=HENTI7[t], t0=ERANG7 + 0.35, hadap=180, ekspresi=eks))
    tahap.append(dict(aksi="lari", dari=HENTI7[t], ke=list(SEMBUNYI[t]), t0=LARI7 + (0.1 if t != "nara" else 0), t1=RUNDUK7[t],
                      hadap=180, ekspresi=eks))
    tahap.append(dict(aksi="jongkok", dari=SEMBUNYI[t], t0=RUNDUK7[t], hadap=180, ekspresi=eks))
    akt7 += rangkai(t, tahap)
# Gerombolan zombie lewat di jalan melintang (dari balik rumah di barat ke timur), berselang-seling
GEROMBOL = [("zombie1", -51.6), ("zombie3", -50.4), ("zombie2", -52.2), ("zombie4", -50.9), ("zombie5", -51.8),
            ("zombie1", -50.2), ("zombie3", -52.0), ("zombie2", -51.0), ("zombie4", -51.7), ("zombie5", -50.6),
            ("zombie1", -51.3), ("zombie3", -52.3)]
def gerombolan(t_mulai, n, durasi_adegan, jeda=0.55, laju=1.5):
    z_ = []
    for i in range(n):
        tk, zz = GEROMBOL[i % len(GEROMBOL)]
        t0 = t_mulai + i * jeda
        x0, x1 = 8.5, 8.5 + laju * (durasi_adegan + 1 - t0)
        z_.append(aktor(tk, (x0, zz), "zombie", "zombie", 90, y=0, ke=[round(x1, 2), zz], tunda=round(t0, 2), selesai=durasi_adegan + 1))
    return z_
NARASI.update({"zombie-lewat": "Belasan zombie lewat. *Cukup satu suara,* dan kami ketahuan."})
N7 = round(RUNDUK7["kelabu"] - 0.3, 2)
D7 = round(N7 + durasi_suara("narasi-zombie-lewat") + 0.45, 1)
zomb7 = gerombolan(1.6, 8, D7, jeda=0.85)   # zombie pertama tiba di mulut gang (x 13) tepat setelah semua merunduk
akt = akt7 + zomb7
nara7_k = aktor("nara", HENTI7["nara"], "diam", "takut", 180, y=0)
NARA7_CAM = cari_tunggal(nara7_k, [nara7_k] + [aktor(t, HENTI7[t], "diam", "datar", 180, y=0) for t in ("raka", "dodi", "mochi", "kelabu")],
                         [180, 175, 185, 170, 190], [4.6, 5.0, 4.2], naik_list=(0.0, 0.5, 1.0))
TINGGI7 = {"dari": [16.6, 10.5, -20.5], "ke": [16.5, 10.2, -21.5], "lihat": [15.2, 0.6, -42.0]}
RUNDUK7_CAM = {"dari": [16.9, 8.6, -33.0], "ke": [16.85, 8.4, -33.6], "lihat": [15.1, 0.8, -45.0]}
KOLONG7 = {"dari": [15.3, 0.34, -44.15], "ke": [15.3, 0.34, -44.3], "lihat": [15.3, 0.42, -51.0]}  # di antara rombongan & mobil
ATAS7 = {"dari": [14.3, 10.0, -35.5], "ke": [14.4, 9.9, -36.0], "lihat": [16.0, 0.4, -50.0]}
adegan("zombie-lewat", D7, TINGGI7, akt, teks="Sembunyi!", pembicara="NARA", suaraDetik=SD7, gang=True, mulutGang=True,
       musik="tegang", narasiMulai=N7, ekor=0.45, teksSampai=round(LARI7 + 0.05, 2),
       sfx=langkah([x for x in akt7 if x["aksi"] in ("jalan", "lari")], 0.4) + [{"detik": ERANG7, "jenis": "erang"},
            {"detik": round(RUNDUK7["nara"] + 0.3, 2), "jenis": "gerombolan"}, {"detik": round(N7 + 2.2, 2), "jenis": "erang2"}],
       # Tinggi dari belakang rombongan: mobil & jalan di depan -> Nara 3/4 (angkat tangan, "Sembunyi!") ->
       # semua merunduk -> kolong mobil: kaki zombie lewat -> dari atas: rombongan merunduk, gerombolan di balik mobil
       shot=[{"detik": round(ANGKAT7 - 0.2, 2), "kamera": NARA7_CAM},
             {"detik": LARI7, "kamera": RUNDUK7_CAM},
             {"detik": round(RUNDUK7["kelabu"] + 0.4, 2), "kamera": KOLONG7},
             {"detik": round(N7 + 2.0, 2), "kamera": ATAS7}])


# ================= ADEGAN 8 — ZOMBIE MENGENDUS DODI (hening, tanpa musik) =================
# Gerombolan terus lewat. Satu zombie (zombie4) berhenti, berbalik ke utara, masuk celah antara ujung mobil & gedung,
# berdiri di depan Dodi, mengendus dua kali, memiringkan kepala, lalu berbalik dan pergi. Dodi diam total, tenang.
# Nara melihat semuanya (takut). Narasi setelah zombie pergi.
def runduk(t, eks="takut", hadap=180, **kw):
    return aktor(t, SEMBUNYI[t], "jongkok", eks, hadap, y=0, tunda=-1, **kw)
def lanjut_gerombolan(zs, d_lalu, durasi_adegan, kecuali=()):
    hasil = []
    for i, z in enumerate(zs):
        if i in kecuali:
            continue
        x0 = posisi(z, d_lalu)[0]
        laju = (z["ke"][0] - z["dari"][0]) / (z["selesai"] - z["tunda"])
        hasil.append(aktor(z["tokoh"], (round(x0, 2), z["dari"][1]), "zombie", "zombie", 90, y=0,
                           ke=[round(x0 + laju * (durasi_adegan + 1), 2), z["dari"][1]], tunda=0, selesai=durasi_adegan + 1))
    return hasil

def cari_grid(targets, semua, xs, ys, zs, lihat_list, dorong=0.35):
    """Kamera tetap pertama (grid posisi x lihat) yang membuat wajah semua `targets` tidak terhalang."""
    for lh in lihat_list:
        for y in ys:
            for x in xs:
                for z in zs:
                    dx, dz = lh[0] - x, lh[2] - z
                    n = math.hypot(dx, dz) or 1
                    k = {"dari": [x, y, z], "ke": [round(x + dx / n * dorong, 2), round(y - 0.1, 2), round(z + dz / n * dorong, 2)], "lihat": list(lh)}
                    if all(not _terhalang(k, t, [o for o in semua if o is not t], True) and
                           not _terhalang(k | {"dari": k["ke"]}, t, [o for o in semua if o is not t], True) for t in targets):
                        return k
    print("PERINGATAN: shot terhalang (grid) di adegan ke-", len(A) + 1, [t["tokoh"] for t in targets])
    return k

KLIP_LAYAR = True
IZ = 3                                    # zombie ke-4 di gerombolan (zombie4, berkuncir)
zx0 = posisi(zomb7[IZ], D7)
DEPAN_DODI = (17.1, -44.45)               # di celah ujung mobil (x 16,65)–gedung (x 17,6), tepat di samping kepala Dodi
TIBA8, ENDUS8, BALIK8 = 4.4, 4.6, 7.5
z8a = aktor("zombie4", (round(zx0[0], 2), zx0[1]), "zombie", "zombie", 0, y=0, ke=[16.9, -50.3], tunda=0, selesai=0.9, tampil=[0, 0.9])
z8b = aktor("zombie4", (16.9, -50.3), "zombie", "zombie", arah(DEPAN_DODI, SEMBUNYI["dodi"]), y=0, ke=list(DEPAN_DODI), tunda=0.9,
            selesai=TIBA8, hadapAwal=0, tampil=[0.9, TIBA8 + 0.05])
z8c = aktor("zombie4", DEPAN_DODI, "diam", "zombie", arah(DEPAN_DODI, SEMBUNYI["dodi"]), y=0,
            ganti={"detik": ENDUS8, "ekspresi": "zombie", "aksi": "endus"}, tampil=[TIBA8 + 0.05, BALIK8 + 0.6],
            putarKe={"detik": BALIK8, "hadap": 170})
z8d = aktor("zombie4", DEPAN_DODI, "zombie", "zombie", 150, y=0, ke=[19.6, -51.4], tunda=BALIK8 + 0.6, hadapAwal=170,
            tampil=[BALIK8 + 0.6, 99])
NARASI.update({"zombie-endus": "Zombie itu ada *tepat di depannya.* Dan dia pergi begitu saja."})
N8 = round(BALIK8 + 0.9, 2)
D8 = round(N8 + durasi_suara("narasi-zombie-endus") + 0.45, 1)
zomb8 = lanjut_gerombolan(zomb7, D7, D8, kecuali=(IZ,))
# Setelah gerombolan mulai lewat, anak-anak berbalik & menyandarkan punggung ke mobil (tak terlihat dari jalan).
# Dodi paling timur, dekat ujung mobil. Zombie muncul di ujung mobil, di samping kepala Dodi; Dodi tidak bergeming.
HADAP_DODI8 = -10
dodi8 = runduk("dodi", "datar", 180, putarKe={"detik": 0.9, "hadap": HADAP_DODI8})
nara8 = runduk("nara", "takut", 180, putarKe={"detik": TIBA8 - 1.2, "hadap": 70})
nara8["ganti"] = {"detik": ENDUS8 + 0.4, "ekspresi": "kaget", "aksi": "jongkok"}
raka8 = runduk("raka", "takut", 180, putarKe={"detik": 0.7, "hadap": 10})
mochi8 = runduk("mochi", "takut", 180, putarKe={"detik": 1.0, "hadap": 5})
kel8 = runduk("kelabu", "sakti", 180, putarKe={"detik": 1.2, "hadap": 20})
akt = [dodi8, nara8, raka8, mochi8, kel8, z8a, z8b, z8c, z8d] + zomb8
_d8 = runduk("dodi", "datar", HADAP_DODI8); _n8 = runduk("nara", "takut", 70)
_z8 = aktor("zombie4", DEPAN_DODI, "diam", "zombie", arah(DEPAN_DODI, SEMBUNYI["dodi"]), y=0)
_lain8 = [runduk("raka", hadap=10), runduk("mochi", hadap=5), runduk("kelabu", "sakti", 20)]
_s8 = [_d8, _n8, _z8] + _lain8
# Lebar dari dalam gang (utara): wajah anak-anak, kepala zombie bergerak di balik atap mobil menuju celah
LEBAR8 = cari_grid([_d8, _n8], _s8, [16.6, 16.9, 17.2], [4.6, 5.2, 5.8, 4.0], [-34.0, -33.0, -35.0, -32.0], [[15.4, 2.2, -44.0], [15.7, 2.2, -44.0]])
# Two-shot: wajah Dodi yang datar & zombie yang mengendus di sampingnya (sengaja berdampingan, tokoh lain tetap dicek)
DUA8 = cari_grid([_d8, _z8], [_n8] + _lain8, [17.0, 17.2, 16.8], [3.4, 3.8, 3.0, 4.2], [-38.4, -37.8, -39.0, -37.2], [[16.6, 2.5, -44.0], [16.5, 2.5, -44.0], [16.7, 2.5, -44.0]])
# Zombie 3/4 (menghadap Dodi = barat laut) saat memiringkan kepala
ZOMBIE8_CAM = cari_grid([_z8], _s8, [15.0, 15.4, 15.8, 14.6], [4.6, 5.0, 4.2], [-39.6, -39.0, -40.2], [[16.95, 3.3, -44.45]])
# Reaksi Nara (menatap ke arah Dodi/zombie)
NARA8_CAM = cari_grid([_n8], _s8, [16.8, 16.4, 17.1], [3.4, 3.0, 3.8], [-36.4, -36.0, -37.0], [[14.95, 2.3, -42.8], [15.1, 2.3, -42.8]])
print("KAMERA8", LEBAR8["dari"], DUA8["dari"], ZOMBIE8_CAM["dari"], NARA8_CAM["dari"])
adegan("zombie-endus", D8, ATAS7, akt, gang=True, mulutGang=True, musik="tegang", narasiMulai=N8, ekor=0.45,
       sfx=[{"detik": 0.3, "jenis": "erang3"}] + [{"detik": round(TIBA8 - 1.6 + k * 0.62, 2), "jenis": "langkah" if k % 2 else "langkah2"} for k in range(3)]
           + [{"detik": round(ENDUS8 + 0.15, 2), "jenis": "endus"}, {"detik": round(ENDUS8 + 0.95, 2), "jenis": "endus"},
              {"detik": round(ENDUS8 + 0.6, 2), "jenis": "detak"}, {"detik": round(ENDUS8 + 1.6, 2), "jenis": "detak"},
              {"detik": round(ENDUS8 + 2.6, 2), "jenis": "detak"}, {"detik": round(BALIK8 + 0.4, 2), "jenis": "erang2"}],
       # lanjut dari atas -> lebar samping: satu zombie keluar barisan menuju ujung mobil -> wajah Dodi tenang (dari atas mobil)
       # -> zombie mengendus & memiringkan kepala (dari sisi Dodi) -> reaksi Nara -> lebar: zombie pergi, narasi
       shot=[{"detik": 0.8, "kamera": LEBAR8},
             {"detik": round(TIBA8 - 0.3, 2), "kamera": DUA8},
             {"detik": round(ENDUS8 + 1.5, 2), "kamera": ZOMBIE8_CAM},
             {"detik": round(ENDUS8 + 2.7, 2), "kamera": NARA8_CAM},
             {"detik": round(BALIK8 + 0.4, 2), "kamera": LEBAR8}])


# ================= ADEGAN 9 — NARA DAN MOCHI =================
# Gerombolan menjauh ke timur. Semua berdiri. Raka maju ke celah ujung mobil untuk mengintip jalan; Kelabu terbang ke
# atap mobil. Nara pindah ke samping Mochi (keduanya membelakangi Dodi), berbisik: "Kamu juga lihat, kan?" -> Mochi
# mengangguk & merapat ke kaki Nara -> Nara melirik ke Dodi: Dodi ternyata sudah menatap mereka, datar. Narasi.
# v2: narasi "Sekarang, bukan cuma Mochi yang curiga." diganti jawaban Mochi (balasan dialog)
RAKA9 = (17.05, -44.15)                     # di celah ujung mobil (samping Dodi), mengintip jalan
NARA9 = (13.85, -43.95)                     # di sisi barat Mochi
MOCHI9 = (14.3, -43.85)                     # merapat ke kaki Nara (setelah mengangguk)
JALAN_NARA9 = (1.45, 2.45)
SD9 = 2.6
d_nm = durasi_suara("nara-mochi")
ANGGUK9 = round(SD9 + d_nm + 0.25, 2)
BALAS9 = round(ANGGUK9 + 0.05, 2)          # Mochi menjawab sambil mengangguk
LIRIK9 = round(BALAS9 + durasi_suara("nara-mochi-balas2") + 0.15, 2)
N9 = round(LIRIK9 + 0.6, 2)                 # (narasi dihapus di v2: jawaban Mochi sudah menyampaikannya)
D9 = round(LIRIK9 + 2.4, 1)
H_NARA9 = 50                                # menghadap Mochi (dicondongkan ke arah kamera)
H_MOCHI9 = -45                              # menengadah ke Nara
H_DODI9 = -68                               # badan ke arah Nara-Mochi (barat), sedikit dicondongkan ke kamera
def bangun(t, eks, hadap, t_berdiri, **kw):
    a = aktor(t, SEMBUNYI[t], "jongkok", eks, hadap, y=0, tunda=-1, **kw)
    a["ganti"] = {"detik": t_berdiri, "ekspresi": eks, "aksi": "berdiri"}
    return a
nara9 = rangkai("nara", [
    dict(aksi="jongkok", dari=SEMBUNYI["nara"], t0=0, hadap=70, ekspresi="takut", tunda=-1,
         ganti={"detik": 0.75, "ekspresi": "takut", "aksi": "berdiri"}),
    dict(aksi="jalan", dari=SEMBUNYI["nara"], ke=list(NARA9), t0=JALAN_NARA9[0], t1=JALAN_NARA9[1],
         hadap=arah(SEMBUNYI["nara"], NARA9), ekspresi="takut"),
    dict(aksi="diam", dari=NARA9, t0=JALAN_NARA9[1], hadap=H_NARA9, ekspresi="takut", bicara=True,
         putarKe={"detik": LIRIK9, "hadap": 85}, ganti={"detik": LIRIK9 + 0.25, "ekspresi": "curiga"})])
mochi9 = rangkai("mochi", [
    dict(aksi="jongkok", dari=SEMBUNYI["mochi"], t0=0, hadap=5, ekspresi="takut", tunda=-1,
         ganti={"detik": 0.55, "ekspresi": "takut", "aksi": "berdiri"}, putarKe={"detik": 1.6, "hadap": H_MOCHI9}),
    dict(aksi="angguk", dari=SEMBUNYI["mochi"], t0=ANGGUK9, hadap=H_MOCHI9, ekspresi="takut"),
    dict(aksi="jalan", dari=SEMBUNYI["mochi"], ke=list(MOCHI9), t0=ANGGUK9 + 0.75, t1=ANGGUK9 + 1.15, hadap=H_MOCHI9, ekspresi="takut"),
    dict(aksi="diam", dari=MOCHI9, t0=ANGGUK9 + 1.15, hadap=H_MOCHI9, ekspresi="takut")])
mochi9[1]["tunda"] = ANGGUK9              # angguk dimulai saat tahapnya mulai
dodi9 = bangun("dodi", "datar", HADAP_DODI8, 0.35, putarKe={"detik": JALAN_NARA9[1] - 0.2, "hadap": H_DODI9})
RAKA9_LEWAT = (15.3, -42.2)
raka9 = rangkai("raka", [
    dict(aksi="jongkok", dari=SEMBUNYI["raka"], t0=0, hadap=10, ekspresi="tegang", tunda=-1,
         ganti={"detik": 0.2, "ekspresi": "tegang", "aksi": "berdiri"}),
    dict(aksi="jalan", dari=SEMBUNYI["raka"], ke=list(RAKA9_LEWAT), t0=0.7, t1=1.85, hadap=arah(SEMBUNYI["raka"], RAKA9_LEWAT), ekspresi="tegang"),
    dict(aksi="jalan", dari=RAKA9_LEWAT, ke=list(RAKA9), t0=1.85, t1=3.0, hadap=arah(RAKA9_LEWAT, RAKA9), ekspresi="tegang"),
    dict(aksi="diam", dari=RAKA9, t0=3.0, hadap=150, ekspresi="tegang")])
# Kelabu terbang ke atap mobil (sisi barat), mengintai jalan
KEL9_ATAP = (13.75, -45.7)
TERBANG9 = (0.9, 1.8)
kel9 = [aktor("kelabu", SEMBUNYI["kelabu"], "diam", "sakti", 20, y=0, putarKe={"detik": 0.4, "hadap": 170}, tampil=[0, TERBANG9[0]]),
        aktor("kelabu", SEMBUNYI["kelabu"], "terbang", "sakti", 170, y=0, yKe=3.45, ke=list(KEL9_ATAP), tunda=TERBANG9[0],
              selesai=TERBANG9[1], hadapAwal=170, tampil=[TERBANG9[0], TERBANG9[1] + 0.03]),
        aktor("kelabu", KEL9_ATAP, "diam", "sakti", 180, y=3.45, tampil=[TERBANG9[1] + 0.03, 99])]
zomb9 = lanjut_gerombolan(zomb8, D8, D9)
akt = [dodi9] + nara9 + kel9 + mochi9 + raka9 + zomb9
_n9 = aktor("nara", NARA9, "diam", "takut", H_NARA9, y=0)
_n9b = aktor("nara", NARA9, "diam", "curiga", 85, y=0)
_m9 = aktor("mochi", SEMBUNYI["mochi"], "diam", "takut", H_MOCHI9, y=0)
_d9 = aktor("dodi", SEMBUNYI["dodi"], "diam", "datar", H_DODI9, y=0)
_r9 = aktor("raka", RAKA9, "diam", "tegang", 150, y=0)
_k9 = aktor("kelabu", KEL9_ATAP, "diam", "sakti", 180, y=3.45)
_s9 = [_n9, _m9, _d9, _r9, _k9]
# Lebar dari dalam gang: semua berdiri, Raka ke celah, Nara ke samping Mochi
LEBAR9 = cari_grid([_n9, _d9], _s9, [15.6, 15.2, 16.0], [5.2, 5.8, 4.6], [-33.0, -32.0, -34.0], [[15.1, 2.6, -43.6]])
# Two-shot berbisik (dari utara): Nara & Mochi saling menghadap, keduanya 3/4
DUA9 = cari_grid([_n9, _m9], [_d9, _r9, _k9],  # sengaja berdampingan
                  [14.1, 13.9, 14.4], [3.0, 3.4, 2.6], [-36.8, -36.2, -37.4], [[14.1, 2.3, -43.9], [14.0, 2.4, -43.9]])
# Nara melirik Dodi: 3/4 dari timur laut
NARA9_CAM = cari_grid([_n9b], _s9, [16.0, 15.6, 16.4], [3.8, 3.4, 4.2], [-39.2, -38.6, -39.8], [[13.9, 3.1, -43.95]])
# Dodi sudah menatap mereka: 3/4 dari barat laut
DODI9_CAM = cari_grid([_d9], _s9, [13.6, 13.9, 14.2], [3.8, 4.2, 3.4], [-39.4, -38.8, -40.0], [[16.2, 3.1, -43.6]])
print("KAMERA9", LEBAR9["dari"], DUA9["dari"], NARA9_CAM["dari"], DODI9_CAM["dari"])
adegan("nara-mochi", D9, LEBAR9, akt, teks="Kamu juga lihat, *kan?*", pembicara="NARA", suaraDetik=SD9, gang=True, mulutGang=True,
       musik="misteri", narasiMulai=N9, ekor=0.5,
       balas=[{"tokoh": "mochi", "pembicara": "MOCHI", "sid": "nara-mochi-balas2", "teks": "Iya. Dari awal *aku lihat.*", "detik": BALAS9}],
       sfx=langkah([x for x in akt if x["aksi"] == "jalan" and x["tokoh"] in ("raka", "nara")], 0.42) + [{"detik": 0.3, "jenis": "erang2"}]
           + kepak(kel9[1], 0, TERBANG9[1] - TERBANG9[0], 0.25),
       # lebar: semua berdiri -> Nara & Mochi berbisik -> Mochi mengangguk -> Nara melirik ke Dodi ->
       # Dodi sudah menatap, datar -> Nara curiga (narasi)
       shot=[{"detik": round(SD9 - 0.3, 2), "kamera": DUA9},
             {"detik": round(LIRIK9 - 0.1, 2), "kamera": NARA9_CAM},
             {"detik": round(LIRIK9 + 0.8, 2), "kamera": DODI9_CAM},
             {"detik": round(N9 + 1.0, 2), "kamera": NARA9_CAM}])


# ================= ADEGAN 10a — KELUAR DARI GANG =================
# Satu per satu lewat celah ujung mobil (Raka memimpin), lalu lari ke barat menyusuri jalan melintang, menjauhi gerombolan.
CELAH = (17.08, -44.4)
JALAN_S = (17.1, -47.3)
def keluar(t, awal, t0, x_akhir, z_jalan, lewat=None):
    tahap, pos, t_ = [], awal, t0
    titik = ([lewat] if lewat else []) + [CELAH, JALAN_S, (x_akhir, z_jalan)]
    for q in titik:
        d = math.hypot(q[0] - pos[0], q[1] - pos[1])
        if d < 0.05:
            continue
        t1 = round(t_ + d / 5.0, 2)
        tahap.append(dict(aksi="lari", dari=pos, ke=list(q), t0=round(t_, 2), t1=t1, hadap=arah(pos, q),
                          ekspresi="datar" if t == "dodi" else "tegang"))
        pos, t_ = q, t1
    return tahap
D10A = 2.6
t_raka = keluar("raka", RAKA9, 0.25, 4.0, -48.6)
t_dodi = keluar("dodi", SEMBUNYI["dodi"], 0.45, 4.6, -49.3)
t_nara = keluar("nara", NARA9, 0.4, 5.4, -48.2, lewat=(15.9, -43.0))
t_mochi = keluar("mochi", MOCHI9, 0.62, 6.0, -49.0, lewat=(15.7, -42.8))
akt10a = []
for t, th in (("raka", t_raka), ("dodi", t_dodi), ("nara", t_nara), ("mochi", t_mochi)):
    akt10a += rangkai(t, th)
kel10a = [aktor("kelabu", KEL9_ATAP, "diam", "sakti", 180, y=3.45, putarKe={"detik": 0.5, "hadap": -95}, tampil=[0, 1.0]),
          aktor("kelabu", KEL9_ATAP, "terbang", "sakti", -95, y=3.45, yKe=3.0, ke=[4.0, -48.4], tunda=1.0, selesai=3.6,
                hadapAwal=-95, tampil=[1.0, 99])]
zomb10a = lanjut_gerombolan(zomb9, D9, D10A)
KELUAR10 = {"dari": [12.6, 5.0, -54.9], "ke": [12.4, 4.9, -54.6], "lihat": [16.4, 2.2, -46.4], "lihatKe": [15.6, 2.2, -46.8]}
cek("keluar10-raka", KELUAR10, aktor("raka", JALAN_S, "lari", "tegang", -95, y=0), [])
adegan("keluar-gang", D10A, KELUAR10, akt10a + kel10a + zomb10a, gang=True, mulutGang=True, musik="tegang", ekor=0.2,
       sfx=langkah([x for x in akt10a if x["tokoh"] in ("raka", "nara")], 0.36) + kepak(kel10a[1], 0, 2.0, 0.3))

# ================= ADEGAN 10b — LARI MENUJU JEMBATAN =================
# Lokasi baru: jembatan berkabut, lampu rumah sakit di ujung. Establishing tinggi dari belakang rombongan, lalu lari.
NARASI.update({"lari-ke-jembatan": "Jembatan itu *satu-satunya jalan* ke rumah sakit."})
KOLOM = {"nara": -1.0, "dodi": 0.3, "raka": 1.6, "mochi": 0.9}     # urutan barat->timur di jembatan: Nara, Dodi, Raka
Z0_10B = {"raka": 8.0, "nara": 8.6, "dodi": 9.2, "mochi": 10.2}
D10B = 5.5
LAJU = 5.4
Z1_10B = {t: round(z - LAJU * D10B, 2) for t, z in Z0_10B.items()}
akt10b = [aktor(t, (KOLOM[t], Z0_10B[t]), "lari", "datar" if t == "dodi" else "tegang", 180, y=0,
                ke=[KOLOM[t], Z1_10B[t]], tunda=0, selesai=D10B) for t in KOLOM]
KEL_X, KEL_Y = -0.2, 3.3
kel10b = aktor("kelabu", (KEL_X, 9.0), "terbang", "sakti", 180, y=KEL_Y, yKe=KEL_Y, ke=[KEL_X, round(9.0 - LAJU * D10B, 2)],
               tunda=0, selesai=D10B)
JEMBATAN_LEBAR = {"dari": [2.6, 7.2, 19.5], "ke": [2.2, 6.6, 15.5], "lihat": [0.4, 3.0, -16.0], "lihatKe": [0.4, 3.0, -24.0]}
# Lari dari depan (kamera mundur di depan rombongan): wajah tegang Raka & Nara, Dodi datar
LARI10_DEPAN = {"dari": [1.9, 3.7, -14.5], "ke": [1.7, 3.6, -30.0], "lihat": [0.4, 2.6, -6.0], "lihatKe": [0.4, 2.6, -21.7]}
adegan("lari-ke-jembatan", D10B, JEMBATAN_LEBAR, akt10b + [kel10b], latar="jembatan", musik="tegang", transisi="gelap",
       narasiMulai=round(D10B - durasi_suara("narasi-lari-ke-jembatan") - 0.3, 2), ekor=0.3,
       sfx=langkah([a for a in akt10b if a["tokoh"] in ("raka", "dodi")], 0.36) + kepak(kel10b, 0, D10B, 0.32) + [{"detik": 0.1, "jenis": "angin"}],
       shot=[{"detik": 2.6, "kamera": LARI10_DEPAN}])

# ================= ADEGAN 11 — RAKA DAN IBU =================
# Di tengah jembatan Raka memperlambat langkah, menatap cahaya rumah sakit (kamera dari depan): "Sedikit lagi, Bu."
# Ketiganya berhenti sebaris (Nara - Dodi - Raka). Kamera beralih ke belakang mereka; rumah sakit di ujung kabut. Narasi.
NARASI.update({"jembatan": "Sedikit lagi. Itu yang *terus kukatakan* pada diriku sendiri."})
HENTI_J = {"raka": -37.5, "dodi": -37.6, "nara": -37.4, "mochi": -36.4}
LAMBAT11 = 1.9
SD11 = 2.5
d_jb = durasi_suara("jembatan")
STOP11 = 4.3
N11 = round(SD11 + d_jb + 0.45, 2)
D11 = round(N11 + durasi_suara("narasi-jembatan") + 0.5, 1)
akt11 = []
for t in KOLOM:
    z0 = Z1_10B[t]
    z_l = round(z0 - LAJU * LAMBAT11, 2)
    eks = "datar" if t == "dodi" else ("sedih" if t == "raka" else "tegang")
    tahap = [dict(aksi="lari", dari=(KOLOM[t], z0), ke=[KOLOM[t], z_l], t0=0, t1=LAMBAT11, hadap=180, ekspresi=eks),
             dict(aksi="jalan", dari=(KOLOM[t], z_l), ke=[KOLOM[t], HENTI_J[t]], t0=LAMBAT11, t1=STOP11, hadap=180, ekspresi=eks)]
    tahap.append(dict(aksi="diam", dari=(KOLOM[t], HENTI_J[t]), t0=STOP11, hadap=180, ekspresi=eks, **({"bicara": True} if t == "raka" else {})))
    akt11 += rangkai(t, tahap)
    if t == "raka":
        akt11[-2]["bicara"] = True
KEL_J = (4.75, -37.0)
kel11 = [aktor("kelabu", (KEL_X, round(9.0 - LAJU * D10B, 2)), "terbang", "sakti", 180, y=KEL_Y, yKe=1.5, ke=list(KEL_J),
               lewat=[2.6, -30.0], tunda=0, selesai=3.4, tampil=[0, 3.43]),
         aktor("kelabu", KEL_J, "diam", "sakti", 200, y=1.5, tampil=[3.43, 99])]
_r11 = aktor("raka", (KOLOM["raka"], HENTI_J["raka"]), "diam", "sedih", 180, y=0)
_s11 = [_r11] + [aktor(t, (KOLOM[t], HENTI_J[t]), "diam", "datar", 180, y=0) for t in ("nara", "dodi", "mochi")] + [aktor("kelabu", KEL_J, "diam", "sakti", 200, y=1.5)]
# Dari depan (kamera diam): Raka mendekat lalu berhenti, wajah menatap cahaya di belakang kamera
DEPAN11 = cari_grid([_r11], _s11, [2.4, 2.8, 2.0], [3.6, 3.9], [-45.5, -46.2, -44.8], [[1.5, 3.0, -37.5]])
# Dari belakang: barisan Nara-Dodi-Raka, rumah sakit di ujung kabut
BELAKANG11 = {"dari": [0.5, 3.2, -29.6], "ke": [0.5, 3.3, -30.6], "lihat": [0.4, 4.6, -120.0]}
adegan("jembatan", D11, DEPAN11, akt11 + kel11, teks="Sedikit lagi, *Bu.*", pembicara="RAKA", suaraDetik=SD11, latar="jembatan",
       musik="misteri", narasiMulai=N11, ekor=0.5, teksSampai=round(SD11 + d_jb + 0.25, 2),
       sfx=langkah([a for a in akt11 if a["tokoh"] in ("raka", "nara") and a["aksi"] in ("lari", "jalan")], 0.4) + kepak(kel11[0], 0, 3.4, 0.3),
       shot=[{"detik": round(N11 - 0.2, 2), "kamera": BELAKANG11}])


# ================= ADEGAN 12 — SOSOK KEDUA MUNCUL =================
# Lampu jembatan (LAMPU_SOSOK x 3,9 z -58) berkedip; di bawahnya seseorang berdiri membelakangi rombongan, kepala tertunduk.
# Kamera pelan mendekat dari belakang sosok (rombongan kecil di kejauhan) -> wajah Raka: "Siapa itu?" -> sosok mengangkat
# kepala & menoleh, mata merah redup sesaat -> rombongan: Dodi masih di antara Raka dan Nara. Narasi.
# Garis aksi rombongan-sosok = sumbu z; semua kamera di sisi timur sumbu (x >= 0,4) supaya arah layar konsisten.
NARASI.update({"sosok-muncul": "Tapi... Dodi *ada di sini.* Bersama kami."})
FIG0 = (2.9, -60.5)                         # di tepi cahaya lampu, membelakangi rombongan
FIG1 = (2.5, -57.0)                         # tepat di bawah cahaya (adegan 13)
POS_J = {t: (KOLOM[t], HENTI_J[t]) for t in KOLOM}
KEDIP12 = 0.35
SD12 = 3.45
d_sm = durasi_suara("sosok-muncul")
ANGKAT12 = round(SD12 + d_sm + 0.15, 2)
TOLEH12 = round(ANGKAT12 + 0.7, 2)
MERAH12 = (round(TOLEH12 + 0.55, 2), round(TOLEH12 + 1.55, 2))
N12 = round(MERAH12[1] + 0.25, 2)
D12 = round(N12 + durasi_suara("narasi-sosok-muncul") + 0.5, 1)
H_FIG = arah(FIG0, POS_J["raka"])
sosok12 = aktor("dodi2", FIG0, "angkatKepala", "datar", 180, y=0, tunda=ANGKAT12,
                putarKe={"detik": TOLEH12, "hadap": 180 + 150}, mataMerah=[MERAH12[0], MERAH12[1]], mataKuat=0.6)
sosok12["ganti"] = {"detik": ANGKAT12, "ekspresi": "datar", "aksi": "angkatKepala"}
def tegak(t, eks, **kw):
    return aktor(t, POS_J[t], "diam", eks, 180, y=0, **kw)
raka12 = tegak("raka", "sedih", bicara=True, ganti={"detik": KEDIP12 + 0.9, "ekspresi": "kaget"})
nara12 = tegak("nara", "tegang", ganti={"detik": KEDIP12 + 1.1, "ekspresi": "takut"})
dodi12 = tegak("dodi", "datar")
mochi12 = tegak("mochi", "takut")
kel12 = aktor("kelabu", KEL_J, "diam", "sakti", 200, y=1.5, putarKe={"detik": KEDIP12 + 0.6, "hadap": 185})
akt12 = [sosok12, raka12, nara12, dodi12, mochi12, kel12]
_s12 = [aktor("raka", POS_J["raka"], "diam", "kaget", 180, y=0), aktor("nara", POS_J["nara"], "diam", "takut", 180, y=0),
        aktor("dodi", POS_J["dodi"], "diam", "datar", 180, y=0), aktor("mochi", POS_J["mochi"], "diam", "takut", 180, y=0),
        aktor("kelabu", KEL_J, "diam", "sakti", 185, y=1.5)]
_f12 = aktor("dodi2", FIG0, "diam", "datar", 330 - 360, y=0)
# A. Dari belakang rombongan: lampu berkedip, sosok tampak di bawahnya (jauh, di tengah kabut)
POV12 = {"dari": [3.7, 4.4, -30.4], "ke": [3.65, 4.3, -31.2], "lihat": [2.9, 2.6, -60.5]}
# B. Kamera pelan mendekati punggung sosok (dari arah rombongan): wajah belum terlihat
BELAKANG_SOSOK = {"dari": [4.2, 4.6, -49.5], "ke": [3.9, 4.2, -53.0], "lihat": [2.9, 2.8, -60.5]}
# C. Raka 3/4 dari depan (antara rombongan & sosok, sisi timur)
RAKA12_CAM = cari_grid([_s12[0]], _s12, [2.6, 3.0, 2.2], [3.7, 4.0], [-44.6, -45.2, -44.0], [[1.6, 3.1, -37.5]])
# D. Sosok: dari arah rombongan, saat mengangkat kepala & menoleh
SOSOK12_CAM = {"dari": [2.3, 3.6, -50.4], "ke": [2.35, 3.55, -51.2], "lihat": [2.9, 3.1, -60.5]}
# E. Rombongan dari depan: Raka - Dodi - Nara, Dodi di tengah, datar
ROMBONGAN12 = cari_grid(_s12[:3], _s12, [0.6, 0.9, 0.3], [3.8, 4.2, 3.4], [-46.4, -47.0, -45.8], [[0.3, 2.7, -37.5]])
adegan("sosok-muncul", D12, POV12, akt12, teks="Siapa itu?", pembicara="RAKA", suaraDetik=SD12, latar="jembatan", lampuKedip=[KEDIP12],
       musik="tegang", narasiMulai=N12, ekor=0.5, teksSampai=round(SD12 + d_sm + 0.3, 2),
       # Nara berbisik (di luar bingkai, saat sosok mengangkat kepala); harus selesai sebelum narasi
       balas=[{"tokoh": "nara", "pembicara": "NARA", "sid": "sosok-muncul-balas", "teks": "Jangan ada yang *bergerak.*", "detik": round(ANGKAT12 + 0.1, 2)}],
       sfx=[{"detik": KEDIP12, "jenis": "dengung"}, {"detik": round(KEDIP12 + 0.45, 2), "jenis": "dengung"},
            {"detik": 1.8, "jenis": "detak"}, {"detik": round(MERAH12[0] - 0.05, 2), "jenis": "riser"}],
       shot=[{"detik": 1.75, "kamera": BELAKANG_SOSOK},
             {"detik": round(SD12 - 0.25, 2), "kamera": RAKA12_CAM},
             {"detik": round(ANGKAT12 - 0.1, 2), "kamera": SOSOK12_CAM},
             {"detik": round(MERAH12[1] + 0.05, 2), "kamera": ROMBONGAN12}])

# ================= ADEGAN 13 — SOSOK MELANGKAH KE CAHAYA =================
# Sosok melangkah ke bawah cahaya: Dodi, kaos hijau kotor & sobek. Lebar: dua Dodi dalam satu bingkai (>= 2 dtk).
# Mochi bersembunyi di belakang kaki Raka; Nara menjauh dari Dodi di sampingnya. Close-up bergantian: Dodi kedua, Dodi
# pertama (diam, datar, tidak terkejut). Narasi.
NARASI.update({"sosok-maju": "Dua wajah yang sama. Dan hanya *satu* yang bisa jadi Dodi."})
H_FIG1 = arah(FIG1, POS_J["raka"])
MAJU13 = (0.2, 2.6)
LEBAR13 = 2.6
REAKSI13 = round(LEBAR13 + 2.2, 2)
N13 = round(REAKSI13 + 0.3, 2)
D13 = round(N13 + durasi_suara("narasi-sosok-maju") + 0.5, 1)
MOCHI13 = (1.85, -36.6)                     # di balik kaki Raka (dari arah sosok)
NARA13 = (-2.05, -36.9)                     # menjauh dari Dodi
sosok13 = rangkai("dodi2", [
    dict(aksi="diam", dari=FIG0, t0=0, hadap=330 - 360, ekspresi="datar"),
    dict(aksi="jalan", dari=FIG0, ke=list(FIG1), t0=MAJU13[0], t1=MAJU13[1], hadap=arah(FIG0, FIG1), ekspresi="datar"),
    dict(aksi="diam", dari=FIG1, t0=MAJU13[1], hadap=H_FIG1, ekspresi="sedih")])
mochi13 = rangkai("mochi", [
    dict(aksi="diam", dari=POS_J["mochi"], t0=0, hadap=180, ekspresi="takut"),
    dict(aksi="jalan", dari=POS_J["mochi"], ke=list(MOCHI13), t0=LEBAR13 + 0.3, t1=LEBAR13 + 1.1, hadap=arah(POS_J["mochi"], MOCHI13), ekspresi="takut"),
    dict(aksi="diam", dari=MOCHI13, t0=LEBAR13 + 1.1, hadap=190, ekspresi="takut")])
nara13 = rangkai("nara", [
    dict(aksi="diam", dari=POS_J["nara"], t0=0, hadap=180, ekspresi="takut"),
    dict(aksi="jalan", dari=POS_J["nara"], ke=list(NARA13), t0=LEBAR13 + 0.6, t1=LEBAR13 + 1.5, hadap=180, ekspresi="takut"),
    dict(aksi="diam", dari=NARA13, t0=LEBAR13 + 1.5, hadap=160, ekspresi="takut")])
akt13 = sosok13 + mochi13 + nara13 + [tegak("raka", "kaget"), tegak("dodi", "datar"),
                                       aktor("kelabu", KEL_J, "diam", "sakti", 185, y=1.5)]
_f13 = aktor("dodi2", FIG1, "diam", "sedih", H_FIG1, y=0)
_s13 = [_f13, aktor("raka", POS_J["raka"], "diam", "kaget", 180, y=0), aktor("dodi", POS_J["dodi"], "diam", "datar", 180, y=0),
        aktor("nara", NARA13, "diam", "takut", 160, y=0), aktor("mochi", MOCHI13, "diam", "takut", 190, y=0),
        aktor("kelabu", KEL_J, "diam", "sakti", 185, y=1.5)]
SOSOK13_CAM = {"dari": [1.9, 3.6, -49.2], "ke": [1.95, 3.55, -49.8], "lihat": [2.6, 3.0, -58.0], "lihatKe": [2.5, 3.0, -57.0]}
# Lebar dua Dodi: dari belakang rombongan, tinggi; Dodi pertama (kaos hijau, tengah) & Dodi kedua di bawah lampu
DUA_DODI = {"dari": [-1.6, 5.6, -29.0], "ke": [-1.4, 5.4, -29.8], "lihat": [1.3, 2.2, -50.0]}
REAKSI13_CAM = cari_grid(_s13[1:4], _s13, [0.4, 0.8, 0.0], [3.9, 4.3], [-46.6, -47.2, -46.0], [[0.0, 2.6, -37.3]])
SOSOK13_DEKAT = cari_grid([_f13], _s13, [1.5, 1.2, 1.8], [3.5, 3.8], [-51.6, -52.2, -51.0], [[2.5, 3.1, -57.0]])
DODI13_DEKAT = cari_grid([_s13[2]], _s13, [-0.6, -0.3, -0.9], [3.6, 3.9], [-43.2, -43.8, -42.6], [[0.3, 3.1, -37.6]])
adegan("sosok-maju", D13, SOSOK13_CAM, akt13, latar="jembatan", musik="tegang", narasiMulai=N13, ekor=0.5,
       sfx=[{"detik": round(MAJU13[0] + 0.25 + k * 0.62, 2), "jenis": "langkah" if k % 2 else "langkah2"} for k in range(4)]
           + [{"detik": round(LEBAR13 + 0.1, 2), "jenis": "detak"}, {"detik": round(LEBAR13 + 1.1, 2), "jenis": "detak"}],
       shot=[{"detik": LEBAR13, "kamera": DUA_DODI},
             {"detik": REAKSI13, "kamera": REAKSI13_CAM},
             {"detik": round(N13 + 1.6, 2), "kamera": SOSOK13_DEKAT},
             {"detik": round(N13 + 2.9, 2), "kamera": DODI13_DEKAT}])

# ================= ADEGAN 14 — CLIFFHANGER =================
# Close-up Dodi kedua 3/4, menatap Raka: "Raka... yang bersamamu itu bukan aku." -> potong 0,8 dtk ke Dodi di samping
# Raka (datar, mata TIDAK merah) -> potong keras ke hitam. Tanpa narasi.
SD14 = 0.35
d_ch = durasi_suara("cliffhanger")
POTONG14 = round(SD14 + d_ch + 0.1, 2)
D14 = round(POTONG14 + 0.8, 2)
akt14 = [aktor("dodi2", FIG1, "diam", "sedih", H_FIG1, y=0, bicara=True), tegak("raka", "kaget"), tegak("dodi", "datar"),
         aktor("nara", NARA13, "diam", "takut", 160, y=0), aktor("mochi", MOCHI13, "diam", "takut", 190, y=0),
         aktor("kelabu", KEL_J, "diam", "sakti", 185, y=1.5)]
SOSOK14 = cari_grid([_f13], _s13, [3.4, 3.1, 3.7], [3.4, 3.6], [-52.6, -52.2, -53.0], [[2.5, 3.2, -57.0]])
DODI14 = cari_grid([_s13[2]], _s13, [-0.4, -0.7], [3.5, 3.7], [-42.4, -42.0], [[0.3, 3.2, -37.6]])
adegan("cliffhanger", D14, SOSOK14, akt14, teks="Raka... yang bersamamu itu *bukan aku.*", pembicara="???", suaraDetik=SD14,
       latar="jembatan", musik="diam", teksSampai=POTONG14, sfx=[{"detik": round(POTONG14, 2), "jenis": "detak"}],
       shot=[{"detik": POTONG14, "kamera": DODI14}])

# ================= ADEGAN 15 — PENUTUP =================
adegan("bersambung", 5.0, SOSOK14, akt14[1:], latar="jembatan", musik="tegang", akhir=True, transisi="potong", hitamDetik=0,
       suaraDetik=0.3,
       tanya="Ada *dua Dodi*...\nMana yang *asli?*\nTulis tebakanmu di *komentar!*", sfx=[{"detik": 0.0, "jenis": "hit"}, {"detik": 1.2, "jenis": "ding"}])

ep = {"judulSerial": "KOTA ZOMBIE", "part": 4, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "musikSilang": 0.8, "redamMusik": 0.6, "kuatMusik": 1.3, "adegan": A}
with open("src/serial/episode4.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
