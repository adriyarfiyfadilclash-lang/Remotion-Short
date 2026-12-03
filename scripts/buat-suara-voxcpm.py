"""Membuat suara (dubbing) tiap tokoh dengan VoxCPM2 (https://github.com/OpenBMB/VoxCPM, Apache-2.0).

Langkah:
1. Tiap tokoh dibuatkan satu suara referensi lewat "Voice Design" (deskripsi suara).
2. Semua dialog tokoh itu dibuat dengan meng-klon suara referensi tadi, jadi suaranya konsisten.
Hasil: public/suara/<episode>/<id-adegan>.wav (44,1 kHz mono) dan field "suara" di JSON episode.

Pemakaian (butuh: pip install voxcpm soundfile; model openbmb/VoxCPM2):
  python scripts/buat-suara-voxcpm.py src/serial/episode1.json --model ./VoxCPM2 [--ulang]
File yang sudah ada dilewati kecuali memakai --ulang.
"""
import argparse
import json
import os
import re
import time

import numpy as np
import soundfile as sf

# Deskripsi suara tiap tokoh (Voice Design). Kalimat contoh dipakai untuk membuat suara referensi.
PERAN = {
    "RAKA": ("A 14-year-old Indonesian boy, bright and energetic voice, expressive, natural Indonesian accent",
             "Namaku Raka. Aku tinggal di kota kecil bersama Ibu, Ayah, dan kucingku, Mochi."),
    "NARATOR": ("A 14-year-old Indonesian boy telling a scary story, calm, slightly low, suspenseful storytelling tone",
                "Waktu itu, aku belum tahu kalau hari ini akan mengubah semuanya."),
    "MOCHI": ("A mysterious magical creature, calm deep soft voice, slow and wise, slightly whispery",
              "Tenanglah. Aku sudah lama menjagamu dari kejauhan."),
    "PAK RT": ("An old man turned into a zombie, very hoarse raspy croaking voice, slow, creepy",
               "Raaa... kaaa... kemariii..."),
    "NARA": ("A 14-year-old Indonesian girl, loud bright voice, shouting from far away, excited",
             "Hei! Aku di sini! Kalian dengar aku?"),
}
# Gaya per baris (opsional) ditambahkan saat kloning, contoh: panik, berbisik
GAYA = {
    "hook": "shocked, fast",
    "pak-rt": "scared, trembling",
    "lari": "screaming, panicked, fast",
    "buntu": "panicked, shouting",
    "reaksi": "shocked, shouting",
    "sembunyi": "whispering, scared",
    "raka-jari": "whispering, shocked",
    "mochi-curiga": "whispering, serious",
    "kabur": "urgent, fast",
    "raka-senang": "relieved, happy",
}
LEWATI = re.compile(r"^(GRR|BRAK|PRANG)", re.I)  # bunyi yang sudah diwakili SFX


def bersihkan(teks):
    return teks.replace("*", "").replace("\n", " ").strip()


def ke_44k(wav, sr):
    """Ubah ke 44,1 kHz mono dengan interpolasi linear (cukup untuk suara)."""
    wav = np.asarray(wav, dtype=np.float64)
    n = int(len(wav) * 44100 / sr)
    return np.interp(np.linspace(0, len(wav) - 1, n), np.arange(len(wav)), wav)


def potong_hening(x, ambang=0.01):
    i = np.where(np.abs(x) > ambang)[0]
    return x[max(0, i[0] - 800): i[-1] + 3000] if len(i) else x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--model", default="openbmb/VoxCPM2")
    ap.add_argument("--ulang", action="store_true")
    ap.add_argument("--langkah", type=int, default=10, help="inference_timesteps (lebih kecil = lebih cepat)")
    args = ap.parse_args()

    import torch
    from voxcpm import VoxCPM

    torch.set_num_threads(os.cpu_count() or 4)
    ep = json.load(open(args.episode))
    nama_ep = os.path.splitext(os.path.basename(args.episode))[0]
    folder = os.path.join("public", "suara", nama_ep)
    os.makedirs(os.path.join(folder, "referensi"), exist_ok=True)

    model = VoxCPM.from_pretrained(args.model, load_denoiser=False)
    sr = model.tts_model.sample_rate

    def bikin(teks, **kw):
        t = time.time()
        torch.manual_seed(42)  # hasil bisa diulang (versi voxcpm ini tidak punya argumen seed)
        w = model.generate(text=teks, cfg_value=2.0, inference_timesteps=args.langkah, **kw)
        print(f"  {len(w) / sr:.1f} detik audio dalam {time.time() - t:.0f} detik", flush=True)
        x = potong_hening(ke_44k(w, sr))
        return x / (np.max(np.abs(x)) or 1) * 0.9  # samakan volume antar tokoh

    # Daftar baris dialog
    baris = []
    for a in ep["adegan"]:
        teks = a.get("teks")
        if not teks or LEWATI.match(teks):
            continue
        baris.append((a, a.get("pembicara") or "NARATOR", bersihkan(teks)))

    # 1) Suara referensi per tokoh
    referensi = {}
    for peran in sorted({p for _, p, _ in baris}):
        jalur = os.path.join(folder, "referensi", f"{peran.lower().replace(' ', '-')}.wav")
        if args.ulang or not os.path.exists(jalur):
            deskripsi, contoh = PERAN[peran]
            print(f"Referensi {peran}")
            sf.write(jalur, bikin(f"({deskripsi}){contoh}"), 44100)
        referensi[peran] = jalur

    # 2) Dialog per adegan, meng-klon suara referensi
    for a, peran, teks in baris:
        jalur = os.path.join(folder, f"{a['id']}.wav")
        if args.ulang or not os.path.exists(jalur):
            gaya = GAYA.get(a["id"])
            print(f"{a['id']} [{peran}] {teks}")
            sf.write(jalur, bikin(f"({gaya}){teks}" if gaya else teks, reference_wav_path=referensi[peran]), 44100)
        durasi = sf.info(jalur).duration
        a["suara"] = f"suara/{nama_ep}/{a['id']}.wav"
        if durasi > a["detik"] - 0.2:
            print(f"  PERINGATAN: suara {a['id']} {durasi:.1f} detik, adegan cuma {a['detik']} detik")

    with open(args.episode, "w") as f:
        f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
    print("Selesai. Field 'suara' ditulis ke", args.episode)


if __name__ == "__main__":
    main()
