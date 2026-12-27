// Gambar video smong. Semua gerak dari smongCerita.ts.
import React from "react";
import { Benda, cerita, shotDi } from "./smongCerita";
import { Isi, KlipStik } from "./KlipStik";
import { DariBukit, Ember, KamarNenek, PulauDunia } from "./SmongDunia";
const IsiSmong: Isi<Benda> = ({ b }) => {
  if (!b) return null;
  if (b.tempat === "kamar") return <><KamarNenek ayun={b.ayun ?? 0} banyak={b.banyak} />{b.dingklik && <group position={b.dingklik}><mesh position={[0, 0.27, 0]} castShadow receiveShadow><boxGeometry args={[0.52, 0.06, 0.34]} /><meshStandardMaterial color="#8a5a34" roughness={0.8} /></mesh>{[-0.2, 0.2].map((x) => <mesh key={x} position={[x, 0.12, 0]} castShadow><boxGeometry args={[0.06, 0.24, 0.28]} /><meshStandardMaterial color="#6e4526" roughness={0.85} /></mesh>)}</group>}</>;
  const pulau = <PulauDunia laut={b.laut} ombak={b.ombak} tinggi={b.tinggi} lama={b.lama} ikan={b.ikan} rusak={b.rusak} />;
  return <>{b.tempat === "bukit" ? <DariBukit>{pulau}</DariBukit> : pulau}{b.ember && <Ember pos={b.ember.pos} rot={b.ember.rot} />}</>;
};
export const DuniaSmong: React.FC = () => <KlipStik shotDi={shotDi} Isi={IsiSmong} jam={(id, g) => cerita().find((s) => s.id === id)!.benda(g)!.jam} />;
