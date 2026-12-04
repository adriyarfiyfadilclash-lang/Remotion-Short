"""Membangun src/serial/episode3.json (KOTA ZOMBIE Part 3: "Tangan yang Dingin").

Aturan penataan supaya gambar jelas:
- Kamera dihitung otomatis (fungsi `bingkai`) supaya SEMUA tokoh yang dibingkai terlihat utuh dari kepala sampai kaki,
  di area atas layar (bawah layar untuk teks). Tidak ada lagi shot yang cuma wajah.
- Tokoh yang ada di lokasi tetap tampil walau tidak bicara, dan menghadap ke lawan bicaranya.
- Posisi tokoh tetap dari adegan ke adegan dan berjarak cukup supaya tidak saling tembus.
- Tokoh yang berjalan selalu menghadap arah jalannya (diatur mesin, `hadap` tidak dipakai saat bergerak).

Penyutradaraan (pass animasi profesional):
- Tiap adegan bisa terdiri dari beberapa shot (`shot`): wide/establishing, medium, close-up, over-the-shoulder,
  reaction shot, low/high angle, tracking. Potongan hanya dipakai bila ada alasannya (reaksi, informasi baru, ketegangan).
- Jeda dramatis sebelum kalimat penting (`suaraDetik`), reaksi tokoh lewat `ganti` (ekspresi berubah di tengah adegan).
- Gerak mulut mengikuti keras-lembut suara (`mulut`: amplop per frame dari file suara).
- SFX langkah kaki & kepakan sayap dibuat otomatis dari gerak tokoh; angin malam sebagai suasana.

Durasi tiap adegan otomatis menyesuaikan panjang suara di public/suara/episode3/.
Pemakaian: python3 scripts/episode3.py
"""
import json
import math
import os
import wave

import numpy as np

from kamera import bingkai

SUARA = "public/suara/episode3"
Y = 8  # tinggi lantai atap


def durasi_suara(id_):
    p = f"{SUARA}/{id_}.wav"
    if not os.path.exists(p):
        return 0
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


def arah(a, b):
    """Sudut hadap (derajat) dari titik a ke titik b."""
    return round(math.degrees(math.atan2(b[0] - a[0], b[1] - a[1])))


def aktor(tokoh, pos, aksi="diam", ekspresi="datar", hadap=None, y=Y, **kw):
    a = {"tokoh": tokoh, "dari": [pos[0], pos[1]], "aksi": aksi, "ekspresi": ekspresi, "y": y}
    if hadap is not None:
        a["hadap"] = hadap
    a.update(kw)
    return a


# ---------- Posisi tetap ----------
# Atap Raka (platform x=-10, z=2)
R1_RAKA, R1_MOCHI = (-7.8, 1.6), (-8.6, 0.0)
# Atap Nara (platform x=10, z=-2; lantai x 6.8..13.2, z -5.7..1.7)
RAKA, MOCHI, NARA = (8.4, 0.2), (7.3, -2.6), (12.0, -1.2)
KELABU, Y_KOTAK = (11.8, -4.2), 9.2  # bertengger di kotak atap
TANDON, DODI = (8.2, -4.4), (10.2, -2.9)
# Atap ketiga (platform x=10, z=-16), disambung papan di x=10
R3_RAKA, R3_DODI, R3_NARA, R3_MOCHI = (8.8, -14.8), (10.5, -14.0), (8.6, -16.6), (11.6, -13.0)
R3_KELABU = (11.8, -18.2)

ZOMBIE_JALAN = [
    aktor("zombie1", (-1.5, -4), "zombie", "zombie", y=0, ke=[-1.2, -1]),
    aktor("zombie2", (1.5, -7), "zombie", "zombie", y=0, ke=[1.2, -4]),
    aktor("pakrt", (0, -10), "zombie", "zombie", y=0, ke=[0, -7]),
]

A = []


def amplop(id_, fps=30):
    """Keras-lembut suara per frame (digit 0-9) untuk menggerakkan mulut tokoh yang bicara."""
    with wave.open(f"{SUARA}/{id_}.wav") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32767
    n = sr // fps
    rms = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n + 1, n)])
    rms = rms / (np.percentile(rms, 97) or 1)
    # Buka cepat, tutup sedikit lebih lambat (lebih alami)
    hasil, v = [], 0.0
    for r in rms:
        v = r if r > v else v * 0.35 + r * 0.65
        hasil.append(v)
    return "".join(str(int(min(9, max(0, round((q - 0.08) / 0.92 * 9))))) for q in hasil)


def langkah(akt_, jeda=0.34):
    """SFX langkah kaki untuk tokoh yang berjalan (selama tunda..selesai)."""
    hasil = []
    for a in akt_:
        if a["aksi"] in ("jalan", "lari") and "ke" in a:
            t, j = a.get("tunda", 0) + 0.15, 0
            akhir = a.get("selesai", 99) - 0.1
            while t < akhir:
                hasil.append({"detik": round(t, 2), "jenis": "langkah" if j % 2 == 0 else "langkah2"})
                t += jeda * (0.6 if a["aksi"] == "lari" else 1)
                j += 1
    return hasil


def kepak(a, dari=0.0, sampai=None, jeda=0.3):
    t, hasil = a.get("tunda", 0) + dari, []
    sampai = sampai if sampai is not None else a.get("selesai", 3)
    while t < sampai:
        hasil.append({"detik": round(t, 2), "jenis": "kepak"})
        t += jeda
    return hasil


# Benda yang bisa menghalangi kamera: (x, z, jari-jari, y bawah, y atas)
HALANGAN = [(11.8, -4.2, 0.75, 7.5, 9.2), (-11.8, -0.2, 0.75, 7.5, 9.2), (11.8, -18.2, 0.75, 7.5, 9.2),
            (8.2, -4.4, 1.15, 8.0, 11.5)]
PLATFORM = [(-10, 2), (10, -2), (10, -16)]


def _kotak_layar(cam, lihat, cx, cz, r, ya, yb):
    from kamera import _proyeksi
    T = np.array([(cx + dx, yy, cz + dz) for dx in (-r, r) for dz in (-r, r) for yy in (ya, yb)], float)
    xs, ys, zc = _proyeksi(T, np.array(cam, float), np.array(lihat, float))
    return xs.min(), xs.max(), ys.min(), ys.max(), zc.min()


def _terhalang(k, target, semua):
    """True bila tokoh target tertutup (di layar) oleh tokoh lain/benda yang lebih dekat ke kamera, atau gedung."""
    from kamera import UKURAN, UKURAN_ORANG
    lw, h = UKURAN.get(target["tokoh"], UKURAN_ORANG)
    y0 = target.get("y", Y)
    # Kotak tempat target berdiri tidak dihitung sebagai penghalang
    benda = [(ox, oz, r, ya, yb) for ox, oz, r, ya, yb in HALANGAN
             if (ox - target["dari"][0]) ** 2 + (oz - target["dari"][1]) ** 2 > 1.0]
    for o in semua:
        if o is target:
            continue
        ow, oh = UKURAN.get(o["tokoh"], UKURAN_ORANG)
        for px, pz in {tuple(o["dari"]), tuple(o.get("ke", o["dari"]))}:
            benda.append((px, pz, ow, o.get("y", Y), o.get("y", Y) + oh))
    cam = k["dari"]
    if any(abs(cam[0] - px) < 3.4 and abs(cam[2] - pz) < 3.9 and cam[1] < 8.2 for px, pz in PLATFORM):
        return True
    for ujung in {tuple(target["dari"]), tuple(target.get("ke", target["dari"]))}:
        x0, x1, y0s, y1, zt = _kotak_layar(cam, k["lihat"], ujung[0], ujung[1], lw * 0.8, y0 + h * 0.3, y0 + h)
        luas = (x1 - x0) * (y1 - y0s)
        for ox, oz, r, ya, yb in benda:
            a0, a1, b0, b1, zo = _kotak_layar(cam, k["lihat"], ox, oz, r, ya, yb)
            if zo >= zt or zo <= 0.2:
                if zo <= 0.2 and zo > -r:  # benda menempel di kamera
                    return True
                continue
            irisan = max(0, min(x1, a1) - max(x0, a0)) * max(0, min(y1, b1) - max(y0s, b0))
            if irisan > 0.12 * luas:
                return True
            # Benda besar di latar depan yang memenuhi layar bagian bawah/samping
            if zo < 3 and max(0, min(1, a1) - max(-1, a0)) * max(0, min(1, b1) - max(-1, b0)) > 0.15:
                return True
    return False


def depan(a, sisi=0, semua=(), miring=6, **kw):
    """Kamera di depan tokoh `a` (sisi = geser sudut, derajat) untuk medium/close-up/reaction shot.
    Sudut digeser otomatis bila pandangan tertutup tokoh lain, tandon/kotak, atau gedung."""
    dasar = a.get("hadap", 0) + sisi
    # Utamakan geser ke samping dulu; kamera tinggi (wajah jadi tak terlihat) hanya sebagai pilihan terakhir
    for off, tm in [(o, t) for t in (0, 6) for o in (0, 15, -15, 30, -30, 45, -45, 60, -60, 80, -80)] + \
                   [(o, t) for t in (12, 18) for o in (0, 20, -20, 40, -40, 60, -60)]:
        if True:
            k = bingkai([a], dasar + off, miring=miring + tm, **kw)
            lantai = Y if a.get("y", Y) >= Y else a.get("y", 0)
            if k["dari"][1] < lantai + 1.3 or k["ke"][1] < lantai + 1.3:
                continue
            if not _terhalang(k, a, semua) and not _terhalang(k | {"dari": k["ke"]}, a, semua):
                return k
    print("PERINGATAN: shot terhalang untuk", a["tokoh"], "di adegan ke-", len(A) + 1)
    return bingkai([a], dasar, miring=miring + 16, **kw)


# Low angle pada Kelabu di atas kotak: kamera di celah antara Nara & Dodi, menatap ke atas
KELABU_LOW = {"dari": [10.25, 9.15, -1.3], "ke": [10.4, 9.2, -1.6], "lihat": [11.8, 10.35, -4.2]}


def LEBAR(akt_):
    """Shot lebar rombongan di atap Nara, selalu dari sisi yang sama (arah kota) supaya arah layar konsisten."""
    return bingkai([x for x in akt_ if x.get("y", Y) >= Y - 0.5], -30, miring=18, dorong=0.05)


def cari(akt_, nama):
    return next(x for x in akt_ if x["tokoh"] == nama)


# Narasi pembawa cerita setelah dialog tiap adegan (suara: public/suara/episode3/narasi-<id>.wav)
NARASI = {}  # diisi di bawah
JEDA_NARASI = 0.35


def mulai_narasi(id_, suara_detik=0.1):
    """Detik mulai narasi pembawa cerita: sesudah dialog selesai + jeda singkat."""
    return round(suara_detik + durasi_suara(id_) + JEDA_NARASI, 1)


def adegan(id_, detik, kamera, aktor_, teks=None, pembicara=None, sfx=None, musik="misteri", ekor=0.45, **kw):
    """Shot dengan "detik" berupa teks "n+X" dimulai X detik setelah narasi mulai."""
    a = {"id": id_, "detik": detik, "latar": kw.pop("latar", "atap"), "waktu": kw.pop("waktu", "malam"), "musik": musik,
         "kamera": kamera, "aktor": aktor_, "sfx": sfx or []}
    if teks:
        a["teks"] = teks
        a["pembicara"] = pembicara or ""
    sid = kw.pop("sid", id_)  # file suara dialog (bisa memakai ulang suara lama)
    nid = kw.pop("nid", f"narasi-{id_}")  # file suara narasi
    a.update(kw)
    d = durasi_suara(sid)
    if d:
        a["suara"] = f"suara/episode3/{sid}.wav"
        a["detik"] = max(detik, round(d + a.get("suaraDetik", 0.1) + 0.7, 1))
        if any(x.get("bicara") for x in aktor_):
            a["mulut"] = amplop(sid)
    dn = durasi_suara(nid)
    if id_ in NARASI and dn:
        m = mulai_narasi(sid, a.get("suaraDetik", 0.1))
        a["narasi"] = {"teks": NARASI[id_], "detik": m, "suara": f"suara/episode3/{nid}.wav"}
        a["detik"] = round(m + dn + ekor, 1)
    for sh in a.get("shot", []):
        if isinstance(sh["detik"], str):
            sh["detik"] = round(a["narasi"]["detik"] + float(sh["detik"][1:] or 0), 2) if "narasi" in a else None
    a["shot"] = [sh for sh in a.get("shot", []) if sh["detik"] is not None and sh["detik"] < a["detik"] - 0.3]
    if not a["shot"]:
        a.pop("shot")
    A.append(a)
    return a


def grup(*daftar, bicara=None, ekspresi=None, aksi=None):
    """Aktor di atap Nara. Pendengar menghadap tokoh yang bicara; yang bicara menghadap para pendengarnya."""
    pos = {"raka": RAKA, "mochi": MOCHI, "nara": NARA, "kelabu": KELABU, "dodi": DODI}
    ekspresi, aksi = ekspresi or {}, aksi or {}
    hasil = []
    for t in daftar:
        p = pos[t]
        if bicara and t != bicara:
            target = pos[bicara]
        else:
            lain = [pos[o] for o in daftar if o != t and o != "kelabu"] or [RAKA]
            target = (sum(q[0] for q in lain) / len(lain), sum(q[1] for q in lain) / len(lain))
        kw = {"y": Y_KOTAK} if t == "kelabu" else {}
        hasil.append(aktor(t, p, aksi.get(t, "diam"), ekspresi.get(t, "datar"), arah(p, target), bicara=(t == bicara), **kw))
    return hasil


def pilih(akt, *nama):
    return [x for x in akt if x["tokoh"] in nama]


NARASI.update({
    "pembuka": "Malam itu, terdengar suara dari *dalam tandon air.* Kami semua langsung *terdiam.*",
    "buka-tandon": "Nara mendekat pelan-pelan... lalu *membuka tutupnya.*",
    "dodi-keluar": "Ternyata, kami *bukan satu-satunya* yang selamat.",
    "kenal-dodi": "Wajahnya *pucat.* Dia pasti ketakutan *sendirian* di sana.",
    "roti": "Dodi menerima roti itu... tapi *tidak langsung memakannya.*",
    "roti-jawab": "Dia bilang dia lapar. Tapi rotinya... *tidak dia sentuh sama sekali.*",
    "mochi-curiga": "Mochi terus menatap Dodi. *Ada yang aneh* dengannya.",
    "zombie-berkumpul": "Dari bawah, para zombie mulai *memanjat dinding.*",
    "rumah-sakit": "Jauh di sana, lampu rumah sakit *masih menyala.*",
    "ibu": "Ibu... semoga Ibu *masih ada di sana.*",
    "dodi-tergelincir": "Papan itu bergoyang, dan Dodi *hampir jatuh!*",
    "tangan-dingin": "Dia *tidak menjawab* pertanyaanku.",
    "jalan-lagi": "Kami kembali berjalan menuju rumah sakit. Mochi berjalan *paling belakang.*",
    "mata-dodi": "Tidak ada yang melihatnya... *kecuali Mochi.*",
})


def m_n(sid, sd=0.1):
    """Detik mulai narasi bila dialognya memakai file suara `sid`."""
    return round(sd + durasi_suara(sid) + JEDA_NARASI, 1)


def hadapkan(akt_, target, kecuali=()):
    for x in akt_:
        if x["tokoh"] not in kecuali:
            x["hadap"] = arah(x["dari"], target)


TANDON_ATAS = (TANDON[0], 10.2, TANDON[1])
TUTUP = (TANDON[0], 11.4, TANDON[1])

# ---------- Babak 1: Suara dari tandon ----------
GEDOR = [1.9, 2.25, 2.65]
akt = grup("raka", "mochi", "nara", "kelabu", ekspresi={"raka": "kaget", "nara": "kaget", "mochi": "curiga", "kelabu": "sakti"})
hadapkan(akt, TANDON)
cari(akt, "raka")["ganti"] = {"detik": m_n("suara-tandon", 2.0), "ekspresi": "takut"}
for x in akt:
    if x["tokoh"] in ("nara", "mochi"):
        x["ganti"] = {"detik": 1.9, "ekspresi": "kaget" if x["tokoh"] == "nara" else "curiga"}
adegan("pembuka", 4, {"dari": [0, 22, 20], "ke": [2, 19, 14], "lihat": [6, 6, -6]}, akt + ZOMBIE_JALAN,
       sid="suara-tandon", nid="narasi-pembuka", suaraDetik=2.0, ekor=1.3,
       judul="KOTA ZOMBIE\n*PART 3*", teks="WOI! Ada orang?! *Tolongin aku dong!*", pembicara="???",
       tandon=True, tandonGoyang=GEDOR, transisi="gelap", musik="misteri",
       sfx=[{"detik": t, "jenis": "gedor"} for t in GEDOR] + [{"detik": 0, "jenis": "hit"}],
       # Semua terdiam: kamera pelan mendorong ke arah tandon dari belakang rombongan
       # Establishing kota malam -> rombongan tersentak oleh gedoran -> semua terdiam, kamera mendorong ke tandon
       shot=[{"detik": 1.8, "kamera": bingkai(akt, 30, miring=14, tambah=[TANDON_ATAS], dorong=0.05)},
             {"detik": "n", "kamera": {"dari": [5.4, 11.6, 3.4], "ke": [4.4, 11.0, 0.2], "lihat": [8.2, 10.0, -4.4]}}])

# Nara meminta semua mundur, lalu mendekat dan membuka tutup tandon perlahan
NARA_T = (9.7, -3.0)  # posisi Nara di samping tandon
n_buka = m_n("buka-tandon")
nara_jalan = aktor("nara", NARA, "jalan", "datar", ke=list(NARA_T), tunda=n_buka, selesai=n_buka + 1.6,
                   hadap=arah(NARA_T, TANDON), bicara=True)
akt = grup("raka", "mochi", "kelabu", ekspresi={"raka": "takut", "mochi": "curiga", "kelabu": "sakti"})
hadapkan(akt, TANDON)
akt.insert(0, nara_jalan)
BUKA = round(n_buka + 2.1, 2)
adegan("buka-tandon", 5, depan(aktor("nara", NARA, hadap=arah(NARA, RAKA)), semua=[x for x in akt if x is not nara_jalan], sisi=-15, miring=8, badan=0.7, dorong=0.05),
       akt, teks="Semua mundur. *Biar aku yang buka.*", pembicara="NARA", tandon=True, tandonBuka=BUKA, ekor=2.0,
       sfx=langkah([nara_jalan]) + [{"detik": BUKA, "jenis": "tick"}, {"detik": BUKA + 1.0, "jenis": "gelembung"}], musik="misteri",
       # Nara melangkah ke tandon -> close-up tutup yang terbuka perlahan (bunyi gerakan dari dalam)
       shot=[{"detik": "n", "kamera": bingkai([nara_jalan | {"dari": list(NARA_T)}], 60, miring=14, tambah=[TUTUP, (NARA[0], Y, NARA[1])])},
             {"detik": BUKA - 0.2, "kamera": {"dari": [3.4, 12.7, -1.2], "ke": [4.2, 12.4, -1.9], "lihat": [8.2, 11.2, -4.4]}}])

# Dodi menyembul dari dalam tandon
dodi_naik = aktor("dodi", TANDON, "panik", "kaget", arah(TANDON, RAKA), y=7.0, yKe=9.6, tunda=0.15, selesai=0.7, bicara=True)
dodi_naik["ganti"] = {"detik": 1.0, "ekspresi": "senang"}
nara_mundur = aktor("nara", NARA_T, "jalan", "kaget", ke=list(NARA), tunda=0.25, selesai=1.5, hadap=arah(NARA, TANDON))
akt = grup("raka", "mochi", "kelabu", ekspresi={"raka": "kaget", "mochi": "curiga", "kelabu": "sakti"})
hadapkan(akt, TANDON)
akt += [nara_mundur, dodi_naik]
adegan("dodi-keluar", 4, depan(dodi_naik | {"y": 9.6}, semua=[x for x in akt if x is not dodi_naik and x is not nara_mundur] + [nara_mundur | {"dari": list(NARA)}], sisi=20, miring=4, badan=0.65, dorong=0.04),
       akt, nid="dodi-muncul", teks="Aaah! *Akhirnya ada orang!*", pembicara="DODI", tandon=True, tandonBuka=True, transisi="potong",
       sfx=[{"detik": 0, "jenis": "gelembung"}, {"detik": 0.2, "jenis": "pop"}] + langkah([nara_mundur]), musik="santai",
       shot=[{"detik": "n", "kamera": bingkai(akt[:2] + [nara_mundur | {"dari": list(NARA)}, dodi_naik | {"y": 9.6}], 25, miring=12)}])

# Raka mengenali Dodi: tersentak mundur, lalu mendekat untuk memastikan
dodi_turun = aktor("dodi", TANDON, "lompatJauh", "senang", y=9.6, yKe=Y, ke=list(DODI), selesai=1.5, hadap=arah(DODI, RAKA))
RAKA2 = (9.3, 0.0)
d_kenal = durasi_suara("kenal-dodi")
raka_dekat = aktor("raka", RAKA, "jalan", "datar", ke=list(RAKA2), tunda=round(1.8 + d_kenal + 0.1, 2),
                   selesai=round(1.8 + d_kenal + 1.0, 2), hadap=arah(RAKA2, DODI), bicara=True)
raka_dekat["ganti"] = {"detik": 1.5, "ekspresi": "kaget"}
n_kenal = m_n("kenal-dodi", 1.8)
dodi_turun["ganti"] = {"detik": n_kenal + 1.4, "ekspresi": "datar"}   # sesaat ekspresinya janggal...
dodi_turun["ganti2"] = {"detik": n_kenal + 2.2, "ekspresi": "senang"}  # ...lalu tersenyum lagi
akt = [raka_dekat, dodi_turun] + grup("mochi", "nara", "kelabu", ekspresi={"mochi": "curiga", "nara": "datar", "kelabu": "sakti"})
hadapkan(akt[2:], DODI, kecuali=("kelabu",))
adegan("kenal-dodi", 5, depan(raka_dekat | {"dari": list(RAKA), "hadap": arah(RAKA, DODI)}, semua=[dodi_turun | {"dari": list(DODI), "y": Y}] + akt[2:], sisi=25, miring=8, badan=0.75, dorong=0.05),
       akt, teks="Dodi?! Kamu kan *teman sekelasku!*", pembicara="RAKA", tandon=True, tandonBuka=True, suaraDetik=1.8,
       sfx=[{"detik": 1.3, "jenis": "pop"}, {"detik": 1.5, "jenis": "hit"}] + langkah([raka_dekat]), musik="santai", ekor=1.2,
       # Close-up Dodi: senyum lega, sesaat janggal
       shot=[{"detik": "n", "kamera": depan(aktor("dodi", DODI, hadap=arah(DODI, RAKA2)), semua=[raka_dekat | {"dari": list(RAKA2)}] + akt[2:], sisi=-15, miring=6, badan=0.6, dorong=0.05)}])

RAKA = RAKA2  # Raka kini berdiri lebih dekat ke Dodi
# Dodi bercerita: penonton dibuat kasihan dulu
akt = grup("dodi", "raka", "mochi", "nara", "kelabu", bicara="dodi", ekspresi={"dodi": "sedih", "raka": "sedih", "mochi": "curiga"})
adegan("dodi-lapar", 5, depan(cari(akt, "dodi"), semua=akt, sisi=0, miring=10, badan=0.75, dorong=0.06), akt,
       teks="Aku ngumpet di tandon dari kemarin. *Lapar banget,* sumpah!", pembicara="DODI", tandon=True, tandonBuka=True,
       musik="santai", shot=[{"detik": "n", "kamera": bingkai(pilih(akt, "dodi", "raka", "mochi", "nara"), 30, miring=12)}])

# ---------- Babak 2: Roti yang tidak dimakan ----------
n_roti = m_n("roti")
akt = grup("nara", "dodi", "raka", "mochi", "kelabu", bicara="nara", aksi={"nara": "tunjuk"},
           ekspresi={"nara": "senang", "dodi": "senang", "mochi": "curiga"})
cari(akt, "nara").update(pegang="roti", pegangDetik=[0, n_roti - 0.1])
cari(akt, "nara")["ganti"] = {"detik": n_roti - 0.1, "ekspresi": "senang", "aksi": "diam"}
cari(akt, "dodi").update(pegang="roti", pegangDetik=[n_roti - 0.1, 99], hadap=arah(DODI, NARA))
cari(akt, "dodi")["ganti"] = {"detik": n_roti - 0.1, "ekspresi": "datar", "aksi": "lihatTangan"}
adegan("roti", 5, depan(cari(akt, "nara"), semua=akt, sisi=-25, miring=10, badan=0.8, dorong=0.06), akt,
       teks="Nih, makan dulu. *Pelan-pelan,* ya.", pembicara="NARA", tandon=True, tandonBuka=True, musik="santai",
       sfx=[{"detik": 0, "jenis": "ding"}], ekor=0.6,
       shot=[{"detik": "n", "kamera": depan(cari(akt, "dodi"), semua=akt, sisi=0, miring=24, badan=0.7, dorong=0.06)}])
ROTI_KAMERA = None  # close-up roti di tangan Dodi (dihitung dari posisi tangan)
akt = grup("raka", "dodi", "mochi", "nara", "kelabu", bicara="raka", ekspresi={"raka": "curiga", "dodi": "datar", "mochi": "curiga"},
           aksi={"dodi": "lihatTangan"})
cari(akt, "dodi").update(pegang="roti", hadap=30)
hd = math.radians(cari(akt, "dodi")["hadap"])
tangan = (DODI[0] + math.sin(hd) * 0.9, Y + 1.9, DODI[1] + math.cos(hd) * 0.9)
ROTI_KAMERA = depan(cari(akt, "dodi"), semua=akt, sisi=0, miring=30, badan=0.7, dorong=0.06)  # roti di tangan Dodi
d_tanya = durasi_suara("roti-tanya")
adegan("roti-tanya", 4, ROTI_KAMERA, akt, teks="Kok *nggak dimakan,* Dodi?", pembicara="RAKA", tandon=True, tandonBuka=True,
       suaraDetik=2.2, musik="misteri",
       # Roti masih utuh (1 detik hening) -> Raka bertanya
       shot=[{"detik": 2.1, "kamera": depan(cari(akt, "raka"), semua=akt, sisi=15, miring=8, badan=0.65, dorong=0.05)}])
akt = grup("dodi", "raka", "mochi", "nara", "kelabu", bicara="dodi", ekspresi={"dodi": "senang", "raka": "curiga", "mochi": "curiga"})
cari(akt, "dodi").update(pegang="roti", hadap=30)
cari(akt, "dodi")["ganti"] = {"detik": 0.1, "ekspresi": "datar"}
cari(akt, "dodi")["ganti2"] = {"detik": 0.9, "ekspresi": "senang"}  # senyum dipaksakan
adegan("roti-jawab", 5, depan(cari(akt, "dodi"), semua=akt, sisi=-15, miring=10, badan=0.65, dorong=0.05), akt,
       teks="Eh... nanti aja. Perutku lagi... *aneh.*", pembicara="DODI", tandon=True, tandonBuka=True, musik="misteri", ekor=1.4,
       sfx=[{"detik": m_n("roti-jawab"), "jenis": "detak"}],
       shot=[{"detik": "n", "kamera": ROTI_KAMERA}])

akt = grup("mochi", "raka", "dodi", "nara", "kelabu", bicara="mochi", ekspresi={"mochi": "curiga", "dodi": "senang"})
cari(akt, "mochi")["hadap"] = arah(MOCHI, DODI)
cari(akt, "dodi").update(hadap=arah(DODI, NARA), pegang="roti")
# Mochi (kecil) dari depan-kiri, kamera rendah di celah antara Raka & Dodi
adegan("mochi-curiga", 5, {"dari": [6.6, 12.0, 4.4], "ke": [6.7, 11.8, 3.8], "lihat": [8.2, 8.9, -2.7], "guncang": 0.04},  # profil Mochi menatap Dodi
       akt, teks="Dia nggak punya penjaga... tapi kenapa dia *nggak berubah?*", pembicara="MOCHI", tandon=True, tandonBuka=True,
       suaraDetik=0.4, sfx=[{"detik": 0, "jenis": "riser"}, {"detik": m_n("mochi-curiga", 0.4), "jenis": "zap"}], musik="tegang", ekor=1.0,
       # Reaction shot: Dodi tersenyum, tidak sadar sedang dicurigai
       shot=[{"detik": "n", "kamera": depan(cari(akt, "dodi"), semua=akt, sisi=-20, miring=4, badan=0.55, dorong=0.06)}])

# ---------- Babak 3: Kabur ke rumah sakit ----------
akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="kelabu", ekspresi={"raka": "takut", "nara": "takut", "dodi": "takut"})
zombie_naik = [aktor("zombie1", (3, -1), "zombie", "zombie", y=0, ke=[5.5, -1.5]),
               aktor("zombie2", (2, -4), "zombie", "zombie", y=0, ke=[5.6, -3.5]),
               aktor("pakrt", (1, -7), "zombie", "zombie", y=0, ke=[5.4, -5.5]),
               aktor("zombie3", (0, 2), "zombie", "zombie", y=0, ke=[5.5, 1])]
# Low angle ke Kelabu di atas kotak, dari celah antara Nara & Dodi
adegan("zombie-berkumpul", 5, bingkai([cari(akt, "kelabu")], -20, miring=36, badan=1.0, dorong=0.04),  # Kelabu dari depan-atas
       akt + zombie_naik, teks="Mereka mencium bau kita. Kita harus pergi *sebelum tengah malam.*", pembicara="KELABU",
       tandon=True, tandonBuka=True, transisi="kilat",
       sfx=[{"detik": 0, "jenis": "gerombolan"}, {"detik": 1.5, "jenis": "erang2"}], musik="tegang", ekor=1.3,
       shot=[{"detik": "n", "kamera": bingkai(akt, 60, miring=30, tambah=[(4.5, 0.5, -1.5), (4.5, 0.5, 1.5)]) | {"guncang": 0.15}}])
akt = grup("raka", "mochi", "nara", "dodi", "kelabu", bicara="nara", aksi={"nara": "tunjuk"})
hadapkan(akt, (-6, -62))
adegan("rumah-sakit", 5, depan(cari(akt, "nara"), semua=akt, sisi=-20, miring=8, badan=0.75, dorong=0.05), akt,
       teks="Ada tempat aman. *Rumah sakit kota,* di seberang jembatan.", pembicara="NARA", tandon=True, tandonBuka=True,
       shot=[{"detik": "n", "kamera": {"dari": [12, 13.5, -6], "ke": [10.5, 13.2, -12], "lihat": [-6, 9, -62]}}])
akt = grup("raka", "nara", "mochi", "dodi", "kelabu", bicara="raka", ekspresi={"raka": "sedih", "nara": "datar"})
adegan("ibu", 4, depan(cari(akt, "raka"), semua=akt, sisi=20, miring=6, badan=0.6, dorong=0.14), akt,
       teks="Rumah sakit... *Ibu kerja di sana!*", pembicara="RAKA", suaraDetik=0.3, sfx=[{"detik": 0, "jenis": "ding"}],
       tandon=True, tandonBuka=True, ekor=1.0)

DODI_P, RAKA_P = (10, -8.3), (10, -10.4)
MENYEBERANG_NARA, MENYEBERANG_MOCHI = (10, -15.6), (10, -13.6)  # titik tiba di atap ketiga
akt = [aktor("nara", (10, -4.6), "jalan", "takut", ke=list(MENYEBERANG_NARA), selesai=4.6, seimbang=True),
       aktor("raka", (10, -3.0), "jalan", "takut", ke=list(RAKA_P), tunda=0.8, selesai=5.2, seimbang=True, hadap=0),
       aktor("mochi", (10, -1.6), "jalan", "datar", ke=list(MENYEBERANG_MOCHI), tunda=1.6, selesai=6.0),
       aktor("dodi", (10, -0.2), "jalan", "takut", ke=list(DODI_P), tunda=6.4, selesai=12.2, seimbang=True),
       aktor("kelabu", KELABU, "terbang", "sakti", y=Y_KOTAK, yKe=Y_KOTAK, ke=list(R3_KELABU), tunda=0.5, selesai=4.5)]
lacak = {"dari": [25, 15.5, -3], "lihat": [10, 9.2, -7.5]}
TAPAK = [0.3, 1.1, 1.9, 6.6, 8.4, 10.2, 11.8]  # papan terhentak tiap ada yang menginjak
adegan("menyeberang", 13, {"dari": lacak["dari"], "ke": [25, 15.3, -6], "lihat": lacak["lihat"], "lihatKe": [10, 9.2, -9.7]}, akt,
       teks="Kami menyeberang satu per satu. *Jangan lihat ke bawah.*", papan=True, papanGoyang=TAPAK, musik="tegang",
       teksSampai=round(durasi_suara("menyeberang") + 0.8, 1),
       sfx=[{"detik": t, "jenis": "tick"} for t in TAPAK] + langkah(akt[:2], 0.45) + langkah(akt[2:3], 0.24) + langkah(akt[3:4], 0.5)
           + kepak(akt[4], 0, 1.6, 0.35),
       # Wide tracking -> POV ke bawah ("jangan lihat ke bawah") -> giliran Dodi: tracking dekat dari samping
       shot=[{"detik": 2.3, "kamera": {"dari": [24, 22, -2], "ke": [23.2, 22.6, -4.5], "lihat": [10, 2.5, -10.5], "lihatKe": [10, 4, -12.5]}},
             {"detik": 6.2, "kamera": {"dari": [17.5, 13.6, -17.5], "ke": [17.0, 13.2, -15.5], "lihat": [10, 9.0, -1.2], "lihatKe": [10, 9.0, -7.6]}}])

# Dodi goyah -> tergelincir; Raka menangkap tangannya
akt = [aktor("dodi", DODI_P, "goyah", "takut", 180, ganti={"detik": 1.4, "ekspresi": "takut", "aksi": "tergelincir"}),
       aktor("raka", RAKA_P, "diam", "takut", 0, bicara=True, ganti={"detik": 1.4, "ekspresi": "kaget", "aksi": "panik"}),
       aktor("nara", MENYEBERANG_NARA, "diam", "takut", arah(MENYEBERANG_NARA, (10, -9))),
       aktor("mochi", MENYEBERANG_MOCHI, "diam", "datar", arah(MENYEBERANG_MOCHI, (10, -9))),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, (10, -9)), y=Y_KOTAK)]
akt[1]["ganti2"] = {"detik": 2.5, "ekspresi": "kaget", "aksi": "raih"}
adegan("dodi-tergelincir", 5, bingkai(akt[:1], 90, miring=6, badan=0.9, dorong=0.05), akt,
       teks="DODI! *Pegang tanganku!*", pembicara="RAKA", papan=True, papanGoyang=[0.2, 0.75, 1.4], suaraDetik=1.6, ekor=1.2,
       sfx=[{"detik": 0.2, "jenis": "tick"}, {"detik": 0.75, "jenis": "tick"}, {"detik": 1.4, "jenis": "pecah"}, {"detik": 1.45, "jenis": "whoosh"}],
       musik="kejar",
       # Medium: Dodi oleng -> wide terguncang saat tergelincir -> close-up Raka meraih -> dua tokoh
       shot=[{"detik": 1.4, "kamera": bingkai(akt[:2], 90, miring=-3) | {"guncang": 0.3}},
             {"detik": 2.5, "kamera": depan(akt[1], semua=akt, sisi=30, miring=10, badan=0.6) | {"guncang": 0.12}},
             {"detik": "n", "kamera": bingkai(akt[:2], 90, miring=12)}])
TANGAN = [10, Y + 2.3, (DODI_P[1] + RAKA_P[1]) / 2 + 0.05]
DODI_G = (10, -8.25)
JALAN_P = 5.0  # detik mulai berjalan ke atap ketiga
akt = [aktor("dodi", DODI_G, "raih", "datar", arah(R3_DODI, R3_RAKA), ke=list(R3_DODI), hadapAwal=180, tunda=JALAN_P + 0.4, selesai=JALAN_P + 3.2,
             ganti2={"detik": JALAN_P + 0.4, "ekspresi": "datar", "aksi": "jalan"}),
       aktor("raka", RAKA_P, "raih", "kaget", arah(R3_RAKA, R3_DODI), ke=list(R3_RAKA), hadapAwal=0, tunda=JALAN_P, selesai=JALAN_P + 2.4,
             ganti={"detik": 1.4, "ekspresi": "takut"}, ganti2={"detik": JALAN_P, "ekspresi": "takut", "aksi": "jalan"}),
       aktor("nara", MENYEBERANG_NARA, "jalan", "takut", ke=list(R3_NARA), tunda=JALAN_P - 0.2, selesai=JALAN_P + 0.9, hadap=arah(R3_NARA, (10, -12))),
       aktor("mochi", MENYEBERANG_MOCHI, "jalan", "curiga", ke=list(R3_MOCHI), tunda=JALAN_P - 0.4, selesai=JALAN_P + 0.8, hadap=arah(R3_MOCHI, (10, -12))),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, (10, -12)), y=Y_KOTAK)]
# Dua tokoh utuh dari samping: tangan saling menggenggam di tengah layar
adegan("pegang-tangan", 8.6, bingkai([akt[0] | {"ke": list(DODI_G)}, akt[1] | {"ke": list(RAKA_P)}], 90, miring=4, badan=0.95, dorong=0.04),
       akt, papan=True, musik="diam", sfx=[{"detik": 1.3, "jenis": "detak"}] + langkah(akt[:2], 0.45),
       # close-up tangan -> wajah Raka -> wajah Dodi yang kosong -> lebar: Raka menuntun Dodi ke atap ketiga
       shot=[{"detik": 1.5, "kamera": depan(akt[1] | {"hadap": 0, "ke": list(RAKA_P)}, semua=[x | {"ke": x["dari"]} for x in akt if x is not akt[1]], sisi=35, miring=4, badan=0.55, dorong=0.04)},
             {"detik": 3.6, "kamera": bingkai([akt[0] | {"dari": list(DODI_G)}], 150, miring=2, badan=0.55, dorong=0.05)},
             {"detik": JALAN_P - 0.3, "kamera": {"dari": [21.0, 14.0, -8.0], "ke": [21.0, 14.0, -12.0], "lihat": [10, 9.0, -9.8], "lihatKe": [10, 9.0, -13.8]}}])
akt = [aktor("raka", R3_RAKA, "diam", "curiga", arah(R3_RAKA, R3_DODI), bicara=True),
       aktor("dodi", R3_DODI, "diam", "datar", arah(R3_DODI, R3_RAKA)),
       aktor("nara", R3_NARA, "diam", "datar", arah(R3_NARA, R3_DODI)),
       aktor("mochi", R3_MOCHI, "diam", "curiga", arah(R3_MOCHI, R3_DODI)),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, R3_DODI), y=Y_KOTAK)]
d_dt = durasi_suara("dingin-tanya")
adegan("dingin-tanya", 4, depan(akt[0], semua=akt, sisi=-15, miring=6, badan=0.6, dorong=0.05), akt,
       teks="Dodi... tanganmu kok *dingin banget?*", pembicara="RAKA", papan=True, musik="diam", ekor=2.2, suaraDetik=0.3,
       # Dodi tidak langsung menjawab: diam menatap
       shot=[{"detik": round(0.3 + d_dt + 0.3, 2), "kamera": depan(akt[1], semua=akt, sisi=10, miring=2, badan=0.55, dorong=0.07)}])
akt = [aktor("dodi", R3_DODI, "diam", "senang", arah(R3_DODI, R3_RAKA), bicara=True, ganti={"detik": 0.15, "ekspresi": "senang", "aksi": "colek"}),
       aktor("raka", R3_RAKA, "diam", "curiga", arah(R3_RAKA, R3_DODI)),
       aktor("nara", R3_NARA, "diam", "datar", arah(R3_NARA, R3_DODI)),
       aktor("mochi", R3_MOCHI, "diam", "curiga", arah(R3_MOCHI, R3_DODI)),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, R3_DODI), y=Y_KOTAK)]
cari(akt, "dodi")["ganti2"] = {"detik": m_n("tangan-dingin"), "ekspresi": "datar", "aksi": "diam"}
adegan("tangan-dingin", 5, depan(akt[0], semua=akt, sisi=15, miring=8, badan=0.65, dorong=0.06), akt,
       teks="Makasih, bro! *Utang nyawa* nih.", pembicara="DODI", papan=True, sfx=[{"detik": 0, "jenis": "pop"}], musik="misteri",
       shot=[{"detik": "n", "kamera": depan(akt[1], semua=akt, sisi=-20, miring=10, badan=0.7, dorong=0.06)}])

# ---------- Babak 5: Mata merah yang hanya dilihat Mochi ----------
RS = (-6, -62)
JL = {"nara": (R3_NARA, (8.6, -19.0)), "raka": (R3_RAKA, (9.4, -18.2)),
      "dodi": (R3_DODI, (10.6, -17.0)), "mochi": (R3_MOCHI, (11.2, -15.0))}
akt = [aktor(t, a, "jalan", "datar", ke=list(b), tunda=0.2 + k * 0.35, selesai=4.6 + k * 0.35, hadap=arah(b, RS))
       for k, (t, (a, b)) in enumerate(JL.items())]
cari(akt, "mochi")["hadap"] = arah(JL["mochi"][1], JL["dodi"][1])
adegan("jalan-lagi", 5, {"dari": [21.5, 15.2, -9.5], "ke": [21.5, 14.8, -13.5], "lihat": [10, 9.6, -12.5], "lihatKe": [10, 9.6, -15.5]},
       akt + [aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, RS), y=Y_KOTAK)], papan=True, musik="misteri", ekor=1.5,
       sfx=langkah(akt[:3]) + langkah(akt[3:], 0.24))
# Mochi berhenti & menoleh; Dodi berbalik menatapnya, matanya menyala merah sesaat
P = {t: b for t, (a, b) in JL.items()}
P["mochi"] = (11.0, -15.5)
MERAH = (2.6, 3.4)
n_mata = m_n("mata-dodi", 4.2)
dodi_m = aktor("dodi", P["dodi"], "diam", "datar", arah(P["dodi"], P["mochi"]), mataMerah=list(MERAH))
mochi_m = aktor("mochi", JL["mochi"][1], "jalan", "datar", ke=list(P["mochi"]), selesai=1.0, hadap=arah(P["mochi"], P["dodi"]),
                bicara=True, ganti={"detik": 1.3, "ekspresi": "curiga"})
mochi_m["ganti2"] = {"detik": 3.45, "ekspresi": "takut"}
akt = [dodi_m, mochi_m, aktor("raka", P["raka"], "diam", "datar", arah(P["raka"], RS)),
       aktor("nara", P["nara"], "diam", "datar", arah(P["nara"], RS)),
       aktor("kelabu", R3_KELABU, "diam", "sakti", arah(R3_KELABU, RS), y=Y_KOTAK)]
adegan("mata-dodi", 5, bingkai([mochi_m | {"dari": list(P["mochi"])}], arah(P["mochi"], P["dodi"]) + 60, miring=10, badan=1.0, dorong=0.05), akt,
       teks="Raka... *jangan lengah.*", pembicara="MOCHI", papan=True, suaraDetik=4.2, musik="diam", ekor=1.8,
       sfx=[{"detik": MERAH[0], "jenis": "detak"}],
       # POV Mochi (rendah) ke wajah Dodi -> mata merah sesaat -> Mochi ketakutan -> lebar: Raka & Nara tak sadar
       shot=[{"detik": 2.2, "kamera": depan(dodi_m, semua=akt, sisi=0, miring=-8, badan=0.5, dorong=0.06)},
             {"detik": 3.6, "kamera": bingkai([mochi_m | {"dari": list(P["mochi"])}], arah(P["mochi"], P["dodi"]) - 55, miring=8, badan=1.0, dorong=0.08)},
             {"detik": "n", "kamera": bingkai(akt[:4], arah(P["dodi"], P["mochi"]) + 40, miring=14, dorong=0.04)}])

# ---------- Penutup ----------
akt = [aktor(t, P[t], "diam", "datar", arah(P[t], RS)) for t in ("nara", "raka", "dodi", "mochi")]
adegan("bersambung", 8, {"dari": [20, 15, -4], "ke": [24, 17, 2], "lihat": [10, 9, -15]}, akt, akhir=True, papan=True,
       transisi="gelap", musik="tegang",
       tanya="SIAPA SEBENARNYA *DODI?*\nManusia... atau *bukan?*\nTulis tebakanmu di *komentar!*",
       sfx=[{"detik": 0, "jenis": "hit"}, {"detik": 1.2, "jenis": "ding"}])

ep = {"judulSerial": "KOTA ZOMBIE", "part": 3, "lebar": 1080, "tinggi": 1920, "fps": 30, "ambien": "angin", "adegan": A}
with open("src/serial/episode3.json", "w") as f:
    f.write(json.dumps(ep, ensure_ascii=False, indent=2) + "\n")
total = sum(a["detik"] for a in A)
print(f"{len(A)} adegan, {total:.1f} detik ({int(total // 60)}:{total % 60:04.1f})")
