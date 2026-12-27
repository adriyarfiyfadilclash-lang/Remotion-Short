// Tanaman khas kampung: mangga, pisang, kelapa. Bentuknya dibangun dari benih, bukan bola hijau.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useCurrentFrame } from "remotion";
import * as THREE from "three";
import { useCahaya } from "../../LightingSystem";
import { acak, kanvas, V3 } from "./bahan";

/** Daun tipis tembus cahaya: sisi belakang ikut terang ketika matahari di baliknya. */
const useBahanDaun = (warna: string, tembus = 0.5, map: THREE.Texture | null = null, jenis: "helai" | "tajuk" = "helai") => {
  const k = useCahaya();
  const b = useMemo(() => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8, map, emissiveMap: map, userData: { daun: jenis } }), []);
  b.color.set(warna);
  b.emissive.set(warna).multiplyScalar(0.05 * tembus * k.utama.kuat);
  return b;
};

const daunMangga = (() => {
  // Lembar runcing yang sedikit terlipat di tulang tengah
  const g = new THREE.BufferGeometry();
  const v = [0, 0, 0, 0.17, 0.05, 0.45, 0, -0.02, 0.5, 0, 0, 0, 0, -0.02, 0.5, -0.17, 0.05, 0.45, 0.17, 0.05, 0.45, 0, -0.16, 1.15, 0, -0.02, 0.5, -0.17, 0.05, 0.45, 0, -0.02, 0.5, 0, -0.16, 1.15];
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(v), 3));
  g.computeVertexNormals();
  return g;
})();

export const Mangga: React.FC<{ pos: V3; s?: number; benih?: number; daun?: number; warna?: string }> = ({ pos, s = 1, benih = 1, daun = 15000, warna = "#6f9142" }) => {
  const f = useCurrentFrame() / 30;
  const ref = useRef<THREE.InstancedMesh>(null);
  const bahan = useBahanDaun(warna, 0.5, null, "tajuk");
  const isi = useRef<THREE.InstancedMesh>(null);
  const bentuk = useMemo(() => daunMangga.clone(), []);
  const gumpal = useMemo(() => new THREE.IcosahedronGeometry(1, 3), []);
  const { batang, ujung } = useMemo(() => {
    const cabang: THREE.BufferGeometry[] = [];
    const ujungnya: THREE.Vector3[] = [];
    let n = benih * 100;
    const tumbuh = (a: THREE.Vector3, arah: THREE.Vector3, pjg: number, r: number, tingkat: number) => {
      const tengah = a.clone().addScaledVector(arah, pjg * 0.5).add(new THREE.Vector3(acak(n++) - 0.5, 0, acak(n++) - 0.5).multiplyScalar(pjg * 0.2));
      const b = a.clone().addScaledVector(arah, pjg);
      cabang.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, tengah, b]), 6, r, 7));
      if (tingkat >= 2) ujungnya.push(b, tengah.clone().lerp(b, 0.4));
      if (tingkat === 3) return;
      const jml = tingkat === 0 ? 5 : 3;
      for (let i = 0; i < jml; i++) {
        const s1 = (i / jml) * 6.283 + acak(n++) * 1.4;
        const buka = 0.5 + acak(n++) * 0.55;
        const d = arah.clone().multiplyScalar(0.75).add(new THREE.Vector3(Math.cos(s1) * buka, 0.28, Math.sin(s1) * buka)).normalize();
        tumbuh(b, d, pjg * (0.62 + acak(n++) * 0.2), r * 0.58, tingkat + 1);
      }
    };
    tumbuh(new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.05, 1, 0.03).normalize(), 2.3, 0.17, 0);
    return { batang: cabang, ujung: ujungnya };
  }, [benih]);
  useLayoutEffect(() => {
    const m = ref.current!;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const arah = new Float32Array(daun * 3);
    for (let i = 0; i < daun; i++) {
      const u = ujung[Math.floor(acak(i * 3 + benih) * ujung.length)];
      const a = acak(i * 7.3 + benih) * 6.283, t = Math.acos(2 * acak(i * 5.1 + 2) - 1), r = 0.44 + 0.17 * acak(i * 2.7 + 9);
      o.position.set(u.x + r * Math.sin(t) * Math.cos(a), u.y + r * Math.cos(t) * 0.75, u.z + r * Math.sin(t) * Math.sin(a));
      arah.set([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], i * 3);
      o.rotation.set((t - 1.45) * 0.75 + (acak(i * 1.7) - 0.3) * 0.7, Math.PI / 2 - a, (acak(i * 1.3) - 0.5) * 0.9, "YXZ");
      o.scale.setScalar(0.21 + acak(i * 4.4) * 0.12);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      const v = acak(i * 9.1);
      m.setColorAt(i, c.setHSL(0, 0, 0.7 + v * 0.3).lerp(new THREE.Color(v > 0.95 ? "#c8a24a" : "#ffffff"), 0.4));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    bentuk.setAttribute("arahTajuk", new THREE.InstancedBufferAttribute(arah, 3));
    const g = isi.current!;
    ujung.forEach((u, i) => { o.position.copy(u); o.rotation.set(0, i, 0); o.scale.set(0.5, 0.39, 0.5); o.updateMatrix(); g.setMatrixAt(i, o.matrix); g.setColorAt(i, c.setScalar(0.7 + acak(i + benih) * 0.16)); });
    g.instanceMatrix.needsUpdate = true;
    if (g.instanceColor) g.instanceColor.needsUpdate = true;
  }, [ujung, daun, benih, bentuk]);
  const dalam = useBahanDaun(warna, 0.4);
  dalam.userData.isiTajuk = true;
  return (
    <group position={pos} scale={s} rotation={[Math.sin(f * 0.9 + benih) * 0.006, benih, Math.sin(f * 1.1 + pos[0]) * 0.009]}>
      {batang.map((g, i) => <mesh key={i} geometry={g} castShadow receiveShadow><meshStandardMaterial color="#6f6253" roughness={0.95} /></mesh>)}
      <instancedMesh ref={ref} args={[bentuk, bahan, daun]} castShadow receiveShadow frustumCulled={false} />
      <instancedMesh ref={isi} args={[gumpal, dalam, ujung.length]} castShadow receiveShadow frustumCulled={false} />
    </group>
  );
};

const bilah = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([-0.035, 0, 0, 0.035, 0, 0, 0.025, 0.5, 0.06, -0.035, 0, 0, 0.025, 0.5, 0.06, -0.025, 0.5, 0.06, -0.025, 0.5, 0.06, 0.025, 0.5, 0.06, 0, 1, 0.32], 3));
  // Normal ke atas supaya rumput menerima cahaya seperti tanah di bawahnya
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 9 }, () => [0, 0.92, 0.39]).flat(), 3));
  return g;
})();

/** Rumpun rumput liar di celah beton dan tepi jalan. Tiap rumpun: x, z, besar. */
export const Rumput: React.FC<{ rumpun: V3[]; per?: number }> = ({ rumpun, per = 15 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const bahan = useBahanDaun("#8aa050", 0.5);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), c = new THREE.Color();
    rumpun.forEach(([x, z, s], i) => {
      for (let j = 0; j < per; j++) {
        const n = i * per + j, a = acak(n * 3) * 6.283, r = Math.sqrt(acak(n * 7)) * 0.09 * s;
        o.position.set(x + Math.cos(a) * r * 0.6, 0.01, z + Math.sin(a) * r * 1.8);
        o.rotation.set((acak(n * 5) - 0.2) * 0.6, a, 0, "YXZ");
        const t = (0.07 + acak(n * 11) * 0.15) * s;
        o.scale.set(0.3 + s * 0.1, t, t);
        o.updateMatrix(); m.setMatrixAt(n, o.matrix);
        m.setColorAt(n, c.set(acak(n * 13) > 0.8 ? "#e0c58e" : "#ffffff").multiplyScalar(0.65 + acak(n * 17) * 0.4));
      }
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [rumpun, per]);
  return <instancedMesh ref={ref} args={[bilah, bahan, rumpun.length * per]} castShadow receiveShadow frustumCulled={false} />;
};

/** Helai panjang melengkung (pisang, kelapa). `robek` membuat tepinya terbelah. */
const helai = (pjg: number, lebar: number, jatuh: number, robek: number, benih: number) => {
  const n = 40;
  const p: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = pjg * (t - jatuh * 0.22 * t * t * t);
    const y = pjg * (0.62 * t - jatuh * t * t);
    const l = lebar * Math.pow(Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.96)), 0.5);
    for (const sisi of [-1, 1]) {
      const sobek = acak(benih * 31 + i * 2 + sisi) < robek ? 0.25 + acak(i + benih) * 0.3 : 1;
      p.push(x, y - 0.35 * l * (1 + acak(i * 3 + benih + sisi) * robek), sisi * l * sobek);
    }
    p.push(x, y, 0);
    if (i < n) { const a = i * 3; idx.push(a, a + 2, a + 3, a + 3, a + 2, a + 5, a + 2, a + 1, a + 5, a + 5, a + 1, a + 4); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(p.flatMap((_, i) => (i % 3 ? [] : [Math.floor(i / 9) / n, (i / 3) % 3 === 0 ? 0 : (i / 3) % 3 === 1 ? 1 : 0.5])), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

/** Tulang tengah pucat, urat menyilang, dan tepi yang mulai cokelat. */
const uratPisang = kanvas(1024, 128, (c) => {
  c.fillStyle = "#cfd2bd"; c.fillRect(0, 0, 1024, 128);
  for (let x = 0; x < 1024; x += 3) { c.fillStyle = `rgba(${acak(x) > 0.5 ? "255,255,235" : "70,85,40"},${0.08 + acak(x * 3) * 0.2})`; c.fillRect(x, 0, 1 + acak(x * 7) * 2, 128); }
  for (const y of [0, 128]) for (let x = 0; x < 1024; x += 6) { const h = 3 + acak(x + y) ** 3 * 22; c.fillStyle = "rgba(122,84,44,.7)"; c.fillRect(x, y ? 128 - h : 0, 6, h); }
  c.fillStyle = "#f2efcf"; c.fillRect(0, 60, 1024, 8);
});

export const Pisang: React.FC<{ pos: V3; s?: number; benih?: number }> = ({ pos, s = 1, benih = 1 }) => {
  const f = useCurrentFrame() / 30;
  const muda = useBahanDaun("#a3bd55", 0.9, uratPisang);
  const tua = useBahanDaun("#7fa04a", 0.8, uratPisang);
  const kering = useBahanDaun("#a98a5c", 0.4, uratPisang);
  const daun = useMemo(() => Array.from({ length: 9 }, (_, i) => helai(1.9 + acak(i + benih) * 0.6, 0.27 + acak(i * 2 + benih) * 0.07, i > 6 ? 1.35 : 0.42 + i * 0.07, 0.22, i + benih * 10)), [benih]);
  return (
    <group position={pos} scale={s}>
      <mesh position={[0, 1.05, 0]} castShadow receiveShadow><cylinderGeometry args={[0.09, 0.15, 2.2, 12]} /><meshStandardMaterial color="#8d8f55" roughness={0.75} /></mesh>
      {daun.map((g, i) => (
        <group key={i} position={[0, 2.05 - i * 0.05, 0]} rotation={[0, i * 2.4 + benih, 0]}>
          <mesh geometry={g} rotation={[0, 0, (i < 3 ? 0.5 - i * 0.12 : 0) + Math.sin(f * 1.5 + i * 1.7 + benih) * 0.03]} material={i > 7 ? kering : i % 3 ? tua : muda} castShadow receiveShadow />
        </group>
      ))}
    </group>
  );
};

export const Kelapa: React.FC<{ pos: V3; s?: number; benih?: number; tinggi?: number }> = ({ pos, s = 1, benih = 1, tinggi = 8 }) => {
  const f = useCurrentFrame() / 30;
  const bahan = useBahanDaun("#6f9444", 0.6);
  const batang = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.2, 0), new THREE.Vector3(0.25, tinggi * 0.4, 0), new THREE.Vector3(0.9, tinggi, 0.1)]), 20, 0.13, 9), [tinggi]);
  // Tiap pelepah: tulang melengkung dengan puluhan anak daun yang menggantung
  const pelepah = useMemo(() => Array.from({ length: 15 }, (_, k) => {
    const p: number[] = [];
    const L = 2.5 + acak(k + benih) * 0.7, j = 0.55 + acak(k * 3 + benih) * 0.5, naik = 0.9 - (k % 5) * 0.28;
    const titik = (t: number) => [L * t, L * (naik * t - j * t * t)] as const;
    for (let i = 2; i < 46; i++) {
      const t = i / 46;
      const [x, y] = titik(t);
      const l = 0.62 * Math.sin(Math.PI * (0.12 + t * 0.82));
      for (const d of [-1, 1]) p.push(x, y, 0, x + 0.045, y, 0, x + l * 0.45, y - l * (0.45 + acak(i + k * 50) * 0.35), d * l * 0.72);
    }
    for (let i = 0; i < 16; i++) {
      const [a, b] = titik(i / 16), [c, e] = titik((i + 1) / 16);
      p.push(a, b, -0.03, a, b, 0.03, c, e, 0.02, a, b, -0.03, c, e, 0.02, c, e, -0.02);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.computeVertexNormals();
    return g;
  }), [benih]);
  return (
    <group position={pos} scale={s} rotation={[0, benih * 1.7, 0]}>
      <mesh geometry={batang} castShadow receiveShadow><meshStandardMaterial color="#85796a" roughness={0.95} /></mesh>
      <group position={[0.9, tinggi, 0.1]}>
        {pelepah.map((g, i) => <mesh key={i} geometry={g} material={bahan} rotation={[0, i * 2.4, Math.sin(f * 1.3 + i) * 0.025]} castShadow receiveShadow />)}
        {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[Math.cos(i) * 0.2, -0.25, Math.sin(i) * 0.2]} castShadow><sphereGeometry args={[0.13, 12, 10]} /><meshStandardMaterial color={i % 2 ? "#8a8a45" : "#a4803f"} roughness={0.6} /></mesh>)}
      </group>
    </group>
  );
};

/** Daun kering yang gugur: menumpuk di tepi jalan, jarang di tengah. */
export const Serasah: React.FC<{ jumlah?: number }> = ({ jumlah = 900 }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current!, o = new THREE.Object3D(), c = new THREE.Color();
    const w = ["#6b4526", "#8a5e2c", "#a8803a", "#4d3420", "#7b7a35"];
    for (let i = 0; i < jumlah; i++) {
      const sisi = acak(i * 3 + 1) > 0.4 ? 1 : -1, jauh = acak(i * 5 + 2) ** 2.4, tengah = acak(i * 31) > 0.86;
      const x = tengah ? (acak(i * 37) - 0.5) * 2.8 : sisi * (1.56 - jauh * 1.0);
      // Bergerombol di beberapa tempat, bukan tersebar rata
      const z = 7 - Math.floor(acak(i * 7 + 3) * 22) * 1.55 + (acak(i * 11) - 0.5) * (0.5 + acak(i * 13) * 1.6);
      o.position.set(x, 0.016 + acak(i * 17) * 0.006, z);
      o.rotation.set((acak(i * 19) - 0.5) * 0.3, acak(i * 23) * 6.283, (acak(i * 29) - 0.5) * 0.4, "YXZ");
      o.scale.setScalar(0.032 + acak(i * 41) * 0.034);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.set(w[Math.floor(acak(i * 43) * w.length)]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [jumlah]);
  return <instancedMesh ref={ref} args={[daunMangga, undefined, jumlah]} castShadow receiveShadow frustumCulled={false}><meshStandardMaterial roughness={0.9} side={THREE.DoubleSide} userData={{ daun: "helai" }} /></instancedMesh>;
};
