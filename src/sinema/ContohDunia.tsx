// Lembar pemeran video truk (frame 0), hajatan (frame 1), dan tampak belakang (frame 2).
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { Pose, Siapa, TokohKampung } from "./TokohKampung";
import { HajatDunia } from "./HajatDunia";
import { useTungguDunia } from "./UjiGaya";
const dasar: Pose = { condong: 0, naik: 0, kaki: [[-0.13, 0], [0.13, 0]], tangan: [[-0.3, 0.68], [0.3, 0.68]], jari: ["genggam", "buka"], kepala: [0.15, 0], mata: [0.1, 0], belakang: 0, miring: 0, buka: 1, alis: 0, alisMiring: 0, senyum: 0.4, mulut: 0, kaget: 0, keringat: 0, angin: 0.02 };
const BARIS: Siapa[][] = [["jupri", "karso", "tito", "ojek", "pasar"], ["ratna", "broto", "nisa", "tamuA", "tamuB", "tamuC"], ["jupri", "karso", "tito", "ratna", "broto", "nisa"]];
const Alat: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), k = useThree((s) => s.camera) as THREE.PerspectiveCamera, advance = useThree((s) => s.advance); k.position.set(0, 1.5, 9.5); k.fov = 34; k.lookAt(0, 1.3, 0); k.updateProjectionMatrix(); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
const Suasana: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.55} />;
export const ContohDunia: React.FC = () => {
  const f = Math.min(2, useCurrentFrame()), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  return <AbsoluteFill><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}><Pencahayaan jam={10.4} cuaca="cerah" nyata><HajatDunia />{BARIS[f].map((q, i, a) => <TokohKampung key={`${f}${q}`} siapa={q} arah={0} pos={[(i - (a.length - 1) / 2) * 1.02, 0, 1.6]} s={{ ...dasar, belakang: f === 2 ? 1 : 0, mulut: i % 2 ? 0.5 : 0, kepala: i % 3 === 2 ? [-0.6, 0.1] : [0.15, 0] }} />)}<Suasana /><Olah fokus={8} kabur={0} ao={0.7} pendar={0.22} warnaKuat={1.02} /><Alat selesai={selesai} /></Pencahayaan></ThreeCanvas></AbsoluteFill>;
};
