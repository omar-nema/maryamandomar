"""Serve this folder locally, always sending the latest files (no stale cache).

    python3 serve.py          # http://localhost:8000
    python3 serve.py 8080     # another port
"""
import functools
import http.server
import os
import sys


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
here = os.path.dirname(os.path.abspath(__file__))
handler = functools.partial(NoCacheHandler, directory=here)
with http.server.ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
    print(f"Serving on http://localhost:{port}")
    server.serve_forever()
