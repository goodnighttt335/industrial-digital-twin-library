"""Run against an isolated loopback server. Requires Playwright and Chrome."""
import os
import json
import base64
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
class LocalServer(ThreadingHTTPServer):
    request_queue_size = 128

class Static(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass

with LocalServer(('127.0.0.1',0),partial(Static,directory=str(root/'web'))) as server, sync_playwright() as w:
    Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/'
    browser=w.chromium.launch(channel=None if os.getenv('CI') else 'chrome',args=['--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport=dict(width=1366,height=768))
    p.set_default_timeout(20000 if os.getenv('CI') else 7500)
    errors=[]
    p.on('pageerror',lambda error:errors.append(str(error)))
    p.on('response',lambda response:errors.append(response.url) if response.status>=400 else None)
    # Cached HTML can reference a removed entry, or a stale entry can miss a page chunk.
    for pattern in ('**/ui/app-*.js', '**/ui/Process-*.js'):
        probe = browser.new_page(viewport=dict(width=420, height=880), is_mobile=True)
        probe.route(pattern, lambda route: route.fulfill(status=404), times=1)
        target = base + 'library.html?source=share#home'
        probe.goto(target, wait_until='commit')
        probe.wait_for_selector('img')
        assert probe.url == target, probe.url
        assert probe.evaluate("performance.getEntriesByType('navigation')[0].name.includes('_lyRetry=')")
        probe.close()
    probe = browser.new_page()
    probe.route('**/ui/app-*.js', lambda route: route.abort())
    probe.goto(base+'library.html', wait_until='commit')
    retry = probe.get_by_role('button', name='重新加载', exact=True)
    retry.wait_for()
    probe.unroute('**/ui/app-*.js')
    retry.click()
    probe.wait_for_selector('img')
    assert probe.url == base+'library.html'
    probe.close()
    # Inspect actual cold-page requests, including scripts served from browser cache.
    from urllib.parse import urlparse
    requests = []
    def record(req):
        requests.append(urlparse(req.url).path.split('/')[-1])
    p.on('request', record)
    for page in ('library.html', 'equipment.html#equipment'):
        requests.clear()
        p.goto(base+page)
        p.wait_for_selector('img')
        p.wait_for_load_state('networkidle')
        p.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.endsWith('/process/line.js'))")
        assert p.evaluate('''() => performance.getEntriesByType('resource')
            .filter(e=>(e.name.includes('/process/') || e.name.includes('/chunks/')) && e.name.endsWith('.js'))
            .every(e=>e.startTime >= performance.getEntriesByType('navigation')[0].loadEventEnd)''')
        assert not any(x == 'engine.js' or x.startswith(('dairy-','leaf-','paper-','plant-','auto-','machines-','stackMotion-','export-','GLTFLoader-')) for x in requests), requests
    # New context for each viewport so cached requests cannot hide double downloads.
    for width, folder, pixels in [(420, 'thumbs', 160), (1366, 'stations', 432)]:
        view = browser.new_page(viewport=dict(width=width, height=880), device_scale_factor=3)
        images = []
        view.on('request', lambda req: images.append(req.url) if '.webp' in req.url else None)
        view.goto(base+'library.html')
        view.wait_for_function('''width => {
          const covers = [...document.querySelectorAll('.highlights img')]
          return covers.length === 3 && covers.every(img => img.naturalWidth === width)
        }''', arg=pixels)
        assert images and all('/process/'+folder+'/' in url for url in images), images
        assert len([url for url in images if '22a-04.webp' in url]) == 1
        # Isolate late lazy-image requests from the preceding directory.
        view.close()
        view = browser.new_page(viewport=dict(width=width, height=880), device_scale_factor=3)
        images.clear()
        view.on('request', lambda req: images.append(req.url) if '.webp' in req.url else None)
        view.goto(base+'equipment.html#equipment/22')
        variant = 'cards' if width <= 768 else 'stations'
        view.wait_for_function('''([variant, size]) => [...document.images].some(
            img => img.src.includes('/process/'+variant+'/') && img.naturalWidth === size
        )''', arg=[variant, 288 if width <= 768 else 432])
        assert all('/process/'+variant+'/' in url for url in images if '/process/' in url), images
        view.close()
    mobile = browser.new_page(viewport=dict(width=420, height=880), is_mobile=True)
    scripts = []
    mobile.on('request', lambda req: scripts.append(req.url.split('/')[-1]) if ('/process/' in req.url or '/chunks/' in req.url) and req.url.endswith('.js') else None)
    mobile.goto(base+'equipment.html#equipment')
    mobile.wait_for_function("document.querySelector('.sample img')?.naturalWidth === 480")
    assert not scripts, scripts
    for path, selector in [('library.html#23a/map/1', '#world canvas'),
                           ('equipment.html#machine/23a-01', '.machineStage:not([aria-busy]) canvas')]:
        scripts.clear()
        mobile.goto(base+path)
        mobile.wait_for_selector(selector)
        assert 'line.js' in scripts and any(s.startswith('chunk-') for s in scripts), scripts
    held_line = []
    mobile.route('**/process/line.js', lambda route: held_line.append(route))
    with mobile.expect_request('**/process/line.js'):
        mobile.goto(base+'library.html#23a/map/1', wait_until='domcontentloaded')
    mobile.wait_for_selector('#world[aria-busy] .ly-reveal svg')
    assert held_line
    # Release after the previous 15-second cutoff, without clicking refresh.
    mobile.wait_for_selector('#world .ly-reveal button', timeout=14000)
    mobile.wait_for_timeout(9000)
    assert mobile.locator('#world[aria-busy] .ly-reveal button').is_visible()
    assert mobile.locator('#world [role=alert]').count() == 0
    held_line[0].continue_()
    mobile.wait_for_selector('#world:not([aria-busy]) canvas')
    assert mobile.locator('#world .st-loader').count() == 0
    mobile.close()
    cases = {'r-201': set(), '14a-01': {'dairy'}, '16a-01': {'leaf'},
             '22a-01': {'paper'}, '25a-01': {'plant'}, '36a-01': {'auto'},
             '38a-02': {'machines', 'stackMotion'}, '31a-01': {'machines'}}
    for key, expected in cases.items():
        print('Loading', key, flush=True)
        requests.clear()
        p.goto(base+'equipment.html?probe='+key+'#machine/'+key)
        p.wait_for_selector('.machineStage:not([aria-busy]) canvas', timeout=20000)
        topic_prefixes = {'dairy','leaf','paper','plant','auto','machines','stackMotion'}
        modules = [x for x in requests if x == 'line.js' or x.split('-')[0] in topic_prefixes]
        assert len(modules) == len(set(modules)), modules
        topics = {x.split('-')[0] for x in requests if x.split('-')[0] in topic_prefixes}
        print(key, sorted(topics), flush=True)
        assert topics == expected and 'engine.js' not in requests, requests
        assert ('line.js' in requests) == bool(expected)
    p.remove_listener('request', record)
    # A cold, direct fine station uses the local studio without a texture download.
    studio = browser.new_page(viewport=dict(width=390, height=844), is_mobile=True)
    studio.add_init_script("localStorage.setItem('ly27.station.quality','fine')")
    downloads = []
    studio.on('request', lambda req: downloads.append(req.url) if req.url.split('?')[0].endswith(
        ('.hdr','.exr','.png','.webp','.jpg','.ktx2')) else None)
    studio.on('pageerror',lambda error:errors.append(str(error)))
    studio.goto(base+'equipment.html#machine/25a-01')
    studio.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    studio.wait_for_selector('.modelQuality button:last-child[aria-pressed=true]')
    assert not downloads, downloads
    studio.close()
    # Complete a stale paper import after switching to a different device.
    held = []
    pattern = '**/chunks/paper-*.js'
    p.route(pattern, lambda route: held.append(route))
    with p.expect_request(pattern):
        p.goto(base+'equipment.html#machine/22a-01', wait_until='domcontentloaded')
    p.evaluate("location.hash = 'machine/r-201'")
    p.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    with p.expect_request_finished(lambda req: 'paper-' in req.url):
        held[0].continue_()
    p.unroute(pattern)
    p.wait_for_function("document.title.includes('反应釜')")
    assert p.locator('.machineStage canvas').count() == 1
    p.goto(base+'library.html#22a/map/1')
    p.wait_for_selector('#theater canvas')
    for mode in ['table','batch','sources','map']:
        p.click('[data-mode="'+mode+'"]')
        p.wait_for_selector('[data-mode="'+mode+'"].here')
    p.click('[data-fav]')
    p.click('.unified nav a:nth-child(2)')
    p.wait_for_url('**/equipment.html#equipment/22')
    p.fill('#q','碎浆')
    p.click('[data-pin="22a-01"]')
    p.wait_for_selector('[data-pin="22a-01"].saved')
    p.click('#list [data-machine="22a-01"]')
    p.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    nav=p.locator('.stationNav').bounding_box()
    dock=p.locator('.viewActions').bounding_box()
    assert nav['x']+nav['width']+8 <= dock['x']
    p.click('.cameraKey')
    p.wait_for_selector('.cameraMenu:visible')
    p.keyboard.press('ArrowDown')
    p.keyboard.press('Enter')
    assert p.locator('[data-angle="front"]').get_attribute('aria-checked')=='true'
    p.click('.panelToggle')
    p.wait_for_selector('#workDetails',state='hidden')
    p.click('.panelToggle')
    p.wait_for_selector('#workDetails')
    p.click('.lyFeedback')
    p.wait_for_selector('dialog[open] #lyContext')
    assert '水力碎浆机' in p.inner_text('#lyContext')
    p.keyboard.press('Escape')
    p.click('.stationTools .motion')
    p.click('.splitDock button')
    p.wait_for_function("parseInt(document.querySelector('.splitDock output').textContent)>=99")
    p.locator('.partTag:visible').first.click()
    selected = p.inner_text('.partNote b')
    p.click('.modelQuality button:last-child')
    p.wait_for_selector('.partNote:visible')
    assert p.inner_text('.partNote b') == selected
    assert p.locator('.machineStage canvas').count() == 1
    assert p.locator('.motion').is_disabled()
    with p.expect_download() as download:
        p.click('.stationSheet')
    offline = browser.new_page(offline=True)
    offline.set_content(download.value.path().read_text('utf8'))
    assert '精细' in offline.inner_text('header') and selected in offline.inner_text('section')
    assert offline.locator('img').evaluate('e=>e.naturalWidth') > 0
    assert offline.locator('.photo svg text').count() > 0
    offline.close()
    # The downloaded file should keep all three independent PBR textures.
    with p.expect_download(timeout=30000) as glb:
        p.click('button.exportGLB')
    raw = glb.value.path().read_bytes()
    info = json.loads(raw[20:20+int.from_bytes(raw[12:16], 'little')])
    assert info['scenes'][0]['extras']['quality'] == 'fine'
    assert any(len({m['normalTexture']['index'], m['pbrMetallicRoughness']['baseColorTexture']['index'],
                    m['pbrMetallicRoughness']['metallicRoughnessTexture']['index']}) == 3
               for m in info['materials'] if m.get('normalTexture'))
    assert p.evaluate('''async s => (await import('/process/line.js')).validateGLB(
        Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer)''', base64.b64encode(raw).decode()) > 0
    p.click('.splitDock button')
    p.wait_for_function("document.querySelector('.motion').disabled===false")
    assert p.get_attribute('.motion','data-running')=='false'
    p.click('.stationNav button:last-child')
    p.wait_for_url('**/equipment.html#machine/22a-02')
    p.wait_for_selector('.modelQuality button:last-child[aria-pressed=true]')
    p.click('.modelQuality button:first-child')
    p.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    p.click('.backList')
    p.wait_for_selector('#q')
    assert p.input_value('#q')=='碎浆'
    p.click('#bookmarks')
    assert p.locator('dialog[open] a[href*="22a-01"]').count()==1
    p.keyboard.press('Escape')
    p.fill('#q','')
    p.select_option('#mechanism','pulper')
    assert p.locator('#list [data-machine="22a-01"]').count()==1
    p.click('.unified nav a:nth-child(3)')
    p.wait_for_url('**/equipment.html#training/22')
    p.click('#list [data-pin="task7"]')
    p.wait_for_selector('[data-pin="task7"].saved')
    p.goto(base+'equipment.html#equipment')
    p.wait_for_selector('.samples [data-atlas="pin:3"]')
    p.click('.samples [data-atlas="pin:3"]')
    p.wait_for_selector('[data-atlas="pin:3"].saved')
    p.fill('#q','机械密封')
    p.click('#list [data-machine="r-201"]')
    p.wait_for_url('**/equipment.html#machine/r-201')
    p.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    p.click('.splitDock button')
    p.wait_for_selector('.partTag:visible')
    p.click('[data-ui=parts] button:first-child')
    p.wait_for_selector('.partNote:visible')
    p.set_viewport_size(dict(width=390,height=844))
    p.wait_for_timeout(400)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    p.goto(base+'library.html#25a/map/4')
    p.wait_for_selector('#inspect a[href="exchanger/index.html"]',state='attached')
    p.set_viewport_size(dict(width=1366,height=768))
    p.goto(base+'library.html#16a/batch/1')
    p.click('[data-lot="X01"]')
    p.wait_for_selector('[data-follow="P01"]')
    assert not p.locator('[data-follow="X02"]').count()
    p.click('[data-follow="L01"]')
    p.wait_for_selector('[data-follow="X02"]')
    p.wait_for_selector('#wires path',state='attached')
    assert not p.locator('#wires path[d*="NaN"]').count()
    p.fill('#filter','造纸')
    p.click('#tree a[href="#22a"]')
    p.wait_for_selector('#theater canvas')
    p.go_back()
    p.wait_for_selector('#lots')
    p.goto(base+'fusion.html#equipment/25')
    p.wait_for_url('**/equipment.html#equipment/25')
    p.fill('#tree','焦炉')
    p.click('#links .treeSubEquip:has-text("焦炉")')
    p.wait_for_url('**/equipment.html#machine/25*')
    p.wait_for_selector('.machineStage:not([aria-busy]) canvas')
    p.go_back()
    p.wait_for_url('**/equipment.html#equipment/25')
    p.wait_for_function("document.querySelector('#tree')?.value === '焦炉'")
    p.goto(base+'library.html#16a/batch/1')
    p.wait_for_selector('#delta')
    before=p.inner_text('#delta')
    p.locator('.weights input').first.fill('0')
    assert p.inner_text('#delta')!=before
    p.click('#defaultMass')
    assert p.inner_text('#delta')==before
    for path,selector in [
        ('library.html#all','.catalog .product'),
        ('library.html#sector/22','.sectorCard'),
        ('library.html#cases','.issue'),
        ('equipment.html#flow','.samples'),
        ('equipment.html#machine/t-301','.machineStage:not([aria-busy]) canvas'),
        ('equipment.html#machine/e-301','.machineStage:not([aria-busy]) canvas'),
        ('equipment.html#machine/d-300','.machineStage:not([aria-busy]) canvas'),
        ('equipment.html#machine/ww-01','.machineStage:not([aria-busy]) canvas'),
        ('stack/index.html#run','canvas'),
        ('chem/index.html','canvas'),
        ('refinery/index.html#line/2','canvas'),
        ('exchanger/index.html#split','canvas'),
        ('v03/index.html','canvas'),
        ('v03/course.html?id=1','canvas'),
        ('v03/atlas.html','article img'),
        ('atlas.html','article img'),
        ('site.html','#app header')
    ]:
        print('Checking',path,flush=True)
        p.goto(base+path)
        p.wait_for_selector(selector)
        if 'canvas' in selector:
            p.wait_for_function("document.querySelector('canvas').width>0")
        assert p.evaluate("['TwinEngine','TwinUI','workshop','LY','processBook','restorePlayer'].every(key=>!(key in window))")
        assert not errors,errors
    assert not errors,errors
    print('PASS process tabs, navigation, favorites, playback, teardown, filters, training and unit viewer')
    browser.close()
    server.shutdown()
