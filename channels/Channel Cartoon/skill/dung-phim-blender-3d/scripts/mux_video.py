#!/usr/bin/env python3
"""mux_video.py — Renders speaker-colored PIL caption overlays and muxes Blender frames + mix.wav into MP4.
Works cleanly with FFmpeg builds that lack libass/drawtext.
"""
import argparse
import json
import pathlib
import shutil
import subprocess
from PIL import Image, ImageDraw, ImageFont

COLORS = {
    'vo':     '#F8FAFC',
    'cleo':   '#F9A8D4',
    'bo':     '#60A5FA',
    'max':    '#4ADE80',
    'tanner': '#F87171',
    'june':   '#FCD34D',
    'mom':    '#C4B5FD',
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--project', required=True, help='Project directory containing build/frames, build/mix.wav, build/audio_timeline.json')
    ap.add_argument('--out', required=True, help='Output MP4 path')
    ap.add_argument('--fps', type=int, default=None, help='Override fps (defaults to scene_plan.json fps)')
    ap.add_argument('--upscale-1080p', action='store_true', help='Lanczos upscale to 1920x1080 (for turbo810 frames)')
    ap.add_argument('--no-subs', action='store_true', help='Skip burned-in subtitles')
    ap.add_argument('--copy-downloads', action='store_true', help='Also copy output MP4 to ~/Downloads/')
    args = ap.parse_args()

    base = pathlib.Path(args.project).resolve()
    build = base / 'build'
    plan = json.loads((build / 'scene_plan.json').read_text(encoding='utf-8'))
    tl = json.loads((build / 'audio_timeline.json').read_text(encoding='utf-8'))
    fps = args.fps or int(plan.get('fps', 24))

    out_mp4 = pathlib.Path(args.out).resolve()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    # Detect actual frame resolution from frame_0000.jpg
    first_frame = Image.open(build / 'frames' / 'frame_0000.jpg')
    src_w, src_h = first_frame.size
    do_upscale = args.upscale_1080p and (src_w != 1920 or src_h != 1080)
    vw, vh = (1920, 1080) if do_upscale else (src_w, src_h)

    inputs = ['-framerate', str(fps), '-i', str(build / 'frames' / 'frame_%04d.jpg'), '-i', str(build / 'mix.wav')]
    cmd = ['ffmpeg', '-y', *inputs]

    fc_parts = []
    cur = '[0:v]'
    if do_upscale:
        fc_parts.append('[0:v]scale=1920:1080:flags=lanczos[vbase]')
        cur = '[vbase]'

    if not args.no_subs and tl.get('speech'):
        sub_dir = build / 'subs'
        sub_dir.mkdir(exist_ok=True)
        font_candidates = [
            '/System/Library/Fonts/Helvetica.ttc',
            '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
            '/System/Library/Fonts/SFNS.ttf',
        ]
        font_path = next(p for p in font_candidates if pathlib.Path(p).exists())
        scale = vh / 1080.0
        font = ImageFont.truetype(font_path, max(20, int(42 * scale)))
        band_h = max(80, int(150 * scale))
        y_pos = vh - band_h - int(20 * scale)

        for i, ev in enumerate(tl['speech']):
            img = Image.new('RGBA', (vw, band_h), (0, 0, 0, 0))
            d = ImageDraw.Draw(img)
            spk = ev['speaker'].upper()
            col = COLORS.get(ev['speaker'].lower(), '#FFFFFF')
            tag_s = f'{spk}: '
            txt = ev['text']
            tb = d.textbbox((0, 0), tag_s, font=font)
            db = d.textbbox((0, 0), txt, font=font)
            tw, dw = tb[2] - tb[0], db[2] - db[0]
            total_w = tw + dw
            x0 = (vw - total_w) // 2
            y0 = int(40 * scale)
            pad_x, pad_y = int(26 * scale), int(12 * scale)
            d.rounded_rectangle(
                [x0 - pad_x, y0 - pad_y, x0 + total_w + pad_x, y0 + int(52 * scale) + pad_y],
                radius=int(14 * scale),
                fill=(14, 17, 26, 178),
            )
            sw = max(2, int(3 * scale))
            d.text((x0, y0), tag_s, font=font, fill=col, stroke_width=sw, stroke_fill=(10, 12, 18, 255))
            d.text((x0 + tw, y0), txt, font=font, fill='#FFFFFF', stroke_width=sw, stroke_fill=(10, 12, 18, 255))
            p = sub_dir / f'sub_{i:02d}.png'
            img.save(p)
            cmd += ['-i', str(p)]
            in_idx = i + 2
            nxt = f'[v{i}]' if i < len(tl['speech']) - 1 else '[vout]'
            fc_parts.append(f"{cur}[{in_idx}:v]overlay=0:{y_pos}:enable='between(t,{ev['start']:.3f},{ev['end']:.3f})'{nxt}")
            cur = nxt
        cmd += ['-filter_complex', ';'.join(fc_parts), '-map', '[vout]', '-map', '1:a']
    elif fc_parts:
        cmd += ['-filter_complex', ';'.join(fc_parts), '-map', cur, '-map', '1:a']
    else:
        cmd += ['-map', '0:v', '-map', '1:a']

    cmd += [
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest',
        str(out_mp4),
    ]
    subprocess.run(cmd, check=True)
    print('MUXED:', out_mp4)

    if args.copy_downloads:
        dst = pathlib.Path.home() / 'Downloads' / out_mp4.name
        shutil.copy2(out_mp4, dst)
        print('COPIED:', dst)


if __name__ == '__main__':
    main()
