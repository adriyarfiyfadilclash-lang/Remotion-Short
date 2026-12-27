// Membuktikan kondisi terlihat dari seluruh tubuh, bukan hanya dari wajah atau bunyi.
import { campur, jarak, kiri, kurang, SISI, tambah, V3 } from "./Anatomi";
import { Keadaan, NAMA_KONDISI, NamaKondisi, NORMAL } from "./Kondisi";
import { hidupkan, Hidup } from "./Lapisan";
import type { AdeganKontak } from "./Pemeriksa";
import type { Rangka } from "./Rangka";
import { lamaRefleks, puncakRefleks, REFLEKS } from "./Refleks";
import { titikTubuh } from "./Tubuh";

/** Detik acuan poin 24, untuk inti geraknya (tanpa perjalanan tangan). */
const ACUAN: Record<string, [number, number]> = { "batuk/ringan": [0.4, 0.8], "batuk/berulang": [1.5, 3], "batuk/debu": [1.2, 3], "batuk/asap": [1.5, 3], "bersin/keras": [1, 2], "bersin/kecil": [1, 2], menguap: [2, 4], "menghela-napas": [1, 2], "mengusap-keringat": [0.8, 1.5], menelan: [0.4, 0.8], "mengusap-mata": [1, 2], "menggaruk-kepala": [0.8, 2], "meregangkan-pinggang": [2, 4], "tawa/kecil": [0.5, 1.5], "kaget/suara": [0.2, 1.2] };
export const intiRefleks = (jenis: string) => { const [a, , t] = REFLEKS[jenis].waktu, n = lamaRefleks(jenis); return (jenis.startsWith("batuk") ? n - a - t : n) / 30; };

/** Kondisi yang wujudnya refleks atau jejak di kulit, bukan sikap tubuh tetap. */
const LEWAT_REFLEKS: Partial<Record<NamaKondisi, RegExp>> = { gatal: /menggaruk/, panas: /mengipas|keringat/, haus: /menelan/ };
const JEJAK: NamaKondisi[] = ["keringat", "airMata", "basah"];
const TIBA_TIBA: NamaKondisi[] = ["nyeri", "takut", "tawa", "senang", "marah", "gatal", "basah"];

const relatif = (r: Rangka) => { const o = r.asal, akar: V3 = [o.pinggul[0], 0, o.pinggul[2]]; return {
  kepala: kurang(r.kepala, r.dada), badan: kurang(r.dada, r.pinggul), bahu: kurang(campur(r.bahu.kiri, r.bahu.kanan, 0.5), r.dada), pinggul: kurang(r.pinggul, akar),
  tangan: tambah(kurang(r.tangan.kiri, r.bahu.kiri), kurang(r.tangan.kanan, r.bahu.kanan)), lutut: tambah(kurang(r.lutut.kiri, r.pinggul), kurang(r.lutut.kanan, r.pinggul)) }; };
/** Bagian tubuh yang bergerak berbeda dari tubuh sehat pada aktivitas yang sama. */
export const bagianBerubah = (a: (f: number) => Rangka, b: (f: number) => Rangka, frame: number[], ambang = 0.006) => {
  const maks: Record<string, number> = {};
  for (const f of frame) { const [x, y] = [relatif(a(f)), relatif(b(f))]; for (const n of Object.keys(x) as (keyof typeof x)[]) maks[n] = Math.max(maks[n] ?? 0, jarak(x[n], y[n])); }
  return Object.entries(maks).filter(([, v]) => v > ambang).map(([n]) => n);
};

export const periksaKondisi = (a: AdeganKontak): string[] => {
  const x: Hidup | undefined = a.hidup, salah: string[] = [];
  if (!x) return salah;
  const u = a.u, fr = Array.from({ length: a.total + 1 }, (_, f) => f);
  // Naik dan pulih bertahap
  for (const n of NAMA_KONDISI) for (const f of fr.slice(1)) {
    const d = x.kondisi.di(f)[n] - x.kondisi.di(f - 1)[n];
    if (d < -0.08 || (d > 0.12 && !TIBA_TIBA.includes(n))) { salah.push(`kondisi "${n}" berubah mendadak di frame ${f}`); break; }
  }
  // Kondisi yang kuat harus mengubah tubuh, diuji satu per satu
  for (const n of NAMA_KONDISI) {
    const kuat = fr.filter((f) => x.kondisi.di(f)[n] > 0.5);
    if (kuat.length < 20 || JEJAK.includes(n)) continue;
    const lewat = LEWAT_REFLEKS[n];
    if (lewat) { if (!x.refleks.some((r) => lewat.test(r.jenis))) salah.push(`kondisi "${n}" tidak menimbulkan respons tubuh apa pun`); continue; }
    const saja = { ...x.kondisi, di: (f: number): Keadaan => { const k = x.kondisi.di(f); return { ...NORMAL, [n]: k[n], lokasi: k.lokasi }; } }, sehat = { ...x.kondisi, di: () => NORMAL };
    const pilih = kuat.filter((_, i) => i % Math.max(1, Math.floor(kuat.length / 24)) === 0);
    const [p, q] = [saja, sehat].map((kondisi) => hidupkan({ ...x.opsi, kondisi, refleks: [], dialog: [] }));
    const bagian = bagianBerubah(p.rangka, q.rangka, pilih);
    if (bagian.length < 3) salah.push(`kondisi "${n}" hanya mengubah ${bagian.join(", ") || "wajah"}; seluruh tubuh harus ikut`);
  }
  // Refleks
  for (const [i, r] of x.refleks.entries()) {
    const resep = REFLEKS[r.jenis], akhir = r.f + lamaRefleks(r.jenis), nama = `refleks "${r.jenis}" (frame ${r.f})`;
    if (r.f < 0 || akhir > a.total) salah.push(`${nama} terpotong oleh akhir adegan`);
    for (const s of x.refleks.slice(i + 1)) if (s.f < akhir && resep.tangan && REFLEKS[s.jenis].tangan) salah.push(`${nama} bertabrakan dengan "${s.jenis}"`);
    const acuan = ACUAN[r.jenis], inti = intiRefleks(r.jenis);
    if (acuan && (inti < acuan[0] - 0.01 || inti > acuan[1] + 0.01)) salah.push(`${nama} berlangsung ${inti.toFixed(2)} detik, acuannya ${acuan.join("-")}`);
    if (resep.hentak && /batuk|bersin|cegukan/.test(r.jenis)) for (const p of puncakRefleks(r)) {
      const gerak = (f: number) => { const [m, n] = [x.di(f - 1).rangka, x.di(f).rangka]; return jarak(kurang(m.kepala, m.pinggul), kurang(n.kepala, n.pinggul)); };
      let tercepat = p; for (let f = Math.max(1, p - 6); f <= Math.min(a.total, p + 6); f++) if (gerak(f) > gerak(tercepat)) tercepat = f;
      if (gerak(tercepat) < 0.004) salah.push(`${nama}: bunyi di frame ${p} tanpa kontraksi tubuh`);
      else if (Math.abs(tercepat - p) > 2) salah.push(`${nama}: bunyi di frame ${p} tetapi tubuh berkontraksi di frame ${tercepat}`);
    }
  }
  // Tangan benar-benar sampai ke bagian tubuh yang dituju dan tidak masuk ke kepala
  const kena = new Map<string, number>();
  for (const f of fr) {
    const d = x.di(f), r = d.rangka;
    for (const s of SISI) {
      const g = d.tangan[s];
      if (g && g.b > 0.985 && Math.abs(r.condong) < 0.6 + (g.titik === "lutut" ? 1 : 0)) { const e = jarak(r.tangan[s], titikTubuh(u, r, g.titik, s)); if (e > 0.075) kena.set(`tangan ${s} tidak sampai ke ${g.titik}`, Math.max(e, kena.get(`tangan ${s} tidak sampai ke ${g.titik}`) ?? 0)); }
      const c = Math.min(...[-1, -0.5, 0, 0.5, 1].map((k) => jarak(r.tangan[s], tambah(r.kepala, kiri(r.arah), k * u.lebarKepala))));
      if (c < u.rKepala + u.rTangan - 0.03) kena.set(`tangan ${s} menembus kepala`, Math.max(u.rKepala + u.rTangan - c, kena.get(`tangan ${s} menembus kepala`) ?? 0));
    }
    if (d.jeda > 0.9 && d.wajah.mulutBuka > 0.95 && x.dialog.some((y) => f >= y.f && f < y.f + y.durasi)) salah.push(`dialog tidak berhenti saat refleks di frame ${f}`);
  }
  for (const [n, v] of kena) salah.push(`${n} (${v.toFixed(3)} m)`);
  return salah;
};
