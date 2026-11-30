import json
from pathlib import Path

base = Path(__file__).parent
dur = json.loads((base / "audio/voice_kokoro/dur.json").read_text())
lines = json.loads((base / "audio/lines.json").read_text())
meta = [
    ("COLD OPEN", "2026", "A YEAR OF SHOCKS", "Caracas · Hormuz · Gold · Artemis II · AI", "network", None, "Sources listed in the description."),
    ("DOMINO 01", "JAN 03", "CARACAS", "A president seized. A year changed direction.", "route", None, "Sources: Axios; Al Jazeera; U.S. court records, Jan. 2026."),
    ("DOMINO 02", "JAN 28", "GOLD SET A RECORD", "$5,589 / ounce", "number", "gold.jpg", "Source: Kitco; Jan. 28, 2026 close."),
    ("DOMINO 03", "FEB 28", "THE STRAIT CLOSES", "Hormuz · a critical energy chokepoint", "route", "port.jpg", "Sources: EIA; U.S. Central Command, 2026."),
    ("DOMINO 04", "APR 01–10", "FARTHER THAN EVER", "Artemis II · 252,756 miles from Earth", "orbit", None, "Source: NASA; Apr. 2026."),
    ("DOMINO 05", "APR 30", "OIL SPIKES", "$126.41 / barrel · intraday high", "number", "trading.jpg", "Sources: Reuters; FRED Brent series, 2026."),
    ("DOMINO 06", "MAY 22–25", "TWO NEW VOICES", "The Fed · AI and the future of work", "network", "bank.jpg", "Sources: Federal Reserve Bank of Atlanta; PBS, May 2026."),
    ("DOMINO 07", "JUNE 12", "THE TRILLION-DOLLAR BET", "$75B raised · $1.77T offering valuation", "number", "data_center.jpg", "Source: company filings and market reports, June 2026."),
    ("DOMINO 08", "JUNE 24", "TWO EARTHQUAKES", "M 7.2 · M 7.5 · 39 seconds apart", "quake", None, "Sources: USGS; PBS NewsHour; CP24, Aug. 2026."),
    ("DOMINO 09", "JULY 19", "A MOMENT OF JOY", "SPAIN 1 — 0 ARGENTINA · after extra time", "score", None, "Source: FIFA, July 2026."),
    ("DOMINO 10", "LATE AUGUST", "THE MOUNTAIN GIVES WAY", "Langtang Lirung · Nepal–China border", "mountain", None, "Source: Columbia Climate School; Nov. 17, 2026."),
    ("DOMINO 11", "SEPTEMBER", "THE U-TURN", "U.S. CPI +3.7% y/y · September 2026", "number", "market.jpg", "Source: U.S. Bureau of Labor Statistics; Sept. 2026."),
    ("DOMINO 12", "NOVEMBER 03", "A DIFFERENT WASHINGTON", "Democrats · 258 House seats · 56 Senate seats", "seats", None, "Source: AP election count; Nov. 2026."),
    ("THE NEXT DOMINO", "JAN 10, 2027", "THE DEADLINE AHEAD", "Trade-truce measures scheduled to expire", "calendar", "calendar.jpg", "Sources: Reuters, Nov. 9; China Briefing, Nov. 20, 2026."),
]
scenes=[]; start=0.0
for line, m in zip(lines, meta):
    section, date, title, subtitle, art, image, source=m
    duration=dur[line["id"]]
    scenes.append({"id":line["id"],"start":round(start,3),"duration":duration,"section":section,"date":date,"title":title,"subtitle":subtitle,"art":art,"image":image,"source":source})
    start += duration + 0.32
(base / "scene-data.json").write_text(json.dumps({"scenes": scenes, "duration": round(start-0.32,3)}, ensure_ascii=False, indent=2), encoding="utf-8")
(base / "scene-data.js").write_text("window.SCENES=" + json.dumps(scenes, ensure_ascii=False) + ";\nwindow.DUR=" + str(round(start-0.32,3)) + ";\n", encoding="utf-8")
print(f"{len(scenes)} scenes · {start-0.32:.2f}s · {len(lines)} narration blocks")
