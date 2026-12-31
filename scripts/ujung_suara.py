"""Memendekkan vokal yang ditahan berlebihan ("siapaaa" -> "siapa"), terutama tepat sebelum jeda dan di akhir kalimat.
Caranya membuang getaran suara (satu periode nada) satu per satu dengan sambungan halus, jadi nada dan warna suara tetap.
python scripts/ujung_suara.py MASUK.wav KELUAR.wav"""
import sys

import numpy as np

# (batas panjang dalam detik, bagian kelebihan yang dibuang); tengah kalimat lebih lunak supaya kata tidak kabur
UJUNG, TENGAH = (0.085, 0.9), (0.18, 0.3)


def tahan(x, sr):
    """Daftar (awal, akhir, di_ujung) dalam detik untuk tiap bunyi yang warnanya tidak berubah."""
    H, N = sr // 100, int(.032 * sr)
    n = (len(x) - N) // H
    if n < 12:
        return []
    F = np.stack([x[i * H:i * H + N] * np.hanning(N) for i in range(n)])
    e = 20 * np.log10(np.sqrt((F ** 2).mean(1)) + 1e-6)
    P = np.abs(np.fft.rfft(F, 2048))
    f = np.linspace(0, sr / 2, 1025)
    W = np.maximum(0, 1 - np.abs(2595 * np.log10(1 + f / 700)[None] - np.linspace(100, 2700, 26)[:, None]) / 104)
    M = np.log(P @ W.T + 1e-4)
    M -= M.mean(1, keepdims=True)
    M /= np.linalg.norm(M, axis=1, keepdims=True) + 1e-9
    ada = e > np.percentile(e, 95) - 30
    hasil, i = [], 0
    while i < n:
        if not ada[i]:
            i += 1
            continue
        j = i + 1
        while j < n and ada[j] and M[j] @ M[max(i, j - 6):j].mean(0) > .80 and M[j] @ M[i:j].mean(0) > .74:
            j += 1
        # ujung = ada jeda (60 md hening) yang mulai paling lama 0,18 detik sesudahnya
        ujung = any(not ada[q:q + 6].any() for q in range(j + 1, j + 19))
        hasil.append((i * H / sr, (j * H + N // 2) / sr, ujung))
        i = j
    return [h for h in hasil if h[1] - h[0] > .07]


def buang(x, sr, a, b, kurang):
    """Buang `kurang` sampel di antara a dan b, seperiode demi seperiode, tersebar merata."""
    sisa = kurang
    lompat = max(1, int(kurang / (sr / 200)))
    p, langkah = a, (b - a) / (lompat + 1)
    while sisa > sr / 420 and p < b:
        w = x[int(p):int(p) + int(.03 * sr)]
        if len(w) < int(.03 * sr):
            break
        lo, hi = sr // 450, sr // 75
        L = len(w) - hi
        r = np.array([(w[:L] * w[k:k + L]).sum() / (np.linalg.norm(w[:L]) * np.linalg.norm(w[k:k + L]) + 1e-9) for k in range(lo, hi)])
        if r.max() < .6:  # bukan bunyi bernada; jangan dipotong
            p += sr // 100
            continue
        k = lo + int(np.flatnonzero(r > r.max() - .05)[0])
        k = lo + int(np.argmax(np.where(np.abs(np.arange(lo, hi) - k) < k * .15, r, -1)))
        p = int(p)
        t = np.linspace(0, 1, k, dtype=np.float32)
        x = np.concatenate([x[:p], x[p:p + k] * (1 - t) + x[p + k:p + 2 * k] * t, x[p + 2 * k:]])
        sisa, b, p = sisa - k, b - k, p + max(k, langkah - k)
    return x, kurang - sisa


def pendekkan(x, sr):
    x = np.asarray(x, np.float32)
    laporan = []
    for a, b, ujung in reversed(tahan(x, sr)):
        batas, bagian = UJUNG if ujung else TENGAH
        lebih = (b - a) - batas
        if lebih > .02:
            x, d = buang(x, sr, int((a + .02) * sr), int((b - .015) * sr), int(lebih * bagian * sr))
            if d > 0:
                laporan.append((round(a, 2), round((b - a) * 1000), round((b - a - d / sr) * 1000), "ujung" if ujung else "tengah"))
    return x, laporan[::-1]


if __name__ == "__main__":
    import soundfile as sf
    w, s = sf.read(sys.argv[1], dtype="float32")
    y, lap = pendekkan(w, s)
    sf.write(sys.argv[2], y, s)
    print(sys.argv[1].split("/")[-1], round(len(w) / s, 2), "->", round(len(y) / s, 2), lap)
