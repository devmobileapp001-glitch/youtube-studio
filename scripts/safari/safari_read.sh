#!/bin/zsh
# Dùng: safari_read.sh <url> <file JS> [giây chờ]
url=$1; js=$(cat $2); wait=${3:-7}
osascript - "$url" "$js" "$wait" <<'AS'
on run argv
  tell application "Safari"
    set URL of current tab of front window to item 1 of argv
    delay (item 3 of argv as number)
    return do JavaScript (item 2 of argv) in current tab of front window
  end tell
end run
AS
