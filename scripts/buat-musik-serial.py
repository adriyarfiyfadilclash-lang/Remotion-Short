"""Musik latar & efek suara orisinal (bebas hak cipta) untuk serial KOTA ZOMBIE.
Jalankan: python3 scripts/buat-musik-serial.py
Hasil: public/musik/serial-*.wav dan public/sfx/{erang,meong,pecah,gedor}.wav
"""
import os
import wave

import numpy as np

SR = 44100
AKAR = os.path.join(os.path.dirname(__file__), "..", "public")
rng = np.random.default_rng(11)


def simpan(nama, x, gain=0.9):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) or 1.0) * gain
    n = int(0.004 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    jalur = os.path.join(AKAR, nama)
    os.makedirs(os.path.dirname(jalur), exist_ok=True)
    with wave.open(jalur, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t(d):
    return np.arange(int(d * SR)) / SR


def lp(x, n):
    """Lowpass sederhana: rata-rata bergerak n sampel."""
    if n <= 1:
        return x
    return np.convolve(x, np.ones(n) / n, mode="same")


def nada(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def taruh(buf, x, detik):
    i = int(detik * SR) % len(buf)
    ujung = min(len(buf), i + len(x))
    buf[i:ujung] += x[: ujung - i]
    sisa = len(x) - (ujung - i)
    if sisa > 0:  # lilit ke awal supaya loop mulus
        buf[:sisa] += x[ujung - i :]


# ---------- Instrumen ----------
def kick(d=0.35):
    tt = t(d)
    f = 50 + 110 * np.exp(-tt * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)


def snare(d=0.22):
    tt = t(d)
    return (0.7 * rng.standard_normal(len(tt)) + 0.4 * np.sin(2 * np.pi * 190 * tt)) * np.exp(-tt * 20)


def hat(d=0.06):
    tt = t(d)
    n = rng.standard_normal(len(tt))
    return (n - lp(n, 6)) * np.exp(-tt * 70)


def bass(m, d):
    tt = t(d)
    f = nada(m)
    x = np.sign(np.sin(2 * np.pi * f * tt)) * 0.6 + np.sin(2 * np.pi * f * tt)
    return lp(x, 18) * np.minimum(1, tt * 200) * np.exp(-tt * 3)


def pluk(m, d=0.5):
    tt = t(d)
    f = nada(m)
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt * 7)


def lonceng(m, d=2.5):
    tt = t(d)
    f = nada(m)
    return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 3)) * np.exp(-tt * 1.6)


def pad(ms, d):
    tt = t(d)
    x = sum(np.sin(2 * np.pi * nada(m) * tt + 0.3 * np.sin(2 * np.pi * 0.2 * tt)) for m in ms)
    x += 0.3 * sum(np.sin(2 * np.pi * nada(m) * 1.003 * tt) for m in ms)
    return x * np.minimum(1, np.minimum(tt / 1.5, (d - tt) / 1.5))


def stab(ms, d=0.25):
    tt = t(d)
    x = sum(np.sign(np.sin(2 * np.pi * nada(m) * tt)) for m in ms)
    return lp(x, 8) * np.exp(-tt * 10)


# ---------- Lagu (semua bisa diulang tanpa sambungan terdengar) ----------
def santai():
    bpm = 100
    b = 60 / bpm
    buf = np.zeros(int(16 * b * SR))
    melodi = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 83, 79, 76, 74]
    akor = [[60, 64, 67], [62, 65, 69], [60, 64, 67], [55, 59, 62]]
    for i, m in enumerate(melodi):
        taruh(buf, 0.35 * pluk(m), i * b)
        taruh(buf, 0.15 * pluk(m + 12, 0.25), i * b + b / 2)
    for i, a in enumerate(akor):
        taruh(buf, 0.18 * pad(a, 4 * b), i * 4 * b)
        taruh(buf, 0.35 * bass(a[0] - 24, b * 0.9), i * 4 * b)
        taruh(buf, 0.35 * bass(a[0] - 24, b * 0.9), i * 4 * b + 2 * b)
    return buf


def misteri():
    d = 16.0
    buf = np.zeros(int(d * SR))
    taruh(buf, 0.35 * pad([45, 52, 60], 8), 0)
    taruh(buf, 0.35 * pad([44, 51, 59], 8), 8)
    for i, m in enumerate([81, 84, 76, 83, 81, 77, 76, 72]):
        taruh(buf, 0.18 * lonceng(m), i * 2 + 0.5)
    dengung = np.sin(2 * np.pi * 55 * t(d)) * (0.5 + 0.5 * np.sin(2 * np.pi * t(d) / d))
    return buf + 0.12 * dengung


def tegang():
    bpm = 120
    b = 60 / bpm
    buf = np.zeros(int(16 * b * SR))
    pola = [45, 45, 45, 48, 45, 45, 44, 44] * 4
    for i, m in enumerate(pola):
        taruh(buf, 0.45 * bass(m - 12, b / 2 * 0.9), i * b / 2)
        taruh(buf, 0.12 * hat(), i * b / 2 + b / 4)
    for i in range(0, 16, 4):
        taruh(buf, 0.5 * kick(), i * b)
    taruh(buf, 0.2 * pad([57, 60, 64], 8 * b), 0)
    taruh(buf, 0.2 * pad([56, 60, 63], 8 * b), 8 * b)
    for i in range(16):
        taruh(buf, 0.08 * lonceng(93, 0.3), i * b)
    return buf


def kejar():
    bpm = 150
    b = 60 / bpm
    buf = np.zeros(int(16 * b * SR))
    for i in range(16):
        taruh(buf, 0.6 * kick(), i * b)
        if i % 2 == 1:
            taruh(buf, 0.4 * snare(), i * b)
        taruh(buf, 0.12 * hat(), i * b + b / 2)
    nada_bass = [45, 45, 57, 45, 48, 45, 55, 47] * 4
    for i, m in enumerate(nada_bass):
        taruh(buf, 0.4 * bass(m - 12, b / 2 * 0.85), i * b / 2)
    for i, a in enumerate([[69, 72, 76], [67, 71, 74], [65, 69, 72], [64, 68, 71]]):
        taruh(buf, 0.22 * stab(a), i * 4 * b)
        taruh(buf, 0.22 * stab(a), i * 4 * b + 1.5 * b)
    return buf


# ---------- Efek suara ----------
def erang():
    tt = t(1.6)
    f0 = 80 + 25 * np.sin(2 * np.pi * 1.3 * tt) - 20 * tt
    sumber = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) + 0.4 * rng.standard_normal(len(tt))
    x = lp(sumber, 30) + 0.4 * lp(sumber, 12)
    return x * np.minimum(1, tt * 6) * np.minimum(1, (1.6 - tt) * 3)


def meong():
    tt = t(0.7)
    f = 620 + 380 * np.sin(np.pi * np.clip(tt / 0.6, 0, 1)) - 200 * tt
    fase = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.25 * np.sin(3 * fase)
    return x * np.sin(np.pi * np.clip(tt / 0.7, 0, 1)) ** 0.7


def pecah():
    x = np.zeros(int(1.2 * SR))
    tt = t(0.12)
    taruh(x, 1.0 * rng.standard_normal(len(tt)) * np.exp(-tt * 30), 0)
    for _ in range(26):
        f = rng.uniform(2500, 7000)
        d = rng.uniform(0.05, 0.25)
        tk = t(d)
        taruh(x, rng.uniform(0.15, 0.4) * np.sin(2 * np.pi * f * tk) * np.exp(-tk * 25), rng.uniform(0.02, 0.8))
    return x + 0.6 * np.concatenate([kick(0.4), np.zeros(len(x) - len(kick(0.4)))])


def gedor():
    x = np.zeros(int(0.9 * SR))
    for s in [0, 0.32]:
        tt = t(0.3)
        ketuk = (np.sin(2 * np.pi * 95 * tt) + 0.5 * lp(rng.standard_normal(len(tt)), 6)) * np.exp(-tt * 18)
        taruh(x, ketuk, s)
    return x


if __name__ == "__main__":
    for nama, f in [("santai", santai), ("misteri", misteri), ("tegang", tegang), ("kejar", kejar)]:
        simpan(f"musik/serial-{nama}.wav", f(), 0.8)
    # Versi sintetis (cadangan). SFX utama erang/meong/pecah/gedor memakai rekaman CC0, lihat public/sfx/SUMBER-CC0.md
    simpan("sfx/sintetis/erang.wav", erang())
    simpan("sfx/sintetis/meong.wav", meong())
    simpan("sfx/sintetis/pecah.wav", pecah())
    simpan("sfx/sintetis/gedor.wav", gedor())
    print("Selesai: musik & SFX serial dibuat di public/")
