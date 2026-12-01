#!/usr/bin/env python3
"""
Quét thư mục kịch bản đối thủ (.srt / .txt), phát hiện file mới chưa phân tích,
và trích xuất chỉ số kỹ thuật (thời lượng, số từ, WPM, tỷ lệ thoại, hook mở/kết).
"""
import argparse
import json
import os
import re
from pathlib import Path

DEFAULT_DIR = "/Users/user/Downloads/Kịch Video Đối Thủ"
TRACKER_PATH = Path(__file__).resolve().parent.parent / "references" / "analyzed-sources.json"


def parse_srt_time(ts: str) -> float:
    m = re.match(r"(\d+):(\d+):(\d+)[,.](\d+)", ts.strip())
    if not m:
        return 0.0
    h, m_, s, ms = map(int, m.groups())
    return h * 3600 + m_ * 60 + s + ms / 1000.0


def extract_srt(path: Path) -> dict:
    raw = path.read_text(encoding="utf-8", errors="ignore")
    blocks = re.split(r"\n\s*\n", raw.strip())
    entries = []
    seen = set()
    max_sec = 0.0
    dialogue_lines = 0

    for b in blocks:
        lines = b.splitlines()
        if len(lines) < 3 or "-->" not in lines[1]:
            continue
        t_start_s, t_end_s = lines[1].split("-->")
        t_start = parse_srt_time(t_start_s)
        t_end = parse_srt_time(t_end_s)
        if t_end > max_sec:
            max_sec = t_end
        txt = " ".join(lines[2:]).strip()
        txt = re.sub(r"<[^>]+>", "", txt)
        if not txt or txt in seen:
            continue
        seen.add(txt)
        if ">>" in txt:
            dialogue_lines += 1
        clean_txt = txt.replace(">>", "").strip()
        entries.append((t_start, clean_txt))

    full_text = " ".join(t for _, t in entries)
    words = len(full_text.split())
    minutes = max(max_sec / 60.0, 0.1)
    wpm = round(words / minutes)

    hook_45s = " ".join(t for ts, t in entries if ts <= 45.0)
    outro_45s = " ".join(t for ts, t in entries if ts >= max(0.0, max_sec - 45.0))

    markers = {
        "attempt_count": len(re.findall(r"\bAttempt\s+(one|two|three|four|five|six|\d+)", full_text, re.I)),
        "day_markers": len(re.findall(r"\bDay\s+(one|two|three|\d+)", full_text, re.I)),
        "questions": full_text.count("?"),
    }

    return {
        "file": path.name,
        "duration_sec": round(max_sec),
        "duration_fmt": f"{int(max_sec // 60)}:{int(max_sec % 60):02d}",
        "words": words,
        "wpm": wpm,
        "blocks": len(entries),
        "dialogue_blocks": dialogue_lines,
        "markers": markers,
        "hook_45s": hook_45s,
        "outro_45s": outro_45s,
    }


def main():
    parser = argparse.ArgumentParser(description="Phân tích kịch bản đối thủ (.srt)")
    parser.add_argument("--dir", default=DEFAULT_DIR, help="Thư mục chứa file .srt đối thủ")
    parser.add_argument("--all", action="store_true", help="Phân tích tất cả file (kể cả đã lưu)")
    parser.add_argument("--mark-done", action="store_true", help="Đánh dấu các file mới là đã phân tích")
    args = parser.parse_args()

    target_dir = Path(os.path.expanduser(args.dir))
    if not target_dir.exists():
        print(f"[ERROR] Không tìm thấy thư mục: {target_dir}")
        return

    tracker = {"analyzed": {}}
    if TRACKER_PATH.exists():
        tracker = json.loads(TRACKER_PATH.read_text(encoding="utf-8"))

    srt_files = sorted(target_dir.glob("*.srt"))
    new_files = [f for f in srt_files if args.all or f.name not in tracker["analyzed"]]

    if not new_files:
        print(f"Không có file .srt mới trong {target_dir} (đã theo dõi {len(tracker['analyzed'])} file).")
        return

    print(f"Tìm thấy {len(new_files)} file cần phân tích:\n")
    for f in new_files:
        info = extract_srt(f)
        print(f"=== {info['file']} ===")
        print(f"Thời lượng: {info['duration_fmt']} | Số từ: {info['words']} | Tốc độ: ~{info['wpm']} từ/phút")
        print(f"Dấu hiệu: {info['markers']} | Khối có '>>': {info['dialogue_blocks']}/{info['blocks']}")
        print(f"HOOK (0-45s): {info['hook_45s']}")
        print(f"OUTRO (cuối 45s): {info['outro_45s']}\n")

        if args.mark_done:
            tracker["analyzed"][f.name] = {
                "duration": info["duration_fmt"],
                "words": info["words"],
                "wpm": info["wpm"],
            }

    if args.mark_done:
        TRACKER_PATH.write_text(json.dumps(tracker, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"Đã cập nhật danh sách theo dõi: {TRACKER_PATH}")


if __name__ == "__main__":
    main()
