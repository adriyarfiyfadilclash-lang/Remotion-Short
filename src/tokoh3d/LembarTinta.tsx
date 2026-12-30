// Lembar rupa: tokoh yang sama dari depan, serong, samping, belakang, atas, dan bawah. Baris berisi satu kamera per sudut.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { keadaanCahaya } from "../LightingSystem/DayNightCycle";
import { Tokoh3D } from "./Tokoh3D";
import { Dayung, Keranjang, LALA, POSE_LALA, POSE_RAWI, RAWI } from "./rupa";
import { suasanaTinta } from "./tinta";

const Potret: React.FC<{ arah: number; naik: number; siapa: "rawi" | "lala"; tinggi: number }> = ({ arah, naik, siapa, tinggi }) => {
  const { camera, advance } = useThree(), rawi = siapa === "rawi", j = rawi ? 6.9 : 6.2, k = camera as THREE.PerspectiveCamera;
  suasanaTinta(keadaanCahaya(9));
  k.position.set(Math.sin(arah) * Math.cos(naik) * j, tinggi + Math.sin(naik) * j, Math.cos(arah) * Math.cos(naik) * j); k.fov = 21; k.lookAt(0, tinggi, 0); k.updateProjectionMatrix();
  useLayoutEffect(() => { advance(0); });
  return <>
    <directionalLight position={[Math.sin(arah - 0.9) * 5, 6, Math.cos(arah - 0.9) * 5]} intensity={3} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2.5} shadow-camera-bottom={-2} shadow-normalBias={0.03} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial color="#5b4a7a" opacity={0.35} /></mesh>
    {rawi ? <Tokoh3D rupa={RAWI} pose={{ ...POSE_RAWI, kepala: [0, 0, 0] }}><Dayung pos={[-0.52, 0, 0.2]} /></Tokoh3D> : <Tokoh3D rupa={LALA} pose={{ ...POSE_LALA, kepala: [0, 0, 0], mata: [0, 0] }}><Keranjang pos={[0, 0.345, 0.47]} /></Tokoh3D>}
  </>;
};
const SUDUT: [string, number, number][] = [["Depan", 0, 0.06], ["Serong", 0.75, 0.06], ["Samping", 1.57, 0.06], ["Belakang", 2.75, 0.06], ["Dari atas", 0.5, 0.95], ["Dari bawah", -0.45, -0.2]];
export const LembarTinta: React.FC = () => <AbsoluteFill style={{ background: "#e9dfca" }}>{(["rawi", "lala"] as const).flatMap((s, b) => SUDUT.map(([n, a, e], i) => { const x = (i % 3) * 360, y = b * 960 + Math.floor(i / 3) * 480; return <div key={s + i} style={{ position: "absolute", left: x, top: y, width: 360, height: 480 }}>
  <ThreeCanvas width={360} height={480} shadows frameloop="never" gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}><Potret siapa={s} arah={a} naik={e} tinggi={s === "rawi" ? 0.92 : 0.72} /></ThreeCanvas>
  <div style={{ position: "absolute", bottom: 10, width: "100%", textAlign: "center", font: "600 22px sans-serif", color: "#4a3a34" }}>{n}</div></div>; }))}</AbsoluteFill>;
