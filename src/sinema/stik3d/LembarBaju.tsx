// Lembar contoh tokoh bagian 25: frame 0 = tiga perempat depan, 1 = belakang, 2 = samping sambil berjalan.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { keadaanCahaya } from "../../LightingSystem/DayNightCycle";
import { Pose, Rupa, Tokoh3D } from "../../tokoh3d/Tokoh3D";
import { suasanaTinta } from "../../tokoh3d/tinta";
import * as P from "./pemeran4";
import * as Q from "./pemeran5";
import * as S from "./pemeran6";

const ORANG: [Rupa, Partial<Pose>][] = [[P.NARA, { senyum: 0.9, mata: [0.7, 0.1], mulut: 0.7 }], [P.DIPO, { alis: 0.9, mata: [-0.8, 0.2], senyum: -0.2 }], [P.SUMI, { alis: -0.7, mata: [0.5, -0.2], senyum: -0.6 }], [P.BONI, { senyum: 1, mata: [-0.6, 0.5] }], [P.LILIS, { senyum: 0.6, mata: [0.6, 0] }], [P.HARIS, { senyum: -0.7, alis: 0.4, mata: [0.8, -0.1] }]];
const Orang: React.FC<{ i: number; f: number }> = ({ i, f }) => {
  const [R, wajah] = ORANG[i], { r } = R, arah = [i % 2 ? 0.3 : -0.3, 2.75, 1.2][f];
  const bahu = (R.kaki + R.badan[1] * 0.77) * r, x = R.badan[0] * r, L = R.lengan * r, turun: Pose["tangan"] = [[-x - 0.1, bahu - L * 0.9, 0.08], [x + 0.1, bahu - L * 0.9, 0.08]];
  const tangan: Pose["tangan"] = f === 1 ? turun : i === 0 ? [turun[0], [x + L * 0.62, bahu + L * 0.42, 0.12]] : i === 2 ? [[-x - 0.02, bahu - L * 0.58, 0.05], [x + 0.02, bahu - L * 0.58, 0.05]] : i === 5 ? [turun[0], [x + 0.12, bahu + L * 0.12, 0.3]] : turun;
  const jalan: Partial<Pose> = { kaki: [[-0.3 * x, 0, 0.26], [0.3 * x, 0.05, -0.26]], tekukKaki: [-0.15, 0.5], tangan: [[-x - 0.04, bahu - L * 0.82, -0.22], [x + 0.04, bahu - L * 0.8, 0.26]], condong: [0.06, 0, 0] };
  return <Tokoh3D rupa={R} arah={arah} pos={[((i % 3) - 1) * 1.16, 0, 0]} pose={{ tangan, ...(i === 2 ? { siku: [[-1, 0, -0.2], [1, 0, -0.2]] } : {}), kepala: [0, f === 0 ? arah * -0.35 : 0, 0], ...wajah, ...(f === 2 ? jalan : {}) }} />;
};
const Isi: React.FC<{ baris: number; f: number }> = ({ baris, f }) => {
  const { camera, advance } = useThree(), k = camera as THREE.PerspectiveCamera;
  suasanaTinta(keadaanCahaya(9)); k.position.set(0, 1.3, 9.5); k.fov = 13.4; k.lookAt(0, 0.96, 0); k.updateProjectionMatrix(); useLayoutEffect(() => { advance(0); });
  return <><directionalLight position={[-2.6, 6, 3.4]} intensity={3} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-normalBias={0.03} /><mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial color="#5b4a7a" opacity={0.3} /></mesh>{[0, 1, 2].map((j) => <Orang key={j} i={baris * 3 + j} f={f} />)}</>;
};
export const LembarBaju: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "linear-gradient(#bfe3ee, #f3e6c8)" }}>{[0, 1].map((b) => <div key={b} style={{ position: "absolute", left: 0, top: b * 675 }}><ThreeCanvas width={1080} height={675} shadows frameloop="never" gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}><Isi baris={b} f={f} /></ThreeCanvas></div>)}</AbsoluteFill>; };

/** Pemeran tiga cerita 1 Jan 2027: 11 tokoh, empat sebaris. Frame 0 depan, 1 belakang, 2 samping berjalan. */
const ORANG5: [Rupa, Partial<Pose>][] = [[Q.CACA, { alis: -0.6, senyum: 0.2 }], [Q.RENDI, { alis: 0.1, senyum: 0 }], [Q.BUNDA, { alis: -0.4, senyum: -0.4 }], [Q.RAKA, { alis: 0.9, senyum: -0.5 }], [Q.YON, { senyum: 0.5 }], [Q.SINTA, { senyum: 1, mulut: 0.5 }], [Q.DIREKTUR, { alis: -0.2, senyum: -0.2 }], [Q.WIDA, { alis: -0.5, senyum: -0.3 }], [Q.NINING, { alis: -0.3, senyum: 0.2 }], [Q.AJI, { alis: 0.8, senyum: 0.4 }], [Q.DINA, { alis: 0.5, senyum: 0.6 }]];
const Baris5: React.FC<{ dari: number; f: number; daftar?: [Rupa, Partial<Pose>][] }> = ({ dari, f, daftar }) => { const { camera, advance } = useThree(), k = camera as THREE.PerspectiveCamera; suasanaTinta(keadaanCahaya(9)); k.position.set(0, 1.3, 9.5); k.fov = 13.4; k.lookAt(0, 0.93, 0); k.updateProjectionMatrix(); useLayoutEffect(() => { advance(0); });
  return <><directionalLight position={[-2.6, 6, 3.4]} intensity={3} castShadow shadow-mapSize={[4096, 4096]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-normalBias={0.03} /><mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial color="#5b4a7a" opacity={0.3} /></mesh>{(daftar ?? ORANG5).slice(dari, dari + 4).map(([R, w], j, a) => { const b = (R.kaki + R.badan[1] * 0.77) * R.r, x = R.badan[0] * R.r, L = R.lengan * R.r, arah = [j % 2 ? 0.3 : -0.3, 2.75, 1.2][f]; return <Tokoh3D key={j} rupa={R} arah={arah} pos={[(j - (a.length - 1) / 2) * 1.12, 0, 0]} pose={{ tangan: [[-x - 0.1, b - L * 0.9, 0.08], [x + 0.1, b - L * 0.9, 0.08]], kepala: [0, f === 0 ? arah * -0.35 : 0, 0], ...w, ...(f === 2 ? { kaki: [[-0.3 * x, 0, 0.24], [0.3 * x, 0.05, -0.24]], tekukKaki: [-0.15, 0.5], tangan: [[-x - 0.04, b - L * 0.82, -0.22], [x + 0.04, b - L * 0.8, 0.26]] } : {}) }} />; })}</>; };
export const LembarPemeran5: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "linear-gradient(#bfe3ee, #f3e6c8)" }}>{[0, 4, 8].map((d, b) => <div key={d} style={{ position: "absolute", left: 0, top: b * 600 }}><ThreeCanvas width={1200} height={600} shadows frameloop="never" gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}><Baris5 dari={d} f={f} /></ThreeCanvas></div>)}</AbsoluteFill>; };
/** Pemeran nomor, kepala, botak. */
const ORANG6: [Rupa, Partial<Pose>][] = [[S.JALI, { alis: -0.7, senyum: -0.3 }], [S.UJANG, { alis: 0.6, senyum: 0 }], [S.TARI, { alis: 0.8, senyum: -0.2 }], [S.LANGGAN, { senyum: 0.2 }], [S.BAYU, { alis: 0.7, senyum: 0.8 }], [S.BAYUK, { alis: 0.6, senyum: 0.5 }], [S.RATMI, { alis: 0.5, senyum: 0.5 }], [S.RATMIM, { alis: 0.5, senyum: 0.5 }], [S.YATI, { senyum: 1, mulut: 0.5 }], [S.TARNO, { alis: 0.5 }], [S.UCUPR, { senyum: 0.8 }], [S.UCUP, { senyum: 0.8 }], [S.MIRAR, { alis: -0.3 }], [S.MIRA, { alis: -0.3, senyum: 0.6 }], [S.SALMA, { alis: 0.8, senyum: -0.4 }], [S.SALMAB, { alis: 0.8, senyum: 0.6 }], [S.RINI, { alis: -0.5 }], [S.KEPSEK, { alis: -0.8, senyum: -0.5 }], [S.KEPSEKM, { alis: -0.8, senyum: -0.5 }], [S.KEPSEKB, { alis: 0.5, senyum: 0.4 }], ...S.TEMANB.map((r): [Rupa, Partial<Pose>] => [r, { senyum: 0.5 }]), ...S.TEMANR.map((r): [Rupa, Partial<Pose>] => [r, { senyum: 0.3 }])];
export const LembarPemeran6: React.FC = () => { const f = useCurrentFrame(), a = Math.floor(f / 3); return <AbsoluteFill style={{ background: "linear-gradient(#bfe3ee, #f3e6c8)" }}>{[0, 4, 8].map((d, b) => d + a * 12 < ORANG6.length ? <div key={d} style={{ position: "absolute", left: 0, top: b * 600 }}><ThreeCanvas width={1200} height={600} shadows frameloop="never" gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}><Baris5 dari={d + a * 12} f={f % 3} daftar={ORANG6} /></ThreeCanvas></div> : null)}</AbsoluteFill>; };
