"""Seperti rapikan-dialog-sandal.py, tetapi waktu kata berasal dari ElevenLabs (FOLDER id-n.wav dan id-n.json).
CERITA=<c> python scripts/rapikan-elevenlabs.py FOLDER n2=2 ...  (bawaan pilihan 1). Butuh numpy dan ffmpeg."""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

AKAR = Path(__file__).resolve().parent.parent
C = os.environ["CERITA"]
N = AKAR / f"src/sinema/{C}Naskah.json"
subprocess.run(["node", str(AKAR / "scripts/gerbang.mjs"), "buka", C, "suara"], check=True)
j = json.loads(N.read_text("utf8"))
pilih = dict(a.split("=") for a in sys.argv[2:])
keluar = AKAR / f"public/uji/{C}"
keluar.mkdir(parents=True, exist_ok=True)
mulut, kata = {}, {}
for b in j["baris"]:
    p = Path(sys.argv[1]) / f"{b['id']}-{pilih.get(b['id'], 1)}.wav"
    shutil.copy(p, keluar / f"{b['id']}.wav")
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    b["detik"] = round(len(x) / 16000, 3)
    n = int(np.ceil(b["detik"] * 30))
    e = np.array([np.sqrt((x[int(i * 16000 / 30): int((i + 1) * 16000 / 30)] ** 2).mean() + 1e-12) if len(x[int(i * 16000 / 30):]) else 0 for i in range(n)])
    e = np.convolve(np.clip(e / np.percentile(e, 92), 0, 1), [.25, .5, .25], "same")
    mulut[b["id"]] = [round(float(v), 2) if v > .12 else 0 for v in e]
    t, w = b["teks"].split(), json.loads(p.with_suffix(".json").read_text("utf8"))
    if len(t) != len(w):
        sys.exit(f"{b['id']}: jumlah kata beda: {t} / {w}")
    kata[b["id"]] = [[q, round(a[1], 2)] for q, a in zip(t, w)]
N.write_text(json.dumps(j, ensure_ascii=False, indent=2) + "\n", "utf8")
(AKAR / f"src/sinema/{C}Bicara.json").write_text(json.dumps(mulut) + "\n")
(AKAR / f"src/sinema/{C}Kata.json").write_text(json.dumps(kata, ensure_ascii=False) + "\n")
print(C, "beres", sum(b["detik"] for b in j["baris"]))
