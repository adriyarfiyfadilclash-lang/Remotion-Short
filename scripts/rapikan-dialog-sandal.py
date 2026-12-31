"""Pilih calon ucapan (FOLDER id-benih.wav), catat panjang, bukaan mulut, dan waktu tiap kata.
python scripts/rapikan-dialog-sandal.py FOLDER d1=7 ...  (bawaan benih 42). Butuh faster-whisper."""
import difflib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

AKAR = Path(__file__).resolve().parent.parent
C = os.environ.get("CERITA", "sandal")
N = AKAR / f"src/sinema/{C}Naskah.json"
j = json.loads(N.read_text("utf8"))
pilih = dict(a.split("=") for a in sys.argv[2:])
keluar = AKAR / f"public/uji/{C}"
keluar.mkdir(parents=True, exist_ok=True)
w = WhisperModel("small", compute_type="int8", cpu_threads=4)
polos = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
mulut, kata = {}, {}
for b in j["baris"]:
    p = Path(sys.argv[1]) / f"{b['id']}-{pilih.get(b['id'], 42)}.wav"
    shutil.copy(p, keluar / f"{b['id']}.wav")
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ar", "16000", "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
    d = len(x) / 16000
    b["detik"] = round(d, 3)
    n = int(np.ceil(d * 30))
    e = np.array([np.sqrt((x[int(i * 16000 / 30): int((i + 1) * 16000 / 30)] ** 2).mean() + 1e-12) for i in range(n)])
    e = np.convolve(np.clip(e / np.percentile(e, 92), 0, 1), [.25, .5, .25], "same")
    mulut[b["id"]] = [round(float(v), 2) if v > .12 else 0 for v in e]
    seg, _ = w.transcribe(x, language="id", word_timestamps=True, initial_prompt=b["teks"])
    dengar = [(polos(q.word), q.start, q.end) for s in seg for q in s.words]
    # Kadang acuan teks membuat waktunya menumpuk di satu titik: ulangi tanpa acuan
    if len({round(q[1], 1) for q in dengar}) < .6 * len(dengar):
        dengar = [(polos(q.word), q.start, q.end) for s in w.transcribe(x, language="id", word_timestamps=True)[0] for q in s.words]
    # Masih menumpuk juga: pakai model yang lebih besar
    if len({round(q[1], 1) for q in dengar}) < .6 * len(dengar) or any(z[1] < y[1] for y, z in zip(dengar, dengar[1:])):
        dengar = [(polos(q.word), q.start, q.end) for s in WhisperModel("large-v3-turbo", compute_type="int8", cpu_threads=4).transcribe(x, language="id", word_timestamps=True)[0] for q in s.words]
    teks = b["teks"].split()
    t = [None] * len(teks)
    for m in difflib.SequenceMatcher(None, [polos(k) for k in teks], [q[0] for q in dengar]).get_matching_blocks():
        for i in range(m.size):
            t[m.a + i] = (dengar[m.b + i][1], dengar[m.b + i][2])
    # Kata yang tidak dikenali dibagi rata menurut panjang hurufnya di antara dua kata yang dikenali
    i = 0
    while i < len(t):
        if t[i]:
            i += 1
            continue
        k = i
        while k < len(t) and not t[k]:
            k += 1
        a, z = (t[i - 1][1] if i else 0.05), (t[k][0] if k < len(t) else d - .1)
        L = np.cumsum([0] + [len(q) + 1 for q in teks[i:k]])
        for q in range(i, k):
            t[q] = (a + (z - a) * L[q - i] / L[-1], a + (z - a) * L[q - i + 1] / L[-1])
        i = k
    # Waktu kata yang diukur dari jeda suaranya sendiri (bila pengenal ucapan keliru)
    if "waktuKata" in b:
        t = [(v, v) for v in b["waktuKata"]]
    kata[b["id"]] = [[q, round(float(a), 2)] for q, (a, _) in zip(teks, t)]
    print(b["id"], b["detik"], " ".join(f"{q}@{a}" for q, a in kata[b["id"]]), flush=True)
N.write_text(json.dumps(j, ensure_ascii=False, indent=2) + "\n", "utf8")
(AKAR / f"src/sinema/{C}Bicara.json").write_text(json.dumps(mulut) + "\n")
(AKAR / f"src/sinema/{C}Kata.json").write_text(json.dumps(kata, ensure_ascii=False) + "\n")
