// Gambar video truk. Semua gerak dari trukCerita.ts.
import React from "react";
import * as THREE from "three";
import type { V3 } from "../AudioSystem";
import { Bangku, Bola, Desis, Gergaji, Kereta, PanahTegak, Pompa, Truk, TrukDunia } from "./TrukDunia";
import { Bayang } from "./lukisan";
import { Mobil } from "./kampung/mobil";
import { Isi, KlipStik } from "./KlipStik";
import { Benda, shotDi } from "./trukCerita";

const Tali: React.FC<{ titik: V3[] }> = ({ titik }) => <>{titik.slice(1).map((b, i) => { const a = titik[i], A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); return <mesh key={i} position={A.add(B).multiplyScalar(0.5)} quaternion={q} castShadow><cylinderGeometry args={[0.022, 0.022, d.length(), 8]} /><meshStandardMaterial color="#c9a25e" roughness={0.9} /></mesh>; })}</>;
const IsiTruk: Isi<Benda> = ({ s, b, f, tangan }) => <>
  <TrukDunia />
  {b && <>
    <Truk {...b.truk} />
    {b.antre?.map(([x, w], i) => <React.Fragment key={i}><Mobil pos={[x, 0, 0]} arah={Math.PI / 2} putaran={x / 0.27} cat={w} roda={{ depan: 0, belakang: 0 }} sumbu={1.02} r={0.27} /><Bayang x={x} z={0} l={3.6} d={1.9} k={0.75} /></React.Fragment>)}
    {b.bangku && <Bangku pos={b.bangku} />}{b.bola && <Bola {...b.bola} />}{b.desis && b.desis.kuat > 0.02 && <Desis {...b.desis} f={f} />}
    {b.panah?.map((p, i) => <PanahTegak key={i} {...p} />)}{b.kereta !== undefined && <Kereta z={b.kereta} />}
    {b.tali && <Tali titik={[[b.truk.x - 4.38, 0.9, 0.5], tangan("karso", 1), tangan("karso", 0), tangan("ojek", 1), tangan("ojek", 0), tangan("jupri", 1), tangan("jupri", 0), tangan("jupri", 0).map((v, i) => v - [0.25, 0.5, 0][i]) as V3]} />}
    {b.gergaji && <group position={tangan("karso", 1).map((v, i) => v + (i === 2 ? 0.03 : 0)) as V3} rotation={[0, 0, 0.75]}><Gergaji /></group>}
    {b.pompa !== undefined && <group position={[s.orang(0)[1].pos[0], 0, s.orang(0)[1].pos[2] + 0.1]} scale={0.82}><Pompa tekan={b.pompa} /></group>}
  </>}
</>;
export const DuniaTruk: React.FC = () => <KlipStik shotDi={shotDi} jam={() => 9.6} Isi={IsiTruk} />;
