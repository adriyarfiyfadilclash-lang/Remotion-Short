// Tokoh 3D bergaya tinta (skill bagian 21): arsiran dua tingkat, bayangan ungu, garis kilau, dan garis tinta lewat inverted hull.
import * as THREE from "three";
import type { Keadaan } from "../LightingSystem";

export type V3 = [number, number, number];
export const TINTA = "#17110f";

/** Warna sisi terang, sisi bayangan, dan cahaya tepi; dipakai bersama oleh semua tokoh di adegan. */
const SUASANA = { uTerang: { value: new THREE.Color(1, 0.97, 0.92) }, uGelap: { value: new THREE.Color(0.5, 0.42, 0.7) }, uTepi: { value: new THREE.Color(0, 0, 0) }, /** Warna yang dipantulkan lantai ke bagian bawah tubuh. */ uPantul: { value: new THREE.Color(0, 0, 0) } };
export const suasanaTinta = (k: Keadaan, malam = 0, lantai = "#000000", lampu?: string) => {
  const m = new THREE.Color().setRGB(...k.utama.warna, THREE.SRGBColorSpace), l = new THREE.Color().setRGB(...k.langit.warna, THREE.SRGBColorSpace);
  SUASANA.uTerang.value.setRGB(1, 1, 1).lerp(m, 0.42).multiplyScalar(1 - malam * 0.35);
  SUASANA.uGelap.value.setRGB(0.47, 0.39, 0.66).lerp(l.multiplyScalar(0.55), 0.22).multiplyScalar(1 - malam * 0.4);
  SUASANA.uTepi.value.copy(m).multiplyScalar(0.55);
  SUASANA.uPantul.value.set(lantai).multiply(m).multiplyScalar(0.5 * (1 - malam));
  // Malam di bawah lampu: kulit ikut warna lampu, bukan warna bulan.
  if (lampu) { const q = new THREE.Color(lampu); SUASANA.uTerang.value.setRGB(1, 1, 1).lerp(q, 0.34).multiplyScalar(1 - malam * 0.3); SUASANA.uGelap.value.setRGB(0.5, 0.4, 0.6).lerp(q, 0.12).multiplyScalar(1 - malam * 0.4); SUASANA.uTepi.value.copy(q).multiplyScalar(0.4); SUASANA.uPantul.value.set(lantai).multiply(q).multiplyScalar(0.4); }
};

let tangga: THREE.DataTexture | null = null;
const duaTingkat = () => {
  if (tangga) return tangga;
  const N = 128, isi = new Uint8Array(N).map((_, i) => (i / N > 0.515 ? 255 : 0));
  tangga = new THREE.DataTexture(isi, N, 1, THREE.RedFormat);
  tangga.magFilter = tangga.minFilter = THREE.LinearFilter;
  tangga.needsUpdate = true;
  return tangga;
};

/** Untuk TokohBaju: "kulit" dan "kain" berbayang muda tanpa pantulan plastik, "garis" = anggota badan hitam bergaris putih tipis. `kilau`: "badan" = satu garis tegak di sisi terang; "ruas" = kilau tipis di sepanjang tangan dan kaki. */
export const bahanTinta = (o: { warna?: string; map?: THREE.Texture; kilau?: "badan" | "ruas" | "kulit" | "kain" | "garis" | "rambut" }) => {
  const m = new THREE.MeshToonMaterial({ color: o.warna ?? "#fff", map: o.map ?? null, gradientMap: duaTingkat(), toneMapped: false, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, SUASANA);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uTerang,uGelap,uTepi,uPantul;").replace("#include <opaque_fragment>", `
#if NUM_DIR_LIGHTS > 0
  float penuh = dot( BRDF_Lambert( diffuseColor.rgb ) * directionalLights[ 0 ].color, vec3( 1. ) );
  float tr = smoothstep( .3, .7, dot( reflectedLight.directDiffuse, vec3( 1. ) ) / max( penuh, 1e-6 ) );
  vec3 nV = normalize( normal ), arahV = normalize( vViewPosition ), lV = directionalLights[ 0 ].direction;
${o.kilau === "kulit" ? "  tr = .62 + .38 * tr;" : o.kilau === "kain" ? "  tr = .34 + .66 * tr;" : ""}
  outgoingLight = diffuseColor.rgb * ( mix( uGelap, uTerang, tr ) + uPantul * smoothstep( .05, .45, -inverseTransformDirection( nV, viewMatrix ).y ) * ( 1. - tr * .6 ) );
  ${o.kilau === "badan" ? `float sisi = sign( lV.x + .001 ), gx = nV.x * sisi;
  float garis = smoothstep( .025, .012, abs( gx - .60 - nV.y * .10 ) ) * smoothstep( -.22, -.12, nV.y ) * smoothstep( .62, .5, nV.y ) * tr;
  outgoingLight = mix( outgoingLight, vec3( 1. ), garis * .8 );` : ""}
  ${o.kilau === "ruas" ? `float sp = max( dot( nV, normalize( lV + arahV ) ), 0. );
  outgoingLight += vec3( .30, .27, .30 ) * smoothstep( .90, .95, sp ) * ( .35 + .65 * tr );` : ""}
  ${o.kilau === "kain" ? `float sk = sign( lV.x + .001 ), kx = nV.x * sk;
  outgoingLight = mix( outgoingLight, vec3( 1. ), smoothstep( .02, .008, abs( kx - .66 - nV.y * .08 ) ) * smoothstep( -.1, 0., nV.y ) * smoothstep( .5, .4, nV.y ) * .3 );` : ""}
  ${o.kilau === "rambut" ? `float sr = sign( lV.x + .001 );
  outgoingLight += vec3( .42 ) * smoothstep( .05, .025, abs( length( vec2( nV.x * sr - .1, nV.y - .1 ) ) - .66 ) ) * smoothstep( .05, .25, nV.x * sr ) * smoothstep( .35, .5, nV.y );` : ""}
  ${o.kilau === "garis" ? `float sg = max( dot( nV, normalize( lV * .55 + arahV ) ), 0. );
  outgoingLight = mix( outgoingLight, uTerang, smoothstep( .955, .975, sg ) * .72 );` : ""}
  float tepi = smoothstep( .55, .7, 1. - abs( dot( nV, arahV ) ) ) * smoothstep( .1, .4, dot( nV, lV ) ) * smoothstep( .3, -.3, dot( lV, arahV ) );
  outgoingLight += uTepi * tepi;
#endif
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `tinta-${o.kilau ?? ""}`;
  return m;
};

const HULL = new Map<number, THREE.MeshBasicMaterial>();
/** Garis tinta: kulit luar yang dibalik, digembungkan searah normal. Tampak dari semua sudut. */
export const bahanGaris = (tebal: number) => {
  let m = HULL.get(tebal);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: TINTA, side: THREE.BackSide, toneMapped: false });
    m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${tebal.toFixed(5)};`); };
    m.customProgramCacheKey = () => `garis-${tebal.toFixed(5)}`;
    HULL.set(tebal, m);
  }
  return m;
};
export const polos = (warna: string) => new THREE.MeshBasicMaterial({ color: warna, toneMapped: false, side: THREE.DoubleSide });

/** Permukaan dari rumus P(u,v). Normal dihitung dari rumusnya, jadi tidak ada sambungan yang pecah. */
export const kulit = (P: (u: number, v: number) => V3, nu: number, nv: number, balik = false, uvDari?: (u: number, v: number, p: V3) => [number, number]) => {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = [], a = new THREE.Vector3(), b = new THREE.Vector3(), e = 1e-3;
  const beda = (u: number, v: number) => {
    const p = P(u + e, v), q = P(u - e, v), r = P(u, v + e), s = P(u, v - e);
    a.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.set(r[0] - s[0], r[1] - s[1], r[2] - s[2]);
    return a.cross(b);
  };
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, p = P(u, v);
    const n = beda(u, Math.min(0.98, Math.max(0.02, v))).normalize().multiplyScalar(balik ? -1 : 1);
    pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(...(uvDari ? uvDari(u, v, p) : [u, v] as [number, number]));
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i, l = k + nu + 1; if (balik) idx.push(k, l, k + 1, k + 1, l, l + 1); else idx.push(k, k + 1, l, k + 1, l + 1, l); }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
};

/** Batang mengikuti titik-titik, sudutnya dibulatkan; dipakai untuk lengan, kaki, jari, tali. */
export const batang = (titik: V3[], r: number, sisi = 12, lengkung = 0.3) => {
  const p = titik.map((t) => new THREE.Vector3(...t)), jalur = new THREE.CurvePath<THREE.Vector3>();
  let dari = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const m = p[i].clone().lerp(p[i - 1], lengkung), k = p[i].clone().lerp(p[i + 1], lengkung);
    jalur.add(new THREE.LineCurve3(dari, m)); jalur.add(new THREE.QuadraticBezierCurve3(m, p[i], k)); dari = k;
  }
  jalur.add(new THREE.LineCurve3(dari, p[p.length - 1]));
  return new THREE.TubeGeometry(jalur, 14 * (p.length - 1), r, sisi);
};

/** Siku atau lutut: dua ruas dengan panjang tetap; tekuk = arah sendi menonjol. */
export const sendi = (a: V3, b: V3, l1: number, l2: number, tekuk: V3): { sendi: V3; ujung: V3 } => {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), n = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize();
  const x = (l1 * l1 - l2 * l2 + n * n) / (2 * n), t = new THREE.Vector3(...tekuk); t.addScaledVector(d, -t.dot(d)).normalize();
  const s = A.clone().addScaledVector(d, x).addScaledVector(t, Math.sqrt(Math.max(0, l1 * l1 - x * x)));
  return { sendi: s.toArray() as V3, ujung: A.addScaledVector(d, n).toArray() as V3 };
};
