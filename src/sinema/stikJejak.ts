// Telapak yang menapak dan tubuh yang menyenggol, dibaca dari gerak tokoh. Tanpa React, jadi bisa dipakai bersama oleh gambar (stikHidup.tsx) dan `bunyi()` cerita.
import type { V3 } from "../AudioSystem";
import { arahKe, Jadi } from "./stikAlat";
import { RUPA, Siapa } from "./TokohKampung";

export type Tapak = { f: number; p: V3; arah: number; kiri: boolean; siapa: Siapa; keras: number };
const simpan = new WeakMap<object, Tapak[]>();
/** Semua telapak yang benar-benar terangkat lalu menapak di adegan ini; sumber yang sama untuk gambar dan bunyi. */
export const tapakKaki = <E,>(s: Jadi<E>): Tapak[] => { const ada = simpan.get(s); if (ada) return ada; const H: Tapak[] = [], k = s.kamera(s.n / 2).dari, tengah = s.orang(s.n / 2), lalu = new Map<string, { y: number; p: V3 }>(); for (let f = 0; f < s.n; f++) for (const o of s.orang(f)) { if (o.pos[1] > 0.05 && !o.alas) continue; const a = arahKe(k, (tengah.find((q) => q.siapa === o.siapa) ?? o).pos), u = RUPA[o.siapa].u; o.s.kaki.forEach((t, i) => { const p: V3 = [o.pos[0] + Math.cos(a) * t[0] * u, o.alas?.[i] ?? 0, o.pos[2] - Math.sin(a) * t[0] * u], id = `${o.siapa}${i}`, L = lalu.get(id), y = o.alas ? o.pos[1] + t[1] * u - o.alas[i] : t[1] * u + Math.max(0, o.s.naik) * 0.2; if (L && L.y > 0.02 && y <= 0.02) { const d = Math.hypot(p[0] - L.p[0], p[2] - L.p[2]); H.push({ f, p, arah: Math.atan2(p[0] - L.p[0], p[2] - L.p[2]), kiri: !i, siapa: o.siapa, keras: Math.min(1, 0.35 + d * 5) }); } lalu.set(id, { y, p }); }); } simpan.set(s, H); return H; };
/** Untuk prop `senggol` di Dedaunan: letak tubuh sekarang, ditambah ayunan sisa di tempat yang baru dilewati. */
export const sentuhan = <E,>(s: Jadi<E>, g: number): { p: V3; k: number }[] => s.orang(g).map((o) => ({ p: o.pos, k: 1 })).concat([4, 8, 12, 17, 23].flatMap((d) => g < d ? [] : s.orang(g - d).map((o) => ({ p: o.pos, k: Math.exp(-d / 10) * Math.cos(d / 2.6) * 0.8 }))));
