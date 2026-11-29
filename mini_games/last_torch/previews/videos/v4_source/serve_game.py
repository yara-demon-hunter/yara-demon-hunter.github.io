#!/usr/bin/env python3
"""Servidor do jogo para gravar o trailer v4: entrega last_torch.html sem front matter do Jekyll e sem o include de analytics.
    python3 serve_game.py [porta]      # padrao 18911
"""
import re, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

GAME = Path(__file__).resolve().parents[3]

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path.split('?')[0] in ('/', '/index.html'):
            html = (GAME / 'last_torch.html').read_text(encoding='utf-8')
            html = re.sub(r'\A---\n.*?\n---\n', '', html, flags=re.S)
            html = re.sub(r'^[ \t]*\{% include head-resources\.html %\}\n', '', html, flags=re.M)
            body = html.encode()
            self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', 'no-store'); self.end_headers()
            self.wfile.write(body); return
        super().do_GET()
    def log_message(self, *a): pass

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 18911
    ThreadingHTTPServer(('127.0.0.1', port), partial(Handler, directory=str(GAME))).serve_forever()
