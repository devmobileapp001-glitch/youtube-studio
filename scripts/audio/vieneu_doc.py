#!/Users/user/VieNeu-TTS/.venv/bin/python
"""Đọc văn bản tiếng Việt thành WAV 48 kHz bằng VieNeu-TTS v3 Turbo (chạy trên máy).

Ví dụ:
  scripts/audio/vieneu_doc.py --voices
  scripts/audio/vieneu_doc.py --text "Xin chào" --voice "Hải Đăng" --out chao.wav
  scripts/audio/vieneu_doc.py --file loi-dan.txt --voice "Mai Anh" --out loi-dan.wav
"""
import argparse
from pathlib import Path

from vieneu import Vieneu


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--voices", action="store_true", help="liệt kê giọng có sẵn")
    src = p.add_mutually_exclusive_group()
    src.add_argument("--text")
    src.add_argument("--file", type=Path)
    p.add_argument("--voice", default="Hải Đăng")
    p.add_argument("--out", type=Path)
    a = p.parse_args()

    if not a.voices and not ((a.text or a.file) and a.out):
        p.error("cần --text hoặc --file, kèm --out")

    tts = Vieneu()
    names = [voice_id for _, voice_id in tts.list_preset_voices()]
    if a.voices:
        for label, _ in tts.list_preset_voices():
            print(label)
        return
    if a.voice not in names:
        p.error(f"không có giọng '{a.voice}'. Chạy --voices để xem danh sách")

    text = a.text or a.file.read_text(encoding="utf-8")
    audio = tts.infer(text.strip(), voice=a.voice)
    a.out.parent.mkdir(parents=True, exist_ok=True)
    tts.save(audio, str(a.out))
    print(f"{a.out} ({len(audio) / 48000:.1f} giây)")


if __name__ == "__main__":
    main()
