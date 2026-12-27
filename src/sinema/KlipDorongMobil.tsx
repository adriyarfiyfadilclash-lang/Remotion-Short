// Klip uji 5 detik: Mang Ujo mendorong mobil mogok di gang kampung pada sore hari.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, getInputProps, useCurrentFrame, useVideoConfig } from "remotion";
import { SuaraAdegan } from "../AudioSystem/SuaraAdegan";
import { SISI, V3 } from "../CharacterSystem";
import { gerak, kameraDorong, kerja, MOBIL, posMobil, putaranRoda, rangka, tanahRoda, TOTAL_DORONG, u } from "./dorongMobil";
import { GangDunia } from "./kampung/GangDunia";
import { acak } from "./kampung/bahan";
import { BayanganSentuh } from "./kampung/bahan";
import { Mobil } from "./kampung/mobil";
import { Mimik, Tetes, TokohBersendi } from "./TokohBersendi";
import { useTungguDunia } from "./UjiGaya";
import type { Rupa } from "./tokoh";

const UJO: Rupa = { kulit: "#c98f5e", baju: "#2b9c8f", celana: "#5a4a3c", rambut: "#8f8a88", topi: "caping", kumis: true };

const mimik = (f: number): Mimik => {
  const e = kerja(f), lancar = Math.max(0, Math.min(1, (gerak(f).v - 0.95) / 0.12));
  return { ngotot: e * (1 - lancar), engah: 1 - e, senang: lancar, kedip: f % 47 > 43, merah: Math.max(e, 0.5) };
};
/** Keringat terlempar dari kepala selama mengejan, lalu jatuh oleh gravitasi. */
const tetes = (f: number): Tetes[] => Array.from({ length: TOTAL_DORONG }, (_, i) => i).filter((i) => i % 5 === 0 && kerja(i) > 0.55 && f >= i && f < i + 16 && gerak(i).v < 0.95).map((i) => {
  const k = rangka(i).kepala, t = (f - i) / 30, a = acak(i);
  const p: V3 = [k[0] + 0.06 + (0.25 + a * 0.4) * t, k[1] - 0.06 + (0.7 + acak(i + 3) * 0.7) * t - 4.9 * t * t, k[2] + 0.34 + (0.5 + acak(i + 7) * 0.6) * t];
  return { p, r: 0.016 + a * 0.008 };
});

export const DorongMobil: React.FC = () => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  const g = gerak(f), r = rangka(f), m = posMobil(f);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 50, near: 0.1, far: 300 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <GangDunia sudut={kameraDorong(f)} jam={(getInputProps() as { jam?: number }).jam ?? 15.6} lapang hanyut={7} selesai={selesai} kabur={2} pendar={0.22}>
          <BayanganSentuh pos={[m[0], 0.024, m[2]]} uk={[1.85, 3.7]} kuat={0.75} />
          {SISI.map((s) => <BayanganSentuh key={s} pos={[r.telapak[s].p[0], 0.026, r.telapak[s].p[2] - 0.03]} uk={[0.26, 0.42]} kuat={0.7 * Math.max(0, 1 - r.telapak[s].p[1] * 7)} />)}
          <Mobil pos={m} arah={Math.PI} putaran={putaranRoda(f)} angguk={g.angguk} naik={g.naik} roda={{ depan: tanahRoda(f, "depan"), belakang: tanahRoda(f, "belakang") }} sumbu={MOBIL.sumbu} r={MOBIL.roda} />
          <TokohBersendi u={u} r={r} rupa={UJO} mimik={mimik(f)} tetes={tetes(f)} />
        </GangDunia>
      </ThreeCanvas>
      <SuaraAdegan nama="dorong-mobil" />
    </AbsoluteFill>
  );
};
