// Cek aturan video sebelum render (lihat CLAUDE.md): rasio 9:16, durasi 60-179 detik, jeda, judul/tema baru, SFX
import { createHash } from "node:crypto";
import { readFileSync, existsSync, readdirSync } from "node:fs";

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
const gagal = [];
const saran = [];

// 1. Rasio 9:16, 1080x1920, 30 fps
if (data.lebar !== 1080 || data.tinggi !== 1920) gagal.push(`ukuran ${data.lebar}x${data.tinggi}, harus 1080x1920 (9:16)`);
if (fps !== 30) gagal.push(`${fps} fps, harus 30`);

// Acak tanpa benih dan jam sistem membuat hasil render berkedip
const src = new URL("../src/", import.meta.url);
for (const f of readdirSync(src, { recursive: true }).filter((n) => /\.tsx?$/.test(n))) {
  if (/Math\.random|Date\.now|new Date\(|performance\.now/.test(readFileSync(new URL(f, src), "utf8"))) gagal.push(`src/${f} memakai acak tanpa benih atau jam sistem`);
}

// 2. Durasi dan ruang napas
if (detik < 60) gagal.push(`durasi ${mm}:${ss} terlalu pendek, minimal 1:00`);
if (detik > 179) gagal.push(`durasi ${mm}:${ss} terlalu panjang, maksimal 179 detik (2:59)`);
if ((detik >= 60 && detik < 70) || (detik > 170 && detik <= 179)) saran.push(`durasi ${mm}:${ss} mepet batas, incar 1:10-2:50`);
const bicara = bernarasi.reduce((t, a) => t + narasi.adegan[a.id].detik, 0);
const porsi = Math.round((bicara / detik) * 100);
if (porsi > 90) gagal.push(`narator bicara ${porsi}% dari video, cerita terlalu mepet (maksimal 90%)`);
const akhir = data.adegan[data.adegan.length - 1];
if (akhir.narasi?.trim()) {
  const sisa = Math.max(akhir.detik - narasi.adegan[akhir.id].detik, jedaAwal + jedaAkhir) - jedaAwal;
  if (sisa < 1) gagal.push(`penutup hanya menyisakan ${sisa.toFixed(1)} detik setelah kalimat terakhir, minimal 1 detik`);
}

// 3. Judul dan tema belum pernah dipakai
const riwayat = JSON.parse(readFileSync(new URL("../src/riwayat.json", import.meta.url), "utf8"));
const rapi = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
if (!riwayat.video.some((v) => rapi(v.judul) === rapi(data.judulVideo))) gagal.push(`judul "${data.judulVideo}" belum dicatat di src/riwayat.json`);
for (const bidang of ["judul", "tema"]) {
  const lihat = new Set(bidang === "tema" ? riwayat.contohJanganDitiru.map(rapi) : []);
  for (const v of riwayat.video) {
    for (const isi of [v[bidang], ...((bidang === "judul" && v.judulLain) || [])]) {
      if (lihat.has(rapi(isi))) gagal.push(`${bidang} "${isi}" sudah pernah dipakai`);
      lihat.add(rapi(isi));
    }
  }
}

// 4. Setiap adegan punya SFX (detak jantung juga dihitung)
const sepi = data.adegan.filter((a) => !a.sfx.length && !a.detak).map((a) => a.id);
if (sepi.length) gagal.push(`adegan tanpa SFX: ${sepi.join(", ")}`);

saran.forEach((s) => console.warn(`SARAN: ${s}.`));
if (gagal.length) {
  gagal.forEach((g) => console.error(`GAGAL: ${g}.`));
  process.exit(1);
}
console.log(`LOLOS: 9:16, durasi ${mm}:${ss} (${frame} frame, ${data.adegan.length} adegan), narator bicara ${porsi}%, judul dan tema baru, SFX lengkap.`);
