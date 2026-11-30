#!/bin/zsh
# Dùng: studio_run.sh '<thân JS, dùng được all() và fire()>'  — chạy trong tab Safari hiện tại
D=${0:a:h}; T=$(mktemp -t studio); { printf '(() => { try {\n'; cat $D/studio_lib.js; printf '%s\n' "$1"; printf '} catch(e) { return "ERR " + e; } })()\n'; } > $T
osascript -e "tell application \"Safari\" to activate" -e "delay 0.5" -e "tell application \"Safari\" to do JavaScript (read POSIX file \"$T\" as «class utf8») in current tab of front window"; rm -f $T
