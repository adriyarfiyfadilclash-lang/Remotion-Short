"""Membangun src/serial/episode6.json (KOTA ZOMBIE Part 6: "Pasien Tiga Belas B").

Naskah: naskah/kota-zombie-part6.md. Helper disalin dari scripts/episode5.py (mesin sama).
Latar: interior rumah sakit (src/serial/LatarRS.tsx), satu dunia dengan halaman depan Part 5.

Naskah: naskah/kota-zombie-part4.md (FINAL v1). Dibangun adegan per adegan; tiap adegan diperiksa pengguna
sebelum adegan berikutnya ditambahkan. Mesin, kamera, dan aturan penataan sama dengan Part 3 (scripts/episode3.py).
Pemakaian: PYTHONPATH=scripts python3 scripts/episode6.py
"""
import json
import math
import os
import wave

import numpy as np

from kamera import bingkai

SUARA = "public/suara/episode6"
Y = 8  # tinggi lantai atap


_BARIS = {b["id"]: b["teks"] for f in ("naskah/part6-baris.json", "naskah/part6-v2-baris.json") for b in json.load(open(f))}


def durasi_suara(id_):
    p = f"{SUARA}/{id_}.wav"
    if not os.path.exists(p):
        # Sementara (suara belum selesai dibuat): perkiraan dari panjang teks, agar still bisa diperiksa lebih dulu
        return round(len(_BARIS[id_]) * 0.075 + 0.4, 2) if id_ in _BARIS else 0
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
GELANG = {"dodi2": "pasien", "dodi": "bekas"}

def amplop(id_, fps=30):
    """Keras-lembut suara per frame (digit 0-9) untuk menggerakkan mulut tokoh yang bicara."""
    if not os.path.exists(f"{SUARA}/{id_}.wav"):
        return "5" * int(durasi_suara(id_) * fps)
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


# Benda yang bisa menghalangi kamera: (x, z, jari-jari, y bawah, y atas). Jembatan: tidak ada benda besar.
HALANGAN = []
PLATFORM = []
KLIP_LAYAR = True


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


# Narasi pembawa cerita setelah dialog tiap adegan (suara: public/suara/episode6/narasi-<id>.wav)
NARASI = {}  # diisi di bawah
NARASI_HAL = {}  # narasi panjang dipecah per halaman (maks 2 baris): [(teks, detik sejak narasi mulai)]
JEDA_NARASI = 0.3


def mulai_narasi(id_, suara_detik=0.1):
    """Detik mulai narasi pembawa cerita: sesudah dialog selesai + jeda singkat."""
    return round(suara_detik + durasi_suara(id_) + JEDA_NARASI, 1)


MAKS_DIALOG, MAKS_NARASI = 40, 50   # batas huruf per halaman subtitle (font dialog 76 px / narasi 64 px: +-2 baris)


def pecah(teks, maks):
    """Pecah subtitle panjang menjadi halaman <= maks huruf (tanpa '*'). Utamakan potong di akhir kalimat (. ! ? ...),
    lalu koma, lalu spasi; halaman seimbang. Hasil: [(teks_halaman, porsi_mulai 0..1)]. Penanda '*' tetap berpasangan."""
    polos = teks.replace("*", "")
    if len(polos) <= maks:
        return [(teks, 0.0)]
    kata = teks.split(" ")
    panjang = lambda ks: len(" ".join(ks).replace("*", ""))

    def mutu(i):
        akhir = kata[i - 1].replace("*", "")[-1:]
        kelas = 0 if akhir in ".!?" else 1 if akhir == "," else 2
        a, b = panjang(kata[:i]), panjang(kata[i:])
        return (min(a, b) < 10, max(a, b) > maks, kelas, abs(a - b))

    i = min(range(1, len(kata)), key=mutu)
    a, b = " ".join(kata[:i]), " ".join(kata[i:])
    if a.count("*") % 2:
        a, b = a + "*", "*" + b
    porsi = len(a.replace("*", "")) / len(polos)
    depan = [(t, q * porsi) for t, q in pecah(a, maks)]
    return depan + [(t, porsi + q * (1 - porsi)) for t, q in pecah(b, maks)]


def halaman(teks, mulai, durasi, maks):
    """[{teks, detik}] untuk subtitle berhalaman; None bila cukup satu halaman."""
    h = pecah(teks, maks)
    if len(h) < 2:
        return None
    return [{"teks": t, "detik": round(mulai + q * durasi, 2)} for t, q in h]


def adegan(id_, detik, kamera, aktor_, teks=None, pembicara=None, sfx=None, musik="misteri", ekor=0.45, **kw):
    """Shot dengan "detik" berupa teks "n+X" dimulai X detik setelah narasi mulai."""
    for x in aktor_:  # gelang pasien Dodi kedua & bekas gelang Dodi pertama (kesinambungan Part 5)
        if x["tokoh"] in GELANG:
            x.setdefault("gelang", GELANG[x["tokoh"]])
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
        a["suara"] = f"suara/episode6/{sid}.wav"
        a["detik"] = max(detik, round(d + a.get("suaraDetik", 0.1) + 0.7, 1))
        akhir_suara = a.get("suaraDetik", 0.1) + d
        if any(x.get("bicara") for x in aktor_):
            a["mulut"] = amplop(sid)
        if teks:
            hl = halaman(teks, a.get("suaraDetik", 0.1), d, MAKS_DIALOG)
            if hl:
                a["teksHal"] = hl
    if balas:
        a["balas"] = []
        for b in balas:
            mulai = b["detik"] if "detik" in b else round(akhir_suara + b.get("jeda", 0.35), 2)
            db = durasi_suara(b["sid"])
            assert db, f"suara balasan {b['sid']} belum ada"
            a["balas"].append({"tokoh": b["tokoh"], "pembicara": b["pembicara"], "teks": b["teks"],
                               "suara": f"suara/episode6/{b['sid']}.wav", "detik": mulai, "mulut": amplop(b["sid"])})
            hl = halaman(b["teks"], mulai, db, MAKS_DIALOG)
            if hl:
                a["balas"][-1]["halaman"] = hl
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
        a["narasi"] = {"teks": NARASI[id_], "detik": m, "suara": f"suara/episode6/{nid}.wav"}
        if id_ in NARASI_HAL:
            a["narasi"]["halaman"] = [{"teks": t, "detik": round(m + d, 2)} for t, d in NARASI_HAL[id_]]
        else:
            hl = halaman(NARASI[id_], m, dn, MAKS_NARASI)
            if hl:
                a["narasi"]["halaman"] = hl
        a["detik"] = round(m + dn + ekor, 1)
    for i, bl in enumerate(a.get("balas", [])):  # subtitle balasan tampil sampai balasan berikutnya / narasi / akhir adegan
        lanjut = [x for x in a["balas"][i + 1:] if x["suara"] != bl["suara"]]  # baris serempak (suara sama) tidak memotong
        nxt = lanjut[0]["detik"] if lanjut else a["narasi"]["detik"] if "narasi" in a else a["detik"]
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


def gerombolan(t_mulai, n, durasi_adegan, jeda=0.55, laju=1.5):
    z_ = []
    for i in range(n):
        tk, zz = GEROMBOL[i % len(GEROMBOL)]
        t0 = t_mulai + i * jeda
        x0, x1 = 8.5, 8.5 + laju * (durasi_adegan + 1 - t0)
        z_.append(aktor(tk, (x0, zz), "zombie", "zombie", 90, y=0, ke=[round(x1, 2), zz], tunda=round(t0, 2), selesai=durasi_adegan + 1))
    return z_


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


X_RENTANG = (-4.0, 4.0)   # di jembatan: kamera tetap di atas lantai jembatan (tidak di luar pagar)


def _sudut_beda(a, b):
    return abs((a - b + 180) % 360 - 180)


def bingkai_ok(k, t, wajah=True, maks_sudut=70):
    """Wajah `t` menghadap kamera (<= maks_sudut), kepala di dalam layar dan di atas area subtitle."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(t["tokoh"], UKURAN_ORANG)
    y0 = t.get("y", Y)
    for cam in (k["dari"], k.get("ke", k["dari"])):
        if wajah:
            ke_kam = math.degrees(math.atan2(cam[0] - t["dari"][0], cam[2] - t["dari"][1]))
            if _sudut_beda(ke_kam, t.get("hadap", 0)) > maks_sudut:
                return False
        from kamera import _proyeksi
        P = np.array([(t["dari"][0], y0 + h, t["dari"][1]), (t["dari"][0], y0 + h * 0.82, t["dari"][1])], float)
        xs, ys, zc = _proyeksi(P, np.array(cam, float), np.array(k["lihat"], float))
        if zc.min() < 1.5 or abs(xs).max() > 0.8 or ys[0] > 0.84 or ys[1] < -0.3:
            return False
    return True


def cari_wajah(wajah, semua, terlihat=(), r_list=None, y_list=None, off_list=(0, 20, -20, 35, -35, 50, -50, 65, -65),
               lihat_y=None, dasar=None, dorong=0.3, x_rentang=None, maks_sudut=70, z_rentang=None):
    """Medium shot yang wajah semua tokoh `wajah` menghadap kamera & tidak terhalang; tokoh `terlihat` cukup tidak terhalang.
    Kamera dicari melingkari titik tengah para tokoh, mulai dari arah hadap rata-rata mereka."""
    from kamera import UKURAN, UKURAN_ORANG
    target = list(wajah) + list(terlihat)
    if x_rentang is None:
        x_rentang = X_RENTANG
    cx = sum(t["dari"][0] for t in target) / len(target)
    cz = sum(t["dari"][1] for t in target) / len(target)
    kecil = all(t["tokoh"] in UKURAN for t in target)
    if dasar is None:
        vx = sum(math.sin(math.radians(t.get("hadap", 0))) for t in wajah) + 1e-9
        vz = sum(math.cos(math.radians(t.get("hadap", 0))) for t in wajah)
        dasar = math.degrees(math.atan2(vx, vz))
    r_list = r_list or ((3.6, 4.4, 5.4, 6.5) if kecil else (5.5, 6.5, 7.8, 9.0))
    y_list = y_list or ((1.8, 2.4, 3.0) if kecil else (3.4, 3.9, 4.6))
    if lihat_y is None:
        lihat_y = sum(t.get("y", Y) + UKURAN.get(t["tokoh"], UKURAN_ORANG)[1] * (0.55 if kecil else 0.66) for t in target) / len(target)
    lain = lambda t: [o for o in semua if o is not t and o not in target] + [o for o in target if o is not t]
    for off in off_list:
        for r in r_list:
            for y in y_list:
                sd = math.radians(dasar + off)
                c = [round(cx + math.sin(sd) * r, 2), y, round(cz + math.cos(sd) * r, 2)]
                if x_rentang and not x_rentang[0] <= c[0] <= x_rentang[1]:
                    continue
                if z_rentang and not z_rentang[0] <= c[2] <= z_rentang[1]:  # di dalam ruangan: kamera tidak menembus dinding
                    continue
                k = {"dari": c, "ke": [round(c[0] - math.sin(sd) * dorong, 2), round(y - 0.05, 2), round(c[2] - math.cos(sd) * dorong, 2)],
                     "lihat": [round(cx, 2), round(lihat_y, 2), round(cz, 2)]}
                if any(math.hypot(c[0] - o["dari"][0], c[2] - o["dari"][1]) < 1.6 for o in semua):
                    continue
                if all(bingkai_ok(k, t, t in wajah, maks_sudut) and not _terhalang(k, t, lain(t), True) and
                       not _terhalang(k | {"dari": k["ke"]}, t, lain(t), True) for t in target):
                    return k
    print("PERINGATAN: shot terhalang/wajah tidak terlihat di adegan ke-", len(A) + 1, [t["tokoh"] for t in target])
    return k




def cari_bebas(t, lain, xs, zs, ys, maks=60, jarak=(3.2, 7.5), lihat_turun=0.4, dorong=0.25):
    """Kamera manual hasil pencarian grid: wajah t menghadap kamera (<= maks derajat), tidak terhalang, jarak wajar.
    Dipilih yang paling menghadap wajah, lalu jarak terdekat ke 4,8."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(t["tokoh"], UKURAN_ORANG)
    wy = t.get("y", 0) + h * 0.8
    terbaik = None
    for x in xs:
        for z in zs:
            r = math.hypot(x - t["dari"][0], z - t["dari"][1])
            if not jarak[0] <= r <= jarak[1] or any(math.hypot(x - o["dari"][0], z - o["dari"][1]) < 1.4 for o in lain):
                continue
            sd = _sudut_beda(math.degrees(math.atan2(x - t["dari"][0], z - t["dari"][1])), t.get("hadap", 0))
            if sd > maks:
                continue
            for y in ys:
                ux, uz = (t["dari"][0] - x) / r, (t["dari"][1] - z) / r
                k = {"dari": [round(x, 2), y, round(z, 2)], "ke": [round(x + ux * dorong, 2), round(y - 0.03, 2), round(z + uz * dorong, 2)],
                     "lihat": [t["dari"][0], round(wy - lihat_turun, 2), t["dari"][1]]}
                if all(bingkai_ok(c, t, True, maks + 5) and not _terhalang(c, t, lain, True) for c in (k, k | {"dari": k["ke"]})):
                    skor = (round(sd / 10), abs(r - 4.8), y)
                    if terbaik is None or skor < terbaik[0]:
                        terbaik = (skor, k)
    if terbaik is None:
        print("PERINGATAN: shot terhalang/wajah tidak terlihat (cari_bebas):", t["tokoh"], "adegan ke-", len(A) + 1)
        return bingkai([t], t.get("hadap", 0), miring=20)
    return terbaik[1]


def rentang(a, b, n):
    return [round(a + (b - a) * i / (n - 1), 2) for i in range(n)]


def ak(tokoh, pos, aksi="diam", ekspresi="datar", hadap=None, **kw):
    """Aktor di lantai (y = 0)."""
    return aktor(tokoh, pos, aksi, ekspresi, hadap, y=kw.pop("y", 0), **kw)


def statis(a, t=99, **ubah):
    """Salinan diam aktor pada posisi detik t (untuk pencarian sudut kamera)."""
    p = posisi(a, t)
    b = {k: v for k, v in a.items() if k not in ("ke", "lewat", "tunda", "selesai", "tampil", "putarKe", "ganti", "ganti2", "yKe")}
    b["dari"] = [round(p[0], 2), round(p[1], 2)]
    b["aksi"] = "diam"
    pk = a.get("putarKe")
    if pk:
        b["hadap"] = (pk[-1] if isinstance(pk, list) else pk)["hadap"]
    b.update(ubah)
    return b


# =====================================================================================================
#                                     ADEGAN PART 6
# =====================================================================================================
RSL = dict(latar="rumahsakit")
X_RENTANG = (-30.0, 30.0)
# Posisi akhir Part 5 (adegan cliffhanger): Raka memegang kartu Ibu di K_R, Nara, Mochi, Kelabu di tiang gerbang.
K_R = (1.6, -14.7)
N_K = (-1.0, -10.4)
M_K = (2.75, -13.9)
POS_K = (-2.3, -4.0)
D_K = {"dodi": (-0.6, -16.4), "dodi2": (3.9, -16.4)}   # kedua Dodi sedang berjalan ke pintu saat layar menghitam (Part 5)
LOBI11 = {"dari": [1.6, 4.6, -7.6], "ke": [1.55, 4.5, -8.3], "lihat": [0.9, 2.6, -26.0]}   # = Part 5 LOBI11


def dlm(area, **kw):
    """Parameter latar interior rumah sakit."""
    return dict(latar="rsdalam", rsArea=area, **kw)


# Dalam lobi: kamera tidak menembus dinding (x +-8, z -24..-32, langit-langit 5,4)
LOBI_X, LOBI_Z = (-10.5, 10.5), (-41.5, -24.5)

# ================= ADEGAN 0 — REKAP (sudut sama dengan akhir Part 5) =================
NARASI.update({"rekap": "Sebelumnya... dua Dodi berjalan masuk ke rumah sakit. Ke arah *kamar tiga belas.*"})
NARASI_HAL.update({"rekap": [("Sebelumnya... dua Dodi berjalan", 0), ("masuk ke rumah sakit. Ke arah *kamar tiga belas.*", 2.2)]})
D_IN = {"dodi": (0.4, -32.4), "dodi2": (2.8, -32.8)}   # berhenti di depan meja jaga (lobi dalam)
LEWAT0 = {"dodi": [-0.4, -23.2], "dodi2": [0.9, -23.2]}
SD0 = 0.5
akt0 = [ak("raka", K_R, "diam", "kaget", 180, pegang="kartu", ganti={"detik": round(SD0 - 0.1, 2), "ekspresi": "kaget", "aksi": "raih"}, bicara=True),
        ak("nara", N_K, "diam", "kaget", 180),
        ak("mochi", M_K, "diam", "takut", 185),
        ak("kelabu", POS_K, "diam", "curiga", 175, y=2.8)]
for t in ("dodi", "dodi2"):
    akt0.append(ak(t, D_K[t], "jalan", "datar", 180, ke=list(D_IN[t]), lewat=LEWAT0[t], tunda=0, selesai=7.5, fase0=0))
REKAP_CAM = {"dari": [-4.6, 5.6, -7.6], "ke": [-4.4, 5.5, -8.3], "lihat": [0.6, 2.2, -22.0]}
TERIAK0 = {"dari": [1.6, 3.3, -20.4], "ke": [1.6, 3.3, -20.9], "lihat": [1.6, 2.9, -14.7]}   # = Part 5 TERIAK12
adegan("rekap", 7, TERIAK0, akt0, teks="Dodi! Tunggu, *jangan masuk!*", pembicara="RAKA", sid="rekap-raka", suaraDetik=SD0,
       judul="KOTA ZOMBIE\n*PART 6*", judulSampai=2.4, musik="tegang", transisi="gelap", ekor=0.3, papanNyala=0, kartuSampai=0,
       sfx=[{"detik": 0.0, "jenis": "hit"}] + langkah(akt0, 0.42), shot=[{"detik": "n", "kamera": REKAP_CAM}], **RSL)
D0 = A[-1]["detik"]

# ================= ADEGAN 1 — LOBI DALAM =================
# Raka menyusul berlari, Nara & Mochi di belakangnya. Kedua Dodi berhenti di depan meja jaga, menatap lorong.
# Dodi kedua: "Aku pernah di sini..." Raka memegang tangan Dodi pertama: dingin.
NARASI.update({"lobi": "Rumah sakit ini sunyi. Tapi Dodi berjalan seperti... *orang yang pulang.*"})
NARASI_HAL.update({"lobi": [("Rumah sakit ini sunyi.", 0), ("Tapi Dodi berjalan seperti... *orang yang pulang.*", 1.9)]})
R_L, N_L, M_L = (-1.5, -31.2), (-3.6, -29.4), (3.6, -29.6)
d_ld = durasi_suara("lobi-dodi2")
SD1 = 3.9
BALAS1 = round(SD1 + d_ld + 0.45, 2)
H_LORONG = 100
akt1 = []
for t in ("dodi", "dodi2"):
    p0 = posisi(next(x for x in akt0 if x["tokoh"] == t), D0)
    pk = [{"detik": 1.2, "hadap": H_LORONG}]
    if t == "dodi":
        pk.append({"detik": round(BALAS1 - 0.2, 2), "hadap": arah(D_IN[t], R_L)})
    else:
        pk.append({"detik": round(SD1 - 0.4, 2), "hadap": arah(D_IN[t], R_L)})
    a = ak(t, [round(p0[0], 2), round(p0[1], 2)], "jalan", "datar", 180, ke=list(D_IN[t]), tunda=0, selesai=max(0.3, round(7.5 - D0, 2)), putarKe=pk, fase0=0)
    if t == "dodi2":
        a["bicara"] = True
        a["ganti"] = {"detik": round(SD1 - 0.3, 2), "ekspresi": "sedih"}
    akt1.append(a)
raka1 = rangkai("raka", [dict(aksi="lari", dari=K_R, ke=list(R_L), t0=0.1, t1=3.9, ekspresi="takut", pegang="kartu"),
                         dict(aksi="diam", dari=R_L, t0=3.9, hadap=arah(R_L, D_IN["dodi2"]), ekspresi="curiga", pegang="kartu",
                              putarKe={"detik": round(BALAS1 - 0.5, 2), "hadap": arah(R_L, D_IN["dodi"])},
                              ganti={"detik": round(BALAS1 - 0.3, 2), "ekspresi": "takut", "aksi": "raih"}, bicara=True)])
nara1 = rangkai("nara", [dict(aksi="lari", dari=N_K, ke=list(N_L), t0=0.6, t1=4.9, ekspresi="takut"),
                         dict(aksi="diam", dari=N_L, t0=4.9, hadap=arah(N_L, D_IN["dodi2"]), ekspresi="curiga")])
mochi1 = rangkai("mochi", [dict(aksi="lari", dari=M_K, ke=list(M_L), t0=0.4, t1=3.8, ekspresi="takut"),
                           dict(aksi="diam", dari=M_L, t0=3.8, hadap=arah(M_L, D_IN["dodi2"]), ekspresi="takut")])
akt1 += raka1 + nara1 + mochi1 + [ak("kelabu", POS_K, "diam", "curiga", 175, y=2.8)]
_d1 = {t: ak(t, D_IN[t], "diam", "datar", arah(D_IN[t], R_L)) for t in D_IN}
_r1 = ak("raka", R_L, "diam", "takut", arah(R_L, D_IN["dodi"]))
_s1 = [_d1["dodi"], _d1["dodi2"], _r1, ak("nara", N_L, "diam", "curiga", arah(N_L, D_IN["dodi2"])), ak("mochi", M_L, "diam", "takut", arah(M_L, D_IN["dodi2"]))]
LOBI1 = {"dari": [7.6, 5.4, -40.6], "ke": [7.2, 5.3, -40.0], "lihat": [-0.5, 2.0, -25.0]}
DODI2_1 = cari_wajah([_d1["dodi2"]], _s1, r_list=(4.2, 5.0, 5.8), y_list=(3.2, 3.6, 4.0), x_rentang=LOBI_X, z_rentang=LOBI_Z)
RAKA1 = cari_wajah([_r1], _s1, terlihat=[_d1["dodi"]], r_list=(4.6, 5.4, 6.2), y_list=(3.2, 3.6, 4.0), x_rentang=LOBI_X, z_rentang=LOBI_Z)
adegan("lobi", 10, LOBI1, akt1, teks="Aku pernah di sini. Aku... *masih ingat bau lantainya.*", pembicara="DODI KEDUA", sid="lobi-dodi2", suaraDetik=SD1,
       musik="misteri", balas=[{"tokoh": "raka", "pembicara": "RAKA", "sid": "lobi-raka", "teks": "Dod, tangan kamu *dingin banget.* Kamu nggak apa-apa?", "detik": BALAS1}],
       sfx=langkah(raka1 + nara1, 0.4) + [{"detik": round(BALAS1 + 0.2, 2), "jenis": "detak"}],
       shot=[{"detik": round(SD1 - 0.3, 2), "kamera": DODI2_1}, {"detik": round(BALAS1 - 0.2, 2), "kamera": RAKA1}, {"detik": "n+0.1", "kamera": LOBI1}],
       **dlm("lobi"))
D1 = A[-1]["detik"]

# ================= ZOMBIE DI HALAMAN (adegan 2-3): masuk dari gerbang, berhenti di balik kaca =================
ZOMB = [("zombie1", -1.2, -1.0), ("zombie3", 1.4, 0.5), ("zombie2", -3.0, 2.0), ("zombie4", 2.9, 3.2), ("zombie5", 0.2, 4.5)]
V_Z, Z_STOP = 1.45, -22.9


def zomb_z(z0, t):
    return max(Z_STOP + 0.0, z0 - V_Z * t)


def zombi_rs(t_awal, dur):
    """Zombie pada detik t_awal sejak adegan 2 dimulai, selama `dur` detik."""
    hasil = []
    for i, (tk, x, z0) in enumerate(ZOMB):
        za, zb = zomb_z(z0, t_awal), zomb_z(z0, t_awal + dur + 1)
        tiba = (z0 - Z_STOP) / V_Z - t_awal   # detik (relatif adegan) zombie sampai di kaca
        zs = Z_STOP - 0.25 * (i % 2)
        if za <= Z_STOP + 0.01:
            hasil.append(ak(tk, (x, round(zs, 2)), "zombie", "zombie", 0 if False else 180, ganti={"detik": 0.1 + 0.4 * i, "aksi": "raih", "ekspresi": "zombie"}))
        else:
            selesai = round(min(dur + 1, max(0.2, tiba)), 2)
            zb2 = zs if zb <= Z_STOP + 0.01 else zb
            hasil.append(ak(tk, (x, round(za, 2)), "zombie", "zombie", 180, ke=[x, round(zb2, 2)], tunda=0, selesai=selesai))
    return hasil


# ================= ADEGAN 2 — PINTU KACA =================
# Zombie masuk lewat gerbang. Nara: "Tutup pintunya!" Raka & Nara menutup pintu kaca, Kelabu melesat masuk di detik
# terakhir. Nara mengambil gagang pel dari dinding dan memasangnya melintang di pegangan pintu.
NARASI.update({"pintu": "Pintu itu satu-satunya jalan keluar. Dan malam itu... *kami menguncinya sendiri.*"})
NARASI_HAL.update({"pintu": [("Pintu itu satu-satunya jalan keluar.", 0), ("Dan malam itu... *kami menguncinya sendiri.*", 2.4)]})
SD2 = 0.6
TUTUP = 2.7            # pintu kaca mulai menutup (0,8 dtk)
N_PINTU, R_PINTU = (-1.7, -25.0), (1.7, -25.0)
N_PINTU2, R_PINTU2 = (-1.0, -25.0), (1.0, -25.0)
PEL_DINDING = (-4.9, -25.3)
AMBIL, PASANG = 5.1, 7.3
N_PEL = (-0.7, -25.1)
KEL_MEJA = (-4.0, -35.0)
nara2 = rangkai("nara", [
    dict(aksi="diam", dari=N_L, t0=0, hadap=arah(N_L, D_IN["dodi2"]), ekspresi="kaget", putarKe={"detik": 0.25, "hadap": 160}, bicara=True),
    dict(aksi="lari", dari=N_L, ke=list(N_PINTU), t0=1.2, t1=2.4, ekspresi="takut"),
    dict(aksi="raih", dari=N_PINTU, t0=2.4, hadap=0, ekspresi="takut"),
    dict(aksi="raih", dari=N_PINTU, ke=list(N_PINTU2), t0=TUTUP, t1=TUTUP + 0.8, hadap=0, ekspresi="takut"),
    dict(aksi="lari", dari=N_PINTU2, ke=list(PEL_DINDING), t0=3.8, t1=4.9, ekspresi="takut"),
    dict(aksi="raih", dari=PEL_DINDING, t0=4.9, hadap=arah(PEL_DINDING, (-5.6, -24.6)), ekspresi="takut"),
    dict(aksi="jalan", dari=PEL_DINDING, ke=list(N_PEL), t0=5.4, t1=6.8, ekspresi="takut", pegang="pel"),
    dict(aksi="raih", dari=N_PEL, t0=6.8, hadap=0, ekspresi="takut", pegang="pel", pegangDetik=[0, PASANG]),
    dict(aksi="diam", dari=N_PEL, t0=PASANG + 0.5, hadap=0, ekspresi="takut", putarKe={"detik": PASANG + 1.2, "hadap": 170})])
nara2[5]["pegang"], nara2[5]["pegangDetik"] = "pel", [AMBIL, 99]
raka2 = rangkai("raka", [
    dict(aksi="diam", dari=R_L, t0=0, hadap=arah(R_L, D_IN["dodi"]), ekspresi="takut", pegang="kartu", putarKe={"detik": 0.4, "hadap": 20}),
    dict(aksi="lari", dari=R_L, ke=list(R_PINTU), t0=0.75, t1=2.4, ekspresi="takut", pegang="kartu"),
    dict(aksi="raih", dari=R_PINTU, t0=2.4, hadap=0, ekspresi="takut", pegang="kartu"),
    dict(aksi="raih", dari=R_PINTU, ke=list(R_PINTU2), t0=TUTUP, t1=TUTUP + 0.8, hadap=0, ekspresi="takut", pegang="kartu"),
    dict(aksi="diam", dari=R_PINTU2, t0=TUTUP + 0.8, hadap=0, ekspresi="takut", pegang="kartu", putarKe={"detik": 5.0, "hadap": arah(R_PINTU2, PEL_DINDING)})])
kel2 = rangkai("kelabu", [dict(aksi="diam", dari=POS_K, t0=0, hadap=175, ekspresi="kaget", y=2.8),
                          dict(aksi="terbang", dari=POS_K, lewat=[0.1, -21.5], ke=list(KEL_MEJA), t0=0.5, t1=2.9, y=2.8, yKe=1.15, ekspresi="kaget"),
                          dict(aksi="diam", dari=KEL_MEJA, t0=2.9, y=1.15, hadap=arah(KEL_MEJA, (0, -24)), ekspresi="takut")])
d2 = [ak(t, D_IN[t], "diam", "datar", arah(D_IN[t], R_L), putarKe={"detik": 0.6 + 0.3 * i, "hadap": arah(D_IN[t], (0.0, -24.0))}) for i, t in enumerate(("dodi", "dodi2"))]
m2 = ak("mochi", M_L, "panik", "takut", 20)
akt2 = nara2 + raka2 + kel2 + d2 + [m2]
_n2 = ak("nara", N_L, "diam", "kaget", 160)
_s2 = [_n2, ak("raka", R_L, "diam", "takut", 20), ak("mochi", M_L, "diam", "takut", 20)] + [statis(x) for x in d2]
NARA2 = cari_wajah([_n2], _s2, r_list=(4.4, 5.2, 6.0), y_list=(3.4, 3.8), x_rentang=LOBI_X, z_rentang=LOBI_Z, off_list=(0, -15, 15, -30, 30))
D2 = 10.0
zomb2 = zombi_rs(0, D2)
TUTUP_CAM = {"dari": [-6.2, 5.4, -38.8], "ke": [-6.0, 5.3, -38.3], "lihat": [0.0, 2.4, -24.0]}  # cukup jauh dari meja: Kelabu mendarat di dalam bingkai, bukan di depan lensa
PEL_CAM = {"dari": [-0.8, 3.9, -30.8], "ke": [-0.9, 3.85, -30.5], "lihat": [-4.6, 2.3, -25.0]}
PASANG_CAM = {"dari": [-0.6, 3.6, -17.4], "ke": [-0.55, 3.55, -17.9], "lihat": [0.0, 2.4, -24.3]}   # dari luar kaca
adegan("pintu", D2, NARA2, akt2 + zomb2, teks="Tutup pintunya! *Cepat, ganjal pakai apa aja!*", pembicara="NARA", sid="pintu-nara", suaraDetik=SD2,
       musik="tegang", pintuKaca=TUTUP, pelAmbil=AMBIL, pel=PASANG,
       sfx=[{"detik": 0.05, "jenis": "erang2"}, {"detik": 0.9, "jenis": "gerombolan"}, {"detik": round(TUTUP + 0.75, 2), "jenis": "hit"},
            {"detik": round(PASANG, 2), "jenis": "tick"}] + kepak(kel2[1], 0, 2.4, 0.25) + langkah(nara2 + raka2, 0.36),
       shot=[{"detik": 1.35, "kamera": TUTUP_CAM}, {"detik": 3.0, "kamera": PEL_CAM}, {"detik": round(PASANG - 0.6, 2), "kamera": PASANG_CAM}],
       **dlm("lobi"))
assert A[-1]["detik"] >= PASANG + 1.5, A[-1]["detik"]
D2 = A[-1]["detik"]

# ================= ADEGAN 3 — BUKU JAGA (v2: Nara menemukan buku dulu, Raka dipanggil lalu membaca) =================
# Nara ke meja jaga dan melihat buku. Ia menoleh ke Raka (masih di pintu kaca): "Raka, sini! Ada nama Dodi..."
# Raka berjalan ke meja, insert buku (dua baris "Kmr 13 · DODI"), lalu Raka mengenali tulisan Ibu.
NARASI.update({"buku": "Ibu menulis nama Dodi *dua kali.* Dua-duanya pasien *kamar tiga belas,* di lantai dua."})
NARASI_HAL.update({"buku": [("Ibu menulis nama Dodi *dua kali.*", 0), ("Dua-duanya pasien *kamar tiga belas,* di lantai dua.", 2.3)]})
BUKU = (-1.5, -34.95)
N_B = (-2.9, -33.6)
R_B = (-5.0, -32.7)
SDN3 = 2.6                       # Nara memanggil Raka (segera setelah melihat buku)
d_bn = durasi_suara("buku-nara")
R3_JALAN = round(SDN3 + 0.6, 2)  # Raka mulai berjalan saat namanya dipanggil
R3_TIBA = round(R3_JALAN + 2.6, 2)
INSERT3 = round(max(R3_TIBA, SDN3 + d_bn + 0.2), 2)   # insert buku setelah Nara selesai bicara & Raka tiba
SD3 = round(INSERT3 + 0.4, 2)    # Raka membaca (suaranya mulai di atas insert buku)
nara3 = rangkai("nara", [dict(aksi="diam", dari=N_PEL, t0=0, hadap=170, ekspresi="takut"),
                         dict(aksi="jalan", dari=N_PEL, ke=list(N_B), t0=0.2, t1=2.4, ekspresi="curiga"),
                         dict(aksi="lihatTangan", dari=N_B, t0=2.4, hadap=180, ekspresi="curiga",
                              putarKe=[{"detik": round(SDN3 - 0.3, 2), "hadap": arah(N_B, R_PINTU2)}, {"detik": round(max(R3_TIBA - 0.3, SDN3 + d_bn + 0.15), 2), "hadap": arah(N_B, R_B)}],
                              ganti={"detik": round(SDN3 - 0.3, 2), "aksi": "diam", "ekspresi": "kaget"}, bicara=True)])
raka3 = rangkai("raka", [dict(aksi="diam", dari=R_PINTU2, t0=0, hadap=arah(R_PINTU2, PEL_DINDING), ekspresi="takut", pegang="kartu",
                              putarKe={"detik": round(SDN3 + 0.4, 2), "hadap": arah(R_PINTU2, N_B)}),
                         dict(aksi="jalan", dari=R_PINTU2, lewat=[-1.6, -28.0], ke=list(R_B), t0=R3_JALAN, t1=R3_TIBA, ekspresi="curiga", pegang="kartu"),
                         dict(aksi="lihatTangan", dari=R_B, t0=R3_TIBA, hadap=arah(R_B, BUKU), ekspresi="sedih", pegang="kartu",
                              ganti={"detik": round(SD3 + 0.6, 2), "aksi": "diam", "ekspresi": "sedih"}, bicara=True)])
d3 = [ak(t, D_IN[t], "diam", "datar", arah(D_IN[t], (0.0, -24.0)), putarKe={"detik": round(SDN3 + 0.5 + 0.4 * i, 2), "hadap": arah(D_IN[t], BUKU)}) for i, t in enumerate(("dodi", "dodi2"))]
akt3 = nara3 + raka3 + d3 + [ak("mochi", M_L, "diam", "takut", 20, putarKe={"detik": round(SDN3 + 0.3, 2), "hadap": arah(M_L, N_B)}),
                            ak("kelabu", KEL_MEJA, "diam", "takut", arah(KEL_MEJA, (0, -24)), y=1.15, putarKe={"detik": 1.8, "hadap": arah(KEL_MEJA, N_B)})]
zomb3 = zombi_rs(D2, 22)
_r3 = ak("raka", R_B, "diam", "sedih", arah(R_B, BUKU))
_n3 = ak("nara", N_B, "diam", "kaget", arah(N_B, R_PINTU2))
_s3 = [_r3, _n3] + [statis(x) for x in d3] + [ak("mochi", M_L, "diam", "takut", arah(M_L, N_B)), ak("kelabu", KEL_MEJA, "diam", "takut", 90, y=1.15)]
NARA3 = cari_wajah([_n3], [x for x in _s3 if x is not _r3] + [ak("raka", R_PINTU2, "diam", "takut", arah(R_PINTU2, N_B))],
                   r_list=(4.4, 5.2, 6.0), y_list=(3.4, 3.8), x_rentang=LOBI_X, z_rentang=LOBI_Z)
BUKU_CAM = {"dari": [-1.0, 2.8, -33.95], "ke": [-1.0, 2.75, -34.05], "lihat": [-1.4, 1.2, -35.0]}
# Dari balik meja jaga (kamera rendah di atas meja): wajah Raka menunduk ke buku, Nara di sebelahnya
_n3b = ak("nara", N_B, "diam", "kaget", arah(N_B, R_B))
RAKA3 = cari_bebas(_r3, [_n3b] + _s3[2:], rentang(-10, 10, 41), rentang(-41, -25, 33), (3.6, 4.0, 4.4), maks=50, jarak=(4.8, 7.5))
# Kedua Dodi menoleh ke buku saat narasi; kamera dari balik ujung meja
DODI3 = {"dari": [-0.2, 4.1, -37.8], "ke": [-0.1, 4.05, -37.5], "lihat": [1.6, 3.0, -32.6]}
LOBI3 = {"dari": [6.4, 5.4, -25.4], "ke": [6.0, 5.3, -25.9], "lihat": [-2.4, 1.8, -34.0]}
adegan("buku", 12, LOBI3, akt3 + zomb3, teks="Raka, sini! Ada nama Dodi di buku jaga ini. *Dua kali!*", pembicara="NARA", sid="buku-nara", suaraDetik=SDN3,
       musik="misteri", ekor=0.5,
       balas=[{"tokoh": "raka", "pembicara": "RAKA", "sid": "buku-raka", "teks": "Ini tulisan Ibu. *Aku hafal cara Ibu nulis huruf ka.*", "detik": SD3}],
       sfx=langkah(nara3 + raka3, 0.42) + [{"detik": round(INSERT3 + 0.1, 2), "jenis": "detak"}, {"detik": 1.6, "jenis": "gedor"}, {"detik": round(SD3 + 2.2, 2), "jenis": "gedor"}],
       shot=[{"detik": round(SDN3 - 0.3, 2), "kamera": NARA3}, {"detik": INSERT3, "kamera": BUKU_CAM}, {"detik": round(SD3 + 0.9, 2), "kamera": RAKA3},
             {"detik": "n+0.1", "kamera": BUKU_CAM}, {"detik": "n+3.0", "kamera": DODI3}], nid="narasi-buku2", **dlm("lobi"))
D3 = A[-1]["detik"]

# ================= ADEGAN 4a — JALAN (v2: rombongan berjalan bersama menuju tangga) =================
# Tujuan jelas dulu (lantai 2, tangga di ujung koridor A), baru kemudian terpisah.
NARASI.update({"jalan": "Kami harus naik ke *lantai dua.* Satu-satunya jalan... *tangga di ujung koridor ini.*"})
NARASI_HAL.update({"jalan": [("Kami harus naik ke *lantai dua.*", 0), ("Satu-satunya jalan... *tangga di ujung koridor ini.*", 2.0)]})
KOR_X, KOR_Z = (9.0, 31.5), (-30.1, -25.9)
A4 = {"raka": (18.2, -28.4), "dodi": (19.6, -27.0), "mochi": (21.4, -29.3), "nara": (13.0, -29.4), "dodi2": (11.8, -27.6)}
KEL4 = (11.4, -29.4)
R_DOOR, N_DOOR = (16.1, -26.9), (14.0, -29.5)
mochi4a = rangkai("mochi", [dict(aksi="lari", dari=M_L, lewat=[10.0, -28.4], ke=list(A4["mochi"]), t0=0.2, t1=4.2, ekspresi="curiga"),
                            dict(aksi="endus", dari=A4["mochi"], t0=4.2, hadap=90, ekspresi="curiga")])
raka4a = rangkai("raka", [dict(aksi="jalan", dari=R_B, lewat=[9.6, -28.4], ke=list(A4["raka"]), t0=0.3, t1=6.5, ekspresi="curiga", pegang="kartu"),
                          dict(aksi="diam", dari=A4["raka"], t0=6.5, hadap=arah(A4["raka"], A4["mochi"]), ekspresi="curiga", pegang="kartu")])
dodi4a = rangkai("dodi", [dict(aksi="jalan", dari=D_IN["dodi"], lewat=[10.0, -27.6], ke=list(A4["dodi"]), t0=0.4, t1=6.2, ekspresi="datar", fase0=0),
                          dict(aksi="diam", dari=A4["dodi"], t0=6.2, hadap=arah(A4["dodi"], A4["mochi"]), ekspresi="datar")])
nara4a = rangkai("nara", [dict(aksi="jalan", dari=N_B, lewat=[9.4, -28.6], ke=list(A4["nara"]), t0=0.8, t1=5.8, ekspresi="takut"),
                          dict(aksi="diam", dari=A4["nara"], t0=5.8, hadap=90, ekspresi="takut")])
dodi24a = rangkai("dodi2", [dict(aksi="jalan", dari=D_IN["dodi2"], lewat=[9.8, -27.2], ke=list(A4["dodi2"]), t0=0.9, t1=5.6, ekspresi="datar", fase0=0),
                            dict(aksi="diam", dari=A4["dodi2"], t0=5.6, hadap=90, ekspresi="datar")])
kel4a = rangkai("kelabu", [dict(aksi="terbang", dari=KEL_MEJA, lewat=[8.0, -29.0], ke=list(KEL4), t0=0.6, t1=5.2, y=1.15, yKe=3.4, ekspresi="curiga"),
                           dict(aksi="terbang", dari=KEL4, t0=5.2, y=3.4, hadap=90, ekspresi="curiga")])
akt4a = mochi4a + raka4a + dodi4a + nara4a + dodi24a + kel4a
KOR4 = {"dari": [25.2, 5.6, -27.2], "ke": [24.6, 5.5, -27.3], "lihat": [8.0, 2.2, -28.6]}
# dari belakang rombongan: arah tujuan (ujung koridor, pintu tangga) terlihat
BELAKANG4 = {"dari": [3.0, 6.6, -27.9], "ke": [3.8, 6.55, -27.9], "lihat": [26.0, 3.2, -28.2]}
adegan("jalan", 7.0, KOR4, akt4a, musik="misteri", narasiMulai=1.2, ekor=0.5, lokasi="KORIDOR A · menuju *tangga*", lokasiSampai=3.2,
       sfx=langkah(raka4a + dodi4a + nara4a + dodi24a, 0.4) + [{"detik": 4.4, "jenis": "endus"}],
       shot=[{"detik": 4.6, "kamera": BELAKANG4}], **dlm("A"))
D4A = A[-1]["detik"]
assert D4A >= 6.4, D4A

# ================= ADEGAN 4b — TERPISAH (koridor A, pintu darurat) =================
# Mochi (sudah di depan): "baunya makin kuat, dari lantai atas". Kaca lobi pecah, alarm berbunyi, pintu darurat
# menutup sendiri: Raka + Mochi + Dodi pertama di sisi tangga, Nara + Kelabu + Dodi kedua di sisi lobi.
NARASI.update({"terpisah": "Kami terpisah. Raka, Mochi, dan Dodi naik lewat *tangga.* Nara, Kelabu, dan Dodi kedua memutar lewat *koridor B.*"})
d_ntp = durasi_suara("narasi-terpisah2")
NARASI_HAL.update({"terpisah": [("Kami terpisah.", 0), ("Raka, Mochi, dan Dodi naik lewat *tangga.*", round(d_ntp * 0.13, 2)),
                                ("Nara, Kelabu, dan Dodi kedua memutar lewat *koridor B.*", round(d_ntp * 0.5, 2))]})
SD4 = 0.5
d_lm = durasi_suara("lorong-mochi")
T_RETAK = round(SD4 + d_lm + 0.5, 2)
T_TUTUP = round(T_RETAK + 0.8, 2)
SDN4 = round(T_TUTUP + 1.55, 2)
mochi4 = rangkai("mochi", [dict(aksi="endus", dari=A4["mochi"], t0=0, hadap=90, ekspresi="curiga",
                                ganti={"detik": round(SD4 - 0.2, 2), "aksi": "diam", "ekspresi": "takut"}, putarKe={"detik": round(SD4 - 0.2, 2), "hadap": arah(A4["mochi"], A4["raka"])}, bicara=True)])
raka4 = rangkai("raka", [dict(aksi="diam", dari=A4["raka"], t0=0, hadap=arah(A4["raka"], A4["mochi"]), ekspresi="curiga", pegang="kartu",
                              putarKe={"detik": round(T_RETAK + 0.2, 2), "hadap": -90}, ganti={"detik": round(T_RETAK + 0.1, 2), "ekspresi": "kaget"}),
                         dict(aksi="lari", dari=A4["raka"], ke=list(R_DOOR), t0=round(T_TUTUP + 0.8, 2), t1=round(T_TUTUP + 1.4, 2), ekspresi="takut", pegang="kartu"),
                         dict(aksi="raih", dari=R_DOOR, t0=round(T_TUTUP + 1.4, 2), hadap=-90, ekspresi="takut", pegang="kartu")])
dodi4 = rangkai("dodi", [dict(aksi="diam", dari=A4["dodi"], t0=0, hadap=arah(A4["dodi"], A4["mochi"]), ekspresi="datar",
                              putarKe={"detik": round(T_RETAK + 0.5, 2), "hadap": -95})])
nara4 = rangkai("nara", [dict(aksi="diam", dari=A4["nara"], t0=0, hadap=90, ekspresi="takut", putarKe={"detik": round(T_RETAK + 0.15, 2), "hadap": -90},
                              ganti={"detik": round(T_RETAK + 0.1, 2), "ekspresi": "kaget"}),
                         dict(aksi="lari", dari=A4["nara"], ke=list(N_DOOR), t0=round(T_TUTUP + 0.6, 2), t1=round(T_TUTUP + 1.2, 2), ekspresi="takut"),
                         dict(aksi="raih", dari=N_DOOR, t0=round(T_TUTUP + 1.2, 2), hadap=90, ekspresi="takut",
                              ganti={"detik": round(SDN4 - 0.1, 2), "aksi": "diam", "ekspresi": "takut"}, bicara=True)])
dodi24 = rangkai("dodi2", [dict(aksi="diam", dari=A4["dodi2"], t0=0, hadap=90, ekspresi="datar", putarKe=[{"detik": round(T_RETAK + 0.3, 2), "hadap": -90},
                                {"detik": round(T_TUTUP + 0.9, 2), "hadap": arah(A4["dodi2"], (15.0, -28.0))}])])
kel4 = rangkai("kelabu", [dict(aksi="terbang", dari=KEL4, t0=0, y=3.4, hadap=90, ekspresi="curiga", putarKe={"detik": round(T_RETAK + 0.3, 2), "hadap": -90})])
akt4 = mochi4 + raka4 + dodi4 + nara4 + dodi24 + kel4
MOCHI4 = {"dari": [18.6, 2.3, -30.15], "ke": [18.75, 2.25, -30.1], "lihat": [21.4, 1.3, -29.3]}   # rendah, dari sisi Raka
PINTU4 = {"dari": [11.6, 6.3, -25.95], "ke": [11.9, 6.25, -26.0], "lihat": [17.5, 1.8, -28.4]}
NARA4 = {"dari": [18.7, 3.9, -29.2], "ke": [18.3, 3.85, -29.25], "lihat": [14.0, 3.4, -29.5]}     # dari sisi Raka, lewat jendela pintu
RAKA4 = {"dari": [11.0, 3.5, -25.95], "ke": [11.3, 3.45, -26.0], "lihat": [16.1, 3.2, -26.9]}   # dari sisi Nara, lewat jendela
adegan("terpisah", 14, MOCHI4, akt4, teks="Raka... baunya *makin kuat.* Dari lantai atas.", pembicara="MOCHI", sid="lorong-mochi", suaraDetik=SD4,
       musik="tegang", neonKedip=True, retak=T_RETAK, alarm=round(T_RETAK + 0.3, 2), daruratTutup=T_TUTUP, teksSampai=round(SD4 + d_lm + 0.3, 2),
       balas=[{"tokoh": "nara", "pembicara": "NARA", "sid": "terpisah-nara2", "teks": "Raka, naik duluan! Kami cari jalan lain. *Ketemu di kamar tiga belas!*", "detik": SDN4}],
       sfx=[{"detik": T_RETAK, "jenis": "pecah"},
            {"detik": round(T_RETAK + 0.3, 2), "jenis": "dengung"}, {"detik": round(T_TUTUP + 0.7, 2), "jenis": "gedor"}, {"detik": round(T_TUTUP + 2.6, 2), "jenis": "erang"}]
           + langkah(raka4 + nara4, 0.3),
       shot=[{"detik": round(T_RETAK - 0.1, 2), "kamera": PINTU4},
             {"detik": round(SDN4 - 0.3, 2), "kamera": NARA4}, {"detik": "n", "kamera": RAKA4}, {"detik": f"n+{round(d_ntp * 0.5 - 0.1, 2)}", "kamera": NARA4}],
       nid="narasi-terpisah2", **dlm("A"))
D4 = A[-1]["detik"]

# ================= ADEGAN 5 — JALUR RAKA (tangga A) =================
# Raka, Dodi pertama, dan Mochi menaiki tangga. Raka bertanya soal bekas gelang; Dodi berhenti dan menoleh ke bawah.
NARASI.update({"jalur-raka": "Untuk pertama kalinya malam itu... *suara Dodi terdengar takut.*"})
NARASI_HAL.update({"jalur-raka": [("Untuk pertama kalinya malam itu...", 0), ("*suara Dodi terdengar takut.*", 2.0)]})
TX0, TX1, TY = 23.5, 29.5, 3.0
def ty(x):
    return round(TY * min(1, max(0, (x - TX0) / (TX1 - TX0))), 2)
M5 = (30.8, -26.4)  # bordes, sisi dalam: tidak di jalur kamera RAKA5
D5 = (28.2, -27.4)
R5 = (26.2, -28.8)
SD5 = 3.9
d_jr = durasi_suara("jalur-raka")
BALAS5 = round(SD5 + d_jr + 0.4, 2)
mochi5 = rangkai("mochi", [dict(aksi="lari", dari=A4["mochi"], ke=[TX0 - 0.2, -28.6], t0=0.1, t1=0.9, ekspresi="curiga"),
                           dict(aksi="lari", dari=(TX0 - 0.2, -28.6), ke=[TX1, -28.6], t0=0.9, t1=2.6, y=0, yKe=TY, ekspresi="curiga"),
                           dict(aksi="jalan", dari=(TX1, -28.6), ke=list(M5), t0=2.6, t1=3.2, y=TY, ekspresi="curiga"),
                           dict(aksi="diam", dari=M5, t0=3.2, y=TY, hadap=-90, ekspresi="takut")])
dodi5 = rangkai("dodi", [dict(aksi="jalan", dari=A4["dodi"], ke=[TX0 - 0.2, -27.0], t0=0.3, t1=1.6, ekspresi="datar"),
                         dict(aksi="jalan", dari=(TX0 - 0.2, -27.0), ke=list(D5), t0=1.6, t1=3.9, y=0, yKe=ty(D5[0]), ekspresi="datar"),
                         dict(aksi="diam", dari=D5, t0=3.9, y=ty(D5[0]), hadap=90, ekspresi="datar",
                              putarKe={"detik": round(SD5 + 1.0, 2), "hadap": arah(D5, R5)}, ganti={"detik": round(BALAS5 - 0.2, 2), "ekspresi": "sedih"}, bicara=True)])
raka5 = rangkai("raka", [dict(aksi="jalan", dari=R_DOOR, ke=[TX0 - 0.2, -28.8], t0=0.2, t1=2.4, ekspresi="sedih", pegang="kartu"),
                         dict(aksi="jalan", dari=(TX0 - 0.2, -28.8), ke=list(R5), t0=2.4, t1=4.1, y=0, yKe=ty(R5[0]), ekspresi="sedih", pegang="kartu"),
                         dict(aksi="diam", dari=R5, t0=4.1, y=ty(R5[0]), hadap=arah(R5, D5), ekspresi="sedih", pegang="kartu", bicara=True)])
akt5 = mochi5 + dodi5 + raka5
_r5 = ak("raka", R5, "diam", "sedih", arah(R5, D5), y=ty(R5[0]))
_d5 = ak("dodi", D5, "diam", "sedih", arah(D5, R5), y=ty(D5[0]))
_m5 = ak("mochi", M5, "diam", "takut", -90, y=TY)
_s5 = [_r5, _d5, _m5]
TANGGA_X, TANGGA_Z = (23.8, 31.6), (-30.2, -25.8)
# pembuka: dari atas bordes (ruang tangga tinggi, langit-langit y 9) melihat ke bawah: wajah yang naik menghadap kamera
TANGGA5 = {"dari": [31.3, 7.9, -26.3], "ke": [31.0, 7.8, -26.4], "lihat": [24.5, 2.6, -28.2]}
# dipilih manual (koridor tangga sempit 5 unit; pencarian otomatis gagal): bingkai_ok & _terhalang diperiksa di bawah
RAKA5 = {"dari": [31.6, 5.2, -30.2], "ke": [31.35, 5.16, -30.15], "lihat": [26.6, 4.7, -28.6]}
DODI5 = {"dari": [21.5, 5.6, -26.0], "ke": [21.8, 5.58, -26.08], "lihat": [27.6, 5.0, -27.4]}
def cek_manual(nama, k, t, lain, maks=75):
    """Kamera manual: wajah t terlihat & tidak terhalang, di posisi awal maupun akhir gerak kamera."""
    for c in (k, k | {"dari": k["ke"]}):
        if not bingkai_ok(c, t, True, maks) or _terhalang(c, t, lain, True):
            print("PERINGATAN: shot terhalang/wajah tidak terlihat:", nama, t["tokoh"])
            return


cek_manual("RAKA5", RAKA5, _r5, [_d5, _m5])
cek_manual("DODI5", DODI5, _d5, [_r5, _m5])
adegan("jalur-raka", 10, TANGGA5, akt5, teks="Bekas gelang di tangan kamu itu... *kamu pernah dirawat di sini?*", pembicara="RAKA", sid="jalur-raka",
       suaraDetik=SD5, musik="misteri", lokasi="TANGGA A · *Raka, Mochi, Dodi*",
       balas=[{"tokoh": "dodi", "pembicara": "DODI", "sid": "jalur-raka-balas", "teks": "Aku nggak ingat pernah dirawat. Yang aku ingat... *cuma suara ibu kamu.*", "detik": BALAS5}],
       sfx=langkah(dodi5 + raka5, 0.4) + [{"detik": 0.2, "jenis": "dengung"}],
       shot=[{"detik": round(SD5 - 0.3, 2), "kamera": RAKA5}, {"detik": round(BALAS5 - 0.2, 2), "kamera": DODI5}], **dlm("A", alarm=0.0))

# ================= ADEGAN 6 — JALUR NARA (koridor B) =================
# Dodi kedua berjalan di depan tanpa melirik papan arah. Nara curiga; Dodi kedua: "Dua belas hari aku sendirian di sini."
NARASI.update({"jalur-nara": "Nara bilang, sejak saat itu... *dia tidak berani berjalan di depan Dodi.*"})
NARASI_HAL.update({"jalur-nara": [("Nara bilang, sejak saat itu...", 0), ("*dia tidak berani berjalan di depan Dodi.*", 2.0)]})
N6_0, D6_0, K6_0 = (-11.4, -28.9), (-13.6, -27.4), (-10.6, -29.6)
N6, D6, K6 = (-17.2, -28.9), (-20.2, -27.4), (-15.8, -29.7)
SD6 = 2.6
d_jn = durasi_suara("jalur-nara")
BALAS6 = round(SD6 + d_jn + 0.4, 2)
nara6 = rangkai("nara", [dict(aksi="jalan", dari=N6_0, ke=list(N6), t0=0.0, t1=2.4, ekspresi="curiga"),
                         dict(aksi="diam", dari=N6, t0=2.4, hadap=arah(N6, D6), ekspresi="curiga", bicara=True)])
dodi26 = rangkai("dodi2", [dict(aksi="jalan", dari=D6_0, ke=list(D6), t0=0.0, t1=2.6, ekspresi="datar", fase0=0),
                           dict(aksi="diam", dari=D6, t0=2.6, hadap=-90, ekspresi="datar",
                                putarKe={"detik": round(SD6 + d_jn * 0.6, 2), "hadap": arah(D6, N6)}, ganti={"detik": round(BALAS6 - 0.2, 2), "ekspresi": "sedih"}, bicara=True)])
kel6 = rangkai("kelabu", [dict(aksi="terbang", dari=K6_0, ke=list(K6), t0=0.0, t1=2.5, y=3.4, ekspresi="curiga"),
                          dict(aksi="terbang", dari=K6, t0=2.5, y=3.4, hadap=arah(K6, D6), ekspresi="curiga")])
akt6 = nara6 + dodi26 + kel6
_n6 = ak("nara", N6, "diam", "curiga", arah(N6, D6))
_d6 = ak("dodi2", D6, "diam", "sedih", arah(D6, N6))
KOR6 = {"dari": [-26.6, 6.4, -26.2], "ke": [-26.2, 6.35, -26.3], "lihat": [-14.0, 2.4, -28.4]}
NARA6 = {"dari": [-23.5, 4.4, -30.0], "ke": [-23.2, 4.38, -29.95], "lihat": [-17.2, 3.0, -28.9]}
DODI6 = {"dari": [-13.5, 4.4, -26.0], "ke": [-13.8, 4.38, -26.05], "lihat": [-20.2, 3.0, -27.4]}
_k6 = ak("kelabu", K6, "terbang", "curiga", arah(K6, D6), y=3.4)
cek_manual("NARA6", NARA6, _n6, [_d6, _k6])
cek_manual("DODI6", DODI6, _d6, [_n6, _k6])
adegan("jalur-nara", 10, KOR6, akt6, teks="Kamu nggak baca papan arahnya. *Kok kamu tahu jalannya?*", pembicara="NARA", sid="jalur-nara",
       suaraDetik=SD6, musik="misteri", lokasi="KORIDOR B · *Nara, Kelabu, Dodi kedua*",
       balas=[{"tokoh": "dodi2", "pembicara": "DODI KEDUA", "sid": "jalur-nara-balas", "teks": "Dua belas hari aku sendirian di sini. *Aku hafal semuanya.*", "detik": BALAS6}],
       sfx=langkah(nara6 + dodi26, 0.42) + kepak(kel6[0], 0, 2.5, 0.3),
       shot=[{"detik": round(SD6 - 0.3, 2), "kamera": NARA6}, {"detik": round(BALAS6 - 0.2, 2), "kamera": DODI6}, {"detik": "n+0.2", "kamera": KOR6}],
       **dlm("B", alarm=0.0))

# ================= ADEGAN 7a — BERTEMU (v2: dua jalan berujung di lorong yang sama, reuni) =================
# Kedua kelompok masuk dari dua ujung lorong lantai 2, saling melihat, berhenti, lalu Raka & Nara berlari bertemu.
NARASI.update({"bertemu": "Dua jalan yang berbeda... ternyata berujung di lorong yang sama. *Lorong kamar tiga belas.*"})
NARASI_HAL.update({"bertemu": [("Dua jalan yang berbeda... ternyata berujung", 0), ("di lorong yang sama. *Lorong kamar tiga belas.*", 2.6)]})
LT2_X, LT2_Z = (-17.0, 17.0), (-102.7, -98.3)
B7 = {"raka": (1.2, -100.5), "nara": (-1.2, -100.5), "dodi": (4.6, -99.3), "mochi": (-2.4, -101.9), "dodi2": (-4.8, -99.3)}
K7 = (4.2, -102.3)  # antara pintu dan stiker (Kelabu membaca stiker): tidak di jalur kamera wajah Raka
MASUK7 = {"raka": (16.5, -100.6), "dodi": (17.4, -99.4), "mochi": (16.0, -101.8), "nara": (-16.5, -100.6), "dodi2": (-17.4, -99.6)}
LIHAT7 = {"raka": (9.5, -100.6), "dodi": (11.2, -99.4), "mochi": (8.6, -101.9), "nara": (-9.5, -100.5), "dodi2": (-11.2, -99.6)}
T_LIHAT, T_LARI, T_TIBA = 2.3, 2.9, 4.3
SD7 = 3.5
d_bn7 = durasi_suara("bertemu-nara")
BALAS7 = round(SD7 + d_bn7 + 0.35, 2)
NM7 = round(SD7 + d_bn7 + JEDA_NARASI, 1)
PINTU13 = (-0.4, -103.0)
akt7 = []
for t in ("raka", "nara"):
    h_lawan = -90 if t == "raka" else 90
    akt7 += rangkai(t, [dict(aksi="jalan", dari=MASUK7[t], ke=list(LIHAT7[t]), t0=0.0, t1=T_LIHAT, ekspresi="takut", **({"pegang": "kartu"} if t == "raka" else {})),
                        dict(aksi="diam", dari=LIHAT7[t], t0=T_LIHAT, hadap=h_lawan, ekspresi="kaget", **({"pegang": "kartu"} if t == "raka" else {})),
                        dict(aksi="lari", dari=LIHAT7[t], ke=list(B7[t]), t0=T_LARI, t1=T_TIBA, ekspresi="kaget", **({"pegang": "kartu"} if t == "raka" else {})),
                        dict(aksi="diam", dari=B7[t], t0=T_TIBA, hadap=h_lawan, ekspresi="senang", bicara=True,
                             putarKe={"detik": round(NM7 + 1.6, 2), "hadap": arah(B7[t], PINTU13)}, ganti={"detik": round(NM7 + 1.6, 2), "ekspresi": "takut"},
                             **({"pegang": "kartu"} if t == "raka" else {}))])
for t in ("dodi", "mochi", "dodi2"):
    h_lawan = -90 if t in ("dodi", "mochi") else 90
    akt7 += rangkai(t, [dict(aksi="jalan" if t != "mochi" else "lari", dari=MASUK7[t], ke=list(LIHAT7[t]), t0=0.0, t1=T_LIHAT + (0.2 if t != "mochi" else 0),
                             ekspresi="takut" if t == "mochi" else "datar", **({"fase0": 0} if t != "mochi" else {})),
                        dict(aksi="jalan", dari=LIHAT7[t], ke=list(B7[t]), t0=T_LARI + 0.3, t1=T_TIBA + 1.3, ekspresi="takut" if t == "mochi" else "datar"),
                        dict(aksi="diam", dari=B7[t], t0=T_TIBA + 1.3, hadap=arah(B7[t], (0.0, -100.5)), ekspresi="takut" if t == "mochi" else "datar")])
kel7 = rangkai("kelabu", [dict(aksi="terbang", dari=(-16.6, -101.4), ke=[-9.0, -101.6], t0=0.0, t1=T_LIHAT, y=1.8, yKe=1.8, ekspresi="curiga"),
                          dict(aksi="terbang", dari=(-9.0, -101.6), ke=list(K7), t0=T_LARI, t1=T_TIBA + 0.8, y=1.8, yKe=1.8, ekspresi="curiga"),
                          dict(aksi="terbang", dari=K7, t0=T_TIBA + 0.8, y=1.8, hadap=20, ekspresi="curiga")])
akt7 += kel7
LORONG7 = {"dari": [-1.0, 6.3, -98.4], "ke": [-0.6, 6.25, -98.45], "lihat": [11.0, 2.2, -101.0]}
LORONG7B = {"dari": [1.0, 6.3, -98.4], "ke": [0.6, 6.25, -98.45], "lihat": [-11.0, 2.2, -101.0]}
_s7 = {t: ak(t, B7[t], "diam", "sedih", -90 if t in ("raka", "dodi", "mochi") else 90) for t in B7}
_s7["kelabu"] = ak("kelabu", K7, "terbang", "curiga", 20, y=2.6)
_l7 = list(_s7.values())
GX, GZ, GY = rentang(-12, 12, 49), rentang(-102.6, -98.4, 8), (4.0, 4.4, 4.8, 5.2)
NARA7 = cari_bebas(_s7["nara"], [o for o in _l7 if o is not _s7["nara"]], GX, GZ, GY)
RAKA7 = cari_bebas(_s7["raka"], [o for o in _l7 if o is not _s7["raka"]], GX, GZ, GY)
LEBAR7 = {"dari": [-6.5, 5.4, -100.8], "ke": [-6.2, 5.35, -100.9], "lihat": [0.2, 2.6, -103.0]}  # di atas kepala rombongan, pintu 13 di tengah
adegan("bertemu", 10, LORONG7, akt7, teks="Raka! Syukurlah... *kalian semua selamat!*", pembicara="NARA", sid="bertemu-nara", suaraDetik=SD7,
       musik="misteri",
       sfx=langkah(akt7, 0.42) + kepak(kel7[0], 0, T_LIHAT, 0.3) + [{"detik": round(T_LIHAT + 0.05, 2), "jenis": "detak"}],
       shot=[{"detik": 1.2, "kamera": LORONG7B}, {"detik": T_LIHAT, "kamera": LORONG7}, {"detik": round(T_TIBA - 0.25, 2), "kamera": NARA7},
             {"detik": "n", "kamera": LEBAR7}],
       nid="narasi-bertemu2", lokasi="LANTAI 2 · lorong *kamar 13*", lokasiSampai=2.2, **dlm("lt2"))

# ================= ADEGAN 7b — PINTU 13 (v2: alasan masuk) =================
# Stiker 13A | 13B & ISOLASI. Kelabu membaca. Raka: Ibu yang menulis nama Dodi di kamar ini, ia harus melihat ke dalam.
# Narasi: pintunya sudah terbuka. Raka melangkah ke ambang pintu lebih dulu.
AMBANG = (-0.4, -102.3)
SDK = 1.1
d_bk = durasi_suara("bertemu-kelabu")
BALAS7B = round(SDK + d_bk + 0.4, 2)
d_pr = durasi_suara("pintu13-raka")
NM7B = round(BALAS7B + d_pr + 0.1, 1)   # Raka melangkah ke ambang pintu (tanpa narasi: lanjutan narasi lorong)
raka7b = rangkai("raka", [dict(aksi="diam", dari=B7["raka"], t0=0, hadap=arah(B7["raka"], PINTU13), ekspresi="takut", pegang="kartu",
                               putarKe={"detik": round(SDK + 0.2, 2), "hadap": arah(B7["raka"], K7)},   # menjawab Kelabu (Nara tepat di arah -x: wajah tak terbingkai)
                               ganti={"detik": round(BALAS7B - 0.3, 2), "ekspresi": "curiga"}, bicara=True),
                          dict(aksi="jalan", dari=B7["raka"], ke=list(AMBANG), t0=round(NM7B + 0.2, 2), t1=round(NM7B + 1.6, 2), ekspresi="curiga", pegang="kartu"),
                          dict(aksi="diam", dari=AMBANG, t0=round(NM7B + 1.6, 2), hadap=180, ekspresi="curiga", pegang="kartu")])
akt7b = raka7b + [
    ak("nara", B7["nara"], "diam", "takut", arah(B7["nara"], PINTU13), putarKe=[{"detik": round(SDK + 0.3, 2), "hadap": arah(B7["nara"], K7)}, {"detik": round(BALAS7B, 2), "hadap": 90},
                                                       {"detik": round(NM7B + 0.6, 2), "hadap": 180}]),
    ak("dodi", B7["dodi"], "diam", "datar", arah(B7["dodi"], (0.0, -100.5)), putarKe={"detik": round(NM7B + 0.9, 2), "hadap": arah(B7["dodi"], AMBANG)}),
    ak("dodi2", B7["dodi2"], "diam", "datar", arah(B7["dodi2"], (0.0, -100.5)), putarKe={"detik": round(NM7B + 1.1, 2), "hadap": arah(B7["dodi2"], AMBANG)}),
    ak("mochi", B7["mochi"], "endus", "curiga", arah(B7["mochi"], (0.0, -103.0))),
    ak("kelabu", K7, "terbang", "curiga", 20, y=1.8, bicara=True)]
STIKER7 = {"dari": [2.6, 3.4, -100.0], "ke": [2.65, 3.4, -100.3], "lihat": [2.9, 3.1, -103.0]}
_sk = {x["tokoh"]: x for x in [statis(a, 0) for a in akt7b if a.get("tampil", [0])[0] == 0]}
_sk["kelabu"]["y"] = 2.6
_sk["raka"]["hadap"] = arah(B7["raka"], K7)
KEL7 = cari_bebas(_sk["kelabu"], [o for o in _sk.values() if o is not _sk["kelabu"]], GX, GZ, (4.4, 4.8, 5.2), jarak=(3.8, 6.5), lihat_turun=0.2)
RAKA7B = {"dari": [6.0, 3.7, -101.2], "ke": [5.8, 3.68, -101.17], "lihat": [1.2, 2.7, -100.5]}
cek_manual("RAKA7B", RAKA7B, _sk["raka"], [o for o in _sk.values() if o is not _sk["raka"]])
PINTU7 = {"dari": [-6.5, 5.6, -100.7], "ke": [-6.2, 5.55, -100.85], "lihat": [-0.3, 2.0, -103.6]}
adegan("pintu13", 8, STIKER7, akt7b, teks="Isolasi. *Mereka dikunci di kamar ini.*", pembicara="KELABU", sid="bertemu-kelabu", suaraDetik=SDK,
       musik="misteri", balas=[{"tokoh": "raka", "pembicara": "RAKA", "sid": "pintu13-raka", "teks": "Ibu yang nulis nama Dodi di kamar ini. *Aku harus lihat ke dalam.*", "detik": BALAS7B}],
       sfx=[{"detik": 0.3, "jenis": "detak"}, {"detik": 0.8, "jenis": "endus"}] + langkah(raka7b, 0.42),
       shot=[{"detik": round(SDK - 0.2, 2), "kamera": KEL7}, {"detik": round(BALAS7B - 0.2, 2), "kamera": RAKA7B}, {"detik": round(NM7B + 0.1, 2), "kamera": PINTU7}],
       **dlm("lt2"))
assert A[-1]["detik"] < NM7B + 1.6, "adegan pintu13 lebih panjang dari langkah Raka"
A[-1]["detik"] = round(NM7B + 1.6, 1)

# ================= ADEGAN 8 — KAMAR 13 =================
NARASI.update({"kamar": "Dua ranjang. Yang satu rapi. Yang satu lagi... *talinya putus.*"})
NARASI_HAL.update({"kamar": [("Dua ranjang. Yang satu rapi.", 0), ("Yang satu lagi... *talinya putus.*", 2.0)]})
K8 = {"raka": (0.4, -106.0), "nara": (2.6, -105.7), "dodi": (1.0, -104.3), "dodi2": (-0.5, -104.0), "mochi": (-1.9, -106.8)}  # kedua Dodi rapat: muat di shot lebar DUA9
KEL8 = (-3.7, -110.7)  # ujung ranjang kiri (kepala ranjang): di belakang Raka, bukan latar depan shot RAKA10/PUTUS8
LEWAT8 = {"raka": [0.0, -103.2], "nara": [0.8, -103.0], "dodi": [1.0, -103.0], "dodi2": [0.0, -103.0], "mochi": [0.2, -103.0]}
T8 = {"raka": (0.1, 1.6), "mochi": (0.3, 2.0), "nara": (0.6, 2.8), "dodi": (1.0, 3.3), "dodi2": (1.2, 3.6)}
AWAL8 = dict(B7, raka=AMBANG)
akt8 = []
for t in K8:
    akt8 += rangkai(t, [dict(aksi="jalan", dari=AWAL8[t], lewat=LEWAT8[t], ke=list(K8[t]), t0=T8[t][0], t1=T8[t][1],
                             ekspresi="takut" if t in ("raka", "nara", "mochi") else "datar", **({"pegang": "kartu"} if t == "raka" else {})),
                        dict(aksi="diam", dari=K8[t], t0=T8[t][1], hadap=180 if t != "mochi" else 160, ekspresi="takut" if t in ("raka", "nara", "mochi") else "datar",
                             **({"pegang": "kartu"} if t == "raka" else {}))])
kel8 = rangkai("kelabu", [dict(aksi="terbang", dari=K7, lewat=[0.0, -103.6], ke=list(KEL8), t0=0.4, t1=2.8, y=1.8, yKe=1.55, ekspresi="curiga"),
                          dict(aksi="diam", dari=KEL8, t0=2.8, y=1.55, hadap=160, ekspresi="curiga")])
akt8 += kel8
KAMAR8 = {"dari": [5.2, 6.3, -111.4], "ke": [4.95, 6.25, -111.1], "lihat": [-0.5, 2.4, -104.6]}  # sudut kanan: daun pintu (engsel kiri) tidak menutupi yang masuk
RAPI8 = {"dari": [-0.4, 4.3, -110.9], "ke": [-0.45, 4.28, -110.7], "lihat": [-3.3, 1.3, -109.3]}
PUTUS8 = {"dari": [1.3, 3.2, -106.9], "ke": [1.4, 3.15, -107.1], "lihat": [3.6, 1.2, -109.6]}
adegan("kamar", 6, KAMAR8, akt8, musik="misteri", narasiMulai=2.0, ekor=0.5,
       sfx=langkah(akt8, 0.42) + [{"detik": 4.4, "jenis": "detak"}],
       shot=[{"detik": "n+0.1", "kamera": RAPI8}, {"detik": "n+2.0", "kamera": PUTUS8}], **dlm("lt2"))

# ================= ADEGAN 9 — PAPAN TULIS =================
NARASI.update({"papan": "Tulisan Ibu. Dua pasien bernama Dodi... dan malam ini, *dua-duanya ada di kamar ini.*"})
NARASI_HAL.update({"papan": [("Tulisan Ibu. Dua pasien bernama Dodi...", 0), ("dan malam ini, *dua-duanya ada di kamar ini.*", round(durasi_suara("narasi-papan2") * 0.5, 2))]})
R9 = (-1.6, -110.0)  # tidak menempel tepi ranjang kiri (x -2.25)
N9 = (2.4, -107.0)
SD9 = 2.6
d_pn = durasi_suara("papan-nara2")
raka9 = rangkai("raka", [dict(aksi="jalan", dari=K8["raka"], ke=list(R9), t0=0.2, t1=1.8, ekspresi="curiga", pegang="kartu"),
                         dict(aksi="lihatAtas", dari=R9, t0=1.8, hadap=180, ekspresi="kaget", pegang="kartu")])
nara9 = rangkai("nara", [dict(aksi="jalan", dari=K8["nara"], ke=list(N9), t0=0.6, t1=1.9, ekspresi="curiga"),
                         dict(aksi="diam", dari=N9, t0=1.9, hadap=180, ekspresi="takut", putarKe={"detik": round(SD9 + d_pn * 0.55, 2), "hadap": arah(N9, R9)}, bicara=True)])
H_D1, H_D2 = -120, 120
NM9 = round(SD9 + d_pn + 0.35, 1)
d9 = [ak("dodi", K8["dodi"], "diam", "datar", 180, putarKe={"detik": round(NM9 + 0.3, 2), "hadap": H_D1}),
      ak("dodi2", K8["dodi2"], "diam", "datar", 180, putarKe={"detik": round(NM9 + 0.5, 2), "hadap": H_D2})]
akt9 = raka9 + nara9 + d9 + [ak("mochi", K8["mochi"], "diam", "takut", 160), ak("kelabu", KEL8, "diam", "curiga", 160, y=1.55)]
PAPAN9 = {"dari": [0.6, 3.5, -108.4], "ke": [0.6, 3.5, -108.7], "lihat": [0.0, 3.3, -111.85]}
NARA9 = {"dari": [1.6, 4.4, -111.3], "ke": [1.62, 4.38, -111.1], "lihat": [2.4, 3.3, -107.0]}
DUA9 = {"dari": [0.2, 6.4, -111.5], "ke": [0.2, 6.35, -111.2], "lihat": [0.25, 2.8, -104.2]}
for _t in d9:
    cek_manual("DUA9", DUA9, _t, [x for x in akt9 if x is not _t and x["aksi"] == "diam"] + [ak("raka", R9), ak("nara", N9)])
adegan("papan", 8, PAPAN9, akt9, teks="Tiga belas A... boleh pulang. Tiga belas B... *jangan dibuka.*", pembicara="NARA", sid="papan-nara2", suaraDetik=SD9, nid="narasi-papan2",
       musik="misteri", ekor=0.45, sfx=langkah(raka9 + nara9, 0.42) + [{"detik": 2.0, "jenis": "detak"}],
       shot=[{"detik": round(SD9 - 0.3, 2), "kamera": NARA9}, {"detik": "n+0.2", "kamera": DUA9}], **dlm("lt2"))

# ================= ADEGAN 10 — CLIFFHANGER (lampu padam, tinggal satu Dodi) =================
# Lampu padam +-2 detik. Menyala lagi hanya lampu darurat merah; shot lebar SAMA. Hanya satu Dodi tersisa, berdiri di
# dekat pintu (gelang tidak terlihat dalam cahaya merah). Mochi menggeram ke arah pintu. Raka: "Dodi... kamu yang mana?"
P0, P1 = 1.4, 3.6
SISA = (0.0, -104.1)
SD10 = 5.2
d_cf = durasi_suara("cliffhanger")
HITAM10 = round(SD10 + d_cf + 0.2, 2)
akt10 = [ak("raka", R9, "lihatAtas", "kaget", 180, pegang="kartu", ganti={"detik": P0, "aksi": "diam", "ekspresi": "takut"},
            putarKe={"detik": round(P1 + 0.6, 2), "hadap": arah(R9, SISA)}, ganti2={"detik": round(SD10 - 0.2, 2), "ekspresi": "takut"}, bicara=True),
         ak("nara", N9, "diam", "takut", arah(N9, R9), putarKe={"detik": round(P1 + 0.4, 2), "hadap": arah(N9, SISA)}, ganti={"detik": P1, "ekspresi": "kaget"}),
         ak("mochi", K8["mochi"], "diam", "takut", 160, putarKe={"detik": round(P1 + 0.8, 2), "hadap": arah(K8["mochi"], (0.0, -103.0))},
            ganti={"detik": round(P1 + 0.8, 2), "ekspresi": "marah"}),
         ak("kelabu", KEL8, "diam", "curiga", 160, y=1.55, putarKe={"detik": round(P1 + 0.5, 2), "hadap": arah(KEL8, SISA)}),
         ak("dodi", K8["dodi"], "diam", "datar", H_D1, tampil=[0, P0 + 0.5]),
         ak("dodi2", K8["dodi2"], "diam", "datar", H_D2, tampil=[0, P0 + 0.5]),
         # yang tersisa: tidak bisa dikenali (cahaya merah, gelang tertutup lengan baju)
         ak("dodi", SISA, "diam", "datar", 180, tampil=[P0 + 0.5, 99], gelang=None)]
LEBAR10 = DUA9
RAKA10 = {"dari": [-3.0, 4.1, -103.6], "ke": [-3.05, 4.08, -103.4], "lihat": [-1.6, 2.4, -110.0]}
cek_manual("RAKA10", RAKA10, ak("raka", R9, "diam", "takut", arah(R9, SISA)), [ak("dodi", SISA, hadap=180), ak("nara", N9, hadap=arah(N9, SISA)), ak("mochi", K8["mochi"]), ak("kelabu", KEL8, y=1.55)])
adegan("cliffhanger", round(HITAM10 + 0.4, 1), LEBAR10, akt10, teks="Dodi... *kamu yang mana?* Jawab aku!", pembicara="RAKA", sid="cliffhanger",
       suaraDetik=SD10, musik="tegang", padam=[P0, P1], hitamDetik=HITAM10, teksSampai=HITAM10,
       sfx=[{"detik": round(P0 - 0.3, 2), "jenis": "zap"}, {"detik": round(P1 + 0.05, 2), "jenis": "hit"}, {"detik": round(P1 + 1.0, 2), "jenis": "detak"},
            {"detik": HITAM10, "jenis": "hit"}],
       shot=[{"detik": round(SD10 - 0.3, 2), "kamera": RAKA10}], **dlm("lt2", darurat=P1))

# ================= ADEGAN 11 — PENUTUP (CTA bersuara) =================
adegan("bersambung", 6.0, RAKA10, akt10[:4], musik="tegang", akhir=True, transisi="potong", hitamDetik=0, suaraDetik=0.3, sid="bersambung2",
       tanya="Satu Dodi *hilang dalam gelap.*\nYang tersisa: *13A* boleh pulang...\natau *13B* yang tidak boleh keluar?\nTulis tebakanmu di *komentar!*",
       sfx=[{"detik": 1.2, "jenis": "ding"}], **dlm("lt2", darurat=0))
A[-1]["detik"] = round(0.3 + durasi_suara("bersambung2") + 0.45, 1)   # layar penutup berakhir tak lama setelah CTA selesai

# ===== KELUARAN =====
ep = {"judulSerial": "KOTA ZOMBIE", "part": 6, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "musikSilang": 0.8,
      "redamMusik": 0.6, "kuatMusik": 1.3, "adegan": A}
with open("src/serial/episode6.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
