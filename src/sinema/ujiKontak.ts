// Contoh pemakaian benda yang benar. Dibaca `npm run cek`; gambar tokoh bersendinya belum dibuat.
import {
  AdeganKontak, Akar, BendaDunia, campur, condongAgarSampai, gelas, gerobak, jangkar, kurva, kursi, kusen, langkah, meja, motor, pintu, Rangka, RODA_GEROBAK, Sasaran, susunRangka, tambah, tinggiPinggul, ukuran, V3,
} from "../CharacterSystem";
import { simulasi } from "../WorldSystem";

const u = ukuran(1.7);
const TOKOH = "Mang Ujo";

const duduk = (): AdeganKontak => {
  const total = 210, b: BendaDunia = { id: "kursi", jenis: kursi(u), pos: [0, 0, 0], arah: 0 };
  const [diri, dudukan] = [jangkar(b, "berdiri"), jangkar(b, "duduk")];
  const t = kurva([[0, 0], [70, 1]]), putar = kurva([[62, -2.5], [104, 0]]);
  const akar = (f: number): Akar => ({ x: 0.95 * (1 - t(f)), z: diri[2] + 0.03 + 1.25 * (1 - t(f)), arah: putar(f) });
  const kaki = langkah({ u, total, akar });
  const turun = kurva([[118, 0], [150, 1]]), condong = kurva([[108, 0], [128, 0.5], [150, 0.2], [172, -0.1]]), tangan = kurva([[146, 0], [168, 1]]);
  return {
    nama: "duduk di kursi", tokoh: TOKOH, u, total, benda: () => [b],
    tahap: (f) => (f < 62 ? "mendekat" : f < 118 ? "menyesuaikan" : f < 150 ? "kontak" : "menjalankan"),
    kontak: (f) => (f >= 150 ? { duduk: "kursi" } : {}),
    rangka: (f) => {
      const a = akar(f), k = kaki(f), y = tinggiPinggul(u, a.x, a.z, a.arah, k);
      const s: Sasaran = { pinggul: campur([a.x, y, a.z], dudukan, turun(f)), arah: a.arah, condong: condong(f), kaki: k };
      const r = susunRangka(u, s);
      const paha = (sisi: "kiri" | "kanan") => ({ ke: tambah(campur(r.pangkalPaha[sisi], r.lutut[sisi], 0.75), [0, u.rKaki + u.rTangan, 0]), b: tangan(f) });
      return susunRangka(u, { ...s, tangan: { kiri: paha("kiri"), kanan: paha("kanan") } });
    },
  };
};

/** Gerobak bergerak karena didorong: gaya, massa, dan gesekan roda. */
const BEBAN = 45 + 30;
export const gerak = simulasi(300, { s: 0, v: 0 }, (x, f, dt) => {
  const gaya = f < 72 ? 0 : f < 200 ? 95 * Math.min(1, (f - 72) / 14) : 0;
  const v = Math.max(0, x.v + ((gaya - x.v * 130 - (x.v > 0 ? 8 : 0)) / BEBAN) * dt);
  return { v, s: x.s + v * dt };
});
export const putaranRoda = (f: number) => gerak(f).s / RODA_GEROBAK;
const dorong = (): AdeganKontak => {
  const total = 300, jenis = gerobak(u), di = (f: number): BendaDunia => ({ id: "gerobak", jenis, pos: [0, 0, gerak(f).s], arah: 0 });
  const t = kurva([[0, 1], [48, 0]]);
  const akar = (f: number): Akar => { const o = jangkar(di(f), "operator"); return { x: o[0] + 0.25 * t(f), z: o[2] - 0.9 * t(f), arah: -0.27 * t(f) }; };
  const kaki = langkah({ u, total, akar });
  const pegang = kurva([[46, 0], [62, 1], [256, 1], [272, 0]]), condong = kurva([[46, 0.02], [62, 0.1], [84, 0.3], [130, 0.2], [205, 0.18], [225, 0.06], [272, 0]]);
  return {
    nama: "mendorong gerobak", tokoh: TOKOH, u, total, benda: (f) => [di(f)],
    tahap: (f) => (f < 46 ? "mendekat" : f < 62 ? "kontak" : f <= 256 ? "menjalankan" : "melepas"),
    kontak: (f) => (f >= 62 && f <= 256 ? { operator: "gerobak", tangan: { kiri: ["gerobak", "tangan-kiri"], kanan: ["gerobak", "tangan-kanan"] } } : {}),
    rangka: (f) => {
      const a = akar(f), k = kaki(f), b = di(f), g = { b: pegang(f) };
      return susunRangka(u, { pinggul: [a.x, tinggiPinggul(u, a.x, a.z, a.arah, k), a.z], arah: a.arah, condong: condong(f), kaki: k, tangan: { kiri: { ke: jangkar(b, "tangan-kiri"), ...g }, kanan: { ke: jangkar(b, "tangan-kanan"), ...g } } });
    },
  };
};

const bukaPintu = (): AdeganKontak => {
  const total = 210, jenis = pintu(u), buka = kurva([[72, 0], [160, 1.25]]), dinding: BendaDunia = { id: "dinding", jenis: kusen(), pos: [0, 0, 0], arah: 0 };
  const di = (f: number): BendaDunia => ({ id: "pintu", jenis, pos: [0, 0, 0], arah: buka(f) });
  const t = kurva([[0, 1], [50, 0]]);
  const akar = (f: number): Akar => { const o = jangkar(di(f), "operator"); return { x: o[0], z: o[2] + 1.1 * t(f), arah: Math.PI + buka(f) }; };
  const kaki = langkah({ u, total, akar }), pegang = kurva([[48, 0], [66, 1], [168, 1], [184, 0]]);
  return {
    nama: "membuka pintu", tokoh: TOKOH, u, total, benda: (f) => [di(f), dinding],
    tahap: (f) => (f < 48 ? "mendekat" : f < 66 ? "kontak" : f <= 168 ? "menjalankan" : "melepas"),
    kontak: (f) => (f >= 66 && f <= 168 ? { operator: "pintu", tangan: { kanan: ["pintu", "gagang"] } } : {}),
    rangka: (f) => {
      const a = akar(f), k = kaki(f);
      const s: Sasaran = { pinggul: [a.x, tinggiPinggul(u, a.x, a.z, a.arah, k), a.z], arah: a.arah, kaki: k, tangan: { kanan: { ke: jangkar(di(f), "gagang"), b: pegang(f) } } };
      return susunRangka(u, { ...s, condong: condongAgarSampai(u, s, 0.03).condong * pegang(f) });
    },
  };
};

const minum = (): AdeganKontak => {
  const total = 230, mj: BendaDunia = { id: "meja", jenis: meja(u), pos: [0, 0, 0], arah: 0 }, jenis = gelas();
  const diri = jangkar(mj, "berdiri"), taruh = tambah(jangkar(mj, "gelas-kanan"), [0, jenis.alas!, 0]);
  const t = kurva([[0, 1], [50, 0]]);
  const akar = (f: number): Akar => ({ x: diri[0], z: diri[2] + 1 * t(f), arah: Math.PI });
  const kaki = langkah({ u, total, akar });
  const angkat = kurva([[74, 0], [110, 1], [145, 1], [185, 0]]), pegang = kurva([[50, 0], [70, 1], [192, 1], [210, 0]]);
  // Tangan datang dari atas tepi meja, bukan menembus papannya
  const MULUT: V3 = [0.07, 1.13, diri[2] - 0.3];
  const di = (f: number): BendaDunia => { const a = angkat(f); return { id: "gelas", jenis, pos: tambah(campur(taruh, MULUT, a), [0, 0.05 * Math.sin(Math.PI * a), 0]), arah: 0 }; };
  return {
    nama: "minum dari gelas", tokoh: TOKOH, u, total, benda: (f) => [mj, di(f)],
    tahap: (f) => (f < 50 ? "mendekat" : f < 70 ? "kontak" : f <= 192 ? "menjalankan" : "melepas"),
    kontak: (f) => (f >= 70 && f <= 192 ? { tangan: { kanan: ["gelas", "pegang"] } } : {}),
    rangka: (f) => {
      const a = akar(f), k = kaki(f);
      const s: Sasaran = { pinggul: [a.x, tinggiPinggul(u, a.x, a.z, a.arah, k), a.z], arah: a.arah, kaki: k, tangan: { kanan: { ke: tambah(jangkar(di(f), "pegang"), [0, 0.16 * Math.sin(Math.PI * pegang(f)), 0]), b: pegang(f) } } };
      return susunRangka(u, { ...s, condong: condongAgarSampai(u, s).condong * pegang(f) });
    },
  };
};

const naikMotor = (): AdeganKontak => {
  const total = 90, jenis = motor(u), di = (f: number): BendaDunia => ({ id: "motor", jenis, pos: [0, 0, f * 0.12], arah: 0 });
  return {
    nama: "mengendarai motor", tokoh: TOKOH, u, total, benda: (f) => [di(f)], tahap: () => "menjalankan",
    kontak: () => ({ duduk: "motor", tangan: { kiri: ["motor", "tangan-kiri"], kanan: ["motor", "tangan-kanan"] }, pijakan: { kiri: ["motor", "kaki-kiri"], kanan: ["motor", "kaki-kanan"] } }),
    rangka: (f): Rangka => {
      const b = di(f), j = (n: string) => jangkar(b, n);
      return susunRangka(u, { pinggul: j("duduk"), arah: 0, condong: 0.12, kaki: { kiri: { p: j("kaki-kiri"), tapak: true }, kanan: { p: j("kaki-kanan"), tapak: true } }, tangan: { kiri: { ke: j("tangan-kiri"), b: 1 }, kanan: { ke: j("tangan-kanan"), b: 1 } } });
    },
  };
};

export { periksaKontak, ringkas } from "../CharacterSystem";
export default [duduk(), dorong(), bukaPintu(), minum(), naikMotor()];
