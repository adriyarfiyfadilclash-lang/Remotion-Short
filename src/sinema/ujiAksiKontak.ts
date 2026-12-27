// Contoh aksi tubuh. Dibaca `npm run cek`; gambar tokoh bersendinya belum dibuat.
import {
  AdeganKontak, berjalan, berlari, Emosi, EMOSI, jangkar, kasur, Kunci, melaju, melompat, mulus, rangkaDariTrek, SANTAI, Sisi, tinggiBerdiri, Trek, ukuran, V3,
} from "../CharacterSystem";

const u = ukuran(1.7), TOKOH = "Mang Ujo", Y = tinggiBerdiri(u), P = u.pinggul;
const N = (k: Kunci<number>) => mulus<number>(k), W = (k: Kunci<V3>) => mulus<V3>(k), D = (v: V3) => () => v;
const dasar = { tokoh: TOKOH, u, benda: () => [], tahap: () => "menjalankan" as const };

const jalan = (emosi: Emosi): AdeganKontak => {
  const total = 120, s = melaju(6, 104, 0.75 * EMOSI[emosi].laju);
  return { ...dasar, nama: `berjalan ${emosi}`, total, kontak: () => ({}), rangka: berjalan({ u, total, emosi, akar: (f) => ({ x: 0, z: s(f), arah: 0 }) }), aksi: [{ nama: "berjalan", dari: 0, sampai: total }] };
};
const lari = (): AdeganKontak => {
  const total = 130, rangka = berlari({ u, asal: [0, 0, 0], arah: 0, dari: 8, sampai: 116 });
  return { ...dasar, nama: "berlari", total, rangka, kontak: (f) => ({ dinamis: true, melayang: !rangka(f).telapak.kiri.tapak && !rangka(f).telapak.kanan.tapak }), aksi: [{ nama: "berlari", dari: 0, sampai: total }] };
};
const lompat = (nama: string, ke: V3, o: { udara?: number; siap?: number; tekuk?: number } = {}): AdeganKontak => {
  const tanah = (_: number, z: number) => (ke[1] && z > ke[2] - 0.2 ? ke[1] : 0);
  const l = melompat({ u, dari: [0, 0, 0], ke, arah: 0, mulai: 8, ...o }), total = l.selesai + 6;
  return {
    ...dasar, nama, total, tanah, rangka: rangkaDariTrek(u, l.trek, tanah),
    tahap: (f) => (f < 8 ? "bersiap" : f < l.lepas - 5 ? "ancang-ancang" : f < l.lepas ? "mulai" : f < l.darat ? "menjalankan" : f < l.darat + 5 ? "kontak" : f < l.selesai ? "pulih" : "akhir"),
    kontak: (f) => ({ melayang: f > l.lepas && f < l.darat, dinamis: f > l.lepas - 5 && f < l.darat + 12 }), aksi: [{ nama: "melompat", dari: 0, sampai: total }],
  };
};

/** Duduk di tepi, menopang, menaikkan kaki sambil berputar, lalu menurunkan badan; setelah itu tidur. */
const baring = (): AdeganKontak => {
  const b = { id: "kasur", jenis: kasur(u), pos: [0, 0, 0] as V3, arah: 0 }, [diri, tepi, atas] = [jangkar(b, "berdiri"), jangkar(b, "duduk"), jangkar(b, "permukaan")];
  const total = 240, T = atas[1], X = tepi[0], tengah: V3 = [X, T + 0.085, 0];
  const lantai = (s: number): V3 => [diri[0] + s * P, 0, diri[2]];
  const kaki = (s: number, tunda: number) => W([[0, lantai(s)], [52 + tunda, lantai(s)], [64 + tunda, [X + 0.2 + s * 0.05, T + 0.14, 0.42]], [78 + tunda, [X + 0.4, T + 0.05, -s * P + 0.06]], [96, [X + 0.42, T, -s * P]]]);
  const napas = (f: number) => (f < 150 ? 0 : 0.012 * Math.sin(((f - 150) / 105) * 2 * Math.PI * 1.4) * Math.min(1, (f - 150) / 20));
  const topang = N([[36, 0], [50, 1], [92, 1], [108, 0]]);
  const trek: Trek = {
    pinggul: W([[0, [diri[0], Y, diri[2]]], [10, [diri[0], Y, diri[2]]], [38, tepi], [54, tepi], [84, tengah]]),
    arah: N([[54, 0], [84, Math.PI / 2]]), condong: (f) => N([[8, 0.02], [24, 0.5], [40, 0.05], [56, -0.3], [84, -0.55], [122, -1.49]])(f) + napas(f), tunduk: N([[40, 0], [84, 0.25], [122, 0.36]]),
    tangan: { kiri: W([[0, SANTAI], [24, [0.08, -0.3, 0.25]], [40, SANTAI], [100, [0.12, -0.2, 0.3]], [128, [0.1, -0.09, 0.37]]]), kanan: W([[0, SANTAI], [24, [0.08, -0.3, 0.25]], [40, SANTAI], [104, [0.1, -0.1, 0.3]], [140, [-0.1, 0.08, 0.27]]]) },
    topang: { kiri: { p: W([[50, [X + 0.24, T + 0.045, 0.16]], [80, [X - 0.26, T + 0.045, -0.24]]]), b: topang }, kanan: { p: W([[50, [X - 0.24, T + 0.045, 0.14]], [80, [X - 0.26, T + 0.045, 0.24]]]), b: topang } },
    kaki: { kiri: kaki(1, 0), kanan: kaki(-1, 4) },
  };
  return {
    ...dasar, nama: "berbaring lalu tidur", total, benda: () => [b], rangka: rangkaDariTrek(u, trek),
    tahap: (f) => (f < 10 ? "bersiap" : f < 38 ? "mulai" : f < 122 ? "menjalankan" : f < 140 ? "lanjutan" : "akhir"),
    kontak: (f) => (f < 38 ? { dinamis: f > 24 } : f < 122 ? { tumpuan: ["panggul"] } : { tumpuan: ["badan", "kepala"] }),
    aksi: [{ nama: "berbaring", dari: 0, sampai: 140 }, { nama: "tidur", dari: 150, sampai: total }],
  };
};

/** Kaki tergelincir ke depan, badan jatuh ke belakang karena gravitasi, lalu bangkit dengan topangan tangan. */
const jatuh = (): AdeganKontak => {
  const total = 220, B = 0.125;
  const jatuhnya = (f: number) => { const t = Math.max(0, Math.min(13, f - 11)) / 13; return Y - (Y - B) * t * t; };
  const y = N([[26, B], [30, B + 0.025], [34, B], [78, B], [96, 0.075], [122, 0.075], [142, 0.17], [154, 0.2], [172, 0.38], [194, Y]]), z = N([[10, 0], [26, -0.06], [118, -0.04], [142, 0.1], [170, 0.24], [194, 0.3]]);
  const kaki = (s: number, t: number) => W([[0, [s * P, 0, 0]], [10 + t, [s * P, 0, 0]], [14 + t, [s * P, 0, 0.08]], [22 + t, [s * (P + 0.03), 0.3, 0.31]], [32 + t, [s * (P + 0.03), 0.05, 0.35]], [38 + t, [s * (P + 0.03), 0, 0.35]], [100 + t * 4, [s * (P + 0.03), 0, 0.35]], [108 + t * 4, [s * (P + 0.02), 0.05, 0.32]], [118 + t * 4, [s * P, 0, 0.3]]]);
  const liar = (t: number): Kunci<V3> => [[0, SANTAI], [12, SANTAI], [19 + t, [0.24, 0.22, 0.2]], [26 + t, [0.32, 0.12, 0.1]], [36, [0.3, -0.1, 0.12]], [60, [0.28, -0.06, 0.2]]];
  // Menopang dua kali: di belakang badan saat duduk, lalu di depan saat berat berpindah ke kaki
  const topang = N([[80, 0], [92, 1], [104, 1], [116, 0], [128, 0], [141, 1], [153, 1], [166, 0]]), siku = (s: number) => ({ p: W([[118, [s * 0.3, u.rTangan, -0.3]], [126, [s * 0.24, u.rTangan, 0.42]]]), b: topang });
  const lutut = W([...liar(0), [150, [0.05, -0.3, 0.2]], [170, [0.04, -0.33, 0.18]], [196, SANTAI]]), lutut2 = W([...liar(2), [150, [0.05, -0.3, 0.2]], [170, [0.04, -0.33, 0.18]], [196, SANTAI]]);
  const trek: Trek = {
    pinggul: (f) => [0, f < 26 ? jatuhnya(f) : y(f), z(f)],
    condong: N([[10, 0.02], [16, -0.12], [26, -0.85], [32, -1.5], [36, -1.44], [40, -1.5], [80, -1.5], [104, -0.85], [124, 0.1], [142, 1.08], [153, 1.08], [174, 0.6], [198, 0.02]]),
    tunduk: N([[14, 0], [26, 0.6], [33, 0.1], [62, 0.1], [76, 0.5], [104, 0.4], [146, -0.35], [194, 0]]), miring: N([[12, 0], [22, 0.1], [32, 0]]),
    tangan: { kiri: lutut, kanan: lutut2 }, topang: { kiri: siku(1), kanan: siku(-1) }, kaki: { kiri: kaki(1, 0), kanan: kaki(-1, 1) },
  };
  return {
    ...dasar, nama: "terpeleset lalu bangkit", total, rangka: rangkaDariTrek(u, trek),
    tahap: (f) => (f < 10 ? "bersiap" : f < 32 ? "menjalankan" : f < 40 ? "kontak" : f < 74 ? "lanjutan" : "pulih"),
    kontak: (f) => (f < 10 ? {} : f <= 26 ? { dinamis: true, melayang: f > 14, licin: ["kiri", "kanan"] as Sisi[] } : f < 38 ? { dinamis: true, melayang: true } : f <= 62 ? { tumpuan: ["badan", "kepala"] } : f < 92 ? { tumpuan: ["badan|panggul"] } : f <= 104 ? { tumpuan: ["panggul", "tangan-kiri", "tangan-kanan"] } : f <= 122 ? { tumpuan: ["panggul"] } : f < 141 ? { dinamis: true } : f <= 153 ? { tumpuan: ["tangan-kiri", "tangan-kanan"] } : { dinamis: f < 175 }),
    aksi: [{ nama: "terjatuh", dari: 0, sampai: 60 }, { nama: "bangkit", dari: 62, sampai: total }],
  };
};

const turun = (nama: "jongkok" | "membungkuk"): AdeganKontak => {
  const total = 100, j = nama === "jongkok", t = W(j ? [[4, SANTAI], [34, [0.02, -0.2, 0.33]], [62, [0.02, -0.2, 0.33]], [92, SANTAI]] : [[4, SANTAI], [34, [0, -0.4, 0.1]], [62, [0, -0.4, 0.1]], [92, SANTAI]]);
  const naik = <T extends number | V3>(a: T, b: T): Kunci<T> => [[6, a], [34, b], [62, b], [90, a]];
  const trek: Trek = {
    pinggul: W(naik<V3>([0, Y, 0], j ? [0, 0.25, -0.1] : [0, Y - 0.045, -0.13])), condong: N(naik(0.02, j ? 0.42 : 1.2)), tunduk: N(naik(0, j ? -0.2 : -0.25)),
    tangan: { kiri: t, kanan: t }, kaki: { kiri: D([P * 1.4, 0, 0]), kanan: D([-P * 1.4, 0, 0]) },
  };
  return { ...dasar, nama, total, rangka: rangkaDariTrek(u, trek), kontak: () => ({}), aksi: [{ nama, dari: 0, sampai: total }] };
};

/** Turun satu lutut, lalu lutut kedua, lalu merangkak dengan pasangan tangan-lutut menyilang. */
const rangkak = (): AdeganKontak => {
  const L = 0.048, H = L + u.paha - 0.001, A = 84, S = 12, s = 0.08, n = 8, total = A + S * n + 10;
  // Jarak pinggul konstan; lutut penumpu diam sehingga pinggul mengikuti busur di atasnya
  const z0 = -0.02, jz = (f: number) => z0 + (s / S) * Math.max(0, Math.min(S * n, f - A));
  const tumpuan = (sisi: Sisi, f: number, mundur: number, angkat: number): [number, number] => {
    // Giliran genap: lutut kanan dan tangan kiri berpindah; ganjil: pasangan sebaliknya
    const g = sisi === "kanan" ? 0 : 1, k = Math.max(0, (f - A) / S), j = Math.min(n, Math.floor(k));
    const letak = (i: number) => (i ? Math.min(n, 2 * (i - 1) + g + 1.5) * s : 0), sudah = Math.max(0, Math.ceil((j - g) / 2));
    const t = j < n && j % 2 === g ? k - j : 0, e = t * t * (3 - 2 * t);
    return [mundur + z0 + letak(sudah) + (t ? (letak(sudah + 1) - letak(sudah)) * e : 0), t ? angkat * Math.sin(Math.PI * t) : 0];
  };
  const kakiAwal = (sisi: Sisi) => { const m = sisi === "kiri" ? 1 : -1, t = sisi === "kanan" ? 0 : 26; return W([[0, [m * P, 0, 0]], [6 + t, [m * P, 0, 0]], [9 + t, [m * P, 0.03, -0.01]], [17 + t, [m * P, 0.05, z0 - 0.13]], [26 + t, [m * P, 0.01, z0 - u.betis]], [28 + t, [m * P, 0, z0 - u.betis]]]); };
  const kaki = (sisi: Sisi) => { const awal = kakiAwal(sisi); return (f: number): V3 => { if (f <= A) return awal(f); const [z, y] = tumpuan(sisi, f, -u.betis, 0.035); return [(sisi === "kiri" ? 1 : -1) * P, y, z]; }; };
  const k = { kiri: kaki("kiri"), kanan: kaki("kanan") };
  const awalY = W([[0, [0, Y, 0]], [8, [0, Y - 0.02, 0]], [28, [0, H + 0.03, z0]], [36, [0, H + 0.03, z0]], [54, [0, H, z0]]]);
  const tangan = (sisi: Sisi) => ({ b: N([[60, 0], [76, 1]]), p: (f: number): V3 => { const [z, y] = tumpuan(sisi === "kiri" ? "kanan" : "kiri", f, 0.46, 0.06); return [(sisi === "kiri" ? 1 : -1) * 0.18, u.rTangan + 0.004 + y, z]; } });
  const trek: Trek = {
    pinggul: (f) => { if (f <= A) return awalY(f); const z = jz(f); const d = Math.min(...(["kiri", "kanan"] as const).filter((q) => k[q](f)[1] < 0.003).map((q) => Math.abs(z - (k[q](f)[2] + u.betis)))); return [0, L + Math.sqrt(u.paha ** 2 - Math.min(d, 0.12) ** 2) - 0.001, z]; },
    condong: N([[0, 0.02], [28, 0.12], [54, 0.05], [58, 0.05], [80, 1.22]]), tunduk: N([[58, 0], [80, -0.65]]),
    tangan: { kiri: W([[0, SANTAI], [28, [0.12, -0.3, 0.2]], [54, SANTAI], [70, [0.02, -0.3, 0.25]]]), kanan: W([[0, SANTAI], [28, [0.12, -0.3, 0.2]], [54, SANTAI], [70, [0.02, -0.3, 0.25]]]) },
    topang: { kiri: tangan("kiri"), kanan: tangan("kanan") }, kaki: k,
  };
  return {
    ...dasar, nama: "berlutut lalu merangkak", total, rangka: rangkaDariTrek(u, trek),
    kontak: (f) => (f < 28 ? { dinamis: true } : f < 54 ? { tumpuan: ["betis-kanan"] } : f < 76 ? { tumpuan: ["betis-kiri", "betis-kanan"] } : { tumpuan: f < A || f >= A + S * n || Math.floor((f - A) / S) % 2 === 0 ? ["betis-kiri", "tangan-kanan"] : ["betis-kanan", "tangan-kiri"] }),
    aksi: [{ nama: "berlutut", dari: 0, sampai: 58 }, { nama: "merangkak", dari: 78, sampai: total }],
  };
};

export { periksaAksi, periksaKontak, ringkas } from "../CharacterSystem";
export default [jalan("netral"), jalan("sedih"), jalan("marah"), lari(), lompat("melompat ke depan", [0, 0, 0.6]), lompat("melompat kegirangan di tempat", [0, 0, 0], { udara: 16 }), lompat("melompat kaget", [0, 0, -0.12], { udara: 10, siap: 6, tekuk: 0.12 }), lompat("melompat naik ke teras", [0, 0.2, 0.6], { udara: 16 }), baring(), jatuh(), turun("jongkok"), turun("membungkuk"), rangkak()];
