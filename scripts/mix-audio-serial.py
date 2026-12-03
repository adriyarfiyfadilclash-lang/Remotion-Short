"""Mix audio episode serial (musik per suasana + SFX) langsung dari episodeN.json, tanpa render frame.
Pemakaian: python3 scripts/mix-audio-serial.py src/serial/episode1.json out/audio.wav [--tanpa-musik]
Aturan volume & fade sama dengan src/serial/Serial.tsx.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
VOLUME = {"hit": 0.55, "whoosh": 0.35, "pop": 0.4, "ding": 0.4, "tick": 0.3, "riser": 0.4, "zap": 0.4,
          "gelembung": 0.35, "erang": 0.4, "erang2": 0.4, "erang3": 0.4, "gerombolan": 0.45,
          "meong": 0.45, "meong2": 0.45, "pecah": 0.6, "gedor": 0.6}
VOLUME_MUSIK = {"santai": 0.16, "misteri": 0.2, "tegang": 0.18, "kejar": 0.17}


def baca(jalur):
    with wave.open(jalur) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32767
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


def main():
    ep = json.load(open(sys.argv[1]))
    keluar = sys.argv[2]
    pakai_musik = "--tanpa-musik" not in sys.argv
    fps = ep["fps"]
    panjang = [round(a["detik"] * fps) for a in ep["adegan"]]
    awal = [sum(panjang[:i]) for i in range(len(panjang))]
    total = sum(panjang)
    buf = np.zeros(int(total / fps * SR) + SR)

    if pakai_musik:
        potong = []
        for i, a in enumerate(ep["adegan"]):
            j = a.get("musik", "tegang")
            if potong and potong[-1][0] == j:
                potong[-1][2] += panjang[i]
            else:
                potong.append([j, awal[i], panjang[i]])
        for jenis, dari, dur in potong:
            if jenis == "diam":
                continue
            lagu = baca(f"public/musik/serial-{jenis}.wav")
            n = int(dur / fps * SR)
            x = np.tile(lagu, n // len(lagu) + 1)[:n]
            fade = int(12 / fps * SR)
            env = np.ones(n)
            env[:fade] = np.linspace(0, 1, fade)
            env[-fade:] = np.linspace(1, 0, fade)
            s = int(dari / fps * SR)
            buf[s:s + n] += x * env * VOLUME_MUSIK.get(jenis, 0.15)

    for i, a in enumerate(ep["adegan"]):
        for e in a["sfx"]:
            x = baca(f"public/sfx/{e['jenis']}.wav")[: int(3.5 * SR)]
            s = int((awal[i] + round(e["detik"] * fps)) / fps * SR)
            buf[s:s + len(x)] += x[: len(buf) - s] * VOLUME.get(e["jenis"], 0.4)

    buf = buf[: int(total / fps * SR)]
    puncak = np.max(np.abs(buf))
    if puncak > 0:  # samakan puncak ke 0.95 supaya cukup keras di HP
        buf *= 0.95 / puncak
    with wave.open(keluar, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((buf * 32767).astype(np.int16).tobytes())
    print(f"{keluar}: {len(buf) / SR:.2f} detik, musik={'ya' if pakai_musik else 'tidak'}")


if __name__ == "__main__":
    main()
