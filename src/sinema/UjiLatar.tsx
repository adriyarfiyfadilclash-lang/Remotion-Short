// Tiga gambar latar tanpa tokoh: gang kampung yang sama dari tiga sudut, pada pagi, sore, dan malam.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { GangDunia, Sudut } from "./kampung/GangDunia";
import { useTungguDunia } from "./UjiGaya";

export type Latar = "pagi" | "sore" | "malam";
const LATAR: Record<Latar, { jam: number; sudut: Sudut; kabur: number; pendar: number }> = {
  pagi: { jam: 7.7, sudut: { dari: [0.35, 1.65, 6.6], ke: [-0.35, 2.05, -8], fov: 58, fokus: 8 }, kabur: 2, pendar: 0.15 },
  sore: { jam: 16.95, sudut: { dari: [-1.15, 1.5, 0.9], ke: [1.75, 1.6, -5.2], fov: 60, fokus: 5 }, kabur: 2, pendar: 0.3 },
  malam: { jam: 19.4, sudut: { dari: [0.1, 1.6, -9.3], ke: [0.5, 2.0, -17.5], fov: 64, fokus: 7 }, kabur: 2, pendar: 0.42 },
};

export const UjiLatar: React.FC<{ latar: Latar }> = ({ latar }) => {
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  const l = LATAR[latar];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 50, near: 0.1, far: 300 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <GangDunia sudut={l.sudut} jam={l.jam} hanyut={7} selesai={selesai} kabur={l.kabur} pendar={l.pendar} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
