"""In lịch hẹn đăng theo giờ Việt Nam cho tuần tới, tự xử lý giờ mùa hè/đông của Mỹ.

Cách dùng:
    python3 scripts/lich_dang.py              # 7 ngày tới tính từ hôm nay
    python3 scripts/lich_dang.py 2026-11-02   # 7 ngày tính từ ngày chỉ định
"""
import sys
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

NY = ZoneInfo("America/New_York")
VN = ZoneInfo("Asia/Ho_Chi_Minh")
LONDON = ZoneInfo("Europe/London")

LONG_DAYS = {1: "Thứ Ba", 4: "Thứ Sáu"}  # weekday() của New York
LONG_TIME = time(13, 0)
SHORTS_TIME = time(19, 0)
VN_DAYS = ["Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy", "Chủ nhật"]


def fmt(dt):
    return f"{VN_DAYS[dt.weekday()]} {dt:%d/%m %H:%M}"


def main():
    start = date.fromisoformat(sys.argv[1]) if len(sys.argv) > 1 else date.today()
    print("| Nội dung | Giờ New York | **Giờ hẹn ở Việt Nam** | London |")
    print("|---|---|---|---|")
    for i in range(7):
        d = start + timedelta(days=i)
        slots = []
        if d.weekday() in LONG_DAYS:
            slots.append(("Video dài", LONG_TIME))
        slots.append(("Shorts", SHORTS_TIME))
        for label, t in slots:
            ny = datetime.combine(d, t, tzinfo=NY)
            print(f"| {label} | {fmt(ny)} {ny.tzname()} | **{fmt(ny.astimezone(VN))}** | {fmt(ny.astimezone(LONDON))} |")


if __name__ == "__main__":
    main()
