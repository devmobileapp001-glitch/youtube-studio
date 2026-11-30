#!/usr/bin/env python3
"""Set a thumbnail-only A/B test on a YouTube Studio video in Safari (2-3 images).

Usage:
  python3 scripts/safari/studio_ab_test.py --channel UC... --authuser 3 --video <id> img1.jpg img2.jpg [img3.jpg]

Opens /video/<id>/edit, checks ytcfg CHANNEL_ID, clicks "Thử nghiệm A/B", picks "Chỉ hình thu nhỏ",
pushes each image into the dialog's file inputs (base64 -> File -> DataTransfer -> change),
clicks "Thiết lập thử nghiệm" (#set-test-button), saves the video (ytcp-button#save) and prints
video.videoCreatorExperiment. Safari must be visible (not minimised). Images: JPG, <= 2 MB, 16:9.
"""
import argparse, base64, json, os, sys, tempfile, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from studio_upload import js, raw, osa, wait

DLG = 'const dl=all(document,"ytcp-dialog").filter(e=>e.offsetParent!==null&&/Thử nghiệm A\\/B/.test(e.innerText))[0];'

def main():
    a = argparse.ArgumentParser()
    a.add_argument("--channel", required=True); a.add_argument("--authuser", default="")
    a.add_argument("--video", required=True); a.add_argument("images", nargs="+")
    a.add_argument("--replace", action="store_true", help="confirm replacing an existing A/B test")
    o = a.parse_args()
    if not 2 <= len(o.images) <= 3: sys.exit("need 2 or 3 images")
    au = f"?authuser={o.authuser}" if o.authuser else ""
    osa('tell application "Safari" to activate', 'delay 1', 'tell application "Safari" to set miniaturized of window 1 to false',
        f'tell application "Safari" to set URL of current tab of window 1 to "https://studio.youtube.com/video/{o.video}/edit{au}"')
    wait(16)
    ch = js('return (window.ytcfg&&ytcfg.data_)?ytcfg.data_.CHANNEL_ID:"none";')
    if ch != o.channel: sys.exit(f"wrong channel: {ch}")
    print(js('const b=all(document,"ytcp-button#ab-test-button")[0]; if(!b) return "no ab button"; if(b.hasAttribute("disabled")) return "ab disabled"; fire(all(b,"button")[0]||b); return "ab open";')); wait(4)
    # a video that already has a test asks "Bắt đầu một thử nghiệm mới?" first; --replace confirms it
    if o.replace:
        print(js('const d=all(document,"tp-yt-paper-dialog, ytcp-dialog").filter(e=>e.offsetParent!==null&&/thử nghiệm mới/.test(e.innerText)).pop(); if(!d) return "no replace prompt"; const b=all(d,"ytcp-button#confirm-button")[0]; fire(all(b,"button")[0]||b); return "replace confirmed";')); wait(10)
    print(js(DLG + 'if(!dl) return "no dialog"; const c=all(dl,"*").filter(e=>e.children.length<3&&/^Chỉ hình thu nhỏ$/.test((e.innerText||"").trim())); if(!c.length) return "no chip"; fire(c[c.length-1]); return "thumb-only";')); wait(2)
    tmp = tempfile.mkdtemp()
    for i, img in enumerate(o.images):
        b64 = base64.b64encode(open(img, "rb").read()).decode()
        p = os.path.join(tmp, f"ab{i}.js")
        open(p, "w").write('(()=>{' + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "studio_lib.js")).read() + '\n'
            + DLG + f'if(!dl) return "no dialog"; const inp=all(dl,"input[type=file]")[{i}]; if(!inp) return "no input {i}";'
            + f'const b=atob("{b64}"); const u=new Uint8Array(b.length); for(let k=0;k<b.length;k++) u[k]=b.charCodeAt(k);'
            + f'const dt=new DataTransfer(); dt.items.add(new File([u],"thumb{i+1}.jpg",{{type:"image/jpeg"}})); inp.files=dt.files;'
            + 'inp.dispatchEvent(new Event("change",{bubbles:true,composed:true})); return "img ' + str(i + 1) + '";})()')
        print(raw(p)); wait(5)
    # wait until every image has finished uploading (set button stays disabled until then)
    for _ in range(36):
        st = js(DLG + 'if(!dl) return "no dialog"; const b=all(dl,"ytcp-button#set-test-button")[0]||all(dl,"ytcp-button").find(x=>/Thiết lập thử nghiệm/.test(x.innerText)); return (/Đang tải lên/.test(dl.innerText)?"uploading":"ready")+(b&&b.hasAttribute("disabled")?":disabled":":enabled");') or ""
        if st == "ready:enabled" or st == "no dialog": break
        wait(5)
    print(js(DLG + 'return dl.innerText.replace(/\\s+/g," ").slice(0,300)+" | imgs="+all(dl,"img").filter(i=>/^blob:|^data:|ytimg/.test(i.src)).length;'))
    print(js(f'if(ytcfg.data_.CHANNEL_ID!=="{o.channel}") return "WRONG";' + DLG + 'const b=all(dl,"ytcp-button#set-test-button")[0]||all(dl,"ytcp-button").find(x=>/Thiết lập thử nghiệm/.test(x.innerText)); if(!b) return "no set button"; if(b.hasAttribute("disabled")) return "set disabled"; fire(all(b,"button")[0]||b); return "set";')); wait(4)
    print(js(f'if(ytcfg.data_.CHANNEL_ID!=="{o.channel}") return "WRONG"; const s=all(document,"ytcp-button#save")[0]; if(!s) return "no save"; if(s.hasAttribute("disabled")) return "save disabled"; fire(all(s,"button")[0]||s); return "saved";')); wait(8)
    osa(f'tell application "Safari" to set URL of current tab of window 1 to "https://studio.youtube.com/video/{o.video}/edit{au}"'); wait(16)
    print("EXPERIMENT", js('const s=document.querySelector("ytcp-video-details-section"); return s?JSON.stringify(s.video.videoCreatorExperiment||null):"not loaded";'))

if __name__ == "__main__":
    main()
