// Dunia 3D klip "Angin Mana Berani": dermaga, Bang Rawi, dan Lala yang berjalan.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { Dayung, Keranjang } from "../tokoh3d/rupa";
import { suasanaTinta } from "../tokoh3d/tinta";
import { Tokoh3D } from "../tokoh3d/Tokoh3D";
import { AkhirStik } from "./AkhirStik";
import { dialog, gerak, keadaan, LANTAI, shotDi, tokoh } from "./anginCerita";
import kata from "./anginKata.json";
import { DermagaDunia } from "./dermaga/DermagaDunia";
import { EMBER } from "./dermaga/dermagaCerita";
import { BayanganSentuh } from "./kampung/bahan";
import { useTungguDunia } from "./UjiGaya";

const Isi: React.FC<{ f: number }> = ({ f }) => {
  const k = useCahaya(), kam = useThree((x) => x.camera) as THREE.PerspectiveCamera, s = shotDi(f), c = s.kamera(f - s.mulai), w = keadaan(f);
  suasanaTinta(k, 0, "#a98a6c");
  kam.position.set(...c.dari); kam.fov = c.fov; kam.lookAt(...c.ke); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  // Bayangan sentuh memudar saat telapak terangkat
  const kaki = (id: "rawi" | "lala") => { const g = gerak(id, f), C = Math.cos(g.arah), S = Math.sin(g.arah); return g.kaki.map((t, i) => <BayanganSentuh key={id + i} pos={[g.pos[0] + S * t.p[2] + C * t.p[0], LANTAI + 0.006, g.pos[1] + C * t.p[2] - S * t.p[0] + 0.05]} uk={[0.3, 0.42]} kuat={0.55 * Math.max(0.15, 1 - t.p[1] / 0.12)} />); };
  const R = tokoh("rawi", f), L = tokoh("lala", f);
  return <>
    <DermagaDunia f={f} keadaan={w} />
    <Tokoh3D rupa={R.rupa} pose={R.pose} pos={R.pos} arah={R.arah}><Dayung pos={R.bawaan} /></Tokoh3D>
    <Tokoh3D rupa={L.rupa} pose={L.pose} pos={L.pos} arah={L.arah}><Keranjang pos={L.bawaan} /></Tokoh3D>
    <BayanganSentuh pos={[EMBER.x + (w.miring > 1.2 ? 0.28 : 0), LANTAI + 0.008, EMBER.z]} uk={[0.42, w.miring > 1.2 ? 0.34 : 0.42]} kuat={0.62} />{kaki("rawi")}{kaki("lala")}
    <PantulanLangit k={k} kuat={0.6} />
    <Olah fokus={new THREE.Vector3(...c.dari).distanceTo(new THREE.Vector3(...c.fokus))} kabur={c.kabur} ao={0.75} pendar={0.3} garis={0.55} garisLembut warnaKuat={1.05} />
  </>;
};
const Gambar: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
export const DuniaAngin: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={6.6} nyata hadap={-1.25} luas={11} pusat={[0, 0, -3]}><Isi f={f} /><Gambar selesai={selesai} /></Pencahayaan>
  </ThreeCanvas></AbsoluteFill>;
};
export const AnginAkhir: React.FC = () => <AkhirStik nama="angin" dialog={dialog()} kata={kata} warna={{ rawi: "#ffc14a", lala: "#ff9a8c" }} />;
