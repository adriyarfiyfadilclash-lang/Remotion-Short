// Membuat suara tiap adegan dari kejadian animasinya: npm run audio. Memeriksa saja: npm run audio -- --cek
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const akar = fileURLToPath(new URL("..", import.meta.url));
const cek = process.argv.includes("--cek");
const pilih = process.argv.slice(2).filter((a) => !a.startsWith("--")); // node scripts/audio.mjs kabel: satu adegan saja
const kerja = mkdtempSync(join(tmpdir(), "audio-"));
const mulut = join(akar, "suara/mulut");
const pembuat = Buffer.concat([join(akar, "scripts/buat-audio.py"), ...readdirSync(mulut).filter((f) => f.endsWith(".wav")).sort().map((f) => join(mulut, f))].map((f) => readFileSync(f)));
mkdirSync(join(akar, "public/audio"), { recursive: true });
let gagal = false;
for (const berkas of readdirSync(join(akar, "src/sinema")).filter((f) => f.endsWith("Suara.ts") && (!pilih.length || pilih.includes(f.slice(0, -8))))) {
  const keluar = join(kerja, `${berkas}.cjs`);
  buildSync({ entryPoints: [join(akar, "src/sinema", berkas)], bundle: true, platform: "node", format: "cjs", outfile: keluar, logLevel: "error" });
  const { default: jalur, periksaJalur } = createRequire(import.meta.url)(keluar);
  const salah = periksaJalur(jalur);
  if (salah.length) { salah.forEach((s) => console.error(`GAGAL ${jalur.nama}: ${s}`)); gagal = true; continue; }
  const isi = JSON.stringify(jalur);
  const sidik = createHash("sha256").update(isi).update(pembuat).digest("hex").slice(0, 16);
  const wav = join(akar, `public/audio/${jalur.nama}.wav`), tanda = join(akar, `public/audio/${jalur.nama}.sidik`);
  if (existsSync(wav) && existsSync(tanda) && readFileSync(tanda, "utf8").trim() === sidik) { console.log(`${jalur.nama}: suara sudah cocok dengan animasi (${jalur.sesaat.length} bunyi, ${jalur.kontinu.length} bunyi berjalan).`); continue; }
  if (cek) { console.error(`GAGAL ${jalur.nama}: animasi berubah tetapi suaranya belum dibuat ulang. Jalankan npm run audio.`); gagal = true; continue; }
  writeFileSync(join(kerja, "jalur.json"), isi);
  console.log(`${jalur.nama}:`, execFileSync("python3", [join(akar, "scripts/buat-audio.py"), join(kerja, "jalur.json"), wav], { encoding: "utf8" }).trim());
  writeFileSync(tanda, sidik + "\n");
}
process.exit(gagal ? 1 : 0);
