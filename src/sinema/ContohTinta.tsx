// Gambar contoh untuk persetujuan: tokoh 3D bergaya tinta di dermaga. Tiap 10 frame satu sudut kamera (10 frame itu berurutan, untuk menguji kestabilan).
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { Tokoh3D } from "../tokoh3d/Tokoh3D";
import { Dayung, KAGET_LALA, KAGET_RAWI, Keranjang, LALA, POSE_LALA, POSE_RAWI, RAWI } from "../tokoh3d/rupa";
import { EMBER, keadaanDermaga } from "./dermaga/dermagaCerita";
import { suasanaTinta } from "../tokoh3d/tinta";
import { DermagaDunia, LANTAI } from "./dermaga/DermagaDunia";
import { BayanganSentuh, V3 } from "./kampung/bahan";
import { useTungguDunia } from "./UjiGaya";

export const SUDUT_TINTA: { dari: V3; ke: V3; fov: number; kabur: number; /** Frame cerita yang dipotret. */ f: number }[] = [
  { dari: [0.15, 2.1, 5.75], ke: [-0.06, 1.82, 0], fov: 42, kabur: 0, f: 100 },
  { dari: [0.12, 2.05, 2.75], ke: [-0.36, 1.98, 0], fov: 38, kabur: 14, f: 100 },
  { dari: [2.7, 4.7, 4.3], ke: [-0.05, 0.98, 0.25], fov: 40, kabur: 0, f: 20 },
  { dari: [2.7, 4.7, 4.3], ke: [-0.05, 0.98, 0.25], fov: 40, kabur: 0, f: 100 },
  { dari: [-0.95, 0.98, 3.15], ke: [0.08, 1.5, 0], fov: 56, kabur: 0, f: 400 },
];
const Isi: React.FC<{ s: (typeof SUDUT_TINTA)[number]; f: number }> = ({ s, f }) => {
  const k = useCahaya(), kam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  suasanaTinta(k, 0, "#a98a6c");
  const w = keadaanDermaga(f), kaget = w.miring > 0.2, lokal = (arah: number): [number, number] => [w.angin * Math.cos(arah), w.angin * Math.sin(arah)];
  kam.position.set(...s.dari); kam.fov = s.fov; kam.lookAt(...s.ke); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  const kaki = (x: number, z: number) => [-0.13, 0.13].map((d) => <BayanganSentuh key={`${x}${d}`} pos={[x + d, LANTAI + 0.006, z + 0.06]} uk={[0.3, 0.42]} kuat={0.55} />);
  return <>
    <DermagaDunia f={f} />
    <Tokoh3D rupa={RAWI} pose={{ ...(kaget ? KAGET_RAWI : POSE_RAWI), angin: lokal(0.12) }} pos={[-0.52, LANTAI, 0]} arah={0.12}><Dayung pos={[-0.52, 0, 0.2]} /></Tokoh3D>
    <Tokoh3D rupa={LALA} pose={{ ...(kaget ? KAGET_LALA : POSE_LALA), angin: lokal(-0.18) }} pos={[0.62, LANTAI, 0.2]} arah={-0.18}><Keranjang pos={[0, 0.345, 0.47]} /></Tokoh3D>
    {w.miring > 1.2 && <BayanganSentuh pos={[EMBER.x + 0.28, LANTAI + 0.008, EMBER.z]} uk={[0.42, 0.34]} kuat={0.7} />}{w.miring < 0.3 && <BayanganSentuh pos={[EMBER.x, LANTAI + 0.008, EMBER.z]} uk={[0.42, 0.42]} kuat={0.6} />}{kaki(-0.52, 0)}{kaki(0.62, 0.2)}
    <PantulanLangit k={k} kuat={0.6} />
    <Olah fokus={new THREE.Vector3(...s.dari).distanceTo(new THREE.Vector3(0, 1.7, 0.1))} kabur={s.kabur} ao={0.75} pendar={0.3} garis={0.55} garisLembut warnaKuat={1.05} />
  </>;
};
const Gambar: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
export const ContohTinta: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={6.6} nyata hadap={-1.25} luas={11} pusat={[0, 0, -3]}><Isi s={SUDUT_TINTA[Math.floor(f / 10) % SUDUT_TINTA.length]} f={SUDUT_TINTA[Math.floor(f / 10) % SUDUT_TINTA.length].f + (f % 10)} /><Gambar selesai={selesai} /></Pencahayaan>
  </ThreeCanvas></AbsoluteFill>;
};
