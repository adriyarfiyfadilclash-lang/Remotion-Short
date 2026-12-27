// Gang kampung Indonesia: satu tempat utuh yang bisa dilihat dari sudut dan waktu mana pun. Gang membentang sepanjang -z.
import React, { useLayoutEffect, useMemo } from "react";
import { useLoader, useThree } from "@react-three/fiber";
import { getInputProps, staticFile, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Cuaca, hitungLangit, pasangLangit, kartunkan, nyatakan, Olah, PantulanLangit, Pencahayaan, useCahaya, warna as keWarna } from "../../LightingSystem";
import { acak, Gaya, Kabel, Kotak, Model, useBahan, uvDunia, V3 } from "./bahan";
import { DepanPintu, Gerobak, Jemuran, PosRonda, Spanduk, Tandon, Tiang, Warung } from "./benda";
import { DASAR_SELOKAN } from "../../WorldSystem";
import { AirSelokan, Masjid, Sumbatan } from "./masjid";
import { Pagar, Rumah } from "./rumah";
import type { Air } from "../../WorldSystem";
import { MASJID, SUMBATAN } from "../sandalTempat";
import { Serasah, Kelapa, Mangga, Pisang, Rumput } from "./tanaman";

export type Sudut = { dari: V3; ke: V3; fov: number; fokus?: number };

const Kamera: React.FC<{ s: Sudut }> = ({ s }) => {
  const f = useCurrentFrame();
  const k = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  k.position.set(s.dari[0] + Math.sin(f / 23) * 0.012, s.dari[1] + Math.sin(f / 17) * 0.01, s.dari[2]);
  k.fov = s.fov;
  k.lookAt(...s.ke);
  k.updateProjectionMatrix();
  k.updateMatrixWorld();
  return null;
};

// Dipakai scripts/hitung-langit.mjs: menghitung ulang cahaya langit dan mengirimnya lewat log
const PANGGANG = Boolean((getInputProps() as { hitungLangit?: boolean }).hitungLangit);
const keluarkan = (isi: Uint8Array) => { for (let i = 0; i < isi.length; i += 30000) console.log(`LANGIT ${i} ${btoa(String.fromCharCode(...isi.subarray(i, i + 30000)))}`); };

/** Gang gaya nyata menghadap sedemikian rupa sehingga matahari sore jatuh ke muka masjid. */
const HADAP = -1.75;

const GambarSekali: React.FC<{ selesai: (f: number) => void; nyata: boolean; halus: boolean }> = ({ selesai, nyata, halus }) => {
  const scene = useThree((s) => s.scene);
  const f = useCurrentFrame();
  const gl = useThree((s) => s.gl);
  const langit = useLoader(THREE.FileLoader, staticFile(nyata && !PANGGANG ? "dunia/langit/masjid.bin" : "dunia/SUMBER.md"), (l) => l.setResponseType("arraybuffer"));
  const advance = useThree((s) => s.advance);
  useLayoutEffect(() => { if (nyata && !PANGGANG) pasangLangit(langit as ArrayBuffer); else if (nyata) keluarkan(hitungLangit(gl, scene)); if (nyata) nyatakan(scene, halus); else kartunkan(scene); advance(f / 30); selesai(f); });
  return null;
};

const Pantulan: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.95} />;

/** Permukaan tanah yang tidak rata sempurna. */
const Datar: React.FC<{ x: number; z: number; l: number; p: number; y: number; bahan: THREE.Material; gelombang?: number }> = ({ x, z, l, p, y, bahan, gelombang = 0 }) => {
  const g = useMemo(() => {
    // Yang benar-benar datar cukup satu petak: tampilannya sama, jauh lebih ringan
    const q = new THREE.PlaneGeometry(l, p, gelombang ? Math.ceil(l * 3) : 1, gelombang ? Math.ceil(p * 3) : 1);
    q.rotateX(-Math.PI / 2);
    q.translate(x, 0, z);
    const a = q.attributes.position;
    for (let i = 0; i < a.count; i++) a.setY(i, gelombang * (Math.sin(a.getX(i) * 1.9 + a.getZ(i) * 0.7) + Math.sin(a.getZ(i) * 2.3 - a.getX(i))) * 0.5);
    q.computeVertexNormals();
    return uvDunia(q);
  }, [x, z, l, p, gelombang]);
  return <mesh geometry={g} material={bahan} position={[0, y, 0]} receiveShadow />;
};

/** Tambalan aspal dan retak bertepi tidak beraturan. */
const Tambalan: React.FC<{ pos: V3; r: number; benih: number; bahan: THREE.Material }> = ({ pos, r, benih, bahan }) => {
  const g = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i <= 22; i++) { const a = (i / 22) * 6.283, q = r * (0.75 + acak((i % 22) + benih * 9) * 0.35); if (i) s.lineTo(Math.cos(a) * q * 0.8, Math.sin(a) * q * 1.3); else s.moveTo(Math.cos(a) * q * 0.8, Math.sin(a) * q * 1.3); }
    const h = new THREE.ShapeGeometry(s); h.rotateX(-Math.PI / 2); return uvDunia(h, benih);
  }, [r, benih]);
  return <mesh geometry={g} material={bahan} position={pos} receiveShadow />;
};

/** Retak yang digambar: garis patah-patah meruncing. */
const Retak: React.FC<{ pos: V3; pjg: number; arah: number; benih: number }> = ({ pos, pjg, arah, benih }) => {
  const g = useMemo(() => {
    const n = 9, s = new THREE.Shape();
    const t = Array.from({ length: n + 1 }, (_, i) => [(acak(i + benih * 13) - 0.5) * 0.16, (i / n - 0.5) * pjg, 0.016 * Math.sin(Math.PI * (0.08 + (0.84 * i) / n))]);
    t.forEach(([x, y, l], i) => (i ? s.lineTo(x - l, y) : s.moveTo(x - l, y)));
    [...t].reverse().forEach(([x, y, l]) => s.lineTo(x + l, y));
    const h = new THREE.ShapeGeometry(s); h.rotateX(-Math.PI / 2); return h;
  }, [pjg, benih]);
  return <mesh geometry={g} position={pos} rotation={[0, arah, 0]} receiveShadow><meshStandardMaterial color="#4a443f" roughness={1} side={THREE.DoubleSide} /></mesh>;
};

const Bukit: React.FC = () => {
  const k = useCahaya();
  const g = useMemo(() => [0, 1].map((b) => {
    const s = new THREE.Shape(); s.moveTo(-90, -2);
    for (let i = 0; i <= 90; i++) { const x = -90 + i * 2; s.lineTo(x, 7 + b * 5 + Math.sin(x * 0.045 + b * 2) * 4 + Math.sin(x * 0.13 + b) * 1.5 + acak(i + b * 100) * 0.5); }
    s.lineTo(90, -2); return new THREE.ShapeGeometry(s);
  }), []);
  // Makin jauh makin menyatu dengan warna udara
  return <>{g.map((q, b) => <mesh key={b} geometry={q} position={[b * 10, 0, -88 - b * 22]}><meshBasicMaterial fog={false} toneMapped={false} color={keWarna(k.kabut.warna).lerp(keWarna(k.zenit).multiplyScalar(0.55), b ? 0.24 : 0.4)} /></mesh>)}</>;
};

export const GangDunia: React.FC<{ sudut: Sudut; jam: number; cuaca?: Cuaca; hanyut?: number; selesai: (f: number) => void; kabur?: number; pendar?: number; /** Bangku dan kursi di badan jalan disingkirkan, untuk adegan kendaraan. */ lapang?: boolean; /** Rumah pertama di kiri diganti masjid, lengkap dengan penyeberangan selokan. */ masjid?: boolean; /** Keadaan air selokan. */ air?: Air; /** Sampah di hilir selokan, 0-1. */ sampah?: number; /** "nyata": tekstur foto utuh, cahaya halus, tanpa garis tepi. "stilisasi": sama, tetapi tekstur dilembutkan jadi sapuan (docs/ATURAN-VIDEO.md bagian 17). Tokoh tetap 2D. */ gaya?: "kartun" | "nyata" | "stilisasi"; /** Tokoh dan benda adegan. */ children?: React.ReactNode }> = ({ children, gaya = "kartun", lapang = false, masjid = false, air, sampah = 0, sudut, jam, cuaca = "cerah", hanyut = 1, selesai, kabur = 0, pendar = 0.3 }) => {
  const aspal = useBahan(gaya !== "kartun" ? "asphalt_04" : "worn_asphalt", gaya !== "kartun" ? "#77746e" : "#989082", 2.6, { timbul: gaya !== "kartun" ? 1.6 : 0.9 });
  const tambal = useBahan("asphalt_02", "#7b756b", 1.8, { timbul: 1.2 });
  const beton = useBahan("concrete_floor_worn_001", "#b8b0a0", 2);
  const lumut = useBahan("concrete_floor_worn_001", "#6f6d56", 1.4);
  const tanah = useBahan("brown_mud_leaves_01", gaya !== "kartun" ? "#8a745a" : "#a5825a", 2.4);
  const rumput = useBahan("leafy_grass", gaya !== "kartun" ? "#767a4c" : "#87994e", 2.2);
  const kiri = Math.PI / 2, kanan = -Math.PI / 2;
  const liar = useMemo(() => Array.from({ length: 46 }, (_, i) => ({ sisi: acak(i * 3) > 0.45 ? -1 : 1, z: 7 - acak(i * 7 + 1) * 34, a: acak(i * 11), b: acak(i * 13) })), []);
  const rumput2 = useMemo(() => Array.from({ length: 420 }, (_, i): V3 => {
    const t = acak(i * 19 + 5), j = acak(i * 23 + 2) - 0.5;
    const x = t < 0.25 ? -1.59 : t < 0.4 ? -2.1 : t < 0.62 ? 1.59 : t < 0.82 ? 1.88 : (t < 0.91 ? 2.2 : -2.5) + j * 0.7;
    return [x, 8 - acak(i * 29 + 3) * 36, 0.5 + acak(i * 31) ** 2 * 1.1];
  }), []);
  return (
    <Gaya.Provider value={gaya === "kartun" ? "kartun" : "nyata"}><Pencahayaan jam={jam} cuaca={cuaca} hanyut={hanyut} awanKartun={gaya === "kartun"} nyata={gaya !== "kartun"} hadap={gaya !== "kartun" ? HADAP : 0}>
      <Pantulan />
      <Kamera s={sudut} />
      <Bukit />
      {/* Tanah, jalan, trotoar, selokan */}
      {/* Bila selokannya berisi air, rumput dibelah supaya dasarnya benar-benar cekung */}
      {air ? <><Datar x={-38.5} z={-40} l={73} p={130} y={-0.09} bahan={rumput} /><Datar x={36.65} z={-40} l={76.7} p={130} y={-0.09} bahan={rumput} /><mesh position={[-1.85, DASAR_SELOKAN, -13]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.6, 50]} /><meshStandardMaterial color="#4b4636" roughness={0.8} /></mesh></> : <Datar x={0} z={-40} l={150} p={130} y={-0.09} bahan={rumput} />}
      <Datar x={-9} z={-13} l={13.9} p={48} y={-0.03} bahan={tanah} gelombang={0.03} />
      <Datar x={9} z={-13} l={14} p={48} y={-0.03} bahan={tanah} gelombang={0.03} />
      <Datar x={0} z={-13} l={3.2} p={50} y={0} bahan={aspal} gelombang={0.012} />
      {([[0.5, -1.6, 0.55], [-0.7, -7.5, 0.7], [0.6, -13, 0.6], [-0.3, 2.6, 0.45], [0.2, -20, 0.8]] as number[][]).map((q, i) => <Tambalan key={i} pos={[q[0], 0.014, q[1]]} r={q[2]} benih={i + 1} bahan={tambal} />)}
      {gaya === "kartun" && ([[-0.6, 0.6, 1.1, 0.5], [0.75, -4.2, 0.9, -0.6], [0.45, -1.6, 0.7, 0.9], [-0.9, -3, 0.8, 0.2], [0.2, -10.9, 1, -0.4], [0.62, -12.9, 0.7, 0.5], [-0.35, 2.7, 0.6, 0.3], [-0.5, -18, 1.1, 0.8]] as number[][]).map((q, i) => <Retak key={i} pos={[q[0], 0.02, q[1]]} pjg={q[2]} arah={q[3]} benih={i + 1} />)}
      {Array.from({ length: 40 }, (_, i) => <React.Fragment key={i}>
        <Kotak pos={[1.72, 0.03 + (acak(i) - 0.5) * 0.02, 9 - i * 1.22]} uk={[0.24, 0.16, 1.2]} bahan={beton} rot={[0, (acak(i * 2) - 0.5) * 0.02, 0]} />
        <Kotak pos={[-1.66, 0.02 + (acak(i + 50) - 0.5) * 0.02, 9 - i * 1.22]} uk={[0.12, 0.14, 1.2]} bahan={lumut} />
        <Kotak pos={[-2.04, 0.02, 9 - i * 1.22]} uk={[0.1, 0.14, 1.2]} bahan={lumut} />
        {(i % 7 === 3 || i % 7 === 4 || (masjid && (i === 7 || i === 8))) && <Kotak pos={[-1.85, 0.095 + acak(i) * 0.01, 9 - i * 1.22]} uk={[0.5, 0.06, 1.16]} bahan={beton} rot={[0, (acak(i * 5) - 0.5) * 0.05, 0]} />}
      </React.Fragment>)}
      {air ? <AirSelokan air={air} /> : <mesh position={[-1.85, -0.2, -13]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.3, 50]} /><meshStandardMaterial color="#2a2d25" roughness={0.12} metalness={0.1} /></mesh>}
      {sampah > 0 && <Sumbatan pos={SUMBATAN} sisa={sampah} />}
      <Kotak pos={[-1.85, -0.28, -13]} uk={[0.4, 0.1, 50]} bahan={lumut} />

      {/* Rumah sisi kiri */}
      {masjid ? <Masjid pos={[MASJID.x, 0, MASJID.z]} rotY={kiri} /> : <Rumah pos={[-4.2, 0, -0.6]} rotY={kiri} benih={1} cat="#e2c88a" />}
      <Rumah pos={[-4.0, 0, -9.0]} rotY={kiri} benih={2} cat="#86bba6" lebar={6.6} tinggi={3.1} genteng="#8b4a35" kusen="#e4ddcd" pintu="#4d6a62" plin="#5e6d66" begadang={false} />
      <Rumah pos={[-4.4, 0, -17.2]} rotY={kiri} benih={3} cat="#dc9f83" lebar={7.4} genteng="#93573e" />
      <Rumah pos={[-4.1, 0, -25.8]} rotY={kiri} benih={4} cat="#d5cfae" genteng="#7f4632" />
      {!masjid && <Pagar pos={[-2.2, 0, 1.75]} rotY={kiri} pjg={2.3} warna="#3f5a50" benih={1} />}
      {!masjid && <Pagar pos={[-2.2, 0, -2.75]} rotY={kiri} pjg={2.7} warna="#3f5a50" benih={2} />}
      <Pagar pos={[-2.2, 0, -10.9]} rotY={kiri} pjg={2.8} warna="#4a4744" benih={3} />
      {/* Rumah sisi kanan; yang pertama membuka warung */}
      <Rumah pos={[4.3, 0, 5.2]} rotY={kanan} benih={5} cat="#a9c3c6" lebar={6} genteng="#84503a" />
      <Rumah pos={[2.6, 0, -3.6]} rotY={kanan} benih={6} cat="#e0bf7c" lebar={5.6} teras={0} dinding="worn_plaster_wall" genteng="#8f523a" lampuTeras={false} lubang={[{ x: -1.9, y: 1.6, l: 0.9, t: 1.1, jenis: "jendela" }]} />
      <Warung pos={[2.55, 0, -3.6]} rotY={kanan} />
      <Rumah pos={[4.2, 0, -11.2]} rotY={kanan} benih={7} cat="#e6d6b0" lebar={6.6} genteng="#9c5a3f" pintu="#5a3a25" />
      <Rumah pos={[4.4, 0, -24.5]} rotY={kanan} benih={8} cat="#8fb4cc" lebar={7} genteng="#87503b" />
      <PosRonda pos={[2.15, 0, -17.2]} rotY={kanan} />
      {/* Ujung gang: rumah di tikungan */}
      <Rumah pos={[-1.5, 0, -40]} rotY={0} benih={9} cat="#e4c08c" lebar={8} genteng="#8d4f39" />
      <Rumah pos={[8.5, 0, -42]} rotY={-0.15} benih={10} cat="#b5cc9c" lebar={8} genteng="#7d4733" />

      {/* Listrik */}
      <Tiang pos={[1.95, 0, 9]} benih={1.4} miring={0.012} bayangan />
      <Tiang pos={[1.95, 0, -14.4]} benih={4.2} miring={-0.02} bayangan />
      <Tiang pos={[2.0, 0, -30]} benih={7.7} miring={0.01} />
      {[-0.55, -0.2, 0.2, 0.55].flatMap((d) => [7.05, 6.6].flatMap((y) => ([[9, -14.4], [-14.4, -30], [-30, -50]] as number[][]).map((s, i) => <Kabel key={`${d}${y}${i}`} a={[1.95 + d, y, s[0]]} b={[1.95 + d, y, s[1]]} turun={0.45 + acak(d * 9 + y + i) * 0.3} />)))}
      <Kabel a={[1.95, 6.45, -14.4]} b={[-3.9, 3.1, -3.4]} turun={0.35} /><Kabel a={[1.95, 6.45, -14.4]} b={[-3.9, 3.1, -11.6]} turun={0.4} /><Kabel a={[1.95, 6.45, -14.4]} b={[4.0, 3.2, -9]} turun={0.2} /><Kabel a={[1.95, 6.45, -14.4]} b={[2.5, 3.1, -5.6]} turun={0.2} />
      <Spanduk a={[-2.12, 4.35, -8.8]} b={[1.95, 4.45, -8.8]} />

      {/* Kehidupan sehari-hari */}
      {!masjid && <DepanPintu pos={[-3.75, 0.17, -0.6]} />}
      <DepanPintu pos={[-3.55, 0.17, -9]} />
      {!masjid && <><Model nama="plastic_monobloc_chair_01" pos={[-3.5, 0.16, -2.3]} rotY={1.25} /><Model nama="plastic_monobloc_chair_01" pos={[-3.45, 0.16, 1.2]} rotY={2.0} /></>}
      {!lapang && <><Model nama="painted_wooden_bench" pos={[-1.3, 0, -5.6]} rotY={1.52} />
      <Model nama="plastic_monobloc_chair_01" pos={[1.25, 0.0, -7.25]} rotY={-0.7} warna="#7fa6b8" /></>}
      {!masjid && <><Model nama="plastic_broom" pos={[-3.98, 0.2, 2.35]} rot={[0.0, 1.57, 0.14]} /></>}
      {!masjid && <><Model nama="potted_plant_02" pos={[-2.65, 0.16, 0.35]} rotY={1} skala={0.9} /><Model nama="potted_plant_01" pos={[-2.68, 0.16, -1.55]} rotY={2} skala={0.85} /><Model nama="potted_plant_04" pos={[-2.2, 0.585, -2.2]} rotY={0.4} /></>}
      {!masjid && <><Model nama="potted_plant_04" pos={[-2.2, 0.585, -3.1]} rotY={2} skala={0.85} /><Model nama="planter_pot_clay" pos={[-2.2, 0.585, 1.5]} /><Model nama="fern_02" bagian="fern_02_a" pos={[-2.2, 0.76, 1.5]} skala={0.55} /></>}
      <Model nama="potted_plant_02" pos={[-2.75, 0.16, -10.3]} rotY={2.6} /><Model nama="potted_plant_01" pos={[-2.7, 0.16, -7.4]} rotY={0.3} /><Model nama="potted_plant_02" pos={[2.75, 0.16, -9.0]} rotY={1.9} /><Model nama="potted_plant_01" pos={[2.8, 0.16, -13.2]} rotY={4} />
      <Model nama="plastic_jerrycan" pos={[-3.85, 0.16, -5.9]} rotY={1.1} />
      <Model nama="plastic_monobloc_chair_01" pos={[-3.35, 0.16, -10.9]} rotY={1.7} warna="#b4614f" />
      <Jemuran pos={[-3.1, 0, -5.05]} rotY={kiri + 0.05} pjg={2.6} />
      <Gerobak pos={[-0.95, 0.02, -15.4]} rotY={0.95} />
      <Tandon pos={[-9.2, 0, -5.4]} /><Tandon pos={[9.6, 0, -16.4]} />

      {/* Tanaman */}
      <Mangga pos={[-3.3, 0, -13.35]} s={0.95} benih={2} /><Mangga pos={[6.4, 0, -7.6]} s={1.15} benih={3} /><Mangga pos={[-8, 0, 5.5]} s={1.1} benih={5} daun={4000} />
      <Mangga pos={[3.8, 0, -30]} s={1.35} benih={7} daun={5000} /><Mangga pos={[-7.5, 0, -33]} s={1.6} benih={8} daun={5000} /><Mangga pos={[3.5, 0, -46]} s={1.8} benih={9} daun={4000} />
      <Pisang pos={[3.3, 0, -20.4]} s={1.15} benih={1} /><Pisang pos={[3.9, 0, -19.7]} s={0.85} benih={2} /><Pisang pos={[-3.2, 0, -21.6]} s={1.1} benih={3} /><Pisang pos={[-3.0, 0, 4.6]} s={0.95} benih={4} /><Pisang pos={[3.4, 0, 1.1]} s={0.95} benih={6} />
      <Kelapa pos={[-10.5, 0, -14]} tinggi={8.5} benih={1} /><Kelapa pos={[9.5, 0, -28]} tinggi={9.5} benih={2} /><Kelapa pos={[-6, 0, -47]} tinggi={11} benih={3} /><Kelapa pos={[1.5, 0, -52]} tinggi={10} benih={5} />
      <Rumput rumpun={masjid ? rumput2.filter((q) => q[0] > 0 || Math.abs(q[2] - MASJID.z) > 3.4) : rumput2} />
      {liar.map((q, i) => {
        if (masjid && q.sisi < 0 && Math.abs(q.z - MASJID.z) < 3.4) return null;
        const x = q.sisi < 0 ? -2.16 : 1.95 + q.b * 0.2;
        const [nama, bagian] = i % 3 === 0 ? ["weed_plant_02", `weed_plant_02_${"abcde"[i % 5]}_LOD0`] : i % 3 === 1 ? ["nettle_plant", `nettle_plant_small_${"ab"[i % 2]}_LOD0`] : ["fern_02", `fern_02_${"abcd"[i % 4]}`];
        return <Model key={i} nama={nama} bagian={bagian} pos={[x, 0, q.z]} rotY={q.a * 6} skala={0.5 + q.b * 0.4} />;
      })}
      {gaya !== "kartun" && <Serasah />}
      <group name="pelaku">{children}</group>
      <Olah fokus={sudut.fokus ?? 8} kabur={kabur} pendar={pendar} garis={gaya === "kartun" ? 0.85 : 0} warnaKuat={gaya === "kartun" ? 1.2 : 1.02} />
      <GambarSekali selesai={selesai} nyata={gaya !== "kartun"} halus={gaya === "stilisasi"} />
    </Pencahayaan></Gaya.Provider>
  );
};
