"""Membangun src/serial/episode1.json (KOTA ZOMBIE Part 1) dari naskah/episode1-dasar.json.

Perbaikan di atas data dasar:
- Semua suara memakai suara tiruan sendiri (public/suara/episode1-kita/, dibuat dengan scripts/suara-pilih.py),
  satu tokoh satu suara: pembawa cerita = Walrman, Raka = Rian, Mochi = Yono, Nara = Mila, Pak RT = Birly.
- Teks di layar sama persis dengan yang diucapkan, dan label nama sesuai tokoh yang bicara.
- Kamera close-up (cuma wajah) diganti kamera yang memuat tokoh utuh (scripts/kamera.py).
- Durasi adegan & waktu narasi menyesuaikan panjang suara.

Pemakaian: python3 scripts/episode1.py
"""
import json
import os
import wave

from kamera import bingkai

SUARA = "public/suara/episode1-kita"

# id -> (pembicara, teks di layar). Pembicara "" = pembawa cerita (tanpa label nama).
DIALOG = {
    "hook": ("", None),  # judul besar sudah tampil di layar
    "tidur": ("", "Pagi itu, Mochi membangunkanku *lebih awal* dari biasanya."),
    "bangun": ("RAKA", "Ibu? Ayah? Kok rumah *sepi banget?*"),
    "jendela": ("", "Mochi terus menggaruk jendela, seperti mau *kasih tahu sesuatu.*"),
    "jalan-kosong": ("RAKA", "Halo? *Ada orang?*"),
    "mobil": ("RAKA", "Mobil Pak Budi... pintunya *masih kebuka.*"),
    "pak-rt": ("RAKA", "Pak RT? Kok mukanya *hijau?*"),
    "pak-rt-dekat": ("PAK RT", "Raka... *Raka...*"),
    "gerombolan": ("RAKA", "Jangan... *jangan mendekat!*"),
    "lari": ("RAKA", "Lari, Mochi! *Lari!*"),
    "buntu": ("RAKA", "Di depan *juga ada?!*"),
    "mochi-tunjuk": ("MOCHI", "MEONG!"),  # bunyi kucing (SFX), Mochi belum bicara di sini
    "masuk-toko": ("", "Kami sembunyi di toko Bu Sari, *di ujung jalan.*"),
    "sembunyi": ("RAKA", "Kenapa cuma kita berdua yang *nggak berubah?*"),
    "gedor": ("RAKA", "Ssst... Mochi, *jangan bergerak.*"),
    "lampu-mati": ("", "Lalu... semua lampu *mati.*"),
    "mochi-bicara": ("MOCHI", "Tenang. Aku yang *melindungimu,* Raka."),
    "reaksi": ("RAKA", "Mochi *bisa ngomong?!*"),
    "mochi-jelaskan": ("MOCHI", "Semalam aku *menggigit* jarimu. Itu yang bikin kamu *kebal.*"),
    "raka-jari": ("RAKA", "Jadi... *luka kecil ini?*"),
    "pintu-pecah": ("", "PRANGG!!"),  # bunyi kaca pecah (SFX)
    "kabur": ("MOCHI", "Lewat tangga belakang! *Ikuti aku!*"),
    "atap": ("", "Dari atap, aku *baru sadar...*"),
    "seluruh-kota": ("", "Seluruh kota *sudah berubah.*"),
    "nara": ("NARA", "Hei! Kalian *juga manusia?!*"),
    "raka-senang": ("RAKA", "Ada yang *selamat!*"),
    "mochi-curiga": ("MOCHI", "Jangan percaya dia, Raka. *Dia bukan manusia.*"),
    "bersambung": ("", None),
}
NARASI = {
    "bangun": "Biasanya jam segini, Ibu sudah *masak.*",
    "jalan-kosong": "Jalanan sepi. Nggak ada motor, nggak ada *siapa-siapa.*",
    "mobil": "Kuncinya masih nyantol, seperti ditinggal *buru-buru.*",
    "pak-rt": "Itu bukan Pak RT yang *kukenal.*",
    "lari": "Kami lari, tanpa tahu *mau ke mana.*",
    "buntu": "Jalan keluar *tertutup semua.*",
    "mochi-tunjuk": "Tapi Mochi seperti *tahu jalannya.*",
    "sembunyi": "Pertanyaan itu bikin aku *merinding.*",
    "mochi-bicara": "Suara itu datang dari *kucingku sendiri.*",
    "raka-jari": "Gigitan itu ternyata yang *menyelamatkanku.*",
    "pintu-pecah": "Mereka *berhasil masuk!*",
    "kabur": "Kami naik ke atap *secepat mungkin.*",
    "seluruh-kota": "Dan kami, mungkin yang *terakhir.*",
    "nara": "Suara anak perempuan, dari *atap sebelah!*",
}


def durasi(id_):
    p = f"{SUARA}/{id_}.wav"
    if not os.path.exists(p):
        return 0
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


ep = json.load(open("naskah/episode1-dasar.json"))
A = {a["id"]: a for a in ep["adegan"]}


def akt(id_, *nama):
    """Aktor untuk dibingkai kamera (tinggi lantai bawaan Part 1 = 0)."""
    return [x | {"y": x.get("y", 0)} for x in A[id_]["aktor"] if x["tokoh"] in nama]


def tambah_aktor(id_, a):
    A[id_]["aktor"].append(a)


# ---------- Tokoh yang seharusnya ada di adegan ----------
tambah_aktor("reaksi", {"tokoh": "mochi", "dari": [1, 1.2], "aksi": "diam", "ekspresi": "datar", "hadap": -60})
tambah_aktor("raka-jari", {"tokoh": "mochi", "dari": [1, 1.2], "aksi": "diam", "ekspresi": "datar", "hadap": -60})
tambah_aktor("raka-senang", {"tokoh": "mochi", "dari": [-9, 3.4], "aksi": "diam", "ekspresi": "datar", "y": 8, "hadap": 80})
tambah_aktor("mochi-curiga", {"tokoh": "raka", "dari": [-10.5, 2.5], "aksi": "diam", "ekspresi": "senang", "y": 8, "hadap": 80})
for t in A["mochi-curiga"]["aktor"]:
    if t["tokoh"] == "mochi":
        t["hadap"] = 120  # Mochi menatap Raka sambil berbisik

# ---------- Kamera: tokoh utuh, tidak cuma wajah ----------
K = {
    "bangun": bingkai(akt("bangun", "raka", "mochi"), 8, miring=10),
    "mobil": bingkai(akt("mobil", "raka", "mochi"), -165, miring=12),
    "pak-rt": bingkai(akt("pak-rt", "raka", "mochi"), 168, miring=10),
    "pak-rt-dekat": bingkai([{"tokoh": "pakrt", "dari": [0, -7.5], "y": 0}], 15, miring=8, dorong=0.15),
    "gerombolan": bingkai(akt("gerombolan", "raka", "mochi"), 172, miring=34, tambah=[(0, 0, -6), (0, 4.2, -6)]),
    "buntu": bingkai(akt("buntu", "raka", "mochi"), 15, miring=10, tambah=[(-1.6, 0, -37), (1.4, 4.2, -38)]),
    "mochi-tunjuk": bingkai(akt("mochi-tunjuk", "mochi", "raka"), 0, miring=14),
    "sembunyi": bingkai(akt("sembunyi", "raka", "mochi"), 5, miring=10, dorong=0.08),
    "gedor": bingkai(akt("gedor", "raka", "mochi", "pakrt", "zombie1", "zombie2"), 18, miring=14),
    "mochi-bicara": bingkai(akt("mochi-bicara", "mochi", "raka"), 8, miring=6, dorong=0.1),
    "reaksi": bingkai(akt("reaksi", "raka", "mochi"), -10, miring=8, dorong=0.12),
    "mochi-jelaskan": bingkai(akt("mochi-jelaskan", "mochi", "raka"), 5, miring=8),
    "raka-jari": bingkai(akt("raka-jari", "raka", "mochi"), 22, miring=12),
    "nara": {"dari": [-16.5, 15, 9.5], "ke": [-15.8, 14.6, 8.6], "lihat": [2, 9.2, -0.6]},
    "raka-senang": bingkai(akt("raka-senang", "raka", "mochi"), 95, miring=12),
    "mochi-curiga": bingkai(akt("mochi-curiga", "mochi", "raka"), 140, miring=14, dorong=0.1),
}
for id_, k in K.items():
    guncang = A[id_]["kamera"].get("guncang")
    A[id_]["kamera"] = k | ({"guncang": guncang} if guncang else {})
# Di adegan "nara", Raka & Mochi terlihat dari belakang di atap sendiri
A["nara"]["aktor"] += [{"tokoh": "raka", "dari": [-10.5, 2.5], "aksi": "diam", "ekspresi": "kaget", "y": 8, "hadap": 95},
                       {"tokoh": "mochi", "dari": [-9, 3.4], "aksi": "diam", "ekspresi": "datar", "y": 8, "hadap": 95}]

# Bisikan Raka di adegan gedor masuk setelah 3 bunyi BRAK, supaya tidak tertumpuk
A["gedor"]["suaraDetik"] = 3.0

# ---------- Suara, teks & durasi ----------
for a in ep["adegan"]:
    pemb, teks = DIALOG[a["id"]]
    a.pop("suara", None)
    if teks:
        a["teks"], a["pembicara"] = teks, pemb
    sd = a.get("suaraDetik", 0.1)
    d = durasi(a["id"])
    akhir = 0
    if d:
        a["suara"] = f"suara/episode1-kita/{a['id']}.wav"
        akhir = sd + d
    if a["id"] in NARASI:
        dn = durasi(f"narasi-{a['id']}")
        mulai = round(akhir + 0.35, 1) if d else a["narasi"]["detik"]
        a["narasi"] = {"teks": NARASI[a["id"]], "detik": mulai}
        if dn:
            a["narasi"]["suara"] = f"suara/episode1-kita/narasi-{a['id']}.wav"
            akhir = mulai + dn
    if akhir:
        a["detik"] = max(a["detik"], round(akhir + 0.7, 1))
    # Mulut tokoh hanya bergerak kalau tokoh itu yang bicara
    for t in a["aktor"]:
        t["bicara"] = bool(d) and pemb != "" and t["tokoh"].replace("pakrt", "pak rt") == pemb.lower()

with open("src/serial/episode1.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in ep["adegan"])
print(f"{len(ep['adegan'])} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
