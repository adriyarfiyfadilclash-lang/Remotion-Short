// Karakter tetap gambar datar bergaris tebal, tetapi menerima cahaya dunia dengan cel shading 3 tingkat.
import * as THREE from "three";
import type { Arah, Keadaan } from "./tipe";

// Tiga tingkat terang dengan peralihan sempit, supaya tepinya bersih tetapi tidak bergerigi
const tingkat = (() => {
  const n = 128;
  const naik = (x: number, a: number) => Math.min(1, Math.max(0, (x - a) / 0.05));
  const isi = Uint8Array.from({ length: n }, (_, i) => 26 + 94 * naik(i / n, 0.5) + 135 * naik(i / n, 0.74));
  const t = new THREE.DataTexture(isi, n, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
})();

export type BahanTokoh = THREE.MeshToonMaterial & { userData: { arah: { value: THREE.Vector3 } } };

export const bahanTokoh = (map: THREE.Texture, rasio: number): BahanTokoh => {
  const m = new THREE.MeshToonMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, gradientMap: tingkat, emissiveMap: map }) as BahanTokoh;
  m.userData.arah = { value: new THREE.Vector3(0, 1, 0) };
  m.onBeforeCompile = (s) => {
    s.uniforms.arahUtama = m.userData.arah;
    // Geser titik uji bayangan ke arah lampu agar bidang tidak membayangi dirinya sendiri
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec3 arahUtama;")
      .replace("#include <shadowmap_vertex>", "worldPosition.xyz += arahUtama * 0.8;\n#include <shadowmap_vertex>");
    // Lengkung semu: normal dihitung dari siluet gambar, jadi tepi yang menghadap lampu lebih terang
    s.fragmentShader = s.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      {
        vec2 g = vec2(0.0);
        for (int i = 1; i <= 12; i++) {
          float r = 0.0075 * float(i);
          vec2 d = vec2(r / ${rasio.toFixed(4)}, r);
          g.x += texture2D(map, vMapUv - vec2(d.x, 0.0)).a - texture2D(map, vMapUv + vec2(d.x, 0.0)).a;
          g.y += texture2D(map, vMapUv - vec2(0.0, d.y)).a - texture2D(map, vMapUv + vec2(0.0, d.y)).a;
        }
        normal = normalize(vec3(g * 0.167, 0.62));
      }`,
    );
  };
  return m;
};

/** Arah lampu yang paling berpengaruh pada tokoh: matahari, atau lampu terdekat saat malam. */
export const arahDominan = (k: Keadaan, pos: Arah, lampuDekat?: { pos: Arah; nyala: number }): Arah => {
  if (!lampuDekat || lampuDekat.nyala * 1.2 < k.utama.kuat || lampuDekat.nyala < 0.05) return k.utama.arah;
  const v = lampuDekat.pos.map((x, i) => x - pos[i] - (i === 1 ? 1 : 0));
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
};

/** Perbarui bahan tiap frame: gambar, arah lampu, dan cahaya pantulan agar sisi teduh tetap terbaca. */
export const perbaruiTokoh = (m: BahanTokoh, map: THREE.Texture, arah: Arah, k: Keadaan) => {
  m.map = m.emissiveMap = map;
  m.userData.arah.value.set(...arah);
  m.emissive.setRGB(...k.langit.warna, THREE.SRGBColorSpace).lerp(new THREE.Color(1, 1, 1), 0.35).multiplyScalar(0.12 + 0.2 * k.langit.kuat);
};
