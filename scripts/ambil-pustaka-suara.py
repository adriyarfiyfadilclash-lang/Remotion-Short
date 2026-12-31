"""Ambil lagi suara satu cerita dari pustaka privat ke public/uji/<cerita> supaya bisa dirender tanpa membuat ulang.
python scripts/ambil-pustaka-suara.py FOLDER_PUSTAKA CERITA"""
import json
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
dari, C = Path(sys.argv[1]), sys.argv[2]
n = 0
for k in json.loads((dari / "katalog.json").read_text("utf8")):
    if C not in (k["cerita"], *k.get("dipakai_di", [])) or k["status"] != "dipakai":
        continue
    o = AKAR / f"public/uji/{C}" / (f"{k['id']}.wav" if k["jenis"] == "suara" else f"sfx/{k['id']}.wav")
    o.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(dari / k["berkas"]), "-c:a", "pcm_s16le", str(o)], check=True)
    n += 1
print(C, n, "berkas diambil")
