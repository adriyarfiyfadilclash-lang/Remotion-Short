// Masjid kampung kecil beratap tumpang, air selokan yang bisa meluap, sampah penyumbat, sandal, dan karung.
import React, { useMemo } from "react";
import * as THREE from "three";
import { lampu, useCahaya } from "../../LightingSystem";
import { Air, DASAR_SELOKAN } from "../../WorldSystem";
import { MASJID, Pasang, SUMBATAN, UNDAK_Z } from "../sandalTempat";
import { acak, Kabel, kanvas, Kotak, Tabung, useBahan, useBahanNyata, uvDunia, V3 } from "./bahan";
import { Genteng } from "./rumah";

const PUTIH = "#efe9d9", HIJAU = "#2f7a5a", TUA = "#235a44";

/** Lengkung runcing sederhana: dipakai pintu, jendela, dan antartiang. */
const lengkung = (p: THREE.Path, x: number, y0: number, l: number, tegak: number, puncak: number) => {
  p.moveTo(x - l / 2, y0); p.lineTo(x - l / 2, y0 + tegak);
  p.quadraticCurveTo(x - l / 2, y0 + tegak + puncak * 0.75, x, y0 + tegak + puncak);
  p.quadraticCurveTo(x + l / 2, y0 + tegak + puncak * 0.75, x + l / 2, y0 + tegak); p.lineTo(x + l / 2, y0); p.closePath();
};

const papanNama = () => kanvas(1024, 256, (c) => {
  c.fillStyle = TUA; c.fillRect(0, 0, 1024, 256); c.strokeStyle = "#e6c35a"; c.lineWidth = 12; c.strokeRect(16, 16, 992, 224);
  c.textAlign = "center"; c.fillStyle = "#fbf5e2"; c.font = "900 104px Arial, sans-serif"; c.fillText("MASJID AL-IKHLAS", 512, 138);
  c.fillStyle = "#e6c35a"; c.font = "700 48px Arial, sans-serif"; c.fillText("RT 04 / RW 02", 512, 204);
});
const papanBatas = () => kanvas(512, 150, (c) => { c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, 512, 150); c.strokeStyle = HIJAU; c.lineWidth = 12; c.strokeRect(8, 8, 496, 134); c.fillStyle = HIJAU; c.textAlign = "center"; c.font = "900 66px Arial, sans-serif"; c.fillText("BATAS SUCI", 256, 98); });

/** Empat bidang atap limas terpotong. `d` = panjang sumbu z. */
const Limas: React.FC<{ y: number; bawah: [number, number]; atas: [number, number]; naik: number; benih: number; warna: string }> = ({ y, bawah, atas, naik, benih, warna }) => {
  const sisi = [0, 1, 2, 3].map((i) => {
    const lebar = bawah[i % 2], lebarAtas = atas[i % 2], jauh = bawah[1 - (i % 2)] / 2, dekat = atas[1 - (i % 2)] / 2, lari = jauh - dekat;
    return { i, lebar, lebarAtas, dekat, k: Math.atan2(naik, lari), lereng: Math.hypot(naik, lari) };
  });
  const sudut = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  return (
    <group position={[0, y, 0]}>
      {sisi.map((s) => <group key={s.i} rotation={[0, (s.i * Math.PI) / 2, 0]}><group position={[0, naik, s.dekat]} rotation={[-(Math.PI / 2 - s.k), 0, 0]}><Genteng lebar={s.lebar} atas={Math.max(0.05, s.lebarAtas)} lereng={s.lereng} warna={warna} benih={benih + s.i} /></group></group>)}
      {/* Alas gelap di bawah genteng supaya tidak tembus pandang */}
      <mesh position={[0, naik / 2 - 0.09, 0]} rotation={[0, Math.PI / 4, 0]} scale={[bawah[0] / Math.SQRT2, 1, bawah[1] / Math.SQRT2]} castShadow visible={Math.abs(bawah[0] - bawah[1]) < 0.01}><cylinderGeometry args={[atas[0] / bawah[0], 1, naik, 4]} /><meshStandardMaterial color="#5a3a2c" roughness={1} /></mesh>
      {sudut.map(([a, b], i) => {
        const p = new THREE.Vector3((a * bawah[0]) / 2, 0.02, (b * bawah[1]) / 2), q = new THREE.Vector3((a * atas[0]) / 2, naik + 0.04, (b * atas[1]) / 2), arah = q.clone().sub(p);
        const rot = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), arah.clone().normalize()));
        return <mesh key={i} position={p.clone().lerp(q, 0.5)} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[0.09, 0.1, arah.length(), 10]} /><meshStandardMaterial color="#7e4c38" roughness={0.9} /></mesh>;
      })}
    </group>
  );
};

/** Muka masjid ke +z. Lantai: teras z 0..1,55 setinggi 0,16; undakan 0,6 m setinggi 0,08 tempat melepas sandal. */
export const Masjid: React.FC<{ pos: V3; rotY: number }> = ({ pos, rotY }) => {
  const { lebar: L, dalam: D, teras: T, undak: U } = MASJID, H = 3.05;
  const cahaya = useCahaya();
  const tembok = useBahan("painted_plaster_wall", PUTIH, 2.4);
  const lantai = useBahan("floor_tiles_06", "#e3ddcc", 1.3, { kasar: 0.5 });
  const undakan = useBahan("concrete_floor_worn_001", "#b9b2a2", 1.6);
  const hijau = useBahanNyata("painted_concrete", HIJAU, 1.7), tua = useBahanNyata("painted_concrete", TUA, 1.3), kayu = useBahanNyata("wood_cabinet_worn_long", "#6d452a", 0.9, { kasar: 0.8 });
  const n = lampu(cahaya, 3.7, true);
  const g = useMemo(() => {
    const depan = new THREE.Shape(); depan.moveTo(-L / 2, 0); depan.lineTo(L / 2, 0); depan.lineTo(L / 2, H); depan.lineTo(-L / 2, H); depan.closePath();
    const pintu = new THREE.Path(); lengkung(pintu, 0, 0.16, 1.5, 1.75, 0.5); depan.holes.push(pintu);
    for (const x of [-2.1, 2.1]) { const j = new THREE.Path(); lengkung(j, x, 0.75, 1.15, 1.15, 0.42); depan.holes.push(j); }
    // Deretan lengkung antartiang di tepi teras
    const muka = new THREE.Shape(); muka.moveTo(-L / 2, 0); muka.lineTo(L / 2, 0); muka.lineTo(L / 2, H - 0.12); muka.lineTo(-L / 2, H - 0.12); muka.closePath();
    const bentang = (L - 0.2) / 3;
    for (const i of [-1, 0, 1]) { const h = new THREE.Path(); lengkung(h, i * bentang, 0.001, bentang - 0.24, 2.0, 0.55); muka.holes.push(h); }
    const tebal = (s: THREE.Shape, d: number) => uvDunia(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }), 2.1);
    const tepi = (x: number, y: number, l: number, t: number, p: number) => { const a = new THREE.Shape(), b = new THREE.Path(); lengkung(a, x, y, l + 0.16, t, p + 0.1); lengkung(b, x, y + 0.001, l, t, p); a.holes.push(b); return uvDunia(new THREE.ExtrudeGeometry(a, { depth: 0.05, bevelEnabled: false, curveSegments: 14 }), x); };
    const bulan = new THREE.Shape(); bulan.absarc(0, 0, 0.13, 0.75, Math.PI * 2 - 0.75, false); bulan.absarc(0.055, 0, 0.1, Math.PI * 2 - 1.05, 1.05, true);
    return { depan: tebal(depan, 0.15), muka: tebal(muka, 0.16), kusen: [tepi(0, 0.16, 1.5, 1.75, 0.5), tepi(-2.1, 0.75, 1.15, 1.15, 0.42), tepi(2.1, 0.75, 1.15, 1.15, 0.42)], bulan: new THREE.ExtrudeGeometry(bulan, { depth: 0.03, bevelEnabled: false }), nama: papanNama(), batas: papanBatas(),
      kubah: new THREE.LatheGeometry([[0.42, 0], [0.5, 0.12], [0.52, 0.26], [0.46, 0.44], [0.32, 0.6], [0.14, 0.72], [0.05, 0.84], [0.001, 0.9]].map(([r, y]) => new THREE.Vector2(r, y)), 28) };
  }, []);
  // Atap bawah menaungi badan dan teras; atap atas berdiri di atas leher berventilasi
  const zc = (T + 0.35 - (D + 0.35)) / 2, W = L + 0.9, P = D + T + 0.7;
  return (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh geometry={g.depan} material={tembok} position={[0, 0, -0.15]} castShadow receiveShadow />
      {[-1, 1].map((d) => <Kotak key={d} pos={[d * (L / 2 - 0.075), H / 2, -D / 2]} uk={[0.15, H, D]} bahan={tembok} />)}
      <Kotak pos={[0, H / 2, -D]} uk={[L, H, 0.15]} bahan={tembok} />
      <Kotak pos={[0, H, -D / 2]} uk={[L, 0.06, D]} warna="#e8e0cc" />
      {/* Lantai dalam, sajadah panjang, mihrab */}
      <Kotak pos={[0, 0.08, -D / 2]} uk={[L - 0.2, 0.16, D - 0.1]} bahan={lantai} />
      {[-1.3, -2.5, -3.7, -4.9].map((z) => <React.Fragment key={z}><Kotak pos={[0, 0.17, z]} uk={[L - 0.7, 0.02, 1.02]} warna="#2f7f62" kasar={1} /><Kotak pos={[0, 0.182, z - 0.44]} uk={[L - 0.7, 0.005, 0.07]} warna="#d9b45a" kasar={1} /></React.Fragment>)}
      <Kotak pos={[0, 1.2, -D + 0.1]} uk={[1.5, 2.1, 0.06]} warna={TUA} bahan={tua} /><Kotak pos={[0, 1.1, -D + 0.14]} uk={[1.1, 1.85, 0.04]} warna="#dfe8d8" />
      {g.kusen.map((q, i) => <mesh key={i} geometry={q} position={[0, 0, -0.02]} material={hijau} castShadow receiveShadow>{!hijau && <meshStandardMaterial color={HIJAU} roughness={0.6} />}</mesh>)}
      {[-2.1, 2.1].flatMap((x) => [-0.36, -0.12, 0.12, 0.36].map((d) => <Tabung key={`${x}${d}`} pos={[x + d, 1.45, -0.08]} r={0.012} t={1.4} sisi={6} warna={TUA} bahan={tua} />))}
      {/* Daun pintu terbuka ke dalam */}
      {[-1, 1].map((d) => <Kotak key={d} pos={[d * 0.76, 1.03, -0.5]} uk={[0.05, 1.74, 0.7]} warna="#7a5233" bahan={kayu} kasar={0.6} />)}
      {/* Teras, undakan, batas suci */}
      <Kotak pos={[0, 0.08, T / 2]} uk={[L, 0.16, T]} bahan={lantai} />
      <Kotak pos={[0, 0.02, T + U / 2]} uk={[UNDAK_Z * 2, 0.12, U]} bahan={undakan} />
      <Kotak pos={[0, 0.1, T + 0.012]} uk={[L, 0.13, 0.03]} warna={HIJAU} bahan={hijau} />
      <group position={[2.3, 0.16, T - 0.42]}><Kotak pos={[0, 0.27, 0]} uk={[0.46, 0.15, 0.025]} warna={HIJAU} bahan={hijau} /><mesh position={[0, 0.27, 0.014]}><planeGeometry args={[0.44, 0.13]} /><meshStandardMaterial map={g.batas} roughness={0.7} /></mesh>{[-0.17, 0.17].map((x) => <Kotak key={x} pos={[x, 0.1, 0]} uk={[0.025, 0.2, 0.025]} warna="#5b5753" />)}</group>
      {/* Muka teras berlengkung */}
      <mesh geometry={g.muka} material={tembok} position={[0, 0.16, T - 0.2]} castShadow receiveShadow />
      {[-1.5, -0.5, 0.5, 1.5].map((i) => <Kotak key={i} pos={[i * ((L - 0.2) / 3) * 1.0, 0.36, T - 0.12]} uk={[0.3, 0.4, 0.24]} warna={HIJAU} bahan={hijau} />)}
      <mesh position={[0, 2.88, T + 0.0]} castShadow><planeGeometry args={[2.3, 0.56]} /><meshStandardMaterial map={g.nama} roughness={0.6} side={THREE.DoubleSide} /></mesh>
      {/* Plin, atap tumpang, kubah */}
      <Kotak pos={[0, 0.42, 0.02]} uk={[L, 0.06, 0.04]} warna={HIJAU} bahan={hijau} />
      <group position={[0, 0, zc]}>
        <Limas y={H - 0.02} bawah={[W, P]} atas={[3.3, 3.6]} naik={1.35} benih={21} warna="#8f523a" />
        <Kotak pos={[0, H + 1.55, 0]} uk={[2.9, 0.6, 3.2]} bahan={tembok} />
        {[0, 1, 2, 3].flatMap((s) => [-0.9, -0.3, 0.3, 0.9].map((x) => <group key={`${s}${x}`} rotation={[0, (s * Math.PI) / 2, 0]}><Kotak pos={[x, H + 1.6, (s % 2 ? 1.45 : 1.6) + 0.005]} uk={[0.36, 0.26, 0.03]} warna={TUA} bahan={tua} /></group>))}
        <Limas y={H + 1.72} bawah={[4.0, 4.0]} atas={[0.7, 0.7]} naik={1.3} benih={31} warna="#95573d" />
        <group position={[0, H + 2.98, 0]}>
          <Tabung pos={[0, 0.06, 0]} r={0.5} t={0.18} warna={PUTIH} sisi={24} />
          <mesh geometry={g.kubah} position={[0, 0.14, 0]} castShadow><meshStandardMaterial color="#4a9a78" roughness={0.35} metalness={0.2} /></mesh>
          <Tabung pos={[0, 1.16, 0]} r={0.018} t={0.36} warna="#d9b45a" sisi={8} />
          <mesh geometry={g.bulan} position={[0, 1.44, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><meshStandardMaterial color="#e6c35a" roughness={0.35} metalness={0.3} /></mesh>
        </group>
      </group>
      {/* Pengeras suara */}
      <group position={[-L / 2 + 0.25, 0, T + 0.1]}>
        <Tabung pos={[0, 2.7, 0]} r={0.035} t={5.4} warna="#8c8f8a" sisi={10} />
        {[-0.7, 0.7].map((a) => <group key={a} position={[0, 5.2, 0]} rotation={[0, a, 0]}><mesh position={[0, 0, 0.24]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.2, 0.05, 0.34, 20, 1, true]} /><meshStandardMaterial color="#c9ccc4" roughness={0.5} side={THREE.DoubleSide} /></mesh></group>)}
        <Kabel a={[0, 5.1, 0]} b={[1.3, H + 0.1, -1]} turun={0.25} r={0.01} />
      </group>
      {/* Bedug di sudut teras */}
      <group position={[-2.45, 0.16, 0.5]}>{[-0.28, 0.28].map((x) => <Kotak key={x} pos={[x, 0.24, 0]} uk={[0.07, 0.48, 0.5]} warna="#5a3d28" bahan={kayu} />)}<Tabung pos={[0, 0.68, 0]} r={0.3} t={0.8} rot={[0, 0, Math.PI / 2]} warna="#8a4a2c" bahan={kayu} sisi={24} />{[-0.405, 0.405].map((x) => <Tabung key={x} pos={[x, 0.68, 0]} r={0.28} t={0.02} rot={[0, 0, Math.PI / 2]} warna="#e6d6b0" sisi={24} />)}</group>
      {/* Keran wudu di dinding samping depan */}
      <group position={[L / 2 + 0.02, 0, -1.6]}><Kotak pos={[0.25, 0.05, 0]} uk={[0.5, 0.1, 2.2]} bahan={undakan} />{[-0.7, 0, 0.7].map((z) => <group key={z} position={[0.07, 0.85, z]}><Tabung pos={[0.03, 0, 0]} r={0.016} t={0.12} rot={[0, 0, Math.PI / 2]} warna="#c9ccc4" logam={0.4} sisi={8} /><Tabung pos={[0.09, -0.035, 0]} r={0.014} t={0.07} warna="#c9ccc4" logam={0.4} sisi={8} /></group>)}</group>
      {/* Lampu dalam dan teras */}
      {n > 0.01 && <><pointLight position={[0, 2.6, -2.4]} color="#fff0cf" intensity={n * 12} distance={9} decay={1.7} /><pointLight position={[0, 2.5, 0.8]} color="#ffdca0" intensity={n * 6} distance={6} decay={1.8} /></>}
    </group>
  );
};

/** Permukaan air: mengalir di selokan, dan melebar ke jalan serta halaman bila lebih tinggi dari bibirnya. */
export const AirSelokan: React.FC<{ air: Air }> = ({ air }) => {
  const { g, t } = useMemo(() => ({
    g: new THREE.PlaneGeometry(4.72, 34, 24, 170).rotateX(-Math.PI / 2).translate(-0.76, 0, -9),
    t: (() => { const k = kanvas(256, 512, (c) => {
      c.fillStyle = "#8b7a55"; c.fillRect(0, 0, 256, 512);
      for (let i = 0; i < 60; i++) { const x = acak(i) * 256, y = acak(i * 3 + 1) * 512, p = 30 + acak(i * 7) * 90; for (const d of [-512, 0, 512]) { c.strokeStyle = i % 3 ? "rgba(196,180,138,.55)" : "rgba(92,78,50,.5)"; c.lineWidth = 2 + acak(i * 5) * 5; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + d); c.quadraticCurveTo(x + 14 * (acak(i * 11) - 0.5), y + d + p / 2, x, y + d + p); c.stroke(); } }
    }); k.wrapS = k.wrapT = THREE.RepeatWrapping; return k; })(),
  }), []);
  // Di hulu sumbatan air tertahan; melewati sumbatan ia turun lagi ke dasar selokan
  const p = g.attributes.position as THREE.BufferAttribute, uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), hilir = THREE.MathUtils.smoothstep(z, SUMBATAN[2] - 0.8, SUMBATAN[2] + 0.1), hulu = 1 - THREE.MathUtils.smoothstep(z, 5, 7.5);
    const riak = 0.004 * Math.sin(z * 9 + air.jarak * 9) + 0.003 * Math.sin(x * 13 + z * 4 + air.jarak * 6);
    const tertahan = Math.min(air.y, air.y * hulu - 0.12 * (1 - hulu));
    // Jalan sedikit cembung: luapan melebar di sisi selokan dan menipis sebelum tengah jalan, tepinya berkelok
    const tepi = 0.2 * THREE.MathUtils.smoothstep(x + 0.09 * Math.sin(z * 1.7) + 0.05 * Math.sin(z * 4.3 + 1), -1.5, -0.35);
    p.setY(i, DASAR_SELOKAN + 0.1 + (tertahan - DASAR_SELOKAN - 0.1) * hilir + riak - tepi);
    uv.setXY(i, x / 0.9, (z + air.jarak) / 1.8);
  }
  p.needsUpdate = uv.needsUpdate = true;
  g.computeVertexNormals();
  return <mesh geometry={g} receiveShadow frustumCulled={false}><meshStandardMaterial map={t} roughness={0.14} transparent opacity={0.93} userData={{ air: true }} /></mesh>;
};

/** Tumpukan sampah di mulut pelat beton. `sisa` 1 penuh, 0 bersih; yang paling atas terambil lebih dulu. */
export const Sumbatan: React.FC<{ pos: V3; sisa: number }> = ({ pos, sisa }) => {
  const isi = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ i, p: [(acak(i) - 0.5) * 0.26, -0.12 + (i / 26) * 0.3, (acak(i * 3) - 0.5) * 0.5 + 0.1] as V3, r: [acak(i * 5) * 3, acak(i * 7) * 6, acak(i * 9) * 3] as V3 })), []);
  return (
    <group position={pos}>
      {isi.filter((q) => q.i < sisa * 26).map(({ i, p, r }) => <group key={i} position={p} rotation={r}>
        {i % 4 === 0 ? <><Tabung pos={[0, 0, 0]} r={0.035} t={0.17} warna={["#8fc0cc", "#6fae7c"][(i / 4) % 2]} kasar={0.3} /><Tabung pos={[0, 0.11, 0]} r={0.016} t={0.05} warna="#d8472f" /></>
          : i % 4 === 1 ? <mesh scale={[0.12, 0.07, 0.1]} castShadow receiveShadow><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={["#d9d5c8", "#2b2a30", "#c9423a"][i % 3]} roughness={0.6} flatShading /></mesh>
            : i % 4 === 2 ? <Tabung pos={[0, 0, 0]} r={0.012} t={0.42} warna="#5d4530" sisi={6} /> : <Kotak pos={[0, 0, 0]} uk={[0.13, 0.012, 0.09]} warna={["#7a7a3a", "#8a5c36", "#b08a4a"][i % 3]} />}
      </group>)}
    </group>
  );
};

const solSandal = (() => {
  const s = new THREE.Shape(); // jari kaki ke +y
  s.moveTo(0.012, -0.12); s.bezierCurveTo(0.042, -0.12, 0.034, -0.03, 0.04, 0.04); s.bezierCurveTo(0.048, 0.1, 0.02, 0.122, -0.008, 0.12); s.bezierCurveTo(-0.045, 0.115, -0.042, 0.05, -0.034, 0); s.bezierCurveTo(-0.03, -0.04, -0.034, -0.12, 0.012, -0.12);
  return (t: number) => new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 8 }).rotateX(Math.PI / 2).translate(0, t, 0).rotateY(Math.PI);
})();
const SOL = { jepit: solSandal(0.018), selop: solSandal(0.024), gunung: solSandal(0.03) };
const taliJepit = [-1, 1].map((d) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.016, 0.07), new THREE.Vector3(d * 0.02, 0.055, 0.045), new THREE.Vector3(d * 0.037, 0.016, -0.02)), 10, 0.006, 6));
const pita = (z: number, l: number, t: number) => new THREE.CylinderGeometry(0.043, 0.043, l, 14, 1, true, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI).scale(1, t, 1).translate(0, 0.02, z);
const PITA = { selop: [pita(0.035, 0.09, -0.9)], gunung: [pita(0.06, 0.03, -0.8), pita(-0.045, 0.03, -1)] };

/** Satu sandal. `arah` 0 = jari menghadap +z. */
export const Sandal: React.FC<{ jenis: Pasang; sisi: "kiri" | "kanan"; pos: V3; rot?: V3; arah?: number }> = ({ jenis, sisi, pos, arah = 0, rot }) => (
  <group position={pos} rotation={rot ?? [0, arah, 0]} scale={[sisi === "kiri" ? jenis.ukuran : -jenis.ukuran, jenis.ukuran, jenis.ukuran]}>
    <mesh geometry={SOL[jenis.jenis]} castShadow receiveShadow><meshStandardMaterial userData={{ bergerak: true }} color={jenis.warna} roughness={0.8} side={THREE.DoubleSide} /></mesh>
    {(jenis.jenis === "jepit" ? taliJepit : PITA[jenis.jenis]).map((q, i) => <mesh key={i} geometry={q} castShadow><meshStandardMaterial userData={{ bergerak: true }} color={jenis.tali} roughness={0.7} side={THREE.DoubleSide} /></mesh>)}
  </group>
);

/** Karung beras bekas. `isi` 0 kempis di tanah, 1 penuh. Titik asal di alasnya; mulut karung di atas. */
export const Karung: React.FC<{ pos: V3; isi: number; rot?: V3; skala?: number }> = ({ pos, isi, rot, skala = 1 }) => {
  const kain = useMemo(() => { const t = kanvas(512, 256, (c) => { c.fillStyle = "#e6decb"; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 512; i += 8) { c.fillStyle = `rgba(120,105,80,${0.06 + 0.06 * ((i / 8) % 2)})`; c.fillRect(i, 0, 4, 256); } for (let i = 0; i < 256; i += 8) { c.fillStyle = "rgba(120,105,80,.08)"; c.fillRect(0, i, 512, 4); } c.fillStyle = HIJAU; for (const x of [40, 60, 296, 316]) c.fillRect(x, 0, 8, 256); c.font = "900 54px Arial, sans-serif"; c.fillStyle = "#c9423a"; c.textAlign = "center"; c.fillText("BERAS", 180, 130); c.fillText("BERAS", 436, 130); }); t.wrapS = THREE.RepeatWrapping; return t; }, []);
  const g = useMemo(() => {
    const T = 0.16 + 0.62 * Math.min(1, isi * 1.6), R = 0.2 + 0.1 * isi;
    const q = new THREE.CylinderGeometry(1, 1, 1, 36, 14, true);
    const p = q.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i));
      const perut = y < 0.1 ? 0.78 + y * 2.2 : y < 0.78 ? 1 : 1 - (y - 0.78) * 1.9 * isi;
      const lekuk = 1 + 0.05 * Math.sin(a * 5 + y * 7) + 0.045 * Math.sin(a * 9 - y * 11) * (0.6 + isi);
      p.setXYZ(i, Math.cos(a) * R * perut * lekuk, y * T + 0.012 * Math.sin(a * 6) * y, Math.sin(a) * R * (0.7 + 0.25 * isi) * perut * lekuk);
    }
    q.computeVertexNormals();
    return { q, T, R };
  }, [isi]);
  return (
    <group position={pos} rotation={rot} scale={skala}>
      <mesh geometry={g.q} castShadow receiveShadow><meshStandardMaterial userData={{ bergerak: true }} map={kain} roughness={0.95} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><circleGeometry args={[g.R * 0.8, 24]} /><meshStandardMaterial color="#b9ae95" side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** Genangan tipis yang tertinggal di lantai setelah air surut: petunjuk untuk penonton jeli. */
export const LantaiBasah: React.FC<{ pos: V3; uk: [number, number]; benih?: number; kuat?: number }> = ({ pos, uk, benih = 1, kuat = 1 }) => {
  const g = useMemo(() => { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, r = 0.42 + 0.05 * Math.sin(a * 3 + benih) + 0.035 * Math.sin(a * 7 + benih * 2); const x = Math.cos(a) * r * uk[0], y = Math.sin(a) * r * uk[1]; if (i) s.lineTo(x, y); else s.moveTo(x, y); } return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); }, [uk[0], uk[1], benih]);
  return <mesh geometry={g} position={pos} receiveShadow><meshStandardMaterial color="#5d6a6e" roughness={0.05} transparent opacity={0.5 * kuat} depthWrite={false} polygonOffset polygonOffsetFactor={-2} /></mesh>;
};
