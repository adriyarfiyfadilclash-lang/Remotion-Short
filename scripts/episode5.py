"""Membangun src/serial/episode5.json (KOTA ZOMBIE Part 5: "Kamar Tiga Belas").

Naskah: naskah/kota-zombie-part5.md (FINAL v1). Helper disalin dari scripts/episode4.py (mesin sama).

Naskah: naskah/kota-zombie-part4.md (FINAL v1). Dibangun adegan per adegan; tiap adegan diperiksa pengguna
sebelum adegan berikutnya ditambahkan. Mesin, kamera, dan aturan penataan sama dengan Part 3 (scripts/episode3.py).
Pemakaian: PYTHONPATH=scripts python3 scripts/episode5.py
"""
import json
import math
import os
import wave

import numpy as np

from kamera import bingkai

SUARA = "public/suara/episode5"
Y = 8  # tinggi lantai atap


_BARIS = {b["id"]: b["teks"] for b in json.load(open("naskah/part5-baris.json"))}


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


# Narasi pembawa cerita setelah dialog tiap adegan (suara: public/suara/episode5/narasi-<id>.wav)
NARASI = {}  # diisi di bawah
NARASI_HAL = {}  # narasi panjang dipecah per halaman (maks 2 baris): [(teks, detik sejak narasi mulai)]
JEDA_NARASI = 0.35


def mulai_narasi(id_, suara_detik=0.1):
    """Detik mulai narasi pembawa cerita: sesudah dialog selesai + jeda singkat."""
    return round(suara_detik + durasi_suara(id_) + JEDA_NARASI, 1)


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
        a["suara"] = f"suara/episode5/{sid}.wav"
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
                               "suara": f"suara/episode5/{b['sid']}.wav", "detik": mulai, "mulut": amplop(b["sid"])})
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
        a["narasi"] = {"teks": NARASI[id_], "detik": m, "suara": f"suara/episode5/{nid}.wav"}
        if id_ in NARASI_HAL:
            a["narasi"]["halaman"] = [{"teks": t, "detik": round(m + d, 2)} for t, d in NARASI_HAL[id_]]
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
               lihat_y=None, dasar=None, dorong=0.3, x_rentang=None, maks_sudut=70):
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
                k = {"dari": c, "ke": [round(c[0] - math.sin(sd) * dorong, 2), round(y - 0.05, 2), round(c[2] - math.cos(sd) * dorong, 2)],
                     "lihat": [round(cx, 2), round(lihat_y, 2), round(cz, 2)]}
                if any(math.hypot(c[0] - o["dari"][0], c[2] - o["dari"][1]) < 1.6 for o in semua):
                    continue
                if all(bingkai_ok(k, t, t in wajah, maks_sudut) and not _terhalang(k, t, lain(t), True) and
                       not _terhalang(k | {"dari": k["ke"]}, t, lain(t), True) for t in target):
                    return k
    print("PERINGATAN: shot terhalang/wajah tidak terlihat di adegan ke-", len(A) + 1, [t["tokoh"] for t in target])
    return k


# ================= POSISI AKHIR PART 4 (= posisi awal Part 5) =================
KOLOM = {"nara": -1.0, "dodi": 0.3, "raka": 1.6, "mochi": 0.9}
HENTI_J = {"raka": -37.5, "dodi": -37.6, "nara": -37.4, "mochi": -36.4}
POS_J = {t: (KOLOM[t], HENTI_J[t]) for t in KOLOM}
KEL_J = (4.75, -37.0)                       # Kelabu di pagar jembatan, tinggi 1,5
FIG1 = (2.5, -57.0)                         # Dodi kedua di bawah lampu
MOCHI13 = (1.85, -36.6)
NARA13 = (-2.05, -36.9)
H_FIG1 = arah(FIG1, POS_J["raka"])
J = dict(latar="jembatan")


def akhir_p4(**ubah):
    """Aktor pada posisi & sikap akhir Part 4 (adegan cliffhanger)."""
    d = {"dodi2": aktor("dodi2", FIG1, "diam", "sedih", H_FIG1, y=0),
         "raka": aktor("raka", POS_J["raka"], "diam", "kaget", 180, y=0),
         "dodi": aktor("dodi", POS_J["dodi"], "diam", "datar", 180, y=0),
         "nara": aktor("nara", NARA13, "diam", "takut", 160, y=0),
         "mochi": aktor("mochi", MOCHI13, "diam", "takut", 190, y=0),
         "kelabu": aktor("kelabu", KEL_J, "diam", "sakti", 185, y=1.5)}
    for t, v in ubah.items():
        d[t] = v
    return d


# ================= ADEGAN 0 — REKAP =================
# Sudut-sudut yang sama dengan akhir Part 4: lebar jembatan (dua Dodi dalam satu bingkai), lalu close-up Dodi kedua.
NARASI.update({"rekap": "Sebelumnya... di tengah jembatan, kami bertemu *Dodi kedua.* Dan dia bilang..."})
NARASI_HAL.update({"rekap": [("Sebelumnya... di tengah jembatan,", 0), ("kami bertemu *Dodi kedua.* Dan dia bilang...", 2.3)]})
P0 = akhir_p4()
akt0 = list(P0.values())
LEBAR0 = {"dari": [-1.6, 5.6, -29.0], "ke": [-1.3, 5.3, -30.5], "lihat": [1.3, 2.2, -50.0]}   # = DUA_DODI Part 4
adegan("rekap", 6, LEBAR0, akt0, judul="KOTA ZOMBIE\n*PART 5*", judulSampai=2.4, musik="misteri", transisi="gelap", ekor=0.3,
       narasiMulai=0.4, sfx=[{"detik": 0.0, "jenis": "hit"}], **J)
SOSOK_CU = cari_grid([P0["dodi2"]], akt0, [3.4, 3.1, 3.7], [3.4, 3.6], [-52.6, -52.2, -53.0], [[2.5, 3.2, -57.0]])  # = SOSOK14
dodi2_r = P0["dodi2"] | {"bicara": True}
adegan("rekap-dodi2", 3, SOSOK_CU, [dodi2_r] + akt0[1:], teks="Raka... yang bersamamu itu *bukan aku.*", pembicara="???",
       suaraDetik=0.2, musik="misteri", sfx=[{"detik": 0.1, "jenis": "detak"}], **J)


# ================= ADEGAN 1 — SALING TUDUH =================
# Dodi (pertama) berbalik ke Raka dan maju setengah langkah: "Raka... jangan dengerin dia. Kamu kenal aku."
# Dodi kedua berjalan ke tepi cahaya (lebih dekat), lalu menunjuk Dodi pertama. Raka menoleh bergantian.
NARASI.update({"saling-tuduh": "Dua suara yang sama. *Dua-duanya memanggil namaku.*"})
D1_MAJU = (3.0, -39.4)     # maju ke kanan-depan Raka (2,4 unit, B2); sisi kiri Raka terbuka untuk Nara
FIG_TEPI = (2.2, -46.2)                     # tepi cahaya lampu (3,9, -46)
H_D1_RAKA = arah(D1_MAJU, POS_J["raka"])
SD1 = 0.6
d_st = durasi_suara("saling-tuduh")
JALAN2 = (round(SD1 + 0.6, 2), round(SD1 + d_st + 0.2, 2))   # Dodi kedua mendekat selama Dodi pertama bicara
BALAS1 = round(SD1 + d_st + 0.45, 2)
dodi1 = rangkai("dodi", [
    dict(aksi="diam", dari=POS_J["dodi"], t0=0, hadap=180, ekspresi="datar", putarKe={"detik": 0.2, "hadap": H_D1_RAKA}),
    dict(aksi="jalan", dari=POS_J["dodi"], ke=list(D1_MAJU), t0=0.35, t1=0.95, hadap=arah(POS_J["dodi"], D1_MAJU), ekspresi="sedih"),
    dict(aksi="diam", dari=D1_MAJU, t0=0.95, hadap=H_D1_RAKA, ekspresi="sedih", bicara=True,
         putarKe={"detik": BALAS1 + 0.3, "hadap": arah(D1_MAJU, FIG_TEPI)})])
dodi2 = rangkai("dodi2", [
    dict(aksi="diam", dari=FIG1, t0=0, hadap=H_FIG1, ekspresi="sedih"),
    dict(aksi="jalan", dari=FIG1, ke=list(FIG_TEPI), t0=JALAN2[0], t1=JALAN2[1], hadap=arah(FIG1, FIG_TEPI), ekspresi="marah"),
    dict(aksi="diam", dari=FIG_TEPI, t0=JALAN2[1], hadap=arah(FIG_TEPI, D1_MAJU), ekspresi="marah",
         ganti={"detik": BALAS1, "ekspresi": "marah", "aksi": "tunjuk"})])
raka1 = aktor("raka", POS_J["raka"], "diam", "kaget", 180, y=0,
              putarKe=[{"detik": SD1 + 0.3, "hadap": arah(POS_J["raka"], D1_MAJU)}, {"detik": BALAS1 + 0.1, "hadap": arah(POS_J["raka"], FIG_TEPI)}],
              ganti={"detik": SD1 + 0.3, "ekspresi": "sedih"})
P1 = akhir_p4(raka=raka1)
akt1 = dodi1 + dodi2 + [raka1, P1["nara"], P1["mochi"], P1["kelabu"]]
_d1 = aktor("dodi", D1_MAJU, "diam", "sedih", H_D1_RAKA, y=0)
_d2 = aktor("dodi2", FIG_TEPI, "diam", "marah", arah(FIG_TEPI, D1_MAJU), y=0)
_r1 = aktor("raka", POS_J["raka"], "diam", "sedih", arah(POS_J["raka"], D1_MAJU), y=0)
_s1 = [_d1, _d2, _r1, P1["nara"], P1["mochi"], P1["kelabu"]]
DODI1_CAM = cari_wajah([_d1], _s1)
DODI2_CAM = cari_wajah([_d2], _s1)
TIGA1 = cari_wajah([], _s1, terlihat=_s1[:3], dasar=10, r_list=(9.0, 11.0, 13.0), y_list=(5.0, 6.0), lihat_y=2.2, off_list=(0, -10, -20, 10, 20, -30))
adegan("saling-tuduh", 6, DODI1_CAM, akt1, teks="Raka... jangan dengerin dia. *Kamu kenal aku.*", pembicara="DODI", suaraDetik=SD1,
       musik="tegang", ekor=0.6,
       balas=[{"tokoh": "dodi2", "pembicara": "???", "sid": "saling-tuduh-balas",
               "teks": "Dia keluar dari *tandon,* kan? Aku nggak pernah masuk *tandon!*", "detik": BALAS1}],
       sfx=langkah(dodi1 + dodi2, 0.45),
       shot=[{"detik": round(BALAS1 - 0.15, 2), "kamera": DODI2_CAM}, {"detik": "n", "kamera": TIGA1}], **J)



def ak(tokoh, pos, aksi="diam", ekspresi="datar", hadap=None, **kw):
    """Aktor di permukaan tanah/jembatan (y = 0)."""
    return aktor(tokoh, pos, aksi, ekspresi, hadap, y=kw.pop("y", 0), **kw)


def statis(a, t=99, **ubah):
    """Salinan diam aktor pada posisi detik t (untuk pencarian sudut kamera)."""
    p = posisi(a, t)
    b = {k: v for k, v in a.items() if k not in ("ke", "lewat", "tunda", "selesai", "tampil", "putarKe", "ganti", "ganti2")}
    b["dari"] = [round(p[0], 2), round(p[1], 2)]
    b["aksi"] = "diam"
    pk = a.get("putarKe")
    if pk:
        b["hadap"] = (pk[-1] if isinstance(pk, list) else pk)["hadap"]
    b.update(ubah)
    return b


# ================= ADEGAN 2 — BAU YANG SAMA =================
# Mochi berputar menjauhi kaki Raka, mengendus Dodi pertama, lalu ke arah Dodi kedua; bulunya berdiri,
# ia kembali bersembunyi di samping kaki Raka. Kelabu di pagar memiringkan kepala lalu menjawab.
H_D1_R = arah(D1_MAJU, POS_J["raka"])
H_D2_R = arah(FIG_TEPI, POS_J["raka"])
M_LEWAT = (2.9, -37.9)
M_LEWAT2 = (2.2, -38.6)
M_ENDUS = (2.0, -40.1)
M_RAKA = (1.2, -38.6)   # di depan kaki kiri Raka (sisi yang terbuka ke kamera)
H_M_DODI = arah(M_RAKA, (1.4, -42.0))
SD2 = 4.4
d2 = ak("dodi", D1_MAJU, "diam", "sedih", H_D1_D2 := arah(D1_MAJU, FIG_TEPI), putarKe={"detik": 0.6, "hadap": H_D1_R})
d2b = ak("dodi2", FIG_TEPI, "tunjuk", "marah", arah(FIG_TEPI, D1_MAJU),
         ganti={"detik": 0.5, "ekspresi": "datar", "aksi": "diam"}, putarKe={"detik": 0.9, "hadap": H_D2_R})
r2 = ak("raka", POS_J["raka"], "diam", "sedih", arah(POS_J["raka"], FIG_TEPI),
        putarKe=[{"detik": 1.2, "hadap": arah(POS_J["raka"], M_ENDUS)}, {"detik": 4.2, "hadap": 180}], ganti={"detik": 4.6, "ekspresi": "takut"})
mochi2 = rangkai("mochi", [
    dict(aksi="diam", dari=MOCHI13, t0=0, hadap=190, ekspresi="takut"),
    dict(aksi="jalan", dari=MOCHI13, lewat=list(M_LEWAT), ke=list(M_ENDUS), t0=0.2, t1=1.6, ekspresi="curiga"),
    dict(aksi="endus", dari=M_ENDUS, t0=1.6, hadap=arah(M_ENDUS, D1_MAJU), ekspresi="curiga",
         putarKe={"detik": 2.5, "hadap": arah(M_ENDUS, FIG_TEPI)}),
    dict(aksi="jalan", dari=M_ENDUS, ke=list(M_RAKA), t0=3.2, t1=4.2, ekspresi="takut"),
    dict(aksi="diam", dari=M_RAKA, t0=4.2, hadap=H_M_DODI, ekspresi="takut", bicara=True)])
kel2 = ak("kelabu", KEL_J, "diam", "sakti", 185, y=1.5, ganti={"detik": 3.0, "ekspresi": "curiga", "aksi": "putarKepala"},
          ganti2={"detik": 5.6, "ekspresi": "curiga", "aksi": "diam"})
P2 = akhir_p4(raka=r2)
akt2 = [d2, d2b, r2, P2["nara"], kel2] + mochi2
_m2e = ak("mochi", M_ENDUS, "diam", "curiga", arah(M_ENDUS, D1_MAJU))
_m2 = ak("mochi", M_RAKA, "diam", "takut", H_M_DODI)
_d2s = ak("dodi", D1_MAJU, "diam", "sedih", H_D1_R)
_s2 = [_d2s, statis(d2b), statis(r2), P2["nara"], kel2]
# Mengendus = menghadap Dodi: dibingkai dari samping (profil Mochi & Dodi), Mochi tidak bicara di shot ini
ENDUS_CAM = cari_wajah([_m2e], _s2, r_list=(3.6, 4.2, 5.0), y_list=(1.2, 1.6, 2.0), lihat_y=0.9,
                       off_list=(90, -90, 75, -75, 105, -105, 60, -60, 45, -45), maks_sudut=110)
MOCHI2_CAM = cari_wajah([_m2], [statis(r2, hadap=180)] + _s2[:2] + [P2["nara"], kel2])
KEL2_CAM = cari_wajah([kel2], [_m2, statis(r2, hadap=180)] + _s2[:2] + [P2["nara"]], x_rentang=(-99, 99))
BALAS2 = round(SD2 + durasi_suara("bau-sama") + 0.45, 2)
adegan("bau-sama", 6, ENDUS_CAM, akt2, teks="Raka... baunya *sama.* Dua-duanya.", pembicara="MOCHI", suaraDetik=SD2, musik="misteri", ekor=0.5,
       balas=[{"tokoh": "kelabu", "pembicara": "KELABU", "sid": "bau-sama-balas", "teks": "Bau obat. *Bau rumah sakit.*", "detik": BALAS2}],
       sfx=[{"detik": 1.8, "jenis": "endus"}, {"detik": 2.7, "jenis": "endus"}],
       shot=[{"detik": 3.4, "kamera": MOCHI2_CAM}, {"detik": round(BALAS2 - 0.2, 2), "kamera": KEL2_CAM}], **J)


# ================= ADEGAN 3 — USUL NARA =================
# Nara mendekat ke samping Raka dan berbisik tanpa melepas pandangan dari kedua Dodi. Raka menoleh, lalu berpikir.
NARA_R = (-0.2, -37.3)
SD3 = 1.3
d_un = durasi_suara("usul-nara")
nara3 = rangkai("nara", [
    dict(aksi="diam", dari=NARA13, t0=0, hadap=160, ekspresi="takut"),
    dict(aksi="jalan", dari=NARA13, ke=list(NARA_R), t0=0.15, t1=1.15, ekspresi="takut"),
    dict(aksi="diam", dari=NARA_R, t0=1.15, hadap=160, ekspresi="curiga", bicara=True)])
r3 = ak("raka", POS_J["raka"], "diam", "takut", 180,
        putarKe=[{"detik": 1.0, "hadap": arah(POS_J["raka"], NARA_R)}, {"detik": round(SD3 + d_un + 0.3, 2), "hadap": 180}],
        ganti={"detik": round(SD3 + d_un + 0.4, 2), "ekspresi": "curiga"})
d3 = ak("dodi", D1_MAJU, "diam", "sedih", H_D1_R)
d3b = ak("dodi2", FIG_TEPI, "diam", "datar", H_D2_R)
m3 = ak("mochi", M_RAKA, "diam", "takut", H_M_DODI)
kel3 = ak("kelabu", KEL_J, "diam", "curiga", 185, y=1.5)
akt3 = nara3 + [r3, d3, d3b, m3, kel3]
_n3 = ak("nara", NARA_R, "diam", "curiga", 160)
_r3 = ak("raka", POS_J["raka"], "diam", "takut", arah(POS_J["raka"], NARA_R))
DUA3 = cari_wajah([_n3], [d3, d3b, m3, kel3], terlihat=[_r3])
adegan("usul-nara", round(SD3 + d_un + 1.6, 1), DUA3, akt3, teks="Raka, *tanya sesuatu.* Yang cuma Dodi asli yang tahu.", pembicara="NARA",
       suaraDetik=SD3, musik="misteri", sfx=langkah(nara3, 0.4), **J)


# ================= ADEGAN 4 — UJIAN =================
# Raka bertanya; hening; kedua Dodi menjawab serempak (satu file suara diputar dua kali, selisih 0,04 detik).
NARASI.update({"ujian": "Jawabannya sama. Detiknya sama. *Seperti... satu orang.*"})
SD4 = 0.35
d_uj = durasi_suara("ujian")
JAWAB = round(SD4 + d_uj + 0.9, 2)
d_jw = durasi_suara("ujian-balas")
REAK4 = round(JAWAB + d_jw + 0.15, 2)
NARA_MUNDUR = (-0.6, -36.2)
r4 = ak("raka", POS_J["raka"], "diam", "curiga", 180,
        putarKe=[{"detik": 0.9, "hadap": arah(POS_J["raka"], D1_MAJU)}, {"detik": round(SD4 + d_uj * 0.5, 2), "hadap": arah(POS_J["raka"], FIG_TEPI)},
                 {"detik": round(JAWAB - 0.3, 2), "hadap": 185}],
        bicara=True, ganti={"detik": REAK4, "ekspresi": "kaget"})
d4 = ak("dodi", D1_MAJU, "diam", "sedih", H_D1_R, ganti={"detik": JAWAB - 0.2, "ekspresi": "datar"})
d4b = ak("dodi2", FIG_TEPI, "diam", "datar", H_D2_R)
nara4 = rangkai("nara", [
    dict(aksi="diam", dari=NARA_R, t0=0, hadap=160, ekspresi="curiga"),
    dict(aksi="jalan", dari=NARA_R, ke=list(NARA_MUNDUR), t0=REAK4 + 0.1, t1=REAK4 + 0.75, hadap=150, ekspresi="takut"),
    dict(aksi="diam", dari=NARA_MUNDUR, t0=REAK4 + 0.75, hadap=150, ekspresi="takut")])
M_SEMBUNYI = (0.85, -37.2)   # mundur ke balik kaki Raka
mochi4 = rangkai("mochi", [
    dict(aksi="diam", dari=M_RAKA, t0=0, hadap=H_M_DODI, ekspresi="takut"),
    dict(aksi="jalan", dari=M_RAKA, ke=list(M_SEMBUNYI), t0=REAK4 + 0.3, t1=REAK4 + 0.8, hadap=H_M_DODI, ekspresi="takut"),
    dict(aksi="diam", dari=M_SEMBUNYI, t0=REAK4 + 0.8, hadap=H_M_DODI, ekspresi="takut")])
kel4 = ak("kelabu", KEL_J, "diam", "curiga", 185, y=1.5)
akt4 = [r4, d4, d4b, kel4] + nara4 + mochi4
_s4 = [statis(r4, hadap=180), d4, d4b, kel4, _n3, _m2]
# Raka menoleh dari Dodi pertama (±144°) ke Dodi kedua (±176°) selama bertanya: bidik arah tengahnya dengan sudut wajah ketat
RAKA4 = {"dari": [-0.1, 3.2, -43.2], "ke": [0.05, 3.15, -42.7], "lihat": [1.55, 2.8, -37.5]}
DUA_DODI4 = cari_wajah([d4, d4b], _s4, r_list=(10.0, 12.0, 14.0, 16.0), y_list=(4.6, 5.4, 6.4), lihat_y=2.4)
REAKSI4 = cari_wajah([ak("nara", NARA_MUNDUR, "diam", "takut", 150)], [d4, d4b, kel4, ak("mochi", M_SEMBUNYI, "diam", "takut", H_M_DODI)], terlihat=[statis(r4, hadap=185)])
adegan("ujian", 8, RAKA4, akt4, teks="Kelas lima. Kamu jatuh dari pohon. *Siapa yang gendong kamu ke UKS?*", pembicara="RAKA",
       suaraDetik=SD4, musik="tegang", ekor=0.6,
       balas=[{"tokoh": "dodi", "pembicara": "DODI & ???", "sid": "ujian-balas", "teks": "Kamu, Raka. *Kamu yang gendong aku ke UKS.*", "detik": JAWAB},
              {"tokoh": "dodi2", "pembicara": "", "sid": "ujian-balas", "teks": "", "detik": round(JAWAB + 0.04, 2)}],
       sfx=[{"detik": round(REAK4, 2), "jenis": "detak"}],
       shot=[{"detik": round(JAWAB - 0.45, 2), "kamera": DUA_DODI4}, {"detik": "n+0.3", "kamera": REAKSI4}], **J)


# ================= ADEGAN 5 — GELANG =================
# Kelabu terbang rendah ke pagar dekat Dodi kedua dan menatap pergelangannya. Dodi kedua mengangkat tangan:
# gelang pasien putih. Semua menoleh ke Dodi pertama; ia melihat pergelangannya sendiri: bekas gelang yang pucat.
NARASI.update({"gelang": "Yang satu memakai gelang rumah sakit. *Yang satu lagi... pernah memakainya.*"})
NARASI_HAL.update({"gelang": [("Yang satu memakai *gelang rumah sakit.*", 0), ("Yang satu lagi... *pernah memakainya.*", 2.5)]})
KEL_G = (4.75, -45.3)
SD5 = 2.4
d_gl = durasi_suara("gelang")
N5 = m_n("gelang", SD5)
TOLEH5 = round(N5 + 1.9, 2)     # gelang pasien tampil dulu sepanjang kalimat pertama narasi
LIHAT_D1 = round(N5 + 2.6, 2)
kel5 = ak("kelabu", KEL_J, "terbang", "curiga", arah(KEL_G, FIG_TEPI), y=1.5, ke=list(KEL_G), tunda=0.2, selesai=1.8, bicara=True)
d5b = ak("dodi2", FIG_TEPI, "diam", "datar", H_D2_R, putarKe={"detik": 1.6, "hadap": arah(FIG_TEPI, KEL_G)},
         ganti={"detik": 2.0, "ekspresi": "datar", "aksi": "lihatTangan"})
d5 = ak("dodi", D1_MAJU, "diam", "datar", H_D1_R, putarKe={"detik": 1.0, "hadap": H_D1_D2},
        ganti={"detik": LIHAT_D1, "ekspresi": "takut", "aksi": "lihatTangan"}, ganti2={"detik": round(LIHAT_D1 + 2.7, 2), "ekspresi": "datar", "aksi": "diam"})
r5 = ak("raka", POS_J["raka"], "diam", "kaget", 185, putarKe=[{"detik": 1.2, "hadap": arah(POS_J["raka"], FIG_TEPI)}, {"detik": TOLEH5, "hadap": arah(POS_J["raka"], D1_MAJU)}],
        ganti={"detik": TOLEH5, "ekspresi": "curiga"})
n5 = ak("nara", NARA_MUNDUR, "diam", "takut", 150, putarKe={"detik": TOLEH5 + 0.1, "hadap": arah(NARA_MUNDUR, D1_MAJU)})
m5 = ak("mochi", M_SEMBUNYI, "diam", "takut", H_M_DODI, putarKe={"detik": TOLEH5 + 0.2, "hadap": arah(M_SEMBUNYI, D1_MAJU)})
akt5 = [kel5, d5b, d5, r5, n5, m5]
_k5 = ak("kelabu", KEL_G, "diam", "curiga", arah(KEL_G, FIG_TEPI), y=1.5)
_d5b = ak("dodi2", FIG_TEPI, "diam", "datar", arah(FIG_TEPI, KEL_G))
_d5 = ak("dodi", D1_MAJU, "diam", "takut", H_D1_D2)
_s5 = [_k5, _d5b, _d5, statis(r5), n5, m5]
TERBANG5 = {"dari": [0.2, 4.2, -49.5], "ke": [0.4, 4.0, -49.0], "lihat": [3.6, 2.2, -42.0]}
KEL5_CAM = cari_wajah([_k5], _s5, terlihat=[_d5b], r_list=(4.5, 5.5, 6.5, 8.0), y_list=(2.6, 3.2, 3.8), x_rentang=(-99, 99))
def kamera_gelang(a, jarak=2.6, turun=False):
    """Close-up gelang di lengan kiri tokoh (sisi -x lokal).
    turun=False: pose lihatTangan (lengan 1,09 rad ke depan); turun=True: lengan lurus di samping badan.
    Titik pandang di bawah gelang agar gelang berada di sepertiga atas frame, jauh dari area subtitle."""
    th = math.radians(a["hadap"])
    ke_dunia = lambda lx, lz: (a["dari"][0] + lx * math.cos(th) + lz * math.sin(th), a["dari"][1] - lx * math.sin(th) + lz * math.cos(th))
    lx0, ly0, lz0 = (-0.86, 1.38, 0.3) if turun else (-0.86, 1.91, 0.87)
    gx, gz = ke_dunia(lx0, lz0)
    gy = a.get("y", 0) + ly0
    vx, vy, vz = (-0.75, 0.3, 0.6) if turun else (-0.45, 0.35, 0.82)
    n = math.sqrt(vx ** 2 + vy ** 2 + vz ** 2)
    cx, cz = ke_dunia(lx0 + vx / n * jarak, lz0 + vz / n * jarak)
    cy = gy + vy / n * jarak
    return {"dari": [round(cx, 2), round(cy, 2), round(cz, 2)], "ke": [round(cx + (gx - cx) * 0.15, 2), round(cy + (gy - cy) * 0.15, 2), round(cz + (gz - cz) * 0.15, 2)],
            "lihat": [round(gx, 2), round(gy - 0.35, 2), round(gz, 2)]}


# Close-up pergelangan Dodi kedua (tangan terangkat di depan dada)
GELANG2 = kamera_gelang(_d5b)
TOLEH5_CAM = cari_wajah([statis(r5, hadap=arah(POS_J["raka"], D1_MAJU))], [_d5, _d5b, m5, _k5], terlihat=[n5 | {"hadap": arah(NARA_MUNDUR, D1_MAJU)}])
GELANG1 = kamera_gelang(_d5)
adegan("gelang", 7, KEL5_CAM, akt5, teks="Itu... *gelang pasien.*", pembicara="KELABU", suaraDetik=SD5, musik="misteri", ekor=0.6,
       teksSampai=round(SD5 + d_gl + 0.4, 2),
       sfx=kepak(kel5, 0, 1.8, 0.25) + [{"detik": round(SD5 + d_gl + 0.15, 2), "jenis": "detak"}],
       shot=[{"detik": round(SD5 + d_gl + 0.1, 2), "kamera": GELANG2}, {"detik": TOLEH5, "kamera": TOLEH5_CAM},
             {"detik": round(LIHAT_D1 + 0.25, 2), "kamera": GELANG1}], **J)


# ================= GEROMBOLAN ZOMBIE DI JEMBATAN (adegan 6-8) =================
# Muncul dari kabut arah kota (z mendekati 0) dan berjalan pelan ke arah rombongan (-z), terus bergerak lintas adegan.
ZOMB0 = [("zombie1", (-2.2, -9.0)), ("zombie3", (0.4, -7.5)), ("zombie2", (2.3, -10.2)), ("zombie4", (-0.9, -12.0)),
         ("zombie5", (1.4, -13.2)), ("zombie1", (-2.6, -14.4)), ("zombie3", (2.8, -15.0))]
V_ZOMB = 1.1


def zombi(t_awal, durasi_adegan):
    """Gerombolan pada detik t_awal sejak adegan 6 dimulai, berjalan selama adegan ini."""
    return [ak(tk, (x, round(z - V_ZOMB * t_awal, 2)), "zombie", "zombie", 180,
               ke=[x, round(z - V_ZOMB * (t_awal + durasi_adegan + 1), 2)], tunda=0, selesai=durasi_adegan + 1)
            for tk, (x, z) in ZOMB0]


# ================= ADEGAN 6 — MEREKA DATANG =================
KOTA = (0.3, -10.0)
SD6 = 1.7
d_md = durasi_suara("mereka-datang")
D6 = round(SD6 + d_md + 0.6, 1)
akt6 = [ak("dodi2", FIG_TEPI, "lihatTangan", "datar", arah(FIG_TEPI, KEL_G), ganti={"detik": 0.3, "ekspresi": "kaget", "aksi": "diam"},
           putarKe={"detik": 0.5, "hadap": arah(FIG_TEPI, KOTA)}),
        ak("dodi", D1_MAJU, "diam", "datar", H_D1_D2, ganti={"detik": 0.4, "ekspresi": "kaget"}, putarKe={"detik": 0.45, "hadap": arah(D1_MAJU, KOTA)}),
        ak("raka", POS_J["raka"], "diam", "curiga", arah(POS_J["raka"], D1_MAJU), ganti={"detik": 0.3, "ekspresi": "takut"},
           putarKe={"detik": 0.3, "hadap": arah(POS_J["raka"], KOTA)}),
        ak("nara", NARA_MUNDUR, "diam", "takut", arah(NARA_MUNDUR, D1_MAJU), putarKe=[{"detik": 0.35, "hadap": arah(NARA_MUNDUR, KOTA)}, {"detik": 1.35, "hadap": 175}],
           ganti={"detik": 1.4, "ekspresi": "takut", "aksi": "tunjuk"}, bicara=True),
        ak("mochi", M_SEMBUNYI, "diam", "takut", arah(M_SEMBUNYI, D1_MAJU), putarKe={"detik": 0.4, "hadap": arah(M_SEMBUNYI, KOTA)}),
        ak("kelabu", KEL_G, "diam", "kaget", arah(KEL_G, FIG_TEPI), y=1.5, putarKe={"detik": 0.3, "hadap": arah(KEL_G, KOTA)})] + zombi(0, D6)
_s6 = [statis(x) for x in akt6[:6]]
_s6[3]["hadap"] = 175
KOTA6 = {"dari": [-2.6, 3.4, -49.5], "ke": [-2.5, 3.35, -48.9], "lihat": [0.5, 2.0, -15.0]}
NARA6 = cari_wajah([_s6[3]], _s6)
adegan("mereka-datang", D6, KOTA6, akt6, teks="Mereka datang! *Ke rumah sakit, sekarang!*", pembicara="NARA", suaraDetik=SD6, musik="tegang",
       sfx=[{"detik": 0.1, "jenis": "erang2"}, {"detik": 0.6, "jenis": "gerombolan"}, {"detik": round(D6 - 0.6, 2), "jenis": "erang"}],
       shot=[{"detik": round(SD6 - 0.25, 2), "kamera": NARA6}], **J)


# ================= ADEGAN 7 — KEPUTUSAN RAKA =================
NARASI.update({"keputusan": "Aku tidak tahu yang mana temanku. *Jadi aku tidak meninggalkan siapa pun.*"})
NARASI_HAL.update({"keputusan": [("Aku tidak tahu yang mana *temanku.*", 0), ("Jadi aku tidak meninggalkan *siapa pun.*", 2.2)]})
SD7 = 0.8
d_kp = durasi_suara("keputusan")
ANGGUK = round(SD7 + d_kp + 0.25, 2)
N7 = m_n("keputusan", SD7)
D7_EST = round(N7 + durasi_suara("narasi-keputusan") + 0.45, 1)
H_R_TENGAH = arah(POS_J["raka"], (1.4, -42.0))
akt7 = [ak("raka", POS_J["raka"], "diam", "takut", arah(POS_J["raka"], KOTA), putarKe={"detik": 0.25, "hadap": H_R_TENGAH},
           ganti={"detik": 0.4, "ekspresi": "marah"}, ganti2={"detik": round(SD7 + d_kp + 0.3, 2), "ekspresi": "datar", "aksi": "diam"}, bicara=True),
        ak("dodi", D1_MAJU, "diam", "kaget", arah(D1_MAJU, KOTA), putarKe={"detik": 0.5, "hadap": H_D1_R},
           ganti={"detik": ANGGUK, "ekspresi": "datar", "aksi": "angguk"}, ganti2={"detik": round(ANGGUK + 1.2, 2), "ekspresi": "datar", "aksi": "diam"}),
        ak("dodi2", FIG_TEPI, "diam", "kaget", arah(FIG_TEPI, KOTA), putarKe={"detik": 0.55, "hadap": H_D2_R},
           ganti={"detik": round(ANGGUK + 0.12, 2), "ekspresi": "datar", "aksi": "angguk"}, ganti2={"detik": round(ANGGUK + 1.3, 2), "ekspresi": "datar", "aksi": "diam"}),
        ak("nara", NARA_MUNDUR, "diam", "takut", 175, putarKe={"detik": 0.6, "hadap": arah(NARA_MUNDUR, POS_J["raka"])}),
        ak("mochi", M_SEMBUNYI, "diam", "takut", arah(M_SEMBUNYI, KOTA), putarKe={"detik": 0.7, "hadap": H_M_DODI}),
        ak("kelabu", KEL_G, "diam", "curiga", arah(KEL_G, KOTA), y=1.5, putarKe={"detik": 0.8, "hadap": arah(KEL_G, POS_J["raka"])})] + zombi(D6, D7_EST)
_s7 = [statis(x) for x in akt7[:6]]
RAKA7 = cari_wajah([_s7[0]], _s7)
DUA_DODI7 = cari_wajah(_s7[1:3], _s7, r_list=(10.0, 12.0, 14.0, 16.0), y_list=(4.6, 5.4, 6.4), lihat_y=2.4)
adegan("keputusan", 6, RAKA7, akt7, teks="Dua-duanya ikut. *Jalan di depan,* biar aku bisa lihat kalian.", pembicara="RAKA", suaraDetik=SD7,
       musik="tegang", sfx=[{"detik": round(N7 + 1.2, 2), "jenis": "erang3"}],
       shot=[{"detik": round(ANGGUK - 0.3, 2), "kamera": DUA_DODI7}, {"detik": "n+2.1", "kamera": KOTA6}], **J)
D7 = A[-1]["detik"]
assert abs(D7 - D7_EST) < 0.05, (D7, D7_EST)


# ================= ADEGAN 8 — LARI KE UJUNG JEMBATAN =================
# Dodi pertama menyusul ke samping Dodi kedua; keduanya berlari di depan dengan langkah yang jatuh pada ketukan sama.
# Raka, Nara, Mochi di belakang; Kelabu terbang rendah di sisi pagar. Tanpa dialog.
D1_SEJAJAR = (0.4, -46.2)
SERENTAK = 1.9
LARI_T = 6.0
LARI_L = 30.0
D8 = round(SERENTAK + LARI_T + 0.4, 1)


def z_lari(t, z0=-46.2):
    """Posisi z kedua Dodi (jalan/lari: slow in/out 12% di awal & akhir)."""
    u = min(1, max(0, (t - SERENTAK) / LARI_T))
    h = u / 0.12 * 0.07 if u < 0.12 else 0.07 + (u - 0.12) / 0.76 * 0.86 if u < 0.88 else 0.93 + (u - 0.88) / 0.12 * 0.07
    return z0 - LARI_L * h


akt8 = rangkai("dodi", [
    dict(aksi="diam", dari=D1_MAJU, t0=0, hadap=H_D1_R, ekspresi="datar"),
    dict(aksi="lari", dari=D1_MAJU, ke=list(D1_SEJAJAR), t0=0.3, t1=SERENTAK, ekspresi="datar"),
    dict(aksi="lari", dari=D1_SEJAJAR, ke=[0.4, -46.2 - LARI_L], t0=SERENTAK, t1=SERENTAK + LARI_T, ekspresi="datar", fase0=0)])
akt8 += rangkai("dodi2", [
    dict(aksi="diam", dari=FIG_TEPI, t0=0, hadap=H_D2_R, ekspresi="datar", putarKe={"detik": 0.6, "hadap": 180}),
    dict(aksi="lari", dari=FIG_TEPI, ke=[2.2, -46.2 - LARI_L], t0=SERENTAK, t1=SERENTAK + LARI_T, ekspresi="datar", fase0=0)])
r8 = ak("raka", POS_J["raka"], "lari", "takut", ke=[1.3, -72.0], tunda=0.9, selesai=D8 - 0.2)
n8 = ak("nara", NARA_MUNDUR, "lari", "takut", ke=[-0.6, -70.6], tunda=1.0, selesai=D8 - 0.2)
m8 = ak("mochi", M_SEMBUNYI, "lari", "takut", ke=[2.9, -71.2], tunda=1.1, selesai=D8 - 0.2)
k8 = ak("kelabu", KEL_G, "terbang", "datar", y=1.5, ke=[3.8, -74.0], tunda=0.6, selesai=D8 - 0.1)
akt8 += [r8, n8, m8, k8] + zombi(D6 + D7, D8)
SAMPING8 = {"dari": [3.8, 3.8, -56.5], "ke": [3.7, 3.8, -56.0], "lihat": [1.4, 2.0, -43.5]}
T_B, T_C, T_D = SERENTAK, 5.0, 6.6
lacak = lambda t0, t1, maju, y, ly, x=1.3: {"dari": [x, y, round(z_lari(t0) - maju, 2)], "ke": [x, y, round(z_lari(t1) - maju, 2)],
                                           "lihat": [x, ly, round(z_lari(t0), 2)], "lihatKe": [x, ly, round(z_lari(t1), 2)], "linier": True}
DEPAN8 = lacak(T_B, T_C, 9.5, 3.4, 2.4)
KAKI8 = lacak(T_C, T_D, 13.0, 0.8, 2.0)  # tracking sudut rendah, seluruh badan masuk frame
ATAS8 = {"dari": [0.6, 9.5, round(z_lari(T_D) + 14.0, 2)], "ke": [0.6, 9.5, round(z_lari(T_D) + 11.0, 2)], "lihat": [1.3, 1.5, round(z_lari(T_D) - 12, 2)]}
adegan("lari-ujung", D8, SAMPING8, akt8, musik="tegang", keluarGelap=0.5,
       sfx=langkah(akt8[1:3] + akt8[4:5] + [r8, n8], 0.36) + [{"detik": 3.0, "jenis": "erang2"}],
       shot=[{"detik": T_B, "kamera": DEPAN8}, {"detik": T_C, "kamera": KAKI8}, {"detik": T_D, "kamera": ATAS8}], **J)


# ================= ADEGAN 9 — GERBANG RUMAH SAKIT (latar baru: rumahsakit) =================
# Koordinat latar rumah sakit: ujung jembatan z > 2, pagar & gerbang di z -4, halaman, lobi di z -24.
RSL = dict(latar="rumahsakit")
X_RENTANG = (-30.0, 30.0)
NARASI.update({"gerbang-rs": "Rumah sakit kota. Lampunya masih menyala. *Tapi tidak ada siapa-siapa.*"})
NARASI_HAL.update({"gerbang-rs": [("Rumah sakit kota. *Lampunya masih menyala.*", 0), ("Tapi tidak ada *siapa-siapa.*", 2.6)]})
G9 = {"dodi": (-0.1, 0.6), "dodi2": (1.7, 0.6), "raka": (0.8, 2.6), "nara": (-1.0, 2.9), "mochi": (2.1, 2.2)}
POS_K = (-2.3, -4.0)           # Kelabu di atas tiang gerbang kiri
D9_JALAN = {"dodi": (11.0, 0.0, 3.6), "dodi2": (11.0, 0.0, 3.6), "raka": (13.5, 0.2, 3.9), "nara": (13.8, 0.3, 4.0), "mochi": (13.2, 0.3, 3.9)}
akt9 = []
for t, (z0, t0, t1) in D9_JALAN.items():
    x, z = G9[t]
    akt9 += rangkai(t, [dict(aksi="jalan", dari=(x, z0), ke=[x, z], t0=t0, t1=t1, ekspresi="takut" if t not in ("dodi", "dodi2") else "datar",
                             **({"fase0": 0} if t in ("dodi", "dodi2") else {})),
                        dict(aksi="lihatAtas" if t in ("raka", "nara") else "diam", dari=(x, z), t0=t1, hadap=180,
                             ekspresi="takut" if t not in ("dodi", "dodi2") else "datar")])
k9 = ak("kelabu", (3.0, 12.0), "terbang", "datar", y=2.8, ke=list(POS_K), tunda=0.5, selesai=3.8, hadap=180)
akt9.append(k9)
_s9 = [ak(t, G9[t], "diam", "datar", 180) for t in G9] + [ak("kelabu", POS_K, "diam", "datar", 180, y=2.8)]
RS9 = {"dari": [0.4, 2.0, 21.0], "ke": [0.4, 2.1, 20.2], "lihat": [0.0, 7.0, -24.0]}
DALAM9 = cari_wajah(_s9[:2], _s9, r_list=(7.5, 8.5), y_list=(2.9, 3.4))
adegan("gerbang-rs", 5, RS9, akt9, musik="misteri", transisi="gelap", narasiMulai=1.0, ekor=0.6,
       sfx=langkah(akt9, 0.42) + kepak(k9, 0, 3.8, 0.3), shot=[{"detik": "n+2.5", "kamera": DALAM9}], **RSL)


# ================= ADEGAN 10 — POSTER =================
POSTER = (-4.3, -3.9)
N_POS = (-2.7, -2.9)
R10 = (-1.9, -1.2)
SD10 = 4.6
d_ps = durasi_suara("poster")
BALAS10 = round(SD10 + d_ps + 0.4, 2)
d_pb = durasi_suara("poster-balas")
DODI10_T = round(BALAS10 + d_pb + 0.35, 2)
H_D_POSTER = {t: arah(G9[t], POSTER) for t in ("dodi", "dodi2")}
nara10 = rangkai("nara", [
    dict(aksi="lihatAtas", dari=G9["nara"], t0=0, hadap=180, ekspresi="takut"),
    dict(aksi="jalan", dari=G9["nara"], ke=list(N_POS), t0=0.3, t1=2.5, ekspresi="curiga"),
    dict(aksi="diam", dari=N_POS, t0=2.5, hadap=arah(N_POS, POSTER), ekspresi="curiga",
         putarKe={"detik": 4.1, "hadap": arah(N_POS, R10)}, ganti={"detik": 4.1, "ekspresi": "takut"}, bicara=True)])
raka10 = rangkai("raka", [
    dict(aksi="lihatAtas", dari=G9["raka"], t0=0, hadap=180, ekspresi="takut"),
    dict(aksi="jalan", dari=G9["raka"], lewat=[-1.5, 1.9], ke=list(R10), t0=0.8, t1=2.9, ekspresi="curiga"),
    dict(aksi="diam", dari=R10, t0=2.9, hadap=arah(R10, POSTER), ekspresi="curiga",
         putarKe={"detik": 4.3, "hadap": arah(R10, N_POS)}, ganti={"detik": BALAS10, "ekspresi": "kaget"})])
d10 = [ak(t, G9[t], "diam", "datar", 180, putarKe={"detik": 2.7, "hadap": H_D_POSTER[t]}) for t in ("dodi", "dodi2")]
akt10 = nara10 + raka10 + d10 + [ak("mochi", G9["mochi"], "diam", "takut", 180, putarKe={"detik": 3.0, "hadap": arah(G9["mochi"], R10)}),
                                ak("kelabu", POS_K, "diam", "curiga", 180, y=2.8, putarKe={"detik": 2.6, "hadap": arah(POS_K, N_POS)})]
_n10 = ak("nara", N_POS, "diam", "takut", arah(N_POS, R10))
_r10 = ak("raka", R10, "diam", "kaget", arah(R10, N_POS))
_d10 = [ak(t, G9[t], "diam", "datar", H_D_POSTER[t]) for t in ("dodi", "dodi2")]
_m10 = ak("mochi", G9["mochi"], "diam", "takut", arah(G9["mochi"], R10))
_s10 = [_n10, _r10] + _d10 + [_m10]
POSTER10 = {"dari": [-4.3, 1.62, -1.55], "ke": [-4.3, 1.6, -1.75], "lihat": [-4.3, 1.55, -3.91]}
LEBAR10 = {"dari": [1.2, 3.6, 7.5], "ke": [1.0, 3.5, 6.9], "lihat": [-2.0, 2.0, -2.4]}
NARA10 = cari_wajah([_n10], _s10)
RAKA10 = cari_wajah([_r10], _s10)
DODI10 = cari_wajah(_d10, _s10)
adegan("poster", 8, LEBAR10, akt10, teks="Dua belas hari... *sebelum semua ini mulai.*", pembicara="NARA", suaraDetik=SD10, musik="misteri", ekor=0.5,
       balas=[{"tokoh": "raka", "pembicara": "RAKA", "sid": "poster-balas", "teks": "Nggak mungkin. *Minggu lalu dia masih masuk sekolah.*", "detik": BALAS10}],
       sfx=langkah(nara10 + raka10, 0.42) + [{"detik": 2.4, "jenis": "detak"}],
       shot=[{"detik": 2.3, "kamera": POSTER10}, {"detik": round(SD10 - 0.3, 2), "kamera": NARA10},
             {"detik": round(BALAS10 - 0.15, 2), "kamera": RAKA10}, {"detik": DODI10_T, "kamera": DODI10}], **RSL)
A[-1]["detik"] = max(A[-1]["detik"], round(DODI10_T + 2.2, 1))


# ================= ADEGAN 11 — KARTU IBU =================
NARASI.update({"kartu-ibu": "Ibu ada di sini. *Atau... pernah ada di sini.*"})
K_R = (1.6, -14.7)
TIBA = 4.6
JONGKOK = 4.85
PUNGUT = 5.55
BERDIRI = 5.85
SD11 = 6.6
d_ki = durasi_suara("kartu-ibu")
D_K = {"dodi": (-0.6, -11.0), "dodi2": (3.9, -11.2)}
N_K = (-1.0, -10.4)
M_K = (2.75, -13.9)
raka11 = rangkai("raka", [
    dict(aksi="diam", dari=R10, t0=0, hadap=arah(R10, N_POS), ekspresi="kaget"),
    dict(aksi="jalan", dari=R10, lewat=[0.9, -3.6], ke=list(K_R), t0=0.2, t1=TIBA, ekspresi="curiga"),
    dict(aksi="jongkok", dari=K_R, t0=JONGKOK, hadap=180, ekspresi="kaget"),
    dict(aksi="berdiri", dari=K_R, t0=BERDIRI, hadap=180, ekspresi="kaget", pegang="kartu"),
    dict(aksi="lihatTangan", dari=K_R, t0=6.3, hadap=180, ekspresi="sedih", pegang="kartu", bicara=True,
         ganti={"detik": round(SD11 + d_ki * 0.45, 2), "ekspresi": "sedih", "aksi": "diam"})])
raka11[2]["pegang"], raka11[2]["pegangDetik"] = "kartu", [PUNGUT, 99]
nara11 = rangkai("nara", [dict(aksi="diam", dari=N_POS, t0=0, hadap=arah(N_POS, R10), ekspresi="takut"),
                          dict(aksi="jalan", dari=N_POS, lewat=[0.2, -3.6], ke=list(N_K), t0=1.0, t1=5.4, ekspresi="takut"),
                          dict(aksi="diam", dari=N_K, t0=5.4, hadap=arah(N_K, K_R), ekspresi="takut")])
mochi11 = rangkai("mochi", [dict(aksi="diam", dari=G9["mochi"], t0=0, hadap=arah(G9["mochi"], R10), ekspresi="takut"),
                            dict(aksi="lari", dari=G9["mochi"], lewat=[1.1, -3.6], ke=list(M_K), t0=0.6, t1=4.4, ekspresi="takut"),
                            dict(aksi="diam", dari=M_K, t0=4.4, hadap=arah(M_K, K_R), ekspresi="takut")])
LEWAT_D = {"dodi": [0.9, -3.6], "dodi2": [1.5, -6.8]}
dodi11 = []
for t in ("dodi", "dodi2"):
    dodi11 += rangkai(t, [dict(aksi="diam", dari=G9[t], t0=0, hadap=H_D_POSTER[t], ekspresi="datar"),
                          dict(aksi="jalan", dari=G9[t], lewat=LEWAT_D[t], ke=list(D_K[t]), t0=1.4, t1=5.6, ekspresi="datar", fase0=0),
                          dict(aksi="diam", dari=D_K[t], t0=5.6, hadap=arah(D_K[t], K_R), ekspresi="datar")])
akt11 = raka11 + nara11 + mochi11 + dodi11 + [ak("kelabu", POS_K, "diam", "curiga", arah(POS_K, N_POS), y=2.8, putarKe={"detik": 1.0, "hadap": 175})]
_r11 = ak("raka", K_R, "diam", "sedih", 180)
_s11 = [_r11, ak("nara", N_K, "diam", "takut", arah(N_K, K_R)), ak("mochi", M_K, "diam", "takut", arah(M_K, K_R))] + \
       [ak(t, D_K[t], "diam", "datar", arah(D_K[t], K_R)) for t in D_K]
MASUK11 = {"dari": [1.1, 2.5, -19.8], "ke": [1.15, 2.5, -19.3], "lihat": [0.6, 2.1, -4.0]}
PUNGUT11 = cari_wajah([ak("raka", K_R, "jongkok", "kaget", 180)], _s11[1:], y_list=(2.4, 3.0), lihat_y=1.5)
RAKA11 = cari_wajah([_r11], _s11)
LOBI11 = {"dari": [1.6, 4.6, -7.6], "ke": [1.55, 4.5, -8.3], "lihat": [0.9, 2.6, -26.0]}   # dari belakang rombongan ke pintu lobi
adegan("kartu-ibu", 9, MASUK11, akt11, teks="Ini kartu Ibu... *Bu? Ibu di mana?*", pembicara="RAKA", suaraDetik=SD11, musik="misteri", kartuSampai=PUNGUT,
       sfx=langkah(akt11, 0.4) + [{"detik": round(TIBA - 0.05, 2), "jenis": "tick"}],
       shot=[{"detik": round(TIBA - 0.3, 2), "kamera": PUNGUT11}, {"detik": round(SD11 - 0.2, 2), "kamera": RAKA11}, {"detik": "n+0.1", "kamera": LOBI11}], **RSL)


# ================= ADEGAN 12 — CLIFFHANGER =================
# Papan lobi menyala & berkedip: "KAMAR 13 — 2 PASIEN". Kedua Dodi menoleh ke pintu bersamaan dan melangkah masuk.
NYALA = 0.6
TOLEH12 = 3.2
MAJU12 = (3.6, 7.6)
SD12 = 4.6
d_cf = durasi_suara("cliffhanger")
HITAM = round(SD12 + d_cf + 0.15, 2)
akt12 = [ak("raka", K_R, "diam", "sedih", 180, pegang="kartu", ganti={"detik": 0.7, "ekspresi": "kaget"},
            ganti2={"detik": round(SD12 - 0.2, 2), "ekspresi": "kaget", "aksi": "raih"}, bicara=True),
         ak("nara", N_K, "diam", "takut", arah(N_K, K_R), putarKe={"detik": 0.9, "hadap": 180}, ganti={"detik": 0.9, "ekspresi": "kaget"}),
         ak("mochi", M_K, "diam", "takut", arah(M_K, K_R), putarKe={"detik": 1.0, "hadap": 185}),
         ak("kelabu", POS_K, "diam", "curiga", 175, y=2.8)]
for t in ("dodi", "dodi2"):
    x, z = D_K[t]
    akt12 += rangkai(t, [dict(aksi="diam", dari=D_K[t], t0=0, hadap=arah(D_K[t], K_R), ekspresi="datar", putarKe={"detik": TOLEH12, "hadap": 180}),
                         dict(aksi="jalan", dari=D_K[t], ke=[x, -18.6], t0=MAJU12[0], t1=MAJU12[1], ekspresi="datar", fase0=0)])
PAPAN12 = {"dari": [0.0, 2.9, -22.3], "ke": [0.0, 2.9, -22.75], "lihat": [0.0, 2.9, -31.85]}
TOLEH12_CAM = cari_wajah([ak(t, D_K[t], "diam", "datar", 180) for t in D_K], [ak("raka", K_R, "diam", "kaget", 180), ak("nara", N_K, "diam", "kaget", 180),
                          ak("mochi", M_K, "diam", "takut", 185)], r_list=(9.0, 10.5, 12.0), y_list=(3.6, 4.2), lihat_y=2.6)
TERIAK12 = {"dari": [1.6, 3.3, -20.4], "ke": [1.6, 3.3, -20.9], "lihat": [1.6, 2.9, -14.7]}
adegan("cliffhanger", round(HITAM + 0.4, 1), LOBI11, akt12, teks="Dodi! Tunggu, *jangan masuk!*", pembicara="RAKA", suaraDetik=SD12,
       musik="tegang", papanNyala=NYALA, hitamDetik=HITAM, teksSampai=HITAM,
       sfx=[{"detik": NYALA, "jenis": "dengung"}, {"detik": 1.9, "jenis": "detak"}, {"detik": TOLEH12, "jenis": "detak"}, {"detik": HITAM, "jenis": "hit"}]
           + langkah(akt12, 0.42),
       shot=[{"detik": 1.9, "kamera": PAPAN12}, {"detik": TOLEH12 - 0.2, "kamera": TOLEH12_CAM}, {"detik": round(SD12 - 0.35, 2), "kamera": TERIAK12}], **RSL)


# ================= ADEGAN 13 — PENUTUP (CTA bersuara) =================
adegan("bersambung", 6.0, TERIAK12, akt12[:4], musik="tegang", akhir=True, transisi="potong", hitamDetik=0, suaraDetik=0.3,
       tanya="Dua Dodi. *Satu kamar.*\nSiapa yang keluar dari\n*kamar tiga belas?*\nTulis tebakanmu di *komentar!*",
       sfx=[{"detik": 1.2, "jenis": "ding"}], **RSL)

ep = {"judulSerial": "KOTA ZOMBIE", "part": 5, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "musikSilang": 0.8,
      "redamMusik": 0.6, "kuatMusik": 1.3, "adegan": A}
with open("src/serial/episode5.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
