"""Membuat satu berkas suara adegan (48 kHz stereo) dari jalur kejadian. Dipanggil oleh scripts/audio.mjs.
Semua bunyi disintesis di sini, bebas hak cipta. Pakai: python3 scripts/buat-audio.py jalur.json hasil.wav
"""
import json
import sys
import wave
import zlib
from pathlib import Path

import numpy as np

SR = 48000
F = SR // 30
db = lambda x: 10 ** (np.asarray(x) / 20)


def saring(x, bawah=0, atas=1e9):
    s = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / np.sqrt(1 + (f / atas) ** 4) * (1 / np.sqrt(1 + (bawah / np.maximum(f, 1e-3)) ** 4) if bawah else 1)
    return np.fft.irfft(s * (g if x.ndim == 1 else g[:, None]), len(x), axis=0)


# Bahan: daftar (frekuensi, lama getar dtk, kuat), lalu porsi derau kontak dan batas atasnya
BAHAN = {
    "kayu": ([(165, .09, 1), (310, .07, .8), (520, .05, .6), (890, .035, .4), (1500, .02, .2)], .5, 3500),
    "tembok": ([(62, .11, 1), (98, .09, .8), (150, .05, .4)], .6, 1400),
    "kaca": ([(2350, .16, .8), (3720, .13, 1), (5480, .09, .7), (7900, .05, .4)], .25, 12000),
    "keramik": ([(980, .03, .5), (1850, .025, .5), (3300, .015, .3)], .5, 7000),
    "besi": ([(540, .30, .5), (1430, .26, .8), (2690, .2, .8), (4310, .13, .5), (6100, .08, .3)], .3, 9000),
    "pelat": ([(92, .10, 1), (178, .085, .9), (265, .07, .6), (430, .05, .4), (760, .035, .2)], .45, 2600),
    "beton": ([(120, .03, .7), (260, .02, .4)], .9, 2600),
    "plastik": ([(620, .03, .8), (1180, .022, .6), (2300, .012, .3)], .5, 5000),
    "karet": ([(110, .05, 1), (190, .03, .4)], .3, 900),
    "tanah": ([(85, .035, .8)], .9, 700),
    "rumput": ([(80, .02, .2)], 1, 3000),
    "kain": ([(90, .02, .1)], 1, 1800),
    "pasir": ([(75, .03, .5)], 1, 1500),
    "kertas": ([(700, .008, .1)], 1, 6000),
    "air": ([(420, .05, .3), (760, .04, .2)], 1, 4500),
}
ALAS = {"sandal": "karet", "sepatu-olahraga": "karet", "boot": "karet", "sepatu-formal": "kayu", "hak-tinggi": "plastik", "telanjang": "kain"}
TERANG = {"ringan": .35, "lanjutan": .5, "sedang": .7, "berat": 1.15, "pecah": 1.3}


def benih(*a):
    return np.random.default_rng(zlib.crc32("|".join(map(str, a)).encode()))


def bentur(a, b, tingkat, r):
    """Benturan dua bahan. Makin kuat: nada tinggi lebih banyak, derau lebih panjang, ada dentum rendah."""
    kuat = TERANG[tingkat]
    n = int(SR * 1.0)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for nama, porsi in ((a, 1.0), (b, .75)):
        ragam, derau, atas = BAHAN[nama]
        for i, (f, lama, v) in enumerate(ragam):
            f *= r.uniform(.96, 1.04)
            x += porsi * v * kuat ** (i * .8) * np.sin(2 * np.pi * f * t + r.uniform(0, .5)) * np.exp(-t / (lama * r.uniform(.85, 1.2) * (.8 + .4 * kuat)))
        d = saring(r.standard_normal(n), 40, atas * (.5 + .5 * kuat))
        x += porsi * derau * 2 * d / (np.abs(d[:4800]).max()) * np.exp(-t / (.004 + .012 * kuat))
    if tingkat == "berat":
        d = saring(r.standard_normal(n), 250, 4200)  # tamparan daun pintu/benda besar
        x += 2.2 * d / np.abs(d[:4800]).max() * np.exp(-t / .022)
        x += 1.5 * np.sin(2 * np.pi * (48 * t + 1.1 * (1 - np.exp(-t * 28)))) * np.exp(-t / .13)
    x *= np.minimum(1, t / .0008)  # serangan < 1 ms: puncak awal tepat di frame kontak
    return x / np.abs(x).max()


def pecah(r):
    n = int(SR * 1.5)
    x = np.zeros(n)
    for i in range(70):
        mulai = 0 if i < 14 else int(SR * min(.5, r.exponential(.09)))
        f = r.uniform(1900, 9500)
        t = np.arange(n - mulai) / SR
        x[mulai:] += r.uniform(.2, 1) * (1 if i < 14 else .4) * np.sin(2 * np.pi * f * t) * np.exp(-t / r.uniform(.012, .11))
    t = np.arange(n) / SR
    d = saring(r.standard_normal(n), 1500, 14000)
    x += 9 * d * np.exp(-t / .03) + .3 * bentur("kaca", "keramik", "sedang", r)[0] * 0
    x[:SR] += 2.5 * bentur("kaca", "keramik", "berat", r)[:SR]
    return x / np.abs(x).max()


def sesaat(s):
    r = benih(s["aset"], s["variasi"])
    jenis, _, isi = s["aset"].partition(":")
    if jenis == "pecah":
        return pecah(r)
    if jenis == "mulut":
        # Suara manusia tidak disintesis di sini: rekaman berizin atau VoxCPM2 di suara/mulut (lihat SUMBER.md)
        with wave.open(str(Path(__file__).resolve().parent.parent / "suara/mulut" / f"{isi}.wav")) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float) / 32768
            x = np.interp(np.arange(0, len(x) - 1, w.getframerate() / SR), np.arange(len(x)), x)
        # Berhenti ketika tubuhnya berhenti, dengan ekor pendek
        x = x * np.interp(np.arange(len(x)) / F, [0, s["durasi"], s["durasi"] + 4], [1, 1, 0])
        return x / np.abs(x).max()
    if jenis == "bentur":
        a, b = isi.split("+")
        return bentur(a, b, s["tingkat"], r)
    if jenis == "langkah":
        alas, tanah = isi.split("+")
        x = bentur(ALAS[alas], tanah, s["tingkat"], r)
        g = int(SR * r.uniform(.045, .07))  # tumit lalu ujung kaki
        y = x.copy()
        y[g:] += .45 * bentur(ALAS[alas], tanah, "ringan", r)[:-g]
        return y / np.abs(y).max()
    if s["aset"] == "tumpah:air":
        n = SR
        t = np.arange(n) / SR
        x = saring(r.standard_normal(n), 500, 5000) * np.exp(-t / .1) * 3
        for _ in range(26):
            m = int(SR * r.uniform(0, .55)); tt = np.arange(n - m) / SR
            f0 = r.uniform(500, 1500)
            x[m:] += r.uniform(.05, .35) * np.sin(2 * np.pi * (f0 * tt + f0 * 6 * tt ** 2)) * np.exp(-tt / .018)
        x *= np.minimum(1, t / .001)
        return x / np.abs(x).max()
    if s["aset"] == "detik-jam":
        t = np.arange(int(SR * .06)) / SR
        f = 2700 if s["jenis"] == "tik" else 2150
        x = (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.83 * t) + .4 * r.standard_normal(len(t)) * np.exp(-t * 900)) * np.exp(-t / .006) * np.minimum(1, t / .0005)
        return x / np.abs(x).max()
    if s["aset"] == "peluit":
        # Peluit penjaga: dua tiupan, bijinya bergetar 34 kali per detik
        t = np.arange(int(SR * .95)) / SR
        kuat = np.interp(t, [0, .02, .2, .24, .32, .35, .85, .95], [0, 1, .9, 0, 0, 1, .85, 0])
        getar = np.sin(2 * np.pi * 34 * t)
        fase = 2 * np.pi * np.cumsum(2850 + 170 * getar + 60 * np.minimum(1, t / .05)) / SR
        x = (np.sin(fase) + .35 * np.sin(1.063 * fase) + .12 * np.sin(2 * fase)) * (.72 + .28 * getar) * kuat + .05 * saring(r.standard_normal(len(t)), 2000, 7000) * kuat
        return x / np.abs(x).max()
    if s["aset"] == "klakson":
        # Klakson dua nada, dua kali pendek
        t = np.arange(int(SR * .62)) / SR
        kuat = np.interp(t, [0, .015, .16, .19, .27, .285, .55, .6], [0, 1, .95, 0, 0, 1, .9, 0])
        x = sum(np.tanh(2.2 * np.sin(2 * np.pi * h * t)) for h in (392, 494)) * kuat
        x = saring(x, 250, 3800)
        return x / np.abs(x).max()
    if s["aset"] == "pletup":
        # Gelembung kecil: nada pendek yang naik, tinggi berbeda tiap kali
        t = np.arange(int(SR * .14)) / SR
        f0 = r.uniform(420, 760)
        x = np.sin(2 * np.pi * (f0 * t + f0 * 4.5 * t ** 2)) * np.exp(-t / .028) * np.minimum(1, t / .002)
        return x / np.abs(x).max()
    if s["aset"] == "plop":
        # Potongan daging berkuah jatuh ke kantong: tepukan basah tumpul
        t = np.arange(int(SR * .22)) / SR
        x = np.sin(2 * np.pi * np.cumsum(170 - 420 * np.minimum(.22, t)) / SR) * np.exp(-t / .03) + .7 * saring(r.standard_normal(len(t)), 200, 1800) * np.exp(-t / .022) * 3
        x *= np.minimum(1, t / .002)
        return x / np.abs(x).max()
    if s["aset"] == "desir":
        t = np.arange(int(SR * .7)) / SR
        x = sum(saring(r.standard_normal(len(t)), a, a * 2.4) * np.exp(-((t - m) / .11) ** 2) for a, m in ((320, .14), (700, .24), (1500, .34)))
        return x / np.abs(x).max()
    if s["aset"] == "sumbat:lepas":
        # Sampah tercabut (sedotan rendah naik nada), lalu air tertahan berhamburan
        n = int(SR * 2.2)
        t = np.arange(n) / SR
        x = 1.6 * np.sin(2 * np.pi * np.cumsum(70 + 260 * np.minimum(1, t / .16) ** 2) / SR) * np.exp(-((t - .09) / .06) ** 2)
        gebyur = saring(r.standard_normal(n), 180, 3200)
        x += gebyur / gebyur.std() * .42 * np.interp(t, [0, .1, .22, .7, 2.2], [0, .15, 1, .5, 0])
        for _ in range(70):
            m = int(SR * r.uniform(.12, 1.7)); tt = np.arange(n - m) / SR
            f0 = r.uniform(260, 1100)
            x[m:] += r.uniform(.05, .4) * np.exp(-m / SR) * np.sin(2 * np.pi * (f0 * tt + f0 * 5 * tt ** 2)) * np.exp(-tt / r.uniform(.015, .04))
        x *= np.minimum(1, t / .001)
        return x / np.abs(x).max()
    if s["aset"] == "sengat":
        # Percik listrik: letupan rapat tak teratur di atas dengung jala-jala
        t = np.arange(int(SR * .55)) / SR
        letup = (r.random(len(t)) < .012 * np.exp(-t / .16)) * r.normal(0, 1, len(t)) * 14
        x = saring(np.convolve(letup, np.exp(-np.arange(200) / 34), "same"), 700, 11000) + .8 * saring(r.standard_normal(len(t)), 1800, 9000) * (np.sin(2 * np.pi * 100 * t) > .2) * np.exp(-t / .14) + .35 * np.tanh(3 * np.sin(2 * np.pi * 100 * t)) * np.exp(-t / .2)
        x *= np.minimum(1, t / .001) * np.minimum(1, (t[-1] - t) / .03)
        return x / np.abs(x).max()
    if s["aset"] == "tiang:roboh":
        # Kayu retak beruntun, lalu tiang tersangkut dengan hentakan berat
        t = np.arange(int(SR * 1.5)) / SR
        x = np.zeros(len(t))
        for m, k in [(0, .5), (.09, .35), (.2, .6), (.27, .4), (.38, .5), (.46, .7)]:
            i = int(m * SR); tt = t[:len(t) - i]
            x[i:] += k * saring(r.standard_normal(len(tt)), 500, 5200) * np.exp(-tt / .018) * 5 + k * .5 * np.sin(2 * np.pi * r.uniform(280, 520) * tt) * np.exp(-tt / .03)
        i = int(.62 * SR); tt = t[:len(t) - i]
        x[i:] += 2.2 * np.sin(2 * np.pi * np.cumsum(82 - 40 * np.minimum(1, tt / .2)) / SR) * np.exp(-tt / .17) + 2 * saring(r.standard_normal(len(tt)), 60, 700) * np.exp(-tt / .12) * 3
        x *= np.minimum(1, t / .001) * np.minimum(1, (t[-1] - t) / .05)
        return x / np.abs(x).max()
    if s["aset"] == "meong":
        # Kucing: nada naik lalu turun, mulut membuka lalu menutup (dua rongga suara bergeser)
        L = r.uniform(.5, .72); t = np.arange(int(SR * L)) / SR; q = t / L
        f0 = r.uniform(560, 660) * (1 + .38 * np.sin(np.pi * np.minimum(1, q * 1.15)) - .2 * q) * (1 + .012 * np.sin(2 * np.pi * 7 * t))
        fase = 2 * np.pi * np.cumsum(f0) / SR; buka = np.sin(np.pi * np.clip(q * 1.05, 0, 1)) ** .7
        x = np.zeros(len(t))
        for h in range(1, 13):
            fh = h * f0
            x += np.sin(h * fase) * (np.exp(-((fh - (750 + 750 * buka)) / 420) ** 2) + .55 * np.exp(-((fh - (2300 + 500 * buka)) / 600) ** 2) + .12 / h)
        x = (x + .05 * saring(r.standard_normal(len(t)), 1500, 6000)) * np.interp(q, [0, .1, .6, 1], [0, 1, .85, 0])
        return x / np.abs(x).max()
    if s["aset"] == "lonceng":
        t = np.arange(int(SR * 1.8)) / SR
        x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / d) for f, a, d in ((880, 1, .6), (1762, .5, .4), (2430, .45, .25), (3710, .3, .14), (5120, .2, .08))) * np.minimum(1, t / .001)
        return x / np.abs(x).max()
    if s["aset"] == "bip":
        # Pemindai kasir: satu nada pendek bersih
        t = np.arange(int(SR * .13)) / SR
        x = (np.sin(2 * np.pi * 1960 * t) + .25 * np.sin(2 * np.pi * 3920 * t)) * np.interp(t, [0, .004, .085, .12], [0, 1, .9, 0])
        return x / np.abs(x).max()
    if s["aset"] == "notif":
        # Uang masuk di HP: dua nada naik
        t = np.arange(int(SR * .7)) / SR
        x = sum(np.where(t >= m, np.sin(2 * np.pi * f * (t - m)) + .3 * np.sin(2 * np.pi * 2.76 * f * (t - m)) * np.exp(-(t - m) * 22), 0) * np.exp(-np.maximum(0, t - m) / .13) for f, m in ((988, 0), (1319, .11))) * np.minimum(1, t / .002)
        return x / np.abs(x).max()
    if s["aset"] == "tolak":
        # Gagal: dua nada tumpul turun
        t = np.arange(int(SR * .42)) / SR
        x = sum(np.where((t >= m) & (t < m + .15), np.tanh(1.8 * np.sin(2 * np.pi * f * t)), 0) * np.interp(t - m, [0, .006, .12, .15], [0, 1, .8, 0]) for f, m in ((233, 0), (175, .19)))
        x = saring(x, 90, 2600)
        return x / np.abs(x).max()
    if s["aset"] == "koin":
        # Segenggam koin jatuh berurutan ke meja
        n = int(SR * .8); t = np.arange(n) / SR; x = np.zeros(n)
        for i in range(9):
            m = int(SR * (r.uniform(0, .03) + .055 * i * r.uniform(.8, 1.1))); tt = np.arange(n - m) / SR; f0 = r.uniform(2900, 5200)
            x[m:] += r.uniform(.4, 1) * sum(a * np.sin(2 * np.pi * f0 * k * tt) * np.exp(-tt / d) for k, a, d in ((1, 1, .05), (1.62, .6, .035), (2.41, .35, .02)))
        return x / np.abs(x).max()
    if s["aset"] == "sobek":
        # Perekat terkelupas: letupan kecil rapat yang makin tinggi
        n = int(SR * 1.3); t = np.arange(n) / SR
        letup = (r.random(n) < .02 + .03 * t) * r.normal(0, 1, n)
        x = saring(np.convolve(letup, np.exp(-np.arange(60) / 14), "same"), 900, 9000) + .25 * saring(r.standard_normal(n), 2500, 9000)
        x *= np.interp(t, [0, .05, 1.0, 1.25, 1.3], [0, .7, 1, 1, 0]) * (1 + .5 * np.sin(2 * np.pi * 11 * t))
        return x / np.abs(x).max()
    if s["aset"] == "kaleng:roboh":
        # Tumpukan kaleng ambruk: dentang tipis berlapis lalu beberapa kaleng menggelinding
        n = int(SR * 2.4); t = np.arange(n) / SR; x = np.zeros(n)
        for i in range(34):
            m = int(SR * min(1.9, .03 * i * r.uniform(.6, 1.3) + (i > 24) * r.uniform(.1, .7))); tt = np.arange(n - m) / SR; f0 = r.uniform(620, 1900)
            x[m:] += r.uniform(.3, 1) * (1 if i < 20 else .5) * (sum(a * np.sin(2 * np.pi * f0 * k * tt) * np.exp(-tt / d) for k, a, d in ((1, 1, .06), (1.83, .7, .04), (2.9, .5, .025))) + .8 * saring(r.standard_normal(len(tt)), 800, 6000) * np.exp(-tt / .012) * 2)
        x += .25 * saring(r.standard_normal(n), 300, 1600) * np.interp(t, [0, .8, 1.2, 2.4], [0, 0, 1, 0]) * (1 + .7 * np.sin(2 * np.pi * 9 * t))
        return x / np.abs(x).max()
    if s["aset"] == "sapu":
        # Sekali ayunan sapu ijuk di lantai
        t = np.arange(int(SR * .42)) / SR
        x = saring(r.standard_normal(len(t)), 1400, 7000) * np.minimum(t / .02, 1) * (.25 + .75 * np.sin(np.pi * np.clip(t / .4, 0, 1)) ** 1.4) * np.clip((.42 - t) / .06, 0, 1) * (1 + .4 * np.sin(2 * np.pi * 31 * t))
        return x / np.abs(x).max()
    raise SystemExit(f"GAGAL: belum ada bunyi untuk aset {s['aset']}")


def kontinu(nama, n):
    """Bahan bunyi terus-menerus sepanjang n sampel (tanpa sambungan loop, jadi tidak pernah terputus)."""
    r = benih(nama)
    t = np.arange(n) / SR
    d = r.standard_normal(n)
    pelan = lambda hz: np.interp(np.arange(n), np.arange(0, n + SR, SR / hz), r.standard_normal(len(np.arange(0, n + SR, SR / hz))))
    if nama == "angin":
        x = saring(d, 90, 520) + .25 * saring(r.standard_normal(n), 600, 1500) * np.clip(1 + .8 * pelan(1.5), 0, 3)
    elif nama == "kipas":
        bilah = .5 + .5 * np.sin(2 * np.pi * 10.35 * t)  # 5 bilah x 2,07 putaran/dtk
        a = saring(d, 120, 900)
        x = a / a.std() * (.45 + .55 * bilah ** 2) + .5 * np.sin(2 * np.pi * 100 * t) + .2 * np.sin(2 * np.pi * 200 * t + 1)
    elif nama == "dengung-listrik":
        x = np.sin(2 * np.pi * 100 * t) + .6 * np.sin(2 * np.pi * 200 * t) + .35 * np.sin(2 * np.pi * 300 * t) + .2 * np.sin(2 * np.pi * 500 * t)
    elif nama == "engsel":
        # Gesek-lepas: denyut tak teratur yang membunyikan rongga kayu
        laju = 95 * (1 + .25 * pelan(9))
        fase = np.cumsum(laju) / SR
        denyut = np.diff(np.floor(fase), prepend=0) * (1 + .4 * r.standard_normal(n))
        x = sum(v * saring(denyut, f * .93, f * 1.07) for f, v in ((620, 1), (1150, 1.2), (1890, .8), (2900, .4)))
    elif nama == "gulir-kaca":
        x = saring(d * np.clip(1 + pelan(24), 0, 3), 900, 3800) + .5 * saring(d, 150, 500)
    elif nama == "kertas":
        x = saring(d * np.clip(pelan(38), 0, 3) ** 2, 1500, 9000)
    elif nama == "ban-gulir":
        # Karet menggilas kerikil halus: gemuruh rendah + letupan kecil tak teratur
        x = saring(d, 60, 380) / .1 + 2.2 * saring(r.standard_normal(n) * (r.random(n) < .004) * 14, 500, 4200) / .25
        x *= np.clip(1 + .25 * pelan(7), .3, 2)
    elif nama == "derit-pegas":
        # Gesek-lepas karet dan pegas tua: denyut makin rapat, bergaung di rongga bodi
        laju = 46 * (1 + .3 * pelan(5))
        fase = np.cumsum(laju) / SR
        denyut = np.diff(np.floor(fase), prepend=0) * (1 + .5 * r.standard_normal(n))
        x = sum(v * saring(denyut, f * .94, f * 1.06) for f, v in ((340, 1), (710, 1.1), (1240, .9), (1980, .35)))
    elif nama == "getar-pelat":
        g = np.clip(pelan(17), 0, 3) ** 2
        x = saring(d * g, 160, 700) + .3 * saring(r.standard_normal(n) * (r.random(n) < .0009) * 30, 900, 3200)
    elif nama == "air-selokan":
        # Arus dangkal: desis berombak + gelembung kecil bernada naik yang tak pernah berulang
        x = saring(d, 250, 1500) * np.clip(1 + .35 * pelan(3), .3, 2)
        x = x / x.std() * .55 + .22 * saring(r.standard_normal(n), 1500, 5000) / .5 * np.clip(1 + .5 * pelan(8), 0, 2)
        for _ in range(int(n / SR * 22)):
            m = r.integers(0, max(1, n - SR // 8)); L = r.uniform(.03, .09); tt = np.arange(int(L * SR)) / SR
            f0 = r.uniform(330, 1300)
            c = np.sin(2 * np.pi * (f0 * tt + f0 * 4 * tt ** 2)) * np.sin(np.pi * tt / L) ** 2 * r.uniform(.2, 1.1)
            e = min(len(c), n - m); x[m:m + e] += c[:e]
    elif nama == "ombak":
        # Tiap 3,1 detik satu ombak pecah (sama dengan jarak ombak di gambar): gemuruh, pecah, lalu desis surut di pasir
        x = .22 * saring(d, 70, 700) / .16
        gemuruh, pecah_, desis = (saring(r.standard_normal(n), a, b) for a, b in ((60, 420), (300, 2600), (1800, 9000)))
        gemuruh, pecah_, desis = (v / v.std() for v in (gemuruh, pecah_, desis))
        m = -2.
        while m < n / SR:
            q, k = t - m, r.uniform(.55, 1.1)
            x += k * (.8 * np.exp(-((q - .7) / .55) ** 2) * gemuruh + .62 * np.where(q < .9, np.exp(-((q - .9) / .3) ** 2), np.exp(-(q - .9) / .75)) * pecah_ + .3 * np.where(q < 1.7, np.exp(-((q - 1.7) / .5) ** 2), np.exp(-(q - 1.7) / .8)) * desis)
            m += 3.125 * r.uniform(.85, 1.15)
    elif nama == "camar":
        x = np.zeros(n)
        m = 1.2
        while m < n / SR - 2:
            f0 = r.uniform(1050, 1350)
            for k in range(r.integers(2, 5)):
                L = r.uniform(.2, .34); tt = np.arange(int(L * SR)) / SR; i = int((m + k * .38) * SR)
                fs = np.cumsum(f0 * (1 + .55 * np.sin(np.pi * np.minimum(1, tt / L * 1.25)) - .25 * tt / L)) / SR
                c = sum(np.sin(2 * np.pi * h * fs) * a for h, a in ((1, .6), (2, 1), (3, .5), (4, .25))) * np.sin(np.pi * tt / L) ** .8 * (.8 + .2 * np.sin(2 * np.pi * 55 * tt))
                e = min(len(c), n - i); x[i:i + e] += c[:e] * r.uniform(.4, 1)
            m += r.uniform(4, 8)
        return x / (np.abs(x).max() or 1)
    elif nama == "desis-ban":
        x = saring(d, 2600, 11000) / .3 + .35 * saring(r.standard_normal(n), 900, 2600) / .2
        x *= np.clip(1 + .12 * pelan(26), .5, 1.6)
    elif nama == "mesin-diesel":
        # Empat silinder langsam: letupan rendah tak rata + getar rangka
        laju = 25 * (1 + .03 * pelan(3))
        fase = np.cumsum(laju) / SR
        letup = np.exp(-(fase % 1) * 7) * (1 + .22 * np.interp(fase, np.arange(int(fase[-1]) + 2), r.standard_normal(int(fase[-1]) + 2)))
        x = saring(letup * d, 60, 900) / .12 + 1.1 * np.sin(2 * np.pi * fase) + .7 * np.sin(4 * np.pi * fase + 1) + .4 * np.sin(6 * np.pi * fase)
        x = saring(x, 45, 2200)
    elif nama == "kereta":
        # Gemuruh roda + dua ketukan sambungan rel tiap gerbong
        x = saring(d, 45, 420) / .12
        ketuk = np.zeros(n)
        m = 0.
        while m < n / SR:
            for k in (0, .11):
                i = int((m + k) * SR); L = int(.16 * SR); tt = np.arange(L) / SR
                c = (np.sin(2 * np.pi * 96 * tt) + .5 * np.sin(2 * np.pi * 310 * tt)) * np.exp(-tt / .035) + .4 * r.standard_normal(L) * np.exp(-tt / .008)
                e = min(L, n - i)
                if e > 0: ketuk[i:i + e] += c[:e]
            m += .61
        x = x + 3.2 * ketuk
    elif nama == "api":
        # Api kecil: hembusan rendah + letikan kayu dan plastik
        x = saring(d, 90, 900) / .15 * np.clip(1 + .35 * pelan(6), .3, 2) + 2 * saring(np.convolve(r.standard_normal(n) * (r.random(n) < .0006) * 22, np.exp(-np.arange(300) / 40), "same"), 800, 7000) / .2
    elif nama == "gempa":
        # Bumi bergetar: gemuruh sangat rendah berdenyut + perabot berderak
        x = saring(d, 26, 130) / .08 * np.clip(1 + .4 * pelan(5), .3, 2) + .7 * saring(r.standard_normal(n), 130, 420) / .12 * np.clip(pelan(9), 0, 2) + 1.4 * saring(r.standard_normal(n) * (r.random(n) < .0014) * 24, 500, 3600) / .25
    elif nama == "gelombang":
        # Dinding air: gemuruh lebar yang tidak putus
        x = saring(d, 40, 500) / .14 + .8 * saring(r.standard_normal(n), 400, 2600) / .3 * np.clip(1 + .3 * pelan(4), .4, 2) + .35 * saring(r.standard_normal(n), 2500, 9000) / .4
    elif nama == "dengkur":
        # Dengkur kucing: getaran 26 kali per detik, tarik lalu hembus
        g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(26 * (1 + .06 * pelan(2))) / SR)) ** 3 * (.55 + .45 * np.sin(2 * np.pi * .42 * t))
        x = saring(d * g, 60, 620) / .1
    elif nama == "jangkrik":
        g = (np.sin(2 * np.pi * 27 * t) > .1) * np.clip(np.sin(2 * np.pi * .62 * t) * 4, 0, 1)
        g2 = (np.sin(2 * np.pi * 22 * t + 1) > .2) * np.clip(np.sin(2 * np.pi * .41 * t + 2) * 4, 0, 1)
        g, g2 = (np.convolve(v, np.ones(96) / 96, "same") for v in (g, g2))
        x = np.sin(2 * np.pi * 4350 * t) * g + .6 * np.sin(2 * np.pi * 3820 * t) * g2
        return x / (np.abs(x).max() or 1)
    elif nama == "didih":
        x = .3 * saring(d, 200, 1400) / .2
        for _ in range(int(n / SR * 26)):
            m = r.integers(0, max(1, n - SR // 8)); L = r.uniform(.03, .08); tt = np.arange(int(L * SR)) / SR
            f0 = r.uniform(170, 620)
            c = np.sin(2 * np.pi * (f0 * tt + f0 * 5 * tt ** 2)) * np.sin(np.pi * tt / L) ** 2 * r.uniform(.4, 1.6)
            e = min(len(c), n - m); x[m:m + e] += c[:e]
    elif nama == "gumam":
        # Riuh orang jauh tanpa kata: derau bernada bicara yang naik turun
        x = sum(saring(r.standard_normal(n), a, a * 1.5) / .1 * np.clip(pelan(4.5), 0, 3) ** 1.5 for a in (260, 420, 640, 980))
    elif nama == "kibar":
        g = np.maximum(0, np.sin(2 * np.pi * np.cumsum(5.2 * (1 + .25 * pelan(3))) / SR)) ** 6
        x = saring(d * g, 120, 900) / .1 + .5 * saring(r.standard_normal(n) * g, 900, 4500) / .3
    elif nama == "burung-sore":
        x = np.zeros(n)
        for _ in range(int(n / SR * 1.1)):
            m, f0 = r.uniform(0, n / SR - 1), r.uniform(2500, 3900)
            for k in range(r.integers(2, 6)):
                L = r.uniform(.06, .12); tt = np.arange(int(L * SR)) / SR
                i = int((m + k * .15) * SR)
                c = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .16 * np.sin(np.pi * tt / L * 1.7))) / SR) * np.sin(np.pi * tt / L) ** 2
                e = min(len(c), n - i); x[i:i + e] += c[:e] * r.uniform(.4, 1)
        return x / (np.abs(x).max() or 1)
    else:
        raise SystemExit(f"GAGAL: belum ada bunyi untuk aset {nama}")
    return x / (np.percentile(np.abs(x), 99.5) or 1)


RUANG = {"ruang-tamu": (.45, .16), "kamar-mandi": (.9, .34), "lorong": (1.5, .32), "ruang-kosong": (1.2, .3), "luar": (.25, .03)}  # lama gema, porsi


def pan2(p):
    s = (np.asarray(p) + 1) * np.pi / 4
    return np.stack([np.cos(s), np.sin(s)], -1)


def tutup(x, h, bebas=16000):
    """Halangan 0-1: makin tertutup makin pelan dan makin hilang nada tingginya."""
    teredam = saring(x, 0, 420) * .5
    return saring(x, 0, bebas) * (1 - h) + teredam * h


def buat(j):
    n = j["total"] * F
    ekor = SR * 2
    kering = np.zeros((n + ekor, 2))
    posisi = np.arange(n + ekor) / F
    fr = np.arange(j["total"] + 1)
    for k in j["kontinu"]:
        kurva = {a: np.interp(posisi, fr, k[a]) for a in ("kuat", "nada", "pan", "redamDb", "halangan")}
        kurva["kuat"][n:] *= np.linspace(1, 0, ekor) ** 4
        baca = np.cumsum(kurva["nada"]); baca -= baca[0]
        dasar = kontinu(k["aset"], int(baca[-1]) + SR)
        x = np.interp(baca, np.arange(len(dasar)), dasar)
        x = tutup(x, kurva["halangan"]) * kurva["kuat"] * db(k["volumeDb"] + kurva["redamDb"])
        kering += x[:, None] * pan2(kurva["pan"])
    mulai = {}
    for s in j["sesaat"]:
        x = sesaat(s)
        x = np.interp(np.arange(0, len(x) - 1, s["pitch"]), np.arange(len(x)), x)
        x = tutup(x, s["halangan"], 22000 / (1 + max(0, s["jarak"] - 4) * .12))
        # Buang hening di awal supaya puncak awal tepat di frame kontak
        awal = int(np.argmax(np.abs(x) > .1 * np.abs(x).max())); mulai[s["id"]] = awal / F
        i = s["f"] * F; e = min(len(x), len(kering) - i)
        kering[i:i + e] += x[:e, None] * db(s["volumeDb"]) * pan2(s["pan"])
    # Gema ruangan
    lama, porsi = RUANG[j["akustik"]]
    r = benih("gema", j["akustik"])
    m = int(SR * lama)
    ir = r.standard_normal((m, 2)) * np.exp(-6.9 * np.arange(m) / m)[:, None]
    ir[: int(.008 * SR)] = 0
    ir = saring(ir, 150, 5200); ir /= np.sqrt((ir ** 2).sum(0))
    L = 1 << int(np.ceil(np.log2(len(kering) + m)))
    basah = np.fft.irfft(np.fft.rfft(kering, L, axis=0) * np.fft.rfft(ir, L, axis=0), L, axis=0)[: len(kering)]
    x = (kering + basah * porsi) * db(j.get("penguatDb", 0))
    # Dialog: suara lain turun 8 dB secara halus
    ucap = np.zeros(len(x)); bicara = np.zeros((len(x), 1))
    for d in j["dialog"]:
        a, b = d["f"] * F, (d["f"] + d["durasi"]) * F
        ucap = np.maximum(ucap, np.interp(np.arange(len(x)), [a - .12 * SR, a, b, b + .35 * SR], [0, 1, 1, 0]))
        if d.get("berkas"):
            import subprocess
            v = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", d["berkas"], "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
            e = min(len(v), len(x) - a); bicara[a:a + e, 0] += v[:e]
    x = x * db(-8 * ucap)[:, None] + bicara * .71
    x = x[:n]; g = int(.03 * SR); x[-g:] *= np.linspace(1, 0, g)[:, None]
    # Pembatas puncak dengan pandangan ke depan 5 ms: tidak ada distorsi
    batas = db(-1.6); q = 48
    p = np.abs(x).max(1); p = np.pad(p, (0, -len(p) % q)).reshape(-1, q).max(1)
    turun = np.minimum(1, batas / np.maximum(p, 1e-9))
    lebar = np.stack([np.roll(np.pad(turun, 8, constant_values=1), k) for k in range(-6, 7)]).min(0)
    halus = np.convolve(np.pad(lebar, 6, mode="edge"), np.ones(11) / 11, "same")[6:-6][8:-8]
    x = x * np.interp(np.arange(n), np.arange(len(halus)) * q + q / 2, halus)[:, None]
    return x, mulai


if __name__ == "__main__":
    j = json.load(open(sys.argv[1]))
    x, mulai = buat(j)
    with wave.open(sys.argv[2], "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    telat = max(mulai.values(), default=0)
    mono = x.mean(1); rms = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)
    turun = rms(np.sqrt((x ** 2).mean(1))) - rms(mono)
    print(f"puncak {20*np.log10(np.abs(x).max()):.1f} dBFS, awal bunyi paling telat {telat:.3f} frame, di satu speaker turun {turun:.1f} dB")
    if telat > 1 or np.abs(x).max() >= db(-.9) or turun > 3:
        raise SystemExit("GAGAL: suara tidak lolos pemeriksaan sinkron, puncak, atau mono")
