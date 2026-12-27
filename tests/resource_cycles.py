"""Track live WebGL allocations across repeated route changes, without a production debug API."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import sys

class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = sys.argv[1] if len(sys.argv) > 1 else 'web'
with ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=root)) as server, sync_playwright() as w:
    Thread(target=server.serve_forever, daemon=True).start()
    browser = w.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport=dict(width=980, height=640))
    page.add_init_script("""
      const gl = WebGL2RenderingContext.prototype
      window.allocations = {}
      for (const kind of ['Buffer','Texture','Program','VertexArray','Framebuffer']) {
        allocations[kind] = 0
        const owned = new WeakSet()
        for (const op of ['create','delete']) {
          const fn = gl[op + kind]
          gl[op + kind] = function(...args) {
            const result = fn.apply(this, args)
            if (op === 'create' && result) {
              owned.add(result)
              allocations[kind]++
            } else if (op === 'delete' && owned.delete(args[0])) allocations[kind]--
            return result
          }
        }
      }
    """)
    page.goto(f'http://127.0.0.1:{server.server_port}/library.html#23a/map/1')
    page.wait_for_selector('#world canvas')
    page.wait_for_timeout(900)
    samples = []
    for i in range(30):
        route = ['22a', '31a', '23a'][i % 3]
        page.evaluate("""key => {
          window.previous = document.querySelector('#world')
          location.hash = key + '/map/1'
        }""", route)
        page.wait_for_function("previous !== document.querySelector('#world') && !!document.querySelector('#world canvas')")
        for mode in ('fine', 'smooth'):
            page.locator('.modelQuality button').nth(int(mode == 'fine')).click()
            page.wait_for_function("() => new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))")
        if i % 3 == 2:
            samples.append(page.evaluate('allocations'))
            print(i+1, samples[-1], flush=True)
    browser.close()
    server.shutdown()
    for key in samples[0]:
        assert samples[-1][key] <= max(row[key] for row in samples[1:4]), (key, samples)
