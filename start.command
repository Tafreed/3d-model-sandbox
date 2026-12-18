#!/bin/bash
# Double-click to open Jorhat Airport in 3D in Safari. Everything runs from this folder; no internet or sign-in needed.
# Close this Terminal window (or press Ctrl+C) to stop it.
cd "$(dirname "$0")" || exit 1
PORT=8807
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
open -a Safari "http://127.0.0.1:$PORT/index.html"
echo "Jorhat Airport in 3D is running at http://127.0.0.1:$PORT/index.html"
echo "Close this window or press Ctrl+C to stop."
wait $SERVER
