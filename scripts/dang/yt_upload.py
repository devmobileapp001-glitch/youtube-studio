#!/usr/bin/env python3
"""Đăng video lên YouTube bằng YouTube Data API v3 (chính thức, miễn phí).

Cài đặt 1 lần: xem scripts/dang/HUONG_DAN.md (tạo OAuth client, lưu ở ~/.config/youtube-studio/client_secret.json).

Dùng:
  .venv-dang/bin/python scripts/dang/yt_upload.py login --account kenh1
  .venv-dang/bin/python scripts/dang/yt_upload.py upload --account kenh1 --channel UC... \
      --file video.mp4 --title "..." --desc-file desc.txt --tags "a,b" \
      [--publish-at "2026-11-25 21:00"] [--privacy private|unlisted|public] [--thumb thumb.jpg] [--ai]

- --publish-at là giờ Việt Nam; khi có nó video được để Riêng tư và tự công khai đúng giờ.
- Mặc định privacy = private (không tự công khai nếu không chỉ định).
- --channel: kiểm tra token đúng kênh trước khi tải lên, sai thì dừng.
"""
import argparse, json, os, sys
from datetime import datetime
from zoneinfo import ZoneInfo

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

CFG = os.path.expanduser("~/.config/youtube-studio")
CLIENT = os.path.join(CFG, "client_secret.json")
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/youtube.force-ssl"]
VN = ZoneInfo("Asia/Ho_Chi_Minh")


def token_path(account):
    return os.path.join(CFG, f"yt_token_{account}.json")


def creds_for(account, interactive=False):
    p = token_path(account)
    c = Credentials.from_authorized_user_file(p, SCOPES) if os.path.exists(p) else None
    if c and c.expired and c.refresh_token:
        c.refresh(Request())
    if not c or not c.valid:
        if not interactive:
            sys.exit(f"Chưa đăng nhập tài khoản '{account}'. Chạy: yt_upload.py login --account {account}")
        if not os.path.exists(CLIENT):
            sys.exit(f"Thiếu {CLIENT}. Xem scripts/dang/HUONG_DAN.md")
        c = InstalledAppFlow.from_client_secrets_file(CLIENT, SCOPES).run_local_server(port=0, prompt="consent")
    os.makedirs(CFG, exist_ok=True)
    fd = os.open(p, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    with os.fdopen(fd, "w") as f:
        f.write(c.to_json())
    return c


def my_channel(yt):
    items = yt.channels().list(part="id,snippet", mine=True).execute().get("items", [])
    return [(i["id"], i["snippet"]["title"]) for i in items]


def cmd_login(o):
    yt = build("youtube", "v3", credentials=creds_for(o.account, interactive=True))
    for cid, title in my_channel(yt):
        print(f"Đã đăng nhập '{o.account}': {title} ({cid})")


def cmd_upload(o):
    yt = build("youtube", "v3", credentials=creds_for(o.account))
    chans = my_channel(yt)
    if o.channel and o.channel not in [c[0] for c in chans]:
        sys.exit(f"Sai kênh: token '{o.account}' là {chans}, không phải {o.channel}")
    status = {"privacyStatus": o.privacy, "selfDeclaredMadeForKids": False}
    if o.ai:
        status["containsSyntheticMedia"] = True
    if o.publish_at:
        t = datetime.strptime(o.publish_at, "%Y-%m-%d %H:%M").replace(tzinfo=VN)
        if t <= datetime.now(VN):
            sys.exit("--publish-at phải ở tương lai")
        status["privacyStatus"] = "private"
        status["publishAt"] = t.astimezone(ZoneInfo("UTC")).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    body = {
        "snippet": {"title": o.title, "description": open(o.desc_file, encoding="utf-8").read().strip() if o.desc_file else "",
                    "tags": [t.strip() for t in o.tags.split(",") if t.strip()], "categoryId": o.category},
        "status": status,
    }
    if o.dry_run:
        print(json.dumps(body, ensure_ascii=False, indent=2)); return
    req = yt.videos().insert(part="snippet,status", body=body,
                             media_body=MediaFileUpload(o.file, chunksize=8 * 1024 * 1024, resumable=True))
    resp = None
    while resp is None:
        st, resp = req.next_chunk()
        if st:
            print(f"  tải lên {int(st.progress() * 100)}%", flush=True)
    vid = resp["id"]
    print(f"VIDEO_ID {vid}  https://youtu.be/{vid}  trạng thái={resp['status'].get('privacyStatus')} publishAt={resp['status'].get('publishAt', '-')}")
    if o.thumb:
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(o.thumb)).execute()
        print("  đã đặt thumbnail")


def main():
    a = argparse.ArgumentParser()
    sub = a.add_subparsers(dest="cmd", required=True)
    l = sub.add_parser("login"); l.add_argument("--account", required=True)
    u = sub.add_parser("upload")
    u.add_argument("--account", required=True); u.add_argument("--channel")
    u.add_argument("--file", required=True); u.add_argument("--title", required=True)
    u.add_argument("--desc-file"); u.add_argument("--tags", default="")
    u.add_argument("--privacy", default="private", choices=["private", "unlisted", "public"])
    u.add_argument("--publish-at", help="giờ VN, 'YYYY-MM-DD HH:MM'")
    u.add_argument("--thumb"); u.add_argument("--category", default="1", help="1=Film & Animation, 22=People & Blogs, 27=Education")
    u.add_argument("--ai", action="store_true", help="khai báo nội dung có yếu tố AI/chỉnh sửa (altered content)")
    u.add_argument("--dry-run", action="store_true")
    o = a.parse_args()
    {"login": cmd_login, "upload": cmd_upload}[o.cmd](o)


if __name__ == "__main__":
    main()
