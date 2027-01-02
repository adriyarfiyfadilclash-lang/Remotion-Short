// Cek naskah sebelum suara dibuat (docs/ATURAN-VIDEO.md bagian 24, 25, dan 26): node scripts/cek-naskah.mjs <cerita>
// src/sinema/<cerita>Naskah.json perlu "rencana": { judul, tag: [], hook, gambarPertama, keinginan, ketakutan, tanam: ["id", "id"], akhir, cta: "id",
//   hookPilihan: 5 kalimat, akhirPilihan: 5 kalimat, judulPilihan: 10 judul, fakta: [{ klaim, sumber: "https://..." }],
//   tekaTeki, salahSangka, bukti, sebab: { baris: ["id", ...], digambar }, tegang: "id baris sesudah momen tegang", bekal, tempat: [1-2 tempat], jam: 0-24,   (bagian 26.7)
//   kesal: { pelaku, ulah, baris: ["id", "id", "id"], korban, balasan: "id", caraBalas },   (bagian 26.8)
//   latar3d: { depan, tengah, jauh, kamera, teknik: [minimal 4] },   (bagian 26.9 dan 26.10)
//   hidup: { "kamera-cerita": "...", "latar-hidup": "...", minimal 4 dari 6 },   (bagian 26.11)
//   gerak: { "adegan": "aksi dan sebabnya", minimal 3 },   (bagian 26.12)
//   pemeran[].rupa: nama tokoh di pemeranBaru.ts yang punya "pakaian"   (bagian 26.13)
//   pemeran: [{ nama, utama, umur, tubuh, kepala, rambut, baju, aksesoris, sifat }], adegan: [{ baris: "id", baru }], lucu: [{ baris: "id", tebakan, kejadian }] }
import { readFileSync } from "node:fs";

const c = process.argv[2];
if (!c) { console.error("Tulis nama ceritanya: node scripts/cek-naskah.mjs <cerita>"); process.exit(1); }
const baca = (p) => JSON.parse(readFileSync(new URL(`../src/${p}`, import.meta.url), "utf8"));
const { baris, rencana: r } = baca(`sinema/${c}Naskah.json`);
const HOOK = ["gerak-aneh", "detik-genting", "tuduhan", "ucapan-lawan-gambar", "akibat-dulu", "benda-janggal", "janji-tokoh", "rahasia-penonton"];
const AKHIR = ["senjata-makan-tuan", "gambar-lawan-ucapan", "kalimat-lama-arti-baru", "diam-canggung", "makin-parah", "menyambung-ke-awal"];
const gagal = [], saran = [], rapi = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), kata = (t) => t.trim().split(/\s+/).length;
if (!r) { console.error(`GAGAL: ${c}Naskah.json belum punya "rencana" (bagian 24.6).`); process.exit(1); }
for (const k of ["judul", "hook", "gambarPertama", "keinginan", "ketakutan", "tekaTeki", "salahSangka", "bukti", "sebab", "tegang", "bekal", "tempat", "jam", "akhir", "cta"]) if (!r[k]) gagal.push(`rencana.${k} belum diisi`);
for (const k of ["gambarPertama", "keinginan", "ketakutan", "tekaTeki", "salahSangka", "bukti", "bekal"]) if (r[k] && r[k].trim().length < 15) gagal.push(`rencana.${k} terlalu singkat, tulis yang jelas`);
for (const [k, n] of [["hookPilihan", 5], ["akhirPilihan", 5], ["judulPilihan", 10]]) if (new Set((r[k] ?? []).map(rapi)).size < n) gagal.push(`rencana.${k} harus berisi ${n} pilihan berbeda`);
if (!r.fakta?.length || r.fakta.some((f) => !f.klaim || !/^https?:\/\//.test(f.sumber ?? ""))) gagal.push("rencana.fakta harus berisi { klaim, sumber } dengan alamat sumbernya");
const urut = new Map(baris.map((b, i) => [b.id, i])), ada = (id) => urut.has(id);
const semua = baca("riwayat.json").video, diri = (v) => rapi(v.judul) === rapi(r.judul ?? ""), lalu = semua.filter((v) => v.pola && !diri(v)).slice(-3);

// Hook
const awal = (baris[0].teks.match(/^[^.!?]+[.!?]*/) ?? [baris[0].teks])[0];
if (!HOOK.includes(r.hook)) gagal.push(`hook "${r.hook}" bukan salah satu jenis: ${HOOK.join(", ")}`);
if (lalu.some((v) => v.pola.hook === r.hook)) gagal.push(`jenis hook "${r.hook}" baru dipakai di 3 video terakhir`);
if (kata(awal) > 12) gagal.push(`kalimat pertama ${kata(awal)} kata, paling banyak 12`);
if (/^(di|pada|rapat|suatu|ada|setiap|tiap)\b/i.test(awal)) saran.push(`kalimat pertama "${awal}" terdengar seperti pengenalan tempat atau waktu`);

// Resep pantai dan listrik (26.4): satu tempat, sebab nyata yang digambar di dunia, momen tegang
if (r.tegang && !ada(r.tegang)) gagal.push(`rencana.tegang "${r.tegang}" bukan id baris`);
const jelas = [...new Set((r.sebab?.baris ?? []).filter(ada))];
if (r.sebab && jelas.length < 3) gagal.push("rencana.sebab.baris harus menunjuk minimal 3 baris yang menjelaskan atau memeragakan sebab aslinya");
if (r.sebab && (r.sebab.digambar ?? "").trim().length < 25) gagal.push("rencana.sebab.digambar: tulis bagaimana sebabnya terlihat di dalam dunia (panah, kilat, riak, kamera dari atas)");
if (/\bkartu\b/i.test(r.sebab?.digambar ?? "")) gagal.push("sebab tidak boleh dijelaskan lewat kartu; gambar di dalam dunianya");
if (jelas.length) { const p = Math.min(...jelas.map((id) => urut.get(id))); if (p === 0 || baris[p - 1].siapa === "narator" && baris[p].siapa === "narator") gagal.push(`penjelasan ${baris[p].id} muncul begitu saja; harus dipicu pertanyaan atau perbuatan tokoh tepat sebelumnya`); }
for (let i = 3; i < baris.length; i++) if (baris.slice(i - 3, i + 1).every((b) => b.siapa === "narator")) gagal.push(`narator menjelaskan 4 baris tanpa reaksi tokoh sampai ${baris[i].id}`);
if (r.tempat && (!Array.isArray(r.tempat) || r.tempat.length < 1 || r.tempat.length > 2)) gagal.push("rencana.tempat berisi 1 atau 2 tempat; ceritanya satu kejadian yang terus berjalan");
if (r.jam !== undefined && !(r.jam >= 0 && r.jam <= 24)) gagal.push("rencana.jam harus 0-24");
else if (r.jam < 6 || r.jam > 17.5) saran.push("ceritanya malam; patokannya luar ruangan pagi atau sore, jadi tunjukkan gambar contohnya dulu");
const jumlah = baris.reduce((a, b) => a + kata(b.teks), 0), porsi = baris.filter((b) => b.siapa === "narator").reduce((a, b) => a + kata(b.teks), 0) / jumlah;
if (jumlah < 180 || jumlah > 320) saran.push(`${jumlah} kata; pantai 201, listrik 282`);
if (porsi < 0.35 || porsi > 0.8) saran.push(`narator ${Math.round(porsi * 100)}%; pantai 43%, listrik 76%`);

// Akhir
const tutup = baris.at(-1).siapa === "narator" && r.cta === baris.at(-1).id, ujung = tutup ? baris.at(-2) : baris.at(-1); // penutup boleh satu pertanyaan narator sesudah lelucon tokoh (26.5)
if (!AKHIR.includes(r.akhir)) gagal.push(`akhir "${r.akhir}" bukan salah satu jenis: ${AKHIR.join(", ")}`);
if (lalu.some((v) => v.pola.akhir === r.akhir)) gagal.push(`jenis akhir "${r.akhir}" baru dipakai di 3 video terakhir`);
if (ujung.siapa === "narator") gagal.push("penutupnya harus lelucon tokoh; sesudahnya paling banyak satu baris narator yang menjadi CTA");
if (kata(ujung.teks) > 6) gagal.push(`ucapan penutup ${kata(ujung.teks)} kata, paling banyak 6`);
if (r.cta && !ada(r.cta)) gagal.push(`rencana.cta "${r.cta}" bukan id baris`);
const tanam = (r.tanam ?? []).filter((id) => ada(id) && urut.get(id) < urut.get(ujung.id));
if (new Set(tanam).size < 2) gagal.push("lelucon akhir harus ditanam minimal di 2 baris sebelumnya (rencana.tanam)");

// Tokoh (25.1): tokoh utama tidak boleh sesosok atau berciri sama dengan 3 video terakhir
const UMUR = ["anak", "remaja", "muda", "dewasa", "tua"], TUBUH = ["kurus", "sedang", "bulat"], CIRI = ["kepala", "rambut", "baju", "aksesoris"];
const pemeran = r.pemeran ?? [], utama = pemeran.filter((p) => p.utama);
if (pemeran.length < 2 || !utama.length) gagal.push('rencana.pemeran harus berisi semua tokoh, dan tokoh utamanya diberi "utama": true');
for (const p of pemeran) {
  const kurang = [...CIRI, "nama", "sifat"].filter((k) => !p[k]?.trim());
  if (kurang.length) gagal.push(`pemeran ${p.nama ?? "?"} belum punya: ${kurang.join(", ")}`);
  if (!UMUR.includes(p.umur) || !TUBUH.includes(p.tubuh)) gagal.push(`pemeran ${p.nama ?? "?"}: umur (${UMUR.join(", ")}) dan tubuh (${TUBUH.join(", ")}) harus diisi`);
}
for (const p of utama) {
  if (p.tubuh === "bulat" && /kumis/i.test(p.rambut ?? "")) gagal.push(`${p.nama}: bapak bulat berkumis sedang diistirahatkan`);
  for (const v of lalu) {
    const u = v.pola.utama;
    if (!u) continue;
    if (u.umur === p.umur && u.tubuh === p.tubuh) gagal.push(`${p.nama} sesosok (${p.umur}, ${p.tubuh}) dengan tokoh utama "${v.judul}"`);
    for (const k of CIRI.slice(1)) if (rapi(u[k]) === rapi(p[k] ?? "")) gagal.push(`${p.nama}: ${k} sama dengan tokoh utama "${v.judul}"`);
  }
}
if (pemeran.filter((p) => p.tubuh === "bulat").length > 1) gagal.push("paling banyak satu tokoh bertubuh bulat dalam satu video");
for (const k of CIRI.slice(1)) if (new Set(pemeran.map((p) => rapi(p[k] ?? ""))).size < pemeran.length) gagal.push(`ada dua tokoh dengan ${k} yang sama`);

// Isi adegan (25.4): paling lama 10 detik tanpa hal baru. Lama ucapan ditaksir 2,4 kata per detik ditambah jeda 0,4 detik
const waktu = baris.reduce((a, b) => [...a, a.at(-1) + kata(b.teks) / 2.4 + 0.4], [0]), baru = r.adegan ?? [];
for (const a of baru) if (!ada(a.baris)) gagal.push(`rencana.adegan "${a.baris}" bukan id baris`); else if ((a.baru ?? "").trim().length < 15) gagal.push(`rencana.adegan ${a.baris}: tulis hal baru yang terjadi`);
if (new Set(baru.map((a) => rapi(a.baru ?? ""))).size < baru.length) gagal.push("rencana.adegan menyebut hal baru yang sama dua kali");
const titik = [0, ...baru.filter((a) => ada(a.baris)).map((a) => waktu[urut.get(a.baris)]).sort((a, b) => a - b), waktu.at(-1)];
for (let i = 1; i < titik.length; i++) if (titik[i] - titik[i - 1] > 10) gagal.push(`sekitar detik ${Math.round(titik[i - 1])}-${Math.round(titik[i])} tidak ada hal baru (paling lama 10 detik)`);

// Bikin kesal dulu (26.8) dan latar lebih 3D (26.9); enam cerita ini dibuat sebelum aturannya ada
const BALAS = ["ada-alasannya", "kena-batunya", "ikut-melakukan"], k = r.kesal;
if (!["rel", "lebah", "wajan", "salju", "pesawat", "petir"].includes(c)) {
  for (const n of ["depan", "tengah", "jauh", "kamera"]) if ((r.latar3d?.[n] ?? "").trim().length < 10) gagal.push(`rencana.latar3d.${n} belum jelas; tulis benda depan, tempat kejadian, kejauhan, dan gerak kameranya (26.9)`);
  const TEKNIK = ["displacement", "prosedural", "daun", "instancing", "bayangan", "tembus", "pantulan", "riak", "kabut", "pendar", "derau", "bangunan", "tumbuhan", "pbr", "peta-bayangan", "air", "berkas", "langit", "partikel", "warna"], teknik = new Set(r.latar3d?.teknik ?? []);
  for (const t of teknik) if (!TEKNIK.includes(t)) gagal.push(`rencana.latar3d.teknik "${t}" tidak dikenal; pilih dari: ${TEKNIK.join(", ")}`);
  if (teknik.size < 4) gagal.push("rencana.latar3d.teknik: pilih minimal 4 teknik latar yang cocok dengan tempatnya (26.10)");
  const HIDUP = ["cuaca-tokoh", "reaksi-dunia", "latar-hidup", "kamera-cerita", "suara-ruang", "kain-gerak"], hidup = Object.entries(r.hidup ?? {});
  for (const [t, isi] of hidup) { if (!HIDUP.includes(t)) gagal.push(`rencana.hidup "${t}" tidak dikenal; pilih dari: ${HIDUP.join(", ")}`); if (`${isi ?? ""}`.trim().length < 15) gagal.push(`rencana.hidup.${t}: tulis di adegan mana dan karena kejadian apa (26.11)`); }
  if (hidup.filter(([t]) => HIDUP.includes(t)).length < 4) gagal.push("rencana.hidup: pilih minimal 4 dari 6 (26.11)");
  for (const t of ["kamera-cerita", "latar-hidup"]) if (!r.hidup?.[t]) gagal.push(`rencana.hidup.${t} wajib ada (26.11)`);
  // Pakaian (26.13): dibaca dari keterangan rupa di pemeranBaru.ts
  const baris2 = readFileSync(new URL("../src/sinema/pemeranBaru.ts", import.meta.url), "utf8").split("\n"), dipakai = new Map(), rupaLalu = new Set(lalu.flatMap((v) => v.pola.rupa ?? []));
  for (const p of pemeran) {
    const b = p.rupa && baris2.find((x) => x.startsWith(`  ${p.rupa}: {`)); if (!b) { gagal.push(`pemeran ${p.nama ?? "?"}: isi "rupa" dengan nama tokoh yang ada di pemeranBaru.ts (26.13)`); continue; }
    if (!b.includes("pakaian: {")) { gagal.push(`${p.nama}: rupa "${p.rupa}" masih cetakan badan lama tanpa baju sungguhan; beri "pakaian" (26.13)`); continue; }
    if (rupaLalu.has(p.rupa)) gagal.push(`${p.nama}: rupa "${p.rupa}" dipakai di 3 video terakhir (26.13)`);
    const ambil = (x) => b.match(x)?.[1] ?? "-", luar = ambil(/luar: \{ jenis: "(\w+)"/), baju = `${luar === "-" ? `${ambil(/lengan: "(\w+)"/)}/${ambil(/kerah: "(\w+)"/)}` : luar} + ${ambil(/bawah: \{ jenis: "(\w+)"/)}`, rambut = `rambut ${ambil(/rambut: \["(\w+)"/)}`;
    for (const k of [baju, rambut]) { if (dipakai.has(k)) gagal.push(`${p.nama} dan ${dipakai.get(k)} sama-sama ${k} (26.13)`); dipakai.set(k, p.nama); }
  }
  const gerak = Object.entries(r.gerak ?? {}); if (gerak.length < 3) gagal.push("rencana.gerak: tulis minimal 3 adegan dengan aksi tubuhnya (26.12)");
  for (const [t, isi] of gerak) if (`${isi ?? ""}`.trim().length < 15) gagal.push(`rencana.gerak.${t}: tulis aksi apa dan karena kejadian apa (26.12)`);
  if (!k) gagal.push("rencana.kesal belum diisi; cerita harus dibuka dengan hal yang ngeselin (26.8)");
  else {
    const ulah = [...new Set((k.baris ?? []).filter(ada))].sort((a, b) => urut.get(a) - urut.get(b));
    for (const n of ["pelaku", "korban"]) if (!k[n]?.trim()) gagal.push(`rencana.kesal.${n} belum diisi`);
    if ((k.ulah ?? "").trim().length < 15) gagal.push("rencana.kesal.ulah: tulis ulah ngeselin yang terlihat di gambar");
    if (ulah.length < 3) gagal.push("rencana.kesal.baris harus menunjuk minimal 3 baris ulah yang makin menjadi");
    if (ulah.length && waktu[urut.get(ulah[0])] > 6) gagal.push(`ulah ngeselin baru mulai detik ${Math.round(waktu[urut.get(ulah[0])])}, paling lambat detik 6`);
    if (ulah.length >= 3 && jelas.length && urut.get(ulah[2]) >= Math.min(...jelas.map((id) => urut.get(id)))) gagal.push("tiga ulah ngeselin harus terjadi sebelum sebabnya dijelaskan");
    if (!ada(k.balasan)) gagal.push("rencana.kesal.balasan harus id baris saat kesalnya terbayar");
    else if (ulah.length && urut.get(k.balasan) <= urut.get(ulah.at(-1))) gagal.push("rencana.kesal.balasan harus sesudah ulah terakhir");
    if (!BALAS.includes(k.caraBalas)) gagal.push(`rencana.kesal.caraBalas bukan salah satu: ${BALAS.join(", ")}`);
    if (lalu.at(-1)?.pola.caraBalas === k.caraBalas && k.caraBalas) gagal.push(`cara membayar kesal "${k.caraBalas}" sama dengan video sebelumnya`);
  }
}

// Komedi (25.5)
const lucu = (r.lucu ?? []).filter((l) => ada(l.baris) && l.tebakan?.trim() && l.kejadian?.trim());
if (new Set(lucu.map((l) => l.baris)).size < 4) gagal.push("rencana.lucu harus berisi minimal 4 lelucon di baris berbeda { baris, tebakan, kejadian }");
if (!lucu.some((l) => l.baris === ujung.id)) gagal.push("rencana.lucu harus memuat lelucon penutup");
for (const l of lucu) if (rapi(l.tebakan) === rapi(l.kejadian)) gagal.push(`lelucon ${l.baris}: kejadiannya sama dengan tebakan penonton`);

// Judul dan tag
const tag = (r.tag ?? []).map((t) => t.replace(/^#/, "").toLowerCase()), teks = `${r.judul ?? ""} ${tag.map((t) => `#${t}`).join(" ")}`, POLA = /^(kenapa )?\S+( \S+){0,2} ini\b/i;
if (teks.length > 100) gagal.push(`judul dan tag ${teks.length} huruf, maksimal 100`);
if (tag.length < 3 || tag.length > 5) gagal.push(`${tag.length} tag, harus 3-5`);
if (r.judul && (kata(r.judul) < 4 || kata(r.judul) > 7)) gagal.push(`judul ${kata(r.judul)} kata, harus 4-7`);
const lama = new Set(lalu.flatMap((v) => v.pola.tag)), ulang = tag.filter((t) => lama.has(t));
if (ulang.length > 1) gagal.push(`${ulang.length} tag sama dengan 3 video terakhir: ${ulang.join(", ")} (paling banyak 1)`);
const kembar = semua.filter(diri);
if (kembar.some((v) => /dikirim/i.test(v.catatan ?? ""))) gagal.push("judul sudah pernah dipakai");
const sebelum = semua.filter((v) => !diri(v)).at(-1);
if (r.judul && POLA.test(r.judul) && sebelum && POLA.test(sebelum.judul)) gagal.push('pola judul "... Ini ..." sama dengan video sebelumnya');

saran.forEach((s) => console.warn(`SARAN: ${s}.`));
if (gagal.length) { gagal.forEach((g) => console.error(`GAGAL: ${g}.`)); process.exit(1); }
console.log(`LOLOS: hook ${r.hook}, akhir ${r.akhir}, ${teks.length} huruf: ${teks}`);
