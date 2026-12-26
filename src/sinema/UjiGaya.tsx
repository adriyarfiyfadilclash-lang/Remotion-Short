// Uji gaya: cerita pendek satu dunia 3D, kamera menyambar, teks per kata mengikuti narator.
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { KolamDunia, Kunci, kameraPada } from "./KolamDunia";
import uji from "./uji.json";

const [B1, B2, B3, B4] = uji.baris;
export const TOTAL_UJI = uji.total;

const KUNCI: Kunci[] = [
  { f: 0, dari: [5, 17, 21], ke: [0, 0, -3.5], fov: 48 },
  { f: 44, dari: [-1.05, 2.5, 8.7], ke: [-1.0, 1.15, 3.2], fov: 40 },
  { f: B2.mulai - 9, dari: [-0.9, 2.2, 7.6], ke: [-0.9, 1.3, 3.2], fov: 40 },
  { f: B2.mulai + 7, dari: [4.3, 1.7, 7.2], ke: [5.75, 1.3, 0.4], fov: 42 },
  { f: B3.mulai - 9, dari: [4.6, 1.65, 6.3], ke: [5.8, 1.35, 0.4], fov: 42 },
  { f: B3.mulai + 6, dari: [-0.2, 1.8, 8.0], ke: [-0.55, 1.4, 3.4], fov: 38 },
  { f: B4.mulai - 24, dari: [-0.1, 1.85, 7.5], ke: [-0.5, 1.35, 3.4], fov: 38 },
  { f: B4.mulai - 6, dari: [1.15, 0.75, 1.5], ke: [0.62, -1.15, -1.3], fov: 44 },
  { f: B4.mulai + 60, dari: [1.0, 0.1, 0.65], ke: [0.58, -1.15, -1.25], fov: 42 },
  { f: uji.total, dari: [0.98, 0.0, 0.5], ke: [0.57, -1.14, -1.25], fov: 42 },
];

const useFont = () => {
  const [h] = useState(() => delayRender("font"));
  useEffect(() => {
    const f = new FontFace("Lilita", `url(${staticFile("font/lilita-one.woff2")}) format("woff2")`);
    f.load().then(() => { (document.fonts as unknown as Set<FontFace>).add(f); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const Teks: React.FC = () => {
  const frame = useCurrentFrame();
  const k = uji.kata.find((x) => frame >= x.a && frame < x.b);
  if (!k) return null;
  const pop = interpolate(frame - k.a, [0, 2, 4], [0.86, 1.06, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1190, width: "100%", textAlign: "center", fontFamily: "Lilita", fontSize: k.t === k.t.toUpperCase() ? 104 : 88, color: "#fff", transform: `scale(${pop})`, WebkitTextStroke: "20px #17110f", paintOrder: "stroke fill", filter: "drop-shadow(0 7px 0 rgba(0,0,0,.35))" }}>
      {k.t}
    </div>
  );
};

const Bunyi: React.FC<{ f: number; jenis: string; v: number }> = ({ f, jenis, v }) => (
  <Sequence from={Math.max(0, f)} durationInFrames={70} layout="none"><Audio src={staticFile(`sfx/${jenis}.wav`)} volume={v} /></Sequence>
);

/** Menahan pengambilan gambar sampai dunia 3D selesai digambar untuk frame ini. */
export const useTungguDunia = () => {
  const frame = useCurrentFrame();
  // Tahan pengambilan gambar sampai dunia 3D selesai digambar untuk frame ini
  const tunggu = useRef<{ f: number; h: number } | null>(null);
  const sudah = useRef(-1);
  useLayoutEffect(() => {
    if (sudah.current === frame) return;
    const h = delayRender(`dunia frame ${frame}`);
    tunggu.current = { f: frame, h };
    return () => { if (tunggu.current?.h === h) { continueRender(h); tunggu.current = null; } };
  }, [frame]);
  const selesai = useCallback((f: number) => {
    sudah.current = f;
    if (tunggu.current && tunggu.current.f === f) { continueRender(tunggu.current.h); tunggu.current = null; }
  }, []);
  return selesai;
};

export const UjiGaya: React.FC<{ suara: boolean }> = ({ suara }) => {
  useFont();
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const selesai = useTungguDunia();
  // Kabur gerak: seberapa cepat arah pandang kamera berubah di frame ini
  const kabur = useMemo(() => {
    const arah = (f: number) => { const k = kameraPada(f, KUNCI); const d = k.ke.map((v, i) => v - k.dari[i]); const n = Math.hypot(...d); return [Math.atan2(d[0], -d[2]), Math.asin(d[1] / n)]; };
    const a = arah(frame - 0.5), b = arah(frame + 0.5);
    return [Math.min(34, Math.abs(b[0] - a[0]) * 330), Math.min(30, Math.abs(b[1] - a[1]) * 330)];
  }, [frame]);
  return (
    <AbsoluteFill style={{ background: "#cfe9f5" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id="kabur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={`${kabur[0].toFixed(1)} ${kabur[1].toFixed(1)}`} edgeMode="duplicate" /></filter></svg>
      <AbsoluteFill style={{ filter: kabur[0] + kabur[1] > 1.5 ? "url(#kabur)" : undefined }}>
        <ThreeCanvas width={width} height={height} shadows frameloop="never" camera={{ fov: 40, near: 0.1, far: 200 }} gl={{ antialias: true, preserveDrawingBuffer: true }}>
          <KolamDunia selesai={selesai} kunci={KUNCI} aksi={{ bicaraBram: frame >= B2.mulai && frame < B2.mulai + B2.frame * 0.5, tunjuk: B3.mulai + 20, setrum: B4.mulai - 14, akhir: uji.total }} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 62%, rgba(20,8,30,.30) 100%)" }} />
      <Teks />
      {suara && uji.baris.map((b, i) => <Sequence key={i} from={b.mulai} layout="none"><Audio src={staticFile(`uji/${i}.wav`)} /></Sequence>)}
      <Bunyi f={2} jenis="whoosh" v={0.4} />
      <Bunyi f={28} jenis="hit" v={0.4} />
      <Bunyi f={B2.mulai - 7} jenis="whoosh" v={0.45} />
      <Bunyi f={B3.mulai - 7} jenis="whoosh" v={0.45} />
      <Bunyi f={B3.mulai + 20} jenis="pop" v={0.45} />
      <Bunyi f={B4.mulai - 22} jenis="whoosh" v={0.45} />
      <Bunyi f={B4.mulai - 12} jenis="zap" v={0.5} />
      <Bunyi f={B4.mulai + 50} jenis="zap" v={0.35} />
    </AbsoluteFill>
  );
};
