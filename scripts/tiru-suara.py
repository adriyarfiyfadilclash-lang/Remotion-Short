"""Meniru suara berizin dengan VoxCPM2 mode penuh: contoh suara + naskahnya (bukan contoh suara saja), supaya gaya bicaranya ikut.
python scripts/tiru-suara.py tugas.json FOLDER   tugas: [{"id","suara","dari","sampai","ucapan","benih":[..]}]
Rekaman dan naskah kata ada di suara/pribadi/asli/<suara>.wav|.json (tidak ikut repo publik). Hasilnya juga jangan di-commit."""
import importlib
import json
import os
import sys
import time

import numpy as np
import soundfile as sf
import torch
from huggingface_hub import snapshot_download
from voxcpm import VoxCPM

sys.path.insert(0, os.path.dirname(__file__))
bn = importlib.import_module("buat-narasi")
from ujung_suara import pendekkan
ASLI = bn.SUARA_PRIBADI / "asli"
keras = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)


def halus(w, sr):
    """Rapikan tanpa memotong bunyi pelan: sisakan ruang, lalu lembutkan kedua ujung."""
    w = np.asarray(w, np.float32).squeeze()
    n = sr // 100
    r = np.array([keras(w[i:i + n]) for i in range(0, len(w) - n, n)])
    ada = np.flatnonzero(r > r.max() - 45)
    a, z = max(0, ada[0] - 8) * n, min(len(w), (ada[-1] + 20) * n)
    putus = bool(keras(w[-3 * n:]) > r.max() - 24)  # masih bersuara di ujung berkas = ucapan terpotong
    w = pendekkan(w[a:z].copy(), sr)[0]  # "siapaaa" -> "siapa"
    w[:n] *= np.linspace(0, 1, n)
    w[-4 * n:] *= np.linspace(1, 0, 4 * n) ** 2
    w = np.concatenate([w, np.zeros(sr // 8, np.float32)])
    return w * min(0.12 / np.sqrt((w[np.abs(w) > .01] ** 2).mean()), 0.92 / np.abs(w).max()), putus


if __name__ == "__main__":
    tugas, folder = json.load(open(sys.argv[1])), sys.argv[2]
    os.makedirs(folder, exist_ok=True)
    m = VoxCPM.from_pretrained(snapshot_download(bn.MODEL, revision=bn.REVISI), load_denoiser=False, optimize=False)
    sr = m.tts_model.sample_rate
    for t in tugas:
        x, s = sf.read(ASLI / f"{t['suara']}.wav", dtype="float32")
        kata = [k for k in json.load(open(ASLI / f"{t['suara']}.json"))["kata"] if t["dari"] <= k[1] and k[2] <= t["sampai"] + .05]
        c = x[max(0, int((kata[0][1] - .12) * s)):int((kata[-1][2] + .25) * s)]
        c = c * min(.1 / np.sqrt((c[np.abs(c) > .01] ** 2).mean()), .9 / np.abs(c).max())
        contoh, naskah = f"{folder}/contoh-{t['id']}.wav", " ".join(k[0] for k in kata)
        sf.write(contoh, c, s)
        for b in t["benih"]:
            a = time.time()
            torch.manual_seed(b)
            w, putus = halus(m.generate(text=t["ucapan"], prompt_wav_path=contoh, prompt_text=naskah, reference_wav_path=contoh, inference_timesteps=int(os.environ.get("LANGKAH", 16)), max_len=400), sr)
            sf.write(f"{folder}/{t['id']}-{b}.wav", w, sr)
            print(t["id"], b, round(len(w) / sr, 2), "dtk", "UJUNG PUTUS" if putus else "utuh", "buat", round(time.time() - a), flush=True)
