"""Meniru suara orang dari rekaman dengan VoxCPM2 (Walrman, Rian, dst.).

Butuh di public/suara/referensi/: <nama>.wav (rekaman utuh), <nama>-prompt.wav (potongan awal),
<nama>-prompt.txt (teks persis potongan itu).

Pemakaian (butuh: pip install voxcpm soundfile; model openbmb/VoxCPM2):
  python scripts/suara-tiru.py --nama walrman --model ./VoxCPM2 \\
      "halo=Halo semuanya, selamat datang kembali!" "penutup=Sampai jumpa di part berikutnya!"
Tiap argumen berbentuk nama=teks dan menghasilkan <keluar>/<nama>.wav (44,1 kHz mono).
Gaya bisa ditambahkan di depan teks, contoh: "(excited, energetic)Halo semuanya!".
"""
import argparse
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
    ap.add_argument("baris", nargs="+", help="nama=teks")
    ap.add_argument("--model", default="openbmb/VoxCPM2")
    ap.add_argument("--nama", required=True, help="nama suara, contoh: walrman, rian")
    ap.add_argument("--keluar", help="folder hasil (bawaan public/suara/<nama>)")
    ap.add_argument("--langkah", type=int, default=10)
    ap.add_argument("--tanpa-prompt", action="store_true", help="hanya pakai referensi (lebih bebas gaya, kurang mirip)")
    args = ap.parse_args()

    import torch
    from voxcpm import VoxCPM

    torch.set_num_threads(os.cpu_count() or 4)
    nama = args.nama.lower()
    args.keluar = args.keluar or f"public/suara/{nama}"
    os.makedirs(args.keluar, exist_ok=True)
    ref, prompt = f"{REF_DIR}/{nama}.wav", f"{REF_DIR}/{nama}-prompt.wav"
    prompt_teks = open(f"{REF_DIR}/{nama}-prompt.txt").read().strip()
    model = VoxCPM.from_pretrained(args.model, load_denoiser=False)
    sr = model.tts_model.sample_rate
    kw = {"reference_wav_path": ref}
    if not args.tanpa_prompt:
        kw.update(prompt_wav_path=prompt, prompt_text=prompt_teks)
    for b in args.baris:
        id_baris, teks = b.split("=", 1)
        t = time.time()
        torch.manual_seed(42)
        w = model.generate(text=teks, cfg_value=2.0, inference_timesteps=args.langkah, **kw)
        x = potong_hening(ke_44k(w, sr))
        x = x / (np.max(np.abs(x)) or 1) * 0.9
        jalur = os.path.join(args.keluar, f"{id_baris}.wav")
        sf.write(jalur, x, 44100)
        print(f"{jalur}: {len(x) / 44100:.1f} detik (dibuat {time.time() - t:.0f} detik)", flush=True)


if __name__ == "__main__":
    main()
