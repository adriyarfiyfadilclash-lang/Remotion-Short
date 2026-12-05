"""Buat suara tiap baris dengan VoxCPM2, lalu pilih hasil yang JELAS dan KONSISTEN.

Setiap baris dicoba dengan beberapa seed. Hasilnya dinilai otomatis:
- kejelasan: transkrip Whisper dibandingkan dengan teks naskah (0..1)
- kemiripan: kemiripan suara (Resemblyzer) dengan rekaman asli pemilik suara (0..1)
Baris lolos jika kejelasan >= --min-jelas dan kemiripan >= --min-mirip; kalau tidak ada yang lolos,
dipakai hasil dengan nilai gabungan tertinggi. Laporan ditulis ke <keluar>/laporan.json.

Pemakaian:
  python scripts/suara-pilih.py naskah/part2-baris.json --keluar public/suara/episode2 --model ./VoxCPM2 [--ulang]
"""
import argparse
import difflib
import json
import os
import re
import time

import numpy as np
import soundfile as sf

REF_DIR = "public/suara/referensi"
SEED = [42, 7, 123, 2024, 99, 314, 777, 1001, 55, 8888]  # dicoba berurutan sampai lolos


def ke_sr(w, sr, tujuan):
    w = np.asarray(w, dtype=np.float64)
    n = int(len(w) * tujuan / sr)
    return np.interp(np.linspace(0, len(w) - 1, n), np.arange(len(w)), w)


def potong_hening(x, ambang=0.01):
    i = np.where(np.abs(x) > ambang)[0]
    return x[max(0, i[0] - 800): i[-1] + 3000] if len(i) else x


def ujung_terpotong(x, sr=44100):
    """True bila suara berhenti mendadak (model TTS memotong suku kata terakhir): 20 ms terakhir masih keras."""
    n = int(0.02 * sr)
    return len(x) > n and np.sqrt(np.mean(x[-n:] ** 2)) > 0.02 * (np.max(np.abs(x)) or 1)


def norm(t):
    t = t.lower().replace("nggak", "gak").replace("enggak", "gak")
    t = re.sub(r"[^a-z0-9 ]", " ", t)
    return " ".join(t.split())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("baris")
    ap.add_argument("--keluar", required=True)
    ap.add_argument("--model", default="openbmb/VoxCPM2")
    ap.add_argument("--langkah", type=int, default=10)
    ap.add_argument("--min-jelas", type=float, default=0.88)
    ap.add_argument("--min-mirip", type=float, default=0.78)
    ap.add_argument("--ulang", action="store_true")
    ap.add_argument("--hanya", nargs="*", help="hanya id ini")
    ap.add_argument("--seed", nargs="*", type=int, help="daftar seed pengganti (mis. untuk mencoba ulang baris yang belum lolos)")
    args = ap.parse_args()

    import torch
    from faster_whisper import WhisperModel
    from resemblyzer import VoiceEncoder, preprocess_wav
    from voxcpm import VoxCPM

    torch.set_num_threads(os.cpu_count() or 4)
    os.makedirs(args.keluar, exist_ok=True)
    daftar = json.load(open(args.baris))
    if args.hanya:
        daftar = [b for b in daftar if b["id"] in args.hanya]
    jalur_lap = os.path.join(args.keluar, "laporan.json")
    laporan = json.load(open(jalur_lap)) if os.path.exists(jalur_lap) else {}

    asr = WhisperModel("small", device="cpu", compute_type="int8")
    enc = VoiceEncoder("cpu")
    model = VoxCPM.from_pretrained(args.model, load_denoiser=False)
    sr = model.tts_model.sample_rate
    emb_ref = {}

    for b in daftar:
        jalur = os.path.join(args.keluar, f"{b['id']}.wav")
        if os.path.exists(jalur) and not args.ulang:
            continue
        nama = b["suara"]
        if nama not in emb_ref:
            emb_ref[nama] = enc.embed_utterance(preprocess_wav(f"{REF_DIR}/{nama}.wav"))
        kw = dict(reference_wav_path=f"{REF_DIR}/{nama}.wav", prompt_wav_path=f"{REF_DIR}/{nama}-prompt.wav",
                  prompt_text=open(f"{REF_DIR}/{nama}-prompt.txt").read().strip())
        terbaik = None
        for seed in (args.seed or SEED):
            t0 = time.time()
            torch.manual_seed(seed)
            w = model.generate(text=b["teks"], cfg_value=2.0, inference_timesteps=args.langkah, **kw)
            x = potong_hening(ke_sr(w, sr, 44100))
            x = x / (np.max(np.abs(x)) or 1) * 0.9
            x16 = ke_sr(x, 44100, 16000).astype(np.float32)
            seg, _ = asr.transcribe(x16, language="id", beam_size=5)
            trans = " ".join(s.text for s in seg).strip()
            jelas = difflib.SequenceMatcher(None, norm(trans), norm(b["teks"])).ratio()
            mirip = float(np.dot(enc.embed_utterance(preprocess_wav(x16, source_sr=16000)), emb_ref[nama]))
            nilai = 0.6 * jelas + 0.4 * mirip
            # Kata terakhir harus utuh terdengar (model kadang memotong suku kata akhir, mis. "semuanya" -> "semua")
            akhir = norm(b["teks"]).split()[-1]
            potong = ujung_terpotong(x) or not norm(trans).replace(" ", "").endswith(akhir)
            lolos = jelas >= args.min_jelas and mirip >= args.min_mirip and not potong
            if potong:
                nilai -= 0.5  # akhir kalimat hilang: jangan dipilih kecuali tak ada pilihan lain
            print(f"{b['id']} [{nama}] seed {seed}: jelas {jelas:.2f} mirip {mirip:.2f}{' UJUNG-TERPOTONG' if potong else ''} ({time.time() - t0:.0f} dtk) | {trans}",
                  flush=True)
            if terbaik is None or nilai > terbaik["nilai"]:
                terbaik = dict(x=x, seed=seed, jelas=jelas, mirip=mirip, nilai=nilai, transkrip=trans, lolos=lolos)
            if lolos:
                break
        x = terbaik.pop("x")
        k = int(0.015 * 44100)
        x[-k:] *= np.linspace(1, 0, k)
        sf.write(jalur, x, 44100, subtype="PCM_16")
        laporan[b["id"]] = terbaik | {"suara": nama, "teks": b["teks"]}
        json.dump(laporan, open(jalur_lap, "w"), ensure_ascii=False, indent=1)
        print(f"=> {b['id']}: seed {terbaik['seed']} {'LOLOS' if terbaik['lolos'] else 'TERBAIK (belum lolos)'}", flush=True)
    print("SELESAI")


if __name__ == "__main__":
    main()
