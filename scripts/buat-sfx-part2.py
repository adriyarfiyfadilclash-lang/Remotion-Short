"""Efek suara tambahan Part 2 (dibuat sendiri, bebas hak cipta):
langkah / langkah2 (langkah kaki di atap beton), kepak (kepakan sayap), angin (suasana malam, bisa diulang mulus).
Jalankan: python3 scripts/buat-sfx-part2.py
"""
import os
import wave

import numpy as np

SR = 44100
AKAR = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")
rng = np.random.default_rng(11)


def simpan(nama, x, gain=0.9):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) or 1) * gain
    n = int(0.004 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    with wave.open(os.path.join(AKAR, nama), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def lp(x, a):
    """Lowpass satu kutub (a kecil = lebih redup)."""
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += a[i] * (v - acc) if np.ndim(a) else a * (v - acc)
        y[i] = acc
    return y


def t(d):
    return np.arange(int(d * SR)) / SR


def langkah(nada):
    tt = t(0.14)
    dug = np.sin(2 * np.pi * np.cumsum(nada * (1 + 0.8 * np.exp(-tt * 60))) / SR) * np.exp(-tt * 45)
    gesek = lp(rng.standard_normal(len(tt)), 0.25) * np.exp(-tt * 70)
    return dug + 0.55 * gesek


def kepak():
    tt = t(0.22)
    env = np.sin(np.pi * np.clip(tt / 0.22, 0, 1)) ** 1.5 * np.exp(-tt * 6)
    return lp(rng.standard_normal(len(tt)), 0.06 + 0.1 * env) * env


def angin(d=12.0):
    tt = t(d)
    dasar = lp(rng.standard_normal(len(tt)), 0.012)
    hembus = 0.6 + 0.4 * np.sin(2 * np.pi * tt / d * 3 + 1) * np.sin(2 * np.pi * tt / d * 2)
    x = dasar * hembus
    # Jangkrik samar di kejauhan
    for mulai in np.arange(0.4, d - 0.5, 1.7):
        mulai += rng.uniform(-0.3, 0.3)
        for k in range(3):
            s = int((mulai + k * 0.07) * SR)
            tc = t(0.045)
            x[s:s + len(tc)] += 0.05 * np.sin(2 * np.pi * 4300 * tc) * np.sin(np.pi * tc / 0.045) ** 2
    # Ujung disilangkan supaya bisa diulang tanpa sambungan terdengar
    n = int(1.0 * SR)
    x[:n] = x[:n] * np.linspace(0, 1, n) + x[-n:] * np.linspace(1, 0, n)
    return x[:-n]


if __name__ == "__main__":
    simpan("langkah.wav", langkah(95), 0.8)
    simpan("langkah2.wav", langkah(82), 0.8)
    simpan("kepak.wav", kepak(), 0.8)
    simpan("angin.wav", angin(), 0.7)
    print("ok")
