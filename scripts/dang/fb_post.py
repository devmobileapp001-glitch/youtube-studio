#!/usr/bin/env python3
"""Đăng bài / ảnh / video / Reels lên Facebook Page bằng Graph API (chính thức, miễn phí).

Cài đặt 1 lần: xem scripts/dang/HUONG_DAN.md, rồi chạy
  .venv-dang/bin/python scripts/dang/fb_post.py setup
(hỏi App ID, App Secret, User token bằng ô nhập ẩn; lưu Page token dài hạn ở ~/.config/youtube-studio/fb_pages.json)

Dùng:
  fb_post.py pages                                         # liệt kê Page đã lưu
  fb_post.py text  --page <tên|id> --message "..." [--link URL] [--publish-at "2026-11-25 21:00"]
  fb_post.py photo --page <tên|id> --file anh.jpg --message "..." [--publish-at ...]
  fb_post.py video --page <tên|id> --file v.mp4 --title "..." --message "..." [--publish-at ...]
  fb_post.py reel  --page <tên|id> --file v.mp4 --message "..." [--publish-at ...]
--publish-at là giờ Việt Nam (Facebook cho hẹn từ 10 phút đến 75 ngày (bài) / 30 ngày (Reels)).
--dry-run: chỉ in ra, không đăng.
"""
import argparse, getpass, json, os, sys, time
from datetime import datetime
from zoneinfo import ZoneInfo

import requests

V = os.environ.get("FB_GRAPH_VERSION", "v27.0")
G = f"https://graph.facebook.com/{V}"
GV = f"https://graph-video.facebook.com/{V}"
CFG = os.path.expanduser("~/.config/youtube-studio")
PAGES = os.path.join(CFG, "fb_pages.json")
VN = ZoneInfo("Asia/Ho_Chi_Minh")


def ok(r):
    try:
        j = r.json()
    except ValueError:
        sys.exit(f"Lỗi HTTP {r.status_code}: {r.text[:300]}")
    if r.status_code >= 400 or "error" in j:
        sys.exit(f"Lỗi Facebook: {json.dumps(j.get('error', j), ensure_ascii=False)}")
    return j


def save(obj):
    os.makedirs(CFG, exist_ok=True)
    fd = os.open(PAGES, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)


def load():
    if not os.path.exists(PAGES):
        sys.exit("Chưa cài đặt. Chạy: fb_post.py setup")
    return json.load(open(PAGES))


def page(name):
    pages = load()
    for p in pages:
        if name in (p["id"], p["name"]):
            return p
    sys.exit(f"Không thấy Page '{name}'. Có: {[p['name'] for p in pages]}")


def sched(s):
    if not s:
        return None
    t = datetime.strptime(s, "%Y-%m-%d %H:%M").replace(tzinfo=VN)
    if (t - datetime.now(VN)).total_seconds() < 600:
        sys.exit("--publish-at phải sau hiện tại ít nhất 10 phút")
    return int(t.timestamp())


def cmd_setup(o):
    app_id = input("App ID: ").strip()
    secret = getpass.getpass("App Secret (ẩn): ").strip()
    user_tok = getpass.getpass("User access token từ Graph API Explorer (ẩn): ").strip()
    long_user = ok(requests.get(f"{G}/oauth/access_token", params={
        "grant_type": "fb_exchange_token", "client_id": app_id, "client_secret": secret,
        "fb_exchange_token": user_tok}))["access_token"]
    data = ok(requests.get(f"{G}/me/accounts", params={"access_token": long_user, "fields": "id,name,access_token", "limit": 100}))["data"]
    if not data:
        sys.exit("Không thấy Page nào. Kiểm tra đã cấp quyền pages_show_list và chọn Page khi đăng nhập.")
    save([{"id": p["id"], "name": p["name"], "token": p["access_token"]} for p in data])
    for p in data:
        print(f"Đã lưu Page: {p['name']} ({p['id']})")


def cmd_pages(o):
    for p in load():
        print(f"{p['name']}  id={p['id']}")


def cmd_text(o):
    p = page(o.page); ts = sched(o.publish_at)
    d = {"message": o.message, "access_token": p["token"]}
    if o.link: d["link"] = o.link
    if ts: d.update(published="false", scheduled_publish_time=ts)
    if o.dry_run: return print({k: v for k, v in d.items() if k != "access_token"})
    print("POST_ID", ok(requests.post(f"{G}/{p['id']}/feed", data=d))["id"])


def cmd_photo(o):
    p = page(o.page); ts = sched(o.publish_at)
    d = {"caption": o.message or "", "access_token": p["token"]}
    if ts: d.update(published="false", scheduled_publish_time=ts)
    if o.dry_run: return print(o.file, {k: v for k, v in d.items() if k != "access_token"})
    with open(o.file, "rb") as f:
        j = ok(requests.post(f"{G}/{p['id']}/photos", data=d, files={"source": f}))
    print("PHOTO_ID", j.get("id"), "POST_ID", j.get("post_id", "-"))


def cmd_video(o):
    """Video thường lên Page, tải lên theo phiên (resumable) để chịu được file lớn."""
    p = page(o.page); ts = sched(o.publish_at); tok = p["token"]
    size = os.path.getsize(o.file)
    if o.dry_run: return print(o.file, size, o.title, ts)
    s = ok(requests.post(f"{GV}/{p['id']}/videos", data={"upload_phase": "start", "file_size": size, "access_token": tok}))
    sid, start, end = s["upload_session_id"], int(s["start_offset"]), int(s["end_offset"])
    with open(o.file, "rb") as f:
        while start < end:
            f.seek(start); chunk = f.read(end - start)
            r = ok(requests.post(f"{GV}/{p['id']}/videos", data={"upload_phase": "transfer", "upload_session_id": sid,
                   "start_offset": start, "access_token": tok}, files={"video_file_chunk": chunk}))
            start, end = int(r["start_offset"]), int(r["end_offset"])
            print(f"  tải lên {int(start / size * 100)}%", flush=True)
    d = {"upload_phase": "finish", "upload_session_id": sid, "title": o.title or "", "description": o.message or "", "access_token": tok}
    if ts: d.update(published="false", scheduled_publish_time=ts)
    ok(requests.post(f"{GV}/{p['id']}/videos", data=d))
    print("VIDEO_ID", s.get("video_id"), "(Facebook xử lý thêm vài phút)")


def cmd_reel(o):
    p = page(o.page); ts = sched(o.publish_at); tok = p["token"]
    if o.dry_run: return print(o.file, o.message, ts)
    vid = ok(requests.post(f"{G}/{p['id']}/video_reels", data={"upload_phase": "start", "access_token": tok}))["video_id"]
    with open(o.file, "rb") as f:
        data = f.read()
    r = requests.post(f"https://rupload.facebook.com/video-upload/{V}/{vid}", data=data,
                      headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(len(data))})
    ok(r)
    d = {"upload_phase": "finish", "video_id": vid, "description": o.message or "", "access_token": tok,
         "video_state": "SCHEDULED" if ts else "PUBLISHED"}
    if ts: d["scheduled_publish_time"] = ts
    ok(requests.post(f"{G}/{p['id']}/video_reels", data=d))
    for _ in range(30):  # chờ Facebook xử lý
        st = ok(requests.get(f"{G}/{vid}", params={"fields": "status", "access_token": tok})).get("status", {})
        if st.get("video_status") in ("ready", "error") or st.get("processing_phase", {}).get("status") == "error":
            break
        time.sleep(10)
    print("REEL_ID", vid, "trạng thái", json.dumps(st, ensure_ascii=False))


def main():
    a = argparse.ArgumentParser()
    sub = a.add_subparsers(dest="cmd", required=True)
    sub.add_parser("setup"); sub.add_parser("pages")
    for name in ("text", "photo", "video", "reel"):
        s = sub.add_parser(name)
        s.add_argument("--page", required=True); s.add_argument("--message", default="")
        s.add_argument("--publish-at"); s.add_argument("--dry-run", action="store_true")
        if name != "text": s.add_argument("--file", required=True)
        if name == "text": s.add_argument("--link")
        if name == "video": s.add_argument("--title")
    o = a.parse_args()
    globals()[f"cmd_{o.cmd}"](o)


if __name__ == "__main__":
    main()
