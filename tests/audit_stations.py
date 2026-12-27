"""Full catalogue check after npm run build:all. Optional --render saves review frames."""
import argparse
import base64
import json
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
audit = (root / 'tests/station-audit.js').read_text(encoding='utf8')
parser = argparse.ArgumentParser()
parser.add_argument('--render', action='store_true')
parser.add_argument('--plates', action='store_true')
parser.add_argument('--only', nargs='+')
parser.add_argument('--quality', nargs='+', choices=['smooth','fine'], default=['smooth','fine'])
args = parser.parse_args()

class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Static, directory=str(root / 'web'))) as server, sync_playwright() as w:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = w.chromium.launch(channel=None if os.getenv('CI') else 'chrome', args=['--enable-unsafe-swiftshader'])
    report = {}
    for quality in args.quality:
        out = root / 'intermediate/quality' / quality
        out.mkdir(parents=True, exist_ok=True)
        page = browser.new_page()
        page.route('**/audit.html', lambda r: r.fulfill(content_type='text/html', body='<html></html>'))
        page.goto(f'http://127.0.0.1:{server.server_port}/audit.html')
        ids = args.only or page.evaluate(audit, {})
        rows = []
        for route in ids:
            results = page.evaluate(audit, dict(id=route, quality=quality, render=args.render, plates=args.plates))
            for row in results:
                if args.render:
                    (out / (row['code'] + '.webp')).write_bytes(base64.b64decode(row.pop('preview')))
                if args.plates:
                    (out / 'plates').mkdir(exist_ok=True)
                    (out / 'plates' / (row['code'] + '.webp')).write_bytes(base64.b64decode(row.pop('plate')))
                rows.append(row)
            if (ids.index(route)+1) % 10 == 0:
                print(quality, route, len(rows), flush=True)
        page.close()
        report[quality] = rows
        (out / 'report.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding='utf8')
        print(quality, len(ids), len(rows), 'triangles', sum(r['triangles'] for r in rows))
        for field in ['animated','spread','restored']:
            print(field, [r['code'] for r in rows if not r[field]])
    browser.close()
    server.shutdown()
    for quality, rows in report.items():
        for r in rows:
            assert r['animated'] and r['spread'] and r['restored'], (quality, r)
    if 'fine' in report and 'smooth' in report:
        for a, b in zip(report['smooth'], report['fine'], strict=True):
            assert a['code'] == b['code'] and b['triangles'] > a['triangles'], (a, b)
