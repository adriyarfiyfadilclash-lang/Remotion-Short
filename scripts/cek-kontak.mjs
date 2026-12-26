// Memeriksa kontak tubuh dan benda di setiap frame untuk semua src/sinema/*Kontak.ts. Dipanggil oleh npm run cek.
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildSync } from "esbuild";

const akar = fileURLToPath(new URL("../src/sinema", import.meta.url));
const kerja = mkdtempSync(join(tmpdir(), "kontak-"));
let gagal = false;
for (const berkas of readdirSync(akar).filter((f) => f.endsWith("Kontak.ts"))) {
  const keluar = join(kerja, `${berkas}.cjs`);
  buildSync({ entryPoints: [join(akar, berkas)], bundle: true, platform: "node", format: "cjs", outfile: keluar, logLevel: "error" });
  const { default: adegan, periksaKontak, ringkas } = createRequire(import.meta.url)(keluar);
  for (const a of adegan) {
    const salah = periksaKontak(a);
    if (salah.length) { gagal = true; console.error(`GAGAL ${a.nama}:`); ringkas(salah).forEach((s) => console.error(`  - ${s}`)); }
    else console.log(`${a.nama}: ${a.total + 1} frame lolos (anatomi, pijakan, pegangan, tembus).`);
  }
}
process.exit(gagal ? 1 : 0);
