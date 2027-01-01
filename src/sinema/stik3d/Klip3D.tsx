// Bingkai gambar bersama tiga video: kamera, cahaya, bayangan sentuh, dan olahan akhir. Isi dunia masuk lewat `children`.
import React, { useLayoutEffect } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya, warna as W } from "../../LightingSystem";
import type { Cuaca } from "../../LightingSystem";
import type { Adegan, Kam, Orang3 } from "../../tokoh3d/panggung";
import { Tokoh3D } from "../../tokoh3d/Tokoh3D";
import { suasanaTinta, V3 } from "../../tokoh3d/tinta";
import { ANGIN } from "../dermaga/bahanLukis";
import { BayanganSentuh } from "../kampung/bahan";
import { useTungguDunia } from "../UjiGaya";

/** Bayangan sela dimatikan atas permintaan pemilik repo (31 Des 2026) supaya render lebih cepat. */
const AO = 0;
export type Suasana = { jam: number; cuaca?: Cuaca; hadap: number; pusat: V3; luas?: number; lantai: string; malam?: number; pantul?: number; pendar?: number; /** Warna lampu yang menerangi tokoh pada malam hari. */ lampu?: string };
const Isi: React.FC<{ f: number; k: Kam; s: Suasana; orang: Orang3[]; angin: number; children: React.ReactNode }> = ({ f, k, s, orang, angin, children }) => {
  const c = useCahaya(), kam = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  suasanaTinta(c, s.malam ?? 0, s.lantai, s.lampu);
  ANGIN.uT.value = f / 30; ANGIN.uKuat.value = angin; ANGIN.uAir.value = 0; ANGIN.uSinar.value.set(...c.utama.arah); ANGIN.uWarnaSinar.value.copy(W(c.utama.warna)).multiplyScalar(0.25 + 0.2 * c.utama.kuat);
  kam.position.set(...k.dari); kam.fov = k.fov; kam.lookAt(...k.ke); kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  const fokus = k.fokus ?? k.ke;
  return <>
    {children}
    {orang.map((o) => <Tokoh3D key={o.id} rupa={o.rupa} pose={o.pose} pos={o.pos} arah={o.arah} />)}
    {orang.flatMap((o) => o.kaki.map((t, i) => <BayanganSentuh key={o.id + i} pos={[t.p[0], o.pos[1] + 0.008, t.p[2]]} uk={[0.95 * o.rupa.r, 1.3 * o.rupa.r]} kuat={0.5 * Math.max(0, 1 - Math.max(0, t.p[1] - o.pos[1]) / 0.2)} />))}
    <PantulanLangit k={c} kuat={s.pantul ?? 0.55} />
    <Olah fokus={new THREE.Vector3(...k.dari).distanceTo(new THREE.Vector3(...fokus))} kabur={k.kabur ?? 0} ao={AO} pendar={s.pendar ?? 0.25} garis={0.55} garisLembut warnaKuat={1.05} />
  </>;
};
const Gambar: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
export const Klip3D: React.FC<{ shotDi: (f: number) => Adegan; suasana: (f: number) => Suasana; orang: (f: number) => Orang3[]; angin?: (f: number) => number; isi: (f: number) => React.ReactNode }> = ({ shotDi, suasana, orang, angin, isi }) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia(), s = shotDi(f), u = suasana(f);
  return <AbsoluteFill style={{ background: "#000" }}><ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.08, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
    <Pencahayaan jam={u.jam} cuaca={u.cuaca} nyata hadap={u.hadap} luas={u.luas ?? 9} pusat={u.pusat}><Isi f={f} k={s.kamera(f - s.mulai)} s={u} orang={orang(f)} angin={angin?.(f) ?? 0.35}>{isi(f)}</Isi><Gambar selesai={selesai} /></Pencahayaan>
  </ThreeCanvas></AbsoluteFill>;
};
