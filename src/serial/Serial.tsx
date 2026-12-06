// Mesin episode serial animasi blok. Semua isi cerita ada di file episodeN.json:
// latar, kamera, posisi & aksi tokoh, dialog, dan efek suara per adegan.
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { DirectionalLight } from "three";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/LilitaOne";
import { BurungHantuBlok, Ekspresi, KucingBlok, OrangBlok, Pose, TOKOH } from "./Karakter";
import { Atap, Gang, Jalan, Jembatan, Kamar, MulutGang, RumahSakitDepan, SUASANA_WAKTU, Toko, Waktu } from "./Latar";
import { AreaRS, RumahSakitDalam } from "./LatarRS";

const { fontFamily: FONT } = loadFont("normal", { weights: ["400"], subsets: ["latin"] });

type V3 = [number, number, number];
export type Aktor = {
  tokoh: string;
  dari: [number, number];
  ke?: [number, number];
  lewat?: [number, number]; // titik antara: jalan dari -> lewat -> ke (mis. memutari tokoh lain)
  y?: number;
  yKe?: number; // tinggi akhir (mis. turun dari tandon)
  aksi: string;
  ekspresi: Ekspresi;
  hadap?: number;
  bicara?: boolean;
  tunda?: number;
  selesai?: number; // detik gerakan selesai (bawaan: akhir adegan)
  ganti?: { detik: number; ekspresi: Ekspresi; aksi?: string }; // reaksi: ekspresi (dan aksi) berganti di tengah adegan
  ganti2?: { detik: number; ekspresi: Ekspresi; aksi?: string }; // reaksi kedua (mis. ekspresi janggal sesaat lalu kembali)
  seimbang?: boolean; // berjalan di papan sempit: tangan terentang menjaga keseimbangan
  pegang?: string; // benda di tangan kanan (mis. "roti", "kartu")
  gelang?: "pasien" | "bekas"; // gelang pasien di pergelangan kiri / bekasnya (Part 5)
  pegangDetik?: [number, number]; // detik [mulai, selesai] benda dipegang (bawaan: sepanjang adegan)
  mataMerah?: [number, number];
  mataKuat?: number; // pengali nyala mata merah (mis. 0,45 = redup & stabil)
  kepalaTetap?: boolean; // putarKepala + putarKe: arah kepala di dunia tetap saat badan berbalik
  putarKe?: { detik: number; hadap: number } | { detik: number; hadap: number }[]; // badan berbalik pelan ke arah `hadap` (derajat) mulai detik ini (boleh beberapa kali)
  diangkut?: boolean; // bertengger di tokoh yang berjalan (mis. Kelabu di bahu Nara): ikut jalurnya, tanpa gerak kaki
  fase0?: number; // fase langkah awal (dua tokoh dengan fase0 & laju sama melangkah serempak)
  tampil?: [number, number]; // detik [mulai, selesai] tokoh tampil (satu tokoh bisa dipecah jadi beberapa tahap gerak)
  gendongDi?: number; // "digendong": tinggi di atas tokoh penggendong (dipakai skrip untuk menyelaraskan jalur)
  jongkokMaju?: number; // jarak badan maju saat berjongkok (langkah satu lutut ke depan)
  paling?: number; // derajat kepala berpaling untuk aksi "paling" (+ = ke kiri tokoh)
  hadapAwal?: number; // arah hadap (derajat) sebelum `tunda` // detik [mulai, selesai] mata menyala merah sesaat
};
export type Adegan = {
  id: string;
  detik: number;
  latar: "kamar" | "jalan" | "toko" | "atap" | "jembatan" | "rumahsakit" | "rsdalam";
  // Interior rumah sakit (Part 6)
  rsArea?: AreaRS; // area yang lampunya dinyalakan
  pintuKaca?: number; // detik pintu kaca lobi menutup
  pel?: number; // detik gagang pel terpasang di pintu
  retak?: number; // detik kaca lobi retak
  daruratTutup?: number; // detik pintu darurat menutup sendiri
  alarm?: number; // detik alarm mulai
  pelAmbil?: number; // detik gagang pel diambil tokoh dari dinding lobi
  darurat?: number; // detik lantai 2 hanya diterangi lampu darurat merah
  neonKedip?: boolean; // satu neon koridor A padam sesaat tiap ±2,7 detik
  padam?: [number, number]; // detik [mulai, selesai] semua lampu padam (layar gelap total, didahului kedip singkat)
  papanNyala?: number; // detik papan lobi rumah sakit menyala (Part 5)
  kartuSampai?: number; // detik kartu di tanah dipungut (hilang dari tanah)
  mulutGang?: boolean; // mobil boks di mulut gang + jalan melintang (Part 4)
  lampuKedip?: number[]; // jembatan: detik lampu sosok mulai berkedip
  hitamDetik?: number; // potong keras ke layar hitam mulai detik ini (cliffhanger)
  gelap?: boolean; // lampu toko mati
  // Tambahan latar atap (Part 2)
  tandon?: boolean;
  tandonBuka?: boolean | number; // true = terbuka; angka = detik tutup mulai dibuka perlahan
  tandonGoyang?: number[]; // detik-detik gedoran: tandon terguncang (ada yang menggedor dari dalam)
  papan?: boolean;
  gang?: boolean; // gedung di bawah atap ketiga + tangga besi + gang belakang (Part 4)
  papanGoyang?: number[]; // detik-detik papan terhentak (bergoyang lebih kuat)
  teksSampai?: number; // detik subtitle dialog/narasi tunggal berhenti tampil (bawaan: sampai akhir adegan)
  mataMerah?: V3;
  mataMerahDetik?: [number, number]; // detik [nyala, padam] mata merah di latar (bawaan: menyala sepanjang adegan)
  musik?: "santai" | "misteri" | "tegang" | "kejar" | "diam";
  waktu: Waktu;
  kamera: { dari: V3; ke?: V3; lihat: V3; lihatKe?: V3; guncang?: number; linier?: boolean };
  // Shot tambahan dalam adegan yang sama (potongan ke reaksi, close-up, dsb.), mulai di detik ke-`detik`
  shot?: { detik: number; kamera: { dari: V3; ke?: V3; lihat: V3; lihatKe?: V3; guncang?: number; linier?: boolean } }[];
  mulut?: string; // amplop keras suara per frame (0-9) untuk gerak mulut
  transisi?: "kilat" | "gelap" | "potong"; // bawaan: crossfade halus dari adegan sebelumnya
  keluarGelap?: number; // detik memudar ke hitam di akhir adegan (mis. keluar dari kilas balik), dipasangkan dengan transisi "gelap"
  aktor: Aktor[];
  judul?: string;
  judulSampai?: number; // detik judul pembuka berhenti tampil, boleh menumpuk narasi (bawaan: sampai narasi mulai)
  pembicara?: string;
  teks?: string;
  teksHal?: { teks: string; detik: number }[]; // dialog panjang dipecah per halaman (maks 2 baris), detik = awal halaman dalam adegan
  lokasi?: string; // label lokasi kecil di bawah lencana (mis. "TANGGA A · Raka, Mochi, Dodi")
  lokasiSampai?: number; // detik label lokasi hilang (bawaan 3,5)
  akhir?: boolean;
  suara?: string; // file dialog (VoxCPM2/ElevenLabs) di folder public/
  suaraDetik?: number; // detik mulai suara dalam adegan (bawaan 0,1)
  // Narasi pembawa cerita setelah dialog karakter: teks & suaranya muncul mulai detik ke-`detik`
  narasi?: { teks: string; detik: number; suara?: string; halaman?: { teks: string; detik: number }[] }; // halaman: narasi panjang dipecah (maks 2 baris), detik = awal tiap halaman dalam adegan
  tanya?: string; // pertanyaan di layar "Bersambung" untuk memancing komentar
  // Balasan dialog dalam adegan yang sama (tokoh lain menjawab): suara, subtitle & gerak mulut sendiri.
  // detik = mulai suara; sampai = subtitle berhenti (detik dalam adegan)
  balas?: { tokoh: string; pembicara: string; teks: string; suara: string; detik: number; sampai: number; mulut?: string; halaman?: { teks: string; detik: number }[] }[];
  sfx: { detik: number; jenis: string }[];
};
export type Episode = {
  judulSerial: string;
  part: number;
  lebar: number;
  tinggi: number;
  fps: number;
  ambien?: string; // suara suasana sepanjang episode (file di public/sfx/)
  adegan: Adegan[];
};

// Lama crossfade antaradegan (frame): adegan lama tetap tampil di bawah adegan baru yang muncul perlahan
const SILANG = 10;
const pakaiSilang = (ep: Episode, i: number) => i > 0 && !ep.adegan[i].transisi && !ep.adegan[i].akhir;

export const durasiEpisode = (ep: Episode) => ep.adegan.reduce((a, s) => a + Math.round(s.detik * ep.fps), 0);

const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------- Kamera (bisa beberapa shot dalam satu adegan) ----------
type KameraShot = Adegan["kamera"];
const shotAktif = (a: Adegan, f: number, fps: number, durasi: number) => {
  const daftar = [{ mulai: 0, k: a.kamera }, ...(a.shot ?? []).map((s) => ({ mulai: Math.round(s.detik * fps), k: s.kamera }))];
  let i = 0;
  while (i + 1 < daftar.length && f >= daftar[i + 1].mulai) i++;
  const akhir = i + 1 < daftar.length ? daftar[i + 1].mulai : durasi;
  return { k: daftar[i].k, f: f - daftar[i].mulai, durasi: Math.max(1, akhir - daftar[i].mulai) };
};

const Kamera: React.FC<{ a: Adegan; durasi: number; fps: number; malam: boolean }> = ({ a, durasi, fps, malam }) => {
  const fGlobal = useCurrentFrame();
  const { camera } = useThree();
  const cahaya = React.useRef<DirectionalLight>(null);
  const { k, f, durasi: d } = shotAktif(a, fGlobal, fps, durasi);
  // linier: kamera tracking yang mengikuti tokoh berlari dengan laju tetap
  const t = interpolate(f, [0, d], [0, 1], { extrapolateRight: "clamp", easing: k.linier ? undefined : Easing.inOut(Easing.quad) });
  const pos = lerp3(k.dari, k.ke ?? k.dari, t);
  const lihat = lerp3(k.lihat, k.lihatKe ?? k.lihat, t);
  const g = (k.guncang ?? 0) * interpolate(f, [0, 12, 40], [1, 0.6, 0.15], { extrapolateRight: "clamp" });
  const gx = Math.sin(f * 2.1) * 0.12 * g;
  const gy = Math.cos(f * 2.7) * 0.1 * g;
  camera.position.set(pos[0] + gx, pos[1] + gy, pos[2]);
  camera.lookAt(lihat[0] + gx * 0.5, lihat[1] + gy * 0.5, lihat[2]);
  // Cahaya tepi (rim light) selalu dari belakang tokoh relatif terhadap kamera, supaya siluet terpisah dari latar malam
  const arah = [lihat[0] - pos[0], 0, lihat[2] - pos[2]];
  const n = Math.hypot(arah[0], arah[2]) || 1;
  const posCahaya: V3 = [lihat[0] + (arah[0] / n) * 14, lihat[1] + 9, lihat[2] + (arah[2] / n) * 14];
  if (cahaya.current) {
    cahaya.current.target.position.set(lihat[0], lihat[1], lihat[2]);
    cahaya.current.target.updateMatrixWorld();
  }
  return <directionalLight ref={cahaya} position={posCahaya} intensity={malam ? 1.1 : 0.5} color={malam ? "#a9c8ff" : "#fff4dd"} />;
};

// ---------- Tokoh yang bergerak sesuai data ----------
const KECEPATAN: Record<string, number> = { jalan: 0.24, lari: 0.5, zombie: 0.13, panik: 0.3 };
const DIAM = ["diam", "napas", "colek", "lihatAtas", "raih", "jongkok", "elus", "berdiri", "paling", "digendong", "putarKepala", "tepuk", "angkatTangan", "endus", "angguk", "angkatKepala"];

// Angka acak tetap per tokoh supaya gerakan tiap tokoh tidak seragam
const benih = (a: Aktor) => {
  let h = 0;
  for (const c of a.tokoh) h = (h * 31 + c.charCodeAt(0)) % 997;
  return h * 0.731 + a.dari[0] * 1.7 + a.dari[1] * 2.3;
};

type InfoSuara = { mulai: number; amplop?: string; batas: number; adaSuara: boolean };

const TokohAnim: React.FC<{ a: Aktor; durasi: number; fps: number; suara: InfoSuara }> = ({ a: asli, durasi, fps, suara }) => {
  const f = useCurrentFrame();
  const g2 = asli.ganti2 && f >= asli.ganti2.detik * fps ? asli.ganti2 : undefined;
  const a = g2?.aksi
    ? { ...asli, aksi: g2.aksi }
    : asli.ganti?.aksi && f >= asli.ganti.detik * fps
      ? { ...asli, aksi: asli.ganti.aksi }
      : asli;
  const acak = benih(a);
  const mulai = (a.tunda ?? 0) * fps;
  const akhir = a.selesai !== undefined ? Math.min(durasi, a.selesai * fps) : durasi;
  const tLinier = interpolate(f, [mulai, akhir], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lompatJauh = a.aksi === "lompatJauh";
  // Memanjat/turun tangga: mundur dari tepi atap (±2 unit/detik), lalu turun anak tangga demi anak tangga.
  // "digendong" memakai jalur & waktu yang sama (Mochi di punggung Raka).
  const panjat = a.aksi === "panjat" || a.aksi === "digendong";
  const keP = a.ke ?? a.dari;
  const jarakDatar = Math.hypot(keP[0] - a.dari[0], keP[1] - a.dari[1]);
  const fDatar = panjat ? Math.min(Math.max(1, akhir - mulai - 6), (jarakDatar / 2) * fps) : 0;
  const tDatar = panjat ? Easing.inOut(Easing.quad)(interpolate(f, [mulai, mulai + fDatar], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })) : 0;
  const tTurun = panjat ? interpolate(f, [mulai + fDatar, akhir], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const nAnak = Math.max(1, Math.round(Math.abs((a.yKe ?? a.y ?? 0) - (a.y ?? 0)) / 0.94)); // satu langkah = dua anak tangga
  // tiap langkah mulai & berhenti pelan (kecepatan 1 - cos): turun bertahap, bukan meluncur
  const tAnak = tTurun - Math.sin(2 * Math.PI * nAnak * tTurun) / (2 * Math.PI * nAnak);
  // Jalan/lari dimulai dan berhenti perlahan (slow in / slow out)
  const halus = a.aksi === "jalan" || a.aksi === "lari";
  // Lompatan: 20% awal ancang-ancang (diam di tempat), 65% melayang, 15% akhir mendarat
  const tLompat = interpolate(tLinier, [0.2, 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const t = panjat
    ? tDatar
    : lompatJauh
    ? Easing.inOut(Easing.sin)(tLompat)
    : halus
      ? interpolate(tLinier, [0, 0.12, 0.88, 1], [0, 0.07, 0.93, 1])
      : a.aksi === "terbang"
        ? Easing.out(Easing.quad)(tLinier)
        : tLinier;
  const ke = a.ke ?? a.dari;
  // Jalur: dari -> (lewat) -> ke, kecepatan rata sepanjang jalur
  const p0 = a.dari;
  const p1 = a.lewat ?? ke;
  const L1 = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const L2 = a.lewat ? Math.hypot(ke[0] - p1[0], ke[1] - p1[1]) : 0;
  const sJalur = (L1 + L2) * t;
  const diSeg1 = !a.lewat || sJalur <= L1;
  const u1 = L1 > 0 ? Math.min(1, sJalur / L1) : 1;
  const u2 = L2 > 0 ? Math.max(0, (sJalur - L1) / L2) : 1;
  const x = diSeg1 ? p0[0] + (p1[0] - p0[0]) * u1 : p1[0] + (ke[0] - p1[0]) * u2;
  const z = diSeg1 ? p0[1] + (p1[1] - p0[1]) * u1 : p1[1] + (ke[1] - p1[1]) * u2;
  let dx = ke[0] - a.dari[0];
  let dz = ke[1] - a.dari[1];
  if (a.lewat) {
    // Arah hadap mengikuti ruas jalur, berbelok halus di sekitar titik `lewat`
    const s1 = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]);
    const s2 = Math.atan2(ke[0] - p1[0], ke[1] - p1[1]);
    let db = s2 - s1;
    while (db > Math.PI) db -= 2 * Math.PI;
    while (db < -Math.PI) db += 2 * Math.PI;
    const w = interpolate(sJalur, [L1 - 0.5, L1 + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const sud = s1 + db * Easing.inOut(Easing.quad)(w);
    const panjang = L1 + L2;
    dx = Math.sin(sud) * panjang;
    dz = Math.cos(sud) * panjang;
  }
  const bergerak = Math.abs(dx) + Math.abs(dz) > 0.01;
  // Setelah sampai, tokoh menoleh pelan ke arah `hadap` (kalau ada); selama bergerak menghadap arah gerak
  const ikutArah = bergerak && ["jalan", "lari", "zombie", "lompatJauh", "terbang"].includes(a.aksi);
  const sudutGerak = bergerak ? Math.atan2(dx, dz) : 0;
  // `hadapAwal`: arah hadap sebelum mulai berjalan (mis. masih saling berpegangan tangan)
  const sudutHadap =
    a.hadapAwal !== undefined && f < mulai ? (a.hadapAwal * Math.PI) / 180 : a.hadap === undefined ? sudutGerak : (a.hadap * Math.PI) / 180;
  const sesudah = ikutArah && a.selesai !== undefined ? interpolate(f, [akhir, akhir + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  let beda = sudutHadap - sudutGerak;
  while (beda > Math.PI) beda -= 2 * Math.PI;
  while (beda < -Math.PI) beda += 2 * Math.PI;
  let hadap = ikutArah ? sudutGerak + beda * Easing.inOut(Easing.quad)(sesudah) : sudutHadap;
  const hadapSebelumPutar = hadap;
  for (const pk of Array.isArray(a.putarKe) ? a.putarKe : a.putarKe ? [a.putarKe] : []) {
    // Berbalik pelan (±0,5 detik, slow in/out) ke arah baru
    let db = (pk.hadap * Math.PI) / 180 - hadap;
    while (db > Math.PI) db -= 2 * Math.PI;
    while (db < -Math.PI) db += 2 * Math.PI;
    hadap += db * Easing.inOut(Easing.quad)(interpolate(f, [pk.detik * fps, pk.detik * fps + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  }

  // Ekspresi bisa berganti di tengah adegan (reaksi)
  const ekspresiDasar: Ekspresi = g2 ? g2.ekspresi : a.ganti && f >= a.ganti.detik * fps ? a.ganti.ekspresi : a.ekspresi;
  const reaksiDetik = g2 ? g2.detik : a.ganti ? a.ganti.detik : 0;
  const merah = (a.mataKuat ?? 1) * (a.mataMerah ? interpolate(f, [a.mataMerah[0] * fps, a.mataMerah[0] * fps + 6, a.mataMerah[1] * fps - 6, a.mataMerah[1] * fps], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0);
  const ekspresi: Ekspresi = merah > 0.5 ? "merah" : ekspresiDasar;  // pupil merah di tekstur + pendar di atasnya
  const fReaksi = f - reaksiDetik * fps;

  const v = KECEPATAN[a.aksi] ?? 0;
  const jarak = Math.hypot(dx, dz) * t;
  const melangkah = bergerak && (a.aksi === "jalan" || a.aksi === "lari" || a.aksi === "zombie");
  const pose: Pose = {
    fase: melangkah ? jarak * (a.aksi === "lari" ? 3.2 : 4.2) + (a.fase0 ?? a.dari[0]) : f * v + (a.fase0 ?? a.dari[0]),
    ayun: bergerak ? (a.aksi === "lari" ? 1 : 0.7) * (melangkah ? Math.min(1, Math.sin(Math.PI * tLinier) * 4) : 1) : 0,
    ekorFase: f * 0.12 + acak,
  };
  const sedangJalan = melangkah && tLinier > 0 && tLinier < 1;
  if (sedangJalan) {
    // Badan condong ke arah gerak, kepala sedikit tertinggal (overlap)
    pose.condong = a.aksi === "lari" ? 0.16 : a.aksi === "zombie" ? 0.1 : 0.06;
    pose.kepalaAngguk = Math.cos(pose.fase * 2) * 0.035 * pose.ayun;
    pose.miring = Math.sin(pose.fase) * 0.03 * pose.ayun;
    if (a.seimbang) {
      // Menyeberang papan: tangan terentang, badan oleng pelan, langkah hati-hati
      pose.bukaTangan = 0.85 + Math.sin(f * 0.13 + acak) * 0.1;
      pose.tanganAtas = 0.12 + Math.max(0, Math.sin(f * 0.13 + acak)) * 0.12;
      pose.miring = Math.sin(f * 0.13 + acak) * 0.07;
      pose.ayun = (pose.ayun ?? 0) * 0.45;
      pose.kepalaAngguk = 0.18; // menatap papan di bawah kaki
    } else if (ekspresi === "takut" && a.aksi === "jalan") {
      pose.tegang = 0.35;
      pose.condong = 0.1;
    }
  }
  if (a.aksi === "zombie") {
    pose.ayun = 0.45;
    pose.lenganDepan = 1;
    pose.kepalaAngguk = 0.15 + Math.sin(f * 0.08 + a.dari[1]) * 0.08;
    pose.kepalaPutar = Math.sin(f * 0.05 + a.dari[0]) * 0.25;
    pose.kepalaMiring = Math.sin(f * 0.04 + acak) * 0.18;
  } else if (a.aksi === "panik") {
    // Panik: tangan terangkat, badan mundur; gerak lambat & lebar (bukan gemetar cepat)
    pose.tanganAtas = 0.8 + Math.sin(f * 0.16) * 0.06;
    pose.lompat = Math.max(0, Math.sin(f * 0.16)) * 0.04;
    pose.condong = -0.1;
    pose.kepalaPutar = Math.sin(f * 0.06 + acak) * 0.12;
  } else if (a.aksi === "regang") {
    pose.tanganAtas = interpolate(f, [0, 15, 55, 75], [0, 1, 1, 0], { extrapolateRight: "clamp" });
    pose.kepalaAngguk = -0.15 * (pose.tanganAtas ?? 0);
  } else if (a.aksi === "napas") {
    // Terengah-engah: badan naik-turun, sedikit membungkuk
    pose.lompat = Math.sin(f * 0.35) * 0.04;
    pose.condong = 0.14 + Math.sin(f * 0.35) * 0.04;
    pose.kepalaPutar = Math.sin(f * 0.06) * 0.5;
  } else if (a.aksi === "colek") {
    pose.kepalaAngguk = Math.sin(f * 0.15) * 0.1;
    pose.lompat = Math.max(0, Math.sin(f * 0.15)) * 0.05;
  } else if (a.aksi === "lambai") {
    pose.lambai = f * 0.35;
    pose.lompat = Math.max(0, Math.sin(f * 0.35)) * 0.1;
    pose.miring = Math.sin(f * 0.175) * 0.05;
  } else if (a.aksi === "lihatTangan") {
    pose.lenganDepan = 0.75;
    pose.kepalaAngguk = 0.45 + Math.sin(f * 0.05 + acak) * 0.04;
    pose.condong = 0.08;
  } else if (lompatJauh) {
    // Antisipasi (jongkok) -> melayang memanjang -> mendarat gepeng lalu kembali normal
    pose.lompat = Math.sin(Math.PI * tLompat) * 2.6;
    if (tLinier < 0.2) {
      const p = Math.sin((Math.PI * tLinier) / 0.2);
      pose.squash = 1 - 0.22 * p;
      pose.condong = 0.25 * p;
      pose.tanganAtas = -0.15 * p;
    } else if (tLinier < 0.85) {
      pose.squash = 1 + 0.1 * Math.sin(Math.PI * tLompat);
      pose.tanganAtas = 0.6;
      pose.condong = 0.1;
    } else {
      const p = Math.sin((Math.PI * (tLinier - 0.85)) / 0.15);
      pose.squash = 1 - 0.2 * p;
      pose.condong = 0.18 * p;
      pose.tanganAtas = 0.3 * (1 - p);
    }
    if (tLinier >= 1) {
      pose.squash = 1;
      pose.condong = 0;
      pose.tanganAtas = 0;
    }
  } else if (a.aksi === "terbang") {
    pose.fase = f * 0.25;
    const melayang = 0.4 + Math.sin(Math.PI * t) * 1.5;
    // Setelah sampai: mendarat, sayap terlipat
    pose.lompat = melayang * (1 - sesudah);
    pose.squash = 1 - 0.15 * Math.sin(Math.PI * sesudah);
  } else if (a.aksi === "goyah") {
    // Kehilangan keseimbangan: badan oleng kiri-kanan makin besar, tangan mengayun menjaga keseimbangan
    const r = Math.max(0, fReaksi);
    const k = Math.min(1, r / 30);
    pose.miring = Math.sin(r * 0.3) * (0.08 + 0.12 * k);
    pose.bukaTangan = 0.8;
    pose.tanganAtas = 0.25 + Math.max(0, Math.sin(r * 0.3)) * 0.3;
    pose.gerakTangan = Math.max(0, Math.sin(r * 0.3 + 1.2)) * 0.4;
    pose.gerakKiri = Math.max(0, Math.sin(r * 0.3 - 1.2)) * 0.4;
    pose.condong = -0.05 + Math.sin(r * 0.21) * 0.08;
    pose.kepalaPutar = Math.sin(r * 0.3) * 0.15;
  } else if (a.aksi === "tergelincir") {
    const r = Math.max(0, fReaksi);
    // Antisipasi (tersentak) -> jatuh separuh badan -> bergelantung -> ditarik naik
    pose.lompat = interpolate(r, [0, 4, 12, 40, 70], [0, 0.15, -1.4, -1.3, 0], { extrapolateRight: "clamp" });
    pose.squash = interpolate(r, [0, 4, 12, 18], [1, 1.06, 0.92, 1], { extrapolateRight: "clamp" });
    pose.tanganAtas = 0.9;
    pose.miring = Math.sin(r * 0.5) * 0.08 * Math.exp(-r / 40);
    pose.kepalaPutar = Math.sin(r * 0.6) * 0.12;
  } else if (a.aksi === "raih") {
    // Meraih/menggenggam tangan orang di depannya
    pose.lenganDepan = 1;
    pose.condong = 0.14;
    pose.kepalaAngguk = 0.12;
  } else if (a.aksi === "lihatAtas") {
    // Menengadah ke atas; zombie sekaligus menjulurkan tangan
    pose.kepalaAngguk = -0.42;
    pose.condong = -0.06;
    if (a.ekspresi === "zombie") {
      pose.lenganDepan = 1;
      pose.tanganAtas = 0.35 + Math.sin(f * 0.12 + acak) * 0.08;
    }
  } else if (a.aksi === "jongkok" || a.aksi === "elus" || a.aksi === "berdiri") {
    // Berjongkok pelan (slow in/out) -> mengelus (tangan naik-turun pelan) -> berdiri kembali pelan
    const turun = Easing.inOut(Easing.quad)(interpolate(f, [mulai, mulai + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const naik = Easing.inOut(Easing.quad)(interpolate(Math.max(0, fReaksi), [0, 18], [0, 1], { extrapolateRight: "clamp" }));
    pose.jongkok = a.aksi === "jongkok" ? turun : a.aksi === "elus" ? 1 : 1 - naik;
    pose.condong = 0.12 * pose.jongkok;
    if (a.aksi === "elus") {
      pose.elus = Math.max(0, fReaksi) * 0.2;
      pose.kepalaAngguk = 0.2;
    }
  } else if (a.aksi === "panjat") {
    // Tangan berpegangan pada rel tangga, bergantian naik-turun mengikuti langkah; kaki bergantian menapak anak tangga
    const fasa = 2 * Math.PI * nAnak * tTurun;
    const turun = tTurun > 0 && tTurun < 1 ? 1 : 0;
    const raih = interpolate(f, [mulai - 6, mulai + 8, akhir, akhir + 14], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    pose.gerakTangan = raih * (1.85 + 0.3 * Math.sin(fasa) * turun);
    pose.gerakKiri = raih * (2.0 - 0.3 * Math.sin(fasa) * turun);
    if (tDatar > 0 && tDatar < 1) {
      pose.fase = tDatar * jarakDatar * 4.2; // mundur pelan ke tangga
      pose.ayun = 0.5;
    } else {
      pose.fase = fasa / 2;
      pose.ayun = 0.4 * turun;
    }
    pose.condong = 0.06 * raih;
    pose.kepalaAngguk = 0.15 * raih * turun; // menunduk melihat pijakan
  } else if (a.aksi === "digendong") {
    pose.ayun = 0;
    pose.condong = 0.12;
  } else if (a.aksi === "paling") {
    // Menunduk lalu memalingkan muka pelan (merajuk), bertahan
    const p = Easing.inOut(Easing.quad)(interpolate(Math.max(0, fReaksi), [0, 18], [0, 1], { extrapolateRight: "clamp" }));
    pose.kepalaAngguk = 0.3 * p;
    pose.kepalaPutar = (((a.paling ?? -40) * Math.PI) / 180) * p;
  } else if (a.aksi === "tepuk") {
    // Menepuk bahu: tangan kanan terangkat ke depan setinggi bahu (antisipasi kecil), dua tepukan pelan, lalu turun
    const r = Math.max(0, fReaksi);
    const angkat = Easing.inOut(Easing.quad)(interpolate(r, [0, 10, 44, 56], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    const tepuk = interpolate(r, [12, 36], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    pose.gerakTangan = angkat * (1.0 + 0.07 * Math.sin(tepuk * Math.PI * 4)); // tangan setinggi bahu lawan (bukan kepala)
    pose.condong = 0.05 * angkat;
  } else if (a.aksi === "angkatTangan") {
    // Isyarat "berhenti/sembunyi": antisipasi turun sedikit -> tangan kanan naik tegak cepat -> ditahan
    const r = Math.max(0, fReaksi);
    pose.gerakTangan = interpolate(r, [0, 3, 9, 13], [0, -0.15, 2.65, 2.5], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
    pose.condong = 0.06;
  } else if (a.aksi === "endus") {
    // Zombie mengendus: kepala maju-mundur pelan 2 kali (±0,8 dtk sekali), lalu kepala miring ±20° dan bertahan
    const r = Math.max(0, fReaksi);
    const maju = r < 50 ? Math.max(0, Math.sin((r / 25) * Math.PI)) : 0;
    pose.condong = 0.1 + 0.12 * maju;
    pose.kepalaAngguk = -0.12 + 0.22 * maju;
    pose.kepalaMiring = 0.35 * Easing.inOut(Easing.quad)(interpolate(r, [56, 74], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    pose.lenganDepan = 0.55;
  } else if (a.aksi === "angguk") {
    // Mengangguk pelan dua kali (Mochi)
    const r = Math.max(0, fReaksi);
    pose.kepalaAngguk = r < 40 ? 0.28 * Math.max(0, Math.sin((r / 20) * Math.PI)) : 0;
  } else if (a.aksi === "angkatKepala") {
    // Kepala tertunduk lalu perlahan terangkat (±1,2 dtk) mulai saat `ganti`
    const r = Math.max(0, fReaksi);
    pose.kepalaAngguk = 0.42 * (1 - Easing.inOut(Easing.sin)(interpolate(r, [0, 36], [0, 1], { extrapolateRight: "clamp" })));
  } else if (a.aksi === "putarKepala") {
    // Burung hantu: kepala berputar pelan (±1,3 detik) tanpa badan ikut berputar, lalu bertahan
    const p = Easing.inOut(Easing.sin)(interpolate(Math.max(0, fReaksi), [0, 40], [0, 1], { extrapolateRight: "clamp" }));
    pose.kepalaPutar = (((a.paling ?? 160) * Math.PI) / 180) * p;
    // `kepalaTetap`: badan berputar mengikuti arah kepala (putarKe) sementara kepala tetap menatap arah yang sama
    if (a.kepalaTetap) pose.kepalaPutar -= hadap - hadapSebelumPutar;
  } else if (a.aksi === "tunjuk") {
    pose.tunjuk = true;
    pose.condong = 0.06;
    pose.miring = Math.sin(f * 0.04 + acak) * 0.02;
  }

  // ---- Bicara: mulut mengikuti keras-lembut suara (amplop dari file suara) ----
  const idx = f - suara.mulai;
  let level = 0;
  if (a.bicara && f < suara.batas) {
    if (suara.amplop) level = idx >= 0 && idx < suara.amplop.length ? Number(suara.amplop[idx]) / 9 : 0;
    else level = Math.floor(f / 4) % 2 === 0 ? 0.8 : 0;
  }
  const mulut = level > 0.8 ? 2 : level > 0.2 ? 1 : 0;
  const sedangBicara = !!a.bicara && idx >= 0 && f < suara.batas && (!suara.amplop || idx < suara.amplop.length);
  const sudahSampai = (a.aksi === "jalan" || a.aksi === "lari") && bergerak && tLinier >= 1;
  const diamDiTempat = DIAM.includes(a.aksi) || (a.aksi === "terbang" && sesudah >= 1) || sudahSampai;
  if (sudahSampai) {
    // Follow through: badan sedikit terdorong ke depan lalu mantap, kepala menyusul (overlap)
    const sa = f - akhir;
    pose.condong = (pose.condong ?? 0) + 0.09 * Math.exp(-sa / 6) * Math.cos(sa * 0.55);
    pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + 0.1 * Math.exp(-sa / 7) * Math.sin(sa * 0.5 + 0.8);
    pose.ayun = 0;
  }
  if (melangkah && f < mulai && f >= mulai - 8) {
    // Antisipasi sebelum melangkah: berat badan ditarik ke belakang sebentar
    pose.condong = (pose.condong ?? 0) - 0.06 * Math.sin((Math.PI * (f - mulai + 8)) / 8);
  }

  if (diamDiTempat) {
    // ---- Bahasa tubuh sesuai emosi ----
    const w = 0.03 + (Math.abs(acak) % 1) * 0.025;
    pose.miring = (pose.miring ?? 0) + Math.sin(f * w + acak) * 0.035; // berat badan berpindah pelan
    pose.lompat = (pose.lompat ?? 0) + Math.sin(f * 0.1 + acak) * 0.02; // napas
    pose.kepalaPutar = (pose.kepalaPutar ?? 0) + Math.sin(f * 0.035 + acak) * 0.1;
    pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.05 + acak) * 0.03;
    if (ekspresi === "kaget") {
      // Tersentak mundur lalu menahan posisi
      const r = Math.max(0, fReaksi);
      pose.condong = (pose.condong ?? 0) + interpolate(r, [0, 4, 14, 30], [0, -0.3, -0.1, -0.06], { extrapolateRight: "clamp" });
      pose.tanganAtas = Math.max(pose.tanganAtas ?? 0, interpolate(r, [0, 4, 16, 30], [0, 0.5, 0.25, 0.15], { extrapolateRight: "clamp" }));
      pose.squash = interpolate(r, [0, 3, 8, 14], [1, 1.07, 0.96, 1], { extrapolateRight: "clamp" });
    } else if (ekspresi === "takut") {
      // Tegang & defensif, sedikit gemetar
      pose.condong = (pose.condong ?? 0) + 0.1;
      pose.tegang = Math.max(pose.tegang ?? 0, 0.55);
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + 0.06;
      pose.kepalaPutar = (pose.kepalaPutar ?? 0) + Math.sin(f * 0.035 + acak) * 0.1; // waspada melihat sekitar (pelan)
    } else if (ekspresi === "curiga") {
      pose.kepalaMiring = (pose.kepalaMiring ?? 0) + 0.22;
      pose.condong = (pose.condong ?? 0) + 0.12;
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + 0.06;
    } else if (ekspresi === "marah") {
      pose.condong = (pose.condong ?? 0) + 0.1;
      pose.tegang = Math.max(pose.tegang ?? 0, 0.2);
    } else if (ekspresi === "senang") {
      pose.bukaTangan = Math.max(pose.bukaTangan ?? 0, 0.2);
      pose.condong = (pose.condong ?? 0) - 0.03;
    } else if (ekspresi === "sedih") {
      // Kepala tertunduk, bahu turun
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + 0.24;
      pose.condong = (pose.condong ?? 0) + 0.08;
      pose.kepalaPutar = (pose.kepalaPutar ?? 0) * 0.4;
    } else if (ekspresi === "sakti") {
      pose.condong = (pose.condong ?? 0) - 0.06; // dada tegak, berwibawa
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) - 0.04;
    }
    // Pendengar sesekali mengangguk saat ada yang bicara
    if (!a.bicara && suara.adaSuara && f > suara.mulai && f < suara.batas) {
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.pow(Math.max(0, Math.sin(f * 0.07 + acak)), 10) * 0.16;
    }
  }

  // ---- Gestur saat bicara, berbeda per tokoh ----
  // Pakai keras-lembut suara yang DIHALUSKAN (rata-rata ±8 frame) supaya tangan tidak melonjak tiap frame
  if (sedangBicara && DIAM.includes(a.aksi)) {
    let e = 0.5;
    if (suara.amplop) {
      let jml = 0;
      let n = 0;
      for (let q = idx - 8; q <= idx + 8; q++) {
        if (q >= 0 && q < suara.amplop.length) {
          jml += Number(suara.amplop[q]) / 9;
          n++;
        }
      }
      e = Math.max(0.25, n ? jml / n : 0.25);
    }
    const gaya = a.tokoh;
    if (gaya === "raka") {
      pose.gerakTangan = 0.25 + e * 0.35 + Math.sin(f * 0.08) * 0.1;
      pose.gerakKiri = Math.max(0, Math.sin(f * 0.06 + 1)) * 0.25 * e;
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.11) * 0.05 * e;
      pose.condong = (pose.condong ?? 0) + 0.04;
    } else if (gaya === "nara") {
      pose.gerakTangan = 0.2 + Math.max(0, Math.sin(f * 0.07)) * 0.3 * e;
      pose.kepalaMiring = (pose.kepalaMiring ?? 0) + Math.sin(f * 0.04 + 0.5) * 0.1;
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.1) * 0.04 * e;
    } else if (gaya === "dodi") {
      pose.bukaTangan = Math.max(pose.bukaTangan ?? 0, 0.2 + e * 0.2 + Math.sin(f * 0.07) * 0.08);
      pose.gerakTangan = 0.2 + e * 0.25 + Math.sin(f * 0.08) * 0.1;
      pose.gerakKiri = 0.15 + e * 0.2 + Math.sin(f * 0.07 + 2) * 0.08;
    } else if (gaya === "mochi") {
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.11) * 0.06 * e;
      pose.kepalaMiring = (pose.kepalaMiring ?? 0) + Math.sin(f * 0.05) * 0.12;
      pose.ekorFase = f * 0.15 + acak;
    } else if (gaya === "kelabu") {
      pose.sayap = 0.15 + Math.max(0, Math.sin(f * 0.08)) * 0.3 * e;
      pose.kepalaMiring = (pose.kepalaMiring ?? 0) + Math.sin(f * 0.04) * 0.15;
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.11) * 0.04 * e;
    } else {
      pose.gerakTangan = 0.3 + Math.sin(f * 0.08) * 0.2;
      pose.kepalaAngguk = (pose.kepalaAngguk ?? 0) + Math.sin(f * 0.11) * 0.05;
    }
  }

  if (a.diangkut) {
    pose.ayun = 0;
    pose.condong = 0;
    pose.miring = 0;
    pose.lompat = 0;
  }
  // Kedip mata: tiap tokoh punya irama sendiri (± 3-5 detik)
  const periode = 95 + Math.floor(Math.abs(acak * 37)) % 60;
  pose.kedip = (f + Math.floor(Math.abs(acak * 53))) % periode < 4;

  const rebah = a.aksi === "tidur";
  const yLantai = (a.y ?? 0) + ((a.yKe ?? a.y ?? 0) - (a.y ?? 0)) * (panjat ? 0.05 * tDatar + 0.95 * tAnak : t);
  if (a.tampil && (f < a.tampil[0] * fps || f >= a.tampil[1] * fps)) return null;
  const ukuranBayang = a.tokoh === "mochi" ? 0.55 : a.tokoh === "kelabu" ? 0.5 : 0.8;
  const tinggiLompat = Math.max(0, pose.lompat ?? 0);
  const terbang = a.aksi === "terbang" && sesudah < 1;

  return (
    <group position={[x + Math.sin(hadap) * (a.jongkokMaju ?? 0) * (pose.jongkok ?? 0), yLantai, z + Math.cos(hadap) * (a.jongkokMaju ?? 0) * (pose.jongkok ?? 0)]}>
      {/* Bayangan lembut di kaki supaya tokoh menapak (tidak terlihat melayang) */}
      {!rebah && !terbang && !a.diangkut && !(panjat && (a.aksi === "digendong" || (tDatar > 0.5 && tTurun < 1))) && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 / (1 + tinggiLompat * 0.35)}>
          <circleGeometry args={[ukuranBayang, 20]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.32 / (1 + tinggiLompat)} depthWrite={false} />
        </mesh>
      )}
      {merah > 0 && <pointLight position={[0, 3.6, 0.7]} color="#ff2a2a" intensity={merah * 0.35} distance={2.2} decay={2} />}
      <group rotation={rebah ? [-Math.PI / 2, 0, 0] : [0, hadap, 0]}>
        <group position={rebah ? [0, -2.6, 0] : [0, 0, 0]}>
          {a.tokoh === "mochi" ? (
            <KucingBlok ekspresi={ekspresi} mulut={mulut} pose={pose} />
          ) : a.tokoh === "kelabu" ? (
            <BurungHantuBlok ekspresi={ekspresi} mulut={mulut} pose={pose} terbang={terbang} />
          ) : (
            <OrangBlok gaya={TOKOH[a.tokoh] ?? TOKOH.raka} ekspresi={ekspresi} mulut={mulut} pose={pose} mataNyala={merah} pegang={!a.pegangDetik || (f >= a.pegangDetik[0] * fps && f < a.pegangDetik[1] * fps) ? a.pegang : undefined} gelang={a.gelang} />
          )}
        </group>
      </group>
    </group>
  );
};

// ---------- Dua titik merah di kegelapan: menyala pelan, bertahan, lalu padam (tanpa berkedip-kedip) ----------
const MataBerkala: React.FC<{ p: V3; detik: [number, number]; fps: number }> = ({ p, detik, fps }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [detik[0] * fps, detik[0] * fps + 6, detik[1] * fps - 8, detik[1] * fps], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (k <= 0) return null;
  return (
    <group position={p}>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 0, 0]}>
          <boxGeometry args={[0.28, 0.14, 0.12]} />
          <meshBasicMaterial color="#ff1a1a" transparent opacity={k} toneMapped={false} />
        </mesh>
      ))}
      <pointLight intensity={6 * k} distance={5} color="#ff2a2a" />
    </group>
  );
};

// ---------- Satu adegan 3D ----------
export const Adegan3D: React.FC<{ a: Adegan; durasi: number; lebar: number; tinggi: number; fps: number }> = ({
  a,
  durasi,
  lebar,
  tinggi,
  fps,
}) => {
  const s = SUASANA_WAKTU[a.waktu];
  const dalam = a.latar === "kamar" || a.latar === "toko";
  const mulaiSuara = Math.round((a.suaraDetik ?? 0.1) * fps);
  const info: InfoSuara = {
    mulai: mulaiSuara,
    amplop: a.mulut,
    adaSuara: !!a.suara,
    batas: Math.min(durasi - 12, a.narasi ? Math.round(a.narasi.detik * fps) + 6 : durasi, a.balas?.length ? Math.round(a.balas[0].detik * fps) : durasi),
  };
  const f = useCurrentFrame();
  // Tokoh yang membalas: sejak balasannya mulai, mulut & gestur mengikuti suara balasan itu
  const untuk = (ak: Aktor): [Aktor, InfoSuara] => {
    const b = (a.balas ?? []).filter((x) => x.tokoh === ak.tokoh && f >= Math.round(x.detik * fps) - 3).pop();
    if (!b) return [ak, info];
    const m = Math.round(b.detik * fps);
    return [{ ...ak, bicara: true }, { mulai: m, amplop: b.mulut, adaSuara: true, batas: Math.min(durasi - 6, m + (b.mulut?.length ?? 30) + 4) }];
  };
  // lampu darurat (rsdalam): cahaya umum diredupkan supaya cahaya merah dominan
  const redup = a.darurat !== undefined && f >= Math.round(a.darurat * fps) ? 0.3 : 1;
  return (
    <ThreeCanvas
      width={lebar}
      height={tinggi}
      camera={{ fov: 50, position: a.kamera.dari, near: 0.1, far: 200 }}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={[dalam ? (a.latar === "toko" ? "#1b2030" : "#cfe3f0") : s.langit]} />
      {!dalam && (a.latar === "jembatan" || a.latar === "rumahsakit" || a.latar === "rsdalam" ? <fog attach="fog" args={["#1c2438", 12, 62]} /> : <fog attach="fog" args={[s.kabut, 22, 75]} />)}
      <Kamera a={a} durasi={durasi} fps={fps} malam={a.waktu === "malam" && !dalam} />
      <ambientLight intensity={(a.latar === "toko" ? (a.gelap ? 0.1 : 0.35) : dalam ? 0.85 : s.ambient) * redup} />
      <hemisphereLight args={[s.langit, "#556b2f", (a.latar === "toko" ? 0.25 : 0.45) * redup]} />
      <directionalLight position={[6, 12, 8]} intensity={(a.latar === "toko" ? (a.gelap ? 0.12 : 0.5) : s.matahari) * redup} color={s.warnaMatahari} />
      <directionalLight position={[-6, 4, -4]} intensity={0.35 * redup} color="#bcd4ff" />
      {a.latar === "kamar" && <Kamar />}
      {a.latar === "rumahsakit" && <RumahSakitDepan papanNyala={a.papanNyala} kartuSampai={a.kartuSampai} />}
      {a.latar === "rsdalam" && (
        <>
          <RumahSakitDepan papanNyala={0} kartuSampai={0} dalam />
          <RumahSakitDalam area={a.rsArea ?? "lobi"} pintuKaca={a.pintuKaca} pel={a.pel} pelAmbil={a.pelAmbil} retak={a.retak} daruratTutup={a.daruratTutup} alarm={a.alarm} lampuKedip={a.neonKedip} darurat={a.darurat} />
        </>
      )}
      {a.latar === "jalan" && <Jalan waktu={a.waktu} />}
      {a.latar === "toko" && <Toko gelap={a.gelap} />}
      {a.gang && <Gang />}
      {a.mulutGang && <MulutGang />}
      {a.latar === "jembatan" && <Jembatan kedip={a.lampuKedip} />}
      {a.latar === "atap" && <Atap tandon={a.tandon} tandonBuka={a.tandonBuka} tandonGoyang={a.tandonGoyang} papan={a.papan} papanGoyang={a.papanGoyang} mataMerah={a.mataMerahDetik ? undefined : a.mataMerah} />}
      {a.mataMerah && a.mataMerahDetik && <MataBerkala p={a.mataMerah} detik={a.mataMerahDetik} fps={fps} />}
      {/* Saat gelap, mata Mochi yang menyala menjadi satu-satunya cahaya */}
      {a.gelap && <pointLight position={[0.5, 3.5, 5]} intensity={5} distance={11} color="#6fe9ff" />}
      {a.aktor.map((ak, i) => {
        const [ak2, info2] = untuk(ak);
        return <TokohAnim key={i} a={ak2} durasi={durasi} fps={fps} suara={info2} />;
      })}
    </ThreeCanvas>
  );
};

// ---------- Teks ----------
const GARIS: React.CSSProperties = {
  fontFamily: FONT,
  color: "#ffffff",
  WebkitTextStroke: "14px #111111",
  paintOrder: "stroke fill",
  textShadow: "0 8px 0 rgba(0,0,0,0.35)",
  textAlign: "center",
  lineHeight: 1.08,
  whiteSpace: "pre-line",
};

// *kata* = disorot kuning
const Sorot: React.FC<{ teks: string; warna?: string }> = ({ teks, warna = "#ffd23f" }) => (
  <>
    {teks.split("*").map((b, i) => (
      <span key={i} style={{ color: i % 2 ? warna : undefined }}>
        {b.split(/(\S+-\S+)/).map((k, j) => (j % 2 ? <span key={j} style={{ whiteSpace: "nowrap" }}>{k}</span> : k))}
      </span>
    ))}
  </>
);

const WARNA_PEMBICARA: Record<string, string> = {
  RAKA: "#ff7a1a",
  MOCHI: "#3fd9ff",
  "PAK RT": "#7fd36b",
  NARA: "#c9a2ff",
  KELABU: "#ffd23f",
  DODI: "#5be37a",
  WALRMAN: "#ff5c8a",
  "???": "#9aa3b5",
};

const Subjudul: React.FC<{ pembicara?: string; teks: string; durasi: number }> = ({ pembicara, teks, durasi }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 2, fps, config: { damping: 11, mass: 0.6 } });
  const hilang = interpolate(f, [durasi - 6, durasi], [1, 0], { extrapolateLeft: "clamp" });
  // Teks muncul per kata seperti caption TikTok
  const kata = teks.split(" ");
  const tampil = Math.min(kata.length, Math.floor(interpolate(f, [2, Math.min(durasi * 0.55, 45)], [1, kata.length + 0.99], { extrapolateRight: "clamp" })));
  // Jaga agar penanda sorot tetap berpasangan saat teks dipotong
  let potong = kata.slice(0, tampil).join(" ");
  if ((potong.match(/\*/g) ?? []).length % 2 === 1) potong += "*";
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 1180, opacity: hilang, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {pembicara ? (
        <div
          style={{
            fontFamily: FONT,
            fontSize: 44,
            color: "#111",
            background: WARNA_PEMBICARA[pembicara] ?? "#ffffff",
            padding: "6px 26px",
            borderRadius: 16,
            border: "5px solid #111",
            transform: `scale(${pop}) rotate(-3deg)`,
            marginBottom: 18,
          }}
        >
          {pembicara}
        </div>
      ) : null}
      <div style={{ ...GARIS, fontSize: pembicara ? 76 : 64, transform: `scale(${0.8 + 0.2 * pop})` }}>
        <Sorot teks={potong} />
      </div>
    </div>
  );
};

const JudulHook: React.FC<{ teks: string }> = ({ teks }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 330, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {teks.split("\n").map((baris, i) => {
        const p = spring({ frame: f - i * 6, fps, config: { damping: 9, mass: 0.6 } });
        return (
          <div key={i} style={{ ...GARIS, fontSize: i === 2 ? 128 : 92, transform: `scale(${p}) rotate(${i % 2 ? 2 : -2}deg)` }}>
            <Sorot teks={baris} warna="#7fff5b" />
          </div>
        );
      })}
    </div>
  );
};

const Lencana: React.FC<{ judul: string; part: number }> = ({ judul, part }) => (
  <div
    style={{
      position: "absolute",
      top: 170,
      left: 60,
      fontFamily: FONT,
      fontSize: 40,
      color: "#fff",
      background: "rgba(17,17,17,0.75)",
      border: "4px solid #7fff5b",
      borderRadius: 18,
      padding: "8px 22px",
      letterSpacing: 1,
    }}
  >
    {judul} <span style={{ color: "#7fff5b" }}>· PART {part}</span>
  </div>
);

const Lokasi: React.FC<{ teks: string; durasi: number }> = ({ teks, durasi }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, durasi - 8, durasi], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 262, left: 60, opacity: o, fontFamily: FONT, fontSize: 38, color: "#111", background: "#ffd23f",
      border: "4px solid #111", borderRadius: 14, padding: "6px 20px", transform: `translateX(${(1 - o) * -30}px)` }}>
      <Sorot teks={teks} warna="#b3261e" />
    </div>
  );
};

const Bersambung: React.FC<{ part: number; tanya?: string }> = ({ part, tanya }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p1 = spring({ frame: f, fps, config: { damping: 10 } });
  const p2 = spring({ frame: f - 14, fps, config: { damping: 10 } });
  const p3 = spring({ frame: f - 28, fps, config: { damping: 12 } });
  const gelap = interpolate(f, [0, 10], [0, 0.6], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: `rgba(5,8,20,${gelap})`, alignItems: "center", justifyContent: "center" }}>
      <div style={{ ...GARIS, fontSize: 120, color: "#ff4d4d", transform: `scale(${p1}) rotate(-3deg)` }}>BERSAMBUNG...</div>
      <div style={{ ...GARIS, fontSize: 84, marginTop: 30, transform: `scale(${p2})` }}>
        <Sorot teks={`*PART ${part + 1}* BESOK!`} warna="#7fff5b" />
      </div>
      <div style={{ ...GARIS, fontSize: 54, marginTop: 60, maxWidth: 900, transform: `scale(${p3})`, WebkitTextStroke: "10px #111" }}>
        <Sorot teks={tanya ?? "Apa yang terjadi selanjutnya?\nTulis tebakanmu di *komentar!*"} />
      </div>
      <div
        style={{
          marginTop: 50,
          fontFamily: FONT,
          fontSize: 48,
          color: "#111",
          background: "#ffd23f",
          border: "6px solid #111",
          borderRadius: 24,
          padding: "12px 36px",
          transform: `scale(${p3 * (1 + Math.sin(f * 0.3) * 0.04)})`,
        }}
      >
        FOLLOW biar nggak ketinggalan!
      </div>
    </AbsoluteFill>
  );
};

// ---------- Suara ----------
const VOLUME: Record<string, number> = {
  hit: 0.55, whoosh: 0.35, pop: 0.4, ding: 0.4, tick: 0.3, riser: 0.4, zap: 0.4, gelembung: 0.35,
  erang: 0.4, erang2: 0.4, erang3: 0.4, gerombolan: 0.45, meong: 0.45, meong2: 0.45, pecah: 0.6, gedor: 0.6,
  langkah: 0.22, langkah2: 0.22, kepak: 0.3, tetes: 0.3, tepuk: 0.35,
};
const VOLUME_MUSIK: Record<string, number> = { santai: 0.16, misteri: 0.2, tegang: 0.18, kejar: 0.17 };

// Gabungkan adegan berurutan yang suasana musiknya sama menjadi satu potongan lagu
const potonganMusik = (ep: Episode, awal: number[], panjang: number[]) => {
  const hasil: { jenis: string; dari: number; durasi: number }[] = [];
  ep.adegan.forEach((a, i) => {
    const jenis = a.musik ?? "tegang";
    const akhir = hasil[hasil.length - 1];
    if (akhir && akhir.jenis === jenis) akhir.durasi += panjang[i];
    else hasil.push({ jenis, dari: awal[i], durasi: panjang[i] });
  });
  return hasil.filter((p) => p.jenis !== "diam");
};

// ---------- Episode lengkap ----------
export const SerialEpisode: React.FC<{ ep: Episode; musik?: boolean }> = ({ ep, musik = true }) => {
  const panjang = ep.adegan.map((a) => Math.round(a.detik * ep.fps));
  const awal = panjang.map((_, i) => panjang.slice(0, i).reduce((x, y) => x + y, 0));
    return (
    <AbsoluteFill style={{ background: "#000" }}>
      {ep.adegan.map((a, i) => (
        <Sequence key={a.id} from={awal[i]} durationInFrames={panjang[i] + (i + 1 < ep.adegan.length && pakaiSilang(ep, i + 1) ? SILANG : 0)}>
          <AdeganLengkap a={a} durasi={panjang[i]} ep={ep} silang={pakaiSilang(ep, i)} />
        </Sequence>
      ))}
      {musik &&
        potonganMusik(ep, awal, panjang).map((p, i) => (
          <Sequence key={`m${i}`} from={p.dari} durationInFrames={p.durasi} layout="none">
            <Audio
              src={staticFile(`musik/serial-${p.jenis}.wav`)}
              loop
              volume={(f) =>
                (VOLUME_MUSIK[p.jenis] ?? 0.15) *
                interpolate(f, [0, 12, p.durasi - 12, p.durasi], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
              }
            />
          </Sequence>
        ))}
      {ep.ambien && <Audio src={staticFile(`sfx/${ep.ambien}.wav`)} loop volume={0.1} />}
      {ep.adegan.map((a, i) =>
        a.suara ? (
          <Sequence key={`v${a.id}`} from={awal[i] + Math.round((a.suaraDetik ?? 0.1) * ep.fps)} durationInFrames={panjang[i] - Math.round((a.suaraDetik ?? 0.1) * ep.fps)} layout="none">
            <Audio src={staticFile(a.suara)} volume={0.9} />
          </Sequence>
        ) : null,
      )}
      {ep.adegan.map((a, i) =>
        (a.balas ?? []).map((b, j) => (
          <Sequence key={`b${a.id}-${j}`} from={awal[i] + Math.round(b.detik * ep.fps)} durationInFrames={panjang[i] - Math.round(b.detik * ep.fps)} layout="none">
            <Audio src={staticFile(b.suara)} volume={0.9} />
          </Sequence>
        )),
      )}
      {ep.adegan.map((a, i) =>
        a.narasi?.suara ? (
          <Sequence key={`n${a.id}`} from={awal[i] + Math.round(a.narasi.detik * ep.fps)} durationInFrames={panjang[i] - Math.round(a.narasi.detik * ep.fps)} layout="none">
            <Audio src={staticFile(a.narasi.suara)} volume={0.9} />
          </Sequence>
        ) : null,
      )}
      {ep.adegan.map((a, i) =>
        a.sfx.map((s, j) => (
          <Sequence key={`${a.id}-${j}`} from={awal[i] + Math.round(s.detik * ep.fps)} durationInFrames={Math.round(3.5 * ep.fps)} layout="none">
            <Audio src={staticFile(`sfx/${s.jenis}.wav`)} volume={VOLUME[s.jenis] ?? 0.4} />
          </Sequence>
        )),
      )}
    </AbsoluteFill>
  );
};

// Subtitle dialog; bila ada `hal`, dipecah per halaman (detik dalam adegan) agar tiap halaman maks 2 baris
const halSub = (pembicara: string | undefined, teks: string, hal: { teks: string; detik: number }[] | undefined, dari: number, sampai: number, fps: number, kunci: string) => {
  const hs = hal?.length ? hal.map((h, i) => ({ teks: h.teks, dari: i === 0 ? dari : Math.round(h.detik * fps) })) : [{ teks, dari }];
  return hs.map((h, i) => {
    const akhir = i + 1 < hs.length ? hs[i + 1].dari : sampai;
    if (akhir <= h.dari) return null;
    return (
      <Sequence key={`${kunci}${i}`} from={h.dari} durationInFrames={akhir - h.dari} layout="none">
        <Subjudul pembicara={pembicara} teks={h.teks} durasi={akhir - h.dari} />
      </Sequence>
    );
  });
};

const AdeganLengkap: React.FC<{ a: Adegan; durasi: number; ep: Episode; silang?: boolean }> = ({ a, durasi, ep, silang }) => {
  const f = useCurrentFrame();
  const muncul = silang ? interpolate(f, [0, SILANG], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const sisa = f >= durasi; // frame tambahan untuk crossfade: hanya gambar, tanpa teks
  // Subtitle dialog muncul bersamaan dengan suaranya (bukan sejak awal adegan)
  const mulaiTeks = Math.max(0, Math.round(((a.suaraDetik ?? 0.1) - 0.1) * ep.fps));
  const teksSampai = a.balas?.length ? Math.min(a.teksSampai ?? 999, a.balas[0].detik - 0.05) : a.teksSampai;
  // Transisi hanya bila dibutuhkan: kilat untuk kejutan, gelap untuk pergantian waktu/tempat. Selain itu potong langsung.
  const kilat = a.transisi === "kilat" ? interpolate(f, [0, 5], [0.55, 0], { extrapolateRight: "clamp" }) : 0;
  const gelapMasuk = a.transisi === "gelap" ? interpolate(f, [0, 10], [1, 0], { extrapolateRight: "clamp" }) : 0;
  const gelapKeluar = a.keluarGelap ? interpolate(f, [durasi - Math.round(a.keluarGelap * ep.fps), durasi], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const gelap = Math.max(gelapMasuk, gelapKeluar);
  return (
    <AbsoluteFill style={{ opacity: muncul }}>
      <Adegan3D a={a} durasi={durasi} lebar={ep.lebar} tinggi={ep.tinggi} fps={ep.fps} />
      {/* Vinyet agar teks lebih terbaca */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {/* Potong keras ke layar hitam (cliffhanger / layar penutup) */}
      {a.hitamDetik !== undefined && f >= Math.round(a.hitamDetik * ep.fps) && <AbsoluteFill style={{ background: "#000" }} />}
      {/* Lampu padam: dua kedip singkat lalu gelap total sampai lampu menyala lagi */}
      {a.padam && (() => {
        const p0 = Math.round(a.padam[0] * ep.fps), p1 = Math.round(a.padam[1] * ep.fps);
        const kedip = [p0 - 9, p0 - 8, p0 - 4].includes(f);
        if (!(kedip || (f >= p0 && f < p1))) return null;
        return <AbsoluteFill style={{ background: "#000", opacity: kedip ? 0.85 : 1 }} />;
      })()}
      {!a.akhir && <Lencana judul={ep.judulSerial} part={ep.part} />}
      {a.judul && !sisa && (a.judulSampai !== undefined ? f < a.judulSampai * ep.fps : !a.narasi || f < a.narasi.detik * ep.fps) && <JudulHook teks={a.judul} />}
      {a.lokasi && !sisa && f < Math.round((a.lokasiSampai ?? 3.5) * ep.fps) && (
        <Sequence from={0} durationInFrames={Math.round((a.lokasiSampai ?? 3.5) * ep.fps)} layout="none">
          <Lokasi teks={a.lokasi} durasi={Math.round((a.lokasiSampai ?? 3.5) * ep.fps)} />
        </Sequence>
      )}
      {a.teks && !a.narasi && !sisa && halSub(a.pembicara, a.teks, a.teksHal, mulaiTeks, teksSampai ? Math.round(teksSampai * ep.fps) : durasi, ep.fps, "t")}
      {a.narasi && (
        <>
          {a.teks && halSub(a.pembicara, a.teks, a.teksHal, mulaiTeks, Math.round(Math.min(teksSampai ?? 999, a.narasi.detik) * ep.fps), ep.fps, "t")}
          {(a.narasi.halaman ?? [{ teks: a.narasi.teks, detik: a.narasi.detik }]).map((h, i, hs) => {
            const dari = Math.round(h.detik * ep.fps);
            const lama = (i + 1 < hs.length ? Math.round(hs[i + 1].detik * ep.fps) : durasi) - dari;
            return (
              <Sequence key={i} from={dari} durationInFrames={lama} layout="none">
                <Subjudul teks={h.teks} durasi={lama} />
              </Sequence>
            );
          })}
        </>
      )}
      {!sisa &&
        (a.balas ?? []).map((b, j) => {
          const dari = Math.round(b.detik * ep.fps);
          const lama = Math.min(durasi, Math.round(b.sampai * ep.fps)) - dari;
          if (!b.teks) return null; // suara serempak: satu subtitle cukup
          return <React.Fragment key={`bt${j}`}>{halSub(b.pembicara, b.teks, b.halaman, dari, dari + lama, ep.fps, `b${j}`)}</React.Fragment>;
        })}
      {a.akhir && <Bersambung part={ep.part} tanya={a.tanya} />}
      {kilat > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: kilat }} />}
      {gelap > 0 && <AbsoluteFill style={{ background: "#000000", opacity: gelap }} />}
    </AbsoluteFill>
  );
};
