"""Serve only atlas assets, never the raw audit cache."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit, unquote
import argparse

ROOT = Path(__file__).resolve().parent


def has_local_atlas():
    cache = ROOT / '.local-ck3' / 'atlas.json.gz'
    return cache.resolve() == cache and cache.is_file()


def start_page(force_ck3=False):
    return '?mode=ck3&date=1066-09-15&lang=zh' if force_ck3 or has_local_atlas() else ''


class AtlasServer(ThreadingHTTPServer):
    # A fresh page requests many ES modules from the same loopback address.
    request_queue_size = 32


class AtlasHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      '.js': 'text/javascript', '.geojson': 'application/geo+json'}

    def translate_path(self, path):
        name = unquote(urlsplit(path).path).lstrip('/') or 'index.html'
        # One private resource for loopback browsing. Never serve the import
        # directory, reports, game files or a symlink to another location.
        if name == 'local/atlas.json.gz':
            cache = ROOT / '.local-ck3' / 'atlas.json.gz'
            host = self.headers.get('Host', '').split(':')[0].lower()
            if (host in {'localhost', '127.0.0.1'} and self.client_address[0] == '127.0.0.1'
                    and has_local_atlas()
                    and self.headers.get('Sec-Fetch-Site', 'none') in {'same-origin', 'none'}):
                return str(cache)
            return str(ROOT / '__missing__')
        target = (ROOT / name).resolve()
        if target.parent == ROOT and target.name in {'index.html','LICENSE','ATTRIBUTION.md'}:
            return str(target)
        if target.is_file() and any(target.is_relative_to(ROOT / folder) for folder in ['src','data']):
            return str(target)
        return str(ROOT / '__missing__')

    def end_headers(self):
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        super().end_headers()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=8080)
    opening = parser.add_mutually_exclusive_group()
    opening.add_argument('--open', action='store_true', help='Open the atlas, using CK3 when a local cache exists')
    opening.add_argument('--open-ck3', action='store_true', help='Open the local bookmark in your browser')
    args = parser.parse_args()
    with AtlasServer(('127.0.0.1', args.port), AtlasHandler) as http:
        url = f'http://127.0.0.1:{http.server_port}/'
        if args.open or args.open_ck3:
            import webbrowser
            url += start_page(args.open_ck3)
            webbrowser.open(url)
        print(url, flush=True)
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            pass
