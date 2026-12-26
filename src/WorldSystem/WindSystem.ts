import type { Kejadian } from "./WorldEventBus";

/** Kekuatan angin luar (0 = tenang, 1 = kencang): angin dasar + hembusan yang datang cepat dan reda perlahan. */
export const anginLuar = (kejadian: Kejadian[], f: number) => {
  const t = f / 30;
  const dasar = 0.1 + 0.05 * Math.sin(t * 0.9) + 0.03 * Math.sin(t * 2.3 + 1);
  return kejadian.filter((k) => k.jenis === "hembusan" && f >= k.f).reduce((v, k) => {
    const d = (f - k.f) / 30;
    const naik = Math.min(1, d / 0.45);
    const reda = Math.exp(-Math.max(0, d - 2.2) / 1.6);
    return v + (k.kuat ?? 1) * naik * naik * (3 - 2 * naik) * reda * (0.82 + 0.12 * Math.sin(t * 5.1) + 0.06 * Math.sin(t * 11.7));
  }, dasar);
};
/** Di dalam ruangan angin hanya sekuat bukaannya. */
export const anginDalam = (luar: number, bukaan: number) => luar * (0.22 + 0.78 * bukaan);
