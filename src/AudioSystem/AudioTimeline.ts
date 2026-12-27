// Menggabungkan semua sumber bunyi satu adegan menjadi satu jalur. Tidak ada waktu SFX yang ditulis tangan.
import { bunyiKontak, Kontak } from "./CollisionAudio";
import { LAPIS } from "./AudioMixer";
import { doppler, jarakKe, panKe, redamJarak } from "./SpatialAudio";
import type { Akustik, Dialog, JalurSuara, Kamera, Lapis, V3 } from "./tipe";

export type Mesin = { benda: string; aset: string; pos: (f: number) => V3; kuat: (f: number) => number; nada?: (f: number) => number; halangan?: (f: number) => number; lapis: Lapis; volumeDb?: number };

const acak = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 100000) / 100000; };
const VARIASI = 8;

export const susunJalur = (o: { nama: string; total: number; akustik: Akustik; kamera: (f: number) => Kamera; kontak: Kontak[]; mesin: Mesin[]; dialog?: Dialog[]; penguatDb?: number; /** Frame saat gambar berganti sudut; perpindahan kamera di situ bukan gerak, jadi nada tidak bergeser. */ potong?: number[] }): JalurSuara => {
  const terakhir: Record<string, number> = {};
  const nomor: Record<string, number> = {};
  const r = (x: number) => Math.round(x * 1e4) / 1e4;
  const sesaat = [...o.kontak].sort((a, b) => a.f - b.f).map((k) => {
    const s = bunyiKontak(k, o.kamera, o.akustik);
    const urut = (nomor[k.benda + s.jenis] = (nomor[k.benda + s.jenis] ?? 0) + 1);
    const id = `${k.benda}/${s.jenis}/${urut}`;
    // Variasi berbenih; tidak pernah sama dengan yang baru saja dipakai aset itu
    let v = Math.floor(acak(id) * VARIASI);
    if (v === terakhir[s.aset]) v = (v + 1) % VARIASI;
    terakhir[s.aset] = v;
    return { id, ...s, variasi: v, pitch: r(1 + (acak(id + "p") - 0.5) * 0.08), volumeDb: r(s.volumeDb + (acak(id + "v") - 0.5) * 1.6), pan: r(s.pan), jarak: r(s.jarak), halangan: r(s.halangan), kecepatan: r(s.kecepatan), energi: r(s.energi) };
  });
  const fr = Array.from({ length: o.total + 1 }, (_, f) => f);
  const kontinu = o.mesin.map((m) => ({
    id: `${m.benda}/${m.aset}`, benda: m.benda, aset: m.aset, akustik: o.akustik, lapis: m.lapis, prioritas: LAPIS[m.lapis].prioritas,
    volumeDb: LAPIS[m.lapis].db + (m.volumeDb ?? 0),
    kuat: fr.map((f) => r(Math.max(0, m.kuat(f)))),
    nada: fr.map((f) => r((m.nada?.(f) ?? 1) * (o.potong?.includes(f) ? 1 : doppler(o.kamera, m.pos, Math.max(1, f))))),
    pan: fr.map((f) => r(panKe(o.kamera(f), m.pos(f)))),
    redamDb: fr.map((f) => r(redamJarak(jarakKe(o.kamera(f), m.pos(f))))),
    halangan: fr.map((f) => r(m.halangan?.(f) ?? 0)),
  }));
  return { nama: o.nama, fps: 30, total: o.total, akustik: o.akustik, sesaat, kontinu, dialog: o.dialog ?? [], ...(o.penguatDb ? { penguatDb: o.penguatDb } : {}) };
};
