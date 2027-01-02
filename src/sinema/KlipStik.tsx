// Gambar bersama untuk video stickman (truk, hajat): kamera, tokoh beserta bayangannya, dan titik tangan di dunia.
import { lembutkanBayangan } from "./latarKaya";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import type { Cuaca } from "../LightingSystem";
import { gradasiWaktu, Olah, PantulanLangit, Pencahayaan, useCahaya } from "../LightingSystem";
import { BayanganSentuh, V3 } from "./kampung/bahan";
import { arahKe, Jadi, KameraP } from "./stikAlat";
import { RUPA, Siapa, SinarTokoh, TokohKampung } from "./TokohKampung";
import { useTungguDunia } from "./UjiGaya";

const Kamera: React.FC<{ s: KameraP }> = ({ s }) => { const k = useThree((x) => x.camera) as THREE.PerspectiveCamera; k.position.set(...s.dari); k.fov = s.fov; k.lookAt(...s.ke); k.updateProjectionMatrix(); k.updateMatrixWorld(); return null; };
const GambarSekali: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => { const f = useCurrentFrame(), advance = useThree((s) => s.advance); useLayoutEffect(() => { advance(f / 30); selesai(f); }); return null; };
const Suasana: React.FC<{ kuat: number }> = ({ kuat }) => <PantulanLangit k={useCahaya()} kuat={kuat} />;
export type Tangan = (siapa: Siapa | number, i: 0 | 1) => V3;
/** Isi dunia menurut adegan. `tangan` = letak tangan tokoh di dunia, untuk benda yang dipegang. */
export type Isi<E> = React.FC<{ s: Jadi<E>; b?: E; f: number; g: number; tangan: Tangan }>;
type P<E> = { shotDi: (f: number) => Jadi<E>; jam: (id: string, g: number, n: number) => number; Isi: Isi<E>; kabur?: number; cuaca?: Cuaca; /** Saringan warna untuk seluruh dunia (CSS) di adegan tertentu, misalnya pandangan mata lebah yang kelabu. */ saring?: (id: string, g: number) => string | undefined; /** Cahaya latar kaya (ATURAN-VIDEO 26.10): arah matahari, kabut bervolume, pendar, bayangan lembut. */ cahaya?: { hadap?: number; sinar?: number; pendar?: number; lembut?: boolean; /** Warna menurut jam dan cuaca. */ gradasi?: boolean; /** Setengah lebar daerah berbayang dan ketajaman petanya. */ luas?: number; petaBayang?: number; kilat?: (id: string, g: number) => number; /** Lampu yang menerangi tepi badan tokoh. */ lampu?: (id: string, g: number) => { pos: V3; warna?: string; kuat?: number }[] }; /** Benda yang digambar di atas saringan itu, jadi warnanya tetap. */ Lapis?: Isi<E> };
export const huruf = () => new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`).load().then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); });

const LapisAtas: React.FC<{ kam: KameraP; children: React.ReactNode }> = ({ kam, children }) => { const { width, height } = useVideoConfig(), selesai = useTungguDunia(); return <AbsoluteFill><ThreeCanvas width={width} height={height} frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ alpha: true, preserveDrawingBuffer: true }}><Kamera s={kam} />{children}<GambarSekali selesai={selesai} /></ThreeCanvas></AbsoluteFill>; };
/** Lampu yang paling terasa di tempat tokoh itu berdiri. */
const sinarDari = (L: { pos: V3; warna?: string; kuat?: number }[], p: V3, arah: number): SinarTokoh | undefined => L.map((l) => { const x = l.pos[0] - p[0], z = l.pos[2] - p[2], d = Math.hypot(x, l.pos[1] - p[1] - 1, z); return { sisi: x * Math.cos(arah) - z * Math.sin(arah), warna: l.warna ?? "#ffb86a", kuat: (l.kuat ?? 1) / (1 + (d / 3.2) ** 2) }; }).sort((a, b) => b.kuat - a.kuat)[0];
const Dalam = <E,>({ shotDi, jam, Isi, kabur = 6, cuaca = "cerah", saring, Lapis, cahaya }: P<E>) => {
  const f = useCurrentFrame(), { width, height } = useVideoConfig(), selesai = useTungguDunia();
  if (cahaya?.lembut) lembutkanBayangan();
  const s = shotDi(f), g = f - s.mulai, kam = s.kamera(g), tengah = s.kamera(s.n / 2).dari, orang = s.orang(g), nanti = s.orang(s.n / 2), J = jam(s.id, g, s.n), malam = J < 5 || J > 19;
  const arah = orang.map((o, i) => { const q = nanti[i]?.siapa === o.siapa ? nanti[i] : nanti.find((x) => x.siapa === o.siapa) ?? o, a = arahKe(tengah, q.pos); return q.pos[1] > 0.05 && !q.alas && !q.putar ? Math.max(-0.1, Math.min(0.1, a)) : a; }); // sopir di balik pintu tidak boleh berputar menembusnya
  const tangan: Tangan = (siapa, i) => { const n = typeof siapa === "number" ? siapa : orang.findIndex((o) => o.siapa === siapa), o = orang[n]; if (!o) throw new Error(`${s.id}: ${siapa} tidak ada`); const u = RUPA[o.siapa].u, [x, y] = o.s.tangan[i]; return [o.pos[0] + Math.cos(arah[n]) * x * u, o.pos[1] + y * u, o.pos[2] - Math.sin(arah[n]) * x * u]; };
  const kelabu = saring?.(s.id, g);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas style={{ filter: kelabu }} width={width} height={height} shadows frameloop="never" camera={{ fov: 45, near: 0.1, far: 400 }} gl={{ antialias: false, preserveDrawingBuffer: true }}>
        <Pencahayaan jam={J} cuaca={cuaca} hadap={cahaya?.hadap} luas={cahaya?.luas} petaBayang={cahaya?.petaBayang} kilat={cahaya?.kilat?.(s.id, g)} nyata>
          <Kamera s={kam} />
          <Isi s={s} b={s.benda(g)} f={f} g={g} tangan={tangan} />
          {orang.map((o, n) => { const u = RUPA[o.siapa].u, kx = Math.cos(arah[n]), kz = -Math.sin(arah[n]); return <React.Fragment key={n}>
            <TokohKampung siapa={o.siapa} pos={o.pos} arah={arah[n]} s={o.s} sinar={cahaya?.lampu && sinarDari(cahaya.lampu(s.id, g), o.pos, arah[n])} />
            {(o.pos[1] < 0.05 || o.alas) && o.s.kaki.map(([x, y0], j) => { const dasar = o.alas?.[j] ?? o.pos[1], y = o.alas ? y0 + (o.pos[1] - dasar) / u : y0; return <BayanganSentuh key={j} pos={[o.pos[0] + kx * x * u, dasar + 0.022, o.pos[2] + kz * x * u]} uk={[0.32 * u + 0.05, 0.24 * u + 0.05]} kuat={0.7 * Math.max(0.15, 1 - y * 5)} />; })}
          </React.Fragment>; })}
          <Suasana kuat={malam ? 0.8 : 0.55} />
          <Olah fokus={kam.fokus} kabur={kam.kabur ?? (kam.fokus < 9 ? kabur : 0)} ao={0.7} sinar={cahaya?.sinar} gradasi={cahaya?.gradasi ? gradasiWaktu(J, cuaca) : undefined} pendar={cahaya?.pendar ?? (malam ? 0.35 : 0.22)} warnaKuat={1.02} />
          <GambarSekali selesai={selesai} />
        </Pencahayaan>
      </ThreeCanvas>
      {Lapis && kelabu && <LapisAtas kam={kam}><Lapis s={s} b={s.benda(g)} f={f} g={g} tangan={tangan} /></LapisAtas>}
    </AbsoluteFill>
  );
};
/** Tulisan digambar ke tekstur, jadi hurufnya harus sudah dimuat sebelum dunia dibuat. */
export const KlipStik = <E,>(p: P<E>) => {
  const [siap, setSiap] = useState(false), [h] = useState(() => delayRender("huruf"));
  useEffect(() => { huruf().then(() => { setSiap(true); continueRender(h); }); }, [h]);
  return siap ? <Dalam {...p} /> : null;
};
