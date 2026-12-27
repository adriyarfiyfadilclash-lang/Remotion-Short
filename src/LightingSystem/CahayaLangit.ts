// Teduh sungguhan: seberapa banyak langit yang terlihat dari tiap titik ruang, dihitung sekali dari bentuk dunia
// oleh scripts/hitung-langit.mjs dan disimpan di public/dunia/langit. Jalankan ulang skrip itu bila bangunan atau pohon berubah.
// Bagian dalam bangunan, bawah atap, dan sela benda jadi gelap wajar, bukan seterang halaman.
import * as THREE from "three";
import type { Keadaan } from "./tipe";

const KOTAK = { min: new THREE.Vector3(-12, -0.3, -18), uk: new THREE.Vector3(19, 6.4, 26) };
const SEL = 0.2, ARAH = 40, KOLOM = 8, PETA = 320;
const N = [KOTAK.uk.x, KOTAK.uk.y, KOTAK.uk.z].map((v) => Math.round(v / SEL));

/** Dipakai bersama oleh semua bahan nyata. */
export const LANGIT = { langitVol: { value: null as THREE.Data3DTexture | null }, langitMin: { value: KOTAK.min }, langitUk: { value: KOTAK.uk }, pantulTanah: { value: new THREE.Color() } };

/** Terang matahari yang memantul dari jalan dan tembok ke bidang yang tidak kena sinar langsung. */
export const aturPantulan = (k: Keadaan) => {
  LANGIT.pantulTanah.value.setRGB(...k.utama.warna, THREE.SRGBColorSpace).multiply(new THREE.Color(1, 0.86, 0.68)).multiplyScalar(k.utama.kuat * Math.max(0, k.utama.arah[1]) * 0.34);
};

/** GLSL: kadar cahaya langit (0-1) di titik `p` dunia dengan arah muka `n`. */
export const GLSL_LANGIT = `
uniform highp sampler3D langitVol; uniform vec3 langitMin, langitUk, pantulTanah; varying vec3 dNyata;
float bukaan = .5;
float kadarLangit( vec3 p, vec3 n ){
  vec3 q = ( p + n * .24 - langitMin ) / langitUk;
  vec3 t = min( q, 1. - q ); float dalam = smoothstep( 0., .03, min( t.x, min( t.y, t.z ) ) );
  vec4 s = texture( langitVol, q );
  bukaan = mix( .5, s.w, dalam );
  float k = clamp( ( .25 * s.w + .5 * dot( s.xyz * 2. - 1., n ) ) / max( .25 + .25 * n.y, .12 ), 0., 1.1 );
  return mix( 1., k, dalam );
}`;

let terpasang: ArrayBuffer | null = null;
/** Pasang hasil hitungan yang tersimpan. */
export const pasangLangit = (isi: ArrayBuffer) => {
  if (terpasang === isi) return;
  if (isi.byteLength !== N[0] * N[1] * N[2] * 4) throw new Error("Berkas cahaya langit tidak cocok ukurannya; jalankan scripts/hitung-langit.mjs");
  terpasang = isi;
  const vol = new THREE.Data3DTexture(new Uint8Array(isi), N[0], N[1], N[2]);
  vol.minFilter = vol.magFilter = THREE.LinearFilter; vol.unpackAlignment = 1; vol.needsUpdate = true;
  LANGIT.langitVol.value = vol;
};

/** Hitung dari bentuk dunia (hanya untuk scripts/hitung-langit.mjs). Benda bernama "pelaku" dilewati karena berpindah tiap frame. */
export const hitungLangit = (gl: THREE.WebGLRenderer, scene: THREE.Scene): Uint8Array => {
  const baris = ARAH / KOLOM;
  const peta = new THREE.WebGLRenderTarget(PETA * KOLOM, PETA * baris, { depthTexture: new THREE.DepthTexture(PETA * KOLOM, PETA * baris, THREE.UnsignedIntType), minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const tutup: THREE.Object3D[] = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (o.visible && (o.name === "pelaku" || (m.isMesh && !(m.castShadow || m.userData.bayangan)))) { tutup.push(o); o.visible = false; }
  });
  const hitam = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  const lama = { bahan: scene.overrideMaterial, bersih: gl.autoClear, bayang: gl.shadowMap.autoUpdate, kabut: scene.fog, latar: scene.background };
  scene.overrideMaterial = hitam; scene.fog = null; scene.background = null; gl.autoClear = false; gl.shadowMap.autoUpdate = false;
  gl.setRenderTarget(peta); gl.clear();
  const pusat = KOTAK.min.clone().addScaledVector(KOTAK.uk, 0.5), r = KOTAK.uk.length() / 2;
  const kam = new THREE.OrthographicCamera(-r, r, r, -r, 0.1, r * 2 + 30);
  const arah: THREE.Vector3[] = [], mat: THREE.Matrix4[] = [];
  for (let i = 0; i < ARAH; i++) {
    // Tersebar rata di setengah bola langit
    const y = (i + 0.5) / ARAH, a = i * 2.39996323, d = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
    kam.position.copy(pusat).addScaledVector(d, r + 30); kam.up.set(0, y > 0.98 ? 0 : 1, y > 0.98 ? 1 : 0); kam.lookAt(pusat); kam.updateMatrixWorld();
    arah.push(d); mat.push(new THREE.Matrix4().multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    peta.viewport.set((i % KOLOM) * PETA, Math.floor(i / KOLOM) * PETA, PETA, PETA);
    peta.scissor.copy(peta.viewport); peta.scissorTest = true;
    gl.setRenderTarget(peta); gl.render(scene, kam);
  }
  scene.overrideMaterial = lama.bahan; scene.fog = lama.kabut; scene.background = lama.latar;
  tutup.forEach((o) => { o.visible = true; });
  // Tiap lapis ruang dilukis, dibaca kembali, lalu dirangkai jadi tekstur ruang
  const lukis = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false,
    vertexShader: "out vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `in vec2 v; out vec4 hasil; uniform highp sampler2D peta; uniform vec3 mn,uk; uniform float z; uniform vec3 arah[${ARAH}]; uniform mat4 mat[${ARAH}];
void main(){ vec3 p=mn+vec3(v,z)*uk; vec4 s=vec4(0.);
  for(int i=0;i<${ARAH};i++){ vec3 q=(mat[i]*vec4(p,1.)).xyz*.5+.5; vec2 u=(vec2(float(i%${KOLOM}),float(i/${KOLOM}))+q.xy)/vec2(${KOLOM}.,${baris}.);
    s+=step(q.z-.0012,texture(peta,u).x)*vec4(arah[i],1.); }
  s/=${ARAH}.; hasil=vec4(s.xyz*.5+.5,s.w); }`,
    uniforms: { peta: { value: peta.depthTexture }, mn: { value: KOTAK.min }, uk: { value: KOTAK.uk }, z: { value: 0 }, arah: { value: arah }, mat: { value: mat } },
  });
  const lembar = new THREE.WebGLRenderTarget(N[0], N[1]), s2 = new THREE.Scene(), segi = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lukis);
  segi.frustumCulled = false; s2.add(segi);
  const isi = new Uint8Array(N[0] * N[1] * 4), semua = new Uint8Array(N[0] * N[1] * N[2] * 4);
  for (let k = 0; k < N[2]; k++) {
    lukis.uniforms.z.value = (k + 0.5) / N[2];
    gl.setRenderTarget(lembar); gl.render(s2, kam);
    gl.readRenderTargetPixels(lembar, 0, 0, N[0], N[1], isi);
    semua.set(isi, k * isi.length);
  }
  gl.setRenderTarget(null); gl.autoClear = lama.bersih; gl.shadowMap.autoUpdate = lama.bayang;
  [peta, lembar].forEach((x) => x.dispose()); peta.depthTexture?.dispose(); hitam.dispose(); lukis.dispose(); segi.geometry.dispose();
  return semua;
};
