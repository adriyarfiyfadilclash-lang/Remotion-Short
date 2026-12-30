#!/usr/bin/env bash
# Memasang earshot (pembuat efek suara dari kata-kata): https://github.com/Leonxlnx/earshot, lisensi MIT.
# Dipasang di luar proyek ini. Aman dijalankan berulang. Tidak memakai kunci API dan tidak mengirim data.
set -euo pipefail
# Versi dikunci supaya hasilnya tidak berubah sendiri
REVISI=613c867
TUJUAN="${EARSHOT_DIR:-$HOME/.local/share/earshot}"
mkdir -p "$TUJUAN"
[ -d "$TUJUAN/repo/.git" ] || GIT_LFS_SKIP_SMUDGE=1 git clone -q https://github.com/Leonxlnx/earshot "$TUJUAN/repo"
git -C "$TUJUAN/repo" checkout -q "$REVISI"
[ -x "$TUJUAN/venv/bin/python" ] || python3 -m venv "$TUJUAN/venv"
"$TUJUAN/venv/bin/pip" install -q "$TUJUAN/repo"
"$TUJUAN/venv/bin/earshot" --help >/dev/null
echo "Perintah: $TUJUAN/venv/bin/earshot   contoh: earshot make \"two footsteps on wooden floorboards\" -o langkah.wav"
echo "Baca jawabannya: bila tertulis 'only the nearest sound', bunyinya bukan yang diminta."
