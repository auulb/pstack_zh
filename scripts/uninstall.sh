#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILLS_SRC="$REPO_ROOT/skills"
TARGET_DIR="${TARGET_DIR:-$HOME/.gemini/config/skills}"

removed=0
skipped=0

for src in "$SKILLS_SRC"/*_zh; do
  [[ -d "$src" ]] || continue
  name="$(basename "$src")"
  dst="$TARGET_DIR/$name"

  if [[ -L "$dst" ]]; then
    current="$(readlink "$dst")"
    if [[ "$current" == "$src" ]]; then
      rm "$dst"
      echo "removed: $dst"
      removed=$((removed + 1))
    else
      echo "skipped: $dst points elsewhere ($current)"
      skipped=$((skipped + 1))
    fi
  elif [[ -e "$dst" ]]; then
    echo "skipped: $dst is not a symlink"
    skipped=$((skipped + 1))
  fi
done

echo "Uninstall complete: $removed removed, $skipped skipped (target: $TARGET_DIR)."
