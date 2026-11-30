#!/bin/zsh
# studio_related.sh <short_id> "<tiêu đề video dài>" [authuser] — gắn "Video có liên quan" cho Short rồi Lưu, mở lại kiểm tra
id=$1; title=$2; au=${3:-1}; R=${0:a:h}/studio_run.sh
osascript -e 'tell application "Safari" to activate' -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$id/edit?authuser=$au\""; sleep 18
cur=$($R 'const t=all(document,"#linked-video-editor-link")[0]; return t?t.innerText.replace(/\s+/g," "):"nolink";')
case "$cur" in *"$title"*) echo "$id already: $cur"; exit 0;; esac
$R 'const t=all(document,"#linked-video-editor-link")[0]; fire(all(t,"ytcp-dropdown-trigger")[0]||t); return "open";' >/dev/null; sleep 4
T=$(mktemp); printf '%s' "$title" > $T
$R "const want=$(python3 -c 'import json,sys;print(json.dumps(open(sys.argv[1]).read()))' $T); const d=all(document,'ytcp-video-pick-dialog')[0]; const c=all(d,'ytcp-entity-card').find(e=>e.getBoundingClientRect().width>0&&(e.innerText||'').includes(want)); if(!c) return 'not found'; fire(c); return 'picked';"; rm -f $T; sleep 3
$R 'const s=all(document,"ytcp-button#save")[0]; if(s.hasAttribute("disabled")) return "save disabled"; fire(all(s,"button")[0]||s); return "saved";'; sleep 6
osascript -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$id/edit?authuser=$au\""; sleep 16
echo "$id -> $($R 'return all(document,"#linked-video-editor-link")[0].innerText.replace(/\s+/g," ");')"
