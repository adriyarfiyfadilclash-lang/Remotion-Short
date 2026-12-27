// Rumah kampung: dinding berlubang jendela/pintu sungguhan, genteng satu per satu, teras, pagar, dan bekas pakai.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { lampu, useCahaya } from "../../LightingSystem";
import { acak, kanvas, Kotak, NamaTekstur, Tabung, useBahan, useBahanNyata, uvDunia, V3 } from "./bahan";

export type Lubang = { x: number; y: number; l: number; t: number; jenis: "jendela" | "pintu" };

const bentukGenteng = (() => {
  const g = new THREE.PlaneGeometry(0.27, 0.36, 8, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 0.27 + 0.5) * Math.PI * 2) * 0.026 + (p.getY(i) < 0 ? 0.022 : 0));
  g.computeVertexNormals();
  return g;
})();

/** Satu bidang atap dari genteng satuan. Sumbu: lebar = x, turun lereng = -y. */
export const Genteng: React.FC<{ lebar: number; lereng: number; warna: string; benih: number; /** Lebar sisi atas untuk atap limas. */ atas?: number }> = ({ lebar, lereng, warna, benih, atas = lebar }) => {
  const nx = Math.ceil(lebar / 0.245), ny = Math.ceil(lereng / 0.3);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D();
    const dasar = new THREE.Color(warna), lumut = new THREE.Color("#4c4a38"), baru = new THREE.Color("#b8694a");
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const n = i * ny + j, a = acak(n + benih * 77);
      o.position.set((i + 0.5) * 0.245 - (nx * 0.245) / 2, -(j + 0.5) * 0.3, 0.02 + (acak(n * 3 + benih) - 0.5) * 0.012);
      o.rotation.set(0, 0, (acak(n * 5 + benih) - 0.5) * 0.035);
      const setengah = (atas + ((lebar - atas) * (j + 0.5)) / ny) / 2;
      o.scale.setScalar(atas < lebar && Math.abs(o.position.x) > setengah ? 0 : 1);
      o.updateMatrix();
      m.setMatrixAt(n, o.matrix);
      // Lumut berkelompok, bukan titik acak
      const kel = 0.5 + 0.5 * Math.sin(i * 0.31 + benih) * Math.cos(j * 0.42 + benih * 2);
      m.setColorAt(n, dasar.clone().multiplyScalar(0.86 + a * 0.24).lerp(lumut, kel * kel * 0.3).lerp(baru, a > 0.975 ? 0.8 : 0));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [nx, ny, warna, benih, atas, lebar]);
  return <instancedMesh ref={ref} args={[bentukGenteng, undefined, nx * ny]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial roughness={0.88} side={THREE.DoubleSide} /></instancedMesh>;
};

const tirai = (warna: string) => kanvas(128, 128, (c) => {
  for (let x = 0; x < 128; x++) {
    const g = 0.72 + 0.28 * Math.sin(x * 0.42 + Math.sin(x * 0.09) * 2);
    c.fillStyle = warna;
    c.fillRect(x, 0, 1, 128);
    c.fillStyle = `rgba(20,14,10,${(1 - g) * 0.6})`;
    c.fillRect(x, 0, 1, 128);
  }
});

/** Noda dinding: lembap naik dari tanah, rembesan air dari atap dan bawah jendela, cat mengelupas. */
const noda = (benih: number, lebar: number, tinggi: number, lubang: Lubang[]) => {
  const W = 1024, H = 512;
  const t = kanvas(W, H, (c) => {
    const X = (x: number) => ((x + lebar / 2) / lebar) * W, Y = (y: number) => H - (y / tinggi) * H;
    for (let i = 0; i < 90; i++) {
      const x = acak(i + benih) * W, h = 20 + acak(i * 3 + benih) * 80, g = c.createLinearGradient(0, H, 0, H - h);
      g.addColorStop(0, "rgba(58,52,38,.30)"); g.addColorStop(1, "rgba(58,52,38,0)");
      c.fillStyle = g; c.fillRect(x - 40, H - h, 80, h);
    }
    const alir = (x: number, y: number, pjg: number, a: number) => {
      const g = c.createLinearGradient(0, y, 0, y + pjg);
      g.addColorStop(0, `rgba(48,42,34,${a})`); g.addColorStop(1, "rgba(48,42,34,0)");
      c.fillStyle = g; c.fillRect(x, y, 2 + acak(x) * 7, pjg);
    };
    for (let i = 0; i < 46; i++) alir(acak(i * 7 + benih) * W, 0, 30 + acak(i * 2 + benih) * 190, 0.2);
    for (const l of lubang) if (l.jenis === "jendela") for (let i = 0; i < 9; i++) alir(X(l.x - l.l / 2 + acak(i + benih) * l.l), Y(l.y - l.t / 2), 30 + acak(i * 9) * 90, 0.3);
    for (let i = 0; i < 7; i++) {
      const x = acak(i * 11 + benih) * W, y = H - acak(i * 13 + benih) * 170, r = 8 + acak(i * 17) * 22;
      c.beginPath();
      for (let k = 0; k <= 14; k++) { const s = (k / 14) * 6.283, q = r * (0.55 + acak(i * 40 + k) * 0.7); c.lineTo(x + Math.cos(s) * q * 1.3, y + Math.sin(s) * q); }
      c.fillStyle = "rgba(150,138,120,.85)"; c.fill(); c.strokeStyle = "rgba(60,50,40,.4)"; c.lineWidth = 1.5; c.stroke();
    }
  });
  return t;
};

const Jendela: React.FC<{ l: Lubang; benih: number; kusen: string; teralis?: boolean; begadang?: boolean }> = ({ l, benih, kusen, teralis = true, begadang = false }) => {
  const k = useCahaya();
  const n = lampu(k, benih, begadang);
  const kayu = useBahanNyata("wood_cabinet_worn_long", kusen, 0.9);
  const kain = useMemo(() => tirai(["#c9b48c", "#a9b7a4", "#b98a7a", "#d0c7b4"][Math.floor(acak(benih * 3) * 4)]), [benih]);
  const b = 0.07;
  return (
    <group position={[l.x, l.y, 0]}>
      {[[0, l.t / 2, l.l + b * 2, b], [0, -l.t / 2, l.l + b * 2, b], [-l.l / 2, 0, b, l.t], [l.l / 2, 0, b, l.t], [0, 0, b * 0.8, l.t]].map((q, i) => <Kotak key={i} pos={[q[0], q[1], -0.02]} uk={[q[2], q[3], 0.14]} bahan={kayu} warna={kusen} kasar={0.6} />)}
      <Kotak pos={[0, -l.t / 2 - 0.05, 0.07]} uk={[l.l + 0.24, 0.05, 0.2]} warna="#b5ada0" />
      <mesh position={[0, 0, -0.06]}><planeGeometry args={[l.l, l.t]} /><meshPhysicalMaterial color="#8fa3a8" roughness={0.06} metalness={0} transparent opacity={0.28} envMapIntensity={2.2} /></mesh>
      <mesh position={[0, 0, -0.12]}><planeGeometry args={[l.l, l.t]} /><meshStandardMaterial map={kain} color="#a89f92" emissive="#ffb765" emissiveMap={kain} emissiveIntensity={n * 1.5} /></mesh>
      {teralis && Array.from({ length: Math.round(l.l / 0.13) }, (_, i) => <Tabung key={i} pos={[-l.l / 2 + (i + 0.5) * 0.13, 0, 0.05]} r={0.008} t={l.t} sisi={6} warna="#4a4540" logam={0.5} kasar={0.55} />)}
    </group>
  );
};

const Pintu: React.FC<{ l: Lubang; warna: string }> = ({ l, warna }) => {
  const daun = useBahanNyata("wood_cabinet_worn_long", warna, 0.8), kusen = useBahanNyata("wood_cabinet_worn_long", "#5a3d28", 0.7);
  return <group position={[l.x, l.y, 0]}>
    {[[0, l.t / 2, l.l + 0.16], [-l.l / 2, 0, 0], [l.l / 2, 0, 0]].map((q, i) => <Kotak key={i} pos={[q[0], q[1], -0.02]} uk={i ? [0.08, l.t, 0.15] : [q[2], 0.08, 0.15]} bahan={kusen} warna="#5a3d28" kasar={0.6} />)}
    <Kotak pos={[0, 0, -0.08]} uk={[l.l, l.t, 0.05]} bahan={daun} warna={warna} kasar={0.55} />
    {[-0.2, 0.2].flatMap((x) => [-0.55, 0.45].map((y) => <Kotak key={`${x}${y}`} pos={[x, y, -0.045]} uk={[0.27, 0.75, 0.03]} bahan={daun} warna={warna} kasar={0.5} />))}
    <mesh position={[l.l / 2 - 0.09, -0.05, -0.01]} castShadow><sphereGeometry args={[0.032, 12, 10]} /><meshStandardMaterial color="#b8a273" metalness={0.9} roughness={0.3} /></mesh>
  </group>;
};

/** Depan rumah menghadap +z. Lantai teras membentang dari z=0 ke z=teras. */
export const Rumah: React.FC<{
  pos: V3; rotY: number; benih: number; cat: string; lebar?: number; dalam?: number; tinggi?: number; teras?: number;
  dinding?: NamaTekstur; genteng?: string; kusen?: string; pintu?: string; lubang?: Lubang[]; plin?: string; lampuTeras?: boolean; begadang?: boolean;
}> = ({ pos, rotY, benih, cat, lebar = 7, dalam = 6, tinggi = 3, teras = 1.7, dinding = "painted_plaster_wall", genteng = "#9a5238", kusen = "#6b4a30", pintu = "#6e4526", plin = "#7d7468", lampuTeras = true, begadang = true,
  lubang = [{ x: -2, y: 1.6, l: 1.3, t: 1.25, jenis: "jendela" }, { x: 0, y: 1.05, l: 0.88, t: 2.1, jenis: "pintu" }, { x: 2, y: 1.6, l: 1.3, t: 1.25, jenis: "jendela" }] }) => {
  const k = useCahaya();
  const tembok = useBahan(dinding, cat, 2.4, { timbul: 1.3 });
  const retak = useBahanNyata("peeling_painted_wall", cat, 2.6, { timbul: 1.3 });
  const semen = useBahanNyata("concrete_floor_worn_001", plin, 1.5);
  const samping = useBahan("worn_plaster_wall", cat, 3);
  const lantai = useBahan("floor_tiles_06", "#d8c9b8", 1.6, { kasar: 0.55 });
  const kayu = useBahan("wood_planks_grey", "#b39a80", 1.2);
  const depan = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-lebar / 2, 0); s.lineTo(lebar / 2, 0); s.lineTo(lebar / 2, tinggi); s.lineTo(-lebar / 2, tinggi);
    for (const l of lubang) {
      const h = new THREE.Path();
      const [x, y] = [l.x - l.l / 2, l.y - l.t / 2];
      h.moveTo(x, y); h.lineTo(x, y + l.t); h.lineTo(x + l.l, y + l.t); h.lineTo(x + l.l, y);
      s.holes.push(h);
    }
    const badan = uvDunia(new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: false }), benih * 1.3);
    const kulit = new THREE.ShapeGeometry(s);
    const p = kulit.attributes.position, uv = kulit.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / lebar + 0.5, p.getY(i) / tinggi);
    return { badan, kulit };
  }, []);
  const kotor = useMemo(() => noda(benih, lebar, tinggi, lubang), []);
  // Atap pelana: nok sejajar jalan, tepi depan menaungi teras
  const tepi = teras + 0.35, kemiringan = 0.5;
  const nok = -dalam / 2, bawah = tinggi - 0.32;
  const naik = (tepi - nok) * Math.tan(kemiringan), lereng = (tepi - nok) / Math.cos(kemiringan);
  const pelana = useMemo(() => {
    const s = new THREE.Shape();
    const y = (z: number) => bawah + (tepi - Math.abs(z - nok) - nok) * Math.tan(kemiringan) - 0.06;
    s.moveTo(0, 0); s.lineTo(0, y(0)); s.lineTo(nok, y(nok)); s.lineTo(-dalam, y(-dalam)); s.lineTo(-dalam, 0);
    return uvDunia(new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelEnabled: false }), benih);
  }, []);
  const n = lampuTeras ? lampu(k, benih * 2.3) : 0;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={depan.badan} material={dinding === "painted_plaster_wall" && benih % 2 ? retak ?? tembok : tembok} position={[0, 0, -0.15]} castShadow receiveShadow />
      <mesh geometry={depan.kulit} position={[0, 0, 0.004]} receiveShadow><meshStandardMaterial map={kotor} transparent opacity={0.5} depthWrite={false} roughness={0.95} polygonOffset polygonOffsetFactor={-2} /></mesh>
      {[-lebar / 2, lebar / 2 - 0.15].map((x) => <mesh key={x} geometry={pelana} material={samping} position={[x + 0.15, 0, 0]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow />)}
      <Kotak pos={[0, tinggi / 2, -dalam]} uk={[lebar, tinggi, 0.15]} bahan={samping} />
      <Kotak pos={[0, tinggi - 0.02, -dalam / 2]} uk={[lebar - 0.3, 0.05, dalam - 0.2]} warna="#5b5148" />
      {lubang.map((l, i) => l.jenis === "jendela" ? <Jendela key={i} l={l} benih={benih * 5 + i} kusen={kusen} begadang={begadang} /> : <Pintu key={i} l={l} warna={pintu} />)}
      {/* Roster angin di atas pintu dan jendela */}
      {lubang.map((l, i) => <group key={`r${i}`} position={[l.x, l.y + l.t / 2 + 0.24, 0.005]}>{[-0.24, 0, 0.24].map((x) => <group key={x} position={[x, 0, 0]}><Kotak pos={[0, 0, 0]} uk={[0.21, 0.21, 0.03]} warna="#c9bfae" /><Kotak pos={[0, 0, 0.008]} uk={[0.13, 0.13, 0.03]} warna="#2a2521" /><Kotak pos={[0, 0, 0.014]} uk={[0.13, 0.022, 0.03]} rot={[0, 0, 0.78]} warna="#c9bfae" /><Kotak pos={[0, 0, 0.014]} uk={[0.13, 0.022, 0.03]} rot={[0, 0, -0.78]} warna="#c9bfae" /></group>)}</group>)}
      {[-1, 1].map((d) => { const pnt = lubang.find((l) => l.jenis === "pintu"); const [a, b] = pnt ? (d < 0 ? [-lebar / 2, pnt.x - pnt.l / 2 - 0.08] : [pnt.x + pnt.l / 2 + 0.08, lebar / 2]) : d < 0 ? [-lebar / 2, 0] : [0, lebar / 2]; return <Kotak key={d} pos={[(a + b) / 2, 0.28, 0.02]} uk={[b - a, 0.56, 0.05]} bahan={semen} warna={plin} />; })}
      {/* Teras */}
      {teras > 0 && <Kotak pos={[0, 0.08, teras / 2]} uk={[lebar, 0.16, teras]} bahan={lantai} />}
      {teras > 1 && [-lebar / 2 + 0.12, lebar / 2 - 0.12].map((x) => <group key={x}><Kotak pos={[x, 1.42, teras - 0.12]} uk={[0.13, 2.6, 0.13]} bahan={kayu} /><Kotak pos={[x, 0.3, teras - 0.12]} uk={[0.24, 0.34, 0.24]} bahan={semen} warna={plin} /></group>)}
      {teras > 1 && <Kotak pos={[0, 2.68, teras - 0.12]} uk={[lebar, 0.14, 0.1]} bahan={kayu} />}
      {/* Atap */}
      <group position={[0, bawah + naik, nok]}>
        <group rotation={[-(Math.PI / 2 - kemiringan), 0, 0]}><Genteng lebar={lebar + 0.7} lereng={lereng} warna={genteng} benih={benih} /></group>
        <group rotation={[0, Math.PI, 0]}><group rotation={[-(Math.PI / 2 - kemiringan), 0, 0]}><Genteng lebar={lebar + 0.7} lereng={lereng} warna={genteng} benih={benih + 1} /></group></group>
        {Array.from({ length: Math.ceil((lebar + 0.7) / 0.32) }, (_, i) => <mesh key={i} position={[i * 0.32 - lebar / 2 - 0.2, 0.0 + acak(i + benih) * 0.012, 0]} rotation={[0, 0, Math.PI / 2 + (acak(i * 2 + benih) - 0.5) * 0.05]} castShadow receiveShadow><cylinderGeometry args={[0.11, 0.125, 0.36, 10, 1, false]} /><meshStandardMaterial color={acak(i + benih) > 0.6 ? "#6b4535" : "#7e4c38"} roughness={0.9} /></mesh>)}
      </group>
      <Kotak pos={[0, bawah - 0.03, tepi - 0.02]} uk={[lebar + 0.7, 0.17, 0.03]} warna={kusen} />
      {/* Talang dan pipa turun */}
      <mesh position={[0, bawah - 0.02, tepi + 0.06]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.07, 0.07, lebar + 0.7, 10, 1, true, Math.PI, Math.PI]} /><meshStandardMaterial color="#9aa09c" metalness={0.5} roughness={0.5} side={THREE.DoubleSide} /></mesh>
      <Tabung pos={[lebar / 2 + 0.2, bawah / 2, tepi + 0.04]} r={0.04} t={bawah} warna="#b4b6ae" />
      {/* Lampu teras */}
      {lampuTeras && <group position={[-0.75, 2.5, teras * 0.5]}>
        <Tabung pos={[0, 0.12, 0]} r={0.008} t={0.24} warna="#222" sisi={6} />
        <mesh position={[0, -0.05, 0]}><sphereGeometry args={[0.055, 14, 12]} /><meshStandardMaterial color="#efe8d8" emissive="#ffca80" emissiveIntensity={n * 9} /></mesh>
        {n > 0.01 && <pointLight color="#ffb868" intensity={n * 9} distance={8} decay={1.8} position={[0, -0.12, 0]} />}
      </group>}
      {/* Meteran listrik */}
      <group position={[lebar / 2 - 0.45, 2.1, 0.06]}><Kotak pos={[0, 0, 0]} uk={[0.17, 0.25, 0.1]} warna="#d9d8d0" kasar={0.4} /><Kotak pos={[0, 0.04, 0.052]} uk={[0.11, 0.09, 0.01]} warna="#26302c" kasar={0.15} /></group>
    </group>
  );
};

/** Pagar rendah: tembok + besi tegak yang mulai berkarat. Membentang sepanjang x. */
export const Pagar: React.FC<{ pos: V3; rotY: number; pjg: number; warna: string; benih: number }> = ({ pos, rotY, pjg, warna, benih }) => {
  const tembok = useBahan("worn_mossy_plasterwall", "#d8d2c4", 1.8);
  const n = Math.round(pjg / 0.14);
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <Kotak pos={[0, 0.27, 0]} uk={[pjg, 0.54, 0.14]} bahan={tembok} />
      <Kotak pos={[0, 0.56, 0]} uk={[pjg + 0.04, 0.05, 0.19]} warna="#a39c8f" />
      {[-pjg / 2, pjg / 2].map((x) => <group key={x}><Kotak pos={[x, 0.68, 0]} uk={[0.24, 1.36, 0.24]} bahan={tembok} /><Kotak pos={[x, 1.39, 0]} uk={[0.31, 0.07, 0.31]} warna="#a39c8f" /></group>)}
      {[0.72, 1.12].map((y) => <Kotak key={y} pos={[0, y, 0]} uk={[pjg, 0.03, 0.02]} warna={warna} logam={0.4} kasar={0.6} />)}
      {Array.from({ length: n }, (_, i) => { const karat = acak(i * 3 + benih) > 0.72; return <group key={i} position={[(i + 0.5) * (pjg / n) - pjg / 2, 0, 0]} rotation={[0, 0, (acak(i + benih) - 0.5) * 0.02]}><Tabung pos={[0, 0.92, 0]} r={0.009} t={0.72} sisi={6} warna={karat ? "#7a4a2e" : warna} logam={0.4} kasar={0.65} /><mesh position={[0, 1.31, 0]} castShadow><coneGeometry args={[0.02, 0.08, 6]} /><meshStandardMaterial color={karat ? "#7a4a2e" : warna} metalness={0.4} roughness={0.6} /></mesh></group>; })}
    </group>
  );
};
