"""Meniru suara berizin dengan VoxCPM2 mode penuh: contoh suara + naskahnya (bukan contoh suara saja), supaya gaya bicaranya ikut.
CERITA=angin python scripts/tiru-suara.py FOLDER BENIH...   membaca src/sinema/anginNaskah.json (HANYA=l1,r2 untuk sebagian baris)
python scripts/tiru-suara.py tugas.json FOLDER              tugas: [{"id","suara","dari","sampai","ucapan","benih":[..]}]
CEK=1 di depannya: hanya memeriksa tugas dan rekaman, tidak membuat suara.
Di naskah, "suara": {tokoh: nama} memilih orangnya (nama ada di src/sinema/suaraTokoh.json; tokoh yang tidak ditulis memakai "peran" di sana)
dan "rasa" pada satu baris memilih suasananya (bawaan: suasana pertama). Tokoh yang memakai "rancang"/"anak" tetap lewat buat-dialog-sandal.py.
Rekaman dan naskah kata ada di suara/pribadi/asli/<suara>.wav|.json (tidak ikut repo publik). Hasilnya juga jangan di-commit."""
import importlib
import json
import os
import subprocess
import sys
import time

import numpy as np
import soundfile as sf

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


def dari_naskah(cerita, benih):
    """Ubah naskah video menjadi daftar tugas."""
    j = json.loads((bn.AKAR / f"src/sinema/{cerita}Naskah.json").read_text("utf8"))
    daftar = json.loads((bn.AKAR / "src/sinema/suaraTokoh.json").read_text("utf8"))
    hanya, tugas = [h for h in os.environ.get("HANYA", "").split(",") if h], []
    for b in j["baris"]:
        if hanya and b["id"] not in hanya:
            continue
        nama = j.get("suara", {}).get(b["siapa"], daftar["peran"].get(b["siapa"]))
        if nama not in daftar["suara"]:
            raise SystemExit(f"GAGAL: baris {b['id']}: suara '{nama}' untuk tokoh '{b['siapa']}' tidak ada di suaraTokoh.json")
        acuan = daftar["suara"][nama]["acuan"]
        rasa = b.get("rasa", next(iter(acuan)))
        if rasa not in acuan:
            raise SystemExit(f"GAGAL: baris {b['id']}: {nama} tidak punya suasana '{rasa}' (yang ada: {', '.join(acuan)})")
        tugas.append(dict(id=b["id"], suara=nama, dari=acuan[rasa][0], sampai=acuan[rasa][1], ucapan=b.get("ucapan", b["teks"]), benih=benih))
    return tugas


def potong_acuan(t):
    """Potongan rekaman dan naskahnya untuk satu tugas."""
    if not (ASLI / f"{t['suara']}.wav").exists():
        raise SystemExit(f"GAGAL: rekaman {t['suara']} tidak ada di suara/pribadi/asli. Minta pemilik repo mengirim ulang.")
    x, s = sf.read(ASLI / f"{t['suara']}.wav", dtype="float32")
    kata = [k for k in json.load(open(ASLI / f"{t['suara']}.json"))["kata"] if t["dari"] <= k[1] and k[2] <= t["sampai"] + .05]
    c = x[max(0, int((kata[0][1] - .12) * s)):int((kata[-1][2] + .25) * s)]
    return c * min(.1 / np.sqrt((c[np.abs(c) > .01] ** 2).mean()), .9 / np.abs(c).max()), s, " ".join(k[0] for k in kata).replace(" -", "-")


if __name__ == "__main__":
    if sys.argv[1].endswith(".json"):
        tugas, folder = json.load(open(sys.argv[1])), sys.argv[2]
    else:
        folder = sys.argv[1]
        subprocess.run(["node", str(bn.AKAR / "scripts/gerbang.mjs"), "buka", os.environ["CERITA"], "suara"], check=True)
        tugas = dari_naskah(os.environ["CERITA"], [int(b) for b in sys.argv[2:]] or [1])
    if os.environ.get("CEK"):
        for t in tugas:
            c, s, naskah = potong_acuan(t)
            print(t["id"], t["suara"], round(len(c) / s, 1), "dtk |", naskah, "| ->", t["ucapan"])
        sys.exit()
    import torch
    from huggingface_hub import snapshot_download
    from voxcpm import VoxCPM

    os.makedirs(folder, exist_ok=True)
    m = VoxCPM.from_pretrained(snapshot_download(bn.MODEL, revision=bn.REVISI), load_denoiser=False, optimize=False)
    sr = m.tts_model.sample_rate
    for t in tugas:
        c, s, naskah = potong_acuan(t)
        contoh = f"{folder}/contoh-{t['id']}.wav"
        sf.write(contoh, c, s)
        for b in t["benih"]:
            keluar = f"{folder}/{t['id']}-{b}.wav"
            if os.path.exists(keluar):
                continue
            a = time.time()
            torch.manual_seed(b)
            w, putus = halus(m.generate(text=t["ucapan"], prompt_wav_path=contoh, prompt_text=naskah, reference_wav_path=contoh, inference_timesteps=int(os.environ.get("LANGKAH", 16)), max_len=400), sr)
            sf.write(keluar, w, sr)
            print(t["id"], b, round(len(w) / sr, 2), "dtk", "UJUNG PUTUS" if putus else "utuh", "buat", round(time.time() - a), flush=True)
