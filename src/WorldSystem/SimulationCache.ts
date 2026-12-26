/** Simulasi selangkah demi selangkah dari frame 0, dihitung sekali lalu dibaca per frame. */
export const simulasi = <T,>(panjang: number, awal: T, langkah: (s: T, f: number, dt: number) => T): ((frame: number) => T) => {
  const isi: T[] = [awal];
  for (let f = 1; f <= panjang; f++) isi.push(langkah(isi[f - 1], f, 1 / 30));
  return (frame) => isi[Math.max(0, Math.min(panjang, Math.floor(frame)))];
};
export const acak = (n: number) => { const x = Math.sin(n * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };
