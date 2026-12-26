import type { JalurSuara } from "./tipe";
/** Pemeriksaan jalur sebelum dibuat menjadi berkas. Daftar kosong = aman. */
export const periksaJalur = (j: JalurSuara): string[] => {
  const salah: string[] = [];
  const id = new Set<string>(), tempat = new Set<string>();
  const akhir: Record<string, number> = {};
  for (const s of j.sesaat) {
    if (id.has(s.id)) salah.push(`id ganda ${s.id}`);
    id.add(s.id);
    const t = `${s.benda}|${s.aset}|${s.f}|${s.pos.map((x) => x.toFixed(2))}`;
    if (tempat.has(t)) salah.push(`bunyi ganda ${s.id} di frame ${s.f}`);
    tempat.add(t);
    if (!Number.isInteger(s.f) || s.f < 0 || s.f > j.total) salah.push(`${s.id} di luar adegan (frame ${s.f})`);
    if (akhir[s.aset] === s.variasi) salah.push(`${s.id} mengulang sampel yang sama berturut-turut`);
    akhir[s.aset] = s.variasi;
    if ([s.volumeDb, s.pan, s.pitch, s.energi].some((x) => !Number.isFinite(x))) salah.push(`${s.id} punya nilai tidak sah`);
  }
  for (const k of j.kontinu)
    for (const n of ["kuat", "nada", "pan", "redamDb", "halangan"] as const)
      if (k[n].length !== j.total + 1 || k[n].some((x) => !Number.isFinite(x))) salah.push(`${k.id}: kurva ${n} tidak lengkap`);
  return salah;
};
