// Gambar contoh tempat dan pakaian baru untuk disetujui: frame 0-1 truk, 2-3 hajatan.
import React, { useEffect, useLayoutEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { acak, type V3 } from "./kampung/bahan";
import { Baju, Pose, Siapa, TokohPantai, UKURAN } from "./TokohPantai";
import { Bola, Truk, TrukDunia } from "./TrukDunia";
import { HajatDunia, Panci, TongSampah } from "./HajatDunia";
import { Bayang } from "./lukisan";
import { useTungguDunia } from "./UjiGaya";

const dasar: Pose = { condong: 0, naik: 0, kaki: [[-0.13, 0], [0.13, 0]], tangan: [[-0.3, 0.68], [0.3, 0.68]], jari: ["genggam", "genggam"], kepala: [0, 0], mata: [0, 0], belakang: 0, miring: 0, buka: 1, alis: 0, alisMiring: 0, senyum: 0.3, mulut: 0, kaget: 0, keringat: 0, angin: 0.02 };
type O = { siapa: Siapa; baju: Baju; pos: V3; s: Partial<Pose> };
const LALA: O = { siapa: "lala", baju: "harian", pos: [-4.55, 0, 1.75], s: { naik: -0.2, kaki: [[-0.17, 0], [0.15, 0]], kepala: [-0.8, -0.2], mata: [-0.9, -0.3], tangan: [[-0.55, 0.6], [-0.1, 0.62]], senyum: 0.6, jari: ["tunjuk", "genggam"] } };
const ADEGAN: { hajat: boolean; dari: V3; ke: V3; fov: number; orang: O[] }[] = [
  { hajat: false, dari: [-9.3, 1.9, 7.6], ke: [-4.0, 1.72, 0.4], fov: 46, orang: [LALA, { siapa: "damar", baju: "sopir", pos: [-6.05, 0, 2.0], s: { kepala: [0.75, -0.35], mata: [0.9, -0.5], buka: 1.25, alis: 1, senyum: -0.7, mulut: 0.6, kaget: 1, tangan: [[-0.5, 1.12], [0.55, 1.05]], jari: ["buka", "buka"] } }, { siapa: "mila", baju: "harian", pos: [-3.3, 0, 2.05], s: { kepala: [-0.6, -0.2], mata: [-0.8, -0.4], tangan: [[-0.12, 1.12], [0.3, 0.7]], jari: ["buka", "genggam"], senyum: -0.3, buka: 1.2, alis: 0.8 } }] },
  { hajat: false, dari: [-3.6, 1.25, 6.2], ke: [-4.0, 1.05, 1.4], fov: 42, orang: [LALA] },
  { hajat: true, dari: [0.35, 1.75, 8.6], ke: [0.17, 1.5, 0], fov: 46, orang: [{ siapa: "mila", baju: "masak", pos: [-0.32, 0, 1.5], s: { condong: 0.05, kepala: [0.6, -0.3], mata: [0.7, -0.5], senyum: -0.1, buka: 0.8, tangan: [[0.24, 0.93], [0.52, 0.82]], jari: ["genggam", "genggam"] } }, { siapa: "damar", baju: "hajat", pos: [1.42, 0, 0.7], s: { kepala: [-0.7, -0.1], mata: [-0.9, -0.2], buka: 1.3, alis: 1, senyum: -0.7, mulut: 0.7, kaget: 1, keringat: 1, tangan: [[-0.35, 1.32], [0.35, 1.32]], jari: ["buka", "buka"] } }, { siapa: "lala", baju: "harian", pos: [-1.2, 0, 1.4], s: { kepala: [0.7, 0.1], buka: 1.2, alis: 0.8, senyum: -0.2, tangan: [[-0.3, 0.68], [0.12, 0.98]] } }] },
  { hajat: true, dari: [0.2, 1.35, 5.0], ke: [0.15, 1.05, 1.2], fov: 42, orang: [{ siapa: "mila", baju: "masak", pos: [-0.35, 0, 1.5], s: { condong: 0.07, kepala: [0.2, 0], senyum: 0.1, buka: 0.75, tangan: [[0.1, 0.94], [0.44, 0.9]] } }] },
];
const Alat: React.FC<{ dari: V3; ke: V3; fov: number; selesai: (f: number) => void }> = ({ dari, ke, fov, selesai }) => { const f = useCurrentFrame(), k = useThree((s) => s.camera) as THREE.PerspectiveCamera, advance = useThree((s) => s.advance); k.position.set(...dari); k.fov = fov; k.lookAt(...ke); k.updateProjectionMatrix(); k.updateMatrixWorld(); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
const Suasana: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.55} />;
const Isi: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia(), a = ADEGAN[Math.min(3, f)];
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={a.hajat ? 10.8 : 9.6} cuaca="cerah" nyata hadap={a.hajat ? 0 : -0.5}>
      {a.hajat ? <><HajatDunia /><TongSampah pos={[0.62, 0, 1.45]} /><Panci pos={[0.05, 0.92, 1.2]} r={0.25} rot={[0.5, 0, -1.25]} isi={0.85} />{Array.from({ length: 26 }, (_, i) => { const q = i / 25; return <mesh key={i} position={[0.42 + 0.17 * Math.sqrt(q) + (acak(i) - 0.5) * 0.14, 1.03 - 0.4 * q * q - 0.06 * acak(i * 3), 1.38 + (acak(i * 5) - 0.5) * 0.16]} rotation={[i, i * 2, 0]} scale={[0.05, 0.034, 0.042]} castShadow><dodecahedronGeometry args={[1, 1]} /><meshStandardMaterial color={["#5a2c16", "#7a3f1c", "#8f4f22"][i % 3]} roughness={0.5} /></mesh>; })}</> : <><TrukDunia /><Truk x={-1.66} /><Bola pos={[-5.05, 0.13, 2.15]} kempis={0.6} /></>}
      {a.orang.map((o) => { const arah = Math.atan2(a.dari[0] - o.pos[0], a.dari[2] - o.pos[2]), u = UKURAN[o.siapa]; return <React.Fragment key={o.siapa}><TokohPantai siapa={o.siapa} baju={o.baju} pos={o.pos} arah={arah} s={{ ...dasar, ...o.s }} /><Bayang x={o.pos[0]} z={o.pos[2]} l={0.75 * u} d={0.4 * u} k={0.8} y={0.02} /></React.Fragment>; })}
      <Suasana /><Olah fokus={Math.hypot(...a.dari.map((v, i) => v - a.ke[i]))} kabur={0} ao={0.7} pendar={0.22} warnaKuat={1.02} />
      <Alat dari={a.dari} ke={a.ke} fov={a.fov} selesai={selesai} />
    </Pencahayaan></ThreeCanvas></AbsoluteFill>;
};
export const ContohDunia: React.FC = () => {
  const [siap, setSiap] = useState(false), [h] = useState(() => delayRender("huruf"));
  useEffect(() => { const f = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`); f.load().then(() => { (document.fonts as unknown as Set<FontFace>).add(f); setSiap(true); continueRender(h); }); }, [h]);
  return siap ? <Isi /> : null;
};
