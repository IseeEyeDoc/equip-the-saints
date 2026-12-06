"""Click-through test of the whole app at phone and desktop sizes. Usage: python3 test_app.py OUT_DIR SHOT_DIR"""
import sys, os, http.server, threading, functools
from playwright.sync_api import sync_playwright
OUT, SHOTS = sys.argv[1], sys.argv[2]; os.makedirs(SHOTS, exist_ok=True)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(http.server.SimpleHTTPRequestHandler, directory=OUT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:8765/index.html'
bad = []
def chk(pg, name, where):
    ov = pg.evaluate('document.documentElement.scrollWidth>window.innerWidth+1')
    if ov: bad.append((name, where, 'horizontal overflow'))
def shot(pg, path, full=True): pg.screenshot(path=os.path.join(SHOTS, path), full_page=full)

def run_session(pg, name, num):
    pg.goto(URL + '#/s/' + num); pg.wait_for_timeout(200); n = 0
    while n < 40:
        chk(pg, name, f'{num} screen {n}')
        if pg.locator('[data-act="ctx"]').count():
            pg.locator('[data-act="ctx"]').click(); pg.wait_for_timeout(60); pg.locator('#ov .x').click()
        if pg.locator('[data-pick]').count():
            for k in range(4):
                nb = pg.locator('[data-act="next"]')
                if nb.count() and not nb.is_disabled(): break
                el = pg.locator(f'[data-pick="{k}"]')
                if el.count() and el.is_enabled(): el.click(); pg.wait_for_timeout(40)
        if pg.locator('[data-seq]').count():
            for _ in range(20):
                if not pg.locator('[data-seq]').count(): break
                k = pg.evaluate('document.querySelectorAll(".seqline li").length')
                pg.locator(f'[data-seq="{k}"]').click(); pg.wait_for_timeout(30)
        if pg.locator('[data-act="reveal"]').count(): pg.locator('[data-act="reveal"]').click()
        if pg.locator('main .sref').count() and n == 3:
            pg.locator('main .sref').first.click(); pg.wait_for_timeout(60); pg.locator('#ov .x').click()
        if pg.locator('[data-act="next"]').count() == 0:   # done screen
            shot(pg, f'{name}-{num}-done.png'); break
        nb = pg.locator('[data-act="next"]')
        if nb.is_disabled(): bad.append((name, num, 'STUCK', n)); break
        nb.click(); pg.wait_for_timeout(40); n += 1
    print(name, num, 'screens walked', n + 1)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome')
    for name, vp, ts in [('phone', {'width': 390, 'height': 844}, 1), ('desktop', {'width': 1280, 'height': 800}, 1), ('phoneXL', {'width': 390, 'height': 844}, 1.3)]:
        ctx = b.new_context(viewport=vp, accept_downloads=True); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        pg.goto(URL); pg.evaluate(f'localStorage.setItem("nol.ts","{ts}")'); pg.goto(URL + '#/'); pg.reload(); pg.wait_for_timeout(300)
        chk(pg, name, 'home'); shot(pg, f'{name}-home.png')
        pg.locator('[data-act="map"]').click(); pg.wait_for_timeout(100); shot(pg, f'{name}-map-scenes.png', False); chk(pg, name, 'map')
        pg.locator('[data-tab="promise"]').click(); pg.wait_for_timeout(100); shot(pg, f'{name}-map-promise.png', False)
        pg.locator('#map .sref').nth(2).click(); pg.wait_for_timeout(80); shot(pg, f'{name}-map-ref.png', False); pg.locator('#ov .x').click()
        assert pg.locator('#map').count() == 1, 'map closed with passage'
        pg.locator('#map .x').click()
        for st in range(1, 8):
            pg.goto(URL + f'#/stage/{st}'); pg.wait_for_timeout(80); chk(pg, name, f'stage {st}')
            if st in (1, 4): shot(pg, f'{name}-stage{st}.png')
        run_session(pg, name, '1.2'); run_session(pg, name, '4.5')
        pg.goto(URL + '#/'); pg.wait_for_timeout(150); shot(pg, f'{name}-home-after.png')
        pg.goto(URL + '#/ref'); pg.wait_for_timeout(80); shot(pg, f'{name}-refs.png'); chk(pg, name, 'refs')
        for pid in ('sinned', 'promise', 'family'):
            pg.goto(URL + f'#/ref/{pid}'); pg.wait_for_timeout(80); chk(pg, name, pid); shot(pg, f'{name}-ref-{pid}.png')
        pg.goto(URL + '#/settings'); pg.wait_for_timeout(80); chk(pg, name, 'settings'); shot(pg, f'{name}-settings.png')
        with pg.expect_download() as dl: pg.locator('[data-act="ics"]').click()
        ics = open(dl.value.path()).read(); assert 'RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR' in ics, ics
        # back button and review-off locking
        pg.locator('[data-act="review"]').click(); pg.goto(URL + '#/stage/1'); pg.wait_for_timeout(80)
        locked = pg.locator('.srow.off').count(); pg.goto(URL + '#/settings'); pg.locator('[data-act="review"]').click()
        pg.locator('[data-act="reset"]').click(); pg.locator('[data-act="reset"]').click(); pg.wait_for_timeout(80)
        print(name, 'locked rows with review off:', locked, '| errors:', errs); bad += [(name, 'console', e) for e in errs]
        ctx.close()
    b.close()
print('PROBLEMS:', bad if bad else 'none')
