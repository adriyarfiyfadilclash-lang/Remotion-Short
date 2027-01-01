"""Simpan suara dan SFX jadi ke pustaka di repo PRIVAT VoiceByAdriy (jangan ke repo publik ini).
python scripts/simpan-pustaka-suara.py FOLDER_PUSTAKA CERITA [FOLDER_VERSI]
FOLDER_VERSI berisi id-n.wav; versi yang tidak dipakai disimpan sebagai cadangan. Ambil lagi: scripts/ambil-pustaka-suara.py."""
import filecmp
import json
import re
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
tuju, C = Path(sys.argv[1]), sys.argv[2]
versi = Path(sys.argv[3]) if len(sys.argv) > 3 else None
j = json.loads((AKAR / f"src/sinema/{C}Naskah.json").read_text("utf8"))
kata = json.loads((AKAR / f"src/sinema/{C}Kata.json").read_text("utf8"))
label = json.loads((AKAR / "src/sinema/labelSuara.json").read_text("utf8"))[C]
siput = lambda s: re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")
def flac(a, b):
    b.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(a), "-c:a", "flac", "-compression_level", "8", str(b)], check=True)
kat = tuju / "katalog.json"
katalog = json.loads(kat.read_text("utf8")) if kat.exists() else []
katalog = [k for k in katalog if k["cerita"] != C or k["jenis"] != "suara"]
for no, b in enumerate(j["baris"], 1):
    s, rasa = b["siapa"], label["rasa"].get(b["id"]) or b.get("rasa", "biasa")
    tokoh, pengisi = label["tokoh"][s], j["suara"].get("tokoh", j["suara"])[s]
    awal = f"{no:02d}_{rasa}_" + "-".join(siput(b["teks"]).split("-")[:6])
    pakai = AKAR / f"public/uji/{C}/{b['id']}.wav"
    daftar = [(pakai, "dipakai", "")]
    if versi:
        lain = [p for p in sorted(versi.glob(f"{b['id']}-*.wav")) if not filecmp.cmp(p, pakai, False)]
        daftar += [(p, "cadangan", f"_cadangan{i}") for i, p in enumerate(lain, 1)]
    for p, status, akhiran in daftar:
        rel = f"suara/{C}/{siput(tokoh)}/{awal}{akhiran}.flac"
        flac(p, tuju / rel)
        k = {"berkas": rel, "jenis": "suara", "cerita": C, "id": b["id"], "tokoh": tokoh, "ucapan": b["teks"], "rasa": rasa, "status": status,
             "mesin": label["mesin"] if pengisi else "VoxCPM2 (suara karangan)", "pengisi": pengisi[0] if isinstance(pengisi, list) else pengisi or "suara rancangan (bukan tiruan orang)"}
        if isinstance(pengisi, list):
            k["voice_id"] = pengisi[1]
        if status == "dipakai":
            k["detik"], k["kata"] = b["detik"], kata[b["id"]]
        katalog.append(k)
kat.write_text(json.dumps(katalog, ensure_ascii=False, indent=1) + "\n", "utf8")
print(C, len(j["baris"]), "kalimat")
