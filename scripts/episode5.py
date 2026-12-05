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
D1_MAJU = (0.55, -38.3)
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
DODI1_CAM = cari_grid([_d1], _s1, [2.4, 2.8, 2.0, 3.2], [3.6, 3.9], [-41.0, -41.6, -40.4, -42.2], [[0.55, 3.1, -38.3]])
DODI2_CAM = cari_grid([_d2], _s1, [0.6, 0.2, 1.0, -0.2], [3.6, 3.9], [-40.6, -41.2, -40.0], [[2.2, 3.1, -46.2]])
TIGA1 = {"dari": [4.1, 5.6, -30.5], "ke": [3.9, 5.4, -31.2], "lihat": [1.3, 2.2, -43.0]}
adegan("saling-tuduh", 6, DODI1_CAM, akt1, teks="Raka... jangan dengerin dia. *Kamu kenal aku.*", pembicara="DODI", suaraDetik=SD1,
       musik="tegang", ekor=0.6,
       balas=[{"tokoh": "dodi2", "pembicara": "???", "sid": "saling-tuduh-balas",
               "teks": "Dia keluar dari *tandon,* kan? Aku nggak pernah masuk *tandon!*", "detik": BALAS1}],
       sfx=langkah(dodi1 + dodi2, 0.45),
       shot=[{"detik": round(BALAS1 - 0.15, 2), "kamera": DODI2_CAM}, {"detik": "n", "kamera": TIGA1}], **J)


ep = {"judulSerial": "KOTA ZOMBIE", "part": 5, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "musikSilang": 0.8,
      "redamMusik": 0.6, "kuatMusik": 1.3, "adegan": A}
with open("src/serial/episode5.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
