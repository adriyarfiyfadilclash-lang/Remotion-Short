"""Mix audio episode serial (musik per suasana + SFX) langsung dari episodeN.json, tanpa render frame.
Pemakaian: python3 scripts/mix-audio-serial.py src/serial/episode1.json out/audio.wav [--tanpa-musik] [--tanpa-suara]
           [--musik-ganti lagu.wav [--loop-akhir 9.0] [--awal-detik 3] [--kuat-awal 1.4] [--kuat 0.74]]
Aturan volume & fade sama dengan src/serial/Serial.tsx.
"""
import json
import sys
import wave

import numpy as np

SR = 44100
VOLUME = {"hit": 0.55, "whoosh": 0.35, "pop": 0.4, "ding": 0.4, "tick": 0.3, "riser": 0.4, "zap": 0.4,
          "gelembung": 0.35, "erang": 0.4, "erang2": 0.4, "erang3": 0.4, "gerombolan": 0.45,
          "meong": 0.45, "meong2": 0.45, "pecah": 0.6, "gedor": 0.6,
          "langkah": 0.22, "langkah2": 0.22, "kepak": 0.3}
VOLUME_AMBIEN = 0.1
VOLUME_MUSIK = {"santai": 0.16, "misteri": 0.2, "tegang": 0.18, "kejar": 0.17}


def baca(jalur):
    with wave.open(jalur) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32767
        if w.getnchannels() == 2:
            x = x.reshape(-1, 2).mean(axis=1)
    return x


def opsi(nama):
    return sys.argv[sys.argv.index(nama) + 1] if nama in sys.argv else None


def main():
    ep = json.load(open(sys.argv[1]))
    keluar = sys.argv[2]
    pakai_musik = "--tanpa-musik" not in sys.argv
    fps = ep["fps"]
    panjang = [round(a["detik"] * fps) for a in ep["adegan"]]
    awal = [sum(panjang[:i]) for i in range(len(panjang))]
    total = sum(panjang)
    buf = np.zeros(int(total / fps * SR) + SR)

    # Suara dialog dimulai 0,1 detik setelah adegan mulai (atau sesuai "suaraDetik")
    suara = np.zeros_like(buf)
    for i, a in enumerate(ep["adegan"]):
        if a.get("suara") and "--tanpa-suara" not in sys.argv:
            x = baca(f"public/{a['suara']}")
            s = int((awal[i] / fps + a.get("suaraDetik", 0.1)) * SR)
            suara[s:s + len(x)] += x[: len(suara) - s]
        for bl in a.get("balas", []):  # balasan dialog tokoh lain dalam adegan yang sama
            if "--tanpa-suara" not in sys.argv:
                x = baca(f"public/{bl['suara']}")
                s = int((awal[i] / fps + bl["detik"]) * SR)
                suara[s:s + len(x)] += x[: len(suara) - s]
        n = a.get("narasi") or {}
        if n.get("suara") and "--tanpa-suara" not in sys.argv:
            x = baca(f"public/{n['suara']}")
            s = int((awal[i] / fps + n["detik"]) * SR)
            suara[s:s + len(x)] += x[: len(suara) - s]
    # Ducking: musik diturunkan saat ada dialog
    k = SR // 4  # rata-rata bergerak 0,25 detik (pakai cumsum supaya cepat)
    c = np.cumsum(np.concatenate([np.zeros(k), (np.abs(suara) > 0.01).astype(float), np.zeros(k)]))
    aktif = (c[2 * k:] - c[:-2 * k])[: len(suara)] / (2 * k)
    # "redamMusik" (opsional per episode): seberapa dalam musik diturunkan saat ada suara (bawaan 0,75)
    redam = 1 - ep.get("redamMusik", 0.75) * np.clip(aktif * 4, 0, 1)
    musik = np.zeros_like(buf)

    ganti = opsi("--musik-ganti")
    if pakai_musik and ganti:
        # Satu lagu (mis. musik pilihan pengguna) sepanjang episode menggantikan musik per suasana.
        # Diputar berulang (bagian 0..--loop-akhir detik) dengan crossfade antar-ulangan supaya sambungan halus.
        # Bagian awal (--awal-detik) lebih keras (--kuat-awal), lalu turun dalam 1 detik ke --kuat.
        # Adegan "diam" tetap hening (memudar 0,8 detik).
        lagu = baca(ganti)
        akhir = float(opsi("--loop-akhir") or len(lagu) / SR)
        lagu = lagu[: int(akhir * SR)]
        xf = int(0.4 * SR)
        n = int(total / fps * SR)
        trek = np.zeros(n + len(lagu))
        pos, ramp = 0, np.linspace(0, 1, xf)
        while pos < n:
            seg = lagu.copy()
            if pos > 0:
                seg[:xf] *= ramp
            seg[-xf:] *= ramp[::-1]
            trek[pos:pos + len(seg)] += seg
            pos += len(seg) - xf
        trek = trek[:n]
        awal_d, k_awal, k = float(opsi("--awal-detik") or 3), float(opsi("--kuat-awal") or 1.4), float(opsi("--kuat") or 0.74)
        t = np.arange(n) / SR
        gain = np.interp(t, [0, awal_d, awal_d + 1.0, t[-1] + 1], [k_awal, k_awal, k, k])
        hidup = np.ones(n)
        for i, a in enumerate(ep["adegan"]):
            if a.get("musik") == "diam":
                hidup[int(awal[i] / fps * SR): int((awal[i] + panjang[i]) / fps * SR)] = 0
        w = int(0.8 * SR)
        hidup = np.convolve(np.concatenate([np.full(w, hidup[0]), hidup, np.full(w, hidup[-1])]), np.ones(w) / w, "same")[w:-w]
        env = np.ones(n)
        env[: int(0.3 * SR)] = np.linspace(0, 1, int(0.3 * SR))
        env[-int(1.0 * SR):] = np.linspace(1, 0, int(1.0 * SR))
        # Selama bagian awal, peredaman saat ada suara lebih ringan (30%) supaya musik pembuka benar-benar terdengar
        dalam = np.interp(t, [0, awal_d, awal_d + 1.0, t[-1] + 1], [0.3, 0.3, ep.get("redamMusik", 0.75), ep.get("redamMusik", 0.75)])
        koreksi = (1 - dalam * np.clip(aktif[:n] * 4, 0, 1)) / redam[:n]
        musik[:n] += trek * gain * hidup * env * koreksi
    elif pakai_musik:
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
            # "musikSilang" (detik, opsional per episode): musik memudar pelan melewati batas adegan (ekor `silang`
            # detik masuk ke adegan berikutnya), fade-in juga lebih lembut. Tanpa itu: fade 12 frame (perilaku lama).
            silang = ep.get("musikSilang")
            if silang:
                ekor = int(silang * SR) if dari + dur < total else 0
                n = min(n + ekor, len(musik) - int(dari / fps * SR))
                x = np.tile(lagu, n // len(lagu) + 1)[:n]
                fade_in, fade = int(silang * 0.6 * SR), min(2 * int(silang * SR), n)
            else:
                fade_in = fade = int(12 / fps * SR)
            env = np.ones(n)
            env[:fade_in] = np.linspace(0, 1, fade_in)
            env[-fade:] = np.linspace(1, 0, fade)
            s = int(dari / fps * SR)
            # "kuatMusik" (opsional per episode): pengali volume musik (bawaan 1)
            musik[s:s + n] += x * env * VOLUME_MUSIK.get(jenis, 0.15) * ep.get("kuatMusik", 1.0)

    for i, a in enumerate(ep["adegan"]):
        for e in a["sfx"]:
            x = baca(f"public/sfx/{e['jenis']}.wav")[: int(3.5 * SR)]
            s = int((awal[i] + round(e["detik"] * fps)) / fps * SR)
            buf[s:s + len(x)] += x[: len(buf) - s] * VOLUME.get(e["jenis"], 0.4)

    # Suasana lingkungan (mis. angin malam) sepanjang episode, pelan di bawah semua suara
    if ep.get("ambien"):
        amb = baca(f"public/sfx/{ep['ambien']}.wav")
        n = int(total / fps * SR)
        buf[:n] += np.tile(amb, n // len(amb) + 1)[:n] * VOLUME_AMBIEN

    buf = buf * (1 - 0.4 * np.clip(aktif * 4, 0, 1))  # SFX juga sedikit diturunkan saat ada dialog
    buf += musik * redam + suara * 1.8
    buf = buf[: int(total / fps * SR)]
    puncak = np.max(np.abs(buf))
    if puncak > 0:  # samakan puncak ke 0.95, lalu limiter lembut supaya tetap keras tanpa pecah
        buf *= 1.3 / puncak
        buf = np.tanh(buf) * 0.95 / np.tanh(1.3)
    with wave.open(keluar, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((buf * 32767).astype(np.int16).tobytes())
    print(f"{keluar}: {len(buf) / SR:.2f} detik, musik={'ya' if pakai_musik else 'tidak'}")


if __name__ == "__main__":
    main()
