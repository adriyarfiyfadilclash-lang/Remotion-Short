"""Membuat calon ucapan video sandal dengan VoxCPM2: python scripts/buat-dialog-sandal.py FOLDER BENIH... (HANYA=d1,r2 untuk sebagian baris; CERITA=pantai untuk naskah lain)
Hasilnya tidak boleh di-commit (repo publik; sebagian meniru suara orang yang berizin)."""
import importlib
import json
import os
import subprocess
import sys
import time

import soundfile as sf
import torch
from huggingface_hub import snapshot_download
from voxcpm import VoxCPM

sys.path.insert(0, os.path.dirname(__file__))
bn = importlib.import_module("buat-narasi")
CERITA = os.environ.get("CERITA", "sandal")
subprocess.run(["node", str(bn.AKAR / "scripts/gerbang.mjs"), "buka", CERITA, "suara"], check=True)
j = json.loads((bn.AKAR / f"src/sinema/{CERITA}Naskah.json").read_text("utf8"))
ANAK = j.get("anak", "(Suara anak laki-laki Indonesia umur sembilan tahun, polos, lantang, bersemangat)")
m = VoxCPM.from_pretrained(snapshot_download(bn.MODEL, revision=bn.REVISI), load_denoiser=False, optimize=False)
sr = m.tts_model.sample_rate
# Suara anak dirancang sekali dari teks, lalu dipakai sebagai acuan semua barisnya supaya tetap satu orang
acuan = f"{sys.argv[1]}/acuan-anak.wav"
if "anak" in j and not os.path.exists(acuan):
    torch.manual_seed(11)
    sf.write(acuan, bn.rapikan(m.generate(text=ANAK + "Ibu, lihat! Aku mau main di sana. Airnya bagus sekali, ya!", max_len=220), sr), sr)
# "rancang": {tokoh: keterangan} = suara lain yang juga dirancang dari teks (bukan tiruan orang), satu acuan per tokoh
for siapa, ket in j.get("rancang", {}).items():
    o = f"{sys.argv[1]}/acuan-{siapa}.wav"
    if not os.path.exists(o):
        torch.manual_seed(11)
        sf.write(o, bn.rapikan(m.generate(text=ket + "Kalau sudah sampai rumah, jangan lupa istirahat. Besok pagi kita bicara lagi, ya.", max_len=260), sr), sr)
for benih in map(int, sys.argv[2:]):
    for b in j["baris"]:
        o = f"{sys.argv[1]}/{b['id']}-{benih}.wav"
        if os.path.exists(o) or (os.environ.get("HANYA") and b["id"] not in os.environ["HANYA"].split(",")):
            continue
        a, n = time.time(), j["suara"][b["siapa"]]
        torch.manual_seed(benih)
        opsi = dict(reference_wav_path=str(bn.SUARA_PRIBADI / f"{n}.wav") if n else f"{sys.argv[1]}/acuan-{b['siapa']}.wav" if b["siapa"] in j.get("rancang", {}) else acuan) if n or b["siapa"] in j.get("rancang", {}) or "anak" in j else {}
        w = bn.rapikan(m.generate(text=("" if opsi else ANAK) + b.get("ucapan", b["teks"]), max_len=40 + 14 * len(b["teks"].split()), **opsi), sr)
        sf.write(o, w, sr)
        print(b["id"], benih, round(len(w) / sr, 2), "dtk, buat", round(time.time() - a), flush=True)
