// Karakter blok orisinal (gaya avatar kotak-kotak): kepala kotak, badan, lengan & kaki berengsel.
// Wajah digambar di kanvas lalu ditempel sebagai tekstur, jadi ekspresi bisa berganti tiap frame.
import React, { useMemo } from "react";
import { CanvasTexture, NearestFilter, SRGBColorSpace } from "three";

export type Ekspresi = "senang" | "kaget" | "takut" | "marah" | "datar" | "zombie" | "sakti" | "tidur" | "curiga" | "sedih" | "merah";

export type Gaya = {
  kulit: string;
  baju: string;
  celana: string;
  sepatu: string;
  rambut?: string;
  topi?: string; // warna topi (opsional)
  kuncir?: boolean; // rambut panjang ke belakang
  sobek?: boolean; // baju compang-camping (zombie)
};

// Daftar tokoh. Tambah tokoh baru di sini untuk episode berikutnya.
export const TOKOH: Record<string, Gaya> = {
  raka: { kulit: "#f5c9a0", baju: "#ff7a1a", celana: "#29407a", sepatu: "#1d1d1d", rambut: "#3b2414", topi: "#1f8fff" },
  nara: { kulit: "#f1bf95", baju: "#9b5cff", celana: "#30303a", sepatu: "#ffffff", rambut: "#1b1b1b", kuncir: true },
  zombie1: { kulit: "#86c46f", baju: "#5a7d9a", celana: "#4a3b2a", sepatu: "#2a2a2a", rambut: "#2f3b22", sobek: true },
  zombie2: { kulit: "#7dbb83", baju: "#b5483f", celana: "#3a3f55", sepatu: "#2a2a2a", sobek: true },
  zombie3: { kulit: "#93c96b", baju: "#d9c36a", celana: "#2d4d3a", sepatu: "#2a2a2a", rambut: "#5b4632", sobek: true },
  zombie4: { kulit: "#8fcf7a", baju: "#3f8f6b", celana: "#5a4a3a", sepatu: "#2a2a2a", rambut: "#7a5230", kuncir: true, sobek: true },
  zombie5: { kulit: "#7fb870", baju: "#e07a2f", celana: "#2f2f4f", sepatu: "#2a2a2a", topi: "#7a1f1f", sobek: true },
  pakrt: { kulit: "#86c46f", baju: "#e8e2d0", celana: "#3b3b3b", sepatu: "#2a2a2a", topi: "#222222", sobek: true },
  // Part 2
  dodi: { kulit: "#e8b48a", baju: "#3fae4f", celana: "#4a4a5a", sepatu: "#c0392b", rambut: "#5a3a1e" },
  // Part 4: "Dodi kedua" — wajah, rambut, proporsi identik; kaos hijau lebih gelap & kotor, sobek, celana bernoda
  dodi2: { kulit: "#e8b48a", baju: "#2f7a3a", celana: "#3e3d47", sepatu: "#8a2e25", rambut: "#5a3a1e", sobek: true },
};

// ---------- Tekstur wajah ----------
const cache = new Map<string, CanvasTexture>();

// mulut: 0 = tertutup, 1 = setengah terbuka, 2 = terbuka lebar (mengikuti keras-lembut suara)
const wajah = (kulit: string, e: Ekspresi, mulut: number, kucing = false, kedip = false): CanvasTexture => {
  const mulutBuka = mulut > 0;
  const key = `${kulit}|${e}|${mulut}|${kucing}|${kedip}`;
  const ada = cache.get(key);
  if (ada) return ada;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = kulit;
  g.fillRect(0, 0, 128, 128);
  const gelap = e === "zombie" ? "#1f2a14" : "#1a1a1a";

  // Mata
  const mata = (x: number) => {
    if (kedip && e !== "zombie" && e !== "tidur") {
      // Kelopak tertutup sesaat (berkedip)
      g.strokeStyle = e === "sakti" ? "#3ff3ff" : gelap;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x - 10, 55);
      g.quadraticCurveTo(x, 61, x + 10, 55);
      g.stroke();
      return;
    }
    if (e === "tidur") {
      g.strokeStyle = gelap;
      g.lineWidth = 6;
      g.beginPath();
      g.arc(x, 52, 9, 0.15 * Math.PI, 0.85 * Math.PI);
      g.stroke();
      return;
    }
    if (e === "sakti") {
      g.fillStyle = "#3ff3ff";
      g.shadowColor = "#3ff3ff";
      g.shadowBlur = 16;
      g.beginPath();
      g.ellipse(x, 54, 11, 13, 0, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = "#ffffff";
      g.fillRect(x - 3, 47, 6, 6);
      return;
    }
    if (e === "merah") {
      // Mata menyala merah (bukan zombie: wajah tetap normal)
      g.fillStyle = "#ff1f1f";
      g.shadowColor = "#ff0000";
      g.shadowBlur = 18;
      g.beginPath();
      g.ellipse(x, 54, 10, 12, 0, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
      g.fillStyle = "#ffd0d0";
      g.fillRect(x - 2, 50, 4, 4);
      return;
    }
    if (e === "zombie") {
      g.fillStyle = "#f4f4d0";
      g.beginPath();
      g.arc(x, 54, 11, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#b31818";
      g.beginPath();
      g.arc(x, 56, 3.5, 0, Math.PI * 2);
      g.fill();
      return;
    }
    const besar = e === "kaget" || e === "takut";
    g.fillStyle = "#ffffff";
    g.beginPath();
    g.ellipse(x, 54, besar ? 12 : 9, besar ? 14 : 11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = gelap;
    g.beginPath();
    g.ellipse(x, 56, besar ? 4 : 6, besar ? 5 : 8, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#ffffff";
    g.fillRect(x - 1, 50, 3, 3);
    if (e === "sedih") {
      // Mata sayu: kelopak atas turun sedikit
      g.fillStyle = kucing ? "#e8e2d6" : kulit;
      g.fillRect(x - 13, 38, 26, 10);
    }
    if (e === "curiga") {
      // Mata menyipit: kelopak atas turun menutup separuh mata
      g.fillStyle = kucing ? "#e8e2d6" : kulit;
      g.fillRect(x - 13, 38, 26, 15);
      g.strokeStyle = gelap;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - 11, 53);
      g.lineTo(x + 11, 53);
      g.stroke();
    }
  };
  if (kucing) {
    mata(38);
    mata(90);
  } else {
    mata(42);
    mata(86);
  }

  // Alis
  g.strokeStyle = gelap;
  g.lineWidth = 6;
  g.lineCap = "round";
  const alis = (x: number, arah: number) => {
    g.beginPath();
    if (e === "marah" || e === "sakti") {
      g.moveTo(x - 11 * arah, 30);
      g.lineTo(x + 9 * arah, 38);
    } else if (e === "takut" || e === "sedih") {
      g.moveTo(x - 11 * arah, 38);
      g.lineTo(x + 9 * arah, 30);
    } else if (e === "kaget") {
      g.moveTo(x - 11, 28);
      g.quadraticCurveTo(x, 20, x + 11, 28);
    } else if (e === "curiga") {
      // Satu alis naik, satu turun
      if (arah > 0) {
        g.moveTo(x - 11, 37);
        g.lineTo(x + 10, 39);
      } else {
        g.moveTo(x - 10, 30);
        g.quadraticCurveTo(x, 24, x + 11, 29);
      }
    } else if (e !== "zombie" && e !== "tidur") {
      g.moveTo(x - 10, 35);
      g.lineTo(x + 10, 35);
    }
    g.stroke();
  };
  if (!kucing) {
    alis(42, 1);
    alis(86, -1);
  }

  // Mulut
  g.fillStyle = "#5a1616";
  g.strokeStyle = gelap;
  g.lineWidth = 5;
  if (kucing) {
    g.fillStyle = "#ff8fb0";
    g.beginPath();
    g.moveTo(58, 74);
    g.lineTo(70, 74);
    g.lineTo(64, 81);
    g.fill();
    g.beginPath();
    g.moveTo(64, 81);
    g.quadraticCurveTo(56, 92, 50, 86);
    g.moveTo(64, 81);
    g.quadraticCurveTo(72, 92, 78, 86);
    g.stroke();
    if (mulutBuka) {
      g.fillStyle = "#5a1616";
      g.beginPath();
      g.ellipse(64, 91, 7, mulut > 1 ? 7 : 3.5, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Kumis
    g.lineWidth = 2;
    [-1, 1].forEach((s) => {
      [78, 86].forEach((y) => {
        g.beginPath();
        g.moveTo(64 + s * 22, y);
        g.lineTo(64 + s * 50, y - 4 + (y - 78));
        g.stroke();
      });
    });
  } else if (e === "kaget" || e === "takut" || mulutBuka) {
    g.beginPath();
    const lebar = mulutBuka ? (mulut > 1 ? 15 : 13) : e === "kaget" ? 13 : 11;
    const tinggi = mulutBuka ? (mulut > 1 ? 12 : 5) : e === "kaget" ? 16 : 8;
    g.ellipse(64, 92, lebar, tinggi, 0, 0, Math.PI * 2);
    g.fill();
  } else if (e === "senang") {
    g.beginPath();
    g.arc(64, 82, 20, 0.15 * Math.PI, 0.85 * Math.PI);
    g.stroke();
  } else if (e === "sedih") {
    g.beginPath();
    g.arc(64, 104, 16, 1.2 * Math.PI, 1.8 * Math.PI);
    g.stroke();
  } else if (e === "curiga") {
    g.beginPath();
    g.moveTo(50, 95);
    g.quadraticCurveTo(66, 92, 80, 88);
    g.stroke();
  } else if (e === "marah" || e === "sakti") {
    g.beginPath();
    g.moveTo(48, 96);
    g.quadraticCurveTo(64, 86, 80, 96);
    g.stroke();
  } else if (e === "zombie") {
    g.beginPath();
    g.moveTo(44, 92);
    for (let i = 0; i <= 8; i++) g.lineTo(44 + i * 5, 92 + (i % 2 ? 5 : -2));
    g.stroke();
  } else {
    g.beginPath();
    g.moveTo(52, 92);
    g.lineTo(76, 92);
    g.stroke();
  }
  // Pipi merona untuk ekspresi senang
  if (e === "senang" && !kucing) {
    g.fillStyle = "rgba(255,120,120,0.35)";
    g.beginPath();
    g.arc(26, 78, 9, 0, Math.PI * 2);
    g.arc(102, 78, 9, 0, Math.PI * 2);
    g.fill();
  }

  const t = new CanvasTexture(c);
  t.magFilter = NearestFilter;
  t.colorSpace = SRGBColorSpace;
  cache.set(key, t);
  return t;
};

// ---------- Pose ----------
export type Pose = {
  fase: number; // fase langkah (radian), bertambah saat berjalan/berlari
  ayun: number; // besar ayunan lengan/kaki (0..1)
  lenganDepan?: number; // 0..1, lengan lurus ke depan (gaya zombie)
  tanganAtas?: number; // 0..1, kedua tangan diangkat (kaget/takut)
  kepalaPutar?: number; // radian
  kepalaAngguk?: number; // radian
  lompat?: number; // tinggi lompatan
  lambai?: number; // >0: tangan kanan diangkat dan melambai (nilai = fase)
  tunjuk?: boolean; // tangan kanan lurus menunjuk ke depan
  gerakTangan?: number; // 0..1, tangan kanan terangkat sedikit ke depan (gestur saat bicara)
  gerakKiri?: number; // 0..1, gestur tangan kiri
  bukaTangan?: number; // 0..1, kedua lengan terbuka ke samping (terbuka/senang/menjelaskan)
  tegang?: number; // 0..1, lengan merapat di depan badan (takut/defensif)
  condong?: number; // radian, badan condong ke depan (+) / ke belakang (-)
  miring?: number; // radian, berat badan bergeser ke samping
  kepalaMiring?: number; // radian, kepala dimiringkan (curiga/mendengar)
  squash?: number; // 1 = normal, <1 gepeng (ancang-ancang/mendarat), >1 memanjang (melayang)
  ekorFase?: number; // fase kibasan ekor kucing
  sayap?: number; // 0..1, sayap burung hantu diangkat (gestur)
  kedip?: boolean;
  jongkok?: number; // 0..1, berjongkok satu lutut (badan turun, kaki depan-belakang)
  elus?: number; // fase mengelus: tangan kanan menjulur ke bawah-depan, naik-turun pelan
};

// Skala squash & stretch dengan volume tetap
const skala = (sq = 1): [number, number, number] => {
  const w = 1 / Math.sqrt(sq);
  return [w, sq, w];
};

const Kotak: React.FC<{
  ukuran: [number, number, number];
  warna: string;
  posisi?: [number, number, number];
  rotasi?: [number, number, number];
}> = ({ ukuran, warna, posisi = [0, 0, 0], rotasi = [0, 0, 0] }) => (
  <mesh position={posisi} rotation={rotasi}>
    <boxGeometry args={ukuran} />
    <meshLambertMaterial color={warna} />
  </mesh>
);

// ---------- Manusia blok ----------
export const OrangBlok: React.FC<{
  gaya: Gaya;
  ekspresi: Ekspresi;
  mulut: number;
  pose: Pose;
  pegang?: string;
  gelang?: "pasien" | "bekas";
  mataNyala?: number; // 0..1: mata menyala merah (cahaya sendiri, tidak terpengaruh gelapnya malam)
}> = ({ gaya, ekspresi, mulut, pose, pegang, gelang, mataNyala = 0 }) => {
  const kedip = !!pose.kedip;
  const tex = useMemo(() => wajah(gaya.kulit, ekspresi, mulut, false, kedip), [gaya.kulit, ekspresi, mulut, kedip]);
  const s = Math.sin(pose.fase) * pose.ayun;
  const depan = pose.lenganDepan ?? 0;
  const atas = pose.tanganAtas ?? 0;
  const jongkok = pose.jongkok ?? 0;
  const bob = Math.abs(Math.cos(pose.fase)) * 0.08 * pose.ayun + (pose.lompat ?? 0) - jongkok * 0.6;

  // Sudut lengan: ayunan biasa, ke depan (zombie) atau ke atas (panik)
  const buka = pose.bukaTangan ?? 0;
  const tegang = pose.tegang ?? 0;
  const lenganKiri = -s * 0.9 * (1 - depan) - depan * 1.45 - atas * 2.9 - tegang * 1.0 - (pose.gerakKiri ?? 0) * 1.0 - buka * 0.3;
  const lambai = pose.lambai !== undefined;
  const lenganKanan = lambai
    ? -2.9
    : pose.tunjuk
      ? -1.55
      : pose.elus !== undefined
        ? -1.25 + Math.sin(pose.elus) * 0.12
        : s * 0.9 * (1 - depan) - depan * 1.45 - atas * 2.9 - (pose.gerakTangan ?? 0) * 1.1 - tegang * 1.0 - buka * 0.3;

  return (
    <group position={[0, bob, 0]} scale={skala(pose.squash)}>
      {/* Kaki (engsel di pinggul) */}
      <group position={[-0.32, 1.2, 0]} rotation={[s * 0.8 - jongkok * 1.0, 0, 0]}>
        <Kotak ukuran={[0.58, 1.05, 0.58]} warna={gaya.celana} posisi={[0, -0.52, 0]} />
        <Kotak ukuran={[0.6, 0.2, 0.68]} warna={gaya.sepatu} posisi={[0, -1.1, 0.04]} />
      </group>
      <group position={[0.32, 1.2, 0]} rotation={[-s * 0.8 + jongkok * 1.0, 0, 0]}>
        <Kotak ukuran={[0.58, 1.05, 0.58]} warna={gaya.celana} posisi={[0, -0.52, 0]} />
        <Kotak ukuran={[0.6, 0.2, 0.68]} warna={gaya.sepatu} posisi={[0, -1.1, 0.04]} />
      </group>

      {/* Tubuh atas berporos di pinggul: bisa condong & menggeser berat badan */}
      <group position={[0, 1.2, 0]} rotation={[pose.condong ?? 0, 0, pose.miring ?? 0]}>
      <group position={[0, -1.2, 0]}>
      {/* Badan */}
      <Kotak ukuran={[1.25, 1.25, 0.65]} warna={gaya.baju} posisi={[0, 1.82, 0]} />
      {gaya.sobek && (
        <>
          <Kotak ukuran={[0.3, 0.25, 0.02]} warna={gaya.kulit} posisi={[0.25, 1.6, 0.33]} />
          <Kotak ukuran={[0.2, 0.18, 0.02]} warna={gaya.kulit} posisi={[-0.3, 2.1, 0.33]} />
        </>
      )}

      {/* Lengan (engsel di bahu) */}
      <group position={[-0.86, 2.36, 0]} rotation={[lenganKiri, 0, -atas * 0.75 - buka * 0.6 + tegang * 0.35]}>
        <Kotak ukuran={[0.45, 0.75, 0.5]} warna={gaya.baju} posisi={[0, -0.3, 0]} />
        <Kotak ukuran={[0.42, 0.5, 0.46]} warna={gaya.kulit} posisi={[0, -0.88, 0]} />
        {gelang === "pasien" && (
          <>
            {/* Gelang pasien putih dengan label biru kecil */}
            <Kotak ukuran={[0.47, 0.11, 0.51]} warna="#f4f4f0" posisi={[0, -0.98, 0]} />
            <Kotak ukuran={[0.2, 0.08, 0.02]} warna="#2f6fd6" posisi={[0, -0.98, 0.26]} />
          </>
        )}
        {gelang === "bekas" && <Kotak ukuran={[0.44, 0.07, 0.48]} warna="#f7dcc4" posisi={[0, -0.98, 0]} />}
      </group>
      <group position={[0.86, 2.36, 0]} rotation={[lenganKanan, 0, lambai ? 0.3 + Math.sin(pose.lambai ?? 0) * 0.45 : atas * 0.75 + buka * 0.6 - tegang * 0.35]}>
        <Kotak ukuran={[0.45, 0.75, 0.5]} warna={gaya.baju} posisi={[0, -0.3, 0]} />
        <Kotak ukuran={[0.42, 0.5, 0.46]} warna={gaya.kulit} posisi={[0, -0.88, 0]} />
        {pegang === "kartu" && (
          <>
            {/* Kartu pegawai rumah sakit bertali biru */}
            <Kotak ukuran={[0.06, 0.44, 0.32]} warna="#f4f6f8" posisi={[0, -1.18, 0.2]} />
            <Kotak ukuran={[0.065, 0.18, 0.16]} warna="#7fa6c9" posisi={[0, -1.1, 0.2]} />
            <Kotak ukuran={[0.05, 0.5, 0.06]} warna="#2f6fd6" posisi={[0, -0.86, 0.32]} />
          </>
        )}
        {pegang === "pel" && (
          <>
            {/* Gagang pel (kayu) digenggam tegak, kepala pel biru di bawah */}
            <Kotak ukuran={[0.1, 2.6, 0.1]} warna="#c78b3c" posisi={[0, -0.95, 0.24]} />
            <Kotak ukuran={[0.4, 0.3, 0.25]} warna="#3e7fd6" posisi={[0, -2.2, 0.24]} />
          </>
        )}
        {pegang === "roti" && (
          <>
            {/* Roti tawar utuh di genggaman */}
            <Kotak ukuran={[0.34, 0.55, 0.5]} warna="#e9c48a" posisi={[0, -1.12, 0.22]} />
            <Kotak ukuran={[0.36, 0.08, 0.52]} warna="#b5763a" posisi={[0, -0.85, 0.22]} />
          </>
        )}
      </group>

      {/* Kepala */}
      <group position={[0, 2.95, 0]} rotation={[pose.kepalaAngguk ?? 0, pose.kepalaPutar ?? 0, pose.kepalaMiring ?? 0]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          {/* Urutan sisi kotak: +x, -x, +y, -y, +z (depan = wajah), -z */}
          <meshLambertMaterial attach="material-0" color={gaya.kulit} />
          <meshLambertMaterial attach="material-1" color={gaya.kulit} />
          <meshLambertMaterial attach="material-2" color={gaya.kulit} />
          <meshLambertMaterial attach="material-3" color={gaya.kulit} />
          <meshLambertMaterial attach="material-4" map={tex} />
          <meshLambertMaterial attach="material-5" color={gaya.kulit} />
        </mesh>
        {mataNyala > 0 &&
          [-0.17, 0.17].map((mx) => (
            <group key={mx}>
              <mesh position={[mx, 0.58, 0.505]}>
                <planeGeometry args={[0.15, 0.17]} />
                <meshBasicMaterial color="#ff2a1a" transparent opacity={mataNyala} toneMapped={false} />
              </mesh>
              {/* Pendar halus di sekitar mata */}
              <mesh position={[mx, 0.58, 0.51]}>
                <planeGeometry args={[0.36, 0.3]} />
                <meshBasicMaterial color="#ff0000" transparent opacity={mataNyala * 0.1} depthWrite={false} toneMapped={false} />
              </mesh>
            </group>
          ))}
        {gaya.rambut && (
          <>
            <Kotak ukuran={[1.06, 0.28, 1.06]} warna={gaya.rambut} posisi={[0, 1.08, -0.01]} />
            <Kotak ukuran={[1.06, 0.7, 0.2]} warna={gaya.rambut} posisi={[0, 0.72, -0.45]} />
            <Kotak ukuran={[0.5, 0.16, 0.08]} warna={gaya.rambut} posisi={[-0.22, 0.92, 0.5]} />
          </>
        )}
        {gaya.kuncir && <Kotak ukuran={[0.32, 0.8, 0.3]} warna={gaya.rambut!} posisi={[0, 0.55, -0.66]} rotasi={[0.25, 0, 0]} />}
        {gaya.topi && (
          <>
            <Kotak ukuran={[1.1, 0.32, 1.1]} warna={gaya.topi} posisi={[0, 1.15, 0]} />
            <Kotak ukuran={[1.02, 0.08, 0.5]} warna={gaya.topi} posisi={[0, 1.02, 0.72]} />
          </>
        )}
      </group>
      </group>
      </group>
    </group>
  );
};

// ---------- Kucing blok (Mochi) ----------
export const KucingBlok: React.FC<{ ekspresi: Ekspresi; mulut: number; pose: Pose }> = ({ ekspresi, mulut, pose }) => {
  const bulu = "#f3efe6";
  const belang = "#f0a24a";
  const kedip = !!pose.kedip;
  const tex = useMemo(() => wajah(bulu, ekspresi, mulut, true, kedip), [ekspresi, mulut, kedip]);
  const tegang = pose.tegang ?? 0;
  const ekor = pose.ekorFase ?? pose.fase * 0.7;
  const s = Math.sin(pose.fase) * pose.ayun;
  const bob = Math.abs(Math.cos(pose.fase)) * 0.06 * pose.ayun + (pose.lompat ?? 0);
  const kaki = (x: number, z: number, arah: number) => (
    <group position={[x, 0.45, z]} rotation={[s * arah * 0.9, 0, 0]}>
      <Kotak ukuran={[0.2, 0.45, 0.2]} warna={bulu} posisi={[0, -0.22, 0]} />
    </group>
  );
  return (
    <group position={[0, bob - tegang * 0.08, 0]} scale={skala(pose.squash)} rotation={[(pose.condong ?? 0) * 0.6, 0, (pose.miring ?? 0) * 0.5]}>
      {kaki(-0.22, 0.35, 1)}
      {kaki(0.22, 0.35, -1)}
      {kaki(-0.22, -0.35, -1)}
      {kaki(0.22, -0.35, 1)}
      <Kotak ukuran={[0.62, 0.48, 1.05]} warna={bulu} posisi={[0, 0.66, 0]} />
      <Kotak ukuran={[0.64, 0.2, 0.4]} warna={belang} posisi={[0, 0.84, -0.15]} />
      {/* Ekor */}
      <group position={[0, 0.8, -0.52]} rotation={[-0.9 - tegang * 0.5 + Math.sin(ekor + 1) * 0.25, Math.sin(ekor * 0.6) * 0.3, 0]}>
        <Kotak ukuran={[0.14, 0.14, 0.7]} warna={belang} posisi={[0, 0, -0.33]} />
      </group>
      {/* Kepala */}
      <group position={[0, 1.05, 0.55]} rotation={[pose.kepalaAngguk ?? 0, pose.kepalaPutar ?? 0, pose.kepalaMiring ?? 0]}>
        <mesh position={[0, 0.1, 0.05]}>
          <boxGeometry args={[0.72, 0.62, 0.6]} />
          <meshLambertMaterial attach="material-0" color={bulu} />
          <meshLambertMaterial attach="material-1" color={bulu} />
          <meshLambertMaterial attach="material-2" color={bulu} />
          <meshLambertMaterial attach="material-3" color={bulu} />
          <meshLambertMaterial attach="material-4" map={tex} />
          <meshLambertMaterial attach="material-5" color={bulu} />
        </mesh>
        <Kotak ukuran={[0.2, 0.24, 0.12]} warna={belang} posisi={[-0.24, 0.5, 0]} rotasi={[0, 0, 0.2]} />
        <Kotak ukuran={[0.2, 0.24, 0.12]} warna={belang} posisi={[0.24, 0.5, 0]} rotasi={[0, 0, -0.2]} />
      </group>
    </group>
  );
};

// ---------- Burung hantu blok (Kelabu, penjaga Nara) ----------
const wajahBurung = (e: Ekspresi, mulut: number, kedip = false): CanvasTexture => {
  const mulutBuka = mulut > 0;
  const key = `burung|${e}|${mulut}|${kedip}`;
  const ada = cache.get(key);
  if (ada) return ada;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#8d8f98";
  g.fillRect(0, 0, 128, 128);
  // Piringan wajah yang lebih terang
  g.fillStyle = "#c9c6bd";
  g.fillRect(10, 22, 50, 56);
  g.fillRect(68, 22, 50, 56);
  const sakti = e === "sakti";
  for (const x of [35, 93]) {
    g.fillStyle = sakti ? "#ffe14d" : "#f2c230";
    if (sakti) {
      g.shadowColor = "#ffe14d";
      g.shadowBlur = 18;
    }
    g.beginPath();
    g.arc(x, 50, 21, 0, Math.PI * 2);
    g.fill();
    g.shadowBlur = 0;
    g.fillStyle = "#111";
    g.beginPath();
    g.arc(x, 50, e === "kaget" ? 7 : 11, 0, Math.PI * 2);
    g.fill();
    if (kedip) {
      // Kelopak abu-abu menutup mata sesaat
      g.fillStyle = "#7d7f88";
      g.beginPath();
      g.arc(x, 50, 22, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#3a3b40";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - 18, 52);
      g.quadraticCurveTo(x, 60, x + 18, 52);
      g.stroke();
    }
    // Alis tegas
    g.fillStyle = "#4b4d55";
    g.fillRect(x - 22, e === "marah" || sakti ? 24 : 20, 44, 7);
  }
  // Paruh
  g.fillStyle = "#e89b2c";
  g.beginPath();
  g.moveTo(54, 72);
  g.lineTo(74, 72);
  g.lineTo(64, mulut > 1 ? 100 : mulutBuka ? 96 : 92);
  g.closePath();
  g.fill();
  if (mulutBuka) {
    g.fillStyle = "#3a1d0c";
    g.fillRect(58, 80, 12, 6);
  }
  const tex = new CanvasTexture(c);
  tex.magFilter = NearestFilter;
  tex.colorSpace = SRGBColorSpace;
  cache.set(key, tex);
  return tex;
};

export const BurungHantuBlok: React.FC<{ ekspresi: Ekspresi; mulut: number; pose: Pose; terbang?: boolean }> = ({
  ekspresi,
  mulut,
  pose,
  terbang = false,
}) => {
  const bulu = "#8d8f98";
  const perut = "#d8d2c4";
  const kedip = !!pose.kedip;
  const tex = useMemo(() => wajahBurung(ekspresi, mulut, kedip), [ekspresi, mulut, kedip]);
  // Sayap: mengepak saat terbang, sedikit bergerak saat diam, terangkat saat memberi gestur
  const kepak = terbang ? Math.sin(pose.fase * 3) * 1.1 : Math.sin(pose.fase) * 0.06 + (pose.sayap ?? 0) * 1.1;
  const bob = (pose.lompat ?? 0) + (terbang ? Math.sin(pose.fase * 3) * 0.12 : 0);
  return (
    <group position={[0, bob, 0]} scale={skala(pose.squash)} rotation={[(pose.condong ?? 0) * 0.5, 0, 0]}>
      {/* Kaki */}
      <Kotak ukuran={[0.14, 0.2, 0.22]} warna="#e89b2c" posisi={[-0.16, 0.1, 0.06]} />
      <Kotak ukuran={[0.14, 0.2, 0.22]} warna="#e89b2c" posisi={[0.16, 0.1, 0.06]} />
      {/* Badan */}
      <Kotak ukuran={[0.8, 0.85, 0.66]} warna={bulu} posisi={[0, 0.62, 0]} />
      <Kotak ukuran={[0.56, 0.6, 0.05]} warna={perut} posisi={[0, 0.56, 0.34]} />
      {/* Sayap (engsel di bahu) */}
      <group position={[-0.42, 0.95, 0]} rotation={[0, 0, -0.1 - kepak]}>
        <Kotak ukuran={[0.14, 0.75, 0.55]} warna="#6f717a" posisi={[0, -0.33, 0]} />
      </group>
      <group position={[0.42, 0.95, 0]} rotation={[0, 0, 0.1 + kepak]}>
        <Kotak ukuran={[0.14, 0.75, 0.55]} warna="#6f717a" posisi={[0, -0.33, 0]} />
      </group>
      {/* Kepala dengan jambul telinga */}
      <group position={[0, 1.05, 0]} rotation={[pose.kepalaAngguk ?? 0, pose.kepalaPutar ?? 0, pose.kepalaMiring ?? 0]}>
        <mesh position={[0, 0.38, 0.02]}>
          <boxGeometry args={[0.9, 0.72, 0.68]} />
          <meshLambertMaterial attach="material-0" color={bulu} />
          <meshLambertMaterial attach="material-1" color={bulu} />
          <meshLambertMaterial attach="material-2" color={bulu} />
          <meshLambertMaterial attach="material-3" color={bulu} />
          <meshLambertMaterial attach="material-4" map={tex} />
          <meshLambertMaterial attach="material-5" color={bulu} />
        </mesh>
        <Kotak ukuran={[0.16, 0.26, 0.14]} warna="#6f717a" posisi={[-0.34, 0.86, 0]} rotasi={[0, 0, 0.35]} />
        <Kotak ukuran={[0.16, 0.26, 0.14]} warna="#6f717a" posisi={[0.34, 0.86, 0]} rotasi={[0, 0, -0.35]} />
      </group>
    </group>
  );
};
