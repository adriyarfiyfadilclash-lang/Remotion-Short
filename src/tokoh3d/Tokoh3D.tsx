// Tokoh stickman kepala putih sebagai benda 3D sungguhan. Satuan: r = jari-jari kepala; kaki di y = 0, menghadap +z.
import React, { useMemo } from "react";
import * as THREE from "three";
import { bahanGaris, bahanTinta, batang, kulit, polos, sendi, TINTA, V3 } from "./tinta";
import { Busana, TokohBaju } from "./TokohBaju";

export type Rupa = {
  r: number; /** Kepala: lebar, tinggi, rahang (+ lebar di bawah, - runcing). */ kepala: V3;
  /** Badan (dalam r): setengah lebar, tinggi, perut. */ badan: V3; kaki: number; lengan: number;
  baju: (c: CanvasRenderingContext2D, w: number, h: number) => void; bawah?: { warna: string; tinggi: number; mekar: number };
  alis: number; mata: [number, number]; alas: string; rambut?: string; ikat?: string; hijab?: string; kumis?: string; pipi?: boolean;
  /** Rambut, topi, kacamata, dan hiasan kepala lain; digambar di ruang kepala. */ hias?: React.FC<{ R: Rupa; KEP: Muka }>;
  /** Pakaian berpotongan; bila diisi, tokoh digambar oleh TokohBaju (docs/ATURAN-VIDEO.md bagian 25). */ busana?: Busana; /** Bulu mata lentik. */ lentik?: boolean;
};
export type Pose = { condong?: V3; kepala?: V3; mata?: [number, number]; mulut?: number; senyum?: number; alis?: number; kedip?: number; tangan: [V3, V3]; /** Angin menurut arah tokoh: [ke kanan tokoh, ke depan tokoh]. */ angin?: [number, number]; genggam?: [V3 | null, V3 | null]; siku?: [V3, V3]; kaki?: [V3, V3]; /** Tekuk telapak (radian): + tumit naik, - ujung kaki naik. */ tekukKaki?: [number, number]; /** Geseran pinggul dari berdiri tegak. */ pinggul?: V3; /** Lebar bibir: 1 biasa, kecil untuk O dan U, lebar untuk I dan E. */ bibir?: number };

/** Titik di permukaan kepala dari sudut (kiri-kanan, naik-turun) dan jarak keluar dalam r. */
export type Muka = (az: number, el: number, luar?: number) => V3;

const PI = Math.PI;
/** Garis tinta di tepi bawah kain yang terbuka. */
const keliman = (g: THREE.BufferGeometry, nu: number, nv: number, r: number) => { const p = g.getAttribute("position"), k = nv * (nu + 1); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: nu }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, k + i)), true), nu * 2, r, 6, true); };
const kanvasT = (w: number, h: number, g: (c: CanvasRenderingContext2D) => void) => { const k = document.createElement("canvas"); k.width = w; k.height = h; g(k.getContext("2d")!); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

/** Satu bentuk beserta garis tintanya. */
export const Tinta: React.FC<{ g: THREE.BufferGeometry; bahan: THREE.Material; tebal?: number; pos?: V3; rot?: V3; skala?: number }> = ({ g, bahan, tebal = 0.02, pos, rot, skala }) => (
  <group position={pos} rotation={rot} scale={skala}>
    <mesh geometry={g} material={bahan} castShadow receiveShadow />
    {tebal > 0 && <mesh geometry={g} material={bahanGaris(tebal)} />}
  </group>
);

const rakit = (R: Rupa) => {
  const { r } = R, [kw, kh, rahang] = R.kepala, [bw, bh, perut] = R.badan;
  const KEP = (az: number, el: number, luar = 0): V3 => { const s = Math.sin(el), c = Math.cos(el), w = kw * (1 - rahang * s * 0.5) + luar, h = kh + luar; return [Math.sin(az) * c * w * r, s * h * r, Math.cos(az) * c * w * 0.96 * r]; };
  const BADAN = (az: number, el: number, luar = 0): V3 => { const t = Math.sin(el), R0 = (1 - Math.abs(t) ** 2.7) ** (1 / 2.7) * bw * (1 - perut * t) + luar; return [Math.sin(az) * R0 * r, ((t + 1) / 2) * bh * r, (Math.cos(az) * R0 * 0.88 + 0.07 * Math.cos((t * PI) / 2)) * r]; };
  const bola = (F: typeof KEP, luar = 0, e0 = -PI / 2, e1 = PI / 2, nu = 56, nv = 36) => kulit((u, v) => F(-PI + 2 * PI * u, e0 + (e1 - e0) * v, luar), nu, nv);
  /** Bidang yang melengkung menempel di muka: pusat (az, el), jari-jari sudut. */
  const oval = (az: number, el: number, a: number, b: number, luar: number, miring = 0, bentuk?: (f: number) => [number, number]) => kulit((u, v) => { const f = u * 2 * PI, [x, y] = bentuk ? bentuk(f) : [Math.cos(f), Math.sin(f)], X = x * a * v, Y = y * b * v; return KEP(az + X * Math.cos(miring) - Y * Math.sin(miring), el + X * Math.sin(miring) + Y * Math.cos(miring), luar); }, 28, 5, true);
  const pita = (titik: (t: number) => [number, number], tebal: (t: number) => number, luar: number) => kulit((u, v) => { const [a, e] = titik(u); return KEP(a, e + (v - 0.5) * tebal(u), luar); }, 20, 3);
  const baju = kanvasT(1024, 512, (c) => { R.baju(c, 1024, 512); if (R.bawah) { c.fillStyle = "#3a2f3c"; c.fillRect(0, 512 * (1 - R.bawah.tinggi * 0.75), 1024, 512); } });
  const gKelim = undefined as THREE.BufferGeometry | undefined;
  const hasil = {
    KEP, BADAN, oval, pita,
    gKepala: bola(KEP), gBadan: kulit((u, v) => BADAN(-PI + 2 * PI * u, -PI / 2 + PI * v), 56, 40, false, (u, _v, p) => [u, p[1] / (bh * r)]),
    mKulit: bahanTinta({ warna: "#ffffff" }), mBaju: bahanTinta({ map: baju, kilau: "badan" }), mRuas: bahanTinta({ warna: "#1d1613", kilau: "ruas" }), mAlas: bahanTinta({ warna: R.alas }),
    gBawah: R.bawah && kulit((u, v) => { const az = -PI + 2 * PI * u, b = R.bawah!, y = b.tinggi * (1 - v) * bh, t = Math.min(0.97, Math.max(-0.97, (2 * y) / bh - 1)), dasar = (1 - Math.abs(Math.max(t, -0.35)) ** 2.7) ** (1 / 2.7) * bw * (1 - perut * t) + 0.05 + b.mekar * v * v, lipat = 0.045 * v * Math.sin(az * 9 + 0.6) + 0.03 * v * Math.sin(az * 5 + 2); return [Math.sin(az) * (dasar + lipat) * r, (y - v * 0.16) * r, (Math.cos(az) * (dasar + lipat) * 0.9 + 0.05) * r]; }, 90, 14, true),
    mBawah: R.bawah && bahanTinta({ warna: R.bawah.warna }), gKelim,
  };
  if (hasil.gBawah) hasil.gKelim = keliman(hasil.gBawah, 90, 14, 0.045 * r);
  return hasil;
};

const RambutIkat: React.FC<{ R: Rupa; a: ReturnType<typeof rakit>; angin: [number, number] }> = ({ R, a, angin }) => {
  const { r } = R;
  const b = useMemo(() => {
    const batas = (az: number) => 0.52 - 1.2 * ((1 - Math.cos(az)) / 2) ** 1.1 + 0.03 * Math.sin(az * 11); // tepi rambut: tinggi di dahi, turun ke tengkuk
    const rambut = R.rambut && kulit((u, v) => { const az = -PI + 2 * PI * u, e0 = batas(az), el = e0 + (PI / 2 - e0) * v, ikal = 0.05 * Math.sin(az * 7 + el * 5) * Math.sin(el * 9 + az * 2) * Math.cos(el); return a.KEP(az, el, 0.09 + ikal); }, 96, 26);
    const tengah = (az: number) => 0.5 - 0.42 * ((1 - Math.cos(az)) / 2);
    const ikat = R.ikat && kulit((u, v) => { const az = -PI + 2 * PI * u, w = 0.19 + 0.13 * Math.max(0, Math.cos(az)) ** 6; return a.KEP(az, tengah(az) + (v - 0.45) * w, 0.05 + 0.13 * Math.sin(v * PI) ** 0.6 + 0.012 * Math.sin(az * 16 + v * 5)); }, 90, 10, false, (u, v) => [u * 6, v]);
    const corak = R.ikat && kanvasT(256, 128, (c) => { c.fillStyle = R.ikat!; c.fillRect(0, 0, 256, 128); c.strokeStyle = "#f7dfae"; c.lineWidth = 7; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(i * 64 + 32, 34); c.lineTo(i * 64 + 56, 64); c.lineTo(i * 64 + 32, 94); c.lineTo(i * 64 + 8, 64); c.closePath(); c.stroke(); c.fillStyle = "#f7dfae"; c.beginPath(); c.arc(i * 64 + 32, 64, 7, 0, 7); c.fill(); } });
    const ekor = (s: number) => kulit((u, v) => [(s * (0.1 + 0.5 * v) + (u - 0.5) * (0.2 + 0.2 * v)) * r, (-0.62 * v + 0.12 * Math.sin(v * 3)) * r, (-0.10 * Math.sin(v * 5) - 0.12 * v + 0.05 * Math.sin(u * PI)) * r], 8, 14, true);
    const kumis = R.kumis ? [-1, 1].map((d) => kulit((u, v) => { const f = 2 * PI * u, t = v, tb = 0.105 * Math.sin(Math.min(1, t * 0.9 + 0.16) * PI) ** 0.7; return a.KEP(d * (-0.02 + 0.56 * t), -0.2 - 0.12 * Math.sin(t * 2.4) + 0.24 * t * t + Math.sin(f) * tb, 0.085 + Math.cos(f) * tb * 0.8); }, 18, 18, d > 0)) : [];
    return { rambut, ikat, ekor: [ekor(-1), ekor(1)], kumis, simpul: new THREE.SphereGeometry(0.15 * r, 18, 14), mR: bahanTinta({ warna: R.rambut ?? "#222", kilau: "ruas" }), mI: bahanTinta({ map: corak || undefined }), mE: bahanTinta({ warna: R.ikat ?? "#a33" }), mJ: bahanTinta({ warna: R.kumis ?? "#222" }), pS: a.KEP(PI, tengah(PI), 0.24) };
  }, [R, a, r]);
  return <>
    {b.rambut && <Tinta g={b.rambut} bahan={b.mR} tebal={0.05 * r} />}
    {b.ikat && <><Tinta g={b.ikat} bahan={b.mI} tebal={0.055 * r} />{b.ekor.map((g, i) => <Tinta key={i} g={g} bahan={b.mE} tebal={0.045 * r} pos={b.pS} rot={[-angin[1] * 0.5, 0, angin[0] * (0.6 + i * 0.15)]} />)}<Tinta g={b.simpul} bahan={b.mE} tebal={0.05 * r} pos={b.pS} /></>}
    {b.kumis.map((g, i) => <Tinta key={i} g={g} bahan={b.mJ} tebal={0.03 * r} />)}
  </>;
};

const Hijab: React.FC<{ R: Rupa; a: ReturnType<typeof rakit>; angin: [number, number] }> = ({ R, a, angin }) => {
  const [ax, az] = angin;
  const { r } = R;
  const b = useMemo(() => {
    // Tudung: dari tepi bukaan muka (oval) ke belakang kepala; ditarik sedikit ke belakang supaya bukan bola polos
    const buka = (f: number) => { const x = Math.cos(f), y = Math.sin(f); return { az: x * 0.86, el: 0.03 + y * (y > 0 ? 0.62 : 0.86) }; };
    const arah = (f: number) => { const { az, el } = buka(f); return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)); };
    const blk = new THREE.Vector3(0, 0.12, -1).normalize();
    const T = (f: number, v: number): V3 => { const d = arah(f), sud = d.angleTo(blk), s = Math.sin(sud), p = d.multiplyScalar(Math.sin((1 - v) * sud) / s).add(blk.clone().multiplyScalar(Math.sin(v * sud) / s)); const el = Math.asin(p.y), az = Math.atan2(p.x, p.z), q = a.KEP(az, el, 0.13 + 0.03 * Math.sin(v * PI) + 0.02 * Math.sin(v * 14 + Math.cos(f) * 2) * v * (1 - v) * 3); q[2] -= 0.14 * v * v * r; return q; };
    const tudung = kulit((u, v) => T(u * 2 * PI, v * 0.99999), 72, 30, true);
    const tepi = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => new THREE.Vector3(...T((i / 40) * 2 * PI, 0))), true), 90, 0.055 * r, 8, true);
    // Kain jatuh menutup bahu: berlipat, ujung depan lebih panjang dan miring
    const kain = kulit((u, v) => { const az0 = -PI + 2 * PI * u, dpn = Math.max(0, Math.cos(az0)) ** 2, L = 0.98 + 0.5 * dpn + 0.18 * Math.max(0, -Math.cos(az0)), R0 = 0.72 + 0.48 * Math.sin((Math.min(1, v * 1.25) * PI) / 2) + 0.06 * v, lp = v * (0.05 * Math.sin(az0 * 8 + 1) + 0.035 * Math.sin(az0 * 13)); const ti = v * v * (0.16 + 0.07 * Math.sin(az0 * 3 + 1)); return [(Math.sin(az0) * (R0 + lp) + ax * ti) * r, (-0.55 - L * v) * r + 0.06 * r * Math.sin(az0) * v + Math.abs(ax) * ti * 0.3 * r, (Math.cos(az0) * (R0 + lp) * 0.92 + 0.02 + az * ti) * r]; }, 96, 18, true);
    const lipat = [0.18, 0.3].map((o, i) => batang([[(-0.5 + o) * r, (-0.86 - o * 0.3) * r, 0.86 * r], [0.05 * r, (-1.06 - o * 0.7) * r, 1.12 * r], [0.55 * r, (-0.98 - o * 0.5) * r, 0.86 * r]], (0.02 - i * 0.004) * r, 6, 0.5));
    return { tudung, tepi, kain, kelim: keliman(kain, 96, 18, 0.045 * r), lipat, m: bahanTinta({ warna: R.hijab! }), mT: bahanTinta({ warna: "#fff2dc" }) };
  }, [R, a, r, ax, az]);
  return <><Tinta g={b.tudung} bahan={b.m} tebal={0.1 * r} /><Tinta g={b.tepi} bahan={b.m} tebal={0.035 * r} /><Tinta g={b.kain} bahan={b.m} tebal={0.08 * r} /><mesh geometry={b.kelim} material={polos(TINTA)} />{b.lipat.map((g, i) => <mesh key={i} geometry={g} material={polos("#7d2f3a")} />)}</>;
};

type Isi = { rupa: Rupa; pose: Pose; pos?: V3; arah?: number; children?: React.ReactNode };
export const Tokoh3D: React.FC<Isi> = (p) => (p.rupa.busana ? <TokohBaju {...p} /> : <TokohLama {...p} />);
const TokohLama: React.FC<{ rupa: Rupa; pose: Pose; pos?: V3; arah?: number; children?: React.ReactNode }> = ({ rupa: R, pose: P, pos = [0, 0, 0], arah = 0, children }) => {
  const { r } = R, [bw, bh] = R.badan, a = useMemo(() => rakit(R), [R]);
  const G = P.pinggul ?? [0, 0, 0], pinggul: V3 = [G[0], R.kaki * r + G[1], G[2]], tekukK = P.tekukKaki ?? [0, 0], bibir = P.bibir ?? 1, cond = P.condong ?? [0, 0, 0], kep = P.kepala ?? [0, 0, 0], mata = P.mata ?? [0, 0], senyum = P.senyum ?? 0.4, mulut = P.mulut ?? 0, alis = P.alis ?? 0, kedip = P.kedip ?? 0;
  const w = useMemo(() => {
    const { oval, pita } = a, [ma, mb] = R.mata, d = 0.36;
    const bentuk = (f: number): [number, number] => [Math.cos(f), Math.sin(f) > 0 ? Math.sin(f) * 0.42 + senyum * 0.35 * Math.cos(f) ** 2 : Math.sin(f) * (1 + senyum * 0.3) + senyum * 0.35 * Math.cos(f) ** 2];
    return {
      mata: [-1, 1].map((s) => oval(s * d + mata[0] * 0.13, 0.02 + mata[1] * 0.1, ma, mb * (1 - kedip * 0.85), 0.012)),
      titik: [-1, 1].map((s) => oval(s * d + mata[0] * 0.13 - ma * 0.3, 0.02 + mata[1] * 0.1 + mb * 0.42, ma * 0.3, ma * 0.34, 0.02)),
      alis: [-1, 1].map((s) => pita((t) => { const x = (t - 0.5) * 2; return [s * d + x * 0.19, 0.34 + alis * 0.1 + s * x * (alis < 0 ? -0.05 - 0.2 * alis : -0.05 * (1 + alis)) - x * x * 0.05]; }, (t) => R.alis * (0.55 + 0.45 * Math.sin(t * PI)), 0.022)),
      mulut: mulut > 0.05 ? [oval(0, -0.40, (0.17 + 0.05 * senyum) * bibir, 0.06 + 0.17 * mulut, 0.014, 0, bentuk), oval(0, -0.42, (0.17 + 0.05 * senyum) * bibir - 0.02, 0.03 + 0.15 * mulut, 0.02, 0, bentuk), oval(0.01, -0.44 - 0.1 * mulut, 0.08 * bibir, 0.05 * mulut + 0.01, 0.028)] : [pita((t) => { const x = (t - 0.5) * 2; return [x * 0.2, -0.42 + senyum * 0.13 * x * x]; }, (t) => 0.055 * (0.4 + 0.6 * Math.sin(t * PI)), 0.014)],
      pipi: R.pipi ? [-1, 1].map((s) => oval(s * 0.62, -0.24, 0.12, 0.075, 0.008)) : [],
    };
  }, [a, R, mata[0], mata[1], senyum, mulut, alis, kedip, bibir]);
  const mB = useMemo(() => ({ hitam: polos(TINTA), putih: polos("#ffffff"), rongga: polos("#6d1f2a"), lidah: polos("#e2707a"), pipi: polos("#f3b3b0") }), []);
  const ruas = useMemo(() => {
    const M = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...cond)).setPosition(...pinggul), dunia = (p: V3) => new THREE.Vector3(...p).applyMatrix4(M).toArray() as V3;
    const L = (R.lengan * r) / 2, K = (R.kaki * r + 0.12 * r) / 2, R1 = 0.075 * r, kaki = P.kaki ?? [[-0.42 * bw * r, 0, 0.02], [0.42 * bw * r, 0, 0.02]];
    const lengan = P.tangan.map((t, i) => { const s = i ? 1 : -1, bahu = dunia([s * bw * 0.86 * r, bh * 0.74 * r, 0.03 * r]), k = sendi(bahu, t, L, L, P.siku?.[i] ?? [s * 0.8, -0.5, -0.4]); return { bahu, ...k, s }; });
    const jari = lengan.flatMap<THREE.BufferGeometry>(({ sendi: a0, ujung: b0, s }, i) => {
      const g = P.genggam?.[i], d = new THREE.Vector3(...b0).sub(new THREE.Vector3(...a0)).normalize(), A = new THREE.Vector3(...b0);
      if (g) { const sb = new THREE.Vector3(...g).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), sb); return [-1.2, -0.4, 0.4, 1.2].map((n) => { const t = new THREE.TorusGeometry(0.15 * r, 0.052 * r, 8, 18, PI * 1.75); t.applyQuaternion(q); t.translate(...A.clone().addScaledVector(sb, n * 0.115 * r).toArray()); return t; }); }
      const sm = new THREE.Vector3(0, 0, 1).cross(d).normalize();
      return [-0.75, -0.25, 0.25, 0.75].map((n) => { const u = d.clone().addScaledVector(sm, n * 0.9).normalize(); return batang([b0, A.clone().addScaledVector(u, 0.17 * r).toArray() as V3, A.clone().addScaledVector(u, 0.26 * r).addScaledVector(d, 0.04 * r).toArray() as V3], 0.045 * r, 8); }).concat([batang([b0, A.clone().addScaledVector(sm, -s * 0.2 * r).addScaledVector(d, 0.02 * r).toArray() as V3], 0.045 * r, 8)]);
    });
    const tungkai = kaki.map((f, i) => { const s = i ? 1 : -1, h = dunia([s * 0.4 * bw * r, 0.1 * r, 0]), tk = tekukK[i], t: V3 = [f[0], f[1] + 0.17 * r * Math.cos(tk), f[2] + 0.17 * r * Math.sin(tk)]; return { h, ...sendi(h, t, K, K, [s * 0.15, 0, 1]), f, s, tk }; });
    const g = [...lengan.map((l) => batang([l.bahu, l.sendi, l.ujung], R1)), ...tungkai.map((t) => batang([t.h, t.sendi, t.ujung], R1)), ...jari];
    const bulat = [...lengan.flatMap((l) => [l.bahu, l.ujung]), ...tungkai.map((t) => t.ujung)];
    return { g, bulat, tungkai };
  }, [R, JSON.stringify(P)]);
  const kecil = useMemo(() => ({ telapak: new THREE.SphereGeometry(0.1 * r, 14, 12), kakiB: kulit((u, v) => { const f = 2 * PI * u, w = Math.sin(v * PI) ** 0.55; return [Math.cos(f) * w * 0.17 * r, (Math.max(-0.05, Math.sin(f) * w * 0.15) + 0.1) * r, (-0.22 + 0.72 * v) * r]; }, 22, 16, true), sol: kulit((u, v) => { const f = 2 * PI * u, k = Math.min(1, Math.min(v, 1 - v) * 4); return [Math.cos(f) * k * (0.21 + 0.03 * Math.sin(f)) * r, (v * 0.075) * r, (0.14 + Math.sin(f) * k * 0.42) * r]; }, 26, 8, true) }), [r]);
  const tKep: V3 = [0.02 * r, (bh + R.kepala[1] - 0.24) * r, 0.05 * r];
  return (
    <group position={pos} rotation={[0, arah, 0]}>
      <group position={pinggul} rotation={cond}>
        <Tinta g={a.gBadan} bahan={a.mBaju} tebal={0.1 * r} />
        {a.gBawah && <><Tinta g={a.gBawah} bahan={a.mBawah!} tebal={0.07 * r} /><mesh geometry={a.gKelim!} material={mB.hitam} /></>}
        <group position={tKep} rotation={[kep[0], kep[1], kep[2]]}>
          <Tinta g={a.gKepala} bahan={a.mKulit} tebal={0.1 * r} />
          {w.mata.map((g, i) => <mesh key={i} geometry={g} material={mB.hitam} />)}
          {kedip < 0.5 && w.titik.map((g, i) => <mesh key={i} geometry={g} material={mB.putih} />)}
          {w.alis.map((g, i) => <mesh key={i} geometry={g} material={mB.hitam} />)}
          {w.mulut.map((g, i) => <mesh key={i} geometry={g} material={[mB.hitam, mB.rongga, mB.lidah][i]} />)}
          {w.pipi.map((g, i) => <mesh key={i} geometry={g} material={mB.pipi} />)}
          <RambutIkat R={R} a={a} angin={P.angin ?? [0, 0]} />
          {R.hias && <R.hias R={R} KEP={a.KEP} />}
          {R.hijab && <Hijab R={R} a={a} angin={P.angin ?? [0, 0]} />}
        </group>
      </group>
      {ruas.g.map((g, i) => <mesh key={i} geometry={g} material={a.mRuas} castShadow receiveShadow />)}
      {ruas.bulat.map((p, i) => <mesh key={i} position={p} geometry={kecil.telapak} material={a.mRuas} castShadow />)}
      {ruas.tungkai.map((t, i) => <group key={i} position={t.f} rotation={[t.tk, t.s * 0.28 * (1 - Math.min(1, Math.abs(t.tk) * 3)), 0]}><Tinta g={kecil.sol} bahan={a.mAlas} tebal={0.03 * r} /><mesh geometry={kecil.kakiB} material={a.mRuas} castShadow /></group>)}
      {children}
    </group>
  );
};
