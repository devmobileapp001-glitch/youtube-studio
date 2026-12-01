"""Sinh ../script.md (để kiểm duyệt) từ src/beats.py. Chạy trong film/."""
import sys; sys.path.insert(0, 'src'); from beats import BEATS, TITLE, NAMES
md = [f"# {TITLE}", "", "[MUSE] = clip Muse · [IMG] = ảnh tĩnh Muse. Không thẻ, không chữ trên hình.", ""]; ch = None; w = 0
for i, (c, t, v, s) in enumerate(BEATS):
    if c != ch: md += ["", f"## {NAMES[c]}", ""]; ch = c
    md.append(f"**{i:02d}** NARRATOR: {t}  \n*[{'MUSE' if v[0]=='M' else 'IMG'}] {v[1]}*" + (f" · SFX: {', '.join(s)}" if s else "")); w += len(t.split())
md += ["", f"Tổng: {len(BEATS)} câu, {w} từ."]; open('../script.md', 'w').write("\n".join(md) + "\n"); print(len(BEATS), 'câu', w, 'từ')
