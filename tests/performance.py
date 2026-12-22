"""Local Chrome benchmark. Pass web directories in the desired comparison order."""
import argparse
import json
import math
import statistics
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument('roots', nargs='*', default=['web'])
parser.add_argument('--runs', type=int, default=5)
parser.add_argument('--delay', type=int, default=120)
parser.add_argument('--dwell', type=int, default=1200)
args = parser.parse_args()


class Server(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.endswith('.js'):
            time.sleep(args.delay / 1000)
        super().do_GET()


def measure(browser, base):
    page = browser.new_page(viewport=dict(width=1440, height=900))
    page.goto(base + 'library.html', wait_until='commit')
    page.wait_for_selector('a.product[href="#23a"]', state='attached')
    row = dict(home=round(page.evaluate('performance.now()')))
    page.wait_for_timeout(args.dwell)
    for name in ('first', 'repeat'):
        row[name] = page.evaluate("""async () => {
          const t = performance.now()
          document.querySelector('a.product[href="#23a"]').click()
          while (!document.querySelector('#world canvas')) {
            if (performance.now()-t > 20000) throw Error('Missing canvas')
            await new Promise(requestAnimationFrame)
          }
          await new Promise(requestAnimationFrame)
          return Math.round(performance.now()-t)
        }""")
        if name == 'first':
            page.evaluate("location.hash='all'")
            page.wait_for_selector('a.product[href="#23a"]', state='attached')
    page.close()
    page = browser.new_page(viewport=dict(width=1440, height=900))
    page.goto(base + 'library.html#23a/map/1', wait_until='commit')
    page.wait_for_selector('#world canvas')
    row['direct'] = round(page.evaluate('performance.now()'))
    timings = page.evaluate("""() => performance.getEntriesByType('resource')
        .filter(e => e.name.includes('/process/') && e.name.endsWith('.js'))
        .map(e => [e.name.split('/').pop(), Math.round(e.startTime), Math.round(e.responseEnd)])""")
    page.close()
    return row, timings


with sync_playwright() as w:
    browser = w.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    for root in args.roots:
        assert (Path(root) / 'library.html').is_file()
        with Server(('127.0.0.1', 0), partial(Handler, directory=root)) as server:
            Thread(target=server.serve_forever, daemon=True).start()
            rows = []
            for _ in range(args.runs):
                row, timing = measure(browser, f'http://127.0.0.1:{server.server_port}/')
                rows.append(row)
            server.shutdown()
            values = {key: sorted(row[key] for row in rows) for key in rows[0]}
            print(json.dumps(dict(root=root, rows=rows, lastDirectRequests=timing,
                median={k: statistics.median(v) for k,v in values.items()},
                p95={k: v[math.ceil(len(v)*.95)-1] for k,v in values.items()})), flush=True)
    browser.close()
