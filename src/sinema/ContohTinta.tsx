// Gambar contoh untuk persetujuan: tokoh 3D bergaya tinta di dermaga. Tiap frame adalah satu sudut kamera.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { Tokoh3D } from "../tokoh3d/Tokoh3D";
import { Dayung, Keranjang, LALA, POSE_LALA, POSE_RAWI, RAWI } from "../tokoh3d/rupa";
import { suasanaTinta } from "../tokoh3d/tinta";
import { DermagaDunia, LANTAI } from "./dermaga/DermagaDunia";
import { BayanganSentuh, V3 } from "./kampung/bahan";
import { useTungguDunia } from "./UjiGaya";

export const SUDUT_TINTA: { dari: V3; ke: V3; fov: number; kabur: number }[] = [
  { dari: [0.15, 2.1, 5.75], ke: [-0.06, 1.82, 0], fov: 42, kabur: 0 },
  { dari: [0.12, 2.05, 2.75], ke: [-0.36, 1.98, 0], fov: 38, kabur: 14 },
  { dari: [2.7, 4.6, 3.4], ke: [-0.1, 1.1, -0.2], fov: 40, kabur: 0 },
  { dari: [-1.6, 1.0, 2.9], ke: [0.0, 1.62, 0], fov: 50, kabur: 0 },
];
const Isi: React.FC<{ s: (typeof SUDUT_TINTA)[number]; t: number }> = ({ s, t }) => {
  const k = useCahaya(), kam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  suasanaTinta(k);
  kam.position.set(...s.dari); kam.fov = s.fov; kam.lookAt(...s.ke); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  const kaki = (x: number, z: number) => [-0.13, 0.13].map((d) => <BayanganSentuh key={`${x}${d}`} pos={[x + d, LANTAI + 0.006, z + 0.06]} uk={[0.3, 0.42]} kuat={0.55} />);
  return <>
    <DermagaDunia t={t} />
    <Tokoh3D rupa={RAWI} pose={POSE_RAWI} pos={[-0.52, LANTAI, 0]} arah={0.12}><Dayung pos={[-0.52, 0, 0.2]} /></Tokoh3D>
    <Tokoh3D rupa={LALA} pose={POSE_LALA} pos={[0.62, LANTAI, 0.2]} arah={-0.18}><Keranjang pos={[0, 0.345, 0.47]} /></Tokoh3D>
    {kaki(-0.52, 0)}{kaki(0.62, 0.2)}
    <PantulanLangit k={k} kuat={0.6} />
    <Olah fokus={new THREE.Vector3(...s.dari).distanceTo(new THREE.Vector3(0, 1.7, 0.1))} kabur={s.kabur} ao={0.75} pendar={0.3} garis={0.55} garisLembut warnaKuat={1.05} />
  </>;
};
const Gambar: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
export const ContohTinta: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={6.6} nyata hadap={-1.25} luas={11} pusat={[0, 0, -3]}><Isi s={SUDUT_TINTA[f % SUDUT_TINTA.length]} t={2 + f * 0.4} /><Gambar selesai={selesai} /></Pencahayaan>
  </ThreeCanvas></AbsoluteFill>;
};
