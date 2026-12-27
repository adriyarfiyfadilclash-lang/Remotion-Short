// Pintu masuk: <Pencahayaan jam cuaca> membungkus isi dunia; benda di dalamnya memakai useCahaya().
import React, { createContext, useContext } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { keadaanCahaya } from "./DayNightCycle";
import { Langit } from "./Langit";
import type { Cuaca, Keadaan, Warna } from "./tipe";

export { lampu } from "./ArtificialLighting";
export { arahDominan, bahanTokoh, perbaruiTokoh } from "./CharacterLighting2D";
export { jamDunia } from "./WorldClock";
export { kartunkan } from "./GayaKartun";
export { hitungLangit, pasangLangit } from "./CahayaLangit";
export { nyatakan } from "./GayaNyata";
export type { Foto } from "./GayaKartun";
export { Olah } from "./Olah";
export { PantulanLangit } from "./PantulanLangit";
export type { TitikWaktu } from "./WorldClock";
export type { Cuaca, Keadaan } from "./tipe";

const Konteks = createContext<Keadaan>(keadaanCahaya(9.5));
export const useCahaya = () => useContext(Konteks);
export const warna = (w: Warna) => new THREE.Color().setRGB(w[0], w[1], w[2], THREE.SRGBColorSpace);

const PUSAT = new THREE.Vector3(0, 0, -3);

export const Pencahayaan: React.FC<{ jam: number; cuaca?: Cuaca; hanyut?: number; awanKartun?: boolean; children: React.ReactNode }> = ({ jam, cuaca = "cerah", hanyut = 1, awanKartun = false, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const gl = useThree((s) => s.gl);
  const k = keadaanCahaya(jam, cuaca, frame / fps);
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = k.eksposur;
  const a = k.utama.arah;
  return (
    <Konteks.Provider value={k}>
      <Langit k={k} hanyut={hanyut} kartun={awanKartun} />
      <fog attach="fog" args={["#fff", k.kabut.dekat, k.kabut.jauh]} color={warna(k.kabut.warna)} />
      <hemisphereLight color={warna(k.langit.warna)} groundColor={warna(k.langit.tanah)} intensity={k.langit.kuat} />
      <directionalLight
        position={[PUSAT.x + a[0] * 45, PUSAT.y + a[1] * 45, PUSAT.z + a[2] * 45]}
        ref={(l) => { if (l) { l.target.position.copy(PUSAT); l.target.updateMatrixWorld(); } }}
        color={warna(k.utama.warna)} intensity={k.utama.kuat} castShadow
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-normalBias={0.04}
        shadow-camera-left={-19} shadow-camera-right={19} shadow-camera-top={19} shadow-camera-bottom={-19} shadow-camera-near={1} shadow-camera-far={95} />
      {children}
    </Konteks.Provider>
  );
};
