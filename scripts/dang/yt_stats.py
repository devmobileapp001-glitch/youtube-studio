"""Đọc số liệu video qua YouTube Data API (chỉ đọc, chạy ngầm, không mở trình duyệt).
Dùng: yt_stats.py --account tuesday --channel UC... [--n 12] [--csv out.csv]
In: id, ngày đăng, thời lượng, view, like, comment, privacy, madeForKids, tiêu đề (mới nhất trước)."""
import argparse, csv, os, sys, json
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

CFG = os.path.expanduser("~/.config/youtube-studio")
SCOPES = ["https://www.googleapis.com/auth/youtube.upload", "https://www.googleapis.com/auth/youtube.readonly",
          "https://www.googleapis.com/auth/youtube.force-ssl"]

ap = argparse.ArgumentParser()
ap.add_argument("--account", required=True); ap.add_argument("--channel", required=True)
ap.add_argument("--n", type=int, default=12); ap.add_argument("--csv")
o = ap.parse_args()
p = os.path.join(CFG, f"yt_token_{o.account}.json")
if not os.path.exists(p): sys.exit("Chưa đăng nhập: chạy yt_upload.py login --account " + o.account)
c = Credentials.from_authorized_user_file(p, SCOPES)
if c.expired and c.refresh_token:
    c.refresh(Request()); open(p, "w").write(c.to_json())
yt = build("youtube", "v3", credentials=c)
ch = yt.channels().list(part="snippet,statistics,contentDetails", mine=True).execute()["items"]
ch = [x for x in ch if x["id"] == o.channel]
if not ch: sys.exit("Sai kênh: token không phải " + o.channel)
ch = ch[0]; s = ch["statistics"]
print(f"KÊNH {ch['snippet']['title']}: subs={s.get('subscriberCount')} views={s.get('viewCount')} videos={s.get('videoCount')}")
up = ch["contentDetails"]["relatedPlaylists"]["uploads"]
ids = [i["contentDetails"]["videoId"] for i in
       yt.playlistItems().list(part="contentDetails", playlistId=up, maxResults=min(o.n, 50)).execute()["items"]]
vs = yt.videos().list(part="snippet,statistics,contentDetails,status", id=",".join(ids)).execute()["items"]
rows = []
for v in vs:
    st = v["statistics"]
    rows.append(dict(video_id=v["id"], published=v["snippet"]["publishedAt"][:10],
                     duration=v["contentDetails"]["duration"], views=st.get("viewCount", 0),
                     likes=st.get("likeCount", 0), comments=st.get("commentCount", 0),
                     privacy=v["status"]["privacyStatus"], made_for_kids=v["status"].get("madeForKids"),
                     title=v["snippet"]["title"]))
rows.sort(key=lambda r: r["published"], reverse=True)
for r in rows: print("\t".join(str(r[k]) for k in r))
if o.csv:
    with open(o.csv, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
    print("CSV:", o.csv)
