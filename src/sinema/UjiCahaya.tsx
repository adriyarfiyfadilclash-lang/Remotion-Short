// Uji pencahayaan: satu hari penuh di tempat yang sama, dari subuh sampai malam, tanpa teks penanda waktu.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { jamDunia, TitikWaktu } from "../LightingSystem";
import { KolamDunia, Kunci } from "./KolamDunia";
import { useTungguDunia } from "./UjiGaya";

export const TOTAL_CAHAYA = 510;
const WAKTU: TitikWaktu[] = [{ f: 0, jam: 4.7 }, { f: 45, jam: 5.35 }, { f: 120, jam: 6.9 }, { f: 215, jam: 12.2 }, { f: 295, jam: 16.4 }, { f: 390, jam: 18.0 }, { f: 450, jam: 19.6 }, { f: 510, jam: 21.2 }];
const KUNCI: Kunci[] = [
  { f: 0, dari: [1.6, 3.4, 12.6], ke: [-0.9, 2.5, 0], fov: 50 },
  { f: 510, dari: [0.5, 2.0, 8.6], ke: [-0.8, 2.0, 0], fov: 48 },
];
const AKSI = { bicaraBram: false, tunjuk: 1e9, setrum: 1e9, akhir: 1e6 };

const Suasana: React.FC<{ jenis: string; f: number[]; v: number[] }> = ({ jenis, f, v }) => (
  <Audio loop src={staticFile(`sfx/${jenis}.wav`)} volume={(x) => interpolate(x, f, v, { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />
);

export const UjiCahaya: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 40, near: 0.1, far: 400 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <KolamDunia selesai={selesai} kunci={KUNCI} aksi={AKSI} jam={jamDunia(frame, WAKTU)} hanyut={7} hanyaUjo />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 60%, rgba(8,6,20,.28) 100%)" }} />
      <Suasana jenis="burung" f={[30, 80, 200, 260]} v={[0, 0.5, 0.35, 0.05]} />
      <Suasana jenis="angin" f={[0, 150, 330, 420]} v={[0.12, 0.3, 0.3, 0.12]} />
      <Suasana jenis="jangkrik" f={[0, 60, 360, 430]} v={[0.35, 0, 0, 0.4]} />
      {[378, 395].map((f) => <Sequence key={f} from={f} layout="none"><Audio src={staticFile("sfx/tick.wav")} volume={0.25} /></Sequence>)}
    </AbsoluteFill>
  );
};
