// Gerbang supaya video tidak dibuat asal: suara dan render ditolak sebelum naskah lolos pemeriksaan DAN disetujui pemilik repo.
//   node scripts/gerbang.mjs setuju <cerita> suara|render "kata-kata pemilik repo"   mencatat persetujuan (hanya bila cek-naskah lolos)
//   node scripts/gerbang.mjs buka <cerita> suara|render                              dipanggil skrip pembuat suara dan render
//   node scripts/gerbang.mjs kait                                                    dipanggil otomatis oleh .claude/settings.json sebelum alat dijalankan
// Persetujuan terikat pada isi naskah: satu kata diubah, persetujuannya gugur. Jangan mengisi src/persetujuan.json dengan tangan.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const LAMA = ["angin", "antrean", "denda", "hajat", "kabel", "kos", "kucing", "pantai", "sandal", "satpam", "smong", "sumur", "truk", "warung"]; // dibuat sebelum gerbang ini ada
const akar = new URL("../", import.meta.url), CATATAN = new URL("src/persetujuan.json", akar);
const json = (u) => JSON.parse(readFileSync(u, "utf8")), berkas = (c) => new URL(`src/sinema/${c}Naskah.json`, akar);
const rapi = (t) => t.toLowerCase().replace(/\[[^\]]*\]/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const kunci = (n) => createHash("sha256").update(JSON.stringify([n.rencana, n.baris.map((b) => [b.id, b.siapa, b.teks])])).digest("hex").slice(0, 16);

/** Gaya wajib (bagian 26): tokoh 2D seperti pantai dan listrik. Ditelusuri lewat semua impor dari berkas gambarnya. */
function gaya(c) {
  const C = c[0].toUpperCase() + c.slice(1), antre = [`Klip${C}.tsx`, `${C}Dunia.tsx`, `${c}Cerita.ts`].map((f) => new URL(`src/sinema/${f}`, akar)).filter(existsSync), lihat = new Set();
  if (!antre.length) return `gambar cerita "${c}" belum dibuat`;
  while (antre.length) {
    const u = antre.pop(); if (lihat.has(u.pathname)) continue; lihat.add(u.pathname);
    if (/\/src\/(tokoh3d|sinema\/stik3d)\//.test(u.pathname)) return `cerita "${c}" memakai tokoh atau benda 3D bergaya tinta (${u.pathname.split("/src/")[1]}); pakai tokoh 2D seperti pantai dan listrik (bagian 26)`;
    for (const [, d] of readFileSync(u, "utf8").matchAll(/from\s+"(\.[^"]+)"/g)) { const s = ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((e) => new URL(d + e, u)).find((x) => /\.tsx?$/.test(x.pathname) && existsSync(x)); if (s) antre.push(s); }
  }
  return [...lihat].some((p) => /\/Tokoh(Kampung|Pantai)\.tsx$/.test(p)) ? null : `cerita "${c}" tidak memakai TokohKampung atau TokohPantai (bagian 26)`;
}

/** Alasan ditolak, atau null bila boleh. */
function tolak(c, tahap) {
  if (LAMA.includes(c)) return null;
  if (!existsSync(berkas(c))) return `naskah cerita "${c}" tidak ada`;
  const n = json(berkas(c)), izin = existsSync(CATATAN) ? json(CATATAN)[c] : null;
  if (!izin?.[tahap]) return `cerita "${c}" belum disetujui pemilik repo untuk ${tahap}`;
  if (izin[tahap].kunci !== kunci(n)) return `naskah "${c}" berubah sesudah disetujui; tunjukkan lagi ke pemilik repo`;
  if (tahap === "render") {
    const v = json(new URL("src/riwayat.json", akar)).video.find((x) => rapi(x.judul) === rapi(n.rencana.judul));
    if (!v?.pola) return `judul "${n.rencana.judul}" beserta "pola" (hook, akhir, tag) belum dicatat di src/riwayat.json`;
    return gaya(c);
  }
  return null;
}

/** Periksa satu panggilan alat. */
function kait({ tool_name: alat = "", tool_input: i = {} }) {
  if (alat === "Bash") {
    const p = i.command ?? "";
    if (!/remotion\s+(render|still)|render-sandal|bingkai\.sh|akhir\.sh/.test(p)) return null;
    for (const f of readdirSync(new URL("src/sinema/", akar)).filter((x) => x.endsWith("Naskah.json"))) {
      const c = f.slice(0, -11), C = c[0].toUpperCase() + c.slice(1);
      if (new RegExp(`CERITA=["']?${c}\\b|\\b(Dunia${C}|${C}Akhir)\\b|(akhir|bingkai)\\.sh\\s+${c}\\b`).test(p)) { const t = tolak(c, "render"); if (t) return t; }
    }
    return null;
  }
  if (!/ElevenLabs/.test(alat) || i.estimate_only) return null;
  if (/run_flow_nodes$/.test(alat)) return "pakai creative_generate_speech atau creative_generate_in_flow, supaya isinya bisa diperiksa";
  const ucapan = /generate_speech$/.test(alat) || i.node_type === "tts";
  if (!ucapan && !["sfx", "music"].includes(i.node_type)) return null;
  if (i.generations_count !== 1) return "isi generations_count: 1 (hemat kredit, permintaan pemilik repo)";
  if (!ucapan) return null;
  const boleh = new Map();
  for (const f of readdirSync(new URL("src/sinema/", akar)).filter((x) => x.endsWith("Naskah.json"))) for (const b of json(new URL(`src/sinema/${f}`, akar)).baris ?? []) boleh.set(rapi(b.teks), f.slice(0, -11));
  for (const p of (i.prompt ?? "").split(/\[long pause\]/i).map(rapi).filter(Boolean)) {
    if (!boleh.has(p)) return `kalimat "${p.slice(0, 60)}" tidak ada di naskah mana pun; pisahkan tiap baris dengan [long pause]`;
    const t = tolak(boleh.get(p), "suara"); if (t) return t;
  }
  return null;
}

const [cara, c, tahap, kata] = process.argv.slice(2);
if (cara === "kait") {
  let alasan;
  try { alasan = kait(JSON.parse(readFileSync(0, "utf8"))); } catch (e) { alasan = `gerbang gagal membaca: ${e.message}`; }
  if (alasan) { console.error(`DITOLAK GERBANG: ${alasan}. Lihat docs/ATURAN-VIDEO.md bagian 24.7.`); process.exit(2); }
} else if (["setuju", "buka"].includes(cara) && c && ["suara", "render"].includes(tahap)) {
  if (cara === "setuju") {
    if (!kata || kata.trim().length < 2) { console.error("Tulis kata-kata pemilik repo yang menyetujuinya."); process.exit(1); }
    if (spawnSync("node", [fileURLToPath(new URL("scripts/cek-naskah.mjs", akar)), c], { stdio: "inherit" }).status) process.exit(1);
    const s = existsSync(CATATAN) ? json(CATATAN) : {};
    s[c] = { ...s[c], [tahap]: { kunci: kunci(json(berkas(c))), kata } };
    writeFileSync(CATATAN, JSON.stringify(s, null, 2) + "\n");
  }
  const t = tolak(c, tahap);
  if (t) { console.error(`DITOLAK GERBANG: ${t}.`); process.exit(1); }
  console.log(`GERBANG TERBUKA: ${c}, ${tahap}.`);
} else { console.error("Pakai: gerbang.mjs setuju|buka <cerita> suara|render [\"kata pemilik repo\"]"); process.exit(1); }
