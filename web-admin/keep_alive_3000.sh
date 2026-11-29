#!/data/data/com.termux/files/usr/bin/bash
cd ~/UST-by-BAH/web-admin || exit 1
while true; do
  if ! pgrep -f "node admin-server.js" >/dev/null 2>&1; then
    setsid node admin-server.js >> ~/UST-by-BAH/web-admin/admin-3000.log 2>&1 < /dev/null &
  fi
  sleep 4
done
