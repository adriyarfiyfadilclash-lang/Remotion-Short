// Pintu masuk: <Pencahayaan jam cuaca> membungkus isi dunia; benda di dalamnya memakai useCahaya().
import React, { createContext, useContext } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { keadaanCahaya } from "./DayNightCycle";
import { Langit } from "./Langit";
import { aturPantulan } from "./CahayaLangit";
import type { Arah, Cuaca, Keadaan, Warna } from "./tipe";

export { lampu } from "./ArtificialLighting";
export { arahDominan, bahanTokoh, perbaruiTokoh } from "./CharacterLighting2D";
export { jamDunia } from "./WorldClock";
export { kartunkan } from "./GayaKartun";
export { hitungLangit, pasangLangit } from "./CahayaLangit";
export { nyatakan } from "./GayaNyata";
export type { Foto } from "./GayaKartun";
export { gradasiWaktu } from "./Gradasi";
export { Olah } from "./Olah";
export { PantulanLangit } from "./PantulanLangit";
export type { TitikWaktu } from "./WorldClock";
export type { Cuaca, Keadaan } from "./tipe";

const Konteks = createContext<Keadaan>(keadaanCahaya(9.5));
export const useCahaya = () => useContext(Konteks);
export const warna = (w: Warna) => new THREE.Color().setRGB(w[0], w[1], w[2], THREE.SRGBColorSpace);

const putar = (a: Arah, r: number): Arah => [a[0] * Math.cos(r) + a[2] * Math.sin(r), a[1], a[2] * Math.cos(r) - a[0] * Math.sin(r)];
const sesuaikan = (k: Keadaan, r: number, nyata: boolean): Keadaan => ({
  ...k, matahari: putar(k.matahari, r), bulan: putar(k.bulan, r),
  utama: { ...k.utama, arah: putar(k.utama.arah, r), kuat: k.utama.kuat * (nyata ? 1.3 : 1) },
  langit: { ...k.langit, kuat: k.langit.kuat * (nyata ? 1.4 : 1) },
  eksposur: k.eksposur * (nyata ? 1.08 : 1),
});

const PUSAT = new THREE.Vector3(0, 0, -3);

export const Pencahayaan: React.FC<{ jam: number; cuaca?: Cuaca; hanyut?: number; awanKartun?: boolean; /** Arah hadap tempat ini terhadap mata angin (radian): memutar matahari dan bulan mengelilinginya. */ hadap?: number; /** Cahaya gaya nyata: matahari lebih kuat dan hangat, terangnya memantul ke bidang teduh. */ nyata?: boolean; /** Setengah lebar daerah berbayang (meter); makin kecil makin tajam. */ luas?: number; /** Ketajaman peta bayangan (piksel). */ petaBayang?: number; /** 0-1: kilat menerangi langit dan dunia sesaat. */ kilat?: number; pusat?: Arah; children: React.ReactNode }> = ({ jam, cuaca = "cerah", hanyut = 1, awanKartun = false, hadap = 0, nyata = false, luas = 19, petaBayang = 2048, kilat = 0, pusat, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gl = useThree((s) => s.gl);
  const k0 = sesuaikan(keadaanCahaya(jam, cuaca, frame / fps), hadap, nyata);
  const sambar = (w: Warna, p: number): Warna => [w[0] + (0.78 - w[0]) * p * kilat, w[1] + (0.82 - w[1]) * p * kilat, w[2] + (0.98 - w[2]) * p * kilat];
  const k: Keadaan = kilat > 0 ? { ...k0, zenit: sambar(k0.zenit, 0.35), tengah: sambar(k0.tengah, 0.5), ufuk: sambar(k0.ufuk, 0.6), awan: sambar(k0.awan, 0.85), langit: { ...k0.langit, warna: sambar(k0.langit.warna, 0.8), kuat: k0.langit.kuat * (1 + 1.1 * kilat) } } : k0;
  aturPantulan(k);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = k.eksposur;
  const a = k.utama.arah, P = pusat ? new THREE.Vector3(...pusat) : PUSAT;
  return (
    <Konteks.Provider value={k}>
      <Langit k={k} hanyut={hanyut} kartun={awanKartun} />
      <fog attach="fog" args={["#fff", k.kabut.dekat, k.kabut.jauh]} color={warna(k.kabut.warna)} />
      <hemisphereLight color={warna(k.langit.warna)} groundColor={warna(k.langit.tanah)} intensity={k.langit.kuat} />
      <directionalLight
        position={[P.x + a[0] * 45, P.y + a[1] * 45, P.z + a[2] * 45]}
        ref={(l) => { if (l) { l.target.position.copy(P); l.target.updateMatrixWorld(); } }}
        color={warna(k.utama.warna)} intensity={k.utama.kuat} castShadow
        shadow-mapSize={[petaBayang, petaBayang]} shadow-bias={-0.0006} shadow-normalBias={0.04}
        shadow-camera-left={-luas} shadow-camera-right={luas} shadow-camera-top={luas} shadow-camera-bottom={-luas} shadow-camera-near={1} shadow-camera-far={95} />
      {children}
    </Konteks.Provider>
  );
};
