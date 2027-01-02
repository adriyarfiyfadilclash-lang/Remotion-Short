"""Suara mengikuti tempat (docs/ATURAN-VIDEO.md 26.11 nomor 5): gema ruangan, teredam, dan jarak. Dipakai campur-sandal.py; berbenih, hasilnya selalu sama.

Di `bunyi()` cerita:
  ruang: [[frame mulai, frame selesai, "lorong"]]          ucapan tokoh dan SFX bergema menurut ruangannya; narator tetap kering
  jarak: {"u3": 6, "u4": [[0, 2], [40, 9]]}                 jarak (meter) ucapan tokoh dari kamera; boleh berubah menurut frame ucapan
"""
import numpy as np

# lama gema (detik sampai -60 dB), jeda pantulan pertama (detik), kuat gema, batas nada tinggi gema (Hz), batas nada tinggi bunyi langsung (Hz atau None)
RUANG = {
    "luar": (.0, .0, .0, 8000, None), "kamar": (.35, .006, .16, 5200, None), "kamar mandi": (1.1, .005, .42, 7500, None), "lift": (.45, .003, .34, 3800, None),
    "lorong": (1.5, .018, .40, 4200, None), "aula": (2.3, .032, .36, 4600, None), "gua": (3.2, .045, .5, 3000, None),
    "mobil": (.12, .002, .14, 2600, 5200), "balik pintu": (.5, .01, .25, 900, 620), "bawah air": (.6, .01, .3, 500, 380),
}

REDUP = {"balik pintu": .5, "bawah air": .55, "mobil": .9}  # terhalang, jadi lebih pelan


def rendah(v, potong, sr):
    q = np.fft.rfft(v, axis=0)
    g = 1 / np.sqrt(1 + (np.fft.rfftfreq(len(v), 1 / sr) / potong) ** 4)
    return np.fft.irfft(q * (g[:, None] if v.ndim > 1 else g), len(v), axis=0)


def gema(v, jenis, sr):
    """v: (n, 2). Mengembalikan bunyi di ruangan itu, panjangnya tetap."""
    lama, jeda, kuat, tinggi, langsung = RUANG[jenis]
    kering = rendah(v, langsung, sr) if langsung else v
    if not lama:
        return kering
    L = int((lama + jeda) * sr)
    rng = np.random.default_rng(sum(map(ord, jenis)))
    t = np.arange(L) / sr
    ir = rng.normal(size=(L, 2)) * np.exp(-6.91 * np.maximum(0, t - jeda) / lama)[:, None] * (t >= jeda)[:, None]
    for k in range(5):  # pantulan awal dari dinding
        ir[int((jeda + .0065 * (k + 1) * (1 + .4 * k)) * sr) % L] += (9 - 1.5 * k) * np.array([1, .75] if k % 2 else [.75, 1])
    ir = rendah(ir, tinggi, sr)
    ir /= np.sqrt((ir ** 2).sum(0))
    m = 2 ** int(np.ceil(np.log2(len(v) + L)))
    basah = np.fft.irfft(np.fft.rfft(v, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)[:len(v)]
    basah *= np.sqrt((kering ** 2).mean() / max(1e-12, (basah ** 2).mean()))  # gema tidak boleh menambah keras
    return (kering * (1 - .35 * kuat) + basah * kuat) * REDUP.get(jenis, 1)


def jauhkan(v, meter, sr):
    """meter: angka atau larik sepanjang v. Makin jauh makin pelan dan makin kusam; 2 meter = apa adanya."""
    d = np.maximum(2, np.broadcast_to(np.asarray(meter, float), len(v)))
    kusam = np.clip((d - 2) / 14, 0, 1)[:, None]
    return (v * (1 - kusam) + rendah(v, 1300, sr) * kusam) * ((2 / d) ** .75)[:, None]


def menurut_ruang(v, daftar, sr, fps=30):
    """Terapkan tiap ruangan di rentang framenya, dengan peralihan 60 md; ekor gemanya dibiarkan habis."""
    x = np.arange(len(v)) / sr
    jadi, sisa = np.zeros_like(v), np.ones(len(v))
    for a, b, jenis in daftar:
        k = np.interp(x, [a / fps - .03, a / fps + .03, b / fps - .03, b / fps + .03], [0, 1, 1, 0])
        i, z = max(0, int((a / fps - .1) * sr)), min(len(v), int((b / fps + RUANG[jenis][0] + .2) * sr))
        jadi[i:z] += gema((v * k[:, None])[i:z], jenis, sr)
        sisa -= k
    return jadi + v * np.maximum(0, sisa)[:, None]
