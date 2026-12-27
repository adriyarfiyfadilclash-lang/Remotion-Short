// Mobil kota tua yang mungil, tanpa merek. Depan mobil menghadap +z lokal, titik asal di tanah tepat di tengah.
import React, { useMemo } from "react";
import * as THREE from "three";
import { kanvas, Kotak, Tabung, V3 } from "./bahan";

const TINTA = "#2a2022";
const POROS = 0.35;

/** Profil samping (z ke depan, y ke atas) ditebalkan ke arah lebar, tepinya membulat. */
const tebalkan = (s: THREE.Shape, lebar: number, bulat: number) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: lebar - bulat * 2, bevelEnabled: true, bevelSize: bulat, bevelThickness: bulat, bevelSegments: 4, curveSegments: 18 });
  g.translate(0, 0, -lebar / 2 + bulat);
  g.rotateY(-Math.PI / 2);
  return g;
};
const alur = (t: [number, number][]) => { const s = new THREE.Shape(); t.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y))); s.closePath(); return s; };

const Roda: React.FC<{ x: number; z: number; r: number; putar: number; naik: number }> = ({ x, z, r, putar, naik }) => {
  const m = Math.sign(x);
  return (
    <group position={[x, r + naik, z]} rotation={[putar, 0, 0]}>
      <Tabung pos={[0, 0, 0]} r={r} t={0.17} rot={[0, 0, Math.PI / 2]} warna="#2b282b" kasar={0.95} sisi={32} />
      <Tabung pos={[m * 0.082, 0, 0]} r={r * 0.66} t={0.02} rot={[0, 0, Math.PI / 2]} warna="#c9c6bd" kasar={0.4} sisi={28} />
      <Tabung pos={[m * 0.096, 0, 0]} r={r * 0.2} t={0.02} rot={[0, 0, Math.PI / 2]} warna="#e9e5d8" kasar={0.4} sisi={16} />
      {Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * Math.PI * 2; return <Tabung key={i} pos={[m * 0.09, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42]} r={r * 0.12} t={0.012} rot={[0, 0, Math.PI / 2]} warna="#5b5753" sisi={12} />; })}
    </group>
  );
};

export const Mobil: React.FC<{ pos: V3; arah: number; putaran: number; angguk?: number; naik?: number; roda: { depan: number; belakang: number }; cat?: string; sumbu: number; r: number }> = ({ pos, arah, putaran, angguk = 0, naik = 0, roda, cat = "#cc563f", sumbu, r }) => {
  const g = useMemo(() => {
    const b = new THREE.Shape();
    // Belakang tegak (tempat mendorong), kap depan melandai, dua lengkung roda
    b.moveTo(-1.56, 0.27); b.lineTo(-1.56, 0.86); b.quadraticCurveTo(-1.55, 0.92, -1.48, 0.92); b.lineTo(0.72, 0.92);
    b.quadraticCurveTo(1.38, 0.88, 1.5, 0.74); b.quadraticCurveTo(1.57, 0.66, 1.56, 0.5); b.lineTo(1.56, 0.27);
    b.lineTo(sumbu + 0.36, 0.27); b.absarc(sumbu, 0.27, 0.36, 0, Math.PI, false);
    b.lineTo(-sumbu + 0.36, 0.27); b.absarc(-sumbu, 0.27, 0.36, 0, Math.PI, false); b.closePath();
    const kabin = alur([[-1.44, 0.9], [-1.3, 1.36], [-1.2, 1.42], [0.16, 1.42], [0.28, 1.36], [0.78, 0.9]]);
    return {
      bodi: tebalkan(b, 1.42, 0.04), kabin: tebalkan(kabin, 1.24, 0.05),
      kacaA: new THREE.ShapeGeometry(alur([[-0.5, 0.97], [-0.5, 1.35], [0.17, 1.35], [0.6, 0.97]])),
      kacaB: new THREE.ShapeGeometry(alur([[-1.3, 0.97], [-1.17, 1.35], [-0.58, 1.35], [-0.58, 0.97]])),
      plat: kanvas(320, 110, (c) => { c.fillStyle = "#f4f1e6"; c.fillRect(0, 0, 320, 110); c.strokeStyle = TINTA; c.lineWidth = 8; c.strokeRect(8, 8, 304, 94); c.fillStyle = TINTA; c.font = "900 62px Arial, sans-serif"; c.textAlign = "center"; c.fillText("UJ 0 KU", 160, 78); }),
    };
  }, [sumbu]);
  const kaca = <meshStandardMaterial color="#4d7280" roughness={0.25} side={THREE.DoubleSide} />;
  const bodi = <meshStandardMaterial color={cat} roughness={0.55} />;
  // Kaca belakang dan depan mengikuti miringnya kabin
  const miring = (z0: number, y0: number, z1: number, y1: number, l: number, d: number) => {
    const a = Math.atan2(z1 - z0, y1 - y0);
    return <mesh position={[0, (y0 + y1) / 2 + Math.abs(Math.sin(a)) * d, (z0 + z1) / 2 + Math.sign(z0) * Math.cos(a) * d]} rotation={[a, 0, 0]} receiveShadow><planeGeometry args={[l, Math.hypot(z1 - z0, y1 - y0) * 0.78]} />{kaca}</mesh>;
  };
  return (
    <group position={pos} rotation={[0, arah, 0]}>
      <Roda x={0.6} z={sumbu} r={r} putar={putaran} naik={roda.depan} /><Roda x={-0.6} z={sumbu} r={r} putar={putaran} naik={roda.depan} />
      <Roda x={0.6} z={-sumbu} r={r} putar={putaran} naik={roda.belakang} /><Roda x={-0.6} z={-sumbu} r={r} putar={putaran} naik={roda.belakang} />
      <group position={[0, POROS + naik, 0]} rotation={[angguk, 0, 0]}><group position={[0, -POROS, 0]}>
        <mesh geometry={g.bodi} castShadow receiveShadow>{bodi}</mesh>
        <mesh geometry={g.kabin} castShadow receiveShadow>{bodi}</mesh>
        {/* Rongga roda dan kolong */}
        <Kotak pos={[0, 0.36, 0]} uk={[1.06, 0.22, 2.9]} warna="#231f22" kasar={1} />
        {[1, -1].map((m) => <React.Fragment key={m}>
          <mesh geometry={g.kacaA} position={[m * 0.628, 0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>{kaca}</mesh>
          <mesh geometry={g.kacaB} position={[m * 0.628, 0, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>{kaca}</mesh>
          {/* Garis pintu, gagang, lis, spion, lampu */}
          <Kotak pos={[m * 0.712, 0.6, -0.54]} uk={[0.006, 0.6, 0.014]} warna="#7c2a20" /><Kotak pos={[m * 0.712, 0.6, 0.62]} uk={[0.006, 0.6, 0.014]} warna="#7c2a20" />
          <Kotak pos={[m * 0.722, 0.79, -0.4]} uk={[0.022, 0.028, 0.13]} warna="#d8d4c8" kasar={0.4} />
          <Kotak pos={[m * 0.714, 0.52, 0.03]} uk={[0.014, 0.045, 1.3]} warna="#efe8d6" />
          <Kotak pos={[m * 0.74, 0.98, 0.56]} uk={[0.15, 0.1, 0.06]} warna={TINTA} />
          <Kotak pos={[m * 0.56, 0.72, -1.605]} uk={[0.2, 0.2, 0.03]} warna="#efe8d6" /><Kotak pos={[m * 0.56, 0.755, -1.622]} uk={[0.165, 0.09, 0.02]} warna="#b3231d" kasar={0.3} /><Kotak pos={[m * 0.56, 0.665, -1.622]} uk={[0.165, 0.055, 0.02]} warna="#f0a23a" kasar={0.3} />
          <Tabung pos={[m * 0.5, 0.63, 1.6]} r={0.1} t={0.04} rot={[Math.PI / 2, 0, 0]} warna="#fff3cf" kasar={0.3} sisi={24} />
        </React.Fragment>)}
        {miring(-1.49, 0.93, -1.35, 1.37, 1.0, 0.004)}
        {miring(0.83, 0.9, 0.33, 1.36, 1.02, 0.004)}
        {/* Garis bagasi, gagang, plat, bemper, knalpot */}
        <Kotak pos={[0, 0.6, -1.602]} uk={[0.84, 0.012, 0.006]} warna="#7c2a20" />
        <Kotak pos={[0, 0.655, -1.61]} uk={[0.18, 0.035, 0.025]} warna="#d8d4c8" kasar={0.4} />
        <mesh position={[0, 0.5, -1.606]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.38, 0.13]} /><meshStandardMaterial map={g.plat} roughness={0.7} /></mesh>
        <Kotak pos={[0, 0.34, -1.62]} uk={[1.46, 0.12, 0.09]} warna="#d9d3c4" kasar={0.45} /><Kotak pos={[0, 0.34, 1.62]} uk={[1.46, 0.12, 0.09]} warna="#d9d3c4" kasar={0.45} />
        <Tabung pos={[-0.38, 0.22, -1.6]} r={0.03} t={0.16} rot={[Math.PI / 2, 0, 0]} warna="#6b6663" sisi={12} />
        <Tabung pos={[0.52, 1.6, 0.05]} r={0.006} t={0.42} rot={[-0.35, 0, 0]} warna={TINTA} sisi={6} />
      </group></group>
    </group>
  );
};
