"""Serve The Rabbit Hole to phones on the same Wi-Fi (copied from flat-earth).

    python tools/serve.py [port] [folder]   (default 8832, the game folder; the 2D build uses 8822)

Pass a folder (e.g. dist) to serve a frozen copy made by tools/publish.py.

Listens on every network interface (so a phone on the same Wi-Fi can open it),
turns browser caching off (a reload on the phone always picks up edits) and
prints the address to type on the phone. Each request is logged, so you can see
when the phone connects. The shared port-8800 server only listens on this PC.
"""
import functools
import http.server
import os
import socket
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8832
ROOT = os.path.abspath(sys.argv[2]) if len(sys.argv) > 2 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class NoCache(http.server.SimpleHTTPRequestHandler):
    # Windows can map .js to text/plain from the registry; be explicit.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript',
        '.mjs': 'text/javascript',
        '.json': 'application/json',
    }

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(('10.255.255.255', 1))  # sends nothing; just picks the outgoing interface
        return s.getsockname()[0]
    except OSError:
        return '127.0.0.1'
    finally:
        s.close()


if __name__ == '__main__':
    handler = functools.partial(NoCache, directory=ROOT)
    server = http.server.ThreadingHTTPServer(('0.0.0.0', PORT), handler)
    print(f'The Rabbit Hole 3D on this PC: http://localhost:{PORT}/', flush=True)
    print(f'On a phone (same Wi-Fi): http://{lan_ip()}:{PORT}/', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
