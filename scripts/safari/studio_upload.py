#!/usr/bin/env python3
"""Upload a video to YouTube Studio in Safari and schedule it.

Usage:
  python3 scripts/safari/studio_upload.py --channel UC... --file video.mp4 --title "..." \
      --desc-file desc.txt --tags "a,b,c" --date 2026-11-04 --time 21:00 [--thumb thumb.jpg]

How: opens Studio for the channel (checks ytcfg CHANNEL_ID), opens the upload dialog, pushes the file
into the page in 4 MB base64 chunks (window.__vu), builds a File, fills title/description/tags,
keeps "not made for kids" + "no age restriction" (channel defaults), sets altered content = No,
optional thumbnail, then Visibility -> Schedule (calendar day + time, browser timezone) -> "Lên lịch".
Prints the video id. Safari must be visible (not minimised) for dialogs to open.
"""
import argparse, base64, json, os, re, subprocess, sys, tempfile, time, datetime
HERE = os.path.dirname(os.path.abspath(__file__))
RUN = os.path.join(HERE, "studio_run.sh")

def js(body):
    return subprocess.run([RUN, body], capture_output=True, text=True).stdout.strip()
def raw(path):
    return subprocess.run(["osascript", "-e", f'tell application "Safari" to do JavaScript (read POSIX file "{path}" as «class utf8») in current tab of window 1'], capture_output=True, text=True).stdout.strip()
def osa(*lines):
    subprocess.run(["osascript"] + sum([["-e", l] for l in lines], []), capture_output=True)
def wait(s): time.sleep(s)

def main():
    a = argparse.ArgumentParser()
    a.add_argument("--channel", required=True); a.add_argument("--file", required=True); a.add_argument("--title", required=True)
    a.add_argument("--desc-file", required=True); a.add_argument("--tags", default=""); a.add_argument("--date", default=""); a.add_argument("--public", action="store_true", help="publish immediately (Công khai) instead of scheduling"); a.add_argument("--time", default="21:00")
    a.add_argument("--thumb"); a.add_argument("--authuser", default="", help="Google account index in Safari (?authuser=N) when several accounts are signed in")
    a.add_argument("--prepare-only", action="store_true", help="stop at Visibility for manual schedule verification")
    o = a.parse_args()
    au = f"?authuser={o.authuser}" if o.authuser else ""
    osa('tell application "Safari" to activate', 'delay 1', 'tell application "Safari" to set miniaturized of window 1 to false',
        f'tell application "Safari" to set URL of current tab of window 1 to "https://studio.youtube.com/{au}"')
    wait(14)
    ch = js('return (window.ytcfg&&ytcfg.data_)?ytcfg.data_.CHANNEL_ID:"none";')
    if ch != o.channel:
        osa(f'tell application "Safari" to set URL of current tab of window 1 to "https://studio.youtube.com/channel/{o.channel}{au}"'); wait(14)
        ch = js('return (window.ytcfg&&ytcfg.data_)?ytcfg.data_.CHANNEL_ID:"none";')
    if ch != o.channel: sys.exit(f"wrong channel: {ch}")
    if js('return document.visibilityState;') != "visible": sys.exit("Safari window is hidden; bring it to front")
    for _ in range(15):  # Studio can load slowly; wait for the upload button
        if js('return (all(document,"ytcp-icon-button#upload-icon").length||all(document,"ytcp-button, button").some(x=>/^Tải video lên$/.test(x.innerText.trim())))?"y":"n";') == "y": break
        wait(2)
    print(js('const b=all(document,"ytcp-icon-button#upload-icon").concat(all(document,"ytcp-button, button").filter(x=>/^Tải video lên$/.test(x.innerText.trim()))); if(!b.length) return "no upload button"; fire(b[0]); return "dialog";')); wait(4)
    data = open(o.file, "rb").read(); n = 4 * 1024 * 1024; tmp = tempfile.mkdtemp()
    js('window.__vu=[]; return "reset";'); k = 0
    for i in range(0, len(data), n):
        p = os.path.join(tmp, f"c{k:03d}.js")
        open(p, "w").write('(()=>{const b=atob("' + base64.b64encode(data[i:i+n]).decode() + '");const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);window.__vu[' + str(k) + ']=u;return "ok";})()')
        raw(p); os.remove(p); k += 1  # drop each 4 MB chunk once sent (left-over chunks filled ~2 GB of temp by 02/11/2026)
    os.rmdir(tmp)
    name = os.path.basename(o.file)
    print(js(f'''if(ytcfg.data_.CHANNEL_ID!=="{o.channel}") return "WRONG"; const parts=window.__vu; if(parts.length!=={k}||parts.some(p=>!p)) return "missing";
      const f=new File(parts,{json.dumps(name)},{{type:"video/mp4"}}); const inp=all(document,"ytcp-uploads-file-picker input[type=file]")[0];
      const dt=new DataTransfer(); dt.items.add(f); inp.files=dt.files; inp.dispatchEvent(new Event("change",{{bubbles:true,composed:true}})); return "file "+f.size;''')); wait(12)
    desc = open(o.desc_file).read().strip()
    print(js(f'''const d=all(document,"ytcp-uploads-dialog")[0]; const bx=all(d,"#textbox[contenteditable=true]");
      const put=(el,t)=>{{el.focus();document.execCommand("selectAll",false,null);document.execCommand("insertText",false,t);el.dispatchEvent(new Event("input",{{bubbles:true,composed:true}}));}};
      put(bx[0],{json.dumps(o.title)}); put(bx[1],{json.dumps(desc)}); return "title "+bx[0].innerText.length;'''))
    if o.thumb:
        b64 = base64.b64encode(open(o.thumb, "rb").read()).decode()
        print(js(f'''const d=all(document,"ytcp-uploads-dialog")[0]; const inp=all(d,"input[type=file]").find(i=>i.id==="file-loader"); if(!inp) return "no thumb input";
          const b=atob("{b64}"); const u=new Uint8Array(b.length); for(let i=0;i<b.length;i++) u[i]=b.charCodeAt(i);
          const dt=new DataTransfer(); dt.items.add(new File([u],"thumb.jpg",{{type:"image/jpeg"}})); inp.files=dt.files; inp.dispatchEvent(new Event("change",{{bubbles:true,composed:true}})); return "thumb";''')); wait(4)
    js('const d=all(document,"ytcp-uploads-dialog")[0]; const t=all(d,"ytcp-button#toggle-button")[0]; fire(all(t,"button")[0]||t); return "more";'); wait(2)
    if o.tags:
        js(f'''const d=all(document,"ytcp-uploads-dialog")[0]; const inp=all(d,"#tags-container #text-input")[0]; if(!inp) return "no tags"; inp.focus(); inp.value={json.dumps(o.tags.rstrip(",")+",")};
          inp.dispatchEvent(new Event("input",{{bubbles:true,composed:true}})); inp.dispatchEvent(new KeyboardEvent("keydown",{{key:"Enter",keyCode:13,bubbles:true,composed:true}})); return "tags";''')
    js('const d=all(document,"ytcp-uploads-dialog")[0]; const r=all(d,"tp-yt-paper-radio-button[name=VIDEO_MADE_FOR_KIDS_NOT_MFK]")[0]; if(r&&r.getAttribute("aria-checked")!=="true") fire(all(r,"#radioContainer")[0]||r); return "nmfk";'); wait(1)  # channel default may be unset
    print(js('const d=all(document,"ytcp-uploads-dialog")[0]; const r=all(d,"tp-yt-paper-radio-button[name=VIDEO_HAS_ALTERED_CONTENT_YES]")[0]; if(r) fire(all(r,"#radioContainer, div")[0]||r); return JSON.stringify(all(d,"tp-yt-paper-radio-button").map(r=>r.getAttribute("name")+"="+r.getAttribute("aria-checked")));'))
    for _ in range(3):
        js('const d=all(document,"ytcp-uploads-dialog")[0]; const b=all(d,"ytcp-button#next-button")[0]; fire(all(b,"button")[0]||b); return "next";'); wait(2.5)
    if o.prepare_only:
        print("READY: upload dialog at Visibility; schedule manually in Safari")
        return
    if o.public:
        print(js('const d=all(document,"ytcp-uploads-dialog")[0]; const r=all(d,"tp-yt-paper-radio-button[name=PUBLIC]")[0]; if(!r) return "no public radio"; fire(all(r,"#radioContainer")[0]||r); return "public="+r.getAttribute("aria-checked");')); wait(2)
    else:
        js('const d=all(document,"ytcp-uploads-dialog")[0]; fire(all(d,"ytcp-icon-button#second-container-expand-button")[0]); return "sched";'); wait(2)
        dt = datetime.date.fromisoformat(o.date)
        js('const d=all(document,"ytcp-uploads-dialog")[0]; const t=all(d,"ytcp-text-dropdown-trigger#datepicker-trigger")[0]; fire(all(t,"ytcp-dropdown-trigger")[0]||t); return "picker";'); wait(2)
        print(js(f'''const p=all(document,"ytcp-date-picker").filter(e=>e.offsetParent!==null)[0]; const m=all(p,".calendar-month").find(m=>/THG {dt.month} {dt.year}/.test(m.innerText));
          if(!m) return "month not found"; const day=all(m,".calendar-day").find(x=>x.innerText.trim()==="{dt.day}"); fire(day); return "day";''')); wait(2)
        js(f'''const d=all(document,"ytcp-uploads-dialog")[0]; const sc=all(d,"ytcp-visibility-scheduler")[0]; const ti=all(sc,"input").find(i=>/:/.test(i.value));
          ti.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set.call(ti,"{o.time}"); ti.dispatchEvent(new Event("input",{{bubbles:true,composed:true}})); return "t";'''); wait(1.5)
        js('const d=all(document,"ytcp-uploads-dialog")[0]; const sc=all(d,"ytcp-visibility-scheduler")[0]; const ti=all(sc,"input").find(i=>/:/.test(i.value)); ti.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",keyCode:13,bubbles:true,composed:true})); ti.dispatchEvent(new Event("change",{bubbles:true,composed:true})); ti.blur(); return "enter";'); wait(1.5)
        print(js('const d=all(document,"ytcp-uploads-dialog")[0]; const sc=all(d,"ytcp-visibility-scheduler")[0]; return sc.innerText.replace(/\\s+/g," ").slice(0,40)+" "+all(sc,"input").map(i=>i.value).join(",");'))
    vid = js('const d=all(document,"ytcp-uploads-dialog")[0]; const h=all(d,"a").map(a=>a.href).find(h=>/youtu\\.be\\/|\\/shorts\\//.test(h))||""; const m=h.match(/(?:youtu\\.be\\/|shorts\\/)([\\w-]{11})/); return m?m[1]:"?";')
    print("VIDEO_ID", vid)
    # Wait for YouTube's checks to finish; clicking early opens a "still checking" warning dialog
    for _ in range(120):
        lab = js('const d=all(document,"ytcp-uploads-dialog")[0]; return all(d,".progress-label").map(e=>e.innerText.trim()).join(";");') or ""
        if "Đã kiểm tra xong" in lab or "Không phát hiện" in lab: break
        if "phát hiện" in lab and "Không" not in lab: sys.exit(f"checks found an issue: {lab}")
        wait(5)
    print("checks:", lab)
    if "Đã kiểm tra xong" not in lab and "Không phát hiện" not in lab: sys.exit("checks not finished; video saved private, schedule not confirmed")
    js(f'if(ytcfg.data_.CHANNEL_ID!=="{o.channel}") return "WRONG"; const d=all(document,"ytcp-uploads-dialog")[0]; const b=all(d,"ytcp-button#done-button")[0]; fire(all(b,"button")[0]||b); return "done";'); wait(6)
    res = js('return document.body.innerText.replace(/\\s+/g," ").match(/(youtu\\.be\\/[\\w-]{11}).{0,40}|Đã lên lịch cho video.{0,80}/g);')
    print(res)
    print(("published" if o.public else "scheduled")+"; VIDEO_ID", vid)
    js('const d=all(document,"ytcp-uploads-dialog, tp-yt-paper-dialog").filter(e=>e.offsetParent!==null).pop(); const b=d&&all(d,"ytcp-button, ytcp-icon-button").find(x=>/Đóng|close/i.test(x.innerText+x.getAttribute("aria-label"))); if(b) fire(b); return "closed";')

if __name__ == "__main__":
    main()
