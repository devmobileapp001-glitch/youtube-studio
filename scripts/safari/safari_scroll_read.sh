#!/bin/zsh
# Dùng: safari_scroll_read.sh <url> <file JS> [số lần cuộn]
url=$1; js=$(cat $2); n=${3:-4}
osascript - "$url" "$js" "$n" <<'AS'
on run argv
  tell application "Safari"
    set URL of current tab of front window to item 1 of argv
    delay 7
    repeat (item 3 of argv as number) times
      do JavaScript "window.scrollTo(0, document.documentElement.scrollHeight)" in current tab of front window
      delay 2.5
    end repeat
    return do JavaScript (item 2 of argv) in current tab of front window
  end tell
end run
AS
