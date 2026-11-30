#!/bin/zsh
# Change the scheduled publish date of an already-scheduled video (time stays as set, e.g. 21:00).
# usage: studio_reschedule.sh <channel_id> <authuser> <video_id> <YYYY-MM-DD>
set -e
CH=$1; AU=$2; VID=$3; D=$4
Y=${D[1,4]}; M=$((10#${D[6,7]})); DAY=$((10#${D[9,10]}))
cd "$(dirname "$0")"
osascript -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$VID/edit?authuser=$AU\""; sleep 16
./studio_run.sh "if(ytcfg.data_.CHANNEL_ID!==\"$CH\") return \"WRONG\"; const v=all(document,\"ytcp-video-metadata-visibility\")[0]; fire(all(v,\"#container\")[0]); return \"vis\""; sleep 3
./studio_run.sh 'const t=all(document,"ytcp-text-dropdown-trigger#datepicker-trigger").filter(e=>e.offsetParent!==null)[0]; fire(all(t,"ytcp-dropdown-trigger")[0]||t); return "picker"'; sleep 2
./studio_run.sh "const p=all(document,\"ytcp-date-picker\").filter(e=>e.offsetParent!==null)[0]; const m=all(p,\".calendar-month\").find(m=>/THG $M $Y/.test(m.innerText)); if(!m) return \"month not found\"; const day=all(m,\".calendar-day\").find(x=>x.innerText.trim()===\"$DAY\"); fire(day); return \"day\""; sleep 2
./studio_run.sh 'const b=all(document,"ytcp-button#save-button").filter(e=>e.offsetParent!==null)[0]; fire(all(b,"button")[0]||b); return "done"'; sleep 3
./studio_run.sh "if(ytcfg.data_.CHANNEL_ID!==\"$CH\") return \"WRONG\"; const s=all(document,\"ytcp-button#save\")[0]; if(s.hasAttribute(\"disabled\")) return \"save disabled\"; fire(all(s,\"button\")[0]||s); return \"saved\""; sleep 8
osascript -e "tell application \"Safari\" to set URL of current tab of window 1 to \"https://studio.youtube.com/video/$VID/edit?authuser=$AU\""; sleep 16
./studio_run.sh 'const v=all(document,"ytcp-video-details-section")[0].video; const s=v.scheduledPublishingDetails.scheduledPublishings[0]; return v.title+" | "+new Date(s.scheduledTimeSeconds*1000).toString()+" | "+s.status+" | "+v.ageRestriction'
