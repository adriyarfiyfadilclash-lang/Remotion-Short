// Pemeran video kabel, smong, dan kucing. Tiap orang ditulis sebagai keterangan rupa (kepala, badan, baju, rambut), lalu digambar oleh TokohKampung.
type C2 = CanvasRenderingContext2D;
type Titik = [number, number];
export type SiapaBaru = "togar" | "endah" | "sari" | "slamet" | "petugas" | "nenek" | "ijal" | "rahman" | "warga1" | "warga2" | "warga3" | "bos" | "koya" | "tuti" | "turis1" | "turis2" | "turis3";
export type RupaBaru = { u: number; kepala: [number, number, number, number]; L: number; alas: string; alis: [number, string]; mata: [number, number]; gamis?: boolean;
  baju: [string, "polos" | "garis" | "petak" | "bunga" | "belang", string?]; bawah?: [string, number, ("sarung" | "polos")?]; rambut: ["cepak" | "sisir" | "bob" | "sanggul" | "kuncir" | "kerudung" | "botak" | "ikal", string]; topi?: ["pet" | "caping" | "helm" | "rimba" | "kupluk", string]; tambah?: ("kumis" | "berewok" | "kacamata" | "keriput" | "pipi" | "dasi" | "celemek" | "ransel" | "handuk" | "rompi" | "jas" | "selendang" | "seragam")[]; warna?: string };
export const BARU: Record<SiapaBaru, RupaBaru> = {
  togar: { u: 1.1, kepala: [0.345, 0.29, 0.3, 0], L: 1.52, alas: "#4a3a2c", alis: [0.05, "#1d1614"], mata: [0.05, 0.062], baju: ["#6f8f3f", "polos"], bawah: ["#3d4f6e", 0.6], rambut: ["ikal", "#1d1614"], topi: ["pet", "#b8402e"], tambah: ["kumis", "handuk"], warna: "#1d1614" },
  endah: { u: 0.93, kepala: [0.275, 0.315, 0, 0.3], L: 1.08, alas: "#a13f5c", alis: [0.02, "#3a2620"], mata: [0.058, 0.076], gamis: true, baju: ["#e08a5a", "bunga", "#fff1cf"], rambut: ["sanggul", "#3a2620"], tambah: ["kacamata", "pipi"], warna: "#6b3f8c" },
  sari: { u: 0.83, kepala: [0.31, 0.305, 0, 0.1], L: 0.86, alas: "#26232a", alis: [0.026, "#241a18"], mata: [0.064, 0.084], baju: ["#f7f4ea", "polos"], bawah: ["#2c4a86", 0.68], rambut: ["kuncir", "#241a18"], tambah: ["seragam", "ransel", "pipi"], warna: "#d8573c" },
  slamet: { u: 1.03, kepala: [0.235, 0.335, 0.1, 0.35], L: 0.84, alas: "#6e5638", alis: [0.034, "#8c857c"], mata: [0.05, 0.062], baju: ["#d9b24a", "belang", "#b98a2c"], bawah: ["#5e5244", 0.62], rambut: ["cepak", "#8c857c"], topi: ["caping", "#d9b878"], tambah: ["keriput"] },
  petugas: { u: 1.06, kepala: [0.285, 0.3, 0.35, 0], L: 1.08, alas: "#2a2628", alis: [0.03, "#231a17"], mata: [0.052, 0.068], baju: ["#3b78a8", "polos"], bawah: ["#2f3a4a", 0.62], rambut: ["cepak", "#231a17"], topi: ["helm", "#f2c53a"], tambah: ["rompi"] },
  nenek: { u: 0.86, kepala: [0.285, 0.29, 0, 0.12], L: 1.06, alas: "#7a5a3c", alis: [0.022, "#c9c4bc"], mata: [0.05, 0.054], gamis: true, baju: ["#7d5a94", "bunga", "#e9cfe8"], rambut: ["sanggul", "#e6e2da"], tambah: ["keriput", "selendang", "pipi"], warna: "#d9a441" },
  ijal: { u: 0.7, kepala: [0.33, 0.325, 0, 0], L: 0.84, alas: "#8a6a48", alis: [0.026, "#2a1d18"], mata: [0.066, 0.084], baju: ["#d8573c", "garis", "#fff3d8"], bawah: ["#4d6b45", 0.66], rambut: ["cepak", "#2a1d18"], tambah: ["pipi"] },
  rahman: { u: 1.05, kepala: [0.3, 0.3, 0.6, 0], L: 1.02, alas: "#6e5638", alis: [0.042, "#241a18"], mata: [0.052, 0.066], baju: ["#4f93a8", "polos"], bawah: ["#a3573a", 0.7, "sarung"], rambut: ["ikal", "#241a18"], topi: ["rimba", "#a99a68"], tambah: ["berewok"], warna: "#241a18" },
  warga1: { u: 0.95, kepala: [0.3, 0.29, 0, 0.1], L: 1.08, alas: "#5b4636", alis: [0.02, "#33211a"], mata: [0.056, 0.074], gamis: true, baju: ["#5f9a7a", "bunga", "#e6f0c8"], rambut: ["kerudung", "#d9d08a"], tambah: ["pipi"] },
  warga2: { u: 1.0, kepala: [0.26, 0.315, 0.1, 0.2], L: 0.95, alas: "#4a3a2c", alis: [0.032, "#231a17"], mata: [0.054, 0.07], baju: ["#e0b04a", "petak", "#a8702c"], bawah: ["#4b4a58", 0.62], rambut: ["cepak", "#231a17"] },
  warga3: { u: 0.9, kepala: [0.31, 0.29, 0, 0], L: 1.0, alas: "#7a4a4a", alis: [0.022, "#33211a"], mata: [0.058, 0.076], gamis: true, baju: ["#c8697a", "belang", "#f4d3c8"], rambut: ["bob", "#33211a"], tambah: ["pipi"] },
  bos: { u: 1.08, kepala: [0.265, 0.32, 0.25, 0.1], L: 1.02, alas: "#1f1c20", alis: [0.036, "#77726e"], mata: [0.05, 0.062], baju: ["#fbf7ec", "polos"], bawah: ["#3f4658", 0.64], rambut: ["sisir", "#8e8a88"], tambah: ["jas", "dasi", "kacamata"], warna: "#3f4658" },
  koya: { u: 0.9, kepala: [0.3, 0.285, 0, 0.08], L: 1.12, alas: "#8a5a3c", alis: [0.022, "#4a3a34"], mata: [0.054, 0.066], gamis: true, baju: ["#b9c7d8", "garis", "#8ea4be"], rambut: ["bob", "#5a4a44"], tambah: ["celemek", "pipi", "keriput"], warna: "#5b8a52" },
  tuti: { u: 0.95, kepala: [0.32, 0.3, 0, 0.05], L: 0.95, alas: "#f4efe2", alis: [0.024, "#3a2018"], mata: [0.066, 0.088], baju: ["#f0b63c", "polos"], bawah: ["#4b6f9c", 0.6], rambut: ["bob", "#6a3524"], topi: ["kupluk", "#c8453c"], tambah: ["ransel", "pipi"], warna: "#3f8f86" },
  turis1: { u: 1.04, kepala: [0.29, 0.3, 0.2, 0], L: 1.1, alas: "#5c5048", alis: [0.03, "#231a17"], mata: [0.054, 0.07], baju: ["#6aa3a0", "petak", "#3f7672"], bawah: ["#b59a6c", 0.62], rambut: ["sisir", "#231a17"] },
  turis2: { u: 0.92, kepala: [0.28, 0.31, 0, 0.25], L: 0.98, alas: "#a85a6a", alis: [0.02, "#2a1d18"], mata: [0.06, 0.08], gamis: true, baju: ["#d98a9c", "bunga", "#fff3e6"], rambut: ["kuncir", "#2a1d18"], tambah: ["pipi"] },
  turis3: { u: 0.68, kepala: [0.34, 0.32, 0, 0], L: 0.86, alas: "#e0b23c", alis: [0.024, "#3a2620"], mata: [0.068, 0.088], baju: ["#7a9ed0", "garis", "#f4f0e4"], bawah: ["#6e4a3a", 0.66], rambut: ["bob", "#3a2620"], tambah: ["pipi"] },
};
export type Alat = { c: C2; tinta: string; isi: (w: string, g?: number) => void; coret: (w: string, t: number, ...p: Titik[]) => void; bulat: (a: number, b: number, rx: number, ry: number, r?: number) => void; alur: (p: Titik[]) => void; petak: (w: string, b: number, a: number) => void; kerudung: (w: string, tua: string) => void;
  x: number; y: number; bx: number; a1: number; blk: boolean; kx: number; jx: number; jy: number; sisi: number; fx: number; fy: number; L: number };
const punya = (r: RupaBaru, t: NonNullable<RupaBaru["tambah"]>[number]) => !!r.tambah?.includes(t);
/** Isi baju; dipanggil di dalam potongan bentuk badan. */
export const busana = (r: RupaBaru, a: Alat) => {
  const { c, petak, isi, coret, bulat, alur, bx, x, y, blk, tinta } = a, [w, m, w2 = "#fff"] = r.baju; petak(w, 0, 2);
  c.fillStyle = w2;
  if (m === "garis") for (let i = 0; i < 9; i++) c.fillRect(-1, 0.3 + i * 0.13 + y, 2, 0.045);
  if (m === "belang") for (let i = -5; i < 6; i++) c.fillRect(i * 0.095 + x * 0.7, 0, 0.03, 2);
  if (m === "petak") { c.globalAlpha = 0.6; for (let i = -5; i < 6; i++) c.fillRect(i * 0.12 + x * 0.7, 0, 0.035, 2); for (let i = 0; i < 9; i++) c.fillRect(-1, 0.3 + i * 0.12 + y, 2, 0.03); c.globalAlpha = 1; }
  if (m === "bunga") for (let i = 0; i < 26; i++) { const p = -0.38 + ((i * 0.293) % 0.78) + x * 0.6, q = 0.3 + ((i * 0.1137) % 0.82) + y; for (let j = 0; j < 4; j++) { bulat(p + Math.cos(j * 1.57 + i) * 0.017, q + Math.sin(j * 1.57 + i) * 0.017, 0.013, 0.013); c.fill(); } }
  if (r.bawah) { petak(r.bawah[0], 0, r.bawah[1]); if (r.bawah[2] === "sarung") { c.fillStyle = "rgba(255,230,190,.45)"; for (let i = 0; i < 7; i++) { c.fillRect(-0.36 + i * 0.11, 0, 0.022, r.bawah[1] + y); if (0.44 + i * 0.07 < r.bawah[1]) c.fillRect(-1, 0.44 + i * 0.07 + y, 2, 0.013); } } petak(tinta, r.bawah[1] - 0.008, r.bawah[1] + 0.007); }
  if (punya(r, "jas")) { for (const d of [-1, 1]) { alur([[bx + d * 0.05, 2], [bx + d * 0.085, 1.0 + y], [bx + d * 0.01, 0.62 + y], [d, 0.62 + y], [d, 2]]); isi(r.warna!, 0.02); alur([[bx + d * 0.05, 1.2 + y], [bx + d * 0.16, 1.02 + y], [bx + d * 0.02, 0.76 + y]]); isi("#4f586e", 0.014); } }
  if (blk) { if (punya(r, "rompi")) { petak("#f0892c", 0.64, 1.2); petak("#fff3c0", 0.8, 0.85); } return; }
  if (punya(r, "dasi")) { alur([[bx - 0.025, 1.12 + y], [bx + 0.025, 1.12 + y], [bx + 0.04, 0.8 + y], [bx, 0.73 + y], [bx - 0.04, 0.8 + y]]); isi("#b8402e", 0.012); }
  if (punya(r, "seragam")) { coret("#c9c3b4", 0.012, [bx, 1.2 + y], [bx, 0.69 + y]); alur([[bx - 0.03, 1.13 + y], [bx + 0.03, 1.13 + y], [bx + 0.045, 0.85 + y], [bx, 0.79 + y], [bx - 0.045, 0.85 + y]]); isi("#2c4a86", 0.012); }
  if (punya(r, "rompi")) { for (const d of [-1, 1]) { alur([[bx + d * 0.05, 2], [bx + d * 0.08, 0.64 + y], [d, 0.64 + y], [d, 2]]); isi("#f0892c", 0.018); } c.fillStyle = "#fff3c0"; c.fillRect(-1, 0.8 + y, 0.92 + bx, 0.05); c.fillRect(bx + 0.08, 0.8 + y, 1, 0.05); }
  if (punya(r, "celemek")) { alur([[bx - 0.12, 0.98 + y], [bx + 0.12, 0.98 + y], [bx + 0.15, 0.78 + y], [bx + 0.23, 0.34 + y], [bx - 0.23, 0.34 + y], [bx - 0.15, 0.78 + y]]); isi(r.warna!, 0.02); c.beginPath(); c.roundRect(bx - 0.11, 0.5 + y, 0.22, 0.13, 0.03); isi("#77a56a", 0.014); }
  if (punya(r, "ransel")) for (const d of [-1, 1]) { coret(tinta, 0.065, [bx + d * 0.13, 1.2 + y], [bx + d * 0.17, 0.95 + y], [bx + d * 0.15, 0.7 + y]); coret(r.warna!, 0.042, [bx + d * 0.13, 1.2 + y], [bx + d * 0.17, 0.95 + y], [bx + d * 0.15, 0.7 + y]); }
  if (punya(r, "selendang")) { alur([[-1, 1.15 + y], [-1, 0.95 + y], [bx + 0.3, 0.5 + y], [bx + 0.5, 0.66 + y], [bx - 0.12, 1.2 + y]]); isi(r.warna!, 0.018); coret("#a8702c", 0.012, [bx - 0.4, 1.0 + y], [bx + 0.36, 0.6 + y]); }
};
/** Benda di luar bentuk badan: tas di belakang, handuk di leher. */
export const belakangBadan = (r: RupaBaru, a: Alat) => { if (punya(r, "ransel")) { const { c, x, y, isi } = a; c.beginPath(); c.roundRect(x * 0.8 - 0.27, 0.62 + y, 0.54, 0.48, 0.12); isi(r.warna!, 0.028); } };
export const depanBadan = (r: RupaBaru, a: Alat) => { if (punya(r, "handuk")) { const { coret, x, y, tinta } = a; for (const [w, t] of [[tinta, 0.085], ["#f4f0e4", 0.058]] as [string, number][]) { coret(w, t, [x - 0.17, 1.12 + y], [x, 1.0 + y], [x + 0.17, 1.12 + y]); coret(w, t, [x + 0.15, 1.1 + y], [x + 0.2, 0.86 + y]); } coret("#d8573c", 0.014, [x + 0.175, 0.885 + y], [x + 0.225, 0.89 + y]); } if (punya(r, "ransel") && a.blk) belakangBadan(r, a); };
/** Rambut yang jatuh di belakang muka; koordinat sudah di pusat kepala. */
export const rambutBelakang = (r: RupaBaru, { c, isi, bulat, jx, jy, a1, kx, blk }: Alat) => {
  const [g, w] = r.rambut;
  if (g === "bob") { c.beginPath(); c.moveTo(-jx - 0.03, 0.12); c.bezierCurveTo(-jx - 0.1, -0.06, -jx - 0.07 + a1, -jy * 0.8, -jx * 0.72 + a1, -jy * 0.86); c.lineTo(jx * 0.72 + a1, -jy * 0.86); c.bezierCurveTo(jx + 0.07 + a1, -jy * 0.8, jx + 0.1, -0.06, jx + 0.03, 0.12); c.closePath(); isi(w); }
  if (g === "sanggul" && !blk) { bulat(-kx * jx * 0.75, jy * 0.92, 0.13, 0.115); isi(w); }
  if (g === "kuncir") { const d = kx > 0 ? -1 : 1; c.beginPath(); c.moveTo(d * jx * 0.7, 0.24); c.bezierCurveTo(d * (jx + 0.2), 0.3, d * (jx + 0.2) + a1 * 2, -0.1, d * (jx + 0.06) + a1 * 3, -0.24); c.bezierCurveTo(d * (jx + 0.06) + a1, -0.08, d * (jx + 0.02), 0.04, d * jx * 0.7, 0.1); c.closePath(); isi(w); }
};
export const wajahTambah = (r: RupaBaru, { c, isi, coret, bulat, fx, fy, jx, jy, tinta }: Alat, jauh: number, kx: number) => {
  const my = fy - jy * (punya(r, "kumis") ? 0.5 : 0.44), jarak = jx * 0.34;
  if (punya(r, "keriput")) for (const d of [-1, 1]) { const ex = fx + d * jarak * jauh; coret("rgba(60,45,40,.5)", 0.01, [ex - 0.04, fy - 0.045], [ex, fy - 0.058], [ex + 0.04, fy - 0.043]); coret("rgba(60,45,40,.45)", 0.009, [ex + d * 0.075, fy + 0.03], [ex + d * 0.11, fy + 0.045]); }
  if (punya(r, "kacamata")) { for (const d of [-1, 1]) { const ex = fx + d * jarak * jauh, k = d * kx > 0 ? 0.86 * jauh : 1; bulat(ex, fy + 0.03, 0.085 * k, 0.078); c.fillStyle = "rgba(200,230,240,.22)"; c.fill(); c.lineWidth = 0.016; c.strokeStyle = r.rambut[0] === "sisir" ? "#2a2628" : "#8a3550"; c.stroke(); coret(c.strokeStyle as string, 0.014, [ex + d * 0.082 * k, fy + 0.04], [d * jx * 0.97, fy + 0.055]); } coret(tinta, 0.013, [fx - 0.025, fy + 0.035], [fx, fy + 0.047], [fx + 0.025, fy + 0.035]); }
  if (punya(r, "kumis")) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(fx, my + 0.082); c.quadraticCurveTo(fx + d * 0.09, my + 0.1, fx + d * 0.15 * jauh, my + 0.005); c.quadraticCurveTo(fx + d * 0.07, my + 0.035, fx, my + 0.032); c.closePath(); isi(r.warna!, 0.01); }
  if (punya(r, "berewok")) { c.beginPath(); c.ellipse(fx * 0.5, -0.02, jx * 0.97, jy * 0.95, 0, Math.PI + 0.25, 2 * Math.PI - 0.25); c.quadraticCurveTo(fx + 0.13, my + 0.02, fx, my - 0.075); c.quadraticCurveTo(fx - 0.13, my + 0.02, fx * 0.5 - jx * 0.94, -0.09); c.closePath(); c.fillStyle = "rgba(36,26,24,.82)"; c.fill(); }
  if (punya(r, "pipi")) for (const d of [-1, 1]) { bulat(fx + d * jx * 0.56 * jauh, my + 0.035, 0.034, 0.02); c.fillStyle = "rgba(240,120,130,.45)"; c.fill(); }
};
export const kepalaAtas = (r: RupaBaru, a: Alat) => {
  const { c, isi, coret, bulat, kx, jx, jy, a1, blk, sisi, kerudung, tinta } = a, [g, w] = r.rambut, b0 = 0.09;
  const tutup = (naik: number, garis = 1.12, tebal = 0.024) => { c.beginPath(); c.moveTo(-jx - 0.018, b0); c.bezierCurveTo(-jx - 0.03, jy + naik, jx + 0.03, jy + naik, jx + 0.018, b0); if (blk) c.quadraticCurveTo(0, -jy * 1.05, -jx - 0.018, b0); else c.quadraticCurveTo(kx * 0.12, jy * garis, -jx - 0.018, b0); c.closePath(); isi(w, tebal); };
  if (g === "kerudung") kerudung(w, "#a08a3f");
  if (g === "cepak") { tutup(0.1, 1.18); if (!r.topi) for (let i = -3; i < 4; i++) coret("rgba(255,255,255,.22)", 0.009, [i * 0.06, jy * 0.88 - Math.abs(i) * 0.012], [i * 0.066, jy + 0.0 - Math.abs(i) * 0.016]); }
  if (g === "sisir") { tutup(0.17, 0.95); if (!blk) { coret("rgba(255,255,255,.45)", 0.012, [-jx * 0.4, jy * 0.72], [0, jy * 1.02], [jx * 0.7, jy * 0.72]); coret(tinta, 0.01, [-jx * 0.45, jy * 0.62], [-jx * 0.36, jy * 1.0]); } }
  if (g === "bob") { tutup(0.15, 0.9); if (!blk) for (const q of [-0.13, -0.02, 0.1]) coret("rgba(20,8,4,.4)", 0.01, [q + kx * 0.04, jy * 0.52], [q + kx * 0.03 + 0.01, jy * 0.95]); }
  if (g === "sanggul") { tutup(0.13, 1.0); if (blk) { bulat(0, jy * 0.55, 0.13, 0.12); isi(w); } coret("rgba(255,255,255,.4)", 0.012, [sisi * 0.05, jy * 0.95], [sisi * 0.14, jy * 0.9], [sisi * 0.2, jy * 0.7]); }
  if (g === "kuncir") { tutup(0.14, 0.86); if (!blk) { coret("rgba(255,255,255,.35)", 0.012, [sisi * 0.06, jy * 0.95], [sisi * 0.15, jy * 0.9], [sisi * 0.21, jy * 0.68]); const d = kx > 0 ? -1 : 1; bulat(d * jx * 0.82, 0.2, 0.035, 0.05, d * 0.5); isi("#d8573c", 0.014); } }
  if (g === "ikal") { if (!r.topi) tutup(0.12, 1.1); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { bulat(d * (jx + 0.012), 0.13 - i * 0.055, 0.045, 0.042); isi(w, 0.016); } }
  if (!r.topi) return;
  const [t, k] = r.topi;
  const kubah = (naik: number, l = 0.03, y0 = 0.12) => { c.beginPath(); c.moveTo(-jx - l, y0); c.bezierCurveTo(-jx - l - 0.02, jy + naik, jx + l + 0.02, jy + naik, jx + l, y0); if (blk) c.quadraticCurveTo(0, y0 - 0.07, -jx - l, y0); else c.quadraticCurveTo(kx * 0.1, y0 + 0.14, -jx - l, y0); c.closePath(); isi(k, 0.028); };
  if (t === "pet") { kubah(0.17); if (!blk) { const q = kx * 0.2; c.beginPath(); c.moveTo(-0.25 + q, 0.17); c.quadraticCurveTo(q, 0.3, 0.25 + q, 0.17); c.quadraticCurveTo(0.2 + q * 1.4, 0.09, q * 1.5, 0.115); c.quadraticCurveTo(-0.2 + q * 1.4, 0.09, -0.25 + q, 0.17); c.closePath(); isi("#8c2c20", 0.024); bulat(kx * 0.12, jy * 0.98, 0.055, 0.05); isi("#f4e6c4", 0.012); } coret("rgba(255,255,255,.35)", 0.014, [sisi * 0.1, jy + 0.09], [sisi * 0.2, jy + 0.05], [sisi * (jx - 0.04), 0.24]); }
  if (t === "caping") { c.beginPath(); c.moveTo(-jx - 0.24, 0.13); c.quadraticCurveTo(-0.12, 0.36, 0, jy + 0.24); c.quadraticCurveTo(0.12, 0.36, jx + 0.24, 0.13); c.quadraticCurveTo(0, blk ? 0.02 : 0.24, -jx - 0.24, 0.13); c.closePath(); isi(k, 0.028); for (let i = -4; i < 5; i++) coret("rgba(110,70,30,.5)", 0.01, [0, jy + 0.2], [i * 0.085, 0.235 - 0.004 * i * i]); }
  if (t === "helm") { kubah(0.2, 0.05); c.beginPath(); c.moveTo(-jx - 0.09, 0.13); c.quadraticCurveTo(kx * 0.1, 0.29, jx + 0.09, 0.13); c.quadraticCurveTo(kx * 0.1, 0.215, -jx - 0.09, 0.13); isi("#d9a92a", 0.02); coret("rgba(255,255,255,.6)", 0.02, [sisi * 0.08, jy + 0.12], [sisi * 0.2, jy + 0.08], [sisi * (jx - 0.02), 0.27]); }
  if (t === "rimba") { kubah(0.13, 0.02, 0.16); c.beginPath(); c.moveTo(-jx - 0.2, 0.1 + a1 * 0.4); c.quadraticCurveTo(0, 0.31, jx + 0.2, 0.1 - a1 * 0.4); c.quadraticCurveTo(0, blk ? 0.07 : 0.22, -jx - 0.2, 0.1 + a1 * 0.4); c.closePath(); isi("#8a7c50", 0.026); }
  if (t === "kupluk") { kubah(0.18, 0.025, 0.13); for (let i = -3; i < 4; i++) coret("rgba(60,10,10,.35)", 0.01, [i * 0.09, 0.24 + 0.0 * i], [i * 0.075, jy + 0.06]); bulat(0, jy + 0.13, 0.06, 0.055); isi("#f7ead0", 0.018); }
};
