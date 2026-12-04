// Mesin episode serial animasi blok. Semua isi cerita ada di file episodeN.json:
// latar, kamera, posisi & aksi tokoh, dialog, dan efek suara per adegan.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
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
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import { BurungHantuBlok, Ekspresi, KucingBlok, OrangBlok, Pose, TOKOH } from "./Karakter";
import { Atap, Jalan, Kamar, SUASANA_WAKTU, Toko, Waktu } from "./Latar";

const { fontFamily: FONT } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

type V3 = [number, number, number];
export type Aktor = {
  tokoh: string;
  dari: [number, number];
  ke?: [number, number];
  y?: number;
  yKe?: number; // tinggi akhir (mis. turun dari tandon)
  aksi: string;
  ekspresi: Ekspresi;
  hadap?: number;
  bicara?: boolean;
  tunda?: number;
  selesai?: number; // detik gerakan selesai (bawaan: akhir adegan)
};
export type Adegan = {
  id: string;
  detik: number;
  latar: "kamar" | "jalan" | "toko" | "atap";
  gelap?: boolean; // lampu toko mati
  // Tambahan latar atap (Part 2)
  tandon?: boolean;
  tandonBuka?: boolean;
  papan?: boolean;
  mataMerah?: V3;
  musik?: "santai" | "misteri" | "tegang" | "kejar" | "diam";
  waktu: Waktu;
  kamera: { dari: V3; ke?: V3; lihat: V3; lihatKe?: V3; guncang?: number };
  aktor: Aktor[];
  judul?: string;
  pembicara?: string;
  teks?: string;
  akhir?: boolean;
  suara?: string; // file dialog (VoxCPM2/ElevenLabs) di folder public/
  suaraDetik?: number; // detik mulai suara dalam adegan (bawaan 0,1)
  // Narasi pembawa cerita setelah dialog karakter: teks & suaranya muncul mulai detik ke-`detik`
  narasi?: { teks: string; detik: number; suara?: string };
  tanya?: string; // pertanyaan di layar "Bersambung" untuk memancing komentar
  sfx: { detik: number; jenis: string }[];
};
export type Episode = {
  judulSerial: string;
  part: number;
  lebar: number;
  tinggi: number;
  fps: number;
  adegan: Adegan[];
};

export const durasiEpisode = (ep: Episode) => ep.adegan.reduce((a, s) => a + Math.round(s.detik * ep.fps), 0);

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------- Kamera ----------
const Kamera: React.FC<{ k: Adegan["kamera"]; durasi: number }> = ({ k, durasi }) => {
  const f = useCurrentFrame();
  const { camera } = useThree();
  const t = interpolate(f, [0, durasi], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const pos = lerp3(k.dari, k.ke ?? k.dari, t);
  const lihat = lerp3(k.lihat, k.lihatKe ?? k.lihat, t);
  const g = (k.guncang ?? 0) * interpolate(f, [0, 12, 40], [1, 0.6, 0.15], { extrapolateRight: "clamp" });
  const gx = Math.sin(f * 2.1) * 0.12 * g;
  const gy = Math.cos(f * 2.7) * 0.1 * g;
  camera.position.set(pos[0] + gx, pos[1] + gy, pos[2]);
  camera.lookAt(lihat[0] + gx * 0.5, lihat[1] + gy * 0.5, lihat[2]);
  return null;
};

// ---------- Tokoh yang bergerak sesuai data ----------
const KECEPATAN: Record<string, number> = { jalan: 0.24, lari: 0.5, zombie: 0.13, panik: 0.3 };

const TokohAnim: React.FC<{ a: Aktor; durasi: number; fps: number; batasBicara?: number }> = ({ a, durasi, fps, batasBicara }) => {
  const f = useCurrentFrame();
  const mulai = (a.tunda ?? 0) * fps;
  const akhir = a.selesai !== undefined ? Math.min(durasi, a.selesai * fps) : durasi;
  const tLinier = interpolate(f, [mulai, akhir], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // Jalan/lari dimulai dan berhenti perlahan (tidak tiba-tiba meluncur)
  const halus = a.aksi === "jalan" || a.aksi === "lari";
  const t = halus ? interpolate(tLinier, [0, 0.12, 0.88, 1], [0, 0.07, 0.93, 1]) : tLinier;
  const ke = a.ke ?? a.dari;
  const x = a.dari[0] + (ke[0] - a.dari[0]) * t;
  const z = a.dari[1] + (ke[1] - a.dari[1]) * t;
  const dx = ke[0] - a.dari[0];
  const dz = ke[1] - a.dari[1];
  const bergerak = Math.abs(dx) + Math.abs(dz) > 0.01;
  // Saat berjalan/berlari/melompat, tubuh selalu menghadap arah gerak
  const ikutArah = bergerak && ["jalan", "lari", "zombie", "lompatJauh", "terbang"].includes(a.aksi);
  const hadap = ikutArah || a.hadap === undefined ? (bergerak ? Math.atan2(dx, dz) : 0) : (a.hadap * Math.PI) / 180;

  const v = KECEPATAN[a.aksi] ?? 0;
  // Langkah kaki mengikuti jarak tempuh, supaya kaki tidak "meluncur"
  const jarak = Math.hypot(dx, dz) * t;
  const melangkah = bergerak && (a.aksi === "jalan" || a.aksi === "lari" || a.aksi === "zombie");
  const pose: Pose = {
    fase: melangkah ? jarak * (a.aksi === "lari" ? 3.2 : 4.2) + a.dari[0] : f * v + a.dari[0],
    ayun: bergerak ? (a.aksi === "lari" ? 1 : 0.7) * (melangkah ? Math.min(1, Math.sin(Math.PI * tLinier) * 4) : 1) : 0,
  };
  if (a.aksi === "zombie") {
    pose.ayun = 0.45;
    pose.lenganDepan = 1;
    pose.kepalaAngguk = 0.15 + Math.sin(f * 0.08 + a.dari[1]) * 0.08;
    pose.kepalaPutar = Math.sin(f * 0.05 + a.dari[0]) * 0.25;
  } else if (a.aksi === "panik") {
    pose.tanganAtas = 0.85 + Math.sin(f * 0.9) * 0.1;
    pose.lompat = Math.abs(Math.sin(f * 0.45)) * 0.12;
  } else if (a.aksi === "regang") {
    pose.tanganAtas = interpolate(f, [0, 15, 55, 75], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    pose.kepalaAngguk = -0.15 * (pose.tanganAtas ?? 0);
  } else if (a.aksi === "napas") {
    pose.lompat = Math.sin(f * 0.35) * 0.04;
    pose.kepalaPutar = Math.sin(f * 0.06) * 0.5;
  } else if (a.aksi === "colek") {
    pose.kepalaAngguk = Math.sin(f * 0.5) * 0.25;
    pose.lompat = Math.max(0, Math.sin(f * 0.25)) * 0.15;
  } else if (a.aksi === "lambai") {
    pose.lambai = f * 0.35;
    pose.lompat = Math.max(0, Math.sin(f * 0.35)) * 0.1;
  } else if (a.aksi === "lihatTangan") {
    pose.lenganDepan = 0.75;
    pose.kepalaAngguk = 0.45;
  } else if (a.aksi === "lompatJauh") {
    // Lompatan melengkung dari titik "dari" ke "ke"
    pose.lompat = Math.sin(Math.PI * t) * 2.6;
    pose.tanganAtas = 0.6;
  } else if (a.aksi === "terbang") {
    pose.fase = f * 0.25;
    pose.lompat = 0.4 + Math.sin(Math.PI * t) * 1.5;
  } else if (a.aksi === "tergelincir") {
    // Tubuh merosot lalu ditarik naik
    pose.lompat = interpolate(f, [0, 10, 40, 70], [0, -1.4, -1.4, 0], { extrapolateRight: "clamp" });
    pose.tanganAtas = 0.9;
  } else if (a.aksi === "tunjuk") {
    pose.tunjuk = true;
  } else if (a.aksi === "diam") {
    // Diam tapi hidup: bernapas, sedikit bergoyang dan menoleh pelan
    const acak = a.dari[0] * 1.7 + a.dari[1];
    pose.lompat = Math.sin(f * 0.1 + acak) * 0.025;
    pose.kepalaPutar = Math.sin(f * 0.035 + acak) * 0.12;
    pose.kepalaAngguk = Math.sin(f * 0.05 + acak) * 0.04;
  }

  // Saat bicara: kepala mengangguk kecil dan tangan ikut bergerak
  const sedangBicara = !!a.bicara && f < (batasBicara ?? durasi) - 12;
  if (sedangBicara && (a.aksi === "diam" || a.aksi === "napas" || a.aksi === "colek")) {
    pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.32) * 0.07;
    pose.gerakTangan = 0.35 + Math.sin(f * 0.21) * 0.3;
  }

  // Mulut membuka-menutup saat bicara (berhenti 12 frame sebelum adegan habis)
  const mulutBuka = !!a.bicara && f < (batasBicara ?? durasi) - 12 && Math.floor(f / 4) % 2 === 0;
  const rebah = a.aksi === "tidur";

  return (
    <group position={[x, (a.y ?? 0) + ((a.yKe ?? a.y ?? 0) - (a.y ?? 0)) * t, z]} rotation={rebah ? [-Math.PI / 2, 0, 0] : [0, hadap, 0]}>
      <group position={rebah ? [0, -2.6, 0] : [0, 0, 0]}>
        {a.tokoh === "mochi" ? (
          <KucingBlok ekspresi={a.ekspresi} mulutBuka={mulutBuka} pose={pose} />
        ) : a.tokoh === "kelabu" ? (
          <BurungHantuBlok ekspresi={a.ekspresi} mulutBuka={mulutBuka} pose={pose} terbang={a.aksi === "terbang"} />
        ) : (
          <OrangBlok gaya={TOKOH[a.tokoh] ?? TOKOH.raka} ekspresi={a.ekspresi} mulutBuka={mulutBuka} pose={pose} />
        )}
      </group>
    </group>
  );
};

// ---------- Satu adegan 3D ----------
export const Adegan3D: React.FC<{ a: Adegan; durasi: number; lebar: number; tinggi: number; fps: number }> = ({
  a,
  durasi,
  lebar,
  tinggi,
  fps,
}) => {
  const s = SUASANA_WAKTU[a.waktu];
  const dalam = a.latar === "kamar" || a.latar === "toko";
  return (
    <ThreeCanvas
      width={lebar}
      height={tinggi}
      camera={{ fov: 50, position: a.kamera.dari, near: 0.1, far: 200 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[dalam ? (a.latar === "toko" ? "#1b2030" : "#cfe3f0") : s.langit]} />
      {!dalam && <fog attach="fog" args={[s.kabut, 22, 75]} />}
      <ambientLight intensity={a.latar === "toko" ? (a.gelap ? 0.1 : 0.35) : dalam ? 0.85 : s.ambient} />
      <hemisphereLight args={[s.langit, "#556b2f", a.latar === "toko" ? 0.25 : 0.45]} />
      <directionalLight position={[6, 12, 8]} intensity={a.latar === "toko" ? (a.gelap ? 0.12 : 0.5) : s.matahari} color={s.warnaMatahari} />
      <directionalLight position={[-6, 4, -4]} intensity={0.35} color="#bcd4ff" />
      <Kamera k={a.kamera} durasi={durasi} />
      {a.latar === "kamar" && <Kamar />}
      {a.latar === "jalan" && <Jalan waktu={a.waktu} />}
      {a.latar === "toko" && <Toko gelap={a.gelap} />}
      {a.latar === "atap" && <Atap tandon={a.tandon} tandonBuka={a.tandonBuka} papan={a.papan} mataMerah={a.mataMerah} />}
      {/* Saat gelap, mata Mochi yang menyala menjadi satu-satunya cahaya */}
      {a.gelap && <pointLight position={[0.5, 3.5, 5]} intensity={5} distance={11} color="#6fe9ff" />}
      {a.aktor.map((ak, i) => (
        <TokohAnim key={i} a={ak} durasi={durasi} fps={fps} batasBicara={a.narasi ? Math.round(a.narasi.detik * fps) + 6 : undefined} />
      ))}
    </ThreeCanvas>
  );
};

// ---------- Teks ----------
const GARIS: React.CSSProperties = {
  fontFamily: FONT,
  color: "#ffffff",
  WebkitTextStroke: "14px #111111",
  paintOrder: "stroke fill",
  textShadow: "0 8px 0 rgba(0,0,0,0.35)",
  textAlign: "center",
  lineHeight: 1.08,
  whiteSpace: "pre-line",
};

// *kata* = disorot kuning
const Sorot: React.FC<{ teks: string; warna?: string }> = ({ teks, warna = "#ffd23f" }) => (
  <>
    {teks.split("*").map((b, i) => (
      <span key={i} style={{ color: i % 2 ? warna : undefined }}>
        {b}
      </span>
    ))}
  </>
);

const WARNA_PEMBICARA: Record<string, string> = {
  RAKA: "#ff7a1a",
  MOCHI: "#3fd9ff",
  "PAK RT": "#7fd36b",
  NARA: "#c9a2ff",
  KELABU: "#ffd23f",
  DODI: "#5be37a",
  WALRMAN: "#ff5c8a",
};

const Subjudul: React.FC<{ pembicara?: string; teks: string; durasi: number }> = ({ pembicara, teks, durasi }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 2, fps, config: { damping: 11, mass: 0.6 } });
  const hilang = interpolate(f, [durasi - 6, durasi], [1, 0], { extrapolateLeft: "clamp" });
  // Teks muncul per kata seperti caption TikTok
  const kata = teks.split(" ");
  const tampil = Math.min(kata.length, Math.floor(interpolate(f, [2, Math.min(durasi * 0.55, 45)], [1, kata.length + 0.99], { extrapolateRight: "clamp" })));
  // Jaga agar penanda sorot tetap berpasangan saat teks dipotong
  let potong = kata.slice(0, tampil).join(" ");
  if ((potong.match(/\*/g) ?? []).length % 2 === 1) potong += "*";
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1180, opacity: hilang, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {pembicara ? (
        <div
          style={{
            fontFamily: FONT,
            fontSize: 44,
            color: "#111",
            background: WARNA_PEMBICARA[pembicara] ?? "#ffffff",
            padding: "6px 26px",
            borderRadius: 16,
            border: "5px solid #111",
            transform: `scale(${pop}) rotate(-3deg)`,
            marginBottom: 18,
          }}
        >
          {pembicara}
        </div>
      ) : null}
      <div style={{ ...GARIS, fontSize: pembicara ? 76 : 64, transform: `scale(${0.8 + 0.2 * pop})` }}>
        <Sorot teks={potong} />
      </div>
    </div>
  );
};

const JudulHook: React.FC<{ teks: string }> = ({ teks }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 330, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {teks.split("\n").map((baris, i) => {
        const p = spring({ frame: f - i * 6, fps, config: { damping: 9, mass: 0.6 } });
        return (
          <div key={i} style={{ ...GARIS, fontSize: i === 2 ? 128 : 92, transform: `scale(${p}) rotate(${i % 2 ? 2 : -2}deg)` }}>
            <Sorot teks={baris} warna="#7fff5b" />
          </div>
        );
      })}
    </div>
  );
};

const Lencana: React.FC<{ judul: string; part: number }> = ({ judul, part }) => (
  <div
    style={{
      position: "absolute",
      top: 170,
      left: 60,
      fontFamily: FONT,
      fontSize: 40,
      color: "#fff",
      background: "rgba(17,17,17,0.75)",
      border: "4px solid #7fff5b",
      borderRadius: 18,
      padding: "8px 22px",
      letterSpacing: 1,
    }}
  >
    {judul} <span style={{ color: "#7fff5b" }}>· PART {part}</span>
  </div>
);

const Bersambung: React.FC<{ part: number; tanya?: string }> = ({ part, tanya }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: f, fps, config: { damping: 10 } });
  const p2 = spring({ frame: f - 14, fps, config: { damping: 10 } });
  const p3 = spring({ frame: f - 28, fps, config: { damping: 12 } });
  const gelap = interpolate(f, [0, 10], [0, 0.6], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(5,8,20,${gelap})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...GARIS, fontSize: 120, color: "#ff4d4d", transform: `scale(${p1}) rotate(-3deg)` }}>BERSAMBUNG...</div>
      <div style={{ ...GARIS, fontSize: 84, marginTop: 30, transform: `scale(${p2})` }}>
        <Sorot teks={`*PART ${part + 1}* BESOK!`} warna="#7fff5b" />
      </div>
      <div style={{ ...GARIS, fontSize: 54, marginTop: 60, maxWidth: 900, transform: `scale(${p3})`, WebkitTextStroke: "10px #111" }}>
        <Sorot teks={tanya ?? "Apa yang terjadi selanjutnya?\nTulis tebakanmu di *komentar!*"} />
      </div>
      <div
        style={{
          marginTop: 50,
          fontFamily: FONT,
          fontSize: 48,
          color: "#111",
          background: "#ffd23f",
          border: "6px solid #111",
          borderRadius: 24,
          padding: "12px 36px",
          transform: `scale(${p3 * (1 + Math.sin(f * 0.3) * 0.04)})`,
        }}
      >
        FOLLOW biar nggak ketinggalan!
      </div>
    </AbsoluteFill>
  );
};

// ---------- Suara ----------
const VOLUME: Record<string, number> = {
  hit: 0.55, whoosh: 0.35, pop: 0.4, ding: 0.4, tick: 0.3, riser: 0.4, zap: 0.4, gelembung: 0.35,
  erang: 0.4, erang2: 0.4, erang3: 0.4, gerombolan: 0.45, meong: 0.45, meong2: 0.45, pecah: 0.6, gedor: 0.6,
};
const VOLUME_MUSIK: Record<string, number> = { santai: 0.16, misteri: 0.2, tegang: 0.18, kejar: 0.17 };

// Gabungkan adegan berurutan yang suasana musiknya sama menjadi satu potongan lagu
const potonganMusik = (ep: Episode, awal: number[], panjang: number[]) => {
  const hasil: { jenis: string; dari: number; durasi: number }[] = [];
  ep.adegan.forEach((a, i) => {
    const jenis = a.musik ?? "tegang";
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir.jenis === jenis) akhir.durasi += panjang[i];
    else hasil.push({ jenis, dari: awal[i], durasi: panjang[i] });
  });
  return hasil.filter((p) => p.jenis !== "diam");
};

// ---------- Episode lengkap ----------
export const SerialEpisode: React.FC<{ ep: Episode; musik?: boolean }> = ({ ep, musik = true }) => {
  const panjang = ep.adegan.map((a) => Math.round(a.detik * ep.fps));
  const awal = panjang.map((_, i) => panjang.slice(0, i).reduce((x, y) => x + y, 0));
    return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ep.adegan.map((a, i) => (
        <Sequence key={a.id} from={awal[i]} durationInFrames={panjang[i]}>
          <AdeganLengkap a={a} durasi={panjang[i]} ep={ep} />
        </Sequence>
      ))}
      {musik &&
        potonganMusik(ep, awal, panjang).map((p, i) => (
          <Sequence key={`m${i}`} from={p.dari} durationInFrames={p.durasi} layout="none">
            <Audio
              src={staticFile(`musik/serial-${p.jenis}.wav`)}
              loop
              volume={(f) =>
                (VOLUME_MUSIK[p.jenis] ?? 0.15) *
                interpolate(f, [0, 12, p.durasi - 12, p.durasi], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
              }
            />
          </Sequence>
        ))}
      {ep.adegan.map((a, i) =>
        a.suara ? (
          <Sequence key={`v${a.id}`} from={awal[i] + Math.round((a.suaraDetik ?? 0.1) * ep.fps)} durationInFrames={panjang[i] - Math.round((a.suaraDetik ?? 0.1) * ep.fps)} layout="none">
            <Audio src={staticFile(a.suara)} volume={0.9} />
          </Sequence>
        ) : null,
      )}
      {ep.adegan.map((a, i) =>
        a.narasi?.suara ? (
          <Sequence key={`n${a.id}`} from={awal[i] + Math.round(a.narasi.detik * ep.fps)} durationInFrames={panjang[i] - Math.round(a.narasi.detik * ep.fps)} layout="none">
            <Audio src={staticFile(a.narasi.suara)} volume={0.9} />
          </Sequence>
        ) : null,
      )}
      {ep.adegan.map((a, i) =>
        a.sfx.map((s, j) => (
          <Sequence key={`${a.id}-${j}`} from={awal[i] + Math.round(s.detik * ep.fps)} durationInFrames={Math.round(3.5 * ep.fps)} layout="none">
            <Audio src={staticFile(`sfx/${s.jenis}.wav`)} volume={VOLUME[s.jenis] ?? 0.4} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};

const AdeganLengkap: React.FC<{ a: Adegan; durasi: number; ep: Episode }> = ({ a, durasi, ep }) => {
  const f = useCurrentFrame();
  // Kilat putih singkat di awal adegan sebagai transisi
  const kilat = interpolate(f, [0, 5], [0.55, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <Adegan3D a={a} durasi={durasi} lebar={ep.lebar} tinggi={ep.tinggi} fps={ep.fps} />
      {/* Vinyet agar teks lebih terbaca */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {!a.akhir && <Lencana judul={ep.judulSerial} part={ep.part} />}
      {a.judul && <JudulHook teks={a.judul} />}
      {a.teks && !a.narasi && <Subjudul pembicara={a.pembicara} teks={a.teks} durasi={durasi} />}
      {a.narasi && (
        <>
          {a.teks && (
            <Sequence durationInFrames={Math.round(a.narasi.detik * ep.fps)} layout="none">
              <Subjudul pembicara={a.pembicara} teks={a.teks} durasi={Math.round(a.narasi.detik * ep.fps)} />
            </Sequence>
          )}
          <Sequence from={Math.round(a.narasi.detik * ep.fps)} layout="none">
            <Subjudul teks={a.narasi.teks} durasi={durasi - Math.round(a.narasi.detik * ep.fps)} />
          </Sequence>
        </>
      )}
      {a.akhir && <Bersambung part={ep.part} tanya={a.tanya} />}
      <AbsoluteFill style={{ background: "#ffffff", opacity: kilat }} />
    </AbsoluteFill>
  );
};
