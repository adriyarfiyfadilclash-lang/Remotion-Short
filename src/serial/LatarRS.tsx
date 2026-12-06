// Interior Rumah Sakit Kota (Part 6). Satu dunia dengan RumahSakitDepan (Part 5): lobi diperluas di balik pintu kaca,
// koridor A (kanan, pintu darurat, tangga A), koridor B (kiri, tangga B), dan lantai 2 (koridor + kamar 13) di area
// terpisah (z sekitar -100). Lampu hanya dinyalakan untuk area yang dipakai adegan supaya render tetap ringan.
import React from "react";
import { useCurrentFrame } from "remotion";
import { K, RS, teksTekstur } from "./Latar";

export type AreaRS = "lobi" | "A" | "B" | "lt2";

export const RSD = {
  langit: 6.8,
  lobi: { x: 11, z0: -24, z1: -42 },
  koridor: { z0: -25.5, z1: -30.5, zc: -28 },
  daruratX: 15,
  tangga: { x0: 23.5, x1: 29.5, y: 3.0 }, // anak tangga dari x0 (lantai) ke x1 (bordes, tinggi y); cermin untuk tangga B
  lt2: { z0: -98, z1: -103, x: 18, kamar: { x: 6, z1: -112 } },
  meja: { x: -2.4, z: -35.0 },
  papanTulis: { y: 3.3, z: -111.85 },
};

const DINDING = "#d9e1e8";
const DINDING_LT2 = "#cdd8d2";
const LANTAI = "#bfc8d1";

// ---------- Tekstur tulisan ----------
const TULIS = "italic bold 30px 'Comic Sans MS', 'Segoe Print', cursive";

const BukuJaga: React.FC = () => {
  const tex = React.useMemo(
    () =>
      teksTekstur(640, 440, (c) => {
        c.fillStyle = "#f4efe0";
        c.fillRect(0, 0, 640, 440);
        c.fillStyle = "#d6cfbb";
        c.fillRect(318, 0, 4, 440);
        c.strokeStyle = "#b9c7d8";
        c.lineWidth = 2;
        for (let y = 90; y < 440; y += 56) {
          c.beginPath();
          c.moveTo(14, y);
          c.lineTo(626, y);
          c.stroke();
        }
        c.fillStyle = "#1f2a44";
        c.font = "bold 30px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("BUKU JAGA MALAM", 320, 52);
        c.textAlign = "left";
        c.font = TULIS;
        c.fillStyle = "#2b3a8a";
        c.fillText("Kmr 12 · Sari · pulang", 26, 136);
        c.fillStyle = "#a11d1d";
        c.font = "italic bold 36px 'Comic Sans MS', 'Segoe Print', cursive";
        c.fillText("Kmr 13 · DODI · masuk 14/11", 26, 194);
        c.fillText("Kmr 13 · DODI ★ · masuk 23/11", 26, 250);
        c.font = TULIS;
        c.fillStyle = "#2b3a8a";
        c.fillText("Kmr 14 · Budi · stabil", 26, 304);
        c.fillText("— paraf: L.", 380, 404);
      }),
    [],
  );
  return (
    <group position={[RSD.meja.x + 0.9, 1.21, RSD.meja.z + 0.05]} rotation={[0, 0.12, 0]}>
      <K u={[1.62, 0.06, 1.12]} p={[0, -0.02, 0]} w="#2a3f66" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <planeGeometry args={[1.56, 1.07]} />
        <meshLambertMaterial map={tex} />
      </mesh>
    </group>
  );
};

const PapanArah: React.FC<{ p: [number, number, number]; r?: number; teks: string[]; lebar?: number }> = ({ p, r = 0, teks, lebar = 2.4 }) => {
  const tex = React.useMemo(
    () =>
      teksTekstur(512, 96 * teks.length, (c) => {
        c.fillStyle = "#1d5c3a";
        c.fillRect(0, 0, 512, 96 * teks.length);
        c.fillStyle = "#ffffff";
        c.font = "bold 50px Arial, sans-serif";
        c.textAlign = "center";
        teks.forEach((t, i) => c.fillText(t, 256, 66 + i * 96));
      }),
    [teks.join("|")],
  );
  return (
    <mesh position={p} rotation={[0, r, 0]}>
      <planeGeometry args={[lebar, (lebar / 512) * 96 * teks.length]} />
      <meshBasicMaterial map={tex} color="#c9d6cf" toneMapped={false} />
    </mesh>
  );
};

const PintuKamar13: React.FC = () => {
  const stiker = React.useMemo(
    () =>
      teksTekstur(512, 200, (c) => {
        c.fillStyle = "#ffd400";
        c.fillRect(0, 0, 512, 200);
        c.fillStyle = "#111111";
        for (let x = -200; x < 512; x += 60) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x + 30, 0);
          c.lineTo(x + 30 + 40, 34);
          c.lineTo(x + 40, 34);
          c.fill();
          c.beginPath();
          c.moveTo(x, 166);
          c.lineTo(x + 30, 166);
          c.lineTo(x + 70, 200);
          c.lineTo(x + 40, 200);
          c.fill();
        }
        c.font = "bold 92px Arial Black, Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("ISOLASI", 256, 132);
      }),
    [],
  );
  const nomor = React.useMemo(
    () =>
      teksTekstur(512, 256, (c) => {
        c.fillStyle = "#24365a";
        c.fillRect(0, 0, 512, 256);
        c.fillStyle = "#ffffff";
        c.font = "bold 120px Arial Black, Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("13", 256, 120);
        c.font = "bold 62px Arial, sans-serif";
        c.fillText("13A  |  13B", 256, 220);
      }),
    [],
  );
  const z = RSD.lt2.z1;
  return (
    <group>
      {/* papan nomor & stiker ISOLASI di dinding kanan pintu, menghadap koridor */}
      <mesh position={[2.9, 3.85, z + 0.02]}>
        <planeGeometry args={[2.0, 1.0]} />
        <meshBasicMaterial map={nomor} color="#c8d2e0" toneMapped={false} />
      </mesh>
      <mesh position={[2.9, 2.6, z + 0.02]}>
        <planeGeometry args={[2.0, 0.78]} />
        <meshLambertMaterial map={stiker} />
      </mesh>
      {/* daun pintu terbuka ke dalam kamar */}
      <group position={[-1.5, 0, z]} rotation={[0, 1.25, 0]}>
        <K u={[3.0, 4.5, 0.15]} p={[1.5, 2.25, 0]} w="#8aa0b4" />
        <K u={[0.5, 0.7, 0.17]} p={[1.5, 3.4, 0]} w="#2b3547" />
      </group>
    </group>
  );
};

const PapanTulis: React.FC = () => {
  const tex = React.useMemo(
    () =>
      teksTekstur(768, 480, (c) => {
        c.fillStyle = "#f7f8f6";
        c.fillRect(0, 0, 768, 480);
        c.fillStyle = "#1c3d8f";
        c.font = "bold 44px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("KAMAR 13 — ISOLASI", 384, 64);
        c.textAlign = "left";
        c.font = "italic bold 52px 'Comic Sans MS', 'Segoe Print', cursive";
        c.fillText("13A: DODI — boleh pulang ✓", 36, 180);
        c.fillStyle = "#c21b1b";
        c.fillText("13B:", 36, 300);
        c.fillText("DODI", 176, 300);
        // nama dicoret
        c.strokeStyle = "#c21b1b";
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(166, 284);
        c.lineTo(318, 270);
        c.stroke();
        c.beginPath();
        c.moveTo(168, 266);
        c.lineTo(316, 288);
        c.stroke();
        c.font = "italic bold 58px 'Comic Sans MS', 'Segoe Print', cursive";
        c.fillText("JANGAN DIBUKA!", 70, 400);
        c.font = "italic bold 30px 'Comic Sans MS', 'Segoe Print', cursive";
        c.fillStyle = "#1c3d8f";
        c.fillText("— L.", 620, 452);
      }),
    [],
  );
  return (
    <group position={[0, RSD.papanTulis.y, RSD.papanTulis.z]}>
      <K u={[2.75, 1.85, 0.1]} p={[0, 0, -0.06]} w="#8b9099" />
      <mesh>
        <planeGeometry args={[2.6, 1.62]} />
        <meshLambertMaterial map={tex} />
      </mesh>
    </group>
  );
};

const TeksRetak: React.FC<{ k: number }> = ({ k }) => {
  const tex = React.useMemo(
    () =>
      teksTekstur(512, 512, (c) => {
        c.clearRect(0, 0, 512, 512);
        c.strokeStyle = "rgba(235,245,255,0.95)";
        c.lineWidth = 4;
        const pusat = [300, 230];
        for (let i = 0; i < 11; i++) {
          const a = (i / 11) * Math.PI * 2 + 0.3;
          let [x, y] = pusat;
          c.beginPath();
          c.moveTo(x, y);
          for (let j = 0; j < 4; j++) {
            x += Math.cos(a + ((j * 37 + i * 13) % 7) * 0.08 - 0.24) * (50 + ((i * 31 + j * 17) % 40));
            y += Math.sin(a + ((j * 23 + i * 11) % 7) * 0.08 - 0.24) * (50 + ((i * 19 + j * 29) % 40));
            c.lineTo(x, y);
          }
          c.stroke();
        }
        for (let r = 26; r < 120; r += 34) {
          c.beginPath();
          c.arc(pusat[0], pusat[1], r, 0, Math.PI * 2);
          c.stroke();
        }
      }),
    [],
  );
  return (
    <mesh position={[-3.2, 2.1, RS.fasadZ + 0.06]}>
      <planeGeometry args={[3.0, 3.0]} />
      <meshBasicMaterial map={tex} transparent opacity={k} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

const lerpWaktu = (f: number, mulai: number | undefined, lama: number, fps = 30) => {
  if (mulai === undefined) return 0;
  const t = (f - mulai * fps) / (lama * fps);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * (3 - 2 * t);
};

// Lampu neon langit-langit (panel menyala) + satu pointLight untuk tiap beberapa panel
const Neon: React.FC<{ x: number; z: number; panjangX?: boolean; mati?: boolean }> = ({ x, z, panjangX = true, mati }) => (
  <mesh position={[x, RSD.langit - 0.06, z]}>
    <boxGeometry args={panjangX ? [1.8, 0.08, 0.5] : [0.5, 0.08, 1.8]} />
    <meshBasicMaterial color={mati ? "#5d6670" : "#f2fbff"} toneMapped={false} />
  </mesh>
);

const Tangga: React.FC<{ s: 1 | -1 }> = ({ s }) => {
  const { x0, x1, y } = RSD.tangga;
  const n = 12;
  const run = (x1 - x0) / n;
  const zc = RSD.koridor.zc;
  return (
    <group>
      {Array.from({ length: n }).map((_, i) => (
        <K key={i} u={[run + 0.02, (y / n) * (i + 1), 3.4]} p={[s * (x0 + run * (i + 0.5)), ((y / n) * (i + 1)) / 2, zc]} w={i % 2 ? "#aab3bd" : "#b3bcc6"} />
      ))}
      {/* bordes */}
      <K u={[2.6, y, 5]} p={[s * (x1 + 1.3), y / 2, zc]} w="#aab3bd" />
      {/* pegangan tangga miring di sisi koridor yang terbuka */}
      {[-1.75].map((dz) => (
        <group key={dz}>
          <mesh position={[s * ((x0 + x1) / 2), y / 2 + 1.6, zc + dz]} rotation={[0, 0, s * Math.atan2(y, x1 - x0)]}>
            <boxGeometry args={[Math.hypot(x1 - x0, y) + 0.3, 0.1, 0.1]} />
            <meshLambertMaterial color="#5f6670" />
          </mesh>
          {[0, 0.5, 1].map((u) => (
            <K key={u} u={[0.08, 1.6, 0.08]} p={[s * (x0 + (x1 - x0) * u), y * u + 0.8, zc + dz]} w="#5f6670" />
          ))}
        </group>
      ))}
    </group>
  );
};

// Pintu darurat dua daun di koridor A (x = RSD.daruratX); terbuka menempel dinding, menutup sendiri saat alarm
const PintuDarurat: React.FC<{ tutup?: number }> = ({ tutup }) => {
  const f = useCurrentFrame();
  // pintu berat: mulai pelan lalu makin cepat, berhenti keras
  let u = 0;
  if (tutup !== undefined) {
    const t = (f - tutup * 30) / 21;
    u = t <= 0 ? 0 : t >= 1 ? 1 : t * t;
  }
  const { z0, z1 } = RSD.koridor;
  const lebar = (z0 - z1) / 2;
  const Daun: React.FC<{ s: 1 | -1 }> = ({ s }) => (
    // engsel di dinding (z0 untuk s=1, z1 untuk s=-1); terbuka = sejajar dinding (ke arah +x)
    <group position={[RSD.daruratX, 0, s === 1 ? z0 : z1]} rotation={[0, (s === 1 ? -1 : 1) * (Math.PI / 2) * (1 - u), 0]}>
      <group position={[0, 0, -s * lebar / 2]}>
        {/* daun berlubang jendela (y 2,7-4,2, lebar 1,2) supaya tokoh di balik pintu terlihat */}
        <K u={[0.14, 2.7, lebar]} p={[0, 1.35, 0]} w="#b2382f" />
        <K u={[0.14, 0.4, lebar]} p={[0, 4.4, 0]} w="#b2382f" />
        {[-1, 1].map((q) => (
          <K key={q} u={[0.14, 1.5, (lebar - 1.2) / 2]} p={[0, 3.45, q * (0.6 + (lebar - 1.2) / 4)]} w="#b2382f" />
        ))}
        {/* jendela kecil berkawat */}
        <mesh position={[0.08, 3.45, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.2, 1.5]} />
          <meshLambertMaterial color="#9fc8e6" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <mesh position={[-0.08, 3.45, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[1.2, 1.5]} />
          <meshLambertMaterial color="#9fc8e6" transparent opacity={0.16} depthWrite={false} />
        </mesh>
        <K u={[0.2, 0.08, lebar * 0.8]} p={[0, 2.0, 0]} w="#d9d9d9" />
      </group>
    </group>
  );
  return (
    <group>
      {/* kusen & tulisan */}
      <K u={[0.3, 0.8, z0 - z1]} p={[RSD.daruratX, 5.0, RSD.koridor.zc]} w="#8a2a24" />
      <Daun s={1} />
      <Daun s={-1} />
    </group>
  );
};

// Lampu alarm merah: berdenyut pelan (±1 kali/detik), bukan kedip cepat
const Alarm: React.FC<{ mulai?: number; p: [number, number, number] }> = ({ mulai, p }) => {
  const f = useCurrentFrame();
  const aktif = mulai !== undefined && f >= mulai * 30;
  const k = aktif ? 0.5 + 0.5 * Math.sin(((f - mulai! * 30) / 30) * Math.PI * 2 - Math.PI / 2) : 0;
  return (
    <group position={p}>
      <K u={[0.4, 0.3, 0.4]} p={[0, 0, 0]} w="#5a1a1a" nyala={aktif && k > 0.3 ? "#ff3030" : undefined} />
      {aktif && <pointLight intensity={1.3 * k} distance={9} color="#ff2a2a" />}
    </group>
  );
};

const Ranjang: React.FC<{ x: number; berantakan?: boolean }> = ({ x, berantakan }) => {
  const z = RSD.lt2.kamar.z1 + 2.3;
  return (
    <group position={[x, 0, z]}>
      <K u={[2.1, 0.9, 3.9]} p={[0, 0.75, 0]} w="#c9cfd6" />
      {[-0.95, 0.95].map((dx) =>
        [-1.8, 1.8].map((dz) => <K key={`${dx}${dz}`} u={[0.12, 0.6, 0.12]} p={[dx, 0.3, dz]} w="#7a828c" />),
      )}
      <K u={[2.2, 1.7, 0.15]} p={[0, 1.4, -1.95]} w="#7a828c" />
      <K u={[1.9, 0.3, 3.6]} p={[0, 1.33, 0.05]} w="#f3f6f9" />
      <K u={[1.3, 0.3, 0.7]} p={[0, 1.55, -1.45]} w="#ffffff" />
      {berantakan ? (
        <>
          {/* selimut tersingkap ke lantai */}
          <K u={[1.9, 0.18, 1.6]} p={[0.25, 1.52, 0.6]} w="#7fa6c9" r={[0, 0.25, 0.08]} />
          <K u={[0.15, 1.1, 1.3]} p={[1.05, 0.9, 0.8]} w="#7fa6c9" r={[0, 0.2, 0.12]} />
          {/* tali pengaman putus: ujung terjuntai di kedua sisi */}
          {[-1, 1].map((s) => (
            <group key={s}>
              <K u={[0.06, 0.75, 0.16]} p={[s * 1.08, 1.05, -0.3]} w="#8c4a22" r={[0, 0, s * 0.12]} />
              <K u={[0.06, 0.5, 0.16]} p={[s * 1.08, 1.18, 0.9]} w="#8c4a22" r={[0, 0, -s * 0.2]} />
              <K u={[0.1, 0.12, 0.2]} p={[s * 1.06, 1.42, -0.3]} w="#c0c4c8" />
            </group>
          ))}
        </>
      ) : (
        <K u={[1.92, 0.12, 2.4]} p={[0, 1.52, 0.6]} w="#7fa6c9" />
      )}
    </group>
  );
};

export const RumahSakitDalam: React.FC<{
  area: AreaRS;
  pintuKaca?: number; // detik pintu kaca lobi mulai menutup
  pel?: number; // detik gagang pel terpasang di pegangan pintu
  pelAmbil?: number; // detik gagang pel diambil dari dinding (dibawa tokoh, pegang="pel")
  retak?: number; // detik kaca lobi retak
  daruratTutup?: number; // detik pintu darurat koridor A menutup
  alarm?: number; // detik alarm berbunyi (lampu merah berdenyut)
  lampuKedip?: boolean; // satu neon koridor berkedip pelan
  darurat?: number; // detik lampu putih lantai 2 mati, hanya lampu darurat merah (redup, tetap) yang menyala
}> = ({ area, pintuKaca, pel, pelAmbil, retak, daruratTutup, alarm, lampuKedip, darurat }) => {
  const f = useCurrentFrame();
  const L = RSD.langit;
  const { x: lx, z0: lz0, z1: lz1 } = RSD.lobi;
  const { z0: kz0, z1: kz1, zc } = RSD.koridor;
  const tutupKaca = lerpWaktu(f, pintuKaca, 0.8);
  const kRetak = retak !== undefined && f >= retak * 30 ? 1 : 0;
  // kedip neon: padam sebentar tiap ±2,7 detik (bukan osilasi cepat)
  const kedipMati = lampuKedip && f % 81 > 70 && f % 81 < 76;
  const panjangKoridor = 32;
  const merah = darurat !== undefined && f >= darurat * 30;
  return (
    <group>
      {/* ===== LANTAI 1: lantai & langit-langit ===== */}
      <K u={[2 * panjangKoridor, 0.1, 9.4]} p={[0, 0, -28.3]} w={LANTAI} />
      <K u={[2 * lx, 0.1, lz0 - lz1]} p={[0, L + 0.05, (lz0 + lz1) / 2]} w="#c4ccd4" />
      <K u={[2 * lx, 0.1, lz0 - lz1]} p={[0, 0.0, (lz0 + lz1) / 2]} w={LANTAI} />
      {/* lobi: dinding depan (kiri/kanan kaca & di atas kaca), belakang, samping dengan bukaan ke koridor */}
      {[-1, 1].map((s) => (
        <group key={`ld${s}`}>
          <K u={[lx - 4.8, L, 0.3]} p={[s * (4.8 + (lx - 4.8) / 2), L / 2, lz0 - 0.15]} w={DINDING} />
          <K u={[0.3, L, kz0 - lz0 === 0 ? 0.01 : Math.abs(lz0 - kz0)]} p={[s * lx, L / 2, (lz0 + kz0) / 2]} w={DINDING} />
          <K u={[0.3, L, Math.abs(kz1 - lz1)]} p={[s * lx, L / 2, (kz1 + lz1) / 2]} w={DINDING} />
          <K u={[0.3, L - 4.6, kz0 - kz1]} p={[s * lx, 4.6 + (L - 4.6) / 2, zc]} w={DINDING} />
        </group>
      ))}
      <K u={[2 * lx, L - 4.1, 0.3]} p={[0, 4.1 + (L - 4.1) / 2, lz0 - 0.15]} w={DINDING} />
      <K u={[2 * lx, L, 0.3]} p={[0, L / 2, lz1 - 0.1]} w="#e6edf2" />
      {/* kaca samping pintu (tetap) */}
      {[-1, 1].map((s) => (
        <mesh key={`kc${s}`} position={[s * 3.2, 2.0, RS.fasadZ + 0.02]}>
          <planeGeometry args={[3.2, 4.0]} />
          <meshLambertMaterial color="#9fc8e6" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      ))}
      {/* pintu kaca geser (dua daun): terbuka = bergeser ke balik kaca samping */}
      {[-1, 1].map((s) => {
        const x = s * (0.8 + 1.6 * (1 - tutupKaca));
        return (
          <group key={`pk${s}`} position={[x, 0, RS.fasadZ - 0.12]}>
            <mesh position={[0, 2.0, 0]}>
              <planeGeometry args={[1.6, 4.0]} />
              <meshLambertMaterial color="#a9d2ee" transparent opacity={0.28} depthWrite={false} />
            </mesh>
            <K u={[1.6, 0.1, 0.08]} p={[0, 0.05, 0]} w="#5f6670" />
            <K u={[0.08, 4.0, 0.08]} p={[s * 0.78, 2.0, 0]} w="#5f6670" />
            <K u={[0.08, 4.0, 0.08]} p={[-s * 0.78, 2.0, 0]} w="#5f6670" />
            {/* pegangan */}
            <K u={[0.08, 1.0, 0.14]} p={[-s * 0.6, 2.0, -0.08]} w="#c0c4c8" />
          </group>
        );
      })}
      {/* gagang pel: bersandar di dinding, lalu dipasang melintang di pegangan pintu */}
      {pel !== undefined && f >= pel * 30 ? (
        <group position={[0, 2.0, RS.fasadZ - 0.3]}>
          <K u={[3.0, 0.1, 0.1]} p={[0, 0, 0]} w="#c78b3c" r={[0, 0, 0.05]} />
          <K u={[0.4, 0.5, 0.25]} p={[1.65, 0.05, 0]} w="#3e7fd6" />
        </group>
      ) : (
        <group position={[-5.6, 0, RS.fasadZ - 0.6]}>
          {(pelAmbil === undefined || f < pelAmbil * 30) && (
            <>
              <K u={[0.1, 3.0, 0.1]} p={[0, 1.55, 0]} w="#c78b3c" r={[0, 0, 0.12]} />
              <K u={[0.5, 0.35, 0.3]} p={[-0.15, 0.2, 0]} w="#3e7fd6" />
            </>
          )}
          <K u={[0.7, 0.6, 0.6]} p={[0.5, 0.3, 0]} w="#ffd400" />
        </group>
      )}
      {kRetak > 0 && <TeksRetak k={kRetak} />}
      {/* meja jaga + buku jaga + kursi tunggu */}
      <K u={[4.2, 1.1, 1.0]} p={[RSD.meja.x, 0.55, RSD.meja.z]} w="#8c9aab" />
      <K u={[4.4, 0.08, 1.2]} p={[RSD.meja.x, 1.12, RSD.meja.z]} w="#e9edf1" />
      <BukuJaga />
      {[3.2, 4.4, 5.6].map((x) => (
        <group key={`kt${x}`} position={[x, 0, lz0 - 1.4]}>
          <K u={[1.0, 0.15, 0.9]} p={[0, 0.9, 0]} w="#3e6f9e" />
          <K u={[1.0, 0.9, 0.15]} p={[0, 1.35, 0.4]} w="#3e6f9e" />
          <K u={[0.1, 0.9, 0.8]} p={[0, 0.45, 0]} w="#5f6670" />
        </group>
      ))}
      <PapanArah p={[lx - 0.17, 4.98, zc]} r={-Math.PI / 2} teks={["TANGGA A →"]} lebar={2.2} />
      <PapanArah p={[-lx + 0.17, 4.98, zc]} r={Math.PI / 2} teks={["← TANGGA B"]} lebar={2.2} />
      {[-6, 0, 6].map((x) =>
        [-28, -34, -39].map((z) => <Neon key={`nl${x}${z}`} x={x} z={z} />),
      )}
      {/* ===== KORIDOR A (kanan) & B (kiri) ===== */}
      {[-1, 1].map((s) => (
        <group key={`kor${s}`}>
          <K u={[panjangKoridor - lx, 9, 0.3]} p={[s * (lx + (panjangKoridor - lx) / 2), 4.5, kz0 + 0.15]} w={DINDING} />
          <K u={[panjangKoridor - lx, 9, 0.3]} p={[s * (lx + (panjangKoridor - lx) / 2), 4.5, kz1 - 0.15]} w={DINDING} />
          <K u={[0.3, 9, kz0 - kz1 + 0.6]} p={[s * panjangKoridor, 4.5, zc]} w={DINDING} />
          <K u={[RSD.tangga.x0 - lx - 1, 0.1, kz0 - kz1]} p={[s * (lx + (RSD.tangga.x0 - lx - 1) / 2), L + 0.05, zc]} w="#c4ccd4" />
          {/* garis pemandu di lantai & pintu-pintu ruang tertutup */}
          <K u={[panjangKoridor - lx, 0.02, 0.15]} p={[s * (lx + (panjangKoridor - lx) / 2), 0.11, zc + 0.9]} w="#3e8f5c" />
          {[12.8, 19.5].map((x) => (
            <group key={`pr${x}`}>
              <K u={[2.0, 4.4, 0.1]} p={[s * x, 2.2, kz1 + 0.02]} w="#9db0c2" />
              <K u={[0.5, 0.7, 0.12]} p={[s * x, 3.4, kz1 + 0.03]} w="#2b3547" />
            </group>
          ))}
          <Tangga s={s as 1 | -1} />
          {/* langit-langit ruang tangga (tinggi) + lampu dinding */}
          <K u={[panjangKoridor - RSD.tangga.x0 + 1, 0.2, kz0 - kz1 + 0.6]} p={[s * (RSD.tangga.x0 - 1 + (panjangKoridor - RSD.tangga.x0 + 1) / 2), 9, zc]} w="#a9b2bc" />
          <K u={[1.6, 0.4, 0.12]} p={[s * 26.5, 6.6, kz0 - 0.02]} w="#ffffff" nyala="#eef8ff" />
          <Neon x={s * 12.8} z={zc} mati={s === 1 && kedipMati} />
          <Neon x={s * 18.5} z={zc} />
        </group>
      ))}
      <PapanArah p={[-16.6, 5.0, kz1 + 0.04]} teks={["← TANGGA B", "LT.2 ISOLASI ↑"]} lebar={2.4} />
      <PapanArah p={[16.6, 5.0, kz1 + 0.04]} teks={["TANGGA A →"]} lebar={2.2} />
      <PintuDarurat tutup={daruratTutup} />
      <Alarm mulai={alarm} p={[RSD.daruratX - 0.6, L - 0.3, kz1 + 0.35]} />
      {/* ===== LANTAI 2 ===== */}
      <Lantai2 mati={merah} />
      {/* lampu darurat kamar 13 (kotak merah di atas pintu, sisi dalam) */}
      <K u={[0.6, 0.25, 0.2]} p={[0, 4.75, RSD.lt2.z1 - 0.45]} w="#5a1a1a" nyala={merah ? "#ff3a2a" : undefined} />
      {/* ===== Lampu per area ===== */}
      {area === "lobi" && (
        <>
          <pointLight position={[0, 6.0, -28]} intensity={2.4} distance={15} color="#e6f6ff" />
          <pointLight position={[-4, 6.0, -36]} intensity={2.2} distance={15} color="#e6f6ff" />
          <pointLight position={[6, 6.0, -36]} intensity={1.6} distance={13} color="#e6f6ff" />
        </>
      )}
      {(area === "A" || area === "B") && (
        <>
          <pointLight position={[(area === "A" ? 1 : -1) * 12.8, 6.2, zc]} intensity={kedipMati ? 0.3 : 2.2} distance={11} color="#e6f6ff" />
          <pointLight position={[(area === "A" ? 1 : -1) * 18.5, 6.2, zc]} intensity={2.0} distance={11} color="#e6f6ff" />
          <pointLight position={[(area === "A" ? 1 : -1) * 25.0, 7.6, zc]} intensity={14} distance={16} color="#dfeaff" />
          <pointLight position={[(area === "A" ? 1 : -1) * 30.5, 7.6, zc]} intensity={12} distance={14} color="#dfeaff" />
          <pointLight position={[0, 6.0, -30]} intensity={1.6} distance={14} color="#e6f6ff" />
        </>
      )}
      {area === "lt2" && merah && (
        <>
          <pointLight position={[0, 4.4, -104.2]} intensity={2.6} distance={13} color="#ff3a28" />
          <pointLight position={[0, 4.6, -100.5]} intensity={0.8} distance={9} color="#ff3a28" />
        </>
      )}
      {area === "lt2" && !merah && (
        <>
          <pointLight position={[-11, 6.2, -100.5]} intensity={1.8} distance={11} color="#e6fff0" />
          <pointLight position={[11, 6.2, -100.5]} intensity={1.8} distance={11} color="#e6fff0" />
          <pointLight position={[0, 6.2, -100.5]} intensity={1.4} distance={9} color="#e6fff0" />
          <pointLight position={[0, 6.3, -107.5]} intensity={2.4} distance={11} color="#f0f7ff" />
        </>
      )}
    </group>
  );
};

const Lantai2: React.FC<{ mati?: boolean }> = ({ mati }) => {
  const L = RSD.langit;
  const { z0, z1, x } = RSD.lt2;
  const zc = (z0 + z1) / 2;
  const km = RSD.lt2.kamar;
  return (
    <group>
      <K u={[2 * x, 0.1, z0 - km.z1 + 1]} p={[0, 0, (z0 + km.z1) / 2]} w="#b8c4bf" />
      <K u={[2 * x, 0.1, z0 - z1]} p={[0, L + 0.05, zc]} w="#c4ccd4" />
      {/* dinding koridor: utara (dengan bukaan pintu 13), selatan, ujung (bukaan ke tangga) */}
      <K u={[2 * x, L, 0.3]} p={[0, L / 2, z0 + 0.15]} w={DINDING_LT2} />
      {[-1, 1].map((s) => (
        <group key={`w${s}`}>
          <K u={[x - 1.5, L, 0.3]} p={[s * (1.5 + (x - 1.5) / 2), L / 2, z1 - 0.15]} w={DINDING_LT2} />
          {/* ujung koridor: bukaan pintu tangga z -99..-102 */}
          <K u={[0.3, L, 0.8]} p={[s * x, L / 2, z0 - 0.4]} w={DINDING_LT2} />
          <K u={[0.3, L, 0.8]} p={[s * x, L / 2, z1 + 0.4]} w={DINDING_LT2} />
          <K u={[0.3, L - 4.6, z0 - z1]} p={[s * x, 4.6 + (L - 4.6) / 2, zc]} w={DINDING_LT2} />
          <K u={[3, 9, z0 - z1 + 1]} p={[s * (x + 1.6), 4.5, zc]} w="#2a313c" />
          <PapanArah p={[s * (x - 0.17), 4.95, zc]} r={-s * Math.PI / 2} teks={[s > 0 ? "TANGGA A" : "TANGGA B"]} lebar={1.8} />
          {/* pintu kamar 12 / 14 tertutup */}
          <K u={[2.6, 4.4, 0.12]} p={[s * 8, 2.2, z1 + 0.02]} w="#9db0c2" />
          <K u={[0.5, 0.7, 0.14]} p={[s * 8, 3.4, z1 + 0.04]} w="#2b3547" />
          <PapanArah p={[s * 8, 4.85, z1 + 0.06]} teks={[s > 0 ? "14" : "12"]} lebar={0.8} />
        </group>
      ))}
      {[-11, 0, 11].map((nx) => (
        <Neon key={nx} x={nx} z={zc} mati={mati} />
      ))}
      <K u={[2 * x, L - 4.6, 0.3]} p={[0, 4.6 + (L - 4.6) / 2, z1 - 0.15]} w={DINDING_LT2} />
      <PintuKamar13 />
      {/* kamar 13 */}
      {[-1, 1].map((s) => (
        <K key={`kw${s}`} u={[0.3, L, z1 - km.z1]} p={[s * km.x, L / 2, (z1 + km.z1) / 2]} w="#dfe6ea" />
      ))}
      <K u={[2 * km.x, L, 0.3]} p={[0, L / 2, km.z1 - 0.15]} w="#e7ecef" />
      <K u={[2 * km.x, 0.1, z1 - km.z1]} p={[0, L + 0.05, (z1 + km.z1) / 2]} w="#c4ccd4" />
      <Neon x={0} z={-107.5} mati={mati} />
      <Ranjang x={-3.3} />
      <Ranjang x={3.3} berantakan />
      <PapanTulis />
      {/* tirai pemisah (terbuka, menumpuk di dinding belakang) & jendela gelap di dinding kanan */}
      <K u={[0.5, 3.6, 0.6]} p={[-km.x + 0.5, 3.2, km.z1 + 0.5]} w="#9ec7c0" />
      <mesh position={[km.x - 0.17, 3.0, -106.5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 1.8]} />
        <meshBasicMaterial color="#141c36" />
      </mesh>
      <K u={[0.1, 2.0, 0.1]} p={[km.x - 0.2, 3.0, -106.5]} w="#8b9099" />
      {/* label ranjang */}
      <PapanArah p={[-3.3, 2.5, km.z1 + 0.25]} teks={["13A"]} lebar={0.9} />
      <PapanArah p={[3.3, 2.5, km.z1 + 0.25]} teks={["13B"]} lebar={0.9} />
    </group>
  );
};
