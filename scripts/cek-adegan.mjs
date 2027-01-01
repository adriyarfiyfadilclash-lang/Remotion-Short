// Mencoba SETIAP frame sebuah cerita tanpa menggambar: angka rusak, galat, tokoh yang hilang atau meloncat di dalam satu adegan, ucapan saling tumpang.
// Pakai: node scripts/cek-adegan.mjs <cerita...>   Gagal = keluar 1.
import { build } from "esbuild"; import { tmpdir } from "os"; import { join } from "path"; import { mkdtempSync, rmSync } from "fs"; import { pathToFileURL } from "url";
const dir = mkdtempSync(join(tmpdir(), "cek-")); let gagal = 0;
const rusak = (v, jalur = "") => { if (typeof v === "number") return Number.isFinite(v) ? null : jalur; if (v && typeof v === "object") for (const k in v) { const r = rusak(v[k], `${jalur}.${k}`); if (r) return r; } return null; };
for (const c of process.argv.slice(2)) {
  const keluar = join(dir, `${c}.mjs`); await build({ entryPoints: [`src/sinema/${c}Cerita.ts`], bundle: true, format: "esm", platform: "node", outfile: keluar, logLevel: "error" });
  const m = await import(pathToFileURL(keluar)), masalah = new Set(), catat = (s) => masalah.add(s);
  for (const s of m.cerita()) { let lalu = null;
    for (let g = 0; g < s.n; g++) try {
      const O = s.orang(g), r = rusak(O) ?? rusak(s.kamera(g)) ?? rusak(s.benda(g)); if (r) catat(`${s.id}: angka rusak di ${r} (frame ${g})`);
      if (lalu) { for (const o of O) { const p = lalu.find((x) => x.siapa === o.siapa); if (!p) catat(`${s.id}: ${o.siapa} muncul mendadak (frame ${g})`); else { const d = Math.hypot(...o.pos.map((v, i) => v - p.pos[i])); if (d > 0.45) catat(`${s.id}: ${o.siapa} meloncat ${d.toFixed(2)} (frame ${g})`); const k = Math.abs(o.s.naik - p.s.naik); if (k > 0.14) catat(`${s.id}: ${o.siapa} badan tersentak ${k.toFixed(2)} (frame ${g})`); } } }
      lalu = O;
    } catch (e) { catat(`${s.id}: GALAT ${e.message} (frame ${g})`); break; } }
  const D = [...m.dialog()].sort((a, b) => a.f - b.f); D.slice(1).forEach((d, i) => { if (d.f < D[i].f + D[i].n) catat(`ucapan ${D[i].id} dan ${d.id} bertumpuk`); });
  try { m.bunyi?.(); } catch (e) { catat(`bunyi: ${e.message}`); }
  const total = m.totalCerita(); console.log(`${masalah.size ? "GAGAL" : "LOLOS"} ${c}: ${m.cerita().length} adegan, ${total} frame (${(total / 30).toFixed(1)} dtk)`); for (const x of masalah) console.log("  -", x); gagal += masalah.size;
}
rmSync(dir, { recursive: true }); process.exit(gagal ? 1 : 0);
