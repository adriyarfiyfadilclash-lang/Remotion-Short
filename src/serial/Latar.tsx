// Set 3D blok untuk serial: kamar, jalan kota, toko gelap. Semua dibuat dari kotak sederhana.
import React from "react";
import { useCurrentFrame } from "remotion";
import { CanvasTexture } from "three";

export type Waktu = "pagi" | "mendung" | "malam";

export const SUASANA_WAKTU: Record<Waktu, { langit: string; kabut: string; ambient: number; matahari: number; warnaMatahari: string }> = {
  pagi: { langit: "#9fd6ff", kabut: "#cfe9ff", ambient: 0.75, matahari: 1.6, warnaMatahari: "#fff2d6" },
  mendung: { langit: "#9aa7ad", kabut: "#a9b4b8", ambient: 0.6, matahari: 1.0, warnaMatahari: "#e6eef0" },
  malam: { langit: "#121a33", kabut: "#141c36", ambient: 0.32, matahari: 0.45, warnaMatahari: "#9db4ff" },
};

export const K: React.FC<{ u: [number, number, number]; p: [number, number, number]; w: string; r?: [number, number, number]; nyala?: string }> = ({
  u,
  p,
  w,
  r = [0, 0, 0],
  nyala,
}) => (
  <mesh position={p} rotation={r}>
    <boxGeometry args={u} />
    {nyala ? <meshBasicMaterial color={nyala} /> : <meshLambertMaterial color={w} />}
  </mesh>
);

const Lantai: React.FC<{ w: string; u?: number }> = ({ w, u = 200 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]}>
    <planeGeometry args={[u, u]} />
    <meshLambertMaterial color={w} />
  </mesh>
);

// ---------- Kamar Raka ----------
export const Kamar: React.FC = () => (
  <group>
    <Lantai w="#b9875a" u={30} />
    {/* Papan lantai */}
    {Array.from({ length: 8 }).map((_, i) => (
      <K key={i} u={[30, 0.01, 0.05]} p={[0, 0.01, -4 + i * 1.6]} w="#9c6f47" />
    ))}
    <K u={[30, 12, 0.3]} p={[0, 6, -4.2]} w="#bfe0d0" />
    <K u={[0.3, 12, 30]} p={[-7, 6, 0]} w="#a9d1c0" />
    {/* Jendela */}
    <K u={[3.4, 2.6, 0.1]} p={[2.6, 4.4, -4.0]} w="#ffffff" />
    <K u={[3.0, 2.2, 0.12]} p={[2.6, 4.4, -3.98]} w="#ffffff" nyala="#ffe9b0" />
    <K u={[0.12, 2.2, 0.16]} p={[2.6, 4.4, -3.95]} w="#ffffff" />
    {/* Poster */}
    <K u={[1.4, 1.9, 0.08]} p={[-3.4, 4.6, -4.0]} w="#ff5d8f" />
    <K u={[0.9, 0.9, 0.1]} p={[-3.4, 4.8, -3.98]} w="#ffd23f" />
    {/* Kasur */}
    <K u={[3.2, 0.7, 5]} p={[-4.2, 0.35, -1.2]} w="#6b4a2b" />
    <K u={[3.0, 0.4, 4.8]} p={[-4.2, 0.9, -1.2]} w="#ffffff" />
    <K u={[3.02, 0.45, 3.2]} p={[-4.2, 1.0, -0.4]} w="#3d7bff" />
    <K u={[1.6, 0.4, 0.9]} p={[-4.2, 1.25, -3.0]} w="#f5f5f5" />
    <K u={[3.2, 2.2, 0.3]} p={[-4.2, 1.1, -3.8]} w="#6b4a2b" />
    {/* Meja & lampu */}
    <K u={[2.2, 0.2, 1.2]} p={[4.6, 1.8, -3.2]} w="#8a5a33" />
    <K u={[0.2, 1.8, 0.2]} p={[3.7, 0.9, -3.6]} w="#8a5a33" />
    <K u={[0.2, 1.8, 0.2]} p={[5.5, 0.9, -3.6]} w="#8a5a33" />
    <K u={[0.15, 0.9, 0.15]} p={[5.1, 2.35, -3.4]} w="#333333" />
    <K u={[0.6, 0.4, 0.6]} p={[5.1, 2.9, -3.4]} w="#ffd23f" nyala="#ffe27a" />
    {/* Karpet */}
    <K u={[4, 0.03, 3]} p={[0.8, 0.02, 0.6]} w="#ff9f45" />
  </group>
);

// ---------- Jalan kota ----------
const WARNA_RUMAH = ["#f28b82", "#fbbc04", "#a7d08c", "#8ab4f8", "#d7aefb", "#fdcfe8", "#e6c9a8", "#9fe0d4"];
const WARNA_RUMAH_MALAM = ["#f28b82", "#fbbc04", "#8ab4f8", "#d7aefb", "#fdcfe8", "#e6c9a8", "#c9b8a8"];
const WARNA_ATAP = ["#8c2f39", "#3b5b92", "#4f6d3a", "#6b3e75", "#7a4b2a"];

const Rumah: React.FC<{ x: number; z: number; i: number; malam: boolean; maks?: number }> = ({ x, z, i, malam, maks = 99 }) => {
  const tinggi = Math.min(maks, 4 + (i % 3) * 1.6);
  // Malam: hindari dinding hijau (dengan dua jendela menyala terlihat seperti wajah zombie raksasa)
  const PALET = malam ? WARNA_RUMAH_MALAM : WARNA_RUMAH;
  const dinding = PALET[i % PALET.length];
  const atap = WARNA_ATAP[i % WARNA_ATAP.length];
  const arah = x > 0 ? -1 : 1; // muka rumah menghadap jalan
  // Jendela kecil 2 baris x 4 kolom, menyala acak (tidak simetris) supaya tidak membentuk "mata"
  const jendela: React.ReactNode[] = [];
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      const nyala = malam && (i * 7 + r * 3 + c * 5) % 5 === 0;
      jendela.push(
        <K key={`${r}${c}`} u={[0.1, 0.7, 0.6]} p={[2.52 * arah, tinggi - 1.2 - r * 1.3, -2.1 + c * 1.4]} w={malam ? "#2b3550" : "#bde3ff"} nyala={nyala ? "#e8c46a" : undefined} />,
      );
    }
  }
  return (
    <group position={[x, 0, z]}>
      <K u={[5, tinggi, 6]} p={[0, tinggi / 2, 0]} w={dinding} />
      <K u={[5.6, 0.8, 6.6]} p={[0, tinggi + 0.4, 0]} w={atap} />
      <K u={[4.2, 0.8, 5.6]} p={[0, tinggi + 1.2, 0]} w={atap} />
      <K u={[0.1, 2.2, 1.2]} p={[2.52 * arah, 1.1, 0.7]} w="#5b3a22" />
      {tinggi > 3 && jendela}
    </group>
  );
};

const Pohon: React.FC<{ x: number; z: number }> = ({ x, z }) => (
  <group position={[x, 0, z]}>
    <K u={[0.5, 2.2, 0.5]} p={[0, 1.1, 0]} w="#7a4f2a" />
    <K u={[2, 1.6, 2]} p={[0, 2.9, 0]} w="#4caf50" />
    <K u={[1.3, 1, 1.3]} p={[0, 4.0, 0]} w="#5cc461" />
  </group>
);

const Tiang: React.FC<{ x: number; z: number; malam: boolean }> = ({ x, z, malam }) => (
  <group position={[x, 0, z]}>
    <K u={[0.2, 5, 0.2]} p={[0, 2.5, 0]} w="#3a3a3a" />
    <K u={[1.2, 0.15, 0.2]} p={[x > 0 ? -0.5 : 0.5, 5, 0]} w="#3a3a3a" />
    <K u={[0.5, 0.25, 0.4]} p={[x > 0 ? -1 : 1, 4.85, 0]} w="#fff3b0" nyala={malam ? "#fff3b0" : "#dddddd"} />
  </group>
);

export const Jalan: React.FC<{ waktu: Waktu; maksRumah?: number }> = ({ waktu, maksRumah }) => {
  const malam = waktu === "malam";
  const zs = Array.from({ length: 14 }).map((_, i) => 14 - i * 8);
  return (
    <group>
      <Lantai w={malam ? "#2d4a2f" : "#6cbf5b"} />
      <K u={[7, 0.04, 200]} p={[0, 0.02, 0]} w="#4a4d55" />
      {zs.map((z) => (
        <K key={`m${z}`} u={[0.25, 0.05, 2.4]} p={[0, 0.05, z]} w="#f2f2f2" />
      ))}
      <K u={[2.4, 0.25, 200]} p={[-4.7, 0.12, 0]} w="#b8b2a7" />
      <K u={[2.4, 0.25, 200]} p={[4.7, 0.12, 0]} w="#b8b2a7" />
      {zs.map((z, i) => (
        <React.Fragment key={z}>
          <Rumah x={-10} z={z} i={i} malam={malam} maks={maksRumah} />
          <Rumah x={10} z={z - 4} i={i + 3} malam={malam} maks={maksRumah} />
          {i % 2 === 0 ? <Pohon x={-6.3} z={z - 4} /> : <Tiang x={-6} z={z - 4} malam={malam} />}
          {i % 2 === 1 ? <Pohon x={6.3} z={z} /> : <Tiang x={6} z={z} malam={malam} />}
        </React.Fragment>
      ))}
      {/* Mobil ditinggal di tengah jalan */}
      <group position={[1.8, 0, -18]} rotation={[0, 0.5, 0]}>
        <K u={[2, 1, 4]} p={[0, 0.8, 0]} w="#e53935" />
        <K u={[1.8, 0.8, 2]} p={[0, 1.7, -0.2]} w="#bde3ff" />
        <K u={[2.1, 0.5, 0.5]} p={[0, 0.35, 1.2]} w="#222" />
        <K u={[2.1, 0.5, 0.5]} p={[0, 0.35, -1.2]} w="#222" />
      </group>
    </group>
  );
};

// ---------- Toko gelap tempat sembunyi ----------
export const Toko: React.FC<{ gelap?: boolean }> = ({ gelap = false }) => {
  const f = useCurrentFrame();
  // Lampu berkedip sesekali, atau mati total saat "gelap"
  const kedip = gelap ? 0 : f % 47 < 3 || f % 113 < 2 ? 0.15 : 1;
  return (
    <group>
      <Lantai w="#3a3f4a" u={30} />
      <K u={[30, 10, 0.3]} p={[0, 5, -6]} w="#4b5262" />
      <K u={[0.3, 10, 30]} p={[-6.5, 5, 0]} w="#424858" />
      <K u={[0.3, 10, 30]} p={[6.5, 5, 0]} w="#424858" />
      {[-4, 4].map((x) =>
        [0, 1, 2].map((t) => (
          <React.Fragment key={`${x}${t}`}>
            <K u={[1.6, 0.15, 7]} p={[x, 0.8 + t * 1.3, -1]} w="#8a8f99" />
            {Array.from({ length: 6 }).map((_, n) => (
              <K
                key={n}
                u={[0.6, 0.7, 0.8]}
                p={[x, 1.25 + t * 1.3, -4 + n * 1.15]}
                w={["#ff6b6b", "#ffd93d", "#6bcB77", "#4d96ff", "#c77dff", "#ff9f45"][(n + t) % 6]}
              />
            ))}
          </React.Fragment>
        )),
      )}
      {/* Pintu kaca yang terang dari luar */}
      <K u={[3, 4.5, 0.1]} p={[0, 2.25, -5.8]} w="#c9e6ff" nyala="#a9c8e8" />
      <K u={[2, 0.2, 0.6]} p={[0, 7, -1]} w="#ffffff" nyala={kedip > 0.5 ? "#fff6d0" : "#555555"} />
      <pointLight position={[0, 6.5, -1]} intensity={30 * kedip} distance={16} color="#fff2c4" />
    </group>
  );
};

// ---------- Atap rumah (malam) di atas jalan kota ----------
// Pagar pendek tepi atap; `celah` = lubang di tengah untuk jalan ke papan
const Pagar: React.FC<{ z: number; celah?: boolean }> = ({ z, celah }) =>
  celah ? (
    <>
      <K u={[2.4, 0.6, 0.3]} p={[-2, 8.3, z]} w="#8a8c95" />
      <K u={[2.4, 0.6, 0.3]} p={[2, 8.3, z]} w="#8a8c95" />
    </>
  ) : (
    <K u={[6.4, 0.6, 0.3]} p={[0, 8.3, z]} w="#8a8c95" />
  );

const Platform: React.FC<{ x: number; z: number; celahDepan?: boolean; celahBelakang?: boolean }> = ({
  x,
  z,
  celahDepan,
  celahBelakang,
}) => (
  <group position={[x, 0, z]}>
    <K u={[6.4, 0.5, 7.4]} p={[0, 7.75, 0]} w="#6d6f78" />
    <Pagar z={3.55} celah={celahDepan} />
    <Pagar z={-3.55} celah={celahBelakang} />
    <K u={[0.3, 0.6, 7.4]} p={[x > 0 ? -3.05 : 3.05, 8.3, 0]} w="#8a8c95" />
    <K u={[1.2, 1.2, 1.2]} p={[x > 0 ? 1.8 : -1.8, 8.6, -2.2]} w="#b0b3bb" />
    <K u={[0.15, 1.6, 0.15]} p={[x > 0 ? 2.2 : -2.2, 8.8, 2.4]} w="#444" />
  </group>
);

// Tandon air di atap (tempat Dodi bersembunyi)
const Tandon: React.FC<{ x: number; z: number; buka?: boolean | number; goyang?: number[] }> = ({ x, z, buka = false, goyang = [] }) => {
  const f = useCurrentFrame();
  // Goyang: tiap gedoran dari dalam (detik di `goyang`) membuat tandon terguncang lalu mereda
  let rz = 0;
  let rx = 0;
  let tutupY = 0;
  for (const h of goyang) {
    const t = f - h * 30;
    if (t < 0 || t > 30) continue;
    const k = Math.exp(-t / 6);
    rz += Math.sin(t * 1.9) * 0.06 * k;
    rx += Math.cos(t * 1.5) * 0.035 * k;
    tutupY += 0.16 * k * Math.abs(Math.sin(t * 0.9 + 0.6));
  }
  // Tutup terbuka: langsung (true) atau perlahan mulai detik `buka` (bergeser sedikit, berhenti, lalu terangkat)
  const pb = buka === true ? 1 : typeof buka === "number" ? Math.min(1, Math.max(0, (f - buka * 30) / 50)) : 0;
  const pe = pb < 0.35 ? (pb / 0.35) * 0.15 : pb < 0.55 ? 0.15 : 0.15 + ((pb - 0.55) / 0.45) * 0.85;
  return (
    <group position={[x, 8, z]}>
      {[-0.7, 0.7].map((dx) =>
        [-0.7, 0.7].map((dz) => <K key={`${dx}${dz}`} u={[0.2, 1.4, 0.2]} p={[dx, 0.7, dz]} w="#555a63" />),
      )}
      <group position={[0, 1.4, 0]} rotation={[rx, 0, rz]}>
        <K u={[2, 1.9, 2]} p={[0, 0.95, 0]} w="#2f6fb3" />
        <K u={[2.1, 0.15, 2.1]} p={[0, 0.05, 0]} w="#24578d" />
        <K
          u={[0.9, 0.12, 0.9]}
          p={[0.5 * pe, 1.96 + tutupY + 0.09 * pe, -0.3 * pe]}
          r={[0, 0, rz * 2 - 0.6 * pe]}
          w="#24578d"
        />
      </group>
    </group>
  );
};

// Rumah sakit kota di kejauhan (tujuan Part 2 & 3)
const RumahSakit: React.FC = () => (
  <group position={[-6, 0, -62]}>
    <K u={[22, 18, 8]} p={[0, 9, 0]} w="#dfe6ee" />
    <K u={[8, 8, 8]} p={[0, 22, 0]} w="#cfd8e2" />
    {[0, 1, 2, 3].map((b) =>
      [-8, -4, 0, 4, 8].map((k) => <K key={`${b}${k}`} u={[1.8, 1.6, 0.1]} p={[k, 3 + b * 3.6, 4.05]} w="#3b4a66" nyala={(b + k) % 3 === 0 ? "#ffe9a8" : undefined} />),
    )}
    <K u={[1.4, 4.2, 0.2]} p={[0, 22, 4.1]} w="#e53935" nyala="#ff4d4d" />
    <K u={[4.2, 1.4, 0.2]} p={[0, 22, 4.1]} w="#e53935" nyala="#ff4d4d" />
  </group>
);

// Papan kayu sempit: selalu sedikit bergoyang (roll di sumbu panjangnya), lebih kuat setiap ada hentakan
const PapanGoyang: React.FC<{ goyang?: number[] }> = ({ goyang = [] }) => {
  const f = useCurrentFrame();
  let rz = Math.sin(f * 0.09) * 0.012 + Math.sin(f * 0.23 + 1) * 0.006;
  let dy = 0;
  for (const h of goyang) {
    const t = f - h * 30;
    if (t < 0 || t > 45) continue;
    const k = Math.exp(-t / 10);
    rz += Math.sin(t * 0.8) * 0.05 * k;
    dy -= Math.abs(Math.sin(t * 0.8)) * 0.05 * k;
  }
  return (
    <group position={[10, 8.06 + dy, -9.1]} rotation={[0, 0, rz]}>
      <K u={[0.9, 0.12, 6.8]} p={[0, 0, 0]} w="#9b6a3c" />
      <K u={[0.92, 0.02, 0.1]} p={[0, 0.07, -2.2]} w="#6e4726" />
      <K u={[0.92, 0.02, 0.1]} p={[0, 0.07, 1.6]} w="#6e4726" />
    </group>
  );
};

// ---------- Gedung di bawah atap ketiga + tangga besi + gang belakang (Part 4) ----------
// Jendela kecil berderet, menyala acak (tidak berpasangan) supaya dinding tidak terlihat seperti wajah
const DindingJendela: React.FC<{ x: number; z0: number; z1: number; y1: number; arahX: number; benih: number }> = ({ x, z0, z1, y1, arahX, benih }) => {
  const isi: React.ReactNode[] = [];
  let k = 0;
  for (let y = 1.6; y < y1 - 0.8; y += 1.7) {
    for (let z = z0 + 0.8; z < z1 - 0.5; z += 1.3) {
      k++;
      const nyala = (k * 7 + benih * 3) % 11 === 0;
      isi.push(<K key={`${y}${z}`} u={[0.08, 0.6, 0.45]} p={[x + arahX * 0.05, y, z]} w="#1d2436" nyala={nyala ? "#d9b45f" : undefined} />);
    }
  }
  return <>{isi}</>;
};

export const TANGGA = { x: 13.25, z: -15.0 }; // tangga besi di dinding timur gedung atap ketiga

export const Gang: React.FC = () => {
  // Gang (x 13,2 .. 17,6) membentang ke selatan: sisi barat = tembok belakang rumah-rumah di tepi jalan besar,
  // sisi timur = deretan gedung tinggi
  const timur = [
    { z0: -9, z1: -17, h: 8.8, w: "#575c6b" },
    { z0: -17, z1: -24, h: 7.4, w: "#615a5f" },
    { z0: -24, z1: -33, h: 9.4, w: "#4c535e" },
    { z0: -33, z1: -46, h: 7.8, w: "#5a5f57" },
  ];
  return (
    <group>
      {/* Gedung di bawah atap ketiga (atap = Platform x10 z-16) */}
      <K u={[6.4, 7.5, 7.4]} p={[10, 3.75, -16]} w="#55525e" />
      <DindingJendela x={13.2} z0={-19.7} z1={-12.3} y1={7.5} arahX={1} benih={2} />
      {/* Tangga besi: dua rel + anak tangga + pegangan melengkung di atas */}
      {[-0.6, 0.6].map((dz) => (
        <K key={dz} u={[0.09, 9.2, 0.09]} p={[TANGGA.x + 0.28, 4.6, TANGGA.z + dz]} w="#6f747c" />
      ))}
      {Array.from({ length: 17 }).map((_, i) => (
        <K key={i} u={[0.07, 0.07, 1.2]} p={[TANGGA.x + 0.28, 0.4 + i * 0.47, TANGGA.z]} w="#6f747c" />
      ))}
      {[-0.6, 0.6].map((dz) => (
        <K key={`p${dz}`} u={[0.5, 0.09, 0.09]} p={[TANGGA.x + 0.05, 9.2, TANGGA.z + dz]} w="#6f747c" />
      ))}
      {/* Lantai gang (beton) */}
      <K u={[4.4, 0.06, 40]} p={[15.4, 0.03, -27]} w="#3a3d44" />
      {/* Tembok bata belakang rumah (sisi barat gang) */}
      <K u={[0.35, 2.4, 27]} p={[13.05, 1.2, -33.2]} w="#6b5348" />
      <K u={[0.35, 2.4, 3.2]} p={[13.05, 1.2, -10.7]} w="#6b5348" />
      {timur.map((g, i) => (
        <group key={`t${i}`}>
          <K u={[6, g.h, g.z0 - g.z1]} p={[20.6, g.h / 2, (g.z0 + g.z1) / 2]} w={g.w} />
          <DindingJendela x={17.6} z0={g.z1} z1={g.z0} y1={g.h} arahX={-1} benih={i + 9} />
        </group>
      ))}
      {/* Barang di gang: tong sampah, tumpukan kardus (kedalaman latar depan) */}
      <K u={[0.9, 1.2, 0.9]} p={[16.9, 0.6, -19.5]} w="#2f5d50" />
      <K u={[1.1, 0.8, 1.0]} p={[13.9, 0.4, -22.5]} w="#8a6a45" />
      <K u={[0.8, 0.6, 0.8]} p={[14.0, 1.1, -22.4]} w="#9b7a52" />
      <K u={[0.9, 1.2, 0.9]} p={[16.9, 0.6, -29]} w="#3b4f6b" />
      {/* Lampu dinding redup di atas kaki tangga */}
      <K u={[0.3, 0.25, 0.3]} p={[TANGGA.x + 0.15, 5.4, TANGGA.z + 1.6]} w="#fff1c4" nyala="#ffe7a8" />
      <pointLight position={[TANGGA.x + 0.9, 5.1, TANGGA.z + 1.6]} intensity={2.2} distance={9} color="#ffd998" />
      {/* Lampu dinding redup di sepanjang gang (sisi timur), supaya lantai & jalur gang terbaca */}
      {[-24, -34].map((z) => (
        <group key={`l${z}`}>
          <K u={[0.3, 0.25, 0.3]} p={[17.45, 4.6, z]} w="#fff1c4" nyala="#ffe7a8" />
          <pointLight position={[16.8, 4.3, z]} intensity={2.4} distance={10} color="#ffd998" />
        </group>
      ))}
    </group>
  );
};

export const Atap: React.FC<{ tandon?: boolean; tandonBuka?: boolean | number; tandonGoyang?: number[]; papan?: boolean; papanGoyang?: number[]; mataMerah?: [number, number, number] }> = ({
  tandon = false,
  tandonBuka = false,
  tandonGoyang,
  papan = false,
  papanGoyang,
  mataMerah,
}) => (
  <group>
    <Jalan waktu="malam" maksRumah={5.4} />
    <Platform x={-10} z={2} />
    <Platform x={10} z={-2} celahBelakang={papan} />
    <RumahSakit />
    {tandon && <Tandon x={8.2} z={-4.4} buka={tandonBuka} goyang={tandonGoyang} />}
    {papan && (
      <>
        {/* Atap ketiga di belakang atap Nara, disambung papan kayu sempit */}
        <Platform x={10} z={-16} celahDepan />
        <PapanGoyang goyang={papanGoyang} />
      </>
    )}
    {mataMerah && (
      <group position={mataMerah}>
        <K u={[0.28, 0.14, 0.05]} p={[-0.3, 0, 0]} w="#ff1a1a" nyala="#ff1a1a" />
        <K u={[0.28, 0.14, 0.05]} p={[0.3, 0, 0]} w="#ff1a1a" nyala="#ff1a1a" />
        <pointLight intensity={8} distance={6} color="#ff2a2a" />
      </group>
    )}
    {/* Bulan */}
    <mesh position={[18, 30, -70]}>
      <boxGeometry args={[6, 6, 1]} />
      <meshBasicMaterial color="#fff6d8" />
    </mesh>
  </group>
);

// ---------- Mulut gang: mobil boks terbengkalai + jalan melintang tempat gerombolan lewat (Part 4) ----------
// Jendela berderet pada dinding yang menghadap sumbu z (arahZ = +1 menghadap utara / -1 selatan), menyala acak
const DindingJendelaZ: React.FC<{ z: number; x0: number; x1: number; y1: number; arahZ: number; benih: number }> = ({ z, x0, x1, y1, arahZ, benih }) => {
  const isi: React.ReactNode[] = [];
  let k = 0;
  for (let y = 1.6; y < y1 - 0.8; y += 1.7) {
    for (let x = x0 + 0.8; x < x1 - 0.5; x += 1.3) {
      k++;
      const nyala = (k * 7 + benih * 3) % 11 === 0;
      isi.push(<K key={`${y}${x}`} u={[0.45, 0.6, 0.08]} p={[x, y, z + arahZ * 0.05]} w="#1d2436" nyala={nyala ? "#d9b45f" : undefined} />);
    }
  }
  return <>{isi}</>;
};

export const MOBIL = { x: 14.95, z: -45.6, panjang: 3.4, lebar: 2.0, tinggi: 3.4 }; // mobil boks melintang di mulut gang

export const MulutGang: React.FC = () => {
  const m = MOBIL;
  const selatan = [
    { x0: 12, x1: 22, h: 8.6, w: "#4f5560" },
    { x0: 22, x1: 31, h: 10.2, w: "#5b5458" },
    { x0: 31, x1: 44, h: 7.6, w: "#4a5652" },
  ];
  return (
    <group>
      {/* Jalan melintang (barat-timur) di ujung selatan gang */}
      <K u={[40, 0.05, 7.6]} p={[31, 0.025, -51]} w="#3d4048" />
      <K u={[40, 0.2, 1.2]} p={[31, 0.1, -47.0]} w="#8f8a80" />
      <K u={[40, 0.2, 1.2]} p={[31, 0.1, -55.0]} w="#8f8a80" />
      {[16, 22, 28, 34, 40].map((x) => (
        <K key={`g${x}`} u={[2.2, 0.06, 0.22]} p={[x, 0.05, -51]} w="#d8d4c8" />
      ))}
      {/* Gedung di seberang jalan (sisi selatan) dan di sisi utara sebelah timur gedung gang */}
      {selatan.map((g, i) => (
        <group key={`s${i}`}>
          <K u={[g.x1 - g.x0, g.h, 8]} p={[(g.x0 + g.x1) / 2, g.h / 2, -59.6]} w={g.w} />
          <DindingJendelaZ z={-55.6} x0={g.x0} x1={g.x1} y1={g.h} arahZ={1} benih={i + 4} />
        </group>
      ))}
      <K u={[20, 8.2, 8]} p={[33.6, 4.1, -42.3]} w="#565a66" />
      <DindingJendelaZ z={-46.3} x0={23.6} x1={43.6} y1={8.2} arahZ={-1} benih={13} />
      {/* Lampu jalan di seberang, cahaya kuning redup di atas jalan */}
      {[15.8, 30].map((x) => (
        <group key={`lj${x}`}>
          <K u={[0.18, 5.6, 0.18]} p={[x, 2.8, -55.2]} w="#4a4d55" />
          <K u={[0.5, 0.2, 1.2]} p={[x, 5.6, -54.7]} w="#fff1c4" nyala="#ffe2a0" />
          <pointLight position={[x, 5.2, -53.6]} intensity={3.2} distance={13} color="#ffd998" />
        </group>
      ))}
      {/* Mobil boks terbengkalai: kusam, ban kempis, kaca gelap; kolong ±0,45 unit (kaki zombie terlihat dari baliknya) */}
      <group position={[m.x, 0, m.z]}>
        <K u={[m.panjang, m.tinggi - 0.5, m.lebar]} p={[0, 0.5 + (m.tinggi - 0.5) / 2, 0]} w="#5d6b78" />
        <K u={[m.panjang + 0.02, 0.12, m.lebar + 0.02]} p={[0, 1.5, 0]} w="#4a5560" />
        <K u={[0.06, 0.9, 1.5]} p={[m.panjang / 2 + 0.01, 2.6, 0]} w="#1c2430" />
        <K u={[m.panjang - 0.3, 0.06, m.lebar - 0.3]} p={[0, m.tinggi + 0.02, 0]} w="#6b7885" />
        {[-1, 1].map((sx) =>
          [-1, 1].map((sz) => <K key={`${sx}${sz}`} u={[0.7, 0.42, 0.3]} p={[sx * (m.panjang / 2 - 0.6), 0.21, sz * (m.lebar / 2 - 0.1)]} w="#1d1d1f" />),
        )}
        <K u={[0.08, 0.3, 0.5]} p={[m.panjang / 2 + 0.03, 1.0, 0.6]} w="#c9b26a" />
      </group>
    </group>
  );
};

// ---------- Jembatan kota berkabut menuju rumah sakit (Part 4) ----------
// Dek membentang ke selatan (-z) dari z 10 sampai -150. Lampu tiap 12 unit di kedua sisi.
// `kedip`: detik-detik awal lampu khusus (LAMPU_SOSOK) berkedip 3 kali lalu stabil.
export const LAMPU_SOSOK = { x: 3.9, z: -58 };
const nyalaKedip = (f: number, kedip: number[], fps = 30) => {
  let k = 1;
  for (const d of kedip) {
    const t = f - d * fps;
    if (t < 0 || t > 26) continue;
    // tiga kedipan (mati 3 frame) yang makin rapat, lalu stabil
    if ((t >= 0 && t < 3) || (t >= 9 && t < 12) || (t >= 17 && t < 19)) k = 0.08;
    else if (t < 26) k = Math.min(k, 0.85);
  }
  return k;
};

export const Jembatan: React.FC<{ kedip?: number[] }> = ({ kedip = [] }) => {
  const f = useCurrentFrame();
  const kk = nyalaKedip(f, kedip);
  const lampu: { x: number; z: number; sisi: number }[] = [];
  for (let z = 2; z > -146; z -= 12) {
    lampu.push({ x: -3.9, z: z - 6, sisi: -1 });
    lampu.push({ x: 3.9, z, sisi: 1 });
  }
  return (
    <group>
      {/* Sungai gelap jauh di bawah */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9, -60]}>
        <planeGeometry args={[400, 400]} />
        <meshLambertMaterial color="#0c1424" />
      </mesh>
      {/* Dek jembatan: jalan + trotoar + pagar */}
      <K u={[7, 0.6, 160]} p={[0, -0.3, -70]} w="#3e424b" />
      <K u={[1.3, 0.8, 160]} p={[-4.15, -0.2, -70]} w="#7d7a73" />
      <K u={[1.3, 0.8, 160]} p={[4.15, -0.2, -70]} w="#7d7a73" />
      {Array.from({ length: 27 }).map((_, i) => (
        <K key={`m${i}`} u={[0.22, 0.04, 2.4]} p={[0, 0.01, 8 - i * 6]} w="#d8d4c8" />
      ))}
      {[-1, 1].map((s) => (
        <group key={`p${s}`}>
          <K u={[0.14, 0.14, 160]} p={[s * 4.75, 1.4, -70]} w="#8b9099" />
          <K u={[0.1, 0.1, 160]} p={[s * 4.75, 0.75, -70]} w="#8b9099" />
          {Array.from({ length: 81 }).map((_, i) => (
            <K key={`t${i}`} u={[0.12, 1.4, 0.12]} p={[s * 4.75, 0.7, 10 - i * 2]} w="#8b9099" />
          ))}
        </group>
      ))}
      {/* Tiang penyangga di bawah dek */}
      {[-10, -40, -70, -100, -130].map((z) => (
        <K key={`k${z}`} u={[8, 9, 2]} p={[0, -5, z]} w="#4b4f57" />
      ))}
      {/* Tiang lampu: kepala lampu kuning; cahaya hanya pada lampu yang dekat area cerita supaya render ringan */}
      {lampu.map((l, i) => {
        const khusus = l.x === LAMPU_SOSOK.x && l.z === LAMPU_SOSOK.z;
        const k = khusus ? kk : 1;
        const dekat = l.z <= 0 && l.z >= -80;
        return (
          <group key={`l${i}`}>
            <K u={[0.2, 6.2, 0.2]} p={[l.x + l.sisi * 0.6, 3.1, l.z]} w="#5a5e66" />
            <K u={[1.3, 0.16, 0.2]} p={[l.x, 6.2, l.z]} w="#5a5e66" />
            <mesh position={[l.x - l.sisi * 0.1, 6.0, l.z]}>
              <boxGeometry args={[0.6, 0.22, 0.6]} />
              <meshBasicMaterial color={k > 0.5 ? "#ffe2a0" : "#3a3426"} />
            </mesh>
            {dekat && <pointLight position={[l.x - l.sisi * 0.2, 5.6, l.z]} intensity={(khusus ? 5.5 : 2.6) * k} distance={khusus ? 11 : 9} color="#ffd998" />}
          </group>
        );
      })}
      {/* Siluet kota di kedua tepi sungai (jauh, tertutup kabut) */}
      {Array.from({ length: 12 }).map((_, i) => (
        <React.Fragment key={`k${i}`}>
          <K u={[10, 14 + ((i * 7) % 9), 10]} p={[-30 - (i % 3) * 6, 2 + ((i * 7) % 9) / 2, 10 - i * 14]} w="#1b2236" />
          <K u={[10, 12 + ((i * 5) % 11), 10]} p={[30 + (i % 2) * 7, 1 + ((i * 5) % 11) / 2, 4 - i * 14]} w="#1b2236" />
        </React.Fragment>
      ))}
      {/* Rumah sakit di ujung jembatan: jendela & salib merah menembus kabut */}
      <group position={[0, 0, -150]}>
        <K u={[30, 22, 10]} p={[0, 11, 0]} w="#2a3346" />
        {[0, 1, 2, 3, 4].map((b) =>
          [-12, -8, -4, 0, 4, 8, 12].map((k) => (
            <mesh key={`${b}${k}`} position={[k, 3 + b * 3.8, 5.1]}>
              <boxGeometry args={[2, 1.6, 0.1]} />
              <meshBasicMaterial color={(b + k / 4) % 3 === 0 ? "#3b4a66" : "#ffe9a8"} fog={false} transparent opacity={0.55} />
            </mesh>
          )),
        )}
        <mesh position={[0, 25.5, 5.1]}>
          <boxGeometry args={[1.6, 5, 0.2]} />
          <meshBasicMaterial color="#ff4d4d" fog={false} transparent opacity={0.75} />
        </mesh>
        <mesh position={[0, 25.5, 5.1]}>
          <boxGeometry args={[5, 1.6, 0.2]} />
          <meshBasicMaterial color="#ff4d4d" fog={false} transparent opacity={0.75} />
        </mesh>
      </group>
      {/* Bulan */}
      <mesh position={[-30, 34, -120]}>
        <boxGeometry args={[6, 6, 1]} />
        <meshBasicMaterial color="#fff6d8" fog={false} transparent opacity={0.5} />
      </mesh>
    </group>
  );
};

// ---------- Rumah sakit kota: ujung jembatan, gerbang, halaman, lobi (Part 5) ----------
// Koordinat sendiri: ujung jembatan di z > 2, pagar & gerbang di z -4, halaman z -4..-24, fasad z -24,
// lobi (kaca) x -5..5 masuk sampai z -32. Fasad terang (sama dengan gedung rumah sakit di Part 1-3) dengan
// jendela kecil menyala acak (tidak berpasangan seperti mata).

export const teksTekstur = (lebar: number, tinggi: number, gambar: (c: CanvasRenderingContext2D) => void) => {
  const kanvas = document.createElement("canvas");
  kanvas.width = lebar;
  kanvas.height = tinggi;
  gambar(kanvas.getContext("2d")!);
  const t = new CanvasTexture(kanvas);
  t.anisotropy = 4;
  return t;
};

export const RS = { gerbangZ: -4, fasadZ: -24, poster: { x: -4.3, y: 1.55 }, kartu: { x: 1.6, z: -15.5 }, papan: { y: 2.9, z: -31.85 } };

const Poster: React.FC = () => {
  const tex = React.useMemo(
    () =>
      teksTekstur(256, 352, (c) => {
        c.fillStyle = "#f3efe3";
        c.fillRect(0, 0, 256, 352);
        c.fillStyle = "#c62828";
        c.fillRect(0, 0, 256, 62);
        c.fillStyle = "#ffffff";
        c.font = "bold 46px Arial Black, Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("DICARI", 128, 48);
        // foto Dodi (wajah blok): kulit, rambut cokelat, mata & senyum kecil
        c.fillStyle = "#9db4c8";
        c.fillRect(68, 76, 120, 120);
        c.fillStyle = "#e8b48a";
        c.fillRect(88, 102, 80, 80);
        c.fillStyle = "#5a3a1e";
        c.fillRect(84, 92, 88, 18);
        c.fillStyle = "#2a2a2a";
        c.fillRect(106, 132, 10, 12);
        c.fillRect(140, 132, 10, 12);
        c.fillRect(116, 160, 24, 5);
        c.fillStyle = "#222222";
        c.font = "bold 40px Arial Black, Arial, sans-serif";
        c.fillText("DODI", 128, 240);
        c.font = "bold 22px Arial, sans-serif";
        c.fillText("Pasien kamar 13", 128, 276);
        c.fillText("Hilang sejak", 128, 306);
        c.fillText("12 hari lalu", 128, 334);
      }),
    [],
  );
  return (
    <mesh position={[RS.poster.x, RS.poster.y, RS.gerbangZ + 0.09]}>
      <planeGeometry args={[1.1, 1.5]} />
      <meshLambertMaterial map={tex} />
    </mesh>
  );
};

const PapanNama: React.FC = () => {
  const tex = React.useMemo(
    () =>
      teksTekstur(512, 64, (c) => {
        c.fillStyle = "#24365a";
        c.fillRect(0, 0, 512, 64);
        c.fillStyle = "#e8f0ff";
        c.font = "bold 40px Arial Black, Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("RUMAH SAKIT KOTA", 256, 47);
      }),
    [],
  );
  return (
    <mesh position={[0, 5.4, RS.fasadZ + 0.12]}>
      <planeGeometry args={[8, 1.0]} />
      <meshBasicMaterial map={tex} color="#9fb0c8" toneMapped={false} />
    </mesh>
  );
};

const PapanLobi: React.FC<{ nyala?: number; pz?: number; py?: number }> = ({ nyala, pz, py }) => {
  const f = useCurrentFrame();
  const tex = React.useMemo(
    () =>
      teksTekstur(512, 170, (c) => {
        c.fillStyle = "#07090d";
        c.fillRect(0, 0, 512, 170);
        c.fillStyle = "#ff5a3c";
        c.font = "bold 60px Courier New, monospace";
        c.textAlign = "center";
        c.fillText("KAMAR 13", 256, 72);
        c.font = "bold 50px Courier New, monospace";
        c.fillText("2 PASIEN", 256, 140);
      }),
    [],
  );
  // Mati sampai `nyala`, lalu berkedip ±0,6 detik sebelum menyala stabil (dengan dengung halus)
  let k = 0;
  if (nyala !== undefined) {
    const t = f - nyala * 30;
    if (t >= 0) k = t < 18 ? ([0, 1, 2, 7, 8, 12].includes(t) || t >= 14 ? 1 : 0.06) : 0.92 + Math.sin(f * 0.9) * 0.04;
  }
  return (
    <group position={[0, py ?? RS.papan.y, pz ?? RS.papan.z]}>
      <K u={[3.9, 1.5, 0.12]} p={[0, 0, -0.08]} w="#22262e" />
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[3.6, 1.2]} />
        <meshBasicMaterial map={tex} color={k > 0.1 ? "#ffffff" : "#0b0d12"} transparent opacity={k > 0.1 ? k : 1} toneMapped={false} />
      </mesh>
      {k > 0.1 && <pointLight position={[0, 0, 1.2]} intensity={2.2 * k} distance={7} color="#ff6a4a" />}
    </group>
  );
};

const KartuTanah: React.FC = () => (
  <group position={[RS.kartu.x, 0.03, RS.kartu.z]} rotation={[0, 0.5, 0]}>
    <K u={[0.36, 0.03, 0.52]} p={[0, 0, 0]} w="#f4f6f8" />
    <K u={[0.22, 0.035, 0.2]} p={[0, 0.005, -0.08]} w="#7fa6c9" />
    <K u={[0.08, 0.03, 0.9]} p={[0.05, 0, 0.62]} w="#2f6fd6" r={[0, 0.3, 0]} />
  </group>
);

export const RumahSakitDepan: React.FC<{ papanNyala?: number; kartuSampai?: number; dalam?: boolean }> = ({ papanNyala, kartuSampai, dalam = false }) => {
  const f = useCurrentFrame();
  const kertas = Array.from({ length: 14 }).map((_, i) => ({
    x: ((i * 37) % 26) - 13 + (i % 3) * 0.4,
    z: -6 - ((i * 53) % 17),
    r: i * 0.9,
  }));
  const jendela: React.ReactNode[] = [];
  let n = 0;
  for (let y = 6.2; y < 18.5; y += 1.8) {
    for (let x = -17.2; x < 17.5; x += 1.4) {
      n++;
      if (Math.abs(x) < 5.4 && y < 6.6) continue;
      const nyalaJ = (n * 7 + 3) % 5 === 0 || (n * 11) % 13 === 0;
      jendela.push(<K key={`j${n}`} u={[0.7, 0.85, 0.08]} p={[x, y, RS.fasadZ + 0.05]} w="#27304a" nyala={nyalaJ ? "#ffe2a0" : undefined} />);
    }
  }
  return (
    <group>
      {/* Sungai & ujung jembatan (z > 2): sama dengan latar jembatan */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -9, 40]}>
        <planeGeometry args={[400, 120]} />
        <meshLambertMaterial color="#0c1424" />
      </mesh>
      <K u={[7, 0.6, 60]} p={[0, -0.3, 32]} w="#3e424b" />
      {[-1, 1].map((s) => (
        <group key={`j${s}`}>
          <K u={[1.3, 0.8, 60]} p={[s * 4.15, -0.2, 32]} w="#7d7a73" />
          <K u={[0.14, 0.14, 60]} p={[s * 4.75, 1.4, 32]} w="#8b9099" />
          <K u={[0.1, 0.1, 60]} p={[s * 4.75, 0.75, 32]} w="#8b9099" />
          {Array.from({ length: 30 }).map((_, i) => (
            <K key={`t${i}`} u={[0.12, 1.4, 0.12]} p={[s * 4.75, 0.7, 3 + i * 2]} w="#8b9099" />
          ))}
        </group>
      ))}
      {/* Tanah seberang sungai: jalan masuk & halaman */}
      <K u={[80, 0.6, 40]} p={[0, -0.3, -16]} w="#2f343c" />
      <K u={[38, 0.04, 20]} p={[0, 0.02, -14]} w="#58606c" />
      {Array.from({ length: 10 }).map((_, i) => (
        <K key={`g${i}`} u={[38, 0.02, 0.06]} p={[0, 0.05, -5 - i * 2]} w="#4a515c" />
      ))}
      {/* Pagar besi & gerbang (kiri tertutup, kanan setengah terbuka ke dalam) */}
      {[-1, 1].map((s) => (
        <group key={`p${s}`}>
          <K u={[19.8, 0.12, 0.12]} p={[s * 12.1, 2.1, RS.gerbangZ]} w="#5f6670" />
          <K u={[19.8, 0.1, 0.1]} p={[s * 12.1, 0.5, RS.gerbangZ]} w="#5f6670" />
          {Array.from({ length: 34 }).map((_, i) => (
            <K key={`b${i}`} u={[0.08, 2.3, 0.08]} p={[s * (2.6 + i * 0.6), 1.15, RS.gerbangZ]} w="#5f6670" />
          ))}
          <K u={[0.35, 2.8, 0.35]} p={[s * 2.3, 1.4, RS.gerbangZ]} w="#8b9099" />
        </group>
      ))}
      <group position={[-2.3, 0, RS.gerbangZ]}>
        <K u={[2.2, 0.1, 0.1]} p={[1.1, 2.0, 0]} w="#6b737e" />
        <K u={[2.2, 0.1, 0.1]} p={[1.1, 0.4, 0]} w="#6b737e" />
        {Array.from({ length: 5 }).map((_, i) => (
          <K key={i} u={[0.08, 1.8, 0.08]} p={[0.25 + i * 0.45, 1.2, 0]} w="#6b737e" />
        ))}
      </group>
      <group position={[2.3, 0, RS.gerbangZ]} rotation={[0, -1.5, 0]}>
        <K u={[2.2, 0.1, 0.1]} p={[-1.1, 2.0, 0]} w="#6b737e" />
        <K u={[2.2, 0.1, 0.1]} p={[-1.1, 0.4, 0]} w="#6b737e" />
        {Array.from({ length: 5 }).map((_, i) => (
          <K key={i} u={[0.08, 1.8, 0.08]} p={[-0.25 - i * 0.45, 1.2, 0]} w="#6b737e" />
        ))}
      </group>
      <Poster />
      {/* Gedung: kiri & kanan lobi, bagian atas lobi (Part 6: diganti interior bila `dalam`) */}
      {!dalam && (
        <>
          <K u={[13, 20, 12]} p={[-11.5, 10, RS.fasadZ - 6]} w="#c9d1db" />
          <K u={[13, 20, 12]} p={[11.5, 10, RS.fasadZ - 6]} w="#c9d1db" />
          <K u={[10, 15.5, 12]} p={[0, 12.25, RS.fasadZ - 6]} w="#c9d1db" />
        </>
      )}
      {jendela}
      {/* Salib merah & papan nama */}
      <K u={[1.3, 4.0, 0.25]} p={[0, 21.6, RS.fasadZ + 0.1]} w="#e53935" nyala="#ff4d4d" />
      <K u={[4.0, 1.3, 0.25]} p={[0, 21.6, RS.fasadZ + 0.1]} w="#e53935" nyala="#ff4d4d" />
      <PapanNama />
      {/* Kanopi & tiang */}
      <K u={[10, 0.4, 4.6]} p={[0, 4.4, RS.fasadZ + 2.2]} w="#e8edf2" />
      {[-4.4, 4.4].map((x) => (
        <K key={x} u={[0.35, 4.4, 0.35]} p={[x, 2.2, RS.fasadZ + 4.1]} w="#b8c0ca" />
      ))}
      {/* Lobi: lantai, dinding dalam yang terang, meja resepsionis (Part 6: lobi dalam di LatarRS.tsx) */}
      {!dalam && (
        <>
          <K u={[10, 0.1, 8]} p={[0, 0.05, RS.fasadZ - 4]} w="#cfd6de" />
          <K u={[10, 4.5, 0.2]} p={[0, 2.25, RS.fasadZ - 8]} w="#e6edf2" />
          <K u={[0.2, 4.5, 8]} p={[-4.9, 2.25, RS.fasadZ - 4]} w="#dde5ec" />
          <K u={[0.2, 4.5, 8]} p={[4.9, 2.25, RS.fasadZ - 4]} w="#dde5ec" />
          <K u={[4.2, 1.1, 1.0]} p={[-2.4, 0.55, RS.fasadZ - 5.2]} w="#8c9aab" />
          <pointLight position={[0, 3.6, RS.fasadZ - 4]} intensity={2.4} distance={10} color="#dff3ff" />
        </>
      )}
      {/* interior Part 6: lobi lebih luas, papan pindah ke dinding belakang */}
      <PapanLobi nyala={papanNyala} pz={dalam ? -41.75 : undefined} py={dalam ? 4.4 : undefined} />
      {/* Kaca depan lobi + kusen */}
      {!dalam && (
        <mesh position={[0, 2.0, RS.fasadZ + 0.02]}>
          <planeGeometry args={[9.6, 4.0]} />
          <meshLambertMaterial color="#9fc8e6" transparent opacity={0.22} depthWrite={false} />
        </mesh>
      )}
      {[-4.8, -1.6, 1.6, 4.8].map((x) => (
        <K key={`k${x}`} u={[0.12, 4.1, 0.12]} p={[x, 2.05, RS.fasadZ + 0.03]} w="#5f6670" />
      ))}
      <K u={[9.7, 0.12, 0.12]} p={[0, 4.1, RS.fasadZ + 0.03]} w="#5f6670" />
      {/* Lampu halaman */}
      {[-7.5, 7.5].map((x) => (
        <group key={`l${x}`}>
          <K u={[0.2, 5.6, 0.2]} p={[x, 2.8, -9]} w="#5a5e66" />
          <mesh position={[x, 5.7, -9]}>
            <boxGeometry args={[0.6, 0.22, 0.6]} />
            <meshBasicMaterial color="#ffe2a0" />
          </mesh>
          <pointLight position={[x, 5.3, -9]} intensity={2.8} distance={12} color="#ffd998" />
        </group>
      ))}
      <pointLight position={[0, 4.2, 6]} intensity={1.6} distance={10} color="#ffd998" />
      {/* Kertas berserakan, bergeser pelan tertiup angin */}
      {kertas.map((k, i) => (
        <K key={`x${i}`} u={[0.42, 0.02, 0.32]} p={[k.x + Math.sin(f * 0.02 + k.r) * 0.08, 0.07, k.z]} r={[0, k.r + Math.sin(f * 0.03 + i) * 0.06, 0]} w="#e9e6dc" />
      ))}
      {(kartuSampai === undefined || f < kartuSampai * 30) && <KartuTanah />}
      {/* Gedung kota di kejauhan (disembunyikan di interior Part 6: kotaknya menembus ruang tangga) */}
      {!dalam && Array.from({ length: 8 }).map((_, i) => (
        <React.Fragment key={`c${i}`}>
          <K u={[10, 14 + ((i * 7) % 9), 10]} p={[-30 - (i % 3) * 6, 6, -10 - i * 12]} w="#1b2236" />
          <K u={[10, 12 + ((i * 5) % 11), 10]} p={[30 + (i % 2) * 7, 6, -6 - i * 12]} w="#1b2236" />
        </React.Fragment>
      ))}
    </group>
  );
};
