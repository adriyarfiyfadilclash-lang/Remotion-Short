// Satu berkas suara per adegan, dibuat dari kejadian yang sama dengan animasinya (npm run audio).
import React from "react";
import { Audio, staticFile } from "remotion";
export const SuaraAdegan: React.FC<{ nama: string }> = ({ nama }) => <Audio src={staticFile(`audio/${nama}.wav`)} />;
