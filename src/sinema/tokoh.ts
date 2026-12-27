// Menggambar tokoh kartun bergaris tebal ke kanvas, lalu dipakai sebagai lembaran di dunia 3D.
import * as THREE from "three";

export type Wajah = "datar" | "marah" | "kaget" | "sedih" | "senang";
export type Mulut = "tutup" | "buka";
export type Lengan = "turun" | "tunjukKanan" | "tunjukKiri" | "angkat";

export type Rupa = {
  kulit: string;
  baju: string;
  celana: string;
  rambut: string;
  topi?: "caping" | "renang" | "peci" | "tidak";
  warnaTopi?: string;
  kumis?: boolean;
  handuk?: string;
  /** Tambahan untuk TokohBersendi. */ warnaKumis?: string; kacamata?: boolean; jenggot?: string; sarung?: string; garisSarung?: string; lenganPanjang?: boolean; perut?: number;
  alas?: "sandal" | "telanjang"; warnaAlas?: string;
  tanda?: "nama" | "garis" | "panitia";
};

const L = 700;
const T = 1100;
const TINTA = "#241a1c";
const cache = new Map<string, THREE.CanvasTexture>();

const bulat = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[]) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};

const isiGaris = (c: CanvasRenderingContext2D, warna: string, tebal = 15) => {
  c.fillStyle = warna;
  c.fill();
  c.lineWidth = tebal;
  c.strokeStyle = TINTA;
  c.stroke();
};

const lengan = (c: CanvasRenderingContext2D, r: Rupa, titik: [number, number][]) => {
  const jalur = () => {
    c.beginPath();
    c.moveTo(...titik[0]);
    c.quadraticCurveTo(...titik[1], ...titik[2]);
  };
  c.lineCap = "round";
  for (const [warna, tebal] of [[TINTA, 58], [r.baju, 32]] as [string, number][]) {
    jalur();
    c.strokeStyle = warna;
    c.lineWidth = tebal;
    c.stroke();
  }
  c.beginPath();
  c.arc(titik[2][0], titik[2][1], 31, 0, 7);
  isiGaris(c, r.kulit, 13);
};

const wajah = (c: CanvasRenderingContext2D, r: Rupa, w: Wajah, m: Mulut, kedip: boolean) => {
  const y = 318;
  const besar = w === "kaget";
  for (const s of [-1, 1]) {
    const x = 350 + s * 68;
    if (besar) {
      c.beginPath();
      c.arc(x, y, 39, 0, 7);
      isiGaris(c, "#fff", 10);
    }
    c.beginPath();
    if (kedip || w === "senang") {
      c.lineWidth = 12;
      c.strokeStyle = TINTA;
      c.lineCap = "round";
      if (w === "senang") c.arc(x, y + 14, 25, Math.PI * 1.1, Math.PI * 1.9);
      else { c.moveTo(x - 24, y); c.lineTo(x + 24, y); }
      c.stroke();
    } else {
      c.ellipse(x, y, besar ? 12 : 17, besar ? 13 : 25, 0, 0, 7);
      c.fillStyle = TINTA;
      c.fill();
      c.beginPath();
      c.arc(x + 5, y - 9, besar ? 4 : 6, 0, 7);
      c.fillStyle = "#fff";
      c.fill();
    }
    // Alis
    const miring = w === "marah" ? s * -20 : w === "sedih" ? s * 16 : 0;
    const naik = besar ? 72 : 52;
    c.beginPath();
    c.moveTo(x - 34, y - naik - miring);
    c.lineTo(x + 34, y - naik + miring);
    c.lineWidth = 17;
    c.lineCap = "round";
    c.strokeStyle = TINTA;
    c.stroke();
  }
  // Hidung kecil
  c.beginPath();
  c.arc(350, y + 38, 11, 0.2, Math.PI - 0.2);
  c.lineWidth = 8;
  c.stroke();
  if (r.kumis) {
    c.beginPath();
    c.moveTo(272, y + 78);
    c.quadraticCurveTo(312, y + 46, 350, y + 62);
    c.quadraticCurveTo(388, y + 46, 428, y + 78);
    c.quadraticCurveTo(388, y + 84, 350, y + 78);
    c.quadraticCurveTo(312, y + 84, 272, y + 78);
    c.fillStyle = TINTA;
    c.fill();
  }
  const my = y + (r.kumis ? 104 : 86);
  c.beginPath();
  if (m === "buka") {
    c.ellipse(350, my, w === "marah" ? 46 : 26, w === "marah" ? 30 : 27, 0, 0, 7);
    isiGaris(c, "#7a1f26", 9);
    c.beginPath();
    c.ellipse(350, my + 14, 17, 9, 0, 0, 7);
    c.fillStyle = "#e8737a";
    c.fill();
  } else {
    c.lineWidth = 11;
    if (w === "marah" || w === "sedih") c.arc(350, my + 28, 34, Math.PI * 1.2, Math.PI * 1.8);
    else if (w === "senang") c.arc(350, my - 24, 38, Math.PI * 0.15, Math.PI * 0.85);
    else { c.moveTo(326, my); c.lineTo(374, my); }
    c.stroke();
  }
};

export const gambarTokoh = (r: Rupa, w: Wajah, m: Mulut, a: Lengan, kedip = false): THREE.CanvasTexture => {
  const kunci = JSON.stringify([r, w, m, a, kedip]);
  const ada = cache.get(kunci);
  if (ada) return ada;
  const k = document.createElement("canvas");
  k.width = L;
  k.height = T;
  const c = k.getContext("2d")!;
  c.lineJoin = "round";

  // Kaki dan sandal
  for (const x of [292, 368]) {
    bulat(c, x, 800, 46, 240, 10);
    isiGaris(c, r.celana);
    bulat(c, x - 14, 1034, 76, 40, 20);
    isiGaris(c, "#4b3a35", 13);
  }
  if (a !== "tunjukKiri") lengan(c, r, a === "angkat" ? [[250, 560], [150, 540], [160, 400]] : [[250, 560], [168, 640], [196, 760]]);
  if (a !== "tunjukKanan") lengan(c, r, a === "angkat" ? [[450, 560], [550, 540], [540, 400]] : [[450, 560], [532, 640], [504, 760]]);

  // Badan
  c.beginPath();
  c.moveTo(262, 500);
  c.quadraticCurveTo(350, 470, 438, 500);
  c.quadraticCurveTo(486, 640, 474, 800);
  c.quadraticCurveTo(350, 858, 226, 800);
  c.quadraticCurveTo(214, 640, 262, 500);
  isiGaris(c, r.baju, 17);
  c.save();
  c.clip();
  c.fillStyle = "rgba(30,10,50,0.16)";
  c.fillRect(200, 440, 82, 420);
  if (r.tanda === "garis") {
    c.fillStyle = "rgba(255,255,255,0.85)";
    for (let y = 560; y < 830; y += 62) c.fillRect(200, y, 300, 24);
  }
  c.fillStyle = r.celana;
  c.fillRect(200, 776, 300, 90);
  c.fillStyle = TINTA;
  c.fillRect(200, 764, 300, 13);
  c.restore();
  c.textAlign = "center";
  if (r.tanda === "nama") {
    bulat(c, 372, 590, 82, 42, 8);
    isiGaris(c, "#fff", 7);
    c.fillStyle = TINTA;
    c.font = "900 27px Arial, sans-serif";
    c.fillText("UJO", 413, 621);
  }
  if (r.tanda === "panitia") {
    c.beginPath();
    c.moveTo(300, 495);
    c.lineTo(350, 620);
    c.lineTo(400, 495);
    c.lineWidth = 9;
    c.strokeStyle = "#e0483e";
    c.stroke();
    bulat(c, 292, 612, 116, 92, 10);
    isiGaris(c, "#fff", 8);
    c.fillStyle = "#e0483e";
    c.fillRect(298, 618, 104, 26);
    c.fillStyle = TINTA;
    c.font = "900 22px Arial, sans-serif";
    c.fillText("PANITIA", 350, 684);
  }
  if (r.handuk) {
    bulat(c, 244, 486, 212, 46, 22);
    isiGaris(c, r.handuk, 13);
    bulat(c, 250, 510, 50, 150, 12);
    isiGaris(c, r.handuk, 13);
  }

  // Kepala
  for (const x of [172, 528]) {
    c.beginPath();
    c.arc(x, 330, 27, 0, 7);
    isiGaris(c, r.kulit, 13);
  }
  c.beginPath();
  c.ellipse(350, 306, 180, 186, 0, 0, 7);
  const g = c.createRadialGradient(400, 250, 40, 350, 310, 210);
  g.addColorStop(0, r.kulit);
  g.addColorStop(0.75, r.kulit);
  g.addColorStop(1, "#00000022");
  c.fillStyle = r.kulit;
  c.fill();
  c.fillStyle = g;
  c.fill();
  c.lineWidth = 17;
  c.strokeStyle = TINTA;
  c.stroke();

  // Rambut atau topi
  const topi = r.topi ?? "tidak";
  if (topi === "renang") {
    c.beginPath();
    c.ellipse(350, 306, 180, 186, 0, Math.PI * 1.08, Math.PI * 1.92);
    c.quadraticCurveTo(350, 205, 181, 262);
    isiGaris(c, r.warnaTopi ?? "#2f7fd6", 17);
  } else {
    c.beginPath();
    c.ellipse(350, 306, 180, 186, 0, Math.PI * 0.98, Math.PI * 2.02);
    c.quadraticCurveTo(500, 200, 420, 212);
    c.quadraticCurveTo(330, 170, 262, 218);
    c.quadraticCurveTo(200, 210, 172, 300);
    isiGaris(c, r.rambut, 15);
  }
  if (topi === "caping") {
    c.beginPath();
    c.moveTo(80, 236);
    c.quadraticCurveTo(230, 150, 350, 22);
    c.quadraticCurveTo(470, 150, 620, 236);
    c.quadraticCurveTo(350, 282, 80, 236);
    isiGaris(c, r.warnaTopi ?? "#e8c36a", 17);
    c.lineWidth = 5;
    c.strokeStyle = "rgba(90,55,10,0.55)";
    for (let i = -4; i <= 4; i++) {
      c.beginPath();
      c.moveTo(350, 34);
      c.quadraticCurveTo(350 + i * 26, 150, 350 + i * 56, 250 - Math.abs(i) * 3);
      c.stroke();
    }
  }
  wajah(c, r, w, m, kedip);

  if (a === "tunjukKanan") lengan(c, r, [[450, 570], [540, 590], [640, 640]]);
  if (a === "tunjukKiri") lengan(c, r, [[250, 570], [160, 590], [60, 640]]);

  const t = new THREE.CanvasTexture(k);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(kunci, t);
  return t;
};

export const RASIO = L / T;
