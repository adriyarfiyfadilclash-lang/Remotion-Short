"""Buat banyak baris suara sekaligus dengan suara tiruan VoxCPM2 (model dimuat sekali).

Masukan: file JSON berisi daftar {"id", "suara", "teks"}; "suara" = nama di public/suara/referensi/
(walrman, rian, mila, yono, keling, virman, birly, rina).
Pemakaian:
  python scripts/suara-batch.py naskah/part2-baris.json --keluar public/suara/episode2 --model ./VoxCPM2 [--ulang]
Hasil: <keluar>/<id>.wav (44,1 kHz mono). File yang sudah ada dilewati kecuali --ulang.
"""
import argparse
import json
import os
import time

import numpy as np
import soundfile as sf

REF_DIR = "public/suara/referensi"


def ke_44k(w, sr):
    w = np.asarray(w, dtype=np.float64)
    n = int(len(w) * 44100 / sr)
    return np.interp(np.linspace(0, len(w) - 1, n), np.arange(len(w)), w)


def potong_hening(x, ambang=0.01):
    i = np.where(np.abs(x) > ambang)[0]
    return x[max(0, i[0] - 800): i[-1] + 3000] if len(i) else x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("baris")
    ap.add_argument("--keluar", required=True)
    ap.add_argument("--model", default="openbmb/VoxCPM2")
    ap.add_argument("--langkah", type=int, default=10)
    ap.add_argument("--ulang", action="store_true")
    args = ap.parse_args()

    import torch
    from voxcpm import VoxCPM

    torch.set_num_threads(os.cpu_count() or 4)
    os.makedirs(args.keluar, exist_ok=True)
    daftar = json.load(open(args.baris))
    model = VoxCPM.from_pretrained(args.model, load_denoiser=False)
    sr = model.tts_model.sample_rate
    for b in daftar:
        jalur = os.path.join(args.keluar, f"{b['id']}.wav")
        if os.path.exists(jalur) and not args.ulang:
            continue
        nama = b["suara"]
        kw = dict(reference_wav_path=f"{REF_DIR}/{nama}.wav", prompt_wav_path=f"{REF_DIR}/{nama}-prompt.wav",
                  prompt_text=open(f"{REF_DIR}/{nama}-prompt.txt").read().strip())
        t = time.time()
        torch.manual_seed(42)
        w = model.generate(text=b["teks"], cfg_value=2.0, inference_timesteps=args.langkah, **kw)
        x = potong_hening(ke_44k(w, sr))
        x = x / (np.max(np.abs(x)) or 1) * 0.9
        sf.write(jalur, x, 44100)
        print(f"{b['id']} [{nama}] {len(x) / 44100:.1f} dtk ({time.time() - t:.0f} dtk): {b['teks']}", flush=True)
    print("SELESAI")


if __name__ == "__main__":
    main()
