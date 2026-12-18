#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILLS_SRC="$REPO_ROOT/skills"
TARGET_DIR="${TARGET_DIR:-$HOME/.gemini/config/skills}"
FORCE=0

if [[ "${1:-}" == "--force" ]]; then
  FORCE=1
fi

mkdir -p "$TARGET_DIR"

linked=0
kept=0
errors=0

for src in "$SKILLS_SRC"/*_zh; do
  [[ -d "$src" && -f "$src/SKILL.md" ]] || continue
  name="$(basename "$src")"
  dst="$TARGET_DIR/$name"

  if [[ -L "$dst" ]]; then
    current="$(readlink "$dst")"
    if [[ "$current" == "$src" ]]; then
      kept=$((kept + 1))
      continue
    elif [[ "$FORCE" -eq 1 ]]; then
      rm "$dst"
      ln -s "$src" "$dst"
      echo "relinked: $name -> $src"
      linked=$((linked + 1))
    else
      echo "ERROR: $dst is a symlink pointing elsewhere ($current). Pass --force to replace." >&2
      errors=$((errors + 1))
    fi
  elif [[ -e "$dst" ]]; then
    echo "ERROR: $dst exists and is not a symlink; refusing to overwrite." >&2
    errors=$((errors + 1))
  else
    ln -s "$src" "$dst"
    echo "linked: $name -> $src"
    linked=$((linked + 1))
  fi
done

if [[ "$errors" -gt 0 ]]; then
  echo "Install finished with $errors error(s)." >&2
  exit 1
fi

echo "Install complete: $linked newly linked, $kept already linked (target: $TARGET_DIR)."
