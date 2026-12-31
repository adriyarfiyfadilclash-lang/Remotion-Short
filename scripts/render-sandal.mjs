// Merender dunia 3D video sandal per adegan (720x1280), lalu menyusunnya jadi public/uji/sandal/dunia.mp4 30 gambar/detik.
// GL=angle-egl hampir 4 kali lebih cepat bila Mesa terpasang (apt-get install libegl-mesa0 libegl1 libgles2); gambarnya sama. Jangan GL=vulkan: tekstur baju hilang.
// CERITA=pantai node scripts/render-sandal.mjs [id-adegan ...]  (tanpa CERITA: sandal)   Adegan yang gambarnya sudah lengkap dilewati; hapus foldernya di out/sandal/ untuk mengulang.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";
import esbuild from "esbuild";

const akar = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), CERITA = process.env.CERITA ?? "sandal", KOMPOSISI = `Dunia${CERITA[0].toUpperCase()}${CERITA.slice(1)}`, kerja = path.join(akar, "out", CERITA);
execFileSync("node", [path.join(akar, "scripts/gerbang.mjs"), "buka", CERITA, "render"], { stdio: "inherit" });
fs.mkdirSync(kerja, { recursive: true });
const info = path.join(kerja, "cerita.mjs");
esbuild.buildSync({ entryPoints: [path.join(akar, `src/sinema/${CERITA}Cerita.ts`)], bundle: true, format: "esm", platform: "node", outfile: info });
const modul = await import(info), { cerita, dialog, totalCerita } = modul;
const adegan = cerita().map(({ id, mulai, n, tiap = 1 }) => ({ id, mulai, n, tiap }));
fs.writeFileSync(path.join(kerja, "waktu.json"), JSON.stringify({ total: totalCerita(), dialog: dialog().map(({ id, f, n }) => ({ id, f, n })), adegan, bunyi: modul.bunyi?.() ?? {} }));
const pilih = process.argv.slice(2), chromiumOptions = { gl: process.env.GL ?? "swangle" }, timeoutInMilliseconds = 300000;
// Dicicil per potongan kecil: bila terputus, potongan yang sudah selesai tidak diulang
const CICIL = 48;
const potongan = adegan.flatMap((s) => Array.from({ length: Math.ceil(s.n / CICIL) }, (_, i) => ({ id: s.id, tiap: s.tiap, dari: s.mulai + i * CICIL, sampai: Math.min(s.mulai + s.n, s.mulai + (i + 1) * CICIL) - 1, dir: path.join(kerja, s.id, String(i).padStart(2, "0")) })));
// Remotion membulatkan ke bawah untuk potongan ganjil; gambar terakhirnya lalu ditahan satu frame lebih lama
const jumlah = (p) => Math.max(1, Math.floor((p.sampai - p.dari + 1) / p.tiap));
const gambar = (p) => (fs.existsSync(p.dir) ? fs.readdirSync(p.dir).filter((x) => x.endsWith(".jpeg")).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map((x) => path.join(p.dir, x)) : []);
// Penggambar kadang mogok sesaat dan menghasilkan layar kosong; berkasnya hanya beberapa KB (gambar adegan paling sedikit ratusan KB)
const kosong = (p) => gambar(p).filter((x) => fs.statSync(x).size < 20000);
const selesai = (p) => fs.existsSync(path.join(p.dir, "selesai")) && gambar(p).length >= jumlah(p) && !kosong(p).length;
const antre = potongan.filter((p) => (!pilih.length || pilih.includes(p.id)) && !selesai(p));
if (antre.length) {
  const serveUrl = await bundle({ entryPoint: path.join(akar, "src/sinema/index.tsx") });
  const total = antre.reduce((a, p) => a + jumlah(p), 0), mulai = Date.now();
  let jadi = 0;
  // Satu browser hanya memakai sebagian prosesor, jadi beberapa dijalankan berdampingan (PEKERJA, bawaan 3)
  await Promise.all(Array.from({ length: Number(process.env.PEKERJA ?? 3) }).map(async () => {
    const puppeteerInstance = await openBrowser("chrome", { chromiumOptions });
    const composition = await selectComposition({ serveUrl, id: KOMPOSISI, puppeteerInstance, timeoutInMilliseconds, chromiumOptions });
    for (let p; (p = antre.shift()); ) {
      fs.rmSync(p.dir, { recursive: true, force: true });
      fs.mkdirSync(p.dir, { recursive: true });
      await renderFrames({ composition, serveUrl, puppeteerInstance, inputProps: {}, frameRange: [p.dari, p.sampai], everyNthFrame: p.tiap, imageFormat: "jpeg", jpegQuality: 95, outputDir: p.dir, concurrency: 1, timeoutInMilliseconds, chromiumOptions, muted: true, onStart: () => undefined, onFrameUpdate: () => undefined });
      if (gambar(p).length < jumlah(p)) throw new Error(`${p.dir}: ${gambar(p).length} gambar, seharusnya ${jumlah(p)}`);
      if (kosong(p).length) {
        p.ulang = (p.ulang ?? 0) + 1;
        console.log(`${p.id} ${path.basename(p.dir)}: ${kosong(p).length} gambar kosong, diulang (${p.ulang})`);
        if (p.ulang > 3) throw new Error(`${p.dir}: gambar kosong terus`);
        antre.push(p);
        continue;
      }
      fs.writeFileSync(path.join(p.dir, "selesai"), "");
      jadi += jumlah(p);
      const d = (Date.now() - mulai) / 1000;
      console.log(`${p.id} ${path.basename(p.dir)}: ${jadi}/${total} gambar, ${(d / jadi).toFixed(2)} dtk/gambar, sisa ${Math.round(((total - jadi) * d) / jadi / 60)} menit`);
    }
    await puppeteerInstance.close({ silent: true });
  }));
}
if (potongan.every(selesai)) {
  const daftar = potongan.flatMap((s) => { const g = gambar(s); return Array.from({ length: s.sampai - s.dari + 1 }, (_, f) => `file '${g[Math.min(g.length - 1, Math.floor(f / s.tiap))]}'\nduration 0.0333333`); });
  fs.writeFileSync(path.join(kerja, "daftar.txt"), daftar.join("\n"));
  execFileSync("ffmpeg", ["-v", "error", "-y", "-r", "30", "-f", "concat", "-safe", "0", "-i", path.join(kerja, "daftar.txt"), "-vf", "settb=1/30,setpts=N,scale=1080:1920:flags=lanczos,unsharp=5:5:0.35", "-r", "30", "-frames:v", String(totalCerita()), "-c:v", "libx264", "-crf", "12", "-preset", "veryfast", "-g", "15", "-pix_fmt", "yuv420p", path.join(akar, `public/uji/${CERITA}/dunia.mp4`)]);
  console.log("dunia.mp4 jadi");
}
process.exit(0);
