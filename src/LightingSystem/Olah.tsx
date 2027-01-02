// Pengolahan akhir gambar: bayangan sela (ambient occlusion), pendar lampu, kabur jarak, dan butiran halus.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useCurrentFrame } from "remotion";
import type { Gradasi } from "./Gradasi";

const V = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const KEDALAMAN = `
uniform sampler2D dalam; uniform mat4 balik; uniform vec2 px;
vec3 posisi(vec2 u){ float d=texture2D(dalam,u).x; vec4 p=balik*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }`;
const AO = `
#include <packing>
varying vec2 v; uniform mat4 proy; uniform float radius; ${KEDALAMAN}
uniform sampler2D bayang; uniform mat4 keBayang, keDunia; uniform float kuatSinar; uniform vec3 arahSinar;
// Kabut bervolume: menyusuri garis pandang dan bertanya ke peta bayangan apakah titik itu kena matahari
float sinarKabut(float putar){ if(kuatSinar<=0.) return 0.; vec3 a=(keDunia*vec4(0.,0.,0.,1.)).xyz,b=(keDunia*vec4(posisi(v),1.)).xyz; vec3 d=b-a; float L=min(length(d),38.); d=normalize(d); float s=0.;
  for(int i=0;i<30;i++){ float t=L*(float(i)+fract(putar*1.618))/30.; vec3 p=a+d*t; vec4 q=keBayang*vec4(p,1.); q.xyz/=q.w; float kena=.45; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) kena=step(q.z-.0012,unpackRGBAToDepth(texture2D(bayang,q.xy))); s+=kena*exp(-max(p.y,0.)*.16); } float arah=pow(max(dot(d,arahSinar),0.),6.); return s/30.*(1.-exp(-L*.06))*(.55+1.1*arah); }
void main(){
  vec2 g0=mod(floor(gl_FragCoord.xy),4.); float sinar=sinarKabut((g0.x*4.+g0.y)/16.);
  float d0=texture2D(dalam,v).x; if(d0>=.99999){ gl_FragColor=vec4(1.,sinar,1.,1.); return; }
  vec3 p=posisi(v);
  vec3 l=posisi(v-vec2(px.x,0.)),r=posisi(v+vec2(px.x,0.)),b=posisi(v-vec2(0.,px.y)),a=posisi(v+vec2(0.,px.y));
  vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p; vec3 dy=abs(b.z-p.z)<abs(a.z-p.z)?p-b:a-p;
  vec3 n=normalize(cross(dx,dy));
  vec2 g=mod(floor(gl_FragCoord.xy),4.); float putar=(g.x*4.+g.y)/16.*6.2832;
  float jumlah=0.; float besar=radius*proy[1][1]/-p.z*.5;
  for(int i=0;i<28;i++){ float t=(float(i)+.5+fract(putar))/29.; float s=float(i)*2.39996+putar;
    vec2 o=vec2(cos(s)*px.x/px.y,sin(s))*sqrt(t)*t*besar; vec3 q=posisi(v+o)-p; float j=length(q);
    jumlah+=max(0.,dot(n,q)/(j+1e-4)-.12)*smoothstep(radius,radius*.3,j); }
  gl_FragColor=vec4(clamp(1.-jumlah/28.*2.1,0.,1.),sinar,1.,1.);
}`;
const TERANG = `
varying vec2 v; uniform sampler2D gambar; uniform vec2 px; uniform float batas;
void main(){ vec3 c=vec3(0.); for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){ vec3 q=texture2D(gambar,v+vec2(float(i),float(j))*px*1.6).rgb; c+=q*smoothstep(batas,1.,max(q.r,max(q.g,q.b))); } gl_FragColor=vec4(c/25.,1.); }`;
const KABUR = `
varying vec2 v; uniform sampler2D gambar; uniform vec2 arah;
void main(){ vec3 c=vec3(0.); float s=0.; for(int i=-12;i<=12;i++){ float w=exp(-float(i*i)/58.); c+=texture2D(gambar,v+arah*float(i)).rgb*w; s+=w; } gl_FragColor=vec4(c/s,1.); }`;
const AKHIR = `
varying vec2 v; uniform sampler2D gambar,ao,pendar; uniform float kuatAO,kuatPendar,fokus,kabur,benih,garis,warnaKuat,garisLembut,kuatSinar; uniform vec3 warnaSinar,gBayang,gTerang; uniform vec2 gAtur; uniform float kuatGradasi; ${KEDALAMAN}
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233))+benih)*43758.5453); }
float w(vec2 u){ return 1./-posisi(u).z; }
void main(){
  float z=-posisi(v).z; float langit=step(.99999,texture2D(dalam,v).x);
  float coc=clamp(abs(1./fokus-1./min(z,200.))*kabur,0.,7.);
  vec3 c=texture2D(gambar,v).rgb;
  if(coc>.6){ c=vec3(0.); float s=0.; for(int i=0;i<40;i++){ float r=sqrt((float(i)+.5)/40.)*coc; float a=float(i)*2.39996; vec2 u=v+vec2(cos(a),sin(a))*r*px; float zq=-posisi(u).z; float bw=zq<z-.6&&abs(1./fokus-1./zq)*kabur<r*.6?.05:1.; c+=texture2D(gambar,u).rgb*bw; s+=bw; } c/=s; }
  float o=0.,so=0.,sn=0.; for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){ vec2 u=v+(vec2(float(i),float(j))+.5)*px; float bo=1./(.02+abs(-posisi(u).z-z)); vec2 as=texture2D(ao,u).rg; o+=as.r*bo; sn+=as.g*bo; so+=bo; } o/=so; sn/=so;
  float jauh=smoothstep(45.,20.,z);
  c*=mix(vec3(1.),mix(vec3(.10,.08,.09),vec3(1.),o),kuatAO*jauh*(1.-langit));
  if(garis>0.){
    // 1/jarak itu lurus di bidang datar, jadi selisih keduanya hanya muncul di tepi dan lipatan
    vec2 d=px*mix(1.9,.9,smoothstep(3.,26.,z)); float w0=w(v);
    float e=max(abs(w(v-vec2(d.x,0.))+w(v+vec2(d.x,0.))-2.*w0),abs(w(v-vec2(0.,d.y))+w(v+vec2(0.,d.y))-2.*w0))/w0;
    float daun=1.-step(.8,texture2D(gambar,v).a);
    float t=mix(.012,.16,daun); float g=smoothstep(t,t*2.6,e)*mix(1.,.6,daun)*smoothstep(60.,14.,z);
    g*=1.-garisLembut*smoothstep(.6,2.6,coc); c=mix(c,c*vec3(.20,.13,.12),g*garis);
  }
  if(kuatSinar>0.) c=1.-(1.-c)*(1.-clamp(warnaSinar*sn*kuatSinar*smoothstep(8.5,20.,z),0.,.95));
  vec3 p=texture2D(pendar,v).rgb*kuatPendar; c=1.-(1.-c)*(1.-p);
  float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,warnaKuat); c=mix(c,c*c*(3.-2.*c),.18);
  if(kuatGradasi>0.){ float L=dot(c,vec3(.3,.59,.11)); vec3 w=c*mix(gBayang,gTerang,smoothstep(.08,.75,L)); w=mix(vec3(dot(w,vec3(.3,.59,.11))),w,gAtur.x); w=mix(w,w*w*(3.-2.*w),gAtur.y); c=mix(c,clamp(w,0.,1.),kuatGradasi*mix(.25,1.,smoothstep(8.5,20.,z))); }
  vec2 q=v-.5; c*=1.-dot(q,q)*mix(.34,.2,garis);
  c+=(h(gl_FragCoord.xy)-.5)*mix(.022,.006,garis);
  gl_FragColor=vec4(c,1.);
}`;

/** Benda yang bayangannya tidak mungkin jatuh ke dalam bingkai tidak ikut digambar ke peta bayangan. Hasil gambarnya sama, rendernya lebih cepat. */
const pangkasBayangan = (scene: THREE.Scene, camera: THREE.Camera) => {
  scene.updateMatrixWorld();
  camera.updateMatrixWorld();
  let sinar: THREE.DirectionalLight | null = null;
  scene.traverse((o) => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight && l.castShadow) sinar = l; });
  if (!sinar) return;
  const l = sinar as THREE.DirectionalLight, a = new THREE.Vector3().setFromMatrixPosition(l.target.matrixWorld).sub(new THREE.Vector3().setFromMatrixPosition(l.matrixWorld)).normalize();
  const bingkai = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), b = new THREE.Sphere(), c = new THREE.Vector3();
  scene.traverse((o) => {
    const m = o as THREE.InstancedMesh;
    if (!m.isMesh || !(m.castShadow || m.userData.bayangan) || !m.frustumCulled) return;
    m.userData.bayangan = true;
    if (m.isInstancedMesh) { if (!m.boundingSphere) m.computeBoundingSphere(); b.copy(m.boundingSphere!); } else { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); b.copy(m.geometry.boundingSphere!); }
    b.applyMatrix4(m.matrixWorld);
    b.radius += 0.25;
    c.copy(b.center);
    const langkah = b.radius * 0.5, r = b.radius;
    b.radius = r * 1.1;
    let kena = false;
    // Bola benda digeser searah sinar sampai menembus tanah
    for (let t = 0; !kena && b.center.y > -1 - r; t += langkah) { b.center.copy(c).addScaledVector(a, t); kena = bingkai.intersectsSphere(b); if (a.y > -0.05) { kena = true; } }
    m.castShadow = kena;
  });
};

/** Pasang satu kali di dalam <Pencahayaan>. Mengambil alih penggambaran, jadi gambar akhir lewat sini. */
export const Olah: React.FC<{ ao?: number; radius?: number; pendar?: number; batas?: number; fokus?: number; kabur?: number; garis?: number; /** Garis tepi ikut memudar di tempat yang kabur. */ garisLembut?: boolean; warnaKuat?: number; /** Kabut bervolume: berkas matahari di sela benda, 0 = mati. */ sinar?: number; /** Warna diselaraskan menurut jam dan cuaca; tokoh di dekat kamera hampir tidak tersentuh. */ gradasi?: Gradasi }> = ({ ao = 0.85, radius = 0.55, pendar = 0.35, batas = 0.86, fokus = 8, kabur = 0, garis = 0, garisLembut = false, warnaKuat = 0.94, sinar = 0, gradasi }) => {
  const frame = useCurrentFrame();
  const a = useMemo(() => {
    const segi = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    segi.frustumCulled = false;
    const s = new THREE.Scene();
    s.add(segi);
    const m = (f: string, u: string[]) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.fromEntries(u.map((n) => [n, { value: null as unknown }])) });
    return { segi, s, kam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), ao: m(AO, ["dalam", "balik", "px", "proy", "radius", "bayang", "keBayang", "keDunia", "kuatSinar", "arahSinar"]), terang: m(TERANG, ["gambar", "px", "batas"]), kabur: m(KABUR, ["gambar", "arah"]), akhir: m(AKHIR, ["gambar", "ao", "pendar", "dalam", "balik", "px", "kuatAO", "kuatPendar", "fokus", "kabur", "benih", "garis", "warnaKuat", "garisLembut", "kuatSinar", "warnaSinar", "gBayang", "gTerang", "gAtur", "kuatGradasi"]), rt: null as null | Record<"utama" | "ao" | "p1" | "p2", THREE.WebGLRenderTarget> };
  }, []);
  useFrame(({ gl, scene, camera }) => {
    const u = gl.getDrawingBufferSize(new THREE.Vector2());
    if (!a.rt || a.rt.utama.width !== u.x || a.rt.utama.height !== u.y) {
      const utama = new THREE.WebGLRenderTarget(u.x, u.y, { samples: 4, depthTexture: new THREE.DepthTexture(u.x, u.y, THREE.UnsignedIntType), colorSpace: THREE.SRGBColorSpace });
      // Dibaca three.js sebagai layar: pemetaan nada dan warna sama persis dengan tanpa pengolahan
      (utama as unknown as { isXRRenderTarget: boolean }).isXRRenderTarget = true;
      utama.texture.internalFormat = "RGBA8";
      const b = () => new THREE.WebGLRenderTarget(Math.round(u.x / 4), Math.round(u.y / 4));
      a.rt = { utama, ao: new THREE.WebGLRenderTarget(u.x, u.y), p1: b(), p2: b() };
    }
    const { utama, ao: rao, p1, p2 } = a.rt;
    const px = new THREE.Vector2(1 / u.x, 1 / u.y);
    const lukis = (m: THREE.ShaderMaterial, isi: Record<string, unknown>, ke: THREE.WebGLRenderTarget | null) => {
      for (const [n, v] of Object.entries(isi)) m.uniforms[n].value = v;
      a.segi.material = m as never;
      gl.setRenderTarget(ke);
      gl.render(a.s, a.kam);
    };
    pangkasBayangan(scene, camera);
    gl.setRenderTarget(utama);
    gl.render(scene, camera);
    const dasar = { dalam: utama.depthTexture, balik: camera.projectionMatrixInverse, px };
    let surya: THREE.DirectionalLight | null = null;
    if (sinar > 0) scene.traverse((o) => { const l = o as THREE.DirectionalLight; if (l.isDirectionalLight && l.castShadow) surya = l; });
    const l = surya as THREE.DirectionalLight | null, kuatSinar = l?.shadow.map ? sinar : 0, nol = new THREE.Matrix4();
    if (ao > 0 || kuatSinar > 0) lukis(a.ao, { ...dasar, proy: camera.projectionMatrix, radius, kuatSinar, bayang: l?.shadow.map?.texture ?? null, keBayang: l?.shadow.matrix ?? nol, keDunia: camera.matrixWorld, arahSinar: l ? l.position.clone().sub(l.target.position).normalize() : new THREE.Vector3(0, 1, 0) }, rao);
    lukis(a.terang, { gambar: utama.texture, px, batas }, p1);
    for (const g of [1, 2.6]) {
      lukis(a.kabur, { gambar: p1.texture, arah: new THREE.Vector2((4 * g) / u.x, 0) }, p2);
      lukis(a.kabur, { gambar: p2.texture, arah: new THREE.Vector2(0, (4 * g) / u.y) }, p1);
    }
    lukis(a.akhir, { ...dasar, gambar: utama.texture, ao: rao.texture, pendar: p1.texture, kuatAO: ao, kuatPendar: pendar, fokus, kabur, garis, garisLembut: garisLembut ? 1 : 0, warnaKuat, kuatGradasi: gradasi ? 1 : 0, gBayang: new THREE.Vector3(...(gradasi?.bayang ?? [1, 1, 1])), gTerang: new THREE.Vector3(...(gradasi?.terang ?? [1, 1, 1])), gAtur: new THREE.Vector2(gradasi?.jenuh ?? 1, gradasi?.kontras ?? 0), kuatSinar, warnaSinar: l ? new THREE.Vector3(l.color.r, l.color.g, l.color.b).lerp(new THREE.Vector3(1, 1, 1), 0.35) : new THREE.Vector3(1, 1, 1), benih: (frame % 97) * 0.13 }, null);
  }, 1);
  return null;
};
