#!/usr/bin/env python3
"""Place every voice line on the global timeline and cut chapters. Writes src/timing.json.
GAP: pause AFTER a line (default 0.75 s). CH: chapter id -> first line. LEAD: seconds of picture before a chapter's first line."""
import json, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
lines = json.load(open(ROOT.parent / "vo-lines.json"))
GAP = {"vo00":0.5,"vo01":0.9,"vo02":3.2,"vo04":0.9,"vo06":0.9,"vo07":1.0,"vo09":1.4,"vo10":0.9,"vo11":1.2,"vo12":1.2,"vo13":1.0,
       "vo14":0.5,"vo16":1.6,"vo17":1.2,"vo18":0.9,"vo19":1.0,"vo20":1.4,"vo22":0.4,"vo23":1.6,"vo24":0.4,"vo25":1.0,"vo26":0.9,"vo27":1.6,
       "vo28":1.4,"vo29":1.3,"vo30":1.3,"vo31":0.6,"vo32":1.4,"vo33":0.8,"vo34":0.9,"vo35":0.5,"vo36":2.0,"vo37":0.4,"vo38":0.6,"vo39":0.4,"vo40":1.6,
       "vo42":0.4,"vo43":0.4,"vo44":1.0,"vo45":1.8,"vo46":1.2,"vo47":0.8,"vo48":0.6,"vo49":2.2,"vo50":0.6,"vo51":0.5,"vo52":0.8,"vo53":1.0,"vo54":2.0,
       "vo55":1.6,"vo56":0.5,"vo57":0.5,"vo58":2.8,"vo59":0.8,"vo60":2.6,"vo61":1.2,"vo62":1.6,"vo63":0.6,"vo64":3.5}
CH = [("c0","vo00"),("c1","vo03"),("c2","vo08"),("c3","vo14"),("c4","vo18"),("c5","vo21"),("c6","vo28"),
      ("c7","vo37"),("c8","vo41"),("c9","vo46"),("c10","vo50"),("c11","vo55"),("c12","vo61")]
LEAD = {"c0":0.5,"c3":1.0,"c7":1.2,"c8":1.5,"c10":1.4,"c11":1.5,"c12":1.5}
t = 0.0; st = {}
first = dict((v,c) for c,v in CH)
for o in lines:
    if o["id"] in first: t += LEAD.get(first[o["id"]], 0.8)
    st[o["id"]] = round(t, 2); t += o["dur"] + GAP.get(o["id"], 0.75)
total = round(t, 2)
chs = []
for i,(c,v) in enumerate(CH):
    a = round(st[v] - LEAD.get(c, 0.8), 2)
    b = round(st[CH[i+1][1]] - LEAD.get(CH[i+1][0], 0.8), 2) if i+1 < len(CH) else total
    chs.append({"id":c,"start":a,"dur":round(b-a,2),"vo":{o["id"]:round(st[o["id"]]-a,2) for o in lines if a <= st[o["id"]] < b}})
json.dump({"total":total,"vo":st,"chapters":chs}, open(ROOT/"src"/"timing.json","w"), indent=1)
print("total", total, "=", f"{int(total//60)}:{total%60:04.1f}")
for c in chs: print(c["id"], c["start"], c["dur"], " ".join(f"{k}@{v}" for k,v in c["vo"].items()))
