// Pusat kejadian dunia. Semua kejadian dihitung sekali di awal menjadi satu daftar berurutan,
// jadi setiap frame bisa dirender terpisah dan hasilnya selalu sama.
import { KondisiBenda, terapkan } from "./WorldState";

export type Kejadian = { f: number; jenis: string; benda: string; kuat?: number; sebab?: string };
export type Dunia = { benda: Record<string, KondisiBenda>; daftar: Benda[] };
export type Benda = { id: string; material: string; jaringan?: string; terkunci?: boolean };
/** Aturan sebab-akibat: menerima satu kejadian, mengembalikan akibat-akibatnya. */
export type Aturan = (k: Kejadian, dunia: Dunia) => Kejadian[];

export const jalankanRantai = (daftar: Benda[], awal: Kejadian[], aturan: Aturan[]): Kejadian[] => {
  const antre = [...awal];
  const hasil: Kejadian[] = [];
  const dunia: Dunia = { daftar, benda: Object.fromEntries(daftar.map((b) => [b.id, {}])) };
  while (antre.length) {
    if (hasil.length > 500) throw new Error("Reaksi berantai tidak berhenti: periksa aturan yang saling memicu");
    antre.sort((a, b) => a.f - b.f);
    const k = antre.shift()!;
    const lama = dunia.benda[k.benda];
    if (!lama) throw new Error(`Kejadian "${k.jenis}" menunjuk benda yang tidak terdaftar: ${k.benda}`);
    const baru = terapkan(lama, k);
    if (!baru) continue; // tidak masuk akal, misalnya benda pecah jatuh lagi
    dunia.benda[k.benda] = baru;
    hasil.push(k);
    for (const a of aturan)
      for (const akibat of a(k, dunia)) {
        if (akibat.f < k.f) throw new Error(`Akibat "${akibat.jenis}" terjadi sebelum sebabnya "${k.jenis}"`);
        antre.push({ ...akibat, sebab: `${k.jenis}:${k.benda}` });
      }
  }
  return hasil;
};
