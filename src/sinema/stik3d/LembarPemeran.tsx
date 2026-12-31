// Lembar rupa pemeran: tiap tokoh dari depan-serong dan belakang.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { keadaanCahaya } from "../../LightingSystem/DayNightCycle";
import { BARING, DUDUK } from "../../tokoh3d/panggung";
import { Pose, Rupa, Tokoh3D } from "../../tokoh3d/Tokoh3D";
import { suasanaTinta } from "../../tokoh3d/tinta";
import * as P from "./pemeran";
import * as Q from "./pemeran2";
import * as S from "./pemeran3";

const KEL: Rupa[][] = [[P.DARMO, P.JAKA, P.WATI, P.UDIN], [P.MIRNA, P.RINA, P.RIZKI, P.DIMAS], [P.BIMA, P.SINTA, P.BOS, P.TIKA], [Q.YANTI, Q.EKO, Q.GILANG, Q.LASTRI], [Q.PAKRT, Q.KARTO, Q.JOKO, Q.AYU], [Q.TONI, Q.CACA, Q.OMA, Q.KASIR], [S.BURHAN, S.NISA, S.SALIM, S.IBU_SALIM], [S.RAHMAT, S.RINA_A, S.DENI, S.FOTOGRAFER], [S.JALI, S.JALI_HELM, S.KAKEK, S.MAMAT], [S.PENUMPANG, S.ANAK, S.RANI, S.DEDI], [S.GATOT, S.UCOK, S.RATNA, S.ERNI]];
const Isi: React.FC<{ R: Rupa; arah: number; mode: number }> = ({ R, arah, mode }) => {
  const { camera, advance } = useThree(), k = camera as THREE.PerspectiveCamera, y = ((R.kaki + R.badan[1] * 0.74) - R.lengan * 0.92) * R.r, x = (R.badan[0] * 0.86 + 0.3) * R.r, pose: Pose = mode === 1 ? { ...(BARING(R) as Pose) } : mode === 2 ? { ...(DUDUK(R) as Pose) } : { tangan: [[-x, y, 0.05], [x, y, 0.05]] };
  suasanaTinta(keadaanCahaya(9)); k.position.set(Math.sin(arah) * 6.6, 1.5, Math.cos(arah) * 6.6); k.fov = 19; k.lookAt(0, 0.86, 0); k.updateProjectionMatrix(); useLayoutEffect(() => { advance(0); });
  return <><directionalLight position={[Math.sin(arah - 0.9) * 5, 6, Math.cos(arah - 0.9) * 5]} intensity={3} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2.5} shadow-camera-bottom={-2} shadow-normalBias={0.03} /><mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 30]} /><shadowMaterial color="#5b4a7a" opacity={0.35} /></mesh><Tokoh3D rupa={R} pose={pose} /></>;
};
export const LembarPemeran: React.FC = () => { const f = useCurrentFrame(); return <AbsoluteFill style={{ background: "#e9dfca" }}>{KEL[f < 12 ? f % 6 : f - 6].flatMap((R, i) => [0.45, 2.7].map((a, j) => <div key={`${i}${j}`} style={{ position: "absolute", left: i * 400, top: j * 560 }}><ThreeCanvas width={400} height={560} shadows frameloop="never" gl={{ antialias: true, preserveDrawingBuffer: true, alpha: true }}><Isi R={R} arah={f >= 6 && f < 12 ? 0.6 + j * 0.9 : a} mode={f >= 6 && f < 12 ? j + 1 : 0} /></ThreeCanvas></div>))}</AbsoluteFill>; };
