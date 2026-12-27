// Bentuk tanah kampung pantai Simeulue, dipakai gambar dan cerita.
/** Tinggi tanah: kampung rata, pantai landai ke laut, bukit naik ke arah penonton. */
export const tanah = (x: number, z: number) => { const l = Math.max(0, -5 - z), b = Math.min(1, Math.max(0, (z - 9) / 17)); return -Math.min(0.055 * l, 0.02 * l + 1.2) + 9.5 * b * b * (3 - 2 * b) + (l > 6 ? 0.1 * Math.sin(x * 0.7 + z * 0.4) * Math.min(1, (l - 6) / 8) : 0); };
