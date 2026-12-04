"""Kamera otomatis untuk serial blok: membingkai tokoh supaya terlihat utuh (kepala sampai kaki)."""
import math

import numpy as np

Y = 8
FOV = 50
ASPEK = 1080 / 1920

# Ukuran kasar tiap jenis tokoh: (setengah lebar, tinggi)
UKURAN = {"mochi": (0.6, 1.7), "kelabu": (0.7, 2.0)}
UKURAN_ORANG = (0.8, 4.1)


def _proyeksi(titik, cam, lihat):
    f = lihat - cam
    f = f / np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0])
    r = r / np.linalg.norm(r)
    u = np.cross(r, f)
    v = titik - cam
    zc = v @ f
    t = math.tan(math.radians(FOV / 2))
    return (v @ r) / zc / (t * ASPEK), (v @ u) / zc / t, zc


def bingkai(aktor_, sudut, miring=14, atas=0.6, bawah=-0.17, sisi=0.8, dorong=0.06, geser=0.0, tambah=(), badan=1.0):
    """Kamera yang memuat semua aktor (utuh) di area layar [bawah..atas] x [-sisi..sisi].

    sudut  : arah kamera dilihat dari tokoh (derajat, 0 = dari arah +z)
    miring : sudut kamera menunduk (derajat)
    dorong : kamera pelan mendekat sebesar bagian jarak ini
    geser  : kamera pelan bergeser menyamping (derajat) selama adegan
    tambah : titik tambahan (x, y, z) yang harus ikut terlihat
    badan  : bagian tubuh dari atas kepala yang dibingkai (1 = utuh/wide-medium, 0.5 = medium close-up, 0.3 = close-up)
    """
    titik = []
    for a in aktor_:
        lw, h = UKURAN.get(a["tokoh"], UKURAN_ORANG)
        ujung = a.get("ke", a["dari"])
        y0s = {a.get("y", Y), a.get("yKe", a.get("y", Y))}
        for px, pz in ((a["dari"][0], a["dari"][1]), (ujung[0], ujung[1])):
            for y0 in y0s:
                for dx in (-lw, lw):
                    for dz in (-lw, lw):
                        for yy in (y0 - 0.1 + h * (1 - badan), y0 + h + 0.15):
                            titik.append((px + dx, yy, pz + dz))
    titik += list(tambah)
    T = np.array(titik, dtype=float)
    pusat = (T.min(0) + T.max(0)) / 2
    s, m = math.radians(sudut), math.radians(miring)
    d = np.array([math.sin(s) * math.cos(m), math.sin(m), math.cos(s) * math.cos(m)])
    tinggi_target = (atas + bawah) / 2
    for jarak in np.arange(4, 90, 0.1):
        cam = pusat + d * jarak
        # Atur titik lihat vertikal supaya tokoh berada di tengah area [bawah..atas]
        oy, ok = 0.0, True
        for _ in range(10):
            lihat = pusat + np.array([0, oy, 0])
            xs, ys, zc = _proyeksi(T, cam, lihat)
            if (zc <= 0.5).any():
                ok = False
                break
            tengah = (ys.max() + ys.min()) / 2
            oy += (tengah - tinggi_target) * jarak * math.tan(math.radians(FOV / 2)) * 0.9
        if ok and ys.max() <= atas and ys.min() >= bawah and np.abs(xs).max() <= sisi:
            s2 = s + math.radians(geser)
            d2 = np.array([math.sin(s2) * math.cos(m), math.sin(m), math.cos(s2) * math.cos(m)])
            ke_cam = pusat + d2 * jarak * (1 - dorong)
            bulat = lambda v: [round(float(q), 2) for q in v]
            return {"dari": bulat(cam), "ke": bulat(ke_cam), "lihat": bulat(lihat)}
    raise ValueError("tidak bisa membingkai")
