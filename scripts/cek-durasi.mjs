// Cek durasi video sebelum render: harus 120-178 detik (2:00-2:58)
import { createHash } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../src/data.json", import.meta.url), "utf8"));
const fps = data.fps;
const narasi = JSON.parse(readFileSync(new URL("../src/narasi.json", import.meta.url), "utf8"));
const { suara, profil, seed, jedaAwal, jedaAkhir } = data.narator;

// Harus sama dengan fungsi kunci di scripts/buat-narasi.py
const kunci = (...bagian) => createHash("sha256").update(bagian.join("|")).digest("hex").slice(0, 16);
const kunciSuara = kunci(profil || suara, String(seed));
const bernarasi = data.adegan.filter((a) => a.narasi?.trim());
const usang = bernarasi.filter((a) => narasi.adegan[a.id]?.kunci !== kunci(kunciSuara, a.narasi.trim()));
if (usang.length) {
  console.error(`GAGAL: narasi belum dibuat ulang untuk: ${usang.map((a) => a.id).join(", ")}. Jalankan scripts/buat-narasi.py.`);
  process.exit(1);
}

// Rumus panjang adegan sama dengan src/lib/waktu.ts
const frame = data.adegan.reduce((t, a) => {
  const n = a.narasi?.trim() ? narasi.adegan[a.id].detik : 0;
  return t + Math.round(Math.max(a.detik, n ? jedaAwal + n + jedaAkhir : 0) * fps);
}, 0);
const detik = frame / fps;
const mm = Math.floor(detik / 60);
const ss = String(Math.round(detik % 60)).padStart(2, "0");

// Pastikan semua file suara yang dipakai benar-benar ada
const hilang = [];
const perlu = new Set(["musik/latar.wav", "sfx/detak.wav"]);
data.adegan.forEach((a) => a.sfx.forEach((s) => perlu.add(`sfx/${s.jenis}.wav`)));
bernarasi.forEach((a) => perlu.add(`narasi/${a.id}.mp3`));
perlu.forEach((f) => {
  if (!existsSync(new URL(`../public/${f}`, import.meta.url))) hilang.push(f);
});

if (hilang.length) {
  console.error(`GAGAL: file suara tidak ditemukan di folder public/: ${hilang.join(", ")}`);
  process.exit(1);
}
if (detik < 120) {
  console.error(`GAGAL: durasi ${mm}:${ss} terlalu pendek. Minimal 2:00. Tambah "detik" di src/data.json.`);
  process.exit(1);
}
if (detik > 178) {
  console.error(`GAGAL: durasi ${mm}:${ss} terlalu panjang. Maksimal 2:58. Kurangi "detik" di src/data.json.`);
  process.exit(1);
}
console.log(`LOLOS: durasi ${mm}:${ss} (${detik} detik, ${frame} frame, ${data.adegan.length} adegan).`);
