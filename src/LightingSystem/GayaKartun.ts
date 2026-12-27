// Gaya kartun untuk dunia 3D: cahaya bertingkat dan tekstur foto yang disederhanakan jadi sapuan warna.
import * as THREE from "three";

/** Tekstur foto: `halus` = seberapa kabur, `kadar` = sisa corak (0 = polos), `sapuan` = corak dibulatkan jadi bidang warna. */
export type Foto = { halus: number; kadar: number; sapuan: boolean };

const cahaya = THREE.ShaderChunk.lights_physical_pars_fragment.replace(
  "float dotNL = saturate( dot( geometryNormal, directLight.direction ) );",
  `float nl = dot( geometryNormal, directLight.direction );
  float dotNL = smoothstep( .02, .07, nl ) * .5 + smoothstep( .42, .47, nl ) * .42;`,
).replace("reflectedLight.directSpecular += irradiance *", "reflectedLight.directSpecular += .2 * irradiance *");
if (cahaya === THREE.ShaderChunk.lights_physical_pars_fragment) throw new Error("Potongan shader cahaya three.js berubah; sesuaikan GayaKartun.ts");

const angka = (n: number) => n.toFixed(3);

const pasang = (m: THREE.MeshStandardMaterial) => {
  const foto = m.userData.foto as Foto | undefined;
  const daun = m.userData.daun as "helai" | "tajuk" | undefined;
  m.normalScale?.multiplyScalar(foto ? 0.2 : 1);
  m.onBeforeCompile = (s) => {
    let f = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", cahaya);
    if (foto) f = f.replace("#include <map_fragment>", `
#ifdef USE_MAP
  vec4 smp = texture2D( map, vMapUv, ${angka(foto.halus)} );
  smp.a = texture2D( map, vMapUv ).a;
  ${foto.sapuan ? `vec3 rata = textureLod( map, vMapUv, 9. ).rgb;
  float nada = dot( smp.rgb, vec3( .3, .59, .11 ) ) / max( dot( rata, vec3( .3, .59, .11 ) ), .001 );
  float t4 = nada * 5.; nada = ( floor( t4 ) + smoothstep( .35, .65, fract( t4 ) ) ) / 5.;
  smp.rgb = rata * ( 1. + ( nada - 1. ) * ${angka(foto.kadar)} );` : ""}
  diffuseColor *= smp;
#endif`);
    if (daun) f = f.replace("#include <dithering_fragment>", "#include <dithering_fragment>\n  gl_FragColor.a = .5;"); // tanda bagi garis tepi
    if (daun === "tajuk") {
      f = f.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
      // Semua daun satu gerombol memakai arah gerombolnya, jadi terang-gelapnya menyatu
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 arahTajuk;").replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\n  transformedNormal = normalMatrix * arahTajuk;");
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `kartun-${JSON.stringify(foto ?? 0)}-${daun ?? ""}`;
  m.needsUpdate = true;
};

/** Panggil sebelum menggambar; tiap bahan hanya diproses sekali. */
export const kartunkan = (scene: THREE.Object3D) => scene.traverse((o) => {
  if (!(o instanceof THREE.Mesh)) return;
  for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
    if (!(m instanceof THREE.MeshStandardMaterial) || SUDAH.has(m)) continue;
    SUDAH.add(m);
    pasang(m);
  }
});
const SUDAH = new WeakSet<THREE.Material>();
