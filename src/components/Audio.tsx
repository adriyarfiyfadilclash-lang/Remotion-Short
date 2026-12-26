// Narasi VoxCPM2 + musik latar + SFX tepat waktu + bunyi detak yang sinkron dengan animasi jantung.
import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import data from "../data.json";
import { ADEGAN, AWAL, FPS, PANJANG, TOTAL, narasiAdegan } from "../lib/waktu";

const VOLUME: Record<string, number> = {
  hit: 0.55, whoosh: 0.35, pop: 0.4, ding: 0.4, tick: 0.3, riser: 0.35, zap: 0.4, gelembung: 0.35,
};

const JEDA = Math.round(data.narator.jedaAwal * FPS);

// Rentang frame saat narator bicara, dipakai untuk mengecilkan musik
const BICARA = ADEGAN.map((a, i) => ({ awal: AWAL[i] + JEDA, akhir: AWAL[i] + JEDA + Math.ceil(narasiAdegan(a) * FPS) })).filter((b) => b.akhir > b.awal);

const kecilkan = (f: number): number =>
  BICARA.reduce((v, b) => Math.min(v, interpolate(f, [b.awal - 10, b.awal, b.akhir, b.akhir + 10], [1, 0.45, 0.45, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })), 1);

export const SuaraVideo: React.FC = () => {
  const D = data.detakFrame;
  return (
    <>
      {/* Musik latar lembut, berulang, memudar di awal dan akhir */}
      <Audio
        src={staticFile("musik/latar.wav")}
        loop
        volume={(f) =>
          0.14 * kecilkan(f) * interpolate(f, [0, 30, TOTAL - 60, TOTAL], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
        }
      />

      {ADEGAN.map((a, i) => (
        <React.Fragment key={a.id}>
          {narasiAdegan(a) > 0 && (
            <Sequence from={AWAL[i] + JEDA} durationInFrames={PANJANG[i] - JEDA} layout="none">
              <Audio src={staticFile(`narasi/${a.id}.mp3`)} volume={1} />
            </Sequence>
          )}
          {a.sfx.map((s, j) => (
            <Sequence key={j} from={AWAL[i] + Math.round(s.detik * FPS)} durationInFrames={Math.round(2.5 * FPS)} layout="none">
              <Audio src={staticFile(`sfx/${s.jenis}.wav`)} volume={VOLUME[s.jenis] ?? 0.4} />
            </Sequence>
          ))}
          {a.detak &&
            // Bunyi "dug-dag" pada detak yang sesuai fase animasi (tiap 2 detak agar tidak berlebihan)
            Array.from({ length: Math.ceil(PANJANG[i] / D) + 1 }).map((_, n) => {
              const awalDetak = Math.ceil(AWAL[i] / D) * D + n * D * 2 + Math.round(0.16 * D);
              if (awalDetak >= AWAL[i] + PANJANG[i] - 10 || awalDetak < AWAL[i]) return null;
              return (
                <Sequence key={`d${n}`} from={awalDetak} durationInFrames={D} layout="none">
                  <Audio src={staticFile("sfx/detak.wav")} volume={0.6} />
                </Sequence>
              );
            })}
        </React.Fragment>
      ))}
    </>
  );
};
