// Menumpuk kondisi, napas, emosi, dan refleks di atas gerak utama. Kontak tangan, kaki, dan dudukan selalu menang.
import { depan, kiri, Sisi, SISI, tambah, tinggiBerdiri, kurang, jarak, Ukuran, V3 } from "./Anatomi";
import { berjalan } from "./Aksi";
import { ayunKondisi, NAMA_KONDISI, BIASA, derau, faktorLaju, Keadaan, Kepribadian, KondisiAdegan } from "./Kondisi";
import type { AdeganKontak } from "./Pemeriksa";
import { Rangka, Sasaran, susunRangka } from "./Rangka";
import { bacaRefleks, lamaRefleks, Pose, potongDialog, puncakRefleks, Refleks, REFLEKS } from "./Refleks";
import { diKepala, TitikTubuh, titikTubuh } from "./Tubuh";
import { kedipan, Wajah, wajahKondisi } from "./Wajah";

const h = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
type Pegang = { titik: TitikTubuh; b: number; gosok?: number };

/** Sikap tubuh akibat kondisi. `diam` 0-1: tangan baru bertumpu setelah tokoh berhenti berjalan. */
const sikap = (k: Keadaan, diam: number, f: number, t: Kepribadian) => {
  const g = t.ekspresif, b = t.nama, L = k.lelah, tumpu = h(0.5, 0.72, L) * diam, pinggang = h(0.3, 0.45, L) * (1 - h(0.45, 0.6, L)) * diam;
  const nyeri = (l: string) => (k.lokasi === l ? k.nyeri : 0), tanganSakit = Math.max(nyeri("tangan-kiri"), nyeri("tangan-kanan")), perut = Math.max(k.lapar * 0.8, nyeri("perut"), k.mual), getar = k.dingin * 0.005 * derau(`${b}g`, f, 2.3);
  const goyang = k.pusing * Math.sin(f * 0.07 + 2 * derau(`${b}p`, f, 45)), isak = Math.max(0, k.tangis - 0.35) * Math.max(0, Math.sin(f * 0.62 + derau(`${b}i`, f, 20))) ** 2, guncang = k.tawa * (0.5 + 0.5 * Math.sin(f * 0.95));
  const p: Pose = {
    condong: g * (0.1 * L + 0.05 * k.kantuk + 0.1 * k.dingin + 0.07 * k.sedih + 0.09 * k.marah - 0.09 * k.takut - 0.05 * k.senang + 0.05 * nyeri("kepala") + 0.13 * tanganSakit + 0.05 * k.lapar + 0.22 * nyeri("perut") + 0.16 * k.mual + 0.06 * goyang + 0.16 * k.tawa + 0.05 * guncang + 0.05 * isak) + 0.88 * tumpu + getar,
    tunduk: g * (0.1 * L + 0.2 * k.kantuk + 0.28 * k.sedih + 0.1 * nyeri("kepala") + 0.16 * tanganSakit + 0.08 * k.cemas - 0.05 * k.senang + 0.05 * goyang + 0.05 * isak) - 0.25 * tumpu,
    bahuNaik: g * (-0.02 * L - 0.012 * k.kantuk - 0.016 * k.sedih + 0.045 * k.dingin + 0.03 * k.takut + 0.018 * k.cemas + 0.022 * k.marah + 0.014 * k.senang + 0.02 * nyeri("kepala") + 0.025 * tanganSakit + 0.03 * isak + 0.022 * guncang) + getar,
    turun: 0.02 * L + 0.015 * k.dingin + 0.05 * tumpu + 0.02 * nyeri("perut"), mundur: 0.11 * tumpu, miring: 0.05 * goyang + (t.kebiasaanGugup === "kaki" ? 0.035 : 0.015) * k.cemas * Math.sin(f * 0.11),
  };
  const utama = t.tanganUtama, lain: Sisi = utama === "kanan" ? "kiri" : "kanan", tangan: Partial<Record<Sisi, Pegang>> = {};
  const pasang = (s: Sisi, titik: TitikTubuh, w: number, gosok = 0) => { if (w > 0.001 && w > (tangan[s]?.b ?? 0)) tangan[s] = { titik, b: w, gosok }; };
  for (const s of SISI) {
    pasang(s, "lutut", tumpu); pasang(s, "pinggang", pinggang); pasang(s, "lengan-lawan", h(0.3, 0.55, k.dingin) * diam, 0.012 * Math.sin(f * 0.35)); pasang(s, "mata", h(0.6, 0.85, k.tangis) * diam);
    if (t.kebiasaanGugup === "remas-tangan") pasang(s, "depan-perut", h(0.35, 0.6, k.cemas) * diam, 0.012 * Math.sin(f * 0.3));
  }
  pasang(lain, "perut", h(0.15, 0.75, Math.max(perut, k.tawa))); pasang(utama, "mulut", h(0.2, 0.85, k.mual)); pasang(utama, "pelipis", h(0.1, 0.75, Math.max(nyeri("kepala"), k.pusing)), nyeri("kepala") ? 0.01 * Math.sin(f * 0.3) : 0);
  // Tangan yang sakit ditarik ke badan, lalu digenggam tangan satunya
  for (const s of SISI) if (nyeri(`tangan-${s}`)) { const w = h(0.1, 0.75, k.nyeri); pasang(s, "depan-perut", w); pasang(s === "kiri" ? "kanan" : "kiri", "tangan-lawan", w); }
  // Kepalan tegang saat marah, lengan lebih terbuka saat senang
  return { p, tangan, buka: g * (0.05 * k.marah + 0.045 * k.senang), angkat: g * (0.05 * k.marah + 0.03 * k.senang) };
};

export type OpsiHidup = {
  u: Ukuran; total: number; dasar: (f: number) => Rangka; kondisi: KondisiAdegan; refleks?: Refleks[]; tokoh?: Kepribadian;
  /** Kontak adegan: tangan yang memegang benda diam, dudukan, dan tumpuan tidak boleh lepas. */ kontak?: AdeganKontak["kontak"];
  /** Tangan yang membawa barang: sibuk, tetapi barangnya ikut tubuh. */ bawa?: (f: number) => Sisi[];
  dialog?: { f: number; durasi: number }[];
};
export const hidupkan = (o: OpsiHidup) => {
  const { u, total, dasar, kondisi, refleks = [], tokoh = BIASA } = o;
  for (const x of refleks) { lamaRefleks(x.jenis); if (!x.sebab.trim()) throw new Error(`Refleks ${x.jenis} di frame ${x.f} tidak punya pemicu`); }
  const kedip = kedipan(kondisi, tokoh), dialog = (o.dialog ?? []).flatMap((d) => potongDialog(d, refleks));
  const diamnya = (f: number) => { let s = 0; for (let i = -8; i < 8; i++) { const a = Math.max(0, Math.min(total - 1, f + i)); s += jarak(dasar(a).asal.pinggul, dasar(a + 1).asal.pinggul); } return 1 - h(0.002, 0.012, s / 16); };
  // Napas: fase dijumlahkan, jadi ritmenya melambat tanpa loncatan
  const fase = [0]; for (let f = 1; f <= total; f++) fase.push(fase[f - 1] + (14 + 34 * kondisi.di(f).napas) / 1800);
  const pincang = (f: number) => { const l = kondisi.di(f).lokasi; if (!l?.startsWith("kaki")) return 0; const s = l.slice(5) as Sisi, q: Sisi = s === "kiri" ? "kanan" : "kiri"; let n = 0; for (let i = -3; i <= 3; i++) { const r = dasar(Math.max(0, Math.min(total, f + i))); if (r.telapak[s].tapak && !r.telapak[q].tapak) n++; } return (n / 7) * kondisi.di(f).nyeri * (s === "kiri" ? 1 : -1); };

  // Sikap tubuh menyusul kondisi dengan jeda singkat; bagian yang seketika ditangani refleks
  const redam = (f: number): Keadaan => { const k = { ...kondisi.di(f) }, n = 13; for (const x of NAMA_KONDISI) { let s = 0; for (let i = 0; i < n; i++) s += kondisi.di(f - i)[x]; k[x] = s / n; } return k; };
  const hitung = (f: number) => {
    const r0 = dasar(f), s0 = r0.asal, k = kondisi.di(f), kt = o.kontak?.(f) ?? {}, dibawa = o.bawa?.(f) ?? [];
    const kunci = SISI.filter((s) => kt.tangan?.[s] && !dibawa.includes(s)), sibuk = (s: Sisi) => kunci.includes(s) || dibawa.includes(s);
    const duduk = !!(kt.duduk || kt.tumpuan?.length), rebah = 1 - h(0.6, 1.2, Math.abs(s0.condong ?? 0)), diam = duduk ? 0 : diamnya(f);
    const { p, tangan, buka, angkat } = sikap(redam(f), diam, f, tokoh);
    // Napas: dada mengembang lebih cepat daripada mengempis
    const x = fase[f] % 1, hirup = x < 0.42 ? h(0, 0.42, x) : 1 - h(0.42, 1, x), dalam = 0.004 + 0.022 * k.napas;
    p.bahuNaik += dalam * (hirup - 0.3); p.condong -= (0.01 + 0.05 * k.napas) * (hirup - 0.4); p.tunduk += 0.1 * k.napas * (hirup - 0.4);
    const w = pincang(f); p.miring += 0.09 * w; p.turun += 0.012 * Math.abs(w);
    // Refleks: prioritas tertinggi mengambil tangan, sikap lain mengalah
    let jeda = 0, wajahR: Partial<Wajah> = {}, puncak = 0; const lapisan = ["dasar", "napas"];
    const aktif = refleks.map((y) => ({ y, b: bacaRefleks(y, f, tokoh.ekspresif) })).filter((y) => y.b).sort((a, b) => a.b!.resep.prioritas - b.b!.resep.prioritas);
    for (const { y, b } of aktif) if (b) {
      lapisan.push(y.jenis); jeda = Math.max(jeda, b.jeda); puncak = Math.max(puncak, b.hentak);
      for (const n of Object.keys(p) as (keyof Pose)[]) p[n] += b.pose[n];
      for (const [n, v] of Object.entries(b.wajah) as [keyof Wajah, number][]) wajahR[n] = (wajahR[n] ?? 0) + v;
      if (!b.resep.tangan) continue;
      const sakit = (s: Sisi) => k.lokasi === `tangan-${s}` && k.nyeri > 0.2, lain: Sisi = tokoh.tanganUtama === "kanan" ? "kiri" : "kanan";
      const pilih = b.resep.duaTangan ? SISI.filter((s) => !sibuk(s)) : [y.sisi ?? tokoh.tanganUtama, lain, tokoh.tanganUtama].filter((s) => !sibuk(s) && !sakit(s)).slice(0, 1);
      // Kedua tangan penuh: kepala menunduk ke bahu, barang tetap terpegang
      if (!pilih.length) { p.tunduk += 0.18 * b.genggam; p.miring += 0.05 * b.genggam; }
      for (const s of pilih) { const lama = tangan[s]; tangan[s] = { titik: b.resep.tangan, b: lama?.titik === b.resep.tangan ? Math.max(lama.b, b.genggam) : b.genggam, gosok: b.gosok, ...(lama && lama.titik !== b.resep.tangan && { dari: lama }) } as Pegang; }
    }
    if (duduk) { p.turun = p.mundur = 0; p.miring *= 0.4; }

    const susun = (z: number, raih = 0, penuh?: Sisi): Rangka => {
      const q = z * rebah, dasarS: Sasaran = {
        ...s0, pinggul: tambah(tambah(s0.pinggul, [0, -p.turun * q, 0]), depan(s0.arah), -p.mundur * q), condong: (s0.condong ?? 0) + p.condong * q, tunduk: (s0.tunduk ?? 0) + p.tunduk * q + raih,
        miring: (s0.miring ?? 0) + p.miring * q, bahuNaik: (s0.bahuNaik ?? 0) + p.bahuNaik * q + raih * 0.06,
      };
      const r1 = susunRangka(u, dasarS);
      // Tangan bebas ikut bahu; ayunannya mengecil saat lemas. Tangan yang memegang benda diam tetap di titiknya.
      const lemas = Math.min(0.7, 0.6 * k.lelah + 0.5 * k.kantuk + 0.4 * k.sedih);
      const bebas = Object.fromEntries(SISI.map((s) => {
        if (kunci.includes(s)) return [s, r0.tangan[s]];
        const off = kurang(r0.tangan[s], r0.bahu[s]), gantung = tambah(tambah([0, -0.395, 0], kiri(s0.arah), (s === "kiri" ? 1 : -1) * 0.055), depan(s0.arah), 0.05);
        const v = dibawa.includes(s) || diam > 0.5 || off[1] > -0.3 ? 0 : lemas; const sikapLengan = tambah(tambah([0, angkat, 0], kiri(s0.arah), (s === "kiri" ? 1 : -1) * buka), depan(s0.arah), angkat); return [s, tambah(tambah(r1.bahu[s], tambah(off, kurang(gantung, off), v)), sikapLengan, dibawa.includes(s) ? 0 : 1)];
      })) as Record<Sisi, V3>;
      let r2 = susunRangka(u, { ...dasarS, tangan: Object.fromEntries(SISI.map((s) => [s, { ke: bebas[s], b: 1 }])) });
      for (let ulang = 0; ulang < 4; ulang++) { // berulang karena tangan bisa memegang lengan satunya
        const ke = Object.fromEntries(SISI.map((s) => {
          const g = tangan[s] as (Pegang & { dari?: Pegang }) | undefined;
          if (!g || sibuk(s)) return [s, bebas[s]];
          const titik = (n: Pegang) => tambah(titikTubuh(u, r2, n.titik, s), [0, 1, 0], n.gosok ?? 0), awal = g.dari ? tambah(bebas[s], kurang(titik(g.dari), bebas[s]), g.dari.b * rebah) : bebas[s];
          // Lengkung ke depan supaya tangan tidak menembus badan
          const b = penuh === s ? 1 : g.b * rebah; return [s, tambah(tambah(awal, kurang(titik(g), awal), b), depan(s0.arah), 0.1 * Math.sin(Math.PI * b))];
        })) as Record<Sisi, V3>;
        r2 = susunRangka(u, { ...dasarS, tangan: Object.fromEntries(SISI.map((s) => [s, { ke: ke[s], b: 1 }])) });
      }
      return r2;
    };
    // Kontak menang: kondisi dikecilkan sampai tangan yang memegang dan kedua kaki tetap sampai
    const lepas = (r: Rangka) => Math.max(...SISI.map((s) => r.kurang[`kaki-${s}`] - Math.max(0.001, r0.kurang[`kaki-${s}`])), ...kunci.map((s) => r.kurang[`tangan-${s}`] - Math.max(0.001, r0.kurang[`tangan-${s}`])), -1);
    let z = 1;
    if (lepas(susun(1)) > 0) { let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (lepas(susun(m)) > 0) b = m; else a = m; } z = a; }
    // Kepala besar: kepala menunduk mendekati tangan bila lengannya tidak sampai
    const capai = SISI.filter((s) => tangan[s] && !sibuk(s) && diKepala(tangan[s]!.titik));
    let raih = 0;
    // Dihitung untuk sentuhan penuh lalu diskalakan, jadi kepala turun bersamaan dengan naiknya tangan
    for (const s of capai) {
      const jauh = (m: number) => susun(z, m, s).kurang[`tangan-${s}`] > 0.002;
      if (!jauh(0)) continue;
      let a = 0, b = 0.7; for (let i = 0; i < 9; i++) { const m = (a + b) / 2; if (jauh(m)) a = m; else b = m; }
      raih = Math.max(raih, b * tangan[s]!.b * rebah);
    }
    const rangka = susun(z, raih);
    for (const [n, v] of [["lelah", k.lelah], ["kondisi fisik", k.takNyaman], ["emosi", k.kuatEmosi], ["kantuk", k.kantuk]] as [string, number][]) if (v > 0.2) lapisan.push(n);
    const bicara = dialog.some((d) => f >= d.f && f < d.f + d.durasi) ? 0.25 + 0.25 * Math.abs(Math.sin(f * 0.8)) : 0;
    return { rangka, wajah: wajahKondisi(k, { f, benih: tokoh.nama, kedip: kedip(f), hirup, bicara, refleks: wajahR }), keadaan: k, hirup, jeda, puncak, lapisan, dadaMengembang: dalam * 6 * hirup, tangan: Object.fromEntries(Object.entries(tangan).filter(([s]) => !sibuk(s as Sisi))) as Partial<Record<Sisi, Pegang>>, skala: z };
  };
  const ingat: ReturnType<typeof hitung>[] = [];
  const di = (f: number) => { const i = Math.max(0, Math.min(total, Math.floor(f))); return (ingat[i] ??= hitung(i)); };
  return { di, rangka: (f: number) => di(f).rangka, opsi: o, refleks, dialog, kondisi, tokoh };
};
export type Hidup = ReturnType<typeof hidupkan>;

/** Jalan yang kecepatannya, langkahnya, dan berhentinya mengikuti kondisi dan refleks. */
export const jalanKondisi = (o: { u: Ukuran; total: number; dari: number; sampai: number; laju?: number; kondisi: KondisiAdegan; refleks?: Refleks[]; berhenti?: [number, number][] }) => {
  const s = [0]; let v = 0;
  for (let f = 1; f <= o.total; f++) {
    const jeda = Math.max(0, ...(o.refleks ?? []).map((x) => bacaRefleks(x, f)?.jeda ?? 0)), henti = (o.berhenti ?? []).some(([a, b]) => f >= a && f <= b);
    const ke = f < o.dari || f > o.sampai || henti ? 0 : ((o.laju ?? 0.75) / 30) * faktorLaju(o.kondisi.di(f)) * (1 - jeda);
    v += (ke - v) * 0.16; s.push(s[f - 1] + v);
  }
  return berjalan({ u: o.u, total: o.total, akar: (f) => ({ x: 0, z: s[Math.max(0, Math.min(o.total, Math.floor(f)))], arah: 0 }), ayun: ayunKondisi(o.kondisi) });
};
export const berdiri = (u: Ukuran) => (): Rangka => susunRangka(u, { pinggul: [0, tinggiBerdiri(u) - 0.004, 0], arah: 0, condong: 0.02, kaki: { kiri: { p: [u.pinggul * 1.4, 0, 0], tapak: true }, kanan: { p: [-u.pinggul * 1.4, 0, 0], tapak: true } } });

/** Kejadian bunyi tubuh untuk AudioSystem, tepat di frame kontraksinya. Aset `mulut:*` harus rekaman atau VoxCPM2. */
export const bunyiTubuh = (x: Hidup) => x.refleks.flatMap((r) => { const b = REFLEKS[r.jenis].bunyi; return b ? puncakRefleks(r).map((f, i) => ({ benda: x.tokoh.nama, jenis: `${r.jenis.replace("/", "-")}-${i + 1}`, f, pos: x.di(f).rangka.kepala, bahan: "mulut", massa: 0.1, kecepatan: 2 * (r.kuat ?? 1), lapis: "respons" as const, aset: b === "garuk" ? "garuk" : `mulut:${r.jenis}`, durasi: 14 })) : []; });
