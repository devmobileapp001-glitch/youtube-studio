#!/bin/zsh
# codex-anh.sh — tạo ảnh hỗ trợ dựng bối cảnh bằng Codex CLI (image_generation, đăng nhập ChatGPT của người dùng; ~1 phút/ảnh)
# Dùng: tools/codex-anh.sh <thư mục ra> <tên> <loại> "<mô tả cảnh tiếng Anh>"
#   loại: backdrop  = phông nền xa 21:9 (đồi, phố xa, trời) → world.backdrop()
#         concept   = tranh ý tưởng bố cục 16:9 → Claude xem rồi dựng khối 3D theo (vị trí nhà, đạo cụ, màu)
#         texture   = vật liệu vuông lặp được (tường, mái, nền đá) → world.paintTex(url, [lặp x, y])
# Hỏi người dùng trước khi tạo hàng loạt (tốn hạn mức ChatGPT).
set -e
OUT="$1"; NAME="$2"; KIND="$3"; DESC="$4"
[[ -z "$DESC" ]] && { echo "dùng: codex-anh.sh <thư mục> <tên> <backdrop|concept|texture> \"<mô tả>\""; exit 2; }
mkdir -p "$OUT"; cd "$OUT"
STYLE="Style: stylized 3D toon cartoon matching a cel-shaded Three.js short film — soft painterly shading, clean dark ink outlines, saturated warm colors, rich small details, no people, no characters, no text, no logos, no watermark."
case "$KIND" in
  backdrop) SHAPE="Ultra-wide panoramic landscape 21:9 (or the widest landscape available). Distant background only (horizon, hills, far buildings, sky), nothing in the foreground, the bottom 15% is plain ground color that can blend into a 3D ground plane, horizon at about 60% height." ;;
  concept)  SHAPE="Landscape 16:9 concept art of a 3D set seen from eye level, clear readable layout of buildings and props with foreground, midground and background layers." ;;
  texture)  SHAPE="Square 1:1 flat orthographic seamless tileable material texture, evenly lit, no perspective, no shadows from outside." ;;
  *) echo "loại không hợp lệ: $KIND"; exit 2 ;;
esac
/Users/user/.local/bin/codex exec --skip-git-repo-check --sandbox workspace-write -C . \
  "Generate ONE image with your image generation tool, then save it in the current directory as ${NAME}.png (PNG). ${SHAPE} Scene: ${DESC}. ${STYLE}" < /dev/null > "${NAME}.codex.log" 2>&1 || true
[[ -f "${NAME}.png" ]] && { sips -g pixelWidth -g pixelHeight "${NAME}.png" | tail -2; echo "OK $OUT/${NAME}.png"; } || { echo "KHÔNG có ảnh, xem ${NAME}.codex.log"; exit 1; }
