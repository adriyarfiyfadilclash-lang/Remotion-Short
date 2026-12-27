"""Membuat calon ucapan video sandal dengan VoxCPM2: python scripts/buat-dialog-sandal.py FOLDER BENIH... (HANYA=d1,r2 untuk sebagian baris)
Hasilnya tidak boleh di-commit (repo publik; sebagian meniru suara orang yang berizin)."""
import importlib
import json
import os
import sys
import time

import soundfile as sf
import torch
from huggingface_hub import snapshot_download
from voxcpm import VoxCPM

sys.path.insert(0, os.path.dirname(__file__))
bn = importlib.import_module("buat-narasi")
ANAK = "(Suara anak laki-laki Indonesia umur sembilan tahun, polos, lantang, bersemangat)"
j = json.loads((bn.AKAR / "src/sinema/sandalNaskah.json").read_text("utf8"))
m = VoxCPM.from_pretrained(snapshot_download(bn.MODEL, revision=bn.REVISI), load_denoiser=False, optimize=False)
sr = m.tts_model.sample_rate
for benih in map(int, sys.argv[2:]):
    for b in j["baris"]:
        o = f"{sys.argv[1]}/{b['id']}-{benih}.wav"
        if os.path.exists(o) or (os.environ.get("HANYA") and b["id"] not in os.environ["HANYA"].split(",")):
            continue
        a, n = time.time(), j["suara"][b["siapa"]]
        torch.manual_seed(benih)
        opsi = dict(reference_wav_path=str(bn.SUARA_PRIBADI / f"{n}.wav")) if n else {}
        w = bn.rapikan(m.generate(text=("" if n else ANAK) + b["teks"], max_len=40 + 14 * len(b["teks"].split()), **opsi), sr)
        sf.write(o, w, sr)
        print(b["id"], benih, round(len(w) / sr, 2), "dtk, buat", round(time.time() - a), flush=True)
