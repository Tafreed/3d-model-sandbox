#!/bin/bash
# Double-click to open Estadio Santiago Bernabéu (Real Madrid) in 3D in your browser.
# Everything runs locally from this folder; no internet connection or sign-in required.
cd "$(dirname "$0")" || exit 1
PORT=8798
while lsof -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
python3 -m http.server "$PORT" --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
sleep 1
open "http://127.0.0.1:$PORT/index.html"
echo "Estadio Santiago Bernabéu (Real Madrid) in 3D is running at http://127.0.0.1:$PORT/index.html"
echo "Close this window or press Ctrl+C to stop."
wait $SERVER
