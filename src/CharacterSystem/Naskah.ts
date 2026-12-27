// Dari kalimat naskah ke daftar aksi: kata kerja tidak boleh terlewat, dan perpindahan pose selalu punya penghubung.
type Sikap = "berdiri" | "duduk" | "rebah" | "lutut" | "rangkak";
export const KAMUS: Record<string, { kata: RegExp; awal: Sikap; akhir: Sikap }> = {
  berjalan: { kata: /\b(ber)?jalan\b|melangkah/, awal: "berdiri", akhir: "berdiri" },
  berlari: { kata: /\b(ber)?lari\b|mengejar|kabur/, awal: "berdiri", akhir: "berdiri" },
  melompat: { kata: /\b(me)?lompat|loncat/, awal: "berdiri", akhir: "berdiri" },
  duduk: { kata: /\bduduk\b/, awal: "berdiri", akhir: "duduk" },
  berdiri: { kata: /\bberdiri\b/, awal: "duduk", akhir: "berdiri" },
  berbaring: { kata: /berbaring|rebahan|merebahkan/, awal: "duduk", akhir: "rebah" },
  tidur: { kata: /\b(ter)?tidur\b/, awal: "rebah", akhir: "rebah" },
  terjatuh: { kata: /\b(ter)?jatuh\b|terpeleset|tersandung/, awal: "berdiri", akhir: "rebah" },
  bangkit: { kata: /bangkit|\bbangun\b/, awal: "rebah", akhir: "berdiri" },
  jongkok: { kata: /jongkok/, awal: "berdiri", akhir: "berdiri" },
  membungkuk: { kata: /membungkuk/, awal: "berdiri", akhir: "berdiri" },
  berlutut: { kata: /berlutut/, awal: "berdiri", akhir: "lutut" },
  merangkak: { kata: /merangkak/, awal: "lutut", akhir: "rangkak" },
  merayap: { kata: /merayap/, awal: "rebah", akhir: "rebah" },
  memanjat: { kata: /memanjat/, awal: "berdiri", akhir: "berdiri" },
  berenang: { kata: /berenang/, awal: "berdiri", akhir: "berdiri" },
  makan: { kata: /\bmakan\b/, awal: "duduk", akhir: "duduk" },
  minum: { kata: /\bminum\b/, awal: "berdiri", akhir: "berdiri" },
  "memakai HP": { kata: /\bhp\b|ponsel/, awal: "berdiri", akhir: "berdiri" },
  mengangkat: { kata: /mengangkat/, awal: "berdiri", akhir: "berdiri" },
  melempar: { kata: /melempar/, awal: "berdiri", akhir: "berdiri" },
  mendorong: { kata: /mendorong/, awal: "berdiri", akhir: "berdiri" },
};
const JALAN: Partial<Record<Sikap, Partial<Record<Sikap, string[]>>>> = {
  berdiri: { duduk: ["duduk"], rebah: ["duduk", "berbaring"], lutut: ["berlutut"], rangkak: ["berlutut", "merangkak"] },
  duduk: { berdiri: ["berdiri"], rebah: ["berbaring"], lutut: ["berdiri", "berlutut"] },
  rebah: { berdiri: ["bangkit"], duduk: ["bangkit", "duduk"], lutut: ["bangkit", "berlutut"] },
  lutut: { berdiri: ["bangkit"], duduk: ["bangkit", "duduk"], rebah: ["bangkit", "duduk", "berbaring"] },
  rangkak: { berdiri: ["bangkit"], duduk: ["bangkit", "duduk"], rebah: ["bangkit", "duduk", "berbaring"], lutut: ["bangkit", "berlutut"] },
};
// Boleh dilakukan dalam sikap apa pun
const BEBAS = new Set(["memakai HP", "makan", "minum"]);

/** Aksi menurut urutan kata di kalimat, ditambah penghubung yang wajib digambar. */
export const uraikan = (kalimat: string, sikap: Sikap = "berdiri") => {
  const k = kalimat.toLowerCase();
  const urut = Object.entries(KAMUS).map(([nama, v]) => ({ nama, i: k.search(v.kata) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
  const hasil: { aksi: string; penghubung?: boolean }[] = [];
  for (const { nama } of urut) {
    const v = KAMUS[nama];
    if (!BEBAS.has(nama)) {
      if (v.awal !== sikap && v.akhir !== sikap) for (const p of JALAN[sikap]?.[v.awal] ?? []) if (p !== nama) hasil.push({ aksi: p, penghubung: true });
      sikap = v.akhir;
    }
    hasil.push({ aksi: nama });
  }
  return hasil;
};
