#!/bin/zsh
# studio_endscreen.sh <video_id> [authuser] [tên playlist] — kênh After AI: mẫu "1 video, 1 danh sách phát, 1 đăng ký", chọn playlist, Lưu, mở lại kiểm tra
id=$1; au=${2:-1}; pl=${3:-After AI: Animated Short Films}; R=${0:a:h}/studio_run.sh
osascript -e 'tell application "Safari" to activate' -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$id/edit?authuser=$au\""; sleep 18
$R 'const t=all(document,"#endscreen-editor-link")[0]; fire(all(t,"ytcp-dropdown-trigger")[0]||t); return "open";' >/dev/null; sleep 10
n=$($R 'return all(document,"ytve-endscreen-row").filter(e=>e.getBoundingClientRect().width>0).length;')
if [ "${n%.0}" != "0" ]; then echo "$id already has ${n%.0} elements"; exit 0; fi
$R 'const els=all(document,"*").filter(e=>e.getBoundingClientRect().width>0&&e.children.length<4&&/^1 video, 1 danh sách phát, 1 đăng ký$/.test((e.innerText||"").trim())); let c=els[0]; if(!c) return "notpl"; for(let i=0;i<4;i++){ if(c.hasAttribute&&(c.hasAttribute("tabindex")||/TEMPLATE|ITEM|BUTTON/.test(c.tagName))) break; c=c.parentElement||c.getRootNode().host;} fire(c); return "tpl";'; sleep 4
$R 'const els=all(document,"*").filter(e=>e.getBoundingClientRect().width>0&&e.children.length<3&&/^Danh sách phát: \.\.\.$/.test((e.innerText||"").trim())); if(els[0]) fire(els[0]); return "pl-el";' >/dev/null; sleep 3
$R 'const p=all(document,"ytve-options-panel-entity-item#playlist-select")[0]; if(!p) return "nopanel"; fire(all(p,"ytcp-dropdown-trigger")[0]||p); return "picker";'; sleep 4
$R "const c=all(document,'ytcp-entity-card').find(e=>e.getBoundingClientRect().width>0&&(e.innerText||'').includes('$pl')); if(!c) return 'noplaylist'; fire(c); return 'picked';"; sleep 3
$R 'if(/Vui lòng chọn/.test(document.body.innerText)) return "MISSING PLAYLIST"; const b=all(document,"ytcp-button#save-button").find(x=>x.getBoundingClientRect().width>0); if(!b||b.hasAttribute("disabled")) return "no save"; fire(all(b,"button")[0]||b); return "saved";'; sleep 8
osascript -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$id/edit?authuser=$au\""; sleep 16
$R 'const t=all(document,"#endscreen-editor-link")[0]; fire(all(t,"ytcp-dropdown-trigger")[0]||t); return "open";' >/dev/null; sleep 10
echo "$id -> $($R 'const rows=all(document,"ytve-endscreen-row").filter(e=>e.getBoundingClientRect().width>0); return rows.length+" : "+rows.map(r=>r.innerText.replace(/\s+/g," ").slice(0,30)).join(" | ");')"
