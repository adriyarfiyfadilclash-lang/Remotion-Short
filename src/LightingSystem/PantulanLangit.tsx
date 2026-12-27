// Cahaya tidak langsung: langit saat itu + warna tanah dijadikan peta lingkungan, jadi pantulan kaca/logam/lantai mengikuti waktu.
import { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { Keadaan } from "./tipe";

const F = `
varying vec3 vD; uniform vec3 zenit,tengah,ufuk,tanah,wm,mthr; uniform float kuat;
void main(){ vec3 d=normalize(vD); float y=max(d.y,0.);
  vec3 c=mix(ufuk,tengah,smoothstep(0.,.24,y)); c=mix(c,zenit,smoothstep(.16,.75,y));
  c+=wm*pow(max(dot(d,mthr),0.),10.)*kuat; c=mix(c,tanah,smoothstep(.02,-.12,d.y));
  gl_FragColor=vec4(c,1.); }`;

export const PantulanLangit: React.FC<{ k: Keadaan; kuat?: number }> = ({ k, kuat = 0.5 }) => {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const alat = useMemo(() => {
    const u = () => ({ value: new THREE.Color() });
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: "varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: F, uniforms: { zenit: u(), tengah: u(), ufuk: u(), tanah: u(), wm: u(), mthr: { value: new THREE.Vector3() }, kuat: { value: 0 } } });
    const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m));
    return { m, s, p: new THREE.PMREMGenerator(gl) };
  }, [gl]);
  useLayoutEffect(() => {
    const u = alat.m.uniforms;
    const isi = (n: string, w: readonly number[]) => (u[n].value as THREE.Color).setRGB(w[0], w[1], w[2], THREE.SRGBColorSpace);
    isi("zenit", k.zenit); isi("tengah", k.tengah); isi("ufuk", k.ufuk); isi("tanah", k.langit.tanah.map((v) => v * 0.7)); isi("wm", k.utama.warna);
    u.mthr.value.set(...k.utama.arah); u.kuat.value = k.utama.kuat * 0.5;
    const rt = alat.p.fromScene(alat.s, 0, 0.1, 20);
    scene.environment = rt.texture;
    scene.environmentIntensity = kuat;
    return () => { scene.environment = null; rt.dispose(); };
  }, [k.jam, k.tutupan, kuat]);
  return null;
};
