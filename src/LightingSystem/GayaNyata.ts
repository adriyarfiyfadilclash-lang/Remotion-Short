// Gaya nyata untuk dunia 3D: tekstur foto dan cahaya halus apa adanya, ditambah ketidaksempurnaan
// (belang usia, debu, lembap di kaki dinding, permukaan tidak rata). Tokoh 2D tidak tersentuh karena bukan bahan standar.
import * as THREE from "three";
import { GLSL_LANGIT, LANGIT } from "./CahayaLangit";

/** Derau yang bisa disambung: R = belang besar, G/B = kemiringan permukaan, A = bintik halus. */
let derau: THREE.DataTexture | null = null;
export const petaDerau = () => {
  if (derau) return derau;
  const N = 256, isi = new Uint8Array(N * N * 4);
  const h = (x: number, y: number, s: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
  const nilai = (x: number, y: number, k: number, s: number) => {
    const u = (x / N) * k, v = (y / N) * k, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), m = (n: number) => ((n % k) + k) % k;
    return (h(m(i), m(j), s) * (1 - p) + h(m(i + 1), m(j), s) * p) * (1 - q) + (h(m(i), m(j + 1), s) * (1 - p) + h(m(i + 1), m(j + 1), s) * p) * q;
  };
  const besar = (x: number, y: number) => [4, 8, 16, 32, 64].reduce((t, k, i) => t + nilai(x, y, k, i) * 0.52 ** (i + 1), 0) / 0.99;
  const halus = (x: number, y: number) => nilai(x, y, 32, 9) * 0.5 + nilai(x, y, 64, 10) * 0.3 + nilai(x, y, 128, 11) * 0.2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4, a = halus(x, y), c = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
    isi[o] = c((besar(x, y) - 0.5) * 1.9 + 0.5); isi[o + 1] = c(0.5 + (halus(x + 1, y) - a) * 2.2); isi[o + 2] = c(0.5 + (halus(x, y + 1) - a) * 2.2); isi[o + 3] = c(a);
  }
  derau = new THREE.DataTexture(isi, N, N, THREE.RGBAFormat);
  derau.wrapS = derau.wrapT = THREE.RepeatWrapping;
  derau.minFilter = THREE.LinearMipmapLinearFilter; derau.magFilter = THREE.LinearFilter;
  derau.generateMipmaps = true; derau.anisotropy = 4; derau.needsUpdate = true;
  return derau;
};

const DEPAN = `
uniform sampler2D derau; varying vec3 tNyata;
vec2 petak(vec3 p, vec3 n){ n=abs(n); return n.y>n.x&&n.y>n.z?p.xz:n.x>n.z?p.zy:p.xy; }`;

const pasang = (m: THREE.MeshStandardMaterial, halus: boolean) => {
  const foto = !!m.userData.foto, daun = m.userData.daun as string | undefined, air = !!m.userData.air, gerak = !!m.userData.bergerak, isi = !!m.userData.isiTajuk;
  if (air) { m.roughness = 0.03; m.opacity = 1; m.envMapIntensity = 2.6; }
  // Rona asli tekstur dipertahankan separuh, supaya tanah tetap berwarna tanah
  const rata = m.userData.rata as [number, number, number] | undefined;
  if (rata) { const l = rata[0] * 0.3 + rata[1] * 0.59 + rata[2] * 0.11; m.color.setRGB(m.color.r * Math.sqrt(rata[0] / l), m.color.g * Math.sqrt(rata[1] / l), m.color.b * Math.sqrt(rata[2] / l)); }
  if (halus && foto) m.normalScale?.multiplyScalar(0.55);
  const asli = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    asli.call(m, s, r);
    s.uniforms.derau = { value: petaDerau() };
    Object.assign(s.uniforms, LANGIT);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 tNyata, dNyata;${daun === "tajuk" ? "\nattribute vec3 arahTajuk;" : ""}`)
      .replace("#include <project_vertex>", `#include <project_vertex>
  { vec4 q = vec4( transformed, 1. );
  #ifdef USE_INSTANCING
    q = instanceMatrix * q;
  #endif
  tNyata = ${gerak ? "q.xyz * 3." : "( modelMatrix * q ).xyz"}; dNyata = ( modelMatrix * q ).xyz; }`);
    // Tajuk pohon: arah tiap daun dicampur arah gerombolnya, jadi pohon punya sisi terang dan teduh
    if (daun === "tajuk") s.vertexShader = s.vertexShader.replace("#include <defaultnormal_vertex>", "#include <defaultnormal_vertex>\n  transformedNormal = normalize( transformedNormal ) * .45 + normalMatrix * arahTajuk * .75;");
    let f = s.fragmentShader.replace("#include <common>", `#include <common>${DEPAN}${GLSL_LANGIT}`)
      // Yang tertutup dari langit hanya menerima sisa pantulan hangat dari sekitarnya
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>
  { vec3 nL = inverseTransformDirection( normal, viewMatrix ); float langitK = kadarLangit( dNyata, nL );
    vec3 teduh = mix( vec3( .36, .315, .27 ), vec3( 1. ), langitK );
    reflectedLight.indirectDiffuse *= teduh;
    reflectedLight.indirectDiffuse += pantulTanah * diffuseColor.rgb * RECIPROCAL_PI * ( .75 - .25 * nL.y ) * ( .25 + 1.5 * min( bukaan, .5 ) ); reflectedLight.indirectSpecular *= mix( .2, 1., langitK ); }`);
    if (daun === "tajuk") f = f.replace("#include <normal_fragment_begin>", THREE.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
    // Tekstur dilembutkan jadi sapuan warna: bentuk noda dan serat tetap ada, butiran fotonya hilang
    if (halus && foto && !daun) f = f.replace("#include <map_fragment>", `
#ifdef USE_MAP
  vec4 sH = texture2D( map, vMapUv, 2.6 ); vec3 rataH = textureLod( map, vMapUv, 9. ).rgb;
  diffuseColor *= vec4( mix( rataH, sH.rgb, .8 ), texture2D( map, vMapUv ).a );
#endif
#include <map_fragment>`).replace("#endif\n#include <map_fragment>", "#endif\n/*peta*/");
    // Isi tajuk: gumpalan halus dilubangi jadi rumpun daun gelap di sela daun satuan
    if (isi) f = f.replace("#include <map_fragment>", `
  vec2 uT = petak( tNyata, normalize( cross( dFdx( tNyata ), dFdy( tNyata ) ) ) ); vec4 dT = texture2D( derau, uT * .9 );
  if ( dT.a < .47 ) discard;
  diffuseColor.rgb *= .28 + .5 * dT.r;`);
    if (air) {
      // Air banjir kampung: cokelat keruh, beriak, memantulkan langit; arusnya sudah ada di UV
      f = f.replace("#include <map_fragment>", `
  float lumpur = texture2D( derau, vMapUv * vec2( .5, .22 ) ).r, buih = texture2D( derau, vMapUv * vec2( 1.9, .5 ) + 3. ).a;
  diffuseColor.rgb = mix( vec3( .105, .072, .038 ), vec3( .20, .145, .082 ), lumpur ) * ( .9 + .25 * smoothstep( .62, .8, buih ) );
  // Tepi luapan menipis di atas aspal, bukan terpotong
  diffuseColor.a *= mix( .94, smoothstep( .004, .05, tNyata.y ) * .94, smoothstep( -1.62, -1.45, tNyata.x ) );`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec2 a = texture2D( derau, vMapUv * vec2( .3, .22 ) ).gb + texture2D( derau, vMapUv * vec2( .5, .4 ) + 5.3 ).gb - 1.;
    normal = normalize( normal + ( viewMatrix * vec4( a.x, 0., a.y, 0. ) ).xyz * .22 ); }`)
        // Makin landai sudut pandangnya, makin kuat pantulan langit; riak membuatnya pecah-pecah
        .replace("#include <opaque_fragment>", `{ float landai = pow( 1. - saturate( dot( normal, normalize( vViewPosition ) ) ), 3. );
    float kilau = texture2D( derau, vMapUv * vec2( .7, .35 ) + 1.7 ).a;
    outgoingLight = mix( outgoingLight, vec3( .50, .58, .66 ) * ( .55 + .9 * smoothstep( .38, .66, kilau ) ), landai * .75 ); }
  #include <opaque_fragment>`);
    } else if (!daun) {
      f = f.replace(f.includes("/*peta*/") ? "/*peta*/" : "#include <map_fragment>", `${f.includes("/*peta*/") ? "" : "#include <map_fragment>"}
  ${m.flatShading ? "vec3 nD = normalize( cross( dFdx( tNyata ), dFdy( tNyata ) ) );" : "vec3 nD = inverseTransformDirection( normalize( vNormal ), viewMatrix );"} vec2 uD = petak( tNyata, nD );
  vec4 d1 = texture2D( derau, uD * .31 + tNyata.y * .02 ), d2 = texture2D( derau, uD * 1.7 );
  // Cat dan plastik tidak pernah sejenuh warna di layar
  diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( .3, .59, .11 ) ) ), diffuseColor.rgb, ${foto ? ".86" : ".84"} );
  diffuseColor.rgb *= ${foto ? "( .84 + .32 * d1.r )" : "( .74 + .3 * d1.r + .22 * d2.a )"};
  ${gerak ? "" : `float tegak = 1. - smoothstep( .3, .7, abs( nD.y ) );
  // Lembap dan cipratan tanah di kaki dinding, debu tipis di permukaan datar
  float lembap = tegak * smoothstep( .75 * ( .35 + d1.r ), 0., tNyata.y ) * ( .55 + .45 * d2.a );
  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( .47, .41, .32 ), lembap * .8 );
  float luntur = tegak * smoothstep( .5, .9, texture2D( derau, vec2( uD.x * 1.1, uD.y * .07 ) ).r ) * .13;
  diffuseColor.rgb *= 1. - luntur;`}`)
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
  roughnessFactor = clamp( roughnessFactor * ( .8 + .4 * d1.r ), .04, 1. );`)
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  { vec2 a = d2.gb - .5; vec3 b = abs( nD ), t = b.y > b.x && b.y > b.z ? vec3( a.x, 0., a.y ) : b.x > b.z ? vec3( 0., a.y, a.x ) : vec3( a.x, a.y, 0. );
    normal = normalize( normal + ( viewMatrix * vec4( t, 0. ) ).xyz * ${foto ? ".12" : ".34"} ); }`);
    }
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => `nyata-${foto}-${daun ?? ""}-${air}-${gerak}-${m.flatShading}-${isi}-${halus}`;
  m.needsUpdate = true;
};

const SUDAH = new WeakSet<THREE.Material>();
/** Panggil sebelum menggambar; tiap bahan hanya diproses sekali. */
export const nyatakan = (scene: THREE.Object3D, halus = false) => scene.traverse((o) => {
  if (!(o instanceof THREE.Mesh)) return;
  for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
    if (!(m instanceof THREE.MeshStandardMaterial) || SUDAH.has(m)) continue;
    SUDAH.add(m);
    pasang(m, halus);
  }
});
