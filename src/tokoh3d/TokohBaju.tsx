// Tokoh menurut docs/ATURAN-VIDEO.md bagian 25: bentuk dan mata meniru video pantai dan listrik, pakaian berpotongan (baju, lengan, kerah, celana, rok, luaran).
// Kerangka dan posenya sama dengan Tokoh3D, jadi panggung, jalan, dan hiasan kepala tetap bisa dipakai. Satuan: r = jari-jari kepala.
import React, { useMemo } from "react";
import * as THREE from "three";
import { Muka, Pose, Rupa, Tinta } from "./Tokoh3D";
import { bahanTinta, batang, kulit, polos, sendi, TINTA, V3 } from "./tinta";

type C = CanvasRenderingContext2D;
type Corak = (c: C, w: number, h: number) => void;
export type Busana = {
  atas: { warna: string; corak?: Corak; /** Tepi bawah baju, 0 = pangkal kaki, 1 = leher. */ bawah: number; /** Baju dimasukkan ke celana. */ masuk?: boolean; /** Panjang lengan baju: 0 tanpa lengan, 0,4 pendek, 0,95 panjang. */ lengan: number; lebar?: number; ujung?: string; kerah: "kemeja" | "bulat" | "v" | "tudung"; warnaKerah?: string };
  luar?: { warna: string; corak?: Corak; bawah: number; buka: number; lengan: number; ujung?: string; kerah?: boolean };
  celana?: { warna: string; /** 1 = sampai mata kaki. */ panjang: number; lebar?: number; lipat?: string };
  rok?: { warna: string; corak?: Corak; /** Pangkal rok di badan (0-1). */ atas: number; /** Panjang ke bawah dari pangkal kaki, dalam r. */ panjang: number; mekar: number; /** Pangkal rok di luar baju (gaun, tunik); tanpa ini pangkalnya tersembunyi di balik baju. */ luar?: boolean };
  sabuk?: string; sepatu: { jenis: "sepatu" | "sandal"; warna: string; sol?: string; /** Warna sebelah kiri tokoh bila berbeda. */ warna2?: string };
  /** Benda di badan: tali, tas, celemek, pin. P(az, t, luar) = titik di permukaan baju. */ hias?: (P: (az: number, t: number, luar?: number) => V3, r: number) => { g: THREE.BufferGeometry; w: string; t?: number; pos?: V3; /** Lembar datar [nu, nv]: diberi garis tinta di sekelilingnya. */ tepi?: [number, number] }[];
};

const PI = Math.PI, halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const kanvas = (warna: string, g?: Corak) => { const k = document.createElement("canvas"); k.width = 1024; k.height = 640; const c = k.getContext("2d")!; c.fillStyle = warna; c.fillRect(0, 0, 1024, 640); g?.(c, 1024, 640); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const tali = (p: V3[], r: number, tutup = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map((q) => new THREE.Vector3(...q)), tutup), p.length * 3, r, 8, tutup);
/** Pipa kain mengikuti anggota badan: jari-jari berubah sepanjang jalur, dipotong di `sampai` (0-1). */
const pipa = (titik: V3[], sampai: number, jari: (t: number) => number) => {
  const p = titik.map((q) => new THREE.Vector3(...q)), j = new THREE.CurvePath<THREE.Vector3>(); let dari = p[0];
  for (let i = 1; i < p.length - 1; i++) { const m = p[i].clone().lerp(p[i - 1], 0.34), k = p[i].clone().lerp(p[i + 1], 0.34); j.add(new THREE.LineCurve3(dari, m)); j.add(new THREE.QuadraticBezierCurve3(m, p[i], k)); dari = k; }
  j.add(new THREE.LineCurve3(dari, p[p.length - 1]));
  const N = 26, jalur = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) => j.getPointAt((i / 14) * sampai))), g = new THREE.TubeGeometry(jalur, N, 1, 20), a = g.getAttribute("position"), v = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { const c = jalur.getPointAt(i / N); for (let k = 0; k <= 20; k++) { const n = i * 21 + k; v.fromBufferAttribute(a, n).sub(c).multiplyScalar(jari(i / N)).add(c); a.setXYZ(n, v.x, v.y, v.z); } }
  const ujung: V3[] = Array.from({ length: 20 }, (_, k) => v.fromBufferAttribute(a, N * 21 + k).toArray() as V3), manset: V3[] = Array.from({ length: 20 }, (_, k) => v.fromBufferAttribute(a, (N - 3) * 21 + k).toArray() as V3);
  return { g, ujung, manset };
};

/** Garis tinta di sekeliling lembar datar hasil kulit(nu, nv). */
const sekeliling = (g: THREE.BufferGeometry, nu: number, nv: number, r: number) => {
  const p = g.getAttribute("position"), v = new THREE.Vector3(), i: number[] = [];
  for (let a = 0; a < nu; a++) i.push(a); for (let b = 0; b < nv; b++) i.push(b * (nu + 1) + nu); for (let a = nu; a > 0; a--) i.push(nv * (nu + 1) + a); for (let b = nv; b > 0; b--) i.push(b * (nu + 1));
  const j = new THREE.CurvePath<THREE.Vector3>(), q = i.map((k) => v.fromBufferAttribute(p, k).clone()).filter((x, k, s) => !k || x.distanceTo(s[k - 1]) > 1e-4); q.push(q[0].clone());
  for (let k = 1; k < q.length; k++) j.add(new THREE.LineCurve3(q[k - 1], q[k]));
  return new THREE.TubeGeometry(j, q.length * 2, r, 6);
};

const rakit = (R: Rupa) => {
  const { r } = R, B = R.busana!, [kw, kh, rahang] = R.kepala, [bw, bh, perut] = R.badan;
  const KEP: Muka = (az, el, luar = 0) => { const s = Math.sin(el), c = Math.cos(el), w = kw * (1 - rahang * s * 0.5) + luar, h = kh + luar; return [Math.sin(az) * c * w * r, s * h * r, Math.cos(az) * c * w * 0.96 * r]; };
  /** Setengah lebar badan di ketinggian t: pinggul membulat, pinggang ramping, bahu sempit. `perut` menambah isi di depan-tengah. */
  const lebar = (t: number) => { const isi = bw * (1 - 0.2 * halus(0.18, 0.62, t) - 0.08 * halus(0.7, 0.95, t) + perut * Math.sin(Math.min(1, t * 1.35) * PI) * 0.5), b = 1 - Math.min(1, t / 0.2), a = 1 - Math.min(1, (1 - t) / 0.2); return isi * (1 - b ** 2.5) ** 0.4 * (1 - 0.72 * a ** 2.4); };
  const P = (az: number, t: number, luar = 0): V3 => { const w = lebar(t) + luar; return [Math.sin(az) * w * r, t * bh * r, (Math.cos(az) * w * 0.84 + (Math.cos(az) > 0 ? perut * 0.35 * Math.sin(t * PI) * Math.cos(az) : 0)) * r]; };
  const oval = (az: number, el: number, a: number, b: number, luar: number, bentuk?: (f: number) => [number, number]) => kulit((u, v) => { const f = u * 2 * PI, [x, y] = bentuk ? bentuk(f) : [Math.cos(f), Math.sin(f)]; return KEP(az + x * a * v, el + y * b * v, luar); }, 30, 5, true);
  const pita = (titik: (t: number) => [number, number], tebal: (t: number) => number, luar: number) => kulit((u, v) => { const [a, e] = titik(u); return KEP(a, e + (v - 0.5) * tebal(u), luar); }, 20, 3);
  const cincin = (t: number, luar: number, tb: number, tinggi?: (az: number) => number) => tali(Array.from({ length: 40 }, (_, i) => { const az = -PI + (i / 40) * 2 * PI; return P(az, t + (tinggi?.(az) ?? 0), luar); }), tb * r, true);
  /** Lembar kain di badan dari t0 (bawah) ke t1, melebar sedikit di keliman. */
  const lembar = (t0: number, t1: number, luar: number, lebih = 0.03, dari = -PI, sampai = PI) => kulit((u, v) => { const az = dari + (sampai - dari) * u, t = t0 + (t1 - t0) * v; return P(az, t, luar + lebih * (1 - v) ** 3 + 0.012 * Math.sin(az * 5 + 1) * (1 - v) ** 2); }, 72, 30, false, (u, _v, p) => [(dari + (sampai - dari) * u + PI) / (2 * PI), p[1] / (bh * r)]);
  const { atas: A, luar: L, celana } = B, dasar = celana?.warna ?? B.rok?.warna ?? A.warna, bagian: { g: THREE.BufferGeometry; m: THREE.Material; t: number }[] = [], tinta: THREE.BufferGeometry[] = [];
  const kain = (w: string, c?: Corak) => bahanTinta({ map: kanvas(w, c), kilau: "kain" }), polosKain = (w: string) => bahanTinta({ warna: w, kilau: "kain" });
  const mA = kain(A.warna, A.corak);
  bagian.push({ g: kulit((u, v) => P(-PI + 2 * PI * u, v), 56, 40), m: polosKain(dasar), t: 0.085 });
  bagian.push({ g: lembar(A.masuk ? 0.26 : A.bawah, 1, 0.045, A.masuk ? 0 : 0.045), m: mA, t: 0.085 });
  if (!A.masuk) tinta.push(cincin(A.bawah, 0.1, 0.04, (az) => 0.004 * Math.sin(az * 5)));
  if (A.masuk) { bagian.push({ g: lembar(0, 0.33, 0.075, 0), m: polosKain(dasar), t: 0.075 }); tinta.push(cincin(0.33, 0.085, 0.03)); }
  if (B.sabuk) { bagian.push({ g: lembar(0.29, 0.37, 0.1, 0), m: polosKain(B.sabuk), t: 0.035 }); bagian.push({ g: kulit((u, v) => P(-0.16 + 0.32 * u, 0.283 + 0.094 * v, 0.14), 6, 4), m: polosKain("#f0c65a"), t: 0 }); tinta.push(sekeliling(bagian[bagian.length - 1].g, 6, 4, 0.024 * r)); }
  // Kerah
  const wK = A.warnaKerah ?? A.warna;
  if (A.kerah === "bulat") { bagian.push({ g: cincin(0.86, 0.05, 0.06, (az) => -0.05 * Math.max(0, Math.cos(az)) ** 2), m: polosKain(wK), t: 0.03 }); }
  if (A.kerah === "v") for (const s of [-1, 1]) bagian.push({ g: tali([P(s * 1.5, 0.92, 0.07), P(s * 0.75, 0.86, 0.075), P(s * 0.3, 0.74, 0.075), P(0, 0.62, 0.07)], 0.055 * r), m: polosKain(wK), t: 0.03 });
  const kerahLipat = (w: string, luar: number, buka = 0.04) => { for (const s of [-1, 1]) bagian.push({ g: kulit((u, v) => { const az = s * (buka + (1.9 - buka) * u), puncak = 0.925 - 0.045 * Math.cos(az), ujung = Math.max(0, 1 - Math.abs(u - 0.22) / 0.22) * 0.1; return P(az, puncak - v * (0.085 + ujung), luar + 0.05 * Math.sin(v * PI) + 0.015 * v); }, 26, 8, s < 0), m: polosKain(w), t: 0 }); for (const x of bagian.slice(-2)) tinta.push(sekeliling(x.g, 26, 8, 0.026 * r)); };
  if (A.kerah === "kemeja" && !L?.kerah) kerahLipat(wK, 0.07);
  if (A.kerah === "tudung") { bagian.push({ g: tali(Array.from({ length: 30 }, (_, i) => { const az = -PI + (i / 30) * 2 * PI, b = (1 - Math.cos(az)) / 2; return P(az, 0.85 + 0.03 * b, 0.1 + 0.2 * b); }), 0.15 * r, true), m: polosKain(wK), t: 0.07 }); for (const s of [-1, 1]) bagian.push({ g: tali([P(s * 0.26, 0.78, 0.13), P(s * 0.3, 0.68, 0.1), P(s * 0.27, 0.57, 0.1)], 0.028 * r), m: polosKain("#fff6e4"), t: 0.022 }); }
  // Luaran terbuka di depan
  if (L) {
    const g = kulit((u, v) => { const az = L.buka + (2 * PI - 2 * L.buka) * u, t = L.bawah + (0.97 - L.bawah) * v; return P(az, t, 0.11 + 0.05 * (1 - v) ** 3 + 0.05 * Math.max(0, Math.cos(az)) ** 6 * (1 - v)); }, 80, 28, false, (u, _v, p) => [((L.buka + (2 * PI - 2 * L.buka) * u) / (2 * PI) + 0.5) % 1.0001, p[1] / (bh * r)]);
    bagian.push({ g, m: kain(L.warna, L.corak), t: 0.08 });
    for (const s of [0, 1]) { const q = g.getAttribute("position"); tinta.push(tali(Array.from({ length: 15 }, (_, i) => new THREE.Vector3().fromBufferAttribute(q, i * 2 * 81 + s * 80).toArray() as V3), 0.036 * r)); }
    { const q = g.getAttribute("position"); tinta.push(tali(Array.from({ length: 41 }, (_, i) => new THREE.Vector3().fromBufferAttribute(q, i * 2).toArray() as V3), 0.036 * r)); }
    if (L.kerah) kerahLipat(L.warna, 0.15, L.buka * 0.7);
  }
  const mB = B.hias?.((az, t, luar = 0) => P(az, t, luar + 0.06), r).map((x) => ({ ...x, m: polosKain(x.w) })) ?? [];
  for (const x of mB) if (x.tepi) tinta.push(sekeliling(x.g, ...x.tepi, 0.024 * r));
  const S = B.sepatu, kaki = (l: number, tg: number, naik = 0) => kulit((u, v) => { const f = 2 * PI * u, w = Math.max(0, Math.sin(v * PI)) ** 0.42; return [Math.cos(f) * w * l * r, (Math.max(-0.02 * w, Math.sin(f) * w * tg * (1.15 - 0.45 * v)) + naik) * r, (-0.2 + 0.62 * v) * r]; }, 24, 18, true);
  return {
    KEP, P, oval, pita, lebar, bagian, tinta, hias: mB, gKepala: kulit((u, v) => KEP(-PI + 2 * PI * u, -PI / 2 + PI * v), 60, 40),
    mKulit: bahanTinta({ warna: "#ffffff", kilau: "kulit" }), mRuas: bahanTinta({ warna: "#17110f", kilau: "garis" }), mCelana: polosKain(celana?.warna ?? "#444"), mLipat: polosKain(celana?.lipat ?? celana?.warna ?? "#444"),
    mTutup: new THREE.MeshBasicMaterial({ color: new THREE.Color((L && L.lengan > 0 ? L.warna : A.warna)).multiplyScalar(0.55), side: THREE.DoubleSide }),
    mLengan: polosKain(L && L.lengan > 0 ? L.warna : A.warna), mLenganA: polosKain(A.warna), mUjung: polosKain((L && L.lengan > 0 ? L.ujung : A.ujung) ?? (L && L.lengan > 0 ? L.warna : A.warna)), mRok: B.rok && kain(B.rok.warna, B.rok.corak),
    gSepatu: S.jenis === "sepatu" ? kaki(0.2, 0.25, 0.07) : kaki(0.14, 0.14, 0.09), gSol: kaki(0.225, 0.075, 0.035), mSepatu: bahanTinta({ warna: S.jenis === "sepatu" ? S.warna : "#17110f" }), mSol: bahanTinta({ warna: S.sol ?? S.warna }), mSol2: bahanTinta({ warna: S.warna2 ?? S.sol ?? S.warna }),
    gTaliSandal: S.jenis === "sandal" ? [-1, 1].map((s) => batang([[0, 0.21 * r, 0.2 * r], [s * 0.1 * r, 0.2 * r, 0.06 * r], [s * 0.18 * r, 0.09 * r, -0.04 * r]], 0.035 * r, 8)) : [],
  };
};

const Rok: React.FC<{ R: Rupa; a: ReturnType<typeof rakit>; angin: [number, number]; langkah: number }> = ({ R, a, angin: [ax, az0], langkah }) => {
  const b = R.busana!.rok!, { r } = R, bh = R.badan[1];
  const g = useMemo(() => {
    const kain = kulit((u, v) => { const az = -PI + 2 * PI * u, y0 = b.atas * bh, y = y0 - v * (y0 + b.panjang), t = Math.max(0.2, y / bh), w = a.lebar(t) + (b.luar ? 0.08 : 0.01 + 0.07 * halus(0, 0.3, v)) + b.mekar * v ** 1.6 + v * v * (0.035 * Math.sin(az * 8 + 0.6) + 0.02 * Math.sin(az * 5 + 2)), k = v * v; return [(Math.sin(az) * w + ax * 0.22 * k) * r, (y + 0.03 * k * Math.sin(az * 8 + 0.6)) * r, (Math.cos(az) * (w * 0.86 + langkah * k) + az0 * 0.22 * k) * r]; }, 96, 20, true, (u, v) => [u, 1 - v]);
    const p = kain.getAttribute("position"), tepi = tali(Array.from({ length: 96 }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, 20 * 97 + i).toArray() as V3), 0.042 * r, true);
    return { kain, tepi };
  }, [R, a, b, r, bh, ax, az0, langkah]);
  return <><Tinta g={g.kain} bahan={a.mRok!} tebal={0.08 * r} /><mesh geometry={g.tepi} material={polos(TINTA)} /></>;
};

/** Kerudung yang jatuh mengikuti bahu, bukan lonceng. */
const Kerudung: React.FC<{ R: Rupa; a: ReturnType<typeof rakit>; angin: [number, number] }> = ({ R, a, angin: [ax, az1] }) => {
  const { r } = R;
  const b = useMemo(() => {
    const buka = (f: number) => { const x = Math.cos(f), y = Math.sin(f); return { az: x * 0.9, el: 0.03 + y * (y > 0 ? 0.66 : 0.84) }; };
    const blk = new THREE.Vector3(0, 0.12, -1).normalize();
    const T = (f: number, v: number): V3 => { const { az, el } = buka(f), d = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), sud = d.angleTo(blk), s = Math.sin(sud), p = d.multiplyScalar(Math.sin((1 - v) * sud) / s).add(blk.clone().multiplyScalar(Math.sin(v * sud) / s)), q = a.KEP(Math.atan2(p.x, p.z), Math.asin(p.y), 0.09 + 0.03 * Math.sin(v * PI)); q[2] -= 0.08 * v * v * r; return q; };
    const tudung = kulit((u, v) => T(u * 2 * PI, v * 0.99999), 72, 30, true), tepi = tali(Array.from({ length: 40 }, (_, i) => T((i / 40) * 2 * PI, 0)), 0.045 * r, true), lw = a.lebar(0.8), dy = -(R.badan[1] + R.kepala[1] - 0.17);
    const kain = kulit((u, v) => { const az = -PI + 2 * PI * u, c = Math.cos(az), jatuh = (1.0 + 0.32 * Math.max(0, c) ** 2 + 0.1 * Math.max(0, -c)) * v, w = 0.66 + (lw + 0.17 + 0.1 * Math.max(0, -c) - 0.66) * halus(0, 0.6, v) + v * (0.03 * Math.sin(az * 8 + 1) + 0.02 * Math.sin(az * 13)), k = v * v * 0.12; return [(Math.sin(az) * w + ax * k) * r, (dy + R.badan[1] + 0.12 - jatuh) * r, (c * w * 0.92 + 0.04 + az1 * k) * r]; }, 96, 18, true);
    const p = kain.getAttribute("position"), kelim = tali(Array.from({ length: 96 }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, 18 * 97 + i).toArray() as V3), 0.038 * r, true);
    return { tudung, tepi, kain, kelim, m: bahanTinta({ warna: R.hijab!, kilau: "kain" }) };
  }, [R, a, r, ax, az1]);
  return <><Tinta g={b.tudung} bahan={b.m} tebal={0.095 * r} /><Tinta g={b.tepi} bahan={b.m} tebal={0.035 * r} /><Tinta g={b.kain} bahan={b.m} tebal={0.075 * r} /><mesh geometry={b.kelim} material={polos(TINTA)} /></>;
};

/** Bagian dalam ujung lengan baju: menutup lubangnya supaya tidak terlihat sebagai cincin hitam saat tangan mengarah ke kamera. */
const tutupLengan = (ring: V3[]) => { const n = ring.length, c = [0, 1, 2].map((k) => ring.reduce((a, q) => a + q[k], 0) / n), v: number[] = []; ring.forEach((q, i) => { const w = ring[(i + 1) % n]; v.push(...c, ...q, ...w); }); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g; };

export const TokohBaju: React.FC<{ rupa: Rupa; pose: Pose; pos?: V3; arah?: number; children?: React.ReactNode }> = ({ rupa: R, pose: P, pos = [0, 0, 0], arah = 0, children }) => {
  const { r } = R, [bw, bh] = R.badan, B = R.busana!, a = useMemo(() => rakit(R), [R]);
  const G = P.pinggul ?? [0, 0, 0], pinggul: V3 = [G[0], R.kaki * r + G[1], G[2]], tekukK = P.tekukKaki ?? [0, 0], bibir = P.bibir ?? 1, cond = P.condong ?? [0, 0, 0], kep = P.kepala ?? [0, 0, 0], mata = P.mata ?? [0, 0], senyum = P.senyum ?? 0.4, mulut = P.mulut ?? 0, alis = P.alis ?? 0, kedip = P.kedip ?? 0;
  const w = useMemo(() => {
    const { oval, pita } = a, [ma, mb] = R.mata, d = 0.35, buka = Math.max(0.06, 1 - kedip), y = 0.08;
    const bentuk = (f: number): [number, number] => [Math.cos(f), Math.sin(f) > 0 ? Math.sin(f) * 0.42 + senyum * 0.35 * Math.cos(f) ** 2 : Math.sin(f) * (1 + senyum * 0.3) + senyum * 0.35 * Math.cos(f) ** 2];
    const ix = Math.max(-1, Math.min(1, mata[0])) * (ma - 0.1), iy = Math.max(-1, Math.min(1, mata[1])) * (mb - 0.13);
    return {
      tepi: [-1, 1].map((s) => oval(s * d, y, ma + 0.045, mb * buka + 0.045, 0.012)), putih: buka > 0.2 ? [-1, 1].map((s) => oval(s * d, y, ma, mb * buka, 0.02)) : [],
      hitam: buka > 0.35 ? [-1, 1].map((s) => oval(s * d + ix, y + iy * buka, 0.105, Math.min(0.115, mb * buka * 0.9), 0.028)) : [], titik: buka > 0.6 ? [-1, 1].map((s) => oval(s * d + ix - 0.035, y + 0.042 + iy * buka, 0.034, 0.036, 0.036)) : [],
      bulu: R.lentik ? [-1, 1].flatMap((s) => [0, 1].map((i) => batang([a.KEP(s * (d + (ma + 0.03) * (0.88 - i * 0.34)), y + (mb * buka + 0.03) * (0.5 + i * 0.36), 0.03), a.KEP(s * (d + ma + 0.13 - i * 0.09), y + mb * buka + 0.05 + i * 0.05, 0.05)], 0.02 * r, 6))) : [],
      alis: [-1, 1].map((s) => pita((t) => { const x = (t - 0.5) * 2; return [s * d + x * 0.2, y + mb + 0.13 + alis * 0.09 + s * x * (alis < 0 ? -0.05 - 0.2 * alis : -0.05 * (1 + alis)) - x * x * 0.06]; }, (t) => R.alis * (0.55 + 0.45 * Math.sin(t * PI)), 0.03)),
      mulut: mulut > 0.05 ? [oval(0, -0.46, (0.2 + 0.05 * senyum) * bibir, 0.06 + 0.17 * mulut, 0.014, bentuk), oval(0, -0.475, (0.2 + 0.05 * senyum) * bibir - 0.03, 0.025 + 0.145 * mulut, 0.022, bentuk), oval(0.01, -0.5 - 0.1 * mulut, 0.09 * bibir, 0.05 * mulut + 0.01, 0.03)] : [pita((t) => { const x = (t - 0.5) * 2; return [x * 0.22, -0.48 + senyum * 0.13 * x * x]; }, (t) => 0.06 * (0.5 + 0.5 * Math.sin(t * PI)), 0.02)],
      pipi: R.pipi ? [-1, 1].map((s) => oval(s * 0.66, -0.2, 0.11, 0.07, 0.008)) : [],
    };
  }, [a, R, r, mata[0], mata[1], senyum, mulut, alis, kedip, bibir]);
  const mB = useMemo(() => ({ hitam: polos(TINTA), putih: polos("#ffffff"), rongga: polos("#7d1f26"), lidah: polos("#e4736f"), pipi: polos("#f6b9b8") }), []);
  const ruas = useMemo(() => {
    const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...cond)).setPosition(...pinggul), dunia = (p: V3) => new THREE.Vector3(...p).applyMatrix4(M).toArray() as V3;
    const L = (R.lengan * r) / 2, K = (R.kaki * r + 0.12 * r) / 2, R1 = 0.078 * r, kaki = P.kaki ?? [[-0.42 * bw * r, 0, 0.02], [0.42 * bw * r, 0, 0.02]], xb = a.lebar(0.77) * 0.93;
    const lengan = P.tangan.map((t, i) => { const s = i ? 1 : -1, bahu = dunia([s * xb * r, bh * 0.77 * r, 0.02 * r]); return { bahu, ...sendi(bahu, t, L, L, P.siku?.[i] ?? [s * 0.8, -0.5, -0.4]), s }; });
    const jari = lengan.flatMap<THREE.BufferGeometry>(({ sendi: a0, ujung: b0, s }, i) => {
      const g = P.genggam?.[i], d = new THREE.Vector3(...b0).sub(new THREE.Vector3(...a0)).normalize(), A = new THREE.Vector3(...b0);
      if (g) { const sb = new THREE.Vector3(...g).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), sb); return [-1.2, -0.4, 0.4, 1.2].map((n) => { const t = new THREE.TorusGeometry(0.15 * r, 0.052 * r, 8, 18, PI * 1.75); t.applyQuaternion(q); t.translate(...A.clone().addScaledVector(sb, n * 0.115 * r).toArray()); return t; }); }
      const sm = new THREE.Vector3(0, 0, 1).cross(d).normalize();
      return [-0.75, -0.25, 0.25, 0.75].map((n) => { const u = d.clone().addScaledVector(sm, n * 0.9).normalize(); return batang([b0, A.clone().addScaledVector(u, 0.17 * r).toArray() as V3, A.clone().addScaledVector(u, 0.27 * r).addScaledVector(d, 0.04 * r).toArray() as V3], 0.04 * r, 8); }).concat([batang([b0, A.clone().addScaledVector(sm, -s * 0.2 * r).addScaledVector(d, 0.02 * r).toArray() as V3], 0.04 * r, 8)]);
    });
    const tungkai = kaki.map((f, i) => { const s = i ? 1 : -1, h = dunia([s * 0.42 * bw * r, 0.1 * r, 0]), tk = tekukK[i], t: V3 = [f[0], f[1] + 0.17 * r * Math.cos(tk), f[2] + 0.17 * r * Math.sin(tk)]; return { h, ...sendi(h, t, K, K, [s * 0.15, 0, 1]), f, s, tk }; });
    const lenganBaju = (n: number, tb: number) => lengan.map((l) => pipa([l.bahu, l.sendi, l.ujung], n, (t) => (tb + 0.05 * (1 - t) ** 2 + (n < 0.6 ? 0.05 * t : -0.02 * t)) * r));
    const Lu = B.luar && B.luar.lengan > 0 ? B.luar : undefined, lb = B.atas.lebar ?? 0.17;
    const baju = Lu ? lenganBaju(Lu.lengan, lb + 0.02) : B.atas.lengan > 0 ? lenganBaju(B.atas.lengan, lb) : [], dalam = Lu && B.atas.lengan > Lu.lengan ? lenganBaju(B.atas.lengan, lb - 0.03) : [];
    const c = B.celana, celana = c ? tungkai.map((t) => pipa([dunia([t.s * 0.3 * bw * r, 0.42 * r, 0]), t.h, t.sendi, t.ujung], c.panjang * 0.96, (v) => ((c.lebar ?? 0.19) + 0.13 * (1 - v) ** 3 + (c.panjang < 0.7 ? 0.05 * v : 0)) * r)) : [];
    return { g: [...lengan.map((l) => batang([l.bahu, l.sendi, l.ujung], R1)), ...tungkai.map((t) => batang([t.h, t.sendi, t.ujung], R1))], jari, bulat: [...lengan.map((l) => l.ujung), ...tungkai.map((t) => t.ujung)], tungkai, baju, dalam, celana, tutup: [...baju, ...dalam].map((x) => tutupLengan(x.ujung)), cincin: [...baju, ...dalam, ...celana].map((x) => tali(x.ujung, 0.056 * r, true)), manset: [...((Lu?.ujung ?? B.atas.ujung) ? baju : []), ...(c?.lipat ? celana : [])].map((x) => tali(x.manset, 0.03 * r, true)) };
  }, [R, a, JSON.stringify(P)]);
  const kecil = useMemo(() => new THREE.SphereGeometry(0.115 * r, 16, 14), [r]), tKep: V3 = [0, (bh + R.kepala[1] - 0.17) * r, 0.04 * r], kz = P.kaki ? Math.max(Math.abs(P.kaki[0][2] - G[2]), Math.abs(P.kaki[1][2] - G[2])) / r : 0;
  return (
    <group position={pos} rotation={[0, arah, 0]}>
      <group position={pinggul} rotation={cond}>
        {a.bagian.map((x, i) => <Tinta key={i} g={x.g} bahan={x.m} tebal={x.t * r} />)}
        {a.tinta.map((g, i) => <mesh key={i} geometry={g} material={mB.hitam} />)}
        {a.hias.map((x, i) => <Tinta key={i} g={x.g} bahan={x.m} tebal={(x.t ?? 0.035) * r} pos={x.pos} />)}
        {B.rok && <Rok R={R} a={a} angin={P.angin ?? [0, 0]} langkah={Math.round(Math.min(0.5, kz * 0.55) * 50) / 50} />}
        <group position={tKep} rotation={[kep[0], kep[1], kep[2]]}>
          <Tinta g={a.gKepala} bahan={a.mKulit} tebal={0.1 * r} />
          {(["tepi", "putih", "hitam", "titik", "bulu", "alis"] as const).map((n) => w[n].map((g, i) => <mesh key={n + i} geometry={g} material={n === "putih" || n === "titik" ? mB.putih : mB.hitam} />))}
          {w.mulut.map((g, i) => <mesh key={i} geometry={g} material={[mB.hitam, mB.rongga, mB.lidah][i]} />)}
          {w.pipi.map((g, i) => <mesh key={i} geometry={g} material={mB.pipi} />)}
          {R.hias && <R.hias R={R} KEP={a.KEP} />}
          {R.hijab && <Kerudung R={R} a={a} angin={P.angin ?? [0, 0]} />}
        </group>
      </group>
      {[...ruas.g, ...ruas.jari].map((g, i) => <mesh key={i} geometry={g} material={i < ruas.g.length ? a.mRuas : mB.hitam} castShadow receiveShadow />)}
      {ruas.bulat.map((p, i) => <mesh key={i} position={p} geometry={kecil} material={mB.hitam} castShadow />)}
      {ruas.celana.map((x, i) => <Tinta key={i} g={x.g} bahan={a.mCelana} tebal={0.06 * r} />)}
      {ruas.dalam.map((x, i) => <Tinta key={i} g={x.g} bahan={a.mLenganA} tebal={0.055 * r} />)}
      {ruas.baju.map((x, i) => <Tinta key={i} g={x.g} bahan={a.mLengan} tebal={0.06 * r} />)}
      {ruas.tutup.map((g, i) => <mesh key={i} geometry={g} material={a.mTutup} />)}
      {[...ruas.cincin, ...ruas.manset].map((g, i) => <mesh key={i} geometry={g} material={mB.hitam} />)}
      {ruas.tungkai.map((t, i) => <group key={i} position={t.f} rotation={[t.tk, t.s * 0.3 * (1 - Math.min(1, Math.abs(t.tk) * 3)), 0]}><Tinta g={a.gSol} bahan={i ? a.mSol2 : a.mSol} tebal={0.045 * r} /><Tinta g={a.gSepatu} bahan={a.mSepatu} tebal={B.sepatu.jenis === "sepatu" ? 0.045 * r : 0} />{a.gTaliSandal.map((g, j) => <Tinta key={j} g={g} bahan={i ? a.mSol2 : a.mSol} tebal={0.018 * r} />)}</group>)}
      {children}
    </group>
  );
};
