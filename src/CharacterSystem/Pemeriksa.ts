// Memeriksa setiap frame: tembus, melayang, kaki meluncur, tangan lepas, sendi terbalik, salah posisi.
import { campur, depan, jarak, kiri, kurang, Sisi, SISI, tambah, titikKali, Ukuran, V3 } from "./Anatomi";
import { BendaDunia, jangkar, jarakKotak, keLokal } from "./Benda";
import { arahLutut, Rangka, titikBerat } from "./Rangka";
import type { Hidup } from "./Lapisan";

export type Tahap = "mendekat" | "menyesuaikan" | "kontak" | "menjalankan" | "melepas" | "bersiap" | "ancang-ancang" | "mulai" | "lanjutan" | "pulih" | "akhir";
export type AdeganKontak = {
  nama: string; tokoh: string; u: Ukuran; total: number; rangka: (f: number) => Rangka; benda: (f: number) => BendaDunia[]; tahap: (f: number) => Tahap;
  /** Kontak yang wajib terjadi pada frame ini. */
  kontak: (f: number) => { tangan?: Partial<Record<Sisi, [benda: string, titik: string]>>; duduk?: string; pijakan?: Partial<Record<Sisi, [string, string]>>; operator?: string;
    /** Bagian badan (lihat `volume`) yang wajib menempel pada tanah atau benda; "a|b" berarti salah satunya. */ tumpuan?: string[];
    /** Kedua kaki memang di udara. Lintasannya diperiksa di BuktiAksi. */ melayang?: boolean;
    /** Gerak cepat: titik berat boleh di luar telapak. */ dinamis?: boolean;
    /** Kaki yang memang tergelincir. */ licin?: Sisi[] };
  tanah?: (x: number, z: number) => number;
  /** Aksi menurut naskah, dibuktikan dari gerak tubuhnya. */ aksi?: { nama: string; dari: number; sampai: number }[];
  /** Kondisi dan refleks tokoh, dibuktikan di BuktiKondisi. */ hidup?: Hidup;
};
export type Salah = { f: number; tokoh: string; benda: string; jenis: string; besar: number };

export const TOLERANSI = 0.02;
const ruas = (a: V3, b: V3, r: number, bagian: string) => Array.from({ length: 7 }, (_, i) => ({ p: campur(a, b, i / 6), r, bagian }));

/** Volume tubuh sebagai deretan bola di sepanjang tulang. */
export const volume = (u: Ukuran, r: Rangka) => [
  { p: r.pinggul, r: u.rPinggul, bagian: "panggul" },
  ...ruas(campur(r.pinggul, r.dada, 0.2), campur(r.pinggul, r.dada, 0.85), u.rBadan, "badan"),
  ...[-1, 0, 1].map((k) => ({ p: tambah(r.kepala, kiri(r.arah), k * u.lebarKepala), r: u.rKepala, bagian: "kepala" })),
  ...SISI.flatMap((s) => [
    ...ruas(r.pangkalPaha[s], r.lutut[s], u.rKaki, `paha-${s}`), ...ruas(r.lutut[s], r.pergelangan[s], u.rKaki, `betis-${s}`),
    ...ruas(r.bahu[s], r.siku[s], u.rLengan, `lengan-${s}`), ...ruas(r.siku[s], campur(r.siku[s], r.tangan[s], 0.8), u.rLengan, `lengan-${s}`), { p: r.tangan[s], r: u.rTangan, bagian: `tangan-${s}` },
  ]),
];

const sudut = (a: V3, b: V3, c: V3) => { const x = kurang(a, b), y = kurang(c, b); return Math.acos(Math.max(-1, Math.min(1, titikKali(x, y) / (Math.hypot(...x) * Math.hypot(...y))))); };

export const periksaKontak = (a: AdeganKontak): Salah[] => {
  const hasil: Salah[] = [];
  let lalu: Rangka | null = null;
  for (let f = 0; f <= a.total; f++) {
    const r = a.rangka(f), u = a.u, k = a.kontak(f), benda = a.benda(f);
    const catat = (jenis: string, besar: number, b = "-") => hasil.push({ f, tokoh: a.tokoh, benda: b, jenis, besar: Math.round(besar * 1000) / 1000 });
    const cari = (id: string) => { const b = benda.find((x) => x.id === id); if (!b) throw new Error(`${a.nama}: benda ${id} tidak ada`); return b; };
    const tanah = (p: V3) => a.tanah?.(p[0], p[2]) ?? 0;

    // Anatomi
    for (const s of SISI) {
      const panjangRuas: [string, V3, V3, number][] = [["paha", r.pangkalPaha[s], r.lutut[s], u.paha], ["betis", r.lutut[s], r.pergelangan[s], u.betis], ["lengan atas", r.bahu[s], r.siku[s], u.lenganAtas], ["lengan bawah", r.siku[s], r.tangan[s], u.lenganBawah]];
      for (const [n, p, q, l] of panjangRuas) { const e = Math.abs(jarak(p, q) - l); if (!(e < 0.002)) catat(`panjang ${n} ${s} berubah atau anggota hilang`, e); }
      const lutut = sudut(r.pangkalPaha[s], r.lutut[s], r.pergelangan[s]), siku = sudut(r.bahu[s], r.siku[s], r.tangan[s]);
      if (lutut < 0.45) catat(`lutut ${s} terlalu tertekuk`, lutut);
      if (siku < 0.45) catat(`siku ${s} terlalu tertekuk`, siku);
      const majuLutut = titikKali(kurang(r.lutut[s], campur(r.pangkalPaha[s], r.pergelangan[s], 0.5)), arahLutut(r.pangkalPaha[s], r.pergelangan[s], r.arah));
      if (lutut < 3 && majuLutut < -0.02) catat(`lutut ${s} terbalik`, majuLutut);
      if (r.kurang[`kaki-${s}`] > 0.005) catat(`kaki ${s} tidak sampai ke pijakan`, r.kurang[`kaki-${s}`]);
      // Pijakan
      const t = r.telapak[s], selisih = t.p[1] - tanah(t.p), wajib = k.pijakan?.[s];
      if (wajib) { const e = jarak(t.p, jangkar(cari(wajib[0]), wajib[1])); if (e > TOLERANSI) catat(`kaki ${s} lepas dari pijakan`, e, wajib[0]); }
      else {
        if (selisih < -0.005) catat(`kaki ${s} menembus tanah`, -selisih);
        if (t.tapak && selisih > 0.005) catat(`kaki ${s} melayang`, selisih);
        if (lalu?.telapak[s].tapak && t.tapak && !k.licin?.includes(s)) { const e = jarak(t.p, lalu.telapak[s].p); if (e > 0.003) catat(`kaki ${s} meluncur`, e); }
      }
      const g = k.tangan?.[s];
      if (g) { const e = jarak(r.tangan[s], jangkar(cari(g[0]), g[1])); if (e > TOLERANSI) catat(`tangan ${s} lepas dari ${g[1]}`, e, g[0]); }
    }
    // Penyangga badan
    if (k.duduk) { const e = jarak(r.pinggul, jangkar(cari(k.duduk), "duduk")); if (e > TOLERANSI) catat("panggul tidak menyentuh dudukan", e, k.duduk); }
    else if (!k.tumpuan?.length && !k.melayang) {
      if (!SISI.some((s) => r.telapak[s].tapak)) catat("badan melayang tanpa pijakan", 1);
      const m = titikBerat(r), alas = campur(r.telapak.kiri.p, r.telapak.kanan.p, 0.5), e = Math.hypot(m[0] - alas[0], m[2] - alas[2]);
      if (e > 0.24 && !k.dinamis) catat("tidak seimbang, akan jatuh", e);
    }
    // Tembus dan salah tempat
    const badan = volume(u, r);
    const celah: Record<string, number> = {};
    for (const v of badan) {
      const d = v.p[1] - v.r - tanah(v.p);
      if (d < -TOLERANSI) catat(`${v.bagian} menembus tanah`, -d);
      celah[v.bagian] = Math.min(celah[v.bagian] ?? 9, d, ...benda.flatMap((b) => b.jenis.kotak.map((q) => jarakKotak(b, q, v.p) - v.r)));
    }
    for (const t of k.tumpuan ?? []) { const c = Math.min(...t.split("|").map((x) => celah[x] ?? 9)); if (!(c < 0.03)) catat(`${t} tidak menempel pada penyangga`, c); }
    for (const b of benda) {
      const dipegang = SISI.filter((s) => k.tangan?.[s]?.[0] === b.id);
      for (const kt of b.jenis.kotak) {
        const dalam: Record<string, number> = {};
        for (const v of badan) {
          if (kt.pegangan && /^(tangan|lengan)-/.test(v.bagian) && a.tahap(f) !== "mendekat") continue;
          const d = v.r - jarakKotak(b, kt, v.p);
          if (d > TOLERANSI + (kt.lunak ?? 0)) dalam[v.bagian] = Math.max(dalam[v.bagian] ?? 0, d);
        }
        for (const [bagian, d] of Object.entries(dalam)) catat(`${bagian} menembus ${kt.id}`, d, b.id);
      }
      if (b.jenis.terlarang && jarakKotak(b, { ...b.jenis.terlarang, setengah: [b.jenis.terlarang.setengah[0], 3, b.jenis.terlarang.setengah[2]] }, r.pinggul) < 0) catat("tokoh berada di area muatan", 1, b.id);
      if (k.operator === b.id) {
        const o = jangkar(b, "operator"), e = Math.hypot(o[0] - r.pinggul[0], o[2] - r.pinggul[2]);
        if (e > 0.12) catat("tokoh di sisi yang salah", e, b.id);
        const h = Math.abs(Math.atan2(Math.sin(r.arah - b.arah - b.jenis.hadap), Math.cos(r.arah - b.arah - b.jenis.hadap)));
        if (h > 0.35) catat("tokoh menghadap arah yang salah", h, b.id);
        if (dipegang.length < b.jenis.tanganWajib) catat("jumlah tangan kurang", dipegang.length, b.id);
      }
      // Benda yang dapat diangkat harus dipegang atau disangga
      if (b.jenis.alas !== undefined && !dipegang.length) {
        const y = b.pos[1] - b.jenis.alas;
        const sangga = [tanah(b.pos), ...benda.filter((x) => x !== b).flatMap((x) => x.jenis.kotak.filter((q) => { const l = keLokal(x, b.pos); return Math.abs(l[0] - q.pusat[0]) <= q.setengah[0] && Math.abs(l[2] - q.pusat[2]) <= q.setengah[2]; }).map((q) => x.pos[1] + q.pusat[1] + q.setengah[1]))];
        const e = Math.min(...sangga.map((q) => Math.abs(q - y)));
        if (e > 0.006) catat("benda melayang", e, b.id);
      }
    }
    // Lompatan mendadak (teleportasi)
    if (lalu) {
      const [x, y] = [lalu, r];
      const e = Math.max(jarak(x.kepala, y.kepala), jarak(x.pinggul, y.pinggul), ...SISI.flatMap((s) => [jarak(x.tangan[s], y.tangan[s]), jarak(x.lutut[s], y.lutut[s]), jarak(x.siku[s], y.siku[s])]));
      if (!(e < (k.dinamis || k.melayang ? 0.24 : 0.15))) catat("gerakan meloncat", e);
    }
    lalu = r;
  }
  return hasil;
};

/** Ringkas kesalahan berurutan menjadi rentang frame. */
export const ringkas = (s: Salah[]) => {
  const m = new Map<string, { dari: number; sampai: number; n: number; besar: number }>();
  for (const x of s) { const k = `${x.tokoh} / ${x.benda}: ${x.jenis}`, v = m.get(k); if (v) { v.sampai = x.f; v.n++; v.besar = Math.max(v.besar, x.besar); } else m.set(k, { dari: x.f, sampai: x.f, n: 1, besar: x.besar }); }
  return [...m].map(([k, v]) => `${k} (frame ${v.dari}-${v.sampai}, ${v.n}x, terbesar ${v.besar})`);
};

/** Benda yang benar-benar menutupi sebuah titik dari kamera. Kosong = titik itu harus terlihat. */
export const penghalang = (kamera: V3, titik: V3, benda: BendaDunia[]) =>
  benda.filter((b) => b.jenis.kotak.some((k) => {
    const a = keLokal(b, kamera), c = keLokal(b, titik);
    let t0 = 0, t1 = 0.995;
    for (let i = 0; i < 3; i++) {
      const d = c[i] - a[i], lo = k.pusat[i] - k.setengah[i] - a[i], hi = k.pusat[i] + k.setengah[i] - a[i];
      if (Math.abs(d) < 1e-9) { if (lo > 0 || hi < 0) return false; continue; }
      t0 = Math.max(t0, Math.min(lo / d, hi / d)); t1 = Math.min(t1, Math.max(lo / d, hi / d));
    }
    return t0 < t1;
  })).map((b) => b.id);
