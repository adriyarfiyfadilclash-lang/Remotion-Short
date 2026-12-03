// Poster/thumbnail: semua tokoh berbaris menghadap kamera + judul serial.
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import { Adegan, Adegan3D, Episode } from "./Serial";

const { fontFamily: FONT } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

const SUSUNAN: Adegan = {
  id: "poster",
  detik: 1,
  latar: "jalan",
  waktu: "mendung",
  kamera: { dari: [0, 4.2, 15], lihat: [0, 2.6, 0] },
  aktor: [
    { tokoh: "zombie1", dari: [-4.4, -2.5], aksi: "zombie", ekspresi: "zombie", hadap: 15 },
    { tokoh: "pakrt", dari: [0, -4], aksi: "zombie", ekspresi: "zombie", hadap: 0 },
    { tokoh: "zombie2", dari: [4.4, -2.5], aksi: "zombie", ekspresi: "zombie", hadap: -15 },
    { tokoh: "nara", dari: [-2.4, 1.2], aksi: "diam", ekspresi: "senang", hadap: 12 },
    { tokoh: "raka", dari: [0.4, 2.2], aksi: "panik", ekspresi: "kaget", hadap: -5 },
    { tokoh: "mochi", dari: [2.6, 3.4], aksi: "diam", ekspresi: "sakti", hadap: -20 },
  ],
  sfx: [],
};

const GARIS: React.CSSProperties = {
  fontFamily: FONT,
  color: "#7fff5b",
  WebkitTextStroke: "18px #111",
  paintOrder: "stroke fill",
  textShadow: "0 10px 0 rgba(0,0,0,0.4)",
  textAlign: "center",
};

export const PosterSerial: React.FC<{ ep: Episode }> = ({ ep }) => (
  <AbsoluteFill>
    <Adegan3D a={SUSUNAN} durasi={30} lebar={ep.lebar} tinggi={ep.tinggi} fps={ep.fps} />
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ ...GARIS, fontSize: 170, transform: "rotate(-3deg)" }}>{ep.judulSerial}</div>
      <div style={{ ...GARIS, fontSize: 90, color: "#ffffff", marginTop: 10 }}>PART {ep.part}</div>
    </div>
  </AbsoluteFill>
);
