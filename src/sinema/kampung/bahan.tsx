// Bahan PBR, model, dan bentuk dasar untuk dunia kampung. Semua berkas lokal di public/dunia (CC0, lihat SUMBER.md).
import React, { createContext, useContext, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import { staticFile } from "remotion";
import * as THREE from "three";
import type { Foto } from "../../LightingSystem";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/** Gaya dunia: "nyata" memakai tekstur kayu/cat dan sudut benda yang tumpul. */
export const Gaya = createContext<"kartun" | "nyata">("kartun");

export type V3 = [number, number, number];

/** Acak berbenih: hasilnya selalu sama. */
export const acak = (n: number) => {
  const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
};

export const kanvas = (w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) => {
  const k = document.createElement("canvas");
  k.width = w;
  k.height = h;
  gambar(k.getContext("2d")!);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const TEKSTUR = ["worn_asphalt", "asphalt_02", "painted_plaster_wall", "worn_plaster_wall", "worn_mossy_plasterwall", "concrete_floor_worn_001", "floor_tiles_06", "worn_corrugated_iron", "wood_planks_grey", "brown_mud_leaves_01", "leafy_grass", "painted_concrete", "peeling_painted_wall", "wood_cabinet_worn_long", "asphalt_04"] as const;
export type NamaTekstur = (typeof TEKSTUR)[number];

// Warna rata-rata tiap tekstur (linear). Dibagi supaya `warna` benar-benar menjadi warna akhir, bukan makin gelap.
const RATA: Record<string, [number, number, number]> = {
  painted_concrete: [0.080, 0.155, 0.088],
  peeling_painted_wall: [0.305, 0.150, 0.109],
  wood_cabinet_worn_long: [0.102, 0.030, 0.012],
  asphalt_04: [0.239, 0.224, 0.212],
  asphalt_02: [0.113, 0.110, 0.100],
  brown_mud_leaves_01: [0.139, 0.099, 0.039],
  concrete_floor_worn_001: [0.093, 0.094, 0.089],
  floor_tiles_06: [0.204, 0.169, 0.155],
  leafy_grass: [0.319, 0.236, 0.106],
  painted_plaster_wall: [0.407, 0.366, 0.352],
  wood_planks_grey: [0.064, 0.061, 0.053],
  worn_asphalt: [0.064, 0.042, 0.029],
  worn_corrugated_iron: [0.193, 0.188, 0.181],
  worn_mossy_plasterwall: [0.244, 0.222, 0.183],
  worn_plaster_wall: [0.184, 0.156, 0.113],
};

/** Sisa corak tiap tekstur setelah dikartunkan. */
const CORAK: Partial<Record<NamaTekstur, number>> = { worn_asphalt: 0.35, asphalt_02: 0.2, painted_plaster_wall: 0.35, worn_plaster_wall: 0.4, floor_tiles_06: 0.6 };

/** Bahan PBR dengan ukuran dunia: UV benda memakai meter, `ukuran` = lebar satu petak tekstur dalam meter. */
export const useBahan = (nama: NamaTekstur, warna = "#ffffff", ukuran = 2, opsi: { kasar?: number; logam?: number; timbul?: number } = {}) => {
  const [diff, nor, arm] = useLoader(THREE.TextureLoader, ["diff", "nor", "arm"].map((j) => staticFile(`dunia/tekstur/${nama}/${j}.jpg`)));
  const { kasar = 1, logam = 0, timbul = 1 } = opsi;
  return useMemo(() => {
    const siap = (t: THREE.Texture, warnaAsli: boolean) => {
      const s = t.clone();
      s.wrapS = s.wrapT = THREE.RepeatWrapping;
      s.repeat.setScalar(1 / ukuran);
      s.anisotropy = 8;
      s.colorSpace = warnaAsli ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      s.needsUpdate = true;
      return s;
    };
    const a = siap(arm, false);
    const [r, g, b] = RATA[nama];
    const c = new THREE.Color(warna);
    c.setRGB(c.r / r, c.g / g, c.b / b);
    const m = new THREE.MeshStandardMaterial({ map: siap(diff, true), normalMap: siap(nor, false), roughnessMap: a, aoMap: a, metalnessMap: logam ? a : null, color: c, roughness: kasar, metalness: logam, normalScale: new THREE.Vector2(timbul, timbul), side: THREE.DoubleSide });
    if (!/^(painted_concrete|peeling)/.test(nama)) m.userData.rata = RATA[nama];
    m.userData.foto = { halus: nama === "wood_planks_grey" ? 2.2 : nama === "floor_tiles_06" ? 1 : 4, kadar: CORAK[nama] ?? 0.5, sapuan: true } satisfies Foto;
    return m;
  }, [nama, diff, nor, arm, warna, ukuran, kasar, logam, timbul]);
};

/** Bahan bertekstur khusus gaya nyata; di gaya kartun benda tetap berwarna polos. */
export const useBahanNyata = (...a: Parameters<typeof useBahan>) => {
  const b = useBahan(...a);
  return useContext(Gaya) === "nyata" ? b : undefined;
};

/** UV dari posisi (meter), dipilih menurut arah muka. `geser` supaya benda kembar tidak bermotif sama. */
export const uvDunia = (g: THREE.BufferGeometry, geser = 0) => {
  const b = g.index ? g.toNonIndexed() : g;
  if (!b.attributes.normal) b.computeVertexNormals();
  const p = b.attributes.position;
  const n = b.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    const [u, v] = y > x && y > z ? [p.getX(i), p.getZ(i)] : x > z ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u + geser;
    uv[i * 2 + 1] = v + geser * 0.37;
  }
  b.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return b;
};

export const Kotak: React.FC<{ pos: V3; uk: V3; bahan?: THREE.Material; warna?: string; kasar?: number; logam?: number; rot?: V3 }> = ({ pos, uk, bahan, warna = "#fff", kasar = 0.8, logam = 0, rot }) => {
  const tumpul = useContext(Gaya) === "nyata" && Math.min(...uk) > 0.024;
  const g = useMemo(() => uvDunia(tumpul ? new RoundedBoxGeometry(...uk, 1, Math.min(0.014, Math.min(...uk) * 0.3)) : new THREE.BoxGeometry(...uk), acak(pos[0] * 3.1 + pos[2] * 7.7 + pos[1]) * 5), [tumpul, uk[0], uk[1], uk[2], pos[0], pos[1], pos[2]]);
  return (
    <mesh position={pos} rotation={rot} geometry={g} material={bahan} castShadow receiveShadow>
      {!bahan && <meshStandardMaterial color={warna} roughness={kasar} metalness={logam} />}
    </mesh>
  );
};

export const Tabung: React.FC<{ pos: V3; r: number; r2?: number; t: number; rot?: V3; bahan?: THREE.Material; warna?: string; kasar?: number; logam?: number; sisi?: number }> = ({ pos, r, r2 = r, t, rot, bahan, warna = "#fff", kasar = 0.7, logam = 0, sisi = 16 }) => (
  <mesh position={pos} rotation={rot} material={bahan} castShadow receiveShadow>
    <cylinderGeometry args={[r2, r, t, sisi]} />
    {!bahan && <meshStandardMaterial color={warna} roughness={kasar} metalness={logam} />}
  </mesh>
);

/** Kabel yang melengkung karena beratnya sendiri. */
export const Kabel: React.FC<{ a: V3; b: V3; turun?: number; r?: number; warna?: string }> = ({ a, b, turun = 0.5, r = 0.014, warna = "#1b1a1c" }) => {
  const kunci = JSON.stringify([a, b, turun, r]);
  const g = useMemo(() => {
    const titik = Array.from({ length: 13 }, (_, i) => {
      const p = i / 12;
      return new THREE.Vector3(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - 4 * turun * p * (1 - p), a[2] + (b[2] - a[2]) * p);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(titik), 24, r, 5);
  }, [kunci]);
  return <mesh geometry={g} castShadow><meshStandardMaterial color={warna} roughness={0.7} /></mesh>;
};

/** Model siap pakai. `bagian` mengambil satu variasi dari paket yang berisi beberapa. */
export const Model: React.FC<{ nama: string; bagian?: string; pos: V3; rotY?: number; rot?: V3; skala?: number | V3; warna?: string }> = ({ nama, bagian, pos, rotY = 0, rot, skala = 1, warna }) => {
  const { scene } = useLoader(GLTFLoader, staticFile(`dunia/model/${nama}/${nama}.gltf`));
  const o = useMemo(() => {
    const asal = bagian ? scene.getObjectByName(bagian) : scene;
    if (!asal) throw new Error(`Bagian ${bagian} tidak ada di ${nama}`);
    const s = asal.clone(true);
    if (bagian) s.position.set(0, 0, 0);
    s.traverse((m) => {
      if (!(m instanceof THREE.Mesh)) return;
      m.castShadow = m.receiveShadow = true;
      const b = (m.material as THREE.MeshStandardMaterial).clone();
      if (b.transparent) { b.transparent = false; b.alphaTest = 0.5; b.depthWrite = true; }
      b.userData.foto = { halus: 2, kadar: 1, sapuan: false } satisfies Foto;
      if (b.alphaTest > 0) b.userData.daun = "helai";
      if (warna) b.color.set(warna);
      m.material = b;
    });
    return s;
  }, [scene, bagian, warna]);
  return <group position={pos} rotation={rot ?? [0, rotY, 0]} scale={skala}><primitive object={o} /></group>;
};

/** Gelap lembut tempat benda menempel ke tanah, supaya benda di area teduh tidak tampak melayang. */
export const BayanganSentuh: React.FC<{ pos: V3; uk: [number, number]; kuat: number }> = ({ pos, uk, kuat }) => {
  const t = useMemo(() => kanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 6, 64, 64, 64); g.addColorStop(0, "rgba(22,16,26,1)"); g.addColorStop(0.55, "rgba(22,16,26,.75)"); g.addColorStop(1, "rgba(22,16,26,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  return <mesh position={pos} rotation={[-Math.PI / 2, 0, 0]} scale={[uk[0], uk[1], 1]}><planeGeometry /><meshBasicMaterial map={t} transparent opacity={kuat} depthWrite={false} toneMapped={false} /></mesh>;
};
