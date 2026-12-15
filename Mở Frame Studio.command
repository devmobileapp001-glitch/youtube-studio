#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
 for d in "$HOME"/.nvm/versions/node/*/bin(NOn); do
  if [[ -x "$d/node" ]]; then export PATH="$d:$PATH"; break; fi
 done
fi
export PORT=4178
url="http://127.0.0.1:$PORT"
if curl -fsS --max-time 4 "$url/status" 2>/dev/null | grep -q '"channels"'; then
 open "$url"
 exit
fi
if ! command -v node >/dev/null; then echo "Không tìm thấy Node.js"; exit 1; fi
echo "Frame Studio · Giữ cửa sổ này mở. Nhấn Ctrl+C để dừng."
(
 for n in {1..45}; do
  if curl -fsS --max-time 2 "$url/status" 2>/dev/null | grep -q '"channels"'; then open "$url"; exit; fi
  sleep 1
 done
) &
exec node studio-web/server.mjs
