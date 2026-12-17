#!/usr/bin/env python3
"""Render the 4 screenshots from the real game in headless Chromium."""
import functools, http.server, pathlib, subprocess, sys, threading
ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = [
    ("1-the-eclipse-is-a-door.png", "1"),
    ("2-totality-recovery.png", "2"),
    ("3-warden-almanac.png", "3"),
    ("4-unseen-results.png", "4"),
]
def chromium():
    hits = sorted(pathlib.Path.home().glob(
        ".cache/ms-playwright/chromium_headless_shell-*/chrome-linux/headless_shell"))
    hits += sorted(pathlib.Path.home().glob(
        ".cache/ms-playwright/chromium-*/chrome-linux/chrome"))
    if not hits:
        sys.exit("no playwright chromium found")
    return str(hits[-1])
handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
threading.Thread(target=server.serve_forever, daemon=True).start()
port = server.server_address[1]
for name, shot in SHOTS:
    url = f"http://127.0.0.1:{port}/game/index.html?shot={shot}"
    subprocess.run([chromium(), "--headless", "--disable-gpu", "--no-sandbox",
                    "--window-size=1024,640", "--hide-scrollbars",
                    f"--screenshot={ROOT / 'screenshots' / name}", url],
                   check=True, capture_output=True)
    print(name, (ROOT / "screenshots" / name).stat().st_size)
