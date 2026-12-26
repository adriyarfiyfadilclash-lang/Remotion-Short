#!/usr/bin/env bash
# Memasang rea-video (pembedah video): https://github.com/JuneYaooo/rea-video, lisensi Apache-2.0.
# Dipasang di luar proyek ini. Aman dijalankan berulang.
set -euo pipefail
# Versi dikunci supaya hasilnya tidak berubah sendiri
REVISI=ca688a72c921df6c8f0a9bcf2b6016641b468df3
TUJUAN="${REA_VIDEO_DIR:-$HOME/.local/share/rea-video}"

mkdir -p "$TUJUAN/repo"
cd "$TUJUAN/repo"
[ -d .git ] || git init -q
if [ "$(git rev-parse -q --verify HEAD || true)" != "$REVISI" ]; then
  git remote get-url origin >/dev/null 2>&1 || git remote add origin https://github.com/JuneYaooo/rea-video
  GIT_LFS_SKIP_SMUDGE=1 git fetch -q --depth 1 origin "$REVISI"
  GIT_LFS_SKIP_SMUDGE=1 git checkout -q "$REVISI"
fi

cd "$TUJUAN"
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/pip install -q "./repo[ocr]"
# Python 3.12 ke bawah ikut memasang opencv-python yang bentrok dengan versi headless
if venv/bin/pip show -q opencv-python 2>/dev/null; then
  venv/bin/pip uninstall -q -y opencv-python
  venv/bin/pip install -q --force-reinstall --no-deps "opencv-python-headless>=4.8,<5"
fi
venv/bin/rea-video --help >/dev/null
echo "Perintah: $TUJUAN/venv/bin/rea-video"
echo "Panduan:  $TUJUAN/repo/skills/rea-video/SKILL.md"
