#!/bin/bash
cd "$(dirname "$0")"
STYLE="Flat vector-like illustration, thick black outlines, no text, no letters, square 1:1 composition, centred subject that stays readable when shrunk to a small circle."
/Users/user/.local/bin/codex exec --skip-git-repo-check --sandbox workspace-write -C . "Generate ONE image with your image generation tool, square 1:1 aspect ratio, then save it in the current directory as av$1.png. Scene: $2. Style: $STYLE" < /dev/null > log$1.txt 2>&1
