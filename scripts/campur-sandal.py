"""Campuran akhir video sandal: ucapan + SFX + musik karangan sendiri -> out/sandal/suara.wav (tidak ikut repo).
python scripts/campur-sandal.py waktu.json   (waktu.json: total, dialog[{id,f,n}], adegan[{id,mulai,n}], lepas)"""
import json
import os
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

from ruang_suara import jauhkan, menurut_ruang

SR, F = 48000, 1600
C = os.environ.get("CERITA", "sandal")
AKAR = Path(__file__).resolve().parent.parent
j = json.load(open(sys.argv[1]))
n = j["total"] * F
db = lambda x: 10 ** (np.asarray(x, float) / 20)


def baca(p, kanal):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ar", str(SR), "-ac", str(kanal), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, kanal).astype(float)


m0 = {**{d["id"]: d["f"] / 30 for d in j["dialog"]}, **{a["id"]: a["mulai"] / 30 for a in j["adegan"]}}
m1 = {d["id"]: (d["f"] + d["n"]) / 30 for d in j["dialog"]}  # saat ucapan selesai
akhir = j["total"] / 30
musik = np.zeros((n + SR * 4, 2))
rng = np.random.default_rng(7)


def petik(t, hz, kuat, lama=1.6, kiri=.5):
    """Bilah kayu bernada, mirip kalimba."""
    L = int(lama * SR)
    x = np.arange(L) / SR
    v = (np.sin(2 * np.pi * hz * x) + .32 * np.sin(2 * np.pi * hz * 2.76 * x) * np.exp(-x * 14) + .15 * np.sin(2 * np.pi * hz * 5.4 * x) * np.exp(-x * 30)) * np.exp(-x * 3.1) * np.minimum(1, x / .003) * kuat
    i = int(t * SR)
    e = min(L, len(musik) - i)
    if e > 0:
        musik[i:i + e] += v[:e, None] * [np.cos(kiri * np.pi / 2), np.sin(kiri * np.pi / 2)]


def dengung(a, b, nada, kuat, naik=1.2, turun=1.2):
    x = np.arange(int((b - a) * SR)) / SR
    s = sum(np.sin(2 * np.pi * h * x + q) + .5 * np.sin(2 * np.pi * h * 1.003 * x) + .22 * np.sin(2 * np.pi * h * 2 * x) for q, h in enumerate(nada)) / len(nada)
    s *= np.interp(x, [0, naik, b - a - turun, b - a], [0, 1, 1, 0]) * kuat * (1 + .12 * np.sin(2 * np.pi * .23 * x))
    i = int(a * SR)
    musik[i:i + len(s)] += s[:len(musik) - i, None]


hz = lambda k: 220 * 2 ** (k / 12)  # A3 = 0
# Cerita yang musiknya dibuat dengan ElevenLabs (public/uji/<cerita>/musik, tidak ikut repo), bukan karangan di berkas ini
MUSIK = {
    # Monyet: tawar-menawar jenaka, alam saat peneliti dan mata monyet, TANPA musik saat Mama menelepon
    "monyet": lambda: [("tawar", 0, m0["peneliti"] + .2, 0, 0), ("alam", m0["peneliti"] + .2, m0["pencuri"] + .1, 0, 0), ("tawar", m0["pencuri"] + .1, m0["matamonyet"] + .2, -3, 40), ("alam", m0["matamonyet"] + .2, m0["ngajarin"], 1, 18), ("tawar", m0["ngajarin"], m0["dering"] + .05, -4, 46), ("alam", m0["bayar"] + .2, m0["berbulu"], -1, 38), ("tawar", m0["berbulu"], akhir, 0, 8)],
    # Macet: gerutu di jip, melayang saat dilihat dari atas, TANPA musik saat melihat jipnya sendiri
    "macet": lambda: [("gerutu", 0, m0["bebas"] + .2, 0, 0), ("atas", m0["bebas"] + .2, m0["rekam"] + .2, -3, 0), ("atas", m0["satumobil"], m0["kitadisini"], 0, 8), ("gerutu", m0["kitadisini"], m0["konde"] + .1, -4, 30), ("gerutu", m0["terbang"] + .8, m0["tigadetik"] + .5, -6, 44), ("atas", m0["tigadetik"] + .5, m0["toilet"] + .2, 0, 28), ("gerutu", m0["toilet"] + .2, akhir, 0, 12)],
    # Kaporit: riang, dunia bawah air, TANPA musik sejak Dito bilang "hangat" sampai semua kabur, riang lagi
    "kaporit": lambda: [("riang", 0, m0["kosong"] + .8, 0, 0), ("dalam", m0["kosong"] + .8, m0["siapa"] + .2, 1, 0), ("riang", m0["siapa"] + .2, m0["kotor"] + .2, -6, 22), ("dalam", m0["kotor"] + .2, m0["napas"] + .2, 0, 6), ("riang", m0["napas"] + .2, m0["hangat"] + .3, -4, 30), ("riang", m0["kabur"] + .1, m0["lemas"], 1, 8), ("dalam", m0["lemas"], m0["berjajar"], 0, 26), ("riang", m0["berjajar"], akhir, -1, 40)],
    # Salju: riang, pelan saat menyelam, jam berdetak saat palang akan naik, HENING saat es retak, riang lagi
    "salju": lambda: [("riang", 0, m0["masuk"] + .6, 0, 0), ("riang", m0["masuk"] + .6, m0["jamsembilan"] - .1, -7, m0["masuk"] + .6), ("tegang", m0["jamsembilan"], m0["retak"] + .1, 0, 0), ("riang", m0["jatuh"] + 1.0, akhir, 0, 4)],
    # Petir: ceria sampai Bang Rio datang, badai sampai pintu tertutup, TANPA musik saat petir menyambar, ceria lagi saat matahari muncul
    "petir": lambda: [("ceria", 0, m0["masuk"], 0, 0), ("badai", m0["masuk"] + .1, m0["tutup"] + .1, 1, 0), ("badai", m0["jangantunggu"], m0["terkirim"], -5, 10), ("ceria", m0["terkirim"], akhir, 1, 14)],
    # Pesawat: usil (teredam sejak telinga tersumbat), TANPA musik saat menukik sampai plop, hangat sesudah suara kembali
    "pesawat": lambda: [("usil", 0, m0["samasakit"] - .2, 0, 0), ("hangat", m0["samasakit"], m0["menukik"] + .2, 2, 0), ("hangat", m0["balik"] + .1, akhir, 0, 8)],
}


def rekam(nama, a, z, kuat, mulai=0, naik=.25, turun=.35):
    """Potongan musik dari detik `mulai` berkasnya, dipasang di a..z dengan tepi halus."""
    v = baca(AKAR / f"public/uji/{C}/musik/{nama}.wav", 2)
    v = v / np.sqrt((v ** 2).mean()) * .1 * db(kuat)
    L = int((min(z, akhir) - a) * SR)
    v = np.tile(v, ((int(mulai * SR) + L) // len(v) + 1, 1))[int(mulai * SR):][:L] * np.interp(np.arange(L) / SR, [0, naik, (L / SR) - turun, L / SR], [0, 1, 1, 0])[:, None]
    i = int(a * SR)
    musik[i:i + L] += v[:len(musik) - i]


if C in MUSIK:
    for bagian in MUSIK[C]():
        rekam(*bagian)
elif C == "sandal":
    # Curiga: denyut rendah berselang, makin rapat sampai karung kosong; lalu benar-benar hening
    t, b9 = .3, m0["menoleh"]
    pola, i = [0, 3, 0, 5, 0, 3, -2, 0], 0
    while t < b9 - .35:
        petik(t, hz(pola[i % 8] - 12), .5 + .12 * (i % 4 == 0), 1.2, .4 + .2 * (i % 2))
        t += .52 if t < m0["tunjuk"] else .36
        i += 1
    dengung(0, b9, [hz(-24), hz(-17)], .2)
    # Kilas balik sampai akhir: hangat, pentatonis, lambat
    a, t, i = m0["meluap"], m0["meluap"] + .3, 0
    akor = [[-12, 0, 4, 7], [-15, -3, 4, 9], [-19, -7, 0, 5], [-17, -5, 2, 7]]
    while t < akhir - 1.6:
        k = akor[(i // 8) % 4]
        petik(t, hz(3 + k[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]]), .42 if i % 8 else .6, 2.2, .3 + .4 * rng.random())
        if i % 8 == 0:
            dengung(t, min(akhir - .1, t + 3.5), [hz(3 + q) for q in k[:3]], .13, .7, .9)
        t += .4
        i += 1
    for q, v in enumerate([3, 7, 10, 15]):
        petik(akhir - 1.5 + q * .07, hz(v), .5, 1.5, .5)
def lagu(a, z, langkah, akor, pola, kuat, geser=5):
    t, i = a, 0
    while t < z - .15:
        k = akor[(i // len(pola)) % len(akor)]
        q = pola[i % len(pola)]
        if q is not None:
            petik(t + rng.uniform(-.008, .008), hz(geser + k[q]), kuat * (1.25 if i % len(pola) == 0 else 1) * rng.uniform(.85, 1.1), 1.7, .3 + .4 * rng.random())
        t += langkah
        i += 1


riang = [[-12, 0, 4, 7], [-7, 0, 5, 9], [-5, 2, 7, 11], [-12, 4, 7, 12]]
lembut = [[-7, 0, 5, 9], [-12, 0, 4, 7], [-10, 2, 5, 9], [-5, 2, 7, 11]]
curiga = [[-9, 3, 6, 10], [-10, 2, 5, 11]]
if C == "truk":
    # Truk: riang saat datang, putus tepat ketika menabrak, usil saat berdebat, hening saat Bang Jupri memergoki, tenang saat penjelasan, riang di akhir
    pola = [0, 2, 3, 2, 1, 3, 2, None]
    lagu(.2, m0["pusing"], .3, curiga, [0, None, 2, 1, None, 3, 2, None], .4, 0)
    lagu(m0["pusing"], m0["yakin"], .23, riang, pola, .42, 3)
    lagu(m0["yakin"], m0["gagal"] + .8, .2, riang, [0, 2, 3, 2], .42, 5)
    lagu(m0["terjepit"], m0["tarik"], .29, curiga, [0, None, 2, None, 1, 3, None, 2], .42, 2)
    lagu(m0["tarik"], m0["jongkok"], .2, curiga, [0, 1, 0, 2], .42, 0)
    lagu(m0["jongkok"] + .2, m0["ide"], .42, lembut, [0, 2, 1, 3, 2, None], .34)
    lagu(m0["bangku"], m0["tekan"], .26, riang, pola, .4, 8)
    dengung(m0["tekan"], m0["hei"] + .4, [hz(-24), hz(-17)], .28)
    lagu(m0["diam"] + 1.6, m0["mundur"], .38, lembut, [0, 2, 1, 3, 2, None], .36)
    dengung(m0["mundur"], m0["lepas"] + .9, [hz(-19), hz(-12), hz(-7)], .28)
    lagu(m0["lepas"] + 1, m0["nyata"], .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46)
    lagu(m0["nyata"], m0["cucu"], .4, lembut, [0, 2, 1, 3, 2, None], .34)
    lagu(m0["pamit"], akhir - 1.3, .23, riang, pola, .42, 3)
elif C == "hajat":
    # Hajatan: meriah, hening ketika dibuang, usil saat berbisik, malam yang pelan, mengendap-endap untuk bakteri, lalu meriah lagi
    pola = [0, 3, 2, 3, 1, 3, 2, None]
    lagu(.15, m0["buang"], .2, riang, pola, .46, 2)
    dengung(m0["buang"] + .3, m0["kaget"] + .5, [hz(-24), hz(-17)], .26)
    lagu(m0["benar"], m0["bisik"], .42, lembut, [0, 2, 1, 3, 2, None], .34)
    lagu(m0["bisik"], m0["tipis"] + .3, .29, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 0)
    dengung(m0["putar"], m0["matang"] + .8, [hz(-19), hz(-12), hz(-8)], .3)
    lagu(m0["matang"], m0["suka"], .48, lembut, [0, 2, None, 3, 1, None], .32, 3)
    lagu(m0["suka"], m0["juta"], .27, curiga, [0, None, 1, None, 2, 3, None, None], .44, -3)
    lagu(m0["juta"], m0["panaskan"], .16, curiga, [0, 1, 2, 3], .42, -3)
    lagu(m0["panaskan"], m0["mati"], .26, riang, pola, .38, 0)
    lagu(m0["mati"], m0["racun"], .16, curiga, [0, 2, 1, 3], .4, 0)
    dengung(m0["racun"], m0["bau"] + .5, [hz(-24), hz(-18), hz(-12)], .34)
    lagu(m0["batas"], m0["makan"], .4, curiga, [0, None, 2, None, 1, None], .4, 0)
    lagu(m0["tamu"] - .3, m0["jangan"], .2, riang, pola, .46, 2)
    lagu(m0["jangan"], m0["gratis"], .36, lembut, [0, 2, 1, 3, 2, None], .36)
    lagu(m0["cek"], akhir - 1.3, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 2)
elif C == "kabel":
    # Kabel: usil dan cepat saat melompat, riang di jalan, putus ketika tiang roboh, tegang selama terjebak, hampir hening saat melompat, tenang untuk penjelasan, riang di akhir
    pola = [0, 2, 3, 2, 1, 3, 2, None]
    lagu(.15, m0["hujan"], .17, curiga, [0, 2, 1, 3], .46, 5)
    lagu(m0["hujan"], m0["roboh"] + .5, .25, riang, pola, .42, 2)
    dengung(m0["roboh"] + 1, m0["singkir"] + .4, [hz(-24), hz(-17), hz(-14)], .3)
    lagu(m0["singkir"], m0["benar"], .3, curiga, [0, None, 2, None, 1, 3, None, 2], .4, 0)
    dengung(m0["benar"], m0["tanya"] + .4, [hz(-24), hz(-18), hz(-12)], .32)
    lagu(m0["tanya"], m0["satu"], .34, lembut, [0, 2, 1, 3, 2, None], .36)
    lagu(m0["satu"], m0["bambu"], .22, curiga, [0, None, 0, 1], .42, -3)
    lagu(m0["bambu"], m0["sepuluh"], .3, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 2)
    lagu(m0["sepuluh"], m0["tunggu"], .34, lembut, [0, 2, 1, 3], .36)
    lagu(m0["tunggu"], m0["gosong"] + 1, .26, riang, pola, .4, 4)
    lagu(m0["api"], m0["celah"], .16, curiga, [0, 1, 0, 2], .46, -2)
    dengung(m0["celah"], m0["bruk"] + .8, [hz(-24), hz(-17), hz(-13)], .34)
    lagu(m0["riak"], m0["geser"], .38, lembut, [0, 2, 1, 3, 2, None], .36)
    lagu(m0["geser"], m0["padam"], .2, riang, [0, 2, 3, 2], .42, 5)
    lagu(m0["padam"], akhir - 1.3, .24, riang, pola, .42, 2)
elif C == "smong":
    # Smong: buaian pelan tiga ketuk, berat untuk kilas balik, hening saat gempa dan laut surut, berdegup saat lari, lega di bukit, kembali ke buaian
    buai = [0, 2, 3, None, 2, 1]
    lagu(.3, m0["pulau"], .44, lembut, buai, .42, 0)
    lagu(m0["pulau"], m0["dulu"], .36, lembut, [0, 2, 1, 3], .38, 0)
    dengung(m0["dulu"], m0["cerita"] + .8, [hz(-24), hz(-17), hz(-9)], .36)
    lagu(m0["cerita"], m0["turun"], .5, curiga, [0, 2, None, 3, 1, None], .34, 0)
    lagu(m0["turun"], m0["minggu"], .4, lembut, buai, .42, 0)
    lagu(m0["minggu"], m0["gempa"], .28, riang, [0, 2, 3, 2, 1, 3], .38, 0)
    dengung(m0["gempa"], m0["surut"] + .5, [hz(-26), hz(-20)], .34)
    dengung(m0["surut"] + 1, m0["ikan"] + .6, [hz(-19), hz(-12)], .2)
    lagu(m0["ikan"], m0["tapi"], .3, curiga, [0, None, 2, 1, None, 3], .4, 2)
    dengung(m0["tapi"], m0["teriak"] + .5, [hz(-24), hz(-18), hz(-12)], .34)
    lagu(m0["diam"] + 1.4, m0["ombak"], .17, curiga, [0, 1, 0, 2], .46, -2)
    dengung(m0["ombak"], m0["selamat"] + .6, [hz(-26), hz(-19), hz(-14)], .4)
    lagu(m0["selamat"], m0["cari"], .46, lembut, buai, .38, 0)
    lagu(m0["cari"], m0["cta"], .32, lembut, [0, 2, 1, 3], .36, 0)
    lagu(m0["cta"], akhir - 1.3, .44, lembut, buai, .42, 0)
elif C == "kucing":
    # Kucing: jazz kecil yang santai, sendu saat stasiun ditinggal, berjinjit ketika bos ditatap, meriah saat penumpang datang, pelan untuk perpisahan
    santai = [0, None, 2, 3, None, 1, 2, None]; ramai = [0, 2, 3, 2, 1, 3, 2, 3]
    lagu(.2, m0["sepi"], .24, riang, santai, .44, 5)
    lagu(m0["sepi"], m0["bujuk"], .46, lembut, [0, 2, 1, 3, 2, None], .36, -2)
    lagu(m0["bujuk"], m0["tatap"], .34, lembut, [0, 2, 1, 3], .36, 0)
    dengung(m0["tatap"], m0["kapan"], [hz(-12), hz(-8), hz(-5)], .3, .5, .3)
    lagu(m0["kapan"], m0["lantik"], .28, curiga, [0, None, 2, 1, None, 3], .4, 5)
    lagu(m0["lantik"], m0["tugas"], .22, riang, ramai, .44, 3)
    lagu(m0["tugas"], m0["ramai"], .34, curiga, [0, None, 2, None, 1, 3, None, 2], .42, 5)
    lagu(m0["ramai"], m0["pangkat"], .2, riang, ramai, .44, 5)
    lagu(m0["pangkat"], m0["bangun"], .3, curiga, [0, None, 2, 1, None, 3], .4, 5)
    lagu(m0["bangun"], m0["pamit"], .24, riang, santai, .42, 3)
    lagu(m0["pamit"], m0["masih"], .5, lembut, [0, 2, 1, 3, 2, None], .38, -2)
    lagu(m0["masih"], akhir - 1.3, .23, riang, ramai, .42, 5)
elif C == "sumur":
    # Sumur: tegang sejak awal, berat saat kilas balik dan gas, hampir hening untuk cerita adik Mbah, berdegup saat menarik, lega, lalu usil di akhir
    lagu(.15, m0["s-turun"], .27, curiga, [0, None, 2, 1, None, 3, 2, None], .44, 0)
    lagu(m0["s-turun"], m0["s-lemas"], .36, lembut, [0, 2, 1, 3, 2, None], .36, 0)
    dengung(m0["s-lemas"], m0["rebut"] + .4, [hz(-24), hz(-18), hz(-12)], .36)
    lagu(m0["rebut"], m0["lampu"], .21, curiga, [0, 1, 0, 2], .42, -2)
    dengung(m0["lampu"] + .8, m0["s-pingsan"] + 2, [hz(-26), hz(-19), hz(-14)], .34)
    lagu(m0["s-gas"], m0["adik"] - .4, .4, curiga, [0, None, 2, None, 1, None], .38, -3)
    dengung(m0["adik"], m0["penolong"] + .5, [hz(-19), hz(-12), hz(-9)], .22)
    lagu(m0["penolong"], m0["bagaimana"], .42, lembut, [0, 2, 1, 3, 2, None], .34, -2)
    lagu(m0["talinya"], m0["tarik"], .22, curiga, [0, 1, 0, 2], .42, 0)
    lagu(m0["tarik"], m0["s-naik"], .17, curiga, [0, 1, 0, 2], .5, 0)
    dengung(m0["s-naik"], m0["sadar"] + 1.2, [hz(-19), hz(-12), hz(-7)], .28)
    lagu(m0["sadar"] + 1.4, m0["tanggaku"], .42, lembut, [0, 2, 1, 3, 2, None], .36, 3)
    lagu(m0["sita"] + .5, akhir - 1.3, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 3)
elif C == "kos":
    # Kos: ribut di rekaman, usil untuk versi penghuni, makin tegang di versi Bu Mirna, hening saat kaca pecah, dingin untuk gasnya, lega, usil lagi
    lagu(.15, m0["ronda"], .17, curiga, [0, 2, 1, 3], .44, 3)
    lagu(m0["ronda"], m0["gedor"], .27, riang, [0, None, 2, 1, None, 3, 2, None], .42, 0)
    lagu(m0["gosip"], m0["simak"], .25, riang, [0, 2, 3, 2, 1, 3, 2, None], .4, 3)
    lagu(m0["simak"], m0["celah"], .36, curiga, [0, None, 2, None, 1, None], .42, -2)
    dengung(m0["celah"], m0["jebol"] + .3, [hz(-24), hz(-18), hz(-12)], .38)
    lagu(m0["raih"], m0["kenapa"], .16, curiga, [0, 1, 0, 2], .44, -2)
    dengung(m0["d-pemanas"], m0["d-gas"] + 1, [hz(-26), hz(-19), hz(-14)], .32)
    lagu(m0["d-gas"], m0["saran"], .44, curiga, [0, None, 2, None, 1, 3, None, None], .36, -5)
    lagu(m0["saran"], m0["sadar"], .34, lembut, [0, 2, 1, 3, 2, None], .36, 2)
    lagu(m0["sadar"] + .6, m0["ralat"], .42, lembut, [0, 2, 1, 3], .36, 4)
    lagu(m0["ralat"], akhir - 1.3, .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
elif C == "satpam":
    # Satpam: ribut kaca pecah, santai saat mundur, makin cemas sejak ketukan, hening saat berhenti, tegas untuk angka, lega, lalu usil
    lagu(m0["amuk"], m0["mundur"], .17, curiga, [0, 2, 1, 3], .44, 3)
    lagu(m0["mundur"], m0["dengar"], .27, riang, [0, None, 2, 1, None, 3, 2, None], .42, 2)
    lagu(m0["dengar"], m0["jangan"], .36, curiga, [0, None, 2, None, 1, None], .42, -2)
    lagu(m0["jangan"], m0["berhenti"], .2, curiga, [0, 1, 0, 2], .44, 0)
    dengung(m0["berhenti"], m0["pecahkan"] + .3, [hz(-24), hz(-18), hz(-12)], .38)
    lagu(m0["lemas"] + .5, m0["sebentar2"], .5, lembut, [0, None, 2, None, 1, None], .34, -3)
    dengung(m0["sebentar2"], m0["suhu"] + 1, [hz(-26), hz(-19), hz(-14)], .3)
    lagu(m0["suhu"], m0["saran"], .4, curiga, [0, None, 2, None, 1, 3, None, None], .38, -4)
    lagu(m0["saran"], m0["nanti-marah"], .3, curiga, [0, 2, 1, 3, 2, None], .36, 1)
    lagu(m0["nanti-marah"], m0["mulai-besok"], .42, lembut, [0, 2, 1, 3], .38, 4)
    lagu(m0["pelatih"] + 1.2, akhir - 1.3, .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
elif C == "warung":
    # Warung: ramai dan riang, makin bertanya-tanya saat dihitung, menyelidik di bagian stiker, hangat saat maaf, usil di akhir
    lagu(.15, m0["y1"], .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
    lagu(m0["y1"], m0["n5"], .34, curiga, [0, None, 2, None, 1, None], .38, 0)
    lagu(m0["n5"], m0["n10"], .27, curiga, [0, None, 2, 1, None, 3, 2, None], .4, 2)
    lagu(m0["n10"], m0["n14"], .36, curiga, [0, None, 2, None, 1, 3, None, None], .38, -3)
    lagu(m0["n14"], akhir - 1.3, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
elif C == "denda":
    # Denda: sepi dan malu, tegas saat denda dipasang, makin usil tiap minggu, tenang untuk penelitian, sepi lagi, lalu riang bersama
    lagu(.2, m0["n2"], .46, curiga, [0, None, None, 2, None, 1, None, None], .34, -2)
    lagu(m0["n2"], m0["r3"], .32, lembut, [0, None, 2, None, 1, None], .34, 0)
    lagu(m0["r3"] + 1.2, m0["n5"], .24, curiga, [0, 1, 0, 2], .44, 0)
    lagu(m0["n5"], m0["n6"], .23, riang, [0, None, 2, 1, None, 3, 2, None], .42, 3)
    lagu(m0["n6"], m0["n7"], .26, curiga, [0, None, 2, 1, None, 3, 2, None], .4, 0)
    lagu(m0["n7"], m0["r8"], .36, lembut, [0, 2, 1, 3, 2, None], .34, 2)
    lagu(m0["r8"] + 1.2, m0["n11"], .5, curiga, [0, None, None, 2, None, 1, None, None], .32, -4)
    lagu(m0["n11"], m0["m5"], .32, curiga, [0, None, 2, None, 1, None], .36, 0)
    lagu(m0["m5"], m0["n12"], .4, lembut, [0, 2, 1, 3, 2, None], .36, 3)
    lagu(m0["n12"], m0["r10"], .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
    lagu(m0["r10"] + .4, m0["j6"], .34, curiga, [0, None, 2, None, 1, None], .36, 0)
    lagu(m0["j6"] + .9, akhir - 1.3, .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
elif C == "antrean":
    # Antrean: riang percaya diri, usil tiap kali macet, tenang untuk hitungan, berhenti mendadak saat kaleng roboh, lalu makin sabar
    lagu(.15, m0["k1"], .23, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
    lagu(m0["k1"] + .3, m0["n5"], .25, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 2)
    lagu(m0["n5"], m0["t6"], .19, riang, [0, 2, 3, 2, 1, 3, 2, 3], .42, 3)
    lagu(m0["t6"], m0["n6"], .3, curiga, [0, None, 2, None, 1, None], .38, 0)
    lagu(m0["n6"], m0["t7"], .36, lembut, [0, 2, 1, 3, 2, None], .34, 2)
    lagu(m0["t7"], m0["n7"] + 2.4, .17, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
    lagu(m0["n8"], m0["t8"], .34, lembut, [0, None, 2, None, 1, None], .34, 0)
    lagu(m0["t8"], m0["k3"], .2, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 3)
    lagu(m0["k3"], m0["o2"], .34, curiga, [0, None, 2, None, 1, None], .38, -2)
    lagu(m0["o2"], m0["n12"], .4, lembut, [0, 2, 1, 3, 2, None], .34, 3)
    lagu(m0["n12"], m0["k4"], .28, riang, [0, None, 2, 1, None, 3, 2, None], .4, 5)
    lagu(m0["c8"] + .8, akhir - 1.3, .18, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
elif C == "kondangan":
    # Kondangan: ganjil di awal, riang mencari rendang, kikuk saat salah kotak, HENING di kursi kosong, haru, lalu usil
    lagu(.2, m0["n2"], .4, lembut, [0, None, 2, None, 1, None], .36, 0)
    lagu(m0["n2"], m0["n3"], .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
    lagu(m0["n3"], m0["s3"], .42, lembut, [0, 2, 1, 3, 2, None], .36, 2)
    lagu(m0["s3"], m0["n4"], .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
    lagu(m0["n4"], m0["s5"], .44, lembut, [0, 2, 1, 3, 2, None], .36, 3)
    lagu(m0["n5"], m0["l2"], .26, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 2)
    lagu(m0["l3"] + 2, m0["n7"], .5, lembut, [0, None, 2, None, 1, None], .3, -3)
    lagu(m0["n7"], m0["s8"], .4, lembut, [0, 2, 1, 3, 2, None], .34, 2)
    lagu(m0["r1"] - 1.4, m0["n8"], .38, lembut, [0, 2, 1, 3, 2, 3], .42, 5)
    lagu(m0["n8"], m0["l6"], .24, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
    lagu(m0["l6"] + .2, m1["l6"] + .3, .2, riang, [0, 2, 3, 2], .42, 7)
elif C == "ketukan":
    # Ketukan: tegang tapi usil, sepi saat Bu Ratna bercerita, dingin di dalam rumah, riang saat terbongkar, tegang lagi di akhir
    dengung(m0["n1"] - .6, m1["n1"], [hz(-26), hz(-20), hz(-14)], .34)
    lagu(m0["u1"], m0["n2"], .3, curiga, [0, None, 2, None, 1, None], .4, -3)
    lagu(m0["n2"], m1["n2"] - 3, .42, curiga, [0, None, None, 2, None, 1], .38, -5)
    lagu(m0["n3"], m1["g3"], .24, curiga, [0, None, 2, 1, None, 3, 2, None], .44, 2)
    lagu(m0["u3"], m1["g4"], .3, curiga, [0, None, 2, None, 1, None], .38, 0)
    lagu(m0["n5"], m0["t1"], .3, riang, [0, None, 2, 1, None, 3, 2, None], .4, 2)
    lagu(m0["t2"], m1["t2"] + .3, .48, lembut, [0, None, 2, None, 1, None], .34, 0)
    lagu(m0["u4"], m0["n6"], .32, curiga, [0, None, 2, None, 1, None], .38, -2)
    dengung(m0["n6"], m1["n6"] + .2, [hz(-26), hz(-19), hz(-14)], .34)
    lagu(m0["n7"], m0["u6"], .27, curiga, [0, None, 2, 1, None, 3, 2, None], .38, 2)
    lagu(m0["u6"], m0["u7"], .19, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 3)
    lagu(m0["n9"], m0["g8"] - .8, .25, riang, [0, None, 2, 1, None, 3, 2, None], .42, 5)
    lagu(m0["g9"], m0["n10"], .4, lembut, [0, 2, 1, 3, 2, None], .38, 3)
    lagu(m0["n10"], m1["n10"] + .1, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
    lagu(m1["u8"] + .35, m0["e3"] - .2, .12, riang, [0, 1, 2, 3], .48, 7)
elif C == "bintang":
    # Bintang: hangat, jatuh saat bintang satu, usil di motor, sedih, kejutan, HENING sebelum pintu diketuk, haru, usil
    lagu(.15, m0["n2"] - .5, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
    lagu(m0["j2"], m0["n3"], .34, curiga, [0, None, 2, None, 1, None], .38, 0)
    lagu(m0["n3"], m0["m1"], .42, lembut, [0, 2, 1, 3, 2, None], .36, 0)
    lagu(m0["m1"], m0["n4"], .28, curiga, [0, None, 2, 1, None, 3, 2, None], .4, 2)
    lagu(m0["n4"], m1["j4"] + .2, .18, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46, 7)
    lagu(m0["n5"], m0["n6"], .3, curiga, [0, 1, 0, 2], .42, -2)
    lagu(m0["n6"], m0["k2"], .42, lembut, [0, None, 2, None, 1, None], .34, -2)
    lagu(m0["k2"], m0["j7"], .28, riang, [0, None, 2, 1, None, 3, 2, None], .38, 3)
    lagu(m0["j7"], m0["n7"], .44, lembut, [0, 2, 1, 3, 2, None], .34, -3)
    lagu(m0["n7"], m1["k5"] + .1, .26, riang, [0, None, 2, 1, None, 3, 2, None], .4, 3)
    lagu(m0["k6"], m0["k8"] - .9, .23, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
    lagu(m0["k9"], m0["n10"], .38, lembut, [0, 2, 1, 3, 2, 3], .42, 5)
    lagu(m0["n10"], m1["j12"] + .2, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
elif C == "sendok":
    # Sendok: detektif berjingkat, curiga malam-malam, HENING saat Kakak menyerahkan uang, kecut, hangat di kebun, mengaku, lega, usil
    lagu(.1, m0["c2"] - .2, .26, curiga, [0, None, 2, 1, None, 3, 2, None], .44, 0)
    lagu(m0["c2"], m0["n2"] - .4, .3, curiga, [0, None, 2, None, 1, None, 3, None], .42, 2)
    lagu(m0["n2"], m0["n3"] - .3, .34, curiga, [0, None, None, 2, None, 1, None, None], .42, -3)
    lagu(m0["n3"], m0["n4"] - .2, .26, curiga, [0, None, 2, 1, None, 3, 2, None], .44, 3)
    lagu(m0["n4"], m0["i2"] - .1, .3, curiga, [0, 1, 0, 2, None, 3], .42, -2)
    lagu(m0["k3"], m1["k3"] - .2, .46, lembut, [0, None, 2, None, 1, None], .34, -3)
    lagu(m0["n5"], m1["n5"] + .2, .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .44, 5)
    lagu(m0["c7"], m0["n6"] - .2, .5, lembut, [0, None, 2, None, 1, None], .3, -4)
    lagu(m0["n6"], m0["n7"] - .1, .34, lembut, [0, 2, 1, 3, 2, None], .4, 4)
    lagu(m0["n7"], m0["n7"] + 3.2, .26, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 7)
    lagu(m0["c9"], m0["k4"] - .5, .48, lembut, [0, None, 2, None, 1, None], .34, -2)
    lagu(m0["k4"], m0["n8"] - .1, .36, lembut, [0, 2, 1, 3, 2, 3], .42, 4)
    lagu(m0["n8"], m0["i3"] - .6, .25, riang, [0, None, 2, 1, None, 3, 2, None], .4, 3)
    lagu(m0["i3"], m1["c12"] + .1, .24, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 5)
    lagu(m1["c12"] + .75, akhir, .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46, 7)
elif C == "piring":
    # Piring: gengsi yang jenaka, balas-membalas makin cepat, kambing datang, sedih di meja makan, HENING saat sadar, lembut, lega, usil
    lagu(.1, m0["n2"] - .2, .26, riang, [0, None, 2, 3, None, 1, 2, None], .44, 2)
    lagu(m0["n2"], m0["n3"] - .2, .32, lembut, [0, 2, 1, 3, 2, None], .4, 4)
    lagu(m0["n3"], m0["n4"] - .1, .25, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 2)
    lagu(m0["n4"], m0["a1"] - .2, .17, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
    lagu(m0["n5"], m0["n6"] - .4, .26, riang, [0, None, 2, 3, None, 1, 2, None], .42, 0)
    lagu(m0["n6"], m1["d1"] + .3, .52, lembut, [0, None, 2, None, 1, None], .32, -4)
    lagu(m0["n8"], m1["g2"] + .2, .46, lembut, [0, None, 2, None, 1, None], .34, -1)
    lagu(m0["g3"], m0["w9"] - .1, .4, lembut, [0, 2, 1, 3, 2, None], .36, 1)
    lagu(m0["n9"], m0["n10"] - .4, .32, lembut, [0, 2, 1, 3, 2, 3], .4, 4)
    lagu(m0["n10"], akhir - .6, .24, riang, [0, None, 2, 3, None, 1, 2, None], .44, 5)
elif C == "rel":
    # Rel: kejar-kejaran, santai saat pikap datang, cemas sejak getaran, usil di perosotan, menanjak sampai benturan, HENING, lega jenaka
    usil = [0, None, 2, 1, None, 3, 2, None]; lari = [0, 1, 0, 2]; ramai = [0, 2, 3, 2, 1, 3, 2, 3]
    lagu(.1, m0["datang"] - .1, .16, curiga, lari, .5, 2)
    lagu(m0["datang"], m0["mati"] + 1.2, .22, riang, ramai, .44, 5)
    lagu(m0["kunci"], m0["kerikil"], .26, riang, usil, .4, 0)
    lagu(m0["kerikil"], m0["getaran"] + .6, .34, curiga, [0, None, 2, None, 1, None], .42, -2)
    dengung(m0["getaran"] + .6, m0["lampu"], [hz(-24), hz(-18), hz(-12)], .36)
    lagu(m0["lampu"], m0["rem"], .24, riang, usil, .4, 3)
    lagu(m0["perosotan"], m0["lapangan"] - .1, .18, riang, ramai, .44, 7)
    lagu(m0["lapangan"], m0["dorong"], .3, curiga, [0, None, 2, None, 1, None], .42, -3)
    lagu(m0["dorong"], m0["tendang"], .22, curiga, usil, .44, 0)
    lagu(m0["tendang"], m0["nah"], .36, curiga, [0, None, 2, None, 1, None], .38, -3)
    lagu(m0["nah"], m0["dompet"], .2, curiga, lari, .46, 0)
    lagu(m0["dompet"], m0["brak"] + .3, .15, curiga, lari, .5, 3)
    lagu(m0["selamat"], m0["petugas"] - .2, .3, riang, usil, .4, 0)
    lagu(m0["petugas"], m0["akhir"] - .2, .36, lembut, [0, 2, 1, 3, 2, 3], .4, 3)
    lagu(m0["akhir"], m0["akhir"] + 1.7, .24, riang, usil, .42, 5)
elif C == "lebah":
    # Lebah: menyelidik jenaka, usil saat meremehkan, HENING saat semua membeku, ajaib di pandangan lebah, kejar-kejaran, lega, curiga lagi
    usil = [0, None, 2, 1, None, 3, 2, None]; lari = [0, 1, 0, 2]
    lagu(.1, m0["layang"] - .2, .26, curiga, usil, .44, 2)
    lagu(m0["layang"], m0["sengat"] + .7, .22, riang, [0, 2, 3, 2, 1, 3, 2, 3], .42, 5)
    lagu(m0["gagah"], m0["beku"] - .2, .26, riang, usil, .42, 0)
    dengung(m0["beku"], m0["tahu"], [hz(-24), hz(-18), hz(-12)], .36)
    lagu(m0["pesan"], m0["mata"], .4, lembut, [0, 2, 1, 3, 2, None], .36, 2)
    lagu(m0["mata"], m0["pisangku"], .34, curiga, [0, None, 2, None, 1, 3, None, 2], .42, -3)
    lagu(m0["lari"] - .1, m0["kolam"] + 1.6, .15, curiga, lari, .5, 3)
    dengung(m0["tunggu"], m0["intip"] + 1.2, [hz(-22), hz(-15), hz(-10)], .3)
    lagu(m0["suruh"], m0["tutup"] + .4, .16, curiga, lari, .48, 2)
    lagu(m0["kerok"], m0["siapa"] - .1, .38, lembut, [0, 2, 1, 3, 2, 3], .4, 3)
    lagu(m0["bahas"], m0["kulit"] - .1, .28, curiga, usil, .42, 2)
    lagu(m0["kulit"] + 3.2, akhir - 1.3, .26, riang, usil, .44, 5)
elif C == "wajan":
    # Wajan: percaya diri, makin kacau, HENING saat setetes air jatuh, menyelam pelan, menahan napas di dasar, tekad menutup, lega, usil
    usil = [0, None, 2, 1, None, 3, 2, None]; ramai = [0, 2, 3, 2, 1, 3, 2, 3]; lari = [0, 1, 0, 2]
    lagu(.1, m0["wus"], .22, riang, ramai, .44, 3)
    lagu(m0["gratis"], m0["makintinggi"], .26, riang, usil, .42, 0)
    lagu(m0["makintinggi"] + .3, m0["bibir"] - .2, .2, curiga, usil, .46, 2)
    dengung(m0["bibir"], m0["loncat"], [hz(-12), hz(-8), hz(-5)], .26, .5, .3)
    lagu(m0["topi"], m0["ikuti"] - .1, .28, curiga, usil, .42, 0)
    lagu(m0["ikuti"], m0["dasar"] + .6, .46, lembut, [0, 2, 1, 3, 2, None], .36, -2)
    dengung(m0["dasar"] + .6, m0["meledak"] + .1, [hz(-24), hz(-18), hz(-12)], .34)
    lagu(m0["keluar"], m0["makan"], .24, curiga, usil, .42, -2)
    lagu(m0["makan"], m0["udara"] - .2, .24, riang, usil, .42, 2)
    lagu(m0["udara"], m0["mana"], .36, lembut, [0, 2, 1, 3, 2, 3], .4, 0)
    lagu(m0["mana"], m0["dingin"], .2, curiga, lari, .44, 3)
    lagu(m0["bayar"], m0["jujur"], .36, lembut, [0, 2, 1, 3, 2, 3], .4, 4)
    lagu(m0["masih"], akhir - 1.3, .22, riang, ramai, .44, 5)
elif C == "nomor":
    # Nomor: gusar jenaka, curiga, lembut di rumah Tari, usil, HENING pesan terakhir, pelan di bangku, ragu, lega, riang
    lagu(.1, m0["n2"] - .2, .27, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 0)
    lagu(m0["n2"], m0["t1"] - .3, .3, lembut, [0, 2, 1, 3, 2, None], .38, 2)
    lagu(m0["t1"] - .2, m0["j2"] - .2, .44, lembut, [0, None, 2, None, 1, None], .34, 0)
    lagu(m0["j2"], m0["t2"] - .3, .24, curiga, [0, None, 2, 1, None, 3, 2, None], .42, 3)
    lagu(m0["j4"], m0["t3"] - 1.1, .24, riang, [0, None, 2, 3, None, 1, 2, None], .42, 3)
    lagu(m0["t3"] + 1.6, m1["t4"] - 1.2, .58, lembut, [0, None, 2, None, 1, None], .28, -4)
    lagu(m0["n4"], m0["n5"] - .3, .36, lembut, [0, None, 2, None, 1, None], .36, -1)
    lagu(m0["n5"], m0["j7"] - .4, .48, lembut, [0, None, 2, None, 1, None], .32, -3)
    lagu(m0["j8"] - .3, m0["t5"] - .7, .42, lembut, [0, 2, 1, 3, 2, None], .36, 1)
    lagu(m0["j9"] + .3, m0["t6"] - .4, .34, lembut, [0, 2, 1, 3, 2, 3], .42, 4)
    lagu(m0["t6"] - .3, akhir, .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46, 5)
elif C == "kepala":
    # Kepala: hangat, usil di gaji pertama, riang, curiga saat Yati datang, HENING saat Bayu sadar, lembut, hangat
    lagu(.1, m0["n1"] - .2, .38, lembut, [0, 2, 1, 3, 2, None], .38, 2)
    lagu(m0["n1"], m0["k2"] - .2, .3, riang, [0, None, 2, 3, None, 1, 2, None], .36, 0)
    lagu(m0["k2"], m1["n2"] + 1.2, .42, lembut, [0, 2, 1, 3, 2, None], .36, 0)
    lagu(m0["n3"] - .1, m0["m1"] - .2, .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46, 5)
    lagu(m0["b3"], m0["i5"] - 1.3, .22, riang, [0, None, 2, 3, None, 1, 2, None], .44, 7)
    lagu(m0["n4"], m0["y1"] - .1, .28, curiga, [0, None, 2, None, 1, None], .38, 2)
    lagu(m0["i7"] + .1, m0["n5"] - .4, .62, lembut, [0, None, 2, None, 1, None], .3, -4)
    lagu(m0["n5"], m0["n6"] - .6, .4, lembut, [0, None, 2, None, 1, None], .36, -2)
    lagu(m0["n6"] - .4, m0["n7"] - .3, .56, lembut, [0, None, 2, None, 1, None], .32, -3)
    lagu(m0["n7"], m1["b6"] + .1, .36, lembut, [0, 2, 1, 3, 2, 3], .4, 2)
    lagu(m0["i9"] + .4, akhir, .28, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 5)
elif C == "botak":
    # Botak: usil, galak jenaka, misteri, lembut di teras, tekad, HENING di pintu, haru pelan, hangat, tawa
    lagu(.1, m0["g1"] - .1, .24, curiga, [0, None, 2, 1, None, 3, 2, None], .44, 2)
    lagu(m0["u1"], m0["u2"] - .6, .22, riang, [0, None, 2, 3, None, 1, 2, None], .4, 0)
    lagu(m0["k2"], m0["n3"] - .2, .3, curiga, [0, None, 2, None, 1, None, 3, None], .4, 0)
    lagu(m0["n3"], m0["s2"] - .2, .42, lembut, [0, 2, 1, 3, 2, None], .36, 1)
    lagu(m0["s2"], m0["n4"] - .5, .58, lembut, [0, None, 2, None, 1, None], .3, -3)
    lagu(m0["n4"], m0["u4"] - .6, .38, lembut, [0, None, 2, None, 1, None], .36, -1)
    lagu(m0["u4"], m0["n5"] - .2, .34, lembut, [0, 2, 1, 3, 2, 3], .4, 3)
    lagu(m0["n5"], m0["m3"] - .3, .24, riang, [0, None, 2, 1, None, 3, 2, None], .4, 2)
    lagu(m1["m3"] + .2, m0["n6"] - .5, .17, riang, [0, 2, 3, 2, 1, 3, 2, 3], .44, 7)
    lagu(m0["g2"] + .2, m0["n7"] - .4, .54, lembut, [0, None, 2, None, 1, None, 3, None], .36, -2)
    lagu(m0["n7"] - .2, m0["k3"] - .8, .36, lembut, [0, 2, 1, 3, 2, 3], .44, 4)
    lagu(m1["k3"] + .6, akhir, .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .46, 7)
elif C == "joget":
    # Joget: usil, mati saat lampu padam, curiga, ceria palsu, dangdut latihan (SFX), malu, HENING gelap, hangat, dangdut aula, jujur, hangat bersama, hening, usil
    lagu(.1, m0["n2"] + 3.6, .2, riang, [0, None, 2, 3, None, 1, 2, None], .44, 4)
    lagu(m0["r2"] + 2, m0["n3"] + 3.3, .22, riang, [0, None, 2, 1, None, 3, 2, None], .4, 2)
    lagu(m0["n4"] - .3, m0["s1"] - .2, .28, curiga, [0, None, 2, None, 1, None, 3, None], .42, 1)
    lagu(m0["s1"], m0["n5"] + 1.6, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .4, 5)
    lagu(m0["n6"], m1["r6"] + .2, .34, curiga, [0, None, 2, None, 1, None], .38, -3)
    lagu(m0["r7"], m0["y4"], .5, lembut, [0, None, 2, None, 1, None], .32, -3)
    lagu(m0["y4"], m0["n7"] - .4, .32, lembut, [0, 2, 1, 3, 2, 3], .42, 4)
    lagu(m0["r8"], m0["s3"] - .5, .48, lembut, [0, None, 2, None, 1, None], .34, -2)
    lagu(m0["s3"], m0["d1"] - .3, .33, lembut, [0, 2, 1, 3, 2, 3], .42, 4)
    lagu(m0["d1"], m1["d1"] + .2, .4, lembut, [0, 2, 1, 3, 2, None], .34, 0)
elif C == "angin":
    # Angin: riang saat berjalan, berhenti mendadak ketika ember terguling, usil saat Bang Rawi malu
    lagu(.1, m0["guling"] - .35, .22, riang, [0, 2, 3, 2, 1, 3, 2, None], .42, 5)
    lagu(m0["akhir"], akhir - 1.3, .28, curiga, [0, None, 2, 1, None, 3], .42, 5)
elif C == "pantai":
    # Pantai: petikan ringan dan riang; curiga saat berdebat; hening total ketika bebek mulai hanyut; tenang saat penjelasan; riang lagi di akhir
    lagu(.2, m0["tutup"] + .6, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42)
    lagu(m0["curiga"], m0["turun"], .3, [[-9, 3, 6, 10], [-10, 2, 5, 11]], [0, None, 2, 1, None, 3, 2, None], .4, 0)
    lagu(m0["turun"] + .2, m0["awas"], .2, riang, [0, 2, 3, 2, 1, 3, 2, 3], .42)
    dengung(m0["sadar"] + .8, m0["atas"] + .4, [hz(-24), hz(-17), hz(-14)], .34, 1.0, 1.0)
    lagu(m0["atas"] + .3, m0["peluk"], .4, lembut, [0, 2, 1, 3, 2, None], .36)
    dengung(m0["peluk"], m0["karena"] + 1, [hz(-19), hz(-12), hz(-7)], .22)
    lagu(m0["karena"] + .5, m0["maaf"], .42, lembut, [0, 2, 1, 3, 2, None], .34)
    lagu(m0["pilih"] - .55, akhir - 1.3, .24, riang, [0, 2, 3, 2, 1, 3, 2, None], .42)
if C != "sandal" and C not in MUSIK:
    for q, v in enumerate([0, 4, 7, 12]):
        petik(akhir - 1.2 + q * .08, hz(5 + v), .5, 1.2, .5)
musik = musik[:n]
musik *= .1 / np.sqrt((musik[musik.any(1)] ** 2).mean())

ucap, narasi = np.zeros((n, 2)), np.zeros((n, 2))
jarak = j.get("bunyi", {}).get("jarak", {})
siapa = {}
if "ruang" in j.get("bunyi", {}):  # narator tetap kering
    siapa = {b["id"]: b["siapa"] for b in json.loads((AKAR / f"src/sinema/{C}Naskah.json").read_text())["baris"]}
turun = np.zeros(n)
for d in j["dialog"]:
    v = baca(AKAR / f"public/uji/{C}/{d['id']}.wav", 1)[:, 0]
    keras = v[np.abs(v) > .02]
    v *= .13 / np.sqrt((keras ** 2).mean())
    i = d["f"] * F
    e = min(len(v), n - i)
    w = v[:e, None]
    if d["id"] in jarak:
        q = jarak[d["id"]]
        w = jauhkan(np.repeat(w, 2, 1), np.interp(np.arange(e) / F, *zip(*q)) if isinstance(q, list) else q, SR)
    (narasi if siapa.get(d["id"]) == "narator" else ucap)[i:i + e] += w
    turun = np.maximum(turun, np.interp(np.arange(n), [i - .15 * SR, i, i + e, i + e + .4 * SR], [0, 1, 1, 0]))
sfx = baca(AKAR / f"public/audio/{C}.wav", 2)
sfx = np.pad(sfx, ((0, max(0, n - len(sfx))), (0, 0)))[:n]
# SFX ElevenLabs (public/uji/<cerita>/sfx, tidak ikut repo): nama, mulai, sampai (None = sekali main), dB saat hening, dB saat ada ucapan
TAMBAHAN = {
    "monyet": lambda: [("tebing", 0, akhir, 2, -5)] + [("tak", f / 30, None, 10, 5) for f in j["bunyi"]["tak"]] + [("monyet", f / 30, None, 7, 0) for f in j["bunyi"]["monyet"]] + [("kunci", f / 30, None, 9, 4) for f in j["bunyi"]["kunci"]] + [("dering", f / 30, None, 3, -4) for f in j["bunyi"]["dering"]],
    "macet": lambda: [("tol", a / 30, b / 30, -5, -12) for a, b in j["bunyi"]["macet"]] + [("klakson", f / 30, None, 2, -7) for f in j["bunyi"]["klakson"]] + [("sentak", f / 30, None, 1, -4) for f in j["bunyi"]["sentak"]] + [("alir", a / 30, b / 30, 0, -8) for a, b in j["bunyi"]["alir"]] + [("tol", a / 30, b / 30, -14, -18) for a, b in j["bunyi"]["jauh"]] + [("domino", f / 30, None, 12, 7) for f in j["bunyi"]["domino"]] + [("drone", a / 30, b / 30, -2, -9) for a, b in j["bunyi"]["drone"]] + [("tol", m0["toilet"], akhir, -14, -18)],
    "kaporit": lambda: [("kolam", a, b, -4, -11) for a, b in ((0, m0["jaga"]), (m0["siapa"], m0["kotor"]), (m0["naik"], m0["lemas"]), (m0["berjajar"], akhir))] + [("dalam", a / 30, b / 30, 4, -5) for a, b in j["bunyi"]["dalam"]] + [("bom", f / 30, None, 5, 2) for f in j["bunyi"]["bom"]] + [("bom", f / 30, None, -3, -6) for f in j["bunyi"]["semprot"]] + [("peluit", f / 30, None, 1, -5) for f in j["bunyi"]["peluit"]] + [("kabur", f / 30, None, 5, 0) for f in j["bunyi"]["kabur"]] + [("pancuran", a / 30, b / 30, 2, -7) for a, b in j["bunyi"]["pancuran"]],
    "petir": lambda: [("atap", 0, m0["petir"], -4, -10), ("atap", m0["terkirim"], akhir, -6, -12)] + [("petir", f / 30, None, 9 if i == 0 else 4, 3 if i == 0 else -9) for i, f in enumerate(j["bunyi"]["petir"])] + [("guntur", f / 30, None, 2, -5) for f in j["bunyi"]["guntur"]] + [("awan", a / 30, b / 30, 2, -6) for a, b in j["bunyi"]["awan"]] + [("statis", a / 30, b / 30, 2, -6) for a, b in j["bunyi"]["statis"]] + [("macet", f / 30, None, 5, 0) for f in j["bunyi"]["macet"]] + [("pintu", f / 30, None, 8, 2) for f in j["bunyi"]["pintu"]] + [("hujan", a / 30, b / 30, -2 if i == 0 else -7, -12) for i, (a, b) in enumerate(j["bunyi"]["hujan"])] + [("pesan", f / 30, None, 3, -2) for f in j["bunyi"]["pesan"]],
    "pesawat": lambda: [("kabin", 0, akhir, 3, -5)] + [("remuk", f / 30, None, 7, 2) for f in j["bunyi"]["remuk"]] + [("tangis", a / 30, b / 30, -5, -13) for a, b in j["bunyi"]["tangis"]] + [("ding", f / 30, None, 1, -3) for f in j["bunyi"]["ding"]] + [("uapbayi", f / 30, None, 10, 6) for f in j["bunyi"]["uapbayi"]] + [("uap", f / 30, None, 12, 8) for f in j["bunyi"]["uap"]] + [("uapramai", f / 30, None, 7, 2) for f in j["bunyi"]["ramai"]] + [("tawa", f / 30, None, 4, -5) for f in j["bunyi"]["tawa"]] + [("mendarat", f / 30, None, 7, 2) for f in j["bunyi"]["mendarat"]],
    "salju": lambda: [("lereng", 0, j["bunyi"]["mikro"][0] / 30, 2, -4), ("lereng", j["bunyi"]["mikro"][1] / 30, akhir, 2, -4)] + [("karet", f / 30, None, 4, -2) for f in j["bunyi"]["karet"]] + [("luncur", f / 30, None, 3, -1) for f in j["bunyi"]["luncur"]] + [("beku", f / 30, None, 5, 0) for f in j["bunyi"]["beku"] + j["bunyi"]["retak"]] + [("palang", f / 30, None, 5, 0) for f in j["bunyi"]["palang"]] + [("jatuh", f / 30, None, 7, 3) for f in j["bunyi"]["jatuh"]] + [("teh", f / 30, None, 4, -2) for f in j["bunyi"]["teh"]],
    "rel": lambda: [("siang", m0["datang"], m0["rem"], -2, -8), ("siang", m0["selamat"], akhir, -1, -6)] + [("kereta", a / 30, b / 30, [-3, 3][k], [-11, -5][k]) for a, b, k in j["bunyi"]["kereta"]] + [("klakson", f / 30, None, 0, -8) for f in j["bunyi"]["klakson"]] + [("rem", f / 30, None, 1, -8) for f in j["bunyi"]["rem"]] + [("brak", j["bunyi"]["brak"] / 30, None, 7, 4)] + [("starter", f / 30, None, 3, -4) for f in j["bunyi"]["starter"]] + [("duriannya", f / 30, None, 3, -4) for f in j["bunyi"]["durian"]],
    "lebah": lambda: [("siang", 0, akhir, -1, -7)] + [("lebah", a / 30, b / 30, [-10, -3, 2][k], [-16, -11, -8][k]) for a, b, k in j["bunyi"]["dengung"]] + [("cebur", j["bunyi"]["cebur"] / 30, None, 6, 2)] + [("pintu", f / 30, None, 5, 0) for f in j["bunyi"]["pintu"]],
    "wajan": lambda: [("siang", 0, m0["selam"], -3, -9), ("siang", m0["keluar"], akhir, -3, -9)] + [("api", a / 30, b / 30, -3, -11) for a, b in j["bunyi"]["api"]] + [("wus", f / 30, None, 5, 1) for f in j["bunyi"]["wus"]] + [("wus", j["bunyi"]["letus"] / 30, None, 6, 2), ("selam", j["bunyi"]["selam"][0] / 30, j["bunyi"]["selam"][1] / 30, 0, -7)] + [("goreng", a / 30, b / 30, 0, -8) for a, b in j["bunyi"]["goreng"]] + [("tutup", f / 30, None, 5, 0) for f in j["bunyi"]["tutup"]],
    "nomor": lambda: [("malam", 0, m0["t1"] - .3, -8, -14), ("malam", m0["j2"] - .2, m0["t2"] - .3, -8, -14), ("malam", m0["j4"] - .2, m0["t3"] - .9, -8, -14), ("malam", m1["t4"] + .9, m0["n6"] - .2, -8, -14), ("siang", m0["n6"] - .2, akhir, 2, -5)] + [("semprot", a / 30, b / 30, 2, -7) for a, b in j["bunyi"]["air"]] + [("pesan", f / 30, None, 4, 0) for f in j["bunyi"]["pesan"]] + [("kunci", f / 30, None, 3, -3) for f in j["bunyi"]["kunci"] + j["bunyi"]["rebah"]] + [("angin", f / 30, None, -4, -12) for f in j["bunyi"]["ban"]],
    "kepala": lambda: [("rumah", a / 30, b / 30, -4, -10) for a, b in j["bunyi"]["rumah"]] + [("goreng", a / 30, b / 30, 0, -9) for a, b in j["bunyi"]["goreng"]] + [("siang", m0["n3"] - .2, akhir, 0, -6)] + [("perut", f / 30, None, 8, 2) for f in j["bunyi"]["perut"]] + [("piring", f / 30, None, 2, -4) for f in j["bunyi"]["piring"]],
    "botak": lambda: [("hujan", a / 30, b / 30, -3, -11) for a, b in j["bunyi"]["hujan"]] + [("siang", a / 30, b / 30, 2, -5) for a, b in j["bunyi"]["siang"]] + [("cukur", a / 30, b / 30, 3, -5) for a, b in j["bunyi"]["cukur"]] + [("mbek", f / 30, None, 2, -4) for f in j["bunyi"]["mbek"]] + [("lonceng", j["bunyi"]["lonceng"] / 30, None, 2, -5), ("pintu", j["bunyi"]["pintu"] / 30, None, 7, 2)] + [("tawa", f / 30, None, 5, -2) for f in j["bunyi"]["tawa"]],
    "piring": lambda: [("siang", 0, m0["a1"] - .2, 4, -4), ("siang", m0["n5"] - .2, m0["n6"] - .2, 4, -4), ("malam", m0["n6"] - .2, m0["n10"] - .2, -4, -10), ("siang", m0["n10"] - .2, akhir, 4, -4)] + [("kambing", f / 30, None, 4, -3) for f in j["bunyi"]["mbek"]] + [("anakkambing", f / 30, None, 2, -4) for f in j["bunyi"]["anak"]] + [("kunci", f / 30, None, 7, 2) for f in j["bunyi"]["kunci"]] + [("piring", f / 30, None, 4, -2) for f in j["bunyi"]["piring"]],
    "joget": lambda: [("kantor", 0, m0["n5"] + 2, 2, -5), ("kantor", m0["n6"] - .2, m0["n7"] - .2, 2, -5), ("gumam", m0["n7"] - .2, m0["r8"] - .4, 8, -2), ("gumam", m0["n8"] - .2, m0["d1"] - .2, 7, -4)] + [("ketik", a / 30, b / 30, 4, -3) for a, b in j["bunyi"]["ketik"]] + [("klak", f / 30, None, 8, 3) for f in j["bunyi"]["padam"] + j["bunyi"]["nyala"]] + [("dangdut", a / 30, b / 30, -4, -13) for a, b in j["bunyi"]["dangdut"]] + [("tawa", f / 30, None, -4, -10) for f in j["bunyi"]["tawa"]],
    "sendok": lambda: [("malam", 0, m0["n3"] - .2, -6, -12), ("malam", m0["n4"], m0["n5"] - .2, -6, -12), ("siang", m0["n6"] - .2, m0["c10"] - .8, 4, -4), ("siang", m0["i3"] - .6, akhir, 4, -4)] + [("aduk", f / 30, None, 8, 1) for f in j["bunyi"]["aduk"] + j["bunyi"]["aduk2"]] + [("tepung", f / 30, None, 5, -1) for f in j["bunyi"]["tepung"]] + [("siram", f / 30, None, 8, 2) for f in j["bunyi"]["siram"]] + [("kunyah", f / 30, None, 7, 1) for f in j["bunyi"]["kunyah"]],
    "denda": lambda: [("malam", 0, akhir, 1, -3), ("gumam", m0["n2"], m0["r3"], 4, -5), ("gumam", m0["n13"], m0["r10"], 5, -4), ("tawa", m1["j6"] + .1, None, -1, -9)],
    "antrean": lambda: [("swalayan", 0, akhir, 3, -5), ("kaleng", m1["n7"] + 9 / 30, None, -4, -10)],
    "kondangan": lambda: [("aula", 0, j["dialog"][3]["f"] / 30, -4, -9), ("gumam", m0["n8"] - .4, m0["l6"], 5, -5)] + [("blitz", max(0, f / 30 - .44), None, 9, 6) for f in j["bunyi"]["blitz"]] + [("tawa", m0["n8"] + .6, None, -6, -12)],
    "ketukan": lambda: [("malam", 0, akhir, 0, -4)] + [("tok", f / 30, None, 5, 2) for f in j["bunyi"]["ketuk"]] + [("cuci", m0["n8"] + 3.1, m1["g8"] + .2, -1, -9), ("ayam", m0["n8"] + 1.7, None, -3, -8), ("tawa", m0["t3"] + 3.2, None, -10, -16)],
    "bintang": lambda: [("jalan", m0["n4"] - .2, m0["n5"] - .2, -6, -12), ("motor", m0["n4"] - .2, m0["n5"] - .2, -5, -13)] + [(f"cipak{i % 3 + 1}", f / 30, None, 9, 5) for i, f in enumerate(j["bunyi"]["cipak"])],
}
for nama, a, z, keras, lirih in TAMBAHAN.get(C, lambda: [])():
    p = AKAR / f"public/uji/{C}/sfx/{nama}.wav"
    if not p.exists():
        print("SFX tidak ada, dilewati:", p.name)
        continue
    v = baca(p, 2)
    if z is not None:
        L = int((z - a) * SR)
        v = np.tile(v, (L // len(v) + 1, 1))[:L] * np.interp(np.arange(L) / SR, [0, .6, z - a - .6, z - a], [0, 1, 1, 0])[:, None]
    i = int(a * SR)
    e = min(len(v), n - i)
    sfx[i:i + e] += v[:e] * db(keras + (lirih - keras) * turun[i:i + e])[:, None]
if "ruang" in j.get("bunyi", {}):
    ucap, sfx = (menurut_ruang(v, j["bunyi"]["ruang"], SR) for v in (ucap, sfx))
ucap += narasi
latar = sfx * .8 + musik * (db(-13 - 7 * turun))[:, None]
if "redam" in j.get("bunyi", {}):
    # Telinga tersumbat: bunyi sekitar tinggal dengung rendah, ucapan tokoh sedikit redup, lalu kembali seketika
    def rendah(v, potong):
        q = np.fft.rfft(v, axis=0)
        return np.fft.irfft(q / np.sqrt(1 + (np.fft.rfftfreq(len(v), 1 / SR) / potong) ** 6)[:, None], len(v), axis=0)
    a, b = (f / 30 for f in j["bunyi"]["redam"])
    k = np.interp(np.arange(n) / SR, [a, a + 2.4, b - .02, b], [0, 1, 1, 0])[:, None]
    latar = latar * (1 - k) + rendah(latar, 420) * k * 1.25
    ucap = ucap * (1 - .5 * k) + rendah(ucap, 1500) * .5 * k
x = ucap + latar
x[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
o = AKAR / f"out/{C}"
o.mkdir(parents=True, exist_ok=True)
with wave.open(str(o / "mentah.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x * .6, -1, 1) * 32767).astype("<i2").tobytes())
u = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(o / "mentah.wav"), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
q = json.loads(u[u.rindex("{"):])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(o / "mentah.wav"), "-af", f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={q['input_i']}:measured_TP={q['input_tp']}:measured_LRA={q['input_lra']}:measured_thresh={q['input_thresh']}:offset={q['target_offset']}", "-ar", str(SR), str(o / "suara.wav")], check=True)
r = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)
bicara = turun > .99
print(f"total {akhir:.1f} dtk; saat berdialog: ucapan {r(ucap[bicara]):.1f} dB, bunyi lain {r((x - ucap)[bicara]):.1f} dB; mentah {q['input_i']} LUFS")
