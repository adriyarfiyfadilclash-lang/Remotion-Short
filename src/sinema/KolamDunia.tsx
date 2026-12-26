// Satu dunia 3D: kolam renang kampung. Kamera yang bergerak, bukan gambar yang dipotong.
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, interpolate, Easing } from "remotion";
import * as THREE from "three";
import { arahDominan, bahanTokoh, perbaruiTokoh, Cuaca, lampu, Pencahayaan, useCahaya, warna as keWarna } from "../LightingSystem";
import { gambarTokoh, Lengan, Mulut, RASIO, Rupa, Wajah } from "./tokoh";

type V3 = [number, number, number];
const TINTA = "#241a1c";

const kanvas = (w: number, h: number, gambar: (c: CanvasRenderingContext2D) => void) => {
  const k = document.createElement("canvas");
  k.width = w;
  k.height = h;
  gambar(k.getContext("2d")!);
  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
const acak = (n: number) => {
  const x = Math.sin(n * 127.1 + 31.7) * 43758.5453;
  return x - Math.floor(x);
};
const ubin = (dasar: string, garis: string, rx: number, ry: number) => {
  const t = kanvas(256, 256, (c) => {
    c.fillStyle = garis;
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillStyle = dasar;
      c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
      c.fillStyle = `rgba(0,0,0,${acak(i * 5 + j) * 0.09})`;
      c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60);
    }
  });
  t.repeat.set(rx, ry);
  return t;
};
const papan = (baris: { teks: string; ukuran: number; warna: string }[], latar: string, w = 1024, h = 320) =>
  kanvas(w, h, (c) => {
    c.fillStyle = latar;
    c.fillRect(0, 0, w, h);
    c.lineWidth = 16;
    c.strokeStyle = "#fff";
    c.strokeRect(20, 20, w - 40, h - 40);
    c.textAlign = "center";
    const tinggi = baris.reduce((a, b) => a + b.ukuran * 1.15, 0);
    let y = (h - tinggi) / 2;
    for (const b of baris) {
      c.font = `900 ${b.ukuran}px Arial, sans-serif`;
      c.fillStyle = b.warna;
      y += b.ukuran * 1.15;
      c.fillText(b.teks, w / 2, y - b.ukuran * 0.24, w - 90);
    }
  });

/* ---------- Kamera ---------- */
export type Kunci = { f: number; dari: V3; ke: V3; fov?: number };
const lembut = Easing.bezier(0.7, 0, 0.18, 1);
export const kameraPada = (frame: number, kunci: Kunci[]) => {
  let i = 0;
  while (i < kunci.length - 2 && frame >= kunci[i + 1].f) i++;
  const a = kunci[i];
  const b = kunci[i + 1];
  const p = lembut(Math.min(1, Math.max(0, (frame - a.f) / (b.f - a.f))));
  const c = (x: V3, y: V3) => x.map((v, k) => v + (y[k] - v) * p) as V3;
  return { dari: c(a.dari, b.dari), ke: c(a.ke, b.ke), fov: (a.fov ?? 40) + ((b.fov ?? 40) - (a.fov ?? 40)) * p };
};

const Kamera: React.FC<{ kunci: Kunci[] }> = ({ kunci }) => {
  const frame = useCurrentFrame();
  const kamera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const k = kameraPada(frame, kunci);
  // Goyangan tangan yang sangat halus supaya layar tidak pernah diam
  kamera.position.set(k.dari[0] + Math.sin(frame / 23) * 0.025, k.dari[1] + Math.sin(frame / 17) * 0.02, k.dari[2]);
  kamera.fov = k.fov;
  kamera.lookAt(...k.ke);
  kamera.updateProjectionMatrix();
  kamera.updateMatrixWorld();
  return null;
};

// Gambar dunia tepat satu kali per frame video (loop bawaan menggambar terus dan membuat render sangat lambat)
const GambarSekali: React.FC<{ selesai: (f: number) => void }> = ({ selesai }) => {
  const frame = useCurrentFrame();
  const advance = useThree((s) => s.advance);
  useLayoutEffect(() => {
    advance(frame / 30);
    selesai(frame);
  });
  return null;
};

const LAMPU_UTAMA: V3 = [1.7, 3.36, 3.0];

/* ---------- Tokoh ---------- */
export const Tokoh: React.FC<{
  pos: V3; rupa: Rupa; wajah: Wajah; lengan?: Lengan; bicara?: boolean; tinggi?: number; muncul?: number; kunci: Kunci[]; benih?: number;
}> = ({ pos, rupa, wajah, lengan = "turun", bicara = false, tinggi = 2.1, kunci, benih = 0 }) => {
  const frame = useCurrentFrame();
  const mulut: Mulut = bicara && Math.floor(frame / 3) % 2 === 0 ? "buka" : "tutup";
  const kedip = (frame + Math.floor(benih * 37)) % 83 < 4 && wajah !== "kaget";
  const tex = gambarTokoh(rupa, wajah, mulut, lengan, kedip);
  const napas = 1 + Math.sin(frame / 11 + benih * 2) * 0.008 + (bicara ? Math.abs(Math.sin(frame / 3.4)) * 0.016 : 0);
  const kam = kameraPada(frame, kunci).dari;
  const arah = Math.atan2(kam[0] - pos[0], kam[2] - pos[2]);
  const cahaya = useCahaya();
  const bahan = useMemo(() => bahanTokoh(tex, RASIO), []);
  const sinar = arahDominan(cahaya, pos, { pos: LAMPU_UTAMA, nyala: lampu(cahaya, 1) });
  perbaruiTokoh(bahan, tex, sinar, cahaya);
  return (
    <>
    {/* Pembuat bayangan: gambar yang sama, menghadap lampu, tidak terlihat kamera. Tanpa ini bayangan jadi garis tipis saat lampu dari samping. */}
    <mesh scale={[1, napas, 1]} position={[pos[0], pos[1] + (tinggi * napas) / 2 - tinggi * 0.022, pos[2]]} rotation={[0, Math.atan2(sinar[0], sinar[2]), 0]} castShadow>
      <planeGeometry args={[tinggi * RASIO, tinggi]} />
      <meshBasicMaterial map={tex} alphaTest={0.5} colorWrite={false} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh scale={[1, napas, 1]} position={[pos[0], pos[1] + (tinggi * napas) / 2 - tinggi * 0.022, pos[2]]} rotation={[0, arah * 0.85, Math.sin(frame / 15 + benih) * 0.012]} material={bahan} receiveShadow>
      <planeGeometry args={[tinggi * RASIO, tinggi]} />
    </mesh>
    </>
  );
};

/* ---------- Air ---------- */
const AIR_V = `varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const AIR_F = `
varying vec3 vP; uniform float t; uniform vec3 terang,pantul;
vec2 h(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
float sel(vec2 p){ vec2 n=floor(p),f=fract(p); float a=8.,b=8.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ vec2 g=vec2(float(i),float(j)); vec2 o=h(n+g); o=.5+.42*sin(t+6.28*o); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; }
  return b-a; }
void main(){
  vec2 p=vP.xz*1.1+vec2(sin(vP.z*1.7+t)*.12,cos(vP.x*1.5+t)*.12);
  float g=1.-smoothstep(.0,.13,sel(p)); float g2=1.-smoothstep(.0,.09,sel(p*1.9+4.));
  float jauh=clamp((2.-vP.z)/14.,0.,1.);
  vec3 c=mix(vec3(.10,.72,.80),vec3(.05,.52,.74),jauh);
  c+=vec3(.55,.75,.72)*g*.55+vec3(.4)*g2*.22;
  vec3 v=normalize(cameraPosition-vP); float fr=pow(1.-max(v.y,0.),3.)*.75;
  c=mix(c*terang,pantul,fr);
  gl_FragColor=vec4(c,.70+.25*g);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const Air: React.FC<{ y: number }> = ({ y }) => {
  const frame = useCurrentFrame();
  const m = useMemo(() => new THREE.ShaderMaterial({ vertexShader: AIR_V, fragmentShader: AIR_F, transparent: true, uniforms: { t: { value: 0 }, terang: { value: new THREE.Color() }, pantul: { value: new THREE.Color() } } }), []);
  const k = useCahaya();
  m.uniforms.terang.value.copy(keWarna(k.langit.warna)).multiplyScalar(k.langit.kuat * 0.42).add(keWarna(k.utama.warna).multiplyScalar(k.utama.kuat * 0.17 * Math.min(1, k.utama.arah[1] * 1.6 + 0.2)));
  m.uniforms.pantul.value.copy(keWarna(k.tengah));
  m.uniforms.t.value = frame / 17;
  return (
    <mesh position={[0, y, -5]} rotation={[-Math.PI / 2, 0, 0]} material={m}>
      <planeGeometry args={[7.96, 13.96]} />
    </mesh>
  );
};

/* ---------- Benda ---------- */
const Kotak: React.FC<{ pos: V3; uk: V3; warna?: string; map?: THREE.Texture; rot?: V3 }> = ({ pos, uk, warna = "#fff", map, rot }) => (
  <mesh position={pos} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={uk} />
    <meshStandardMaterial color={warna} map={map} roughness={0.85} />
  </mesh>
);
const Pipa: React.FC<{ titik: V3[]; r: number; warna: string }> = ({ titik, r, warna }) => {
  // Kunci teks, supaya bentuk tidak dibuat ulang di setiap frame
  const kunci = JSON.stringify(titik);
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3((JSON.parse(kunci) as V3[]).map((p) => new THREE.Vector3(...p))), 60, r, 10), [kunci, r]);
  return (
    <mesh geometry={g} castShadow receiveShadow>
      <meshStandardMaterial color={warna} roughness={0.5} />
    </mesh>
  );
};
const Pohon: React.FC<{ pos: V3; s: number }> = ({ pos, s }) => {
  const f = useCurrentFrame() / 30;
  // Angin datang bergelombang; tajuk bergoyang lebih cepat daripada batang
  const angin = 0.6 + 0.4 * Math.sin(f * 0.7 + pos[0] * 0.2);
  return (
    <group position={pos} scale={s} rotation={[0, 0, Math.sin(f * 1.1 + pos[0]) * 0.012 * angin]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow><cylinderGeometry args={[0.16, 0.24, 2.2, 8]} /><meshStandardMaterial color="#6d4a30" /></mesh>
      {([[0, 2.9, 0, 1.15], [0.8, 2.5, 0.2, 0.8], [-0.8, 2.6, -0.1, 0.85], [0.1, 3.6, 0.1, 0.8], [0.2, 2.5, 0.8, 0.75]] as number[][]).map((b, i) => (
        <mesh key={i} position={[b[0] + Math.sin(f * 1.9 + i * 1.3 + pos[2]) * 0.05 * angin, b[1] + Math.sin(f * 2.3 + i) * 0.02 * angin, b[2]]} rotation={[i, i * 2, Math.sin(f * 1.6 + i) * 0.05 * angin]} castShadow receiveShadow>
          <icosahedronGeometry args={[b[3], 1]} />
          <meshStandardMaterial color={["#4a7a38", "#587f3c", "#41702f", "#648a48", "#4c7836"][i]} flatShading roughness={1} />
        </mesh>
      ))}
    </group>
  );
};
const Rumah: React.FC<{ pos: V3; warna: string; rot?: number }> = ({ pos, warna, rot = 0 }) => {
  const k = useCahaya();
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <Kotak pos={[0, 1.3, 0]} uk={[4.4, 2.6, 3.4]} warna={warna} />
      <mesh position={[0, 3.25, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.8]} castShadow receiveShadow><coneGeometry args={[3.9, 1.5, 4]} /><meshStandardMaterial color="#a9513a" flatShading /></mesh>
      {[-1.2, 1.2].map((x) => {
        const n = lampu(k, pos[0] * 3 + x, x > 0 && pos[0] > 0);
        return (
          <mesh key={x} position={[x, 1.5, 1.72]}>
            <boxGeometry args={[0.9, 0.9, 0.08]} />
            <meshStandardMaterial color="#3f6078" roughness={0.25} emissive="#ffb45c" emissiveIntensity={n * 1.7} />
          </mesh>
        );
      })}
      <Kotak pos={[0, 0.9, 1.72]} uk={[0.8, 1.8, 0.08]} warna="#7a4c2c" />
    </group>
  );
};
/* Lampu taman: menyala sendiri saat gelap. Lampu pertama membuat bayangan. */
const LampuTaman: React.FC<{ pos: V3; benih: number; bayangan?: boolean }> = ({ pos, benih, bayangan = false }) => {
  const n = lampu(useCahaya(), benih);
  return (
    <group position={pos}>
      <mesh position={[0, 1.65, 0]} castShadow><cylinderGeometry args={[0.045, 0.07, 3.3, 10]} /><meshStandardMaterial color="#39434a" metalness={0.6} roughness={0.45} /></mesh>
      <mesh position={[0, 3.52, 0]}><coneGeometry args={[0.3, 0.16, 16]} /><meshStandardMaterial color="#39434a" metalness={0.6} roughness={0.45} /></mesh>
      <mesh position={[0, 3.38, 0]}><sphereGeometry args={[0.15, 16, 12]} /><meshStandardMaterial color="#e9e4d6" emissive="#ffc777" emissiveIntensity={n * 4} /></mesh>
      {bayangan ? (
        <spotLight position={[0, 3.36, 0]} ref={(l) => { if (l) { l.target.position.set(pos[0], 0, pos[2]); l.target.updateMatrixWorld(); } }} angle={1.25} penumbra={0.7} color="#ffc070" intensity={n * 38} distance={15} decay={1.7} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.05} />
      ) : (
        <pointLight position={[0, 3.2, 0]} color="#ffc070" intensity={n * 22} distance={14} decay={1.7} />
      )}
    </group>
  );
};
const Umbul: React.FC<{ a: V3; b: V3; n: number }> = ({ a, b, n }) => {
  const frame = useCurrentFrame();
  const seg = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.17, 0); s.lineTo(0.17, 0); s.lineTo(0, -0.42);
    return new THREE.ShapeGeometry(s);
  }, []);
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const p = (i + 0.5) / n;
        return (
          <mesh key={i} geometry={seg} position={[a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - Math.sin(p * Math.PI) * 0.55, a[2] + (b[2] - a[2]) * p]} rotation={[Math.sin(frame / 9 + i) * 0.3, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), 0]}>
            <meshStandardMaterial color={["#ffcf3f", "#2f7fd6", "#ffffff", "#ef6a4c"][i % 4]} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </>
  );
};

/* Air yang disembur pompa ke selokan */
const Semburan: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 46 }).map((_, i) => {
        const u = ((frame / 20 + i / 46) % 1);
        const s = 0.05 + acak(i) * 0.075 + u * 0.05;
        return (
          <mesh key={i} position={[-2.75 - u * 1.5 + (acak(i + 9) - 0.5) * 0.16, 0.62 + u * 0.55 - u * u * 1.25 + (acak(i + 4) - 0.5) * 0.1, 3.35 + (acak(i + 7) - 0.5) * 0.25 * (0.4 + u)]}>
            <icosahedronGeometry args={[s, 1]} />
            <meshStandardMaterial color="#c9f4fb" emissive="#6fd3e6" emissiveIntensity={0.35} transparent opacity={0.85} />
          </mesh>
        );
      })}
    </>
  );
};

/* Kabel terkelupas dan percikan listrik di dasar kolam */
const KABEL: V3[] = [[3.9, -0.5, -1], [3.2, -1.35, -0.8], [2.2, -1.52, -1.4], [1.3, -1.5, -1.1], [0.75, -1.38, -1.25]];
const KABEL2: V3[] = [[0.35, -1.36, -1.3], [-0.3, -1.52, -1.55], [-1.2, -1.52, -1.2], [-1.6, -1.5, -1.7]];
const Listrik: React.FC<{ mulai: number }> = ({ mulai }) => {
  const frame = useCurrentFrame();
  const nyala = frame >= mulai && Math.floor(frame / 2) % 5 !== 0;
  const garis = useMemo(() => Array.from({ length: 6 }).map((_, v) => Array.from({ length: 7 }).map((__, i) => {
    const pt = Array.from({ length: 6 }).map((___, j) => {
      const r = j * 0.17;
      const s = (i / 7) * 6.283 + (acak(v * 50 + i * 7 + j) - 0.5) * 1.5;
      return new THREE.Vector3(Math.cos(s) * r, Math.abs(Math.sin(s)) * r * 0.95 + 0.05, Math.sin(s * 1.7) * r * 0.5);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pt, false, "catmullrom", 0), 14, 0.02, 4);
  })), []);
  return (
    <>
      <Pipa titik={KABEL} r={0.075} warna="#25232b" />
      <Pipa titik={KABEL2} r={0.075} warna="#25232b" />
      {[-0.05, 0, 0.05].map((d, i) => (
        <Pipa key={i} titik={[[0.78, -1.38 + d, -1.25], [0.62, -1.28 + d * 3, -1.25 + d], [0.52 + d, -1.2 + d * 4, -1.2 + d * 3]]} r={0.018} warna="#e2873a" />
      ))}
      <mesh position={[-1.75, -1.42, -1.75]} castShadow><cylinderGeometry args={[0.34, 0.4, 0.22, 20]} /><meshStandardMaterial color="#d9dee2" metalness={0.4} roughness={0.35} /></mesh>
      <mesh position={[-1.75, -1.3, -1.75]}><cylinderGeometry args={[0.26, 0.26, 0.05, 20]} /><meshBasicMaterial color={nyala ? "#fff6b0" : "#8a8464"} /></mesh>
      {nyala && (
        <group position={[0.56, -1.3, -1.22]}>
          {garis[Math.floor(frame / 2) % 6].map((g, i) => (
            <mesh key={i} geometry={g}><meshBasicMaterial color={i % 2 ? "#ffffff" : "#8fe9ff"} toneMapped={false} /></mesh>
          ))}
          <pointLight color="#8fe9ff" intensity={14} distance={6} />
        </group>
      )}
    </>
  );
};

const SELANG: V3[] = [[-1.9, 0.5, 3.35], [-1.35, 0.5, 3.1], [-1.2, 0.2, 2.5], [-1.2, 0.22, 2.0], [-1.25, -0.5, 1.6], [-1.3, -1.4, 1.2]];

/* ---------- Dunia ---------- */
export type Aksi = { bicaraBram: boolean; tunjuk: number; setrum: number; akhir: number };
const UJO: Rupa = { kulit: "#c98f5e", baju: "#2b9c8f", celana: "#5a4a3c", rambut: "#8f8a88", topi: "caping", kumis: true, tanda: "nama" };
const BRAM: Rupa = { kulit: "#eebf95", baju: "#7a4fc0", celana: "#2c3550", rambut: "#1e1a1c", tanda: "panitia" };
const ANAK: Rupa[] = [
  { kulit: "#e3ab7c", baju: "#ef6a4c", celana: "#2c3550", rambut: "#222", topi: "renang", warnaTopi: "#ffcf3f", handuk: "#fff" },
  { kulit: "#c98f5e", baju: "#3f8fdc", celana: "#3a2f5a", rambut: "#222", topi: "renang", warnaTopi: "#ef4f6a", tanda: "garis" },
  { kulit: "#f0c9a3", baju: "#58b368", celana: "#2c3550", rambut: "#222", topi: "renang", warnaTopi: "#2f7fd6", handuk: "#ffd9e2" },
  { kulit: "#b97b4d", baju: "#f2a63a", celana: "#444", rambut: "#222", topi: "renang", warnaTopi: "#8d5bd0", tanda: "garis" },
];

export const KolamDunia: React.FC<{ kunci: Kunci[]; aksi: Aksi; selesai: (f: number) => void; jam?: number; cuaca?: Cuaca; hanyut?: number; hanyaUjo?: boolean }> = ({ kunci, aksi, selesai, jam = 9.5, cuaca = "cerah", hanyut = 1, hanyaUjo = false }) => {
  const frame = useCurrentFrame();
  const t = useMemo(() => ({
    dek: ubin("#e6bd84", "#b98a55", 12, 12),
    lantai: ubin("#bfeef0", "#8fd4da", 5, 8),
    dinding: ubin("#d6f5f5", "#9ddde2", 7, 1),
    spanduk: papan([{ teks: "LOMBA RENANG", ukuran: 122, warna: "#fff" }, { teks: "ANTAR KAMPUNG · HARI INI", ukuran: 58, warna: "#ffe169" }], "#1f62b8"),
    papan: papan([{ teks: "KOLAM TIRTA", ukuran: 92, warna: "#fff" }, { teks: "AMAN & BERSIH*", ukuran: 74, warna: "#ffe169" }, { teks: "*kata panitia", ukuran: 40, warna: "#fff" }], "#d2453b", 760, 400),
    pompa: papan([{ teks: "POMPA", ukuran: 150, warna: "#241a1c" }], "#ffcf3f", 640, 256),
  }), []);
  const air = interpolate(frame, [0, aksi.akhir], [-0.5, -1.5], { extrapolateRight: "clamp" });
  const kaget = frame >= aksi.setrum;
  return (
    <Pencahayaan jam={jam} cuaca={cuaca} hanyut={hanyut}>
      <Kamera kunci={kunci} />
      {/* Tanah dan dek di sekeliling kolam */}
      <mesh position={[0, -0.32, -10]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[14, 90, 48]} /><meshStandardMaterial color="#86bf57" /></mesh>
      <Kotak pos={[0, -0.15, 6.5]} uk={[24, 0.3, 9]} map={t.dek} />
      <Kotak pos={[-8, -0.15, -5]} uk={[8, 0.3, 14]} map={t.dek} />
      <Kotak pos={[8, -0.15, -5]} uk={[8, 0.3, 14]} map={t.dek} />
      <Kotak pos={[0, -0.15, -14]} uk={[24, 0.3, 4]} map={t.dek} />
      {/* Bak kolam */}
      <Kotak pos={[0, -1.7, -5]} uk={[8, 0.2, 14]} map={t.lantai} />
      <Kotak pos={[0, -0.95, -12.1]} uk={[8.2, 1.5, 0.2]} map={t.dinding} />
      <Kotak pos={[-4.1, -0.95, -5]} uk={[0.2, 1.5, 14]} map={t.dinding} />
      <Kotak pos={[4.1, -0.95, -5]} uk={[0.2, 1.5, 14]} map={t.dinding} />
      <Kotak pos={[0, -0.95, 2.1]} uk={[8.2, 1.5, 0.2]} map={t.dinding} />
      {([[0, 0.03, 2.12, 8.7, 0.3], [0, 0.03, -12.12, 8.7, 0.3]] as number[][]).map((b, i) => <Kotak key={i} pos={[b[0], b[1], b[2]]} uk={[b[3], 0.1, b[4]]} warna="#2f7fd6" />)}
      {[-4.15, 4.15].map((x) => <Kotak key={x} pos={[x, 0.03, -5]} uk={[0.3, 0.1, 14]} warna="#2f7fd6" />)}
      {[-2, 0, 2].map((x) => <Kotak key={x} pos={[x, -1.59, -5]} uk={[0.22, 0.02, 12]} warna="#245a9c" />)}
      {[-3.98, 3.98].map((x) => <Kotak key={`b${x}`} pos={[x, -0.42, -5]} uk={[0.03, 0.09, 13.9]} warna="#6fb7a8" />)}
      <Kotak pos={[0, -0.42, -11.98]} uk={[7.9, 0.09, 0.03]} warna="#6fb7a8" />
      {/* Tali lintasan ikut turun bersama air */}
      {[-2, 0, 2].flatMap((x) => Array.from({ length: 22 }).map((_, i) => (
        <mesh key={`${x}${i}`} position={[x, air + 0.03 + Math.sin(frame / 10 + i) * 0.015, 1.4 - i * 0.6]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.075, 0.075, 0.42, 8]} /><meshStandardMaterial color={i % 2 ? "#ffffff" : "#ef4f3f"} /></mesh>
      )))}
      <Air y={air} />
      <Listrik mulai={aksi.setrum} />
      {/* Balok start */}
      {[-3, -1, 1, 3].map((x, i) => (
        <group key={x} position={[x, 0, -12.9]}><Kotak pos={[0, 0.3, 0]} uk={[0.8, 0.6, 0.8]} warna={["#ef6a4c", "#ffcf3f", "#58b368", "#8d5bd0"][i]} /></group>
      ))}
      {/* Spanduk belakang */}
      <Kotak pos={[-4.6, 2, -14.5]} uk={[0.18, 4.2, 0.18]} warna="#6d4a30" />
      <Kotak pos={[4.6, 2, -14.5]} uk={[0.18, 4.2, 0.18]} warna="#6d4a30" />
      <mesh position={[0, 3.1, -14.4]} castShadow><planeGeometry args={[9, 2.4]} /><meshStandardMaterial map={t.spanduk} emissive="#fff" emissiveMap={t.spanduk} emissiveIntensity={0.3} side={THREE.DoubleSide} /></mesh>
      {/* Tribun beratap di kanan */}
      <group position={[9.4, 0, -3.5]}>
        {[0, 1, 2].map((i) => <Kotak key={i} pos={[i * 0.8 - 0.2, 0.25 + i * 0.35, 0]} uk={[0.8, 0.5 + i * 0.7, 8]} warna={["#e8e2d6", "#d9d2c3", "#cac2b1"][i]} />)}
        {[-4, 4].flatMap((z) => [-0.6, 2].map((x) => <Kotak key={`${x}${z}`} pos={[x, 1.8, z]} uk={[0.14, 3.6, 0.14]} warna="#fff" />))}
        {Array.from({ length: 9 }).map((_, i) => <Kotak key={i} pos={[0.6, 3.75, i - 4]} uk={[3.6, 0.1, 1]} rot={[0, 0, 0.1]} warna={i % 2 ? "#ffffff" : "#ffcf3f"} />)}
      </group>
      {/* Papan nama kolam di kiri */}
      <group position={[-5.6, 0, 0.6]} rotation={[0, 0.35, 0]}>
        <Kotak pos={[-1.1, 1.1, 0]} uk={[0.13, 2.2, 0.13]} warna="#6d4a30" /><Kotak pos={[1.1, 1.1, 0]} uk={[0.13, 2.2, 0.13]} warna="#6d4a30" />
        <Kotak pos={[0, 2.4, 0]} uk={[2.9, 1.6, 0.12]} warna="#8b2a24" />
        <mesh position={[0, 2.4, 0.07]}><planeGeometry args={[2.75, 1.46]} /><meshStandardMaterial map={t.papan} /></mesh>
      </group>
      {!hanyaUjo && (
      <group position={[-2.35, 0, 3.35]}>
        <Kotak pos={[0, 0.45, 0]} uk={[0.95, 0.62, 0.62]} warna="#ffcf3f" />
        <mesh position={[0, 0.45, 0.32]}><planeGeometry args={[0.85, 0.36]} /><meshStandardMaterial map={t.pompa} /></mesh>
        <mesh position={[0, 0.92, 0]} castShadow><cylinderGeometry args={[0.2, 0.24, 0.34, 14]} /><meshStandardMaterial color="#c43f35" /></mesh>
        {[-0.32, 0.32].map((x) => <mesh key={x} position={[x, 0.13, 0.3]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.14, 0.14, 0.1, 14]} /><meshStandardMaterial color={TINTA} /></mesh>)}
      </group>
      )}
      {!hanyaUjo && <Pipa titik={SELANG} r={0.1} warna="#3f6fd0" />}
      {!hanyaUjo && <Semburan />}
      <LampuTaman pos={[LAMPU_UTAMA[0], 0, LAMPU_UTAMA[2]]} benih={1} bayangan />
      <LampuTaman pos={[-5.3, 0, -5.5]} benih={4} />
      <LampuTaman pos={[5.3, 0, -8]} benih={7} />
      {/* Umbul-umbul */}
      <Umbul a={[-4.6, 4.1, -14.4]} b={[-7, 3.6, 2]} n={26} />
      <Umbul a={[4.6, 4.1, -14.4]} b={[8.4, 3.9, 0.6]} n={24} />
      {/* Latar kampung */}
      <Rumah pos={[-13, 0, -19]} warna="#f1d3a0" rot={0.3} />
      <Rumah pos={[-5, 0, -22]} warna="#a9d3c9" />
      <Rumah pos={[4.5, 0, -22]} warna="#e9b7a4" rot={-0.1} />
      <Rumah pos={[13.5, 0, -19]} warna="#c9c3e4" rot={-0.4} />
      <Pohon pos={[-9.5, -0.2, -16]} s={1.2} /><Pohon pos={[9, -0.2, -17]} s={1.35} /><Pohon pos={[0.3, -0.2, -19]} s={1.1} />
      <Pohon pos={[-13, -0.2, -8]} s={1.25} /><Pohon pos={[-12.8, -0.2, 0]} s={1} /><Pohon pos={[14.5, -0.2, -9]} s={1.3} /><Pohon pos={[14.6, -0.2, 3]} s={1.2} /><Pohon pos={[-13.4, -0.2, 8]} s={1.3} />
      {([[-24, -48, 17], [6, -54, 21], [32, -46, 18]] as number[][]).map((b, i) => <mesh key={i} position={[b[0], -4, b[1]]} scale={[1.6, 0.62, 1]}><sphereGeometry args={[b[2], 24, 16]} /><meshStandardMaterial color={["#7fb25d", "#6aa253", "#8abb66"][i]} /></mesh>)}
      {/* Tokoh */}
      <Tokoh kunci={kunci} pos={[-0.75, 0, 3.5]} rupa={UJO} wajah="datar" lengan={frame >= aksi.tunjuk ? "tunjukKanan" : "turun"} tinggi={2.25} />
      {!hanyaUjo && <Tokoh kunci={kunci} pos={[6.35, 0, 1.0]} rupa={BRAM} wajah={kaget ? "kaget" : aksi.bicaraBram ? "marah" : frame < 45 ? "kaget" : "marah"} lengan={aksi.bicaraBram ? "angkat" : "turun"} bicara={aksi.bicaraBram} tinggi={2.35} benih={1} />}
      {!hanyaUjo && ANAK.map((r, i) => <Tokoh key={i} kunci={kunci} pos={[[5.35, 4.72, 5.75, 5.2][i], 0, [0.5, -0.35, -0.9, -1.7][i]]} rupa={r} wajah={kaget || i % 2 === 0 ? "kaget" : "sedih"} tinggi={1.5 + (i % 3) * 0.1} benih={i + 2} />)}
      <GambarSekali selesai={selesai} />
    </Pencahayaan>
  );
};
