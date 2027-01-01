// Lembar cek pemeran: semua tokoh baru dari depan dan serong, tanpa dunia 3D. Hanya untuk memeriksa rupa.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { buatAlat } from "./stikAlat";
import { BARU } from "./pemeranBaru";
import { lukis, RUPA, Siapa } from "./TokohKampung";
const { orang } = buatAlat({ baris: [] }, {}, {});
const Satu: React.FC<{ siapa: Siapa; i: number }> = ({ siapa, i }) => { const r = useRef<HTMLCanvasElement>(null), u = RUPA[siapa].u; useLayoutEffect(() => { lukis(r.current!.getContext("2d")!, siapa, orang(siapa, 20, 0, 0, i % 3 === 1 ? { kepala: [0.6, 0], mata: [0.7, 0], mulut: 0.6 } : i % 3 === 2 ? { kepala: [-0.6, 0.1], senyum: -0.5 } : {}).s, true); }); return <div style={{ width: 300, height: 480, position: "relative" }}><canvas ref={r} width={1152} height={1152} style={{ position: "absolute", width: 500 * u, left: 150 - 250 * u, bottom: 0 }} /><div style={{ position: "absolute", bottom: 0, left: 8, fontSize: 24 }}>{siapa}</div></div>; };
export const LembarTokoh: React.FC = () => <AbsoluteFill style={{ background: "#cfc7b4", display: "flex", flexDirection: "row", flexWrap: "wrap", padding: 20 }}>{Object.keys(BARU).slice(-22).map((s, i) => <Satu key={s} siapa={s as Siapa} i={i} />)}</AbsoluteFill>;
