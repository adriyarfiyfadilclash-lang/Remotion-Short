// Hitung ulang cahaya langit dunia masjid ke public/dunia/langit/masjid.bin (sekali tiap bangunan/pohon berubah).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const serveUrl = await bundle({ entryPoint: path.resolve("src/sinema/index.tsx") });
const inputProps = { hitungLangit: true }, chromiumOptions = { gl: "swangle" }, timeoutInMilliseconds = 900000;
const composition = await selectComposition({ serveUrl, id: "DuniaSandal", inputProps, chromiumOptions, timeoutInMilliseconds });
const potong = new Map();
await renderStill({ serveUrl, composition, frame: 480, scale: 0.1, inputProps, chromiumOptions, timeoutInMilliseconds, output: path.join(os.tmpdir(), "langit.png"), onBrowserLog: (l) => { const m = /^LANGIT (\d+) (\S+)/.exec(l.text); if (m) potong.set(Number(m[1]), Buffer.from(m[2], "base64")); else if (/error/i.test(l.text)) console.log(l.text.slice(0, 600)); } });
const isi = Buffer.concat([...potong].sort((a, b) => a[0] - b[0]).map((x) => x[1]));
if (!isi.length) throw new Error("Tidak ada data cahaya yang diterima");
fs.mkdirSync("public/dunia/langit", { recursive: true });
fs.writeFileSync("public/dunia/langit/masjid.bin", isi);
console.log("tersimpan", isi.length, "byte");
