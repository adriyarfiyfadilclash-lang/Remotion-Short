"""Membuat narasi suara dengan VoxCPM2 dari kolom "narasi" di src/data.json.

Hasil: public/narasi/<id>.mp3 dan src/narasi.json (panjang tiap suara, dipakai Remotion).
Hanya adegan yang teksnya berubah yang dibuat ulang.

  python scripts/buat-narasi.py         buat narasi yang belum ada / berubah
  python scripts/buat-narasi.py --cek   hanya cek, tanpa memuat model
"""
import hashlib
import json
import os
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parent.parent
FOLDER = AKAR / "public" / "narasi"
INDEKS = AKAR / "src" / "narasi.json"
CONTOH_SUARA = AKAR / "suara" / "narator.wav"
# Rekaman orang asli: tidak ikut di-commit karena repo ini publik
SUARA_PRIBADI = AKAR / "suara" / "pribadi"

MODEL = "openbmb/VoxCPM2"
# Versi model dikunci supaya suara tidak berubah sendiri
REVISI = "7936080b41163874f38610f46f438e2c0757f9fd"
KALIMAT_CONTOH = "Halo, selamat datang! Hari ini kita akan belajar hal baru yang seru tentang tubuh manusia."
PERCOBAAN = 3


def kunci(*bagian):
    # Harus sama dengan fungsi kunci di scripts/cek-durasi.mjs
    return hashlib.sha256("|".join(bagian).encode("utf8")).hexdigest()[:16]


def rapikan(wav, sr):
    """Buang hening di awal/akhir dan samakan kerasnya suara."""
    import numpy as np

    wav = np.asarray(wav, dtype=np.float32).squeeze()
    keras = np.flatnonzero(np.abs(wav) > 0.01)
    if len(keras) == 0:
        raise ValueError("suara kosong")
    wav = wav[max(0, keras[0] - int(0.05 * sr)) : keras[-1] + int(0.15 * sr)]
    rms = float(np.sqrt(np.mean(wav**2)))
    penguat = min(0.12 / rms, 0.9 / float(np.abs(wav).max()))
    return wav * penguat


def main():
    data = json.loads((AKAR / "src" / "data.json").read_text("utf8"))
    lama = json.loads(INDEKS.read_text("utf8")) if INDEKS.exists() else {}
    narator = data["narator"]
    seed = int(narator["seed"])
    profil = narator.get("profil", "")
    contoh = SUARA_PRIBADI / f"{profil}.wav" if profil else CONTOH_SUARA
    kunci_suara = kunci(profil or narator["suara"], str(seed))
    teks = {a["id"]: a["narasi"].strip() for a in data["adegan"] if a.get("narasi", "").strip()}

    suara_baru = lama.get("suara") != kunci_suara or not (profil or contoh.exists())
    adegan_lama = lama.get("adegan", {})
    perlu = [
        i
        for i, t in teks.items()
        if suara_baru
        or adegan_lama.get(i, {}).get("kunci") != kunci(kunci_suara, t)
        or not (FOLDER / f"{i}.mp3").exists()
    ]
    print(f"Narasi: {len(teks)} adegan, perlu dibuat: {', '.join(perlu) or 'tidak ada'}")

    if "--cek" in sys.argv:
        if os.environ.get("GITHUB_OUTPUT"):
            with open(os.environ["GITHUB_OUTPUT"], "a") as f:
                f.write(f"perlu={'true' if perlu else 'false'}\n")
        return

    hasil = {i: v for i, v in adegan_lama.items() if i in teks and i not in perlu}

    def simpan():
        urut = {i: hasil[i] for i in teks if i in hasil}
        INDEKS.write_text(json.dumps({"suara": kunci_suara, "adegan": urut}, indent=2) + "\n", "utf8")

    if perlu and profil and not contoh.exists():
        raise SystemExit(f"GAGAL: rekaman suara {profil} tidak ada di suara/pribadi/. Minta Claude membuat ulang narasinya.")

    if perlu:
        import soundfile as sf
        import torch
        from huggingface_hub import snapshot_download
        from voxcpm import VoxCPM

        model = VoxCPM.from_pretrained(
            snapshot_download(MODEL, revision=REVISI), load_denoiser=False, optimize=False
        )
        sr = model.tts_model.sample_rate

        def ucapkan(kalimat, awalan="", **opsi):
            jumlah_kata = len(kalimat.split())
            for coba in range(PERCOBAAN):
                torch.manual_seed(seed + coba)
                wav = rapikan(model.generate(text=awalan + kalimat, **opsi), sr)
                per_kata = len(wav) / sr / jumlah_kata
                # Di luar batas ini biasanya ada kata yang hilang atau suara yang melantur
                if 0.2 <= per_kata <= 0.95:
                    return wav
                print(f"  ulang: {per_kata:.2f} detik per kata tidak wajar", flush=True)
            raise SystemExit(f"GAGAL: narasi tidak wajar setelah {PERCOBAAN} kali: {kalimat}")

        # Satu contoh suara dipakai untuk semua adegan supaya naratornya selalu sama
        if suara_baru and not profil:
            CONTOH_SUARA.parent.mkdir(exist_ok=True)
            sf.write(CONTOH_SUARA, ucapkan(KALIMAT_CONTOH, f"({narator['suara']})"), sr)

        FOLDER.mkdir(parents=True, exist_ok=True)
        for i in perlu:
            wav = ucapkan(teks[i], reference_wav_path=str(contoh))
            sf.write(FOLDER / f"{i}.mp3", wav, sr, format="MP3")
            hasil[i] = {"detik": round(len(wav) / sr, 2), "kunci": kunci(kunci_suara, teks[i])}
            simpan()
            print(f"  {i}: {hasil[i]['detik']} detik", flush=True)

    simpan()
    for f in FOLDER.glob("*.mp3"):
        if f.stem not in teks:
            f.unlink()


if __name__ == "__main__":
    main()
