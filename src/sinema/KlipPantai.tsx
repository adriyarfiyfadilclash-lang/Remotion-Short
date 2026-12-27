// Gambar video pantai. Semua gerak dan kamera dari pantaiCerita.ts.
import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { BayanganSentuh, V3 } from "./kampung/bahan";
import { KameraP, Panah, shotDi } from "./pantaiCerita";
import { tinggiPasir } from "./pantaiTempat";
import { Bebek, PantaiDunia } from "./PantaiDunia";
import { TokohPantai, UKURAN } from "./TokohPantai";
import { useTungguDunia } from "./UjiGaya";

const Kamera: React.FC<{ s: KameraP }> = ({ s }) => {
  const k = useThree((x) => x.camera) as THREE.PerspectiveCamera;
  k.position.set(...s.dari); k.fov = s.fov; k.up.set(0, 1, 0); if (Math.abs(s.dari[0] - s.ke[0]) < 0.5 && s.dari[1] > 18) k.up.set(0, 0, -1);
  k.lookAt(...s.ke); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null;
};
const GambarSekali: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
const Suasana: React.FC = () => <PantulanLangit k={useCahaya()} kuat={0.55} />;

/** Panah arus yang tumbuh di permukaan air. */
const PanahArus: React.FC<{ p: Panah; f: number }> = ({ p, f }) => {
  const g = useMemo(() => {
    if (p.maju < 0.03) return null;
    const c = new THREE.CatmullRomCurve3(p.titik.map(([x, z]) => new THREE.Vector3(x, 0, z))), N = 44, v: number[] = [], w: number[] = [], w0 = new THREE.Color(p.warna), L = c.getLength(), kepala = Math.min(0.45, (p.lebar * 2.1) / (L * p.maju));
    const tepi = (q: number, l: number) => { const a = c.getPointAt(q * p.maju), t = c.getTangentAt(q * p.maju); return [a.x - t.z * l, a.z + t.x * l, a.x + t.z * l, a.z - t.x * l]; };
    const segi = (q0: number, q1: number, l0: number, l1: number, terang: number) => { const a = tepi(q0, l0), b = tepi(q1, l1); for (const [x, z] of [[a[0], a[1]], [b[0], b[1]], [a[2], a[3]], [a[2], a[3]], [b[0], b[1]], [b[2], b[3]]]) { v.push(x, 0, z); w.push(w0.r * terang, w0.g * terang, w0.b * terang); } };
    for (let i = 0; i < N; i++) { const q0 = (i / N) * (1 - kepala), q1 = ((i + 1) / N) * (1 - kepala), s = (q0 * p.maju * L - f * 0.07) / 1.5; segi(q0, q1, p.lebar * 0.42, p.lebar * 0.42, s - Math.floor(s) < 0.5 ? 1 : 0.84); }
    segi(1 - kepala, 1, p.lebar, 0.001, 1);
    const o = new THREE.BufferGeometry(); o.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); o.setAttribute("color", new THREE.Float32BufferAttribute(w, 3)); return o;
  }, [p, f]);
  if (!g) return null;
  return <>{[[0, "#17110f", 0], [1, "", 0.04]].map(([i, , y]) => <mesh key={i as number} geometry={g} position={[i ? 0 : 0.12, 0.95 + (y as number), i ? 0 : 0.14]} renderOrder={20 + (i as number)}><meshBasicMaterial vertexColors={i === 1} color={i ? "#fff" : "#10252c"} transparent opacity={i ? 0.94 : 0.4} depthTest={false} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>)}</>;
};

/** Tulisan papan digambar ke tekstur, jadi hurufnya harus sudah dimuat sebelum dunia dibuat. */
export const DuniaPantai: React.FC = () => {
  const [siap, setSiap] = useState(false), [h] = useState(() => delayRender("huruf papan"));
  useEffect(() => { const f = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`); f.load().then(() => { (document.fonts as unknown as Set<FontFace>).add(f); setSiap(true); continueRender(h); }); }, [h]);
  return siap ? <Isi /> : null;
};
const Isi: React.FC = () => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  const s = shotDi(f), g = f - s.mulai, kam = s.kamera(g), tengah = s.kamera(s.n / 2).dari, orang = s.orang(g), nanti = s.orang(s.n / 2), b = s.bebek?.(g), panah = s.panah?.(g) ?? [];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <Pencahayaan jam={9.4} cuaca="cerah" nyata>
          <Kamera s={kam} />
          <PantaiDunia tembus={s.tembus?.(g) ?? 0} talinya={s.tali?.(g) ?? 0} />
          {orang.map((o, i) => {
            const p = nanti[i].pos, arah = Math.atan2(tengah[0] - p[0], tengah[2] - p[2]), u = UKURAN[o.siapa], tanah = tinggiPasir(o.pos[0], o.pos[2]), kx = Math.cos(arah), kz = -Math.sin(arah);
            return <React.Fragment key={o.siapa}>
              <TokohPantai siapa={o.siapa} pos={o.pos} arah={arah} s={o.s} />
              {o.siapa !== "perenang" && o.s.kaki.map(([x, y], j) => <BayanganSentuh key={j} pos={[o.pos[0] + kx * x * u, tanah + 0.012, o.pos[2] + kz * x * u] as V3} uk={[0.32 * u + 0.05, 0.24 * u + 0.05]} kuat={0.7 * Math.max(0.15, 1 - y * 5)} />)}
            </React.Fragment>;
          })}
          {b && <Bebek {...b} />}
          {panah.map((p, i) => <PanahArus key={i} p={p} f={f} />)}
          <Suasana />
          <Olah fokus={kam.fokus} kabur={kam.fokus < 9 ? 7 : 0} ao={0.7} pendar={0.22} warnaKuat={1.02} />
          <GambarSekali selesai={selesai} />
        </Pencahayaan>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
