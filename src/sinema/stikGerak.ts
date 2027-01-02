// Gerak tubuh bersama untuk video baru (docs/ATURAN-VIDEO.md 26.12): 15 teknik gerak kaki dan tubuh. Yang dihitung hanya SIKAP; gambar tokohnya tetap `TokohKampung`.
// Pakai: const G = buatGerak(orang, { siapa, n, awal, kamera: K, aksi: [...], sikap: [...] }); lalu `orang: (g) => [G.orang(g)]`. Murni dari nomor frame.
import type { V3 } from "../AudioSystem";
import { arahKe, campur, halus, jepit, Orang, Ubah } from "./stikAlat";
import type { Kam } from "./stikGaya";
import { RUPA, Siapa, Titik } from "./TokohKampung";

export type Aksi =
  /** Berpindah ke titik dunia [x, z]; `lama` kosong = laju wajar. Langkah terakhir selalu tepat di tujuan. */
  | { jenis: "jalan" | "lari"; f: number; lama?: number; ke: Titik }
  /** `f` = frame telapak lepas dari tanah, `lama` = lama di udara. Ancang-ancangnya mulai 9 frame sebelumnya. */
  | { jenis: "lompat"; f: number; lama?: number; ke?: Titik; tinggi?: number }
  /** Terdorong: `dorong` meter ke kanan layar (negatif = kiri). Badan terhuyung, kaki melangkah menahan. */
  | { jenis: "senggol"; f: number; dorong: number }
  /** Telapak tangan (0 kiri, 1 kanan) menempel di titik dunia selama `lama` frame; badan ikut menjangkau. */
  | { jenis: "raih"; f: number; lama: number; titik: V3; tangan: 0 | 1 };
export type Rencana = { siapa: Siapa; n: number; awal: Titik; kamera: Kam; aksi: Aksi[]; /** Tinggi tanah di (x, z). */ tanah?: (x: number, z: number) => number; /** Sikap mulai frame itu; pergantiannya dilunakkan sendiri. */ sikap?: [number, Ubah][]; benih?: number };
type Ayun = { kaki: 0 | 1; t0: number; t1: number; dari: Titik; ke: Titik; tinggi: number; jenis: "jalan" | "lari" | "lompat" };
const PRA = 40, TEGAK = 0.55, KAKI = 0.518, LENGAN = 0.44;
/** Kelembaman: selisih lama meluruh mulus dengan kecepatan awalnya, tanpa pernah mematahkan gerak. */
const luluh = (x0: number, v0: number, t: number, w = 0.42) => (x0 + (v0 + w * x0) * t) * Math.exp(-w * t);

export const buatGerak = (orang: (siapa: Siapa, g: number, x: number, z: number, o: Ubah, benih?: number, y?: number) => Orang, R: Rencana) => {
  const { siapa, n, awal, kamera: K } = R, u = RUPA[siapa].u, lebar = RUPA[siapa].L, tanah = R.tanah ?? (() => 0), N = n + 2 * PRA, aksi = [...R.aksi].sort((a, b) => a.f - b.f);
  // --- 1. Lintasan pusat badan
  type Ruas = { f0: number; f1: number; a: Titik; b: Titik; p: (t: number) => number; aksi: Aksi; L: number };
  const ruas: Ruas[] = []; let P: Titik = [...awal];
  for (const q of aksi) { if (q.jenis === "raih") continue; if (ruas.length && q.f < ruas[ruas.length - 1].f1) throw new Error(`${siapa}: aksi ${q.jenis} di frame ${q.f} menimpa aksi sebelumnya (selesai ${ruas[ruas.length - 1].f1.toFixed(0)})`);
    if (q.jenis === "senggol") { ruas.push({ f0: q.f, f1: q.f + 13, a: P, b: P, p: (t) => 1 - (1 - t) ** 2.4, aksi: q, L: Math.abs(q.dorong) }); continue; }
    const ke = q.ke ?? P, L = Math.hypot(ke[0] - P[0], ke[1] - P[1]), lama = q.lama ?? (q.jenis === "lompat" ? 17 : Math.max(12, L / (q.jenis === "lari" ? 0.1 * u : 0.043 * u))), r = q.jenis === "lari" ? 0.14 : 0.18;
    ruas.push({ f0: q.f, f1: q.f + lama, a: P, b: ke, L, aksi: q, p: q.jenis === "lompat" ? (t) => t : (t) => (t < r ? (t * t) / (2 * r * (1 - r)) : t > 1 - r ? 1 - ((1 - t) ** 2) / (2 * r * (1 - r)) : (t - r / 2) / (1 - r)) }); P = ke; }
  const pusat0 = (g: number, R2 = ruas): Titik => R2.reduce((v, q) => (g < q.f0 ? v : (() => { const t = q.p(jepit((g - q.f0) / (q.f1 - q.f0))); return [campur(q.a[0], q.b[0], t), campur(q.a[1], q.b[1], t)] as Titik; })()), awal);
  // Bidang gambar tokoh menghadap kamera di tengah adegan, sama seperti KlipStik
  const mata = K[0].map((v, i) => (v + K[1][i]) / 2) as V3; let geser = 0;
  const hitungLayar = () => { const t = pusat0(n / 2), a = arahKe(mata, [t[0], 0, t[1]]); return [Math.cos(a), -Math.sin(a)] as Titik; };
  let layar = hitungLayar();
  for (let k = 0; k < 2; k++) { geser = 0; P = [...awal]; for (const q of ruas) { const A = q.aksi; q.a = P; if (A.jenis === "senggol") { q.b = [P[0] + layar[0] * A.dorong, P[1] + layar[1] * A.dorong]; geser += A.dorong; } P = q.b; if (A.jenis !== "senggol") q.L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]); } layar = hitungLayar(); }
  const diLayar = (p: Titik) => p[0] * layar[0] + p[1] * layar[1];
  // --- 2. Rencana tapak: tiap langkah punya titik tetap di dunia (kunci telapak), panjangnya disesuaikan supaya habis di tujuan
  const ayun: Ayun[] = [], letak: [Titik, Titik] = [0, 1].map((i) => [awal[0] + layar[0] * (i ? 0.13 : -0.13) * u, awal[1] + layar[1] * (i ? 0.13 : -0.13) * u]) as [Titik, Titik], tiba: [number, number] = [-99, -99], cocok: number[] = [];
  const pindah = (kaki: 0 | 1, t0: number, t1: number, ke: Titik, tinggi: number, jenis: Ayun["jenis"]) => { t0 = Math.max(t0, tiba[kaki]); t1 = Math.max(t1, t0 + 4); ayun.push({ kaki, t0, t1, dari: letak[kaki], ke, tinggi, jenis }); letak[kaki] = ke; tiba[kaki] = t1; };
  const samping = (p: Titik, kaki: number, rapat: number): Titik => { const d = (kaki ? 0.13 : -0.13) * u * rapat; return [p[0] + layar[0] * d, p[1] + layar[1] * d]; };
  for (const q of ruas) { const A = q.aksi;
    if (A.jenis === "lompat") { for (const i of [0, 1] as const) pindah(i, q.f0, q.f1, samping(q.b, i, 1.15), A.tinggi ?? 0.42, "lompat"); continue; }
    if (q.L < 0.03) continue;
    const lari = A.jenis === "lari", mau = (A.jenis === "senggol" ? 0.6 : lari ? 0.66 : 0.42) * u, m = Math.max(1, Math.round(q.L / mau)), langkah = q.L / m, sx = (diLayar(q.b) - diLayar(q.a)) / q.L, rapat = 1 - 0.6 * Math.abs(sx), T = (q.f1 - q.f0) / m; if (A.jenis !== "senggol") cocok.push(langkah / mau);
    const kapan = (s: number) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; q.p(c) * q.L < s ? (a = c) : (b = c); } return q.f0 + a * (q.f1 - q.f0); };
    let kaki: 0 | 1 = sx >= 0 ? 1 : 0, lalu = q.f0 - (A.jenis === "senggol" ? 0 : 2);
    for (let k = 1; k <= m; k++) { const t1 = A.jenis === "senggol" ? q.f0 + 6 : kapan((k - 0.5) * langkah), w = k / m, ke = samping([campur(q.a[0], q.b[0], w), campur(q.a[1], q.b[1], w)], kaki, k === m ? 1 : rapat), t0 = k === 1 ? lalu : lari ? lalu - 0.3 * T : lalu + 0.12 * (t1 - lalu);
      pindah(kaki, t0, t1, ke, lari ? 0.2 : A.jenis === "senggol" ? 0.07 : 0.085, lari ? "lari" : "jalan"); lalu = tiba[kaki]; kaki = kaki ? 0 : 1; }
    pindah(kaki, lari ? lalu - 1 : lalu + 1, Math.max(lalu + 5, q.f1 + 0.25 * Math.min(T, 12)), samping(q.b, kaki, 1), 0.06, "jalan"); }
  // --- 3. Hitung setiap frame sekali
  const f = (i: number) => i - PRA, jalur = Array.from({ length: N }, (_, i) => pusat0(f(i))), sx = jalur.map(diLayar), V = sx.map((v, i) => (i ? v - sx[i - 1] : 0)), lembut = (a: number[], r: number) => a.map((_, i) => { let s = 0, w = 0; for (let k = -r; k <= r; k++) { const x = a[Math.max(0, Math.min(a.length - 1, i + k))], b = r + 1 - Math.abs(k); s += x * b; w += b; } return s / w; });
  const Vh = lembut(V, 2), Ac = Vh.map((v, i) => (i ? v - Vh[i - 1] : 0));
  const kakiDi = (i: 0 | 1, g: number) => { let p: Titik = [awal[0] + layar[0] * (i ? 0.13 : -0.13) * u, awal[1] + layar[1] * (i ? 0.13 : -0.13) * u], y = tanah(...p), dasar = y, tapak = true, putar = 0, lewat = 99, jenis: Ayun["jenis"] = "jalan";
    for (const a of ayun) if (a.kaki === i && g >= a.t0) { const q = jepit((g - a.t0) / (a.t1 - a.t0)), ya = tanah(...a.dari), yb = tanah(...a.ke); jenis = a.jenis;
      if (q >= 1) { p = a.ke; y = dasar = yb; tapak = true; putar = 0; lewat = g - a.t1; continue; }
      const s = a.jenis === "lompat" ? q : q * q * q * (q * (q * 6 - 15) + 10), sg = Math.sign(diLayar(a.ke) - diLayar(a.dari)); p = [campur(a.dari[0], a.ke[0], s), campur(a.dari[1], a.ke[1], s)]; tapak = false; lewat = 0;
      const busur = a.jenis === "lompat" ? a.tinggi * (1 - Math.abs(2 * q - 1) ** 2.5) + 0.1 * Math.sin(Math.PI * q) : a.tinggi * Math.sin(Math.PI * q ** (a.jenis === "lari" ? 0.75 : 0.9));
      dasar = campur(ya, yb, s); y = Math.max(dasar + busur * u, tanah(...p) + 0.05 * u * Math.sin(Math.PI * q)); dasar = Math.min(y, tanah(...p));
      // Tumit terangkat dulu, ujung kaki terangkat menjelang mendarat
      putar = a.jenis === "lompat" ? -0.35 * Math.sin(2 * Math.PI * q) * (i ? 1 : -1) : sg * (-(a.jenis === "lari" ? 0.95 : 0.5) * Math.sin(Math.PI * jepit(q / 0.6)) + (q > 0.55 ? 0.3 * Math.sin((Math.PI * (q - 0.55)) / 0.45) : 0)); }
    const e = 0.04, miring = Math.max(-0.5, Math.min(0.5, (tanah(p[0] + layar[0] * e, p[1] + layar[1] * e) - tanah(p[0] - layar[0] * e, p[1] - layar[1] * e)) / (2 * e)));
    return { p, y, dasar, tapak, putar: putar + Math.atan(miring) * (tapak ? 1 : 0.4), lewat, jenis }; };
  const KK = jalur.map((_, i) => [kakiDi(0, f(i)), kakiDi(1, f(i))] as const), alasBadan = lembut(KK.map(([a, b]) => (a.dasar + b.dasar) / 2), 3);
  // Arah badan berbalik mulus; mata mendahului kepala
  const hadap0 = jalur.map((_, i) => { const q = ruas.find((r) => r.aksi.jenis !== "senggol" && f(i) >= r.f0 - 5 && f(i) < r.f1 - 2); return q && q.L > 0.05 ? (diLayar(q.b) - diLayar(q.a)) / q.L : 0; }), hadap = lembut(hadap0, 4);
  // Ancang-ancang (berlawanan arah), jongkok, dan pendaratan
  const ancang = (g: number) => ruas.reduce((v, q) => { if (q.aksi.jenis === "senggol") return v; const lompat = q.aksi.jenis === "lompat", a = halus(q.f0 - (lompat ? 9 : 8), q.f0 - 2, g) * (1 - halus(q.f0 - 1, q.f0 + (lompat ? 1.5 : 5), g)), sg = Math.sign(diLayar(q.b) - diLayar(q.a)); return { condong: v.condong - sg * a * (q.aksi.jenis === "lari" ? 0.085 : lompat ? -0.03 : 0.04), turun: v.turun + a * (lompat ? 0.17 : q.aksi.jenis === "lari" ? 0.07 : 0.025), lengan: v.lengan + (lompat ? a : 0) }; }, { condong: 0, turun: 0, lengan: 0 });
  const darat = (g: number) => ruas.reduce((v, q) => { if (q.aksi.jenis !== "lompat" || g < q.f1) return v; const t = (g - q.f1) / 3.2; return v + 0.19 * (q.aksi.tinggi ?? 0.42) / 0.42 * t * Math.exp(1 - t); }, 0);
  const udara = (g: number) => { const q = ruas.find((r) => r.aksi.jenis === "lompat" && g > r.f0 && g < r.f1); if (!q) return 0; const t = (g - q.f0) / (q.f1 - q.f0); return (q.aksi as { tinggi?: number }).tinggi === undefined ? 0.42 * (1 - Math.abs(2 * t - 1) ** 2.5) : (q.aksi as { tinggi: number }).tinggi * (1 - Math.abs(2 * t - 1) ** 2.5); };
  // Rantai gerak: pinggul -> badan -> kepala -> tangan, tiap sendi pegas yang mengejar sendi sebelumnya (sekaligus menahan dorongan dari luar)
  const badan: number[] = [], kepala: number[] = [], lengan: number[] = [], st = [0, 0, 0, 0, 0, 0], H = 4, dt = 1 / (30 * H);
  const pegas = (k: number, tuju: number, hz: number, z: number, gaya = 0) => { const w = 2 * Math.PI * hz; st[k + 1] += (w * w * (tuju - st[k]) - 2 * z * w * st[k + 1] + gaya) * dt; st[k] += st[k + 1] * dt; };
  for (let i = 0; i < N; i++) { const g = f(i), lari = ruas.some((q) => q.aksi.jenis === "lari" && g >= q.f0 - 2 && g < q.f1), tuju = Math.max(-0.2, Math.min(0.2, (Vh[i] / u) * (lari ? 1.25 : 0.8) + (Ac[i] / u) * 4)) * (ruas.some((q) => q.aksi.jenis === "senggol" && g >= q.f0 && g < q.f1) ? 0 : 1) + ancang(g).condong;
    for (const q of ruas) if (q.aksi.jenis === "senggol" && Math.round(q.f0) === g) { st[1] += Math.sign(q.aksi.dorong) * Math.min(2.6, 1.3 + 2.4 * Math.abs(q.aksi.dorong)); st[3] -= Math.sign(q.aksi.dorong) * 0.5; }
    for (let h = 0; h < H; h++) { pegas(0, tuju, 2.6, 0.5); pegas(2, st[0], 2.9, 0.38); pegas(4, st[0], 2.0, 0.34); } badan.push(st[0]); kepala.push(st[2]); lengan.push(st[4]); }
  // Sikap dari cerita, pergantiannya dilunakkan dengan kelembaman
  const sikapDi = (g: number): Ubah => (R.sikap ?? []).reduce((v, [s, o]) => (g >= s ? o : v), {} as Ubah), raih = aksi.filter((a): a is Extract<Aksi, { jenis: "raih" }> => a.jenis === "raih");
  const lokal = (p: Titik, i: number) => (diLayar(p) - sx[i]) / u;
  const mentah = jalur.map((_, i) => { const g = f(i), o = sikapDi(g), lari = ruas.some((q) => q.aksi.jenis === "lari" && g >= q.f0 - 1 && g < q.f1 - 2) ? 1 : 0, gerak = jepit(Math.abs(Vh[i]) / (0.02 * u)), j = Math.max(0, i - 2), h = hadap[i], ud = jepit(udara(g) * 1.3), an = ancang(g), dr = darat(g);
    const tangan = [0, 1].map((k) => { const d = k ? 1 : -1, maju = lokal(KK[j][k].p, j) - d * 0.13 * (1 - 0.6 * Math.abs(h)), ay = -maju * (lari ? 0.75 : 0.62) * gerak * (1 - ud), lag = (lengan[i] - badan[i]) * 1.5;
      let X = campur(d * 0.3, d * 0.2, Math.abs(h) * gerak) + ay + lag + badan[i], Y = 0.67 + 0.1 * Math.abs(ay) + (lari ? 0.2 + 0.5 * ay * Math.sign(h || 1) : 0) + Math.abs(lag) * 0.6;
      X += d * (0.16 * ud + 0.07 * jepit(dr * 6)) - Math.sign(h) * 0.16 * an.lengan; Y += 0.36 * ud + 0.1 * jepit(dr * 5) - 0.02 * an.lengan; return [X, Y] as Titik; }) as [Titik, Titik];
    return [o.tangan?.[0][0] ?? tangan[0][0], o.tangan?.[0][1] ?? tangan[0][1], o.tangan?.[1][0] ?? tangan[1][0], o.tangan?.[1][1] ?? tangan[1][1], o.condong ?? 0, o.naik ?? 0, o.kepala?.[0] ?? 0.62 * h, o.kepala?.[1] ?? 0, o.mata?.[0] ?? o.kepala?.[0] ?? 0.8 * hadap[Math.min(N - 1, i + 4)], o.mata?.[1] ?? o.kepala?.[1] ?? 0, o.miring ?? 0, o.senyum ?? 0.25, o.buka ?? 1, o.alis ?? 0, o.alisMiring ?? 0, lari]; });
  const ganti = new Set([...(R.sikap ?? []).map(([s]) => Math.round(s)), ...ruas.flatMap((q) => [Math.floor(q.f0) + 1, Math.ceil(q.f1), ...(q.aksi.jenis === "lari" ? [Math.ceil(q.f0 - 1), Math.ceil(q.f1 - 2)] : [])])]);
  const mulus = mentah.map((m) => [...m]); { const M = m0(mentah[0].length), X = [...M], W = [...M]; let t = 0; for (let i = 2; i < N; i++) { t++; if (ganti.has(f(i))) { for (let k = 0; k < X.length; k++) { const y1 = mulus[i - 1][k], y2 = mulus[i - 2][k]; W[k] = Math.max(-0.07, Math.min(0.07, y1 - y2 - (ganti.has(f(i + 1)) ? 0 : mentah[Math.min(N - 1, i + 1)][k] - mentah[i][k]))); X[k] = y1 - mentah[i][k] + W[k]; } t = 0; } for (let k = 0; k < X.length; k++) mulus[i][k] = mentah[i][k] + luluh(X[k], W[k], t); }
    for (let k = 0; k < 4; k++) lembut(mulus.map((m) => m[k]), 1).forEach((v, i) => { mulus[i][k] = v; }); }
  // Tangan menempel di benda: badan membungkuk atau menurunkan pinggul bila lengannya tidak sampai
  const jangkau = (i: number) => { let cx = 0, cy = 0; const T: ({ x: number; y: number; w: number } | null)[] = [null, null]; for (const r of raih) { const w = halus(r.f - 8, r.f, f(i)) * (1 - halus(r.f + r.lama, r.f + r.lama + 9, f(i))); if (!w) continue; const x = (diLayar([r.titik[0], r.titik[2]]) - sx[i]) / u, y = (r.titik[1] - alasBadan[i]) / u, d = r.tangan ? 1 : -1, bx = badan[i] + mulus[i][4] + d * 0.17 * Math.min(1.15, lebar), by = 1.02, D2 = Math.hypot(x - bx, y - by), lebih = Math.max(0, D2 - LENGAN) + (D2 > LENGAN ? 0.02 : 0); cx += ((x - bx) / D2) * lebih * w; cy += Math.min(0, ((y - by) / D2) * lebih) * w; T[r.tangan] = { x, y, w }; } return { cx, cy, T }; };
  const J = jalur.map((_, i) => jangkau(i)), condong = jalur.map((_, i) => badan[i] + mulus[i][4] + J[i].cx);
  // Pinggul: setinggi mungkin selama kedua kaki yang menapak masih sampai ke tanah, lalu dihaluskan tanpa melewati batas itu
  const pinggulX = (i: number, k: number) => condong[i] * 0.55 + (k ? 1 : -1) * 0.085 * lebar;
  const batas = jalur.map((_, i) => { const g = f(i), terbang = udara(g), melayang = KK[i].every((k) => !k.tapak) && !terbang, mau = mulus[i][5] + J[i].cy + terbang - ancang(g).turun - darat(g) + (melayang ? 0.045 : 0) - 0.018 * mulus[i][15];
    return KK[i].reduce((v, k, j) => { if (!k.tapak) return v; const dx = lokal(k.p, i) - pinggulX(i, j); return Math.min(v, (k.y - alasBadan[i]) / u + 0.055 + Math.sqrt(Math.max(0.01, KAKI ** 2 - dx * dx)) - TEGAK); }, mau); });
  const kecil = batas.map((_, i) => Math.min(...[-2, -1, 0, 1, 2].map((k) => batas[Math.max(0, Math.min(N - 1, i + k))]))), naik = lembut(kecil, 2);
  const tapakKe = (g: number) => Math.max(0, Math.min(N - 1, Math.round(g) + PRA));
  const di = (g: number): Orang => { const i = tapakKe(g), m = mulus[i], o = sikapDi(f(i)), y0 = alasBadan[i];
    const kaki = KK[i].map((k, j) => { let X = lokal(k.p, i), Y = (k.y - y0) / u; if (!k.tapak) { const hx = pinggulX(i, j), hy = TEGAK + naik[i], dx = X - hx, dy = Y + 0.055 - hy, d = Math.hypot(dx, dy); if (d > KAKI) { X = hx + (dx / d) * KAKI; Y = Math.max(Y, hy + (dy / d) * KAKI - 0.055); } } return [X, Y] as Titik; }) as [Titik, Titik];
    const T = [0, 1].map((k) => { const r = J[i].T[k], bebas: Titik = [m[2 * k] + J[i].cx, m[2 * k + 1] + naik[i]]; return r ? [campur(bebas[0], r.x, r.w), campur(bebas[1], r.y, r.w)] : bebas; }) as [Titik, Titik], h = hadap[i], sg = Math.sign(h), kuat = jepit(Math.abs(h) * 1.5), pilin = (lokal(KK[i][1].p, i) - lokal(KK[i][0].p, i) - 0.26) * 0.09 * jepit(Math.abs(Vh[i]) / (0.02 * u));
    const hasil = orang(siapa, f(i), jalur[i][0], jalur[i][1], { angin: 0.03 - 0.9 * (Vh[i] / u), ...o, padat: true, kaki, telapak: [KK[i][0].putar, KK[i][1].putar], lutut: [campur(-1, sg, kuat), campur(1, sg, kuat)], tangan: T, condong: condong[i], naik: naik[i], kepala: [m[6], m[7]], mata: [m[8], m[9]], miring: m[10] + (badan[i] - kepala[i]) * 1.5 - pilin, senyum: m[11], buka: m[12], alis: m[13], alisMiring: m[14] }, R.benih ?? 0, y0);
    return { ...hasil, alas: [KK[i][0].dasar, KK[i][1].dasar] }; };
  return { orang: di, /** Panjang langkah dibanding langkah wajar; jauh dari 1 = jaraknya kurang pas dengan jumlah langkah. */ cocok, /** Frame tiap telapak menapak. */ tapak: ayun.map((a) => ({ f: a.t1, kaki: a.kaki, jenis: a.jenis })), selesai: ruas.length ? ruas[ruas.length - 1].f1 : 0 };
};
const m0 = (k: number) => Array.from({ length: k }, () => 0);
