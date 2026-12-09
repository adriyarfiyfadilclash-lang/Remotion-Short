// Video uji 3 detik (90 frame): planet kecil berputar + teks muncul.
// Terpisah dari video utama, dirender lewat workflow "Render Tes 3 Detik".
import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });

const BINTANG = Array.from({ length: 28 }, (_, i) => ({
  x: (i * 389) % 1080,
  y: (i * 613) % 1920,
  r: 3 + (i % 4) * 2,
  fase: i * 0.7,
}));

const KONFETI = Array.from({ length: 18 }, (_, i) => ({
  sudut: (i / 18) * Math.PI * 2,
  jarak: 380 + (i % 3) * 90,
  warna: ["#ffd166", "#ef476f", "#06d6a0", "#4cc9f0"][i % 4],
}));

export const Tes3Detik: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Kamera pelan mendekat sepanjang video
  const zoom = interpolate(frame, [0, 90], [1, 1.12]);

  // Planet masuk dari bawah lalu berputar
  const masuk = spring({ frame, fps, config: { damping: 11 } });
  const planetY = interpolate(masuk, [0, 1], [700, 0]);
  const putar = interpolate(frame, [0, 90], [0, 220]);
  const cincin = interpolate(frame, [0, 90], [-18, 18]);

  // Teks muncul di frame 30
  const teks = spring({ frame: frame - 30, fps, config: { damping: 9, stiffness: 160 } });
  const sub = interpolate(frame, [48, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Konfeti meledak di frame 30
  const ledak = interpolate(frame, [30, 70], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  // Fade keluar di akhir
  const keluar = interpolate(frame, [80, 90], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #3a0ca3 0%, #7209b7 45%, #f72585 100%)", opacity: keluar }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        {BINTANG.map((b, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: b.x,
              top: b.y,
              width: b.r,
              height: b.r,
              borderRadius: "50%",
              background: "#fff",
              opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 8 + b.fase)),
            }}
          />
        ))}

        {/* Planet */}
        <div
          style={{
            position: "absolute",
            left: 540 - 210,
            top: 760 - 210 + planetY,
            width: 420,
            height: 420,
          }}
        >
          <div
            style={{
              width: 420,
              height: 420,
              borderRadius: "50%",
              background: "radial-gradient(circle at 35% 30%, #ffe8a3, #ffb703 45%, #fb8500 100%)",
              boxShadow: "0 0 120px rgba(255,183,3,0.6)",
              transform: `rotate(${putar}deg)`,
              overflow: "hidden",
            }}
          >
            <div style={{ position: "absolute", top: 110, left: -40, width: 520, height: 46, background: "rgba(251,133,0,0.55)", borderRadius: 30 }} />
            <div style={{ position: "absolute", top: 250, left: -40, width: 520, height: 32, background: "rgba(255,255,255,0.35)", borderRadius: 30 }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: -110,
              top: 170,
              width: 640,
              height: 80,
              borderRadius: "50%",
              border: "14px solid rgba(255,255,255,0.85)",
              transform: `rotate(${cincin}deg)`,
            }}
          />
        </div>

        {/* Konfeti */}
        {KONFETI.map((k, i) => (
          <div
            key={`k${i}`}
            style={{
              position: "absolute",
              left: 540 + Math.cos(k.sudut) * k.jarak * ledak - 12,
              top: 760 + Math.sin(k.sudut) * k.jarak * ledak - 12,
              width: 24,
              height: 24,
              borderRadius: i % 2 ? 6 : "50%",
              background: k.warna,
              opacity: ledak > 0 ? 1 - ledak * 0.6 : 0,
              transform: `rotate(${frame * 9 + i * 20}deg)`,
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Teks di zona aman bawah-tengah */}
      <div
        style={{
          position: "absolute",
          top: 1180,
          width: "100%",
          textAlign: "center",
          fontFamily,
          color: "#fff",
          textShadow: "0 6px 24px rgba(0,0,0,0.35)",
        }}
      >
        <div style={{ fontSize: 120, fontWeight: 800, transform: `scale(${teks})` }}>Halo, Dunia!</div>
        <div style={{ fontSize: 48, fontWeight: 700, opacity: sub, marginTop: 20 }}>Video tes 3 detik · Remotion</div>
      </div>

      {/* Suara: whoosh saat planet masuk, pop saat teks, ding saat subjudul */}
      <Sequence from={0}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      </Sequence>
      <Sequence from={30}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.5} />
      </Sequence>
      <Sequence from={48}>
        <Audio src={staticFile("sfx/ding.wav")} volume={0.4} />
      </Sequence>
    </AbsoluteFill>
  );
};
