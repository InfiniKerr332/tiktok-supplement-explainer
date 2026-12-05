#!/bin/bash
# art.sh <brief.txt> <out.png> [reference.png ...]
# One image through the official Codex CLI signed in with a ChatGPT account (uses the plan's image limits, no API billing).
# Codex runs read-only in an empty temp folder, so it cannot touch the project.
# RUN ONE AT A TIME: parallel runs pick up each other's images.
# Alternative: paste the brief into ChatGPT yourself and save the image to <out.png>.
set -e
brief=$(realpath "$1"); out=$(realpath -m "$2"); shift 2
winpath() { if command -v cygpath >/dev/null; then cygpath -w "$1"; else echo "$1"; fi; }
refs=(); for r in "$@"; do refs+=(-i "$(winpath "$(realpath "$r")")"); done
unset OPENAI_API_KEY CODEX_API_KEY
codex login status 2>&1 | grep -q "ChatGPT" || { echo "Not signed in with ChatGPT. Run: codex login"; exit 1; }
work=$(mktemp -d); mark=$(mktemp); log="$out.log"; mkdir -p "$(dirname "$out")"
cd "$work"
{ echo 'Use your built-in image generation tool exactly once to make the image described below. Do not run shell commands, write code or draw it as SVG. After generating, reply DONE.'; echo; cat "$brief"; } \
  | codex exec --skip-git-repo-check --sandbox read-only "${refs[@]}" - >"$log" 2>&1 || { tail -15 "$log"; exit 1; }
img=$(find "${CODEX_HOME:-$HOME/.codex}/generated_images" -type f \( -name '*.png' -o -name '*.webp' -o -name '*.jpg' \) -newer "$mark" 2>/dev/null | tail -1)
[ -n "$img" ] || { echo "No image was written. Log:"; tail -20 "$log"; exit 2; }
cp "$img" "$out"; echo "saved $out"
