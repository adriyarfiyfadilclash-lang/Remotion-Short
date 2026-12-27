// SkyController: gradasi atmosfer, pendar di sekitar matahari, bulan, bintang, dan awan berlapis yang bergerak.
import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import type { Keadaan } from "./tipe";

const V = `varying vec3 vD; void main(){ vD=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`;
const F = `
varying vec3 vD;
uniform vec3 zenit,tengah,ufuk,awan,warnaMatahari,mthr,bln; uniform float bintang,t,tutupan,kartun;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float h3(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*ns(p); p=p*2.03+vec2(17.,9.); a*=.5; } return s; }
void main(){
  vec3 d=normalize(vD); float y=max(d.y,0.);
  vec3 c=mix(ufuk,tengah,smoothstep(0.,.24,y)); c=mix(c,zenit,smoothstep(.16,.75,y));
  float dm=max(dot(d,mthr),0.); float terbit=smoothstep(-.12,.05,mthr.y);
  c+=warnaMatahari*(pow(dm,18.)*.17+pow(dm,120.)*.35)*terbit;
  float bs=0.; { vec3 g=floor(d*170.); float r=h3(g); vec3 q=fract(d*170.)-.5; bs=step(.989,r)*smoothstep(.42,.05,length(q))*(.65+.35*sin(t*2.+r*900.)); }
  c+=vec3(.85,.9,1.)*bs*bintang*smoothstep(.02,.3,y);
  float db=dot(d,bln); float cakram=smoothstep(.99925,.99945,db);
  c=mix(c,vec3(.96,.95,.88)*(.88+.12*ns(d.xy*90.)),cakram*bintang);
  c+=vec3(.35,.42,.6)*pow(max(db,0.),260.)*.45*bintang;
  c=mix(c,vec3(1.,.97,.88),smoothstep(.9988,.9992,dm)*terbit);
  if(d.y>.015){
    vec2 p=d.xz/(d.y+.16);
    float n=fbm(p*1.15+vec2(t*.035,t*.012)); float n2=fbm(p*2.6+vec2(t*.06,-t*.02)+4.);
    float a=smoothstep(.66-tutupan*.42,.92-tutupan*.42,n*.78+n2*.3);
    float isi=smoothstep(.35,.95,n2);
    if(kartun>.5){
      // Awan bergerombol: tepi jelas, sisi bawah satu tingkat lebih gelap
      vec2 q=p*1.35+vec2(t*.03,t*.01); float g=fbm(q)+.22*(1.-abs(2.*ns(q*4.6)-1.))*.5+.05*ns(q*11.);
      float atas=fbm(q*.985+vec2(.0,-.075))+.22*(1.-abs(2.*ns((q+vec2(0.,-.075))*4.6)-1.))*.5;
      float b=.80-tutupan*.24; a=smoothstep(b,b+.025,g); isi=smoothstep(b+.05,b+.075,atas)*.38;
    }
    vec3 cw=mix(awan,awan*.72+zenit*.12,isi)+warnaMatahari*pow(dm,8.)*.22*terbit;
    c=mix(c,cw,a*.9*smoothstep(.015,.14,d.y));
  }
  gl_FragColor=vec4(c+(h2(gl_FragCoord.xy)-.5)/255.,1.);
}`;

export const Langit: React.FC<{ k: Keadaan; hanyut?: number; kartun?: boolean }> = ({ k, hanyut = 1, kartun = false }) => {
  const frame = useCurrentFrame();
  const m = useMemo(() => {
    const v = () => ({ value: new THREE.Vector3() });
    return new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { zenit: v(), tengah: v(), ufuk: v(), awan: v(), warnaMatahari: v(), mthr: v(), bln: v(), bintang: { value: 0 }, t: { value: 0 }, tutupan: { value: 0 }, kartun: { value: 0 } } });
  }, []);
  const u = m.uniforms;
  u.zenit.value.set(...k.zenit); u.tengah.value.set(...k.tengah); u.ufuk.value.set(...k.ufuk); u.awan.value.set(...k.awan);
  u.warnaMatahari.value.set(1, 0.72, 0.42); u.mthr.value.set(...k.matahari); u.bln.value.set(...k.bulan);
  u.bintang.value = k.bintang; u.t.value = (frame / 30) * hanyut; u.tutupan.value = k.tutupan; u.kartun.value = kartun ? 1 : 0;
  return <mesh material={m} renderOrder={-10}><sphereGeometry args={[150, 48, 32]} /></mesh>;
};
