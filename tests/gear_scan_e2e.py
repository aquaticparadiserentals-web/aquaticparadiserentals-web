#!/usr/bin/env python3
"""Gear scanner end to end in a phone browser, with a fake camera pointed at a
real label, on the new backend and on the backend from an older commit.
    python3 tests/gear_scan_e2e.py [old-commit]
"""
import os, shutil, subprocess, sys, tempfile, time, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright
OLD = sys.argv[1] if len(sys.argv) > 1 else 'd12742b'
T = tempfile.mkdtemp()
H.WEB = 8776
BASE = f'http://127.0.0.1:{H.WEB}'
n = 0
def ok(c, m):
    global n
    if not c: raise SystemExit('FAIL ' + m)
    n += 1; print('  ok', m)
def backend(port, root):
    p = subprocess.Popen(['node', root + '/tests/academy-mock-backend.js', str(port)], stdout=subprocess.DEVNULL)
    for _ in range(50):
        try: urllib.request.urlopen(f'http://127.0.0.1:{port}/?action=ceoLoginInfo', timeout=1); return p
        except Exception: time.sleep(.1)
    raise SystemExit('backend did not start')
def camera(text):
    """A short video of one printed label, as the phone camera would see it."""
    js = "const q=require(process.argv[1])(0,'Q');q.addData(process.argv[2]);q.make();const n=q.getModuleCount();let o='';for(let r=0;r<n;r++){for(let c=0;c<n;c++)o+=q.isDark(r,c)?1:0;o+='\\n'}console.log(o)"
    rows = subprocess.check_output(['node', '-e', js, H.ROOT + '/assets/vendor/qrcode.min.js', text], text=True).split()
    from PIL import Image
    k = len(rows); im = Image.new('L', (k + 8, k + 8), 255)
    for r, row in enumerate(rows):
        for c, v in enumerate(row):
            if v == '1': im.putpixel((c + 4, r + 4), 0)
    bg = Image.new('RGB', (1280, 720), (60, 120, 130))
    bg.paste(im.resize((330, 330), Image.NEAREST).rotate(8, expand=True, fillcolor=255), (450, 170))
    bg.save(T + '/f.png')
    out = T + '/cam.mjpeg'
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-loop', '1', '-i', T + '/f.png', '-t', '2', '-r', '10', '-pix_fmt', 'yuvj420p', out])
    return out
def page(p, port, cam=None):
    a = ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] + ([f'--use-file-for-fake-video-capture={cam}'] if cam else [])
    br = p.chromium.launch(args=a)
    cx = br.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, service_workers='block', permissions=['camera'], accept_downloads=True)
    cx.add_init_script(f"window.APR_GEAR_API='http://127.0.0.1:{port}/'")
    pg = cx.new_page(); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    return br, pg
old = T + '/old'; os.makedirs(old + '/tests')
open(old + '/Code.gs', 'w').write(subprocess.check_output(['git', 'show', OLD + ':Code.gs'], cwd=H.ROOT, text=True))
for f in ('gas-fake.js', 'academy-mock-backend.js'): shutil.copy(H.ROOT + '/tests/' + f, old + '/tests/')
srv, b1, b2 = H.serve(), backend(8797, H.ROOT), backend(8798, old)
try:
    with sync_playwright() as p:
        cam = camera('https://aquaticparadiserental.vacations/gear-scan.html?g=PB-2')
        for port, label in ((8798, 'live backend'), (8797, 'new backend')):
            print(label); br, pg = page(p, port, cam)
            pg.goto(BASE + '/gear-scan.html?g=PB-2'); pg.wait_for_selector('text=belongs to Aquatic')
            ok('PB-2' in pg.inner_text('main') and pg.locator('text=Send out').count() == 0, 'a stranger sees only "found our gear"')
            pg.screenshot(path='/tmp/gs_found.png')
            pg.click('text=Staff sign in'); pg.wait_for_selector('#pw')
            ok((pg.locator('#who').count() == 1) == (port == 8797), 'staff option only when the backend supports it')
            if port == 8797: pg.select_option('#who', 'admin'); pg.fill('#nm', 'Boss')
            pg.fill('#pw', '0000'); pg.click('#go'); pg.wait_for_selector('.err'); ok('ncorrect' in pg.inner_text('.err'), 'wrong PIN refused')
            if port == 8797: pg.select_option('#who', 'admin')
            pg.fill('#pw', '2468'); pg.click('#go'); pg.wait_for_selector('text=not on the gear list'); ok(True, 'unknown label explained')
            pg.click('#labs'); pg.fill('#qty', '3'); pg.fill('#note', 'Blue'); pg.click('#add'); pg.wait_for_selector('text=Added 3.')
            ok(pg.locator('.lab b').all_inner_texts() == ['PB-1', 'PB-2', 'PB-3'], 'three boards added, numbered 1 to 3')
            pg.select_option('#ty', 'fishing-rod'); pg.fill('#qty', '2'); pg.click('#add'); pg.wait_for_selector('text=Added 2.')
            ok('FR-2' in pg.locator('.lab b').all_inner_texts(), 'rods get their own codes')
            pg.screenshot(path='/tmp/gs_labels.png', full_page=True)
            with pg.expect_download() as d: pg.click('#csv')
            csv = open(d.value.path(), encoding='utf-8-sig').read()
            ok('"PB-2","https://aquaticparadiserental.vacations/gear-scan.html?g=PB-2","Paddle board","Blue"' in csv, 'label shop file has code and link')
            pg.click('#home'); pg.screenshot(path='/tmp/gs_home.png', full_page=True)
            pg.click('#scan'); pg.wait_for_timeout(100); pg.screenshot(path='/tmp/gs_cam.png'); pg.wait_for_selector('text=Send out', timeout=15000)
            ok(pg.inner_text('h1') == 'PB-2', 'camera read the label and opened PB-2'); pg.screenshot(path='/tmp/gs_item.png')
            if port == 8797: pg.fill('#ref', 'Ann, room 4')
            pg.click('text=Send out'); pg.wait_for_selector('text=PB-2 is out'); ok(True, 'sent out'); pg.screenshot(path='/tmp/gs_done.png')
            pg.click('#home'); pg.click('#again'); pg.wait_for_selector('.row'); ok('PB-2' in pg.inner_text('.row'), 'shows as out after a refresh')
            if port == 8797: ok('Ann, room 4' in pg.inner_text('.row') and 'Boss' in pg.inner_text('.row'), 'shows who has it and who scanned')
            pg.fill('#code', 'pb 02'); pg.click('text=Find it'); pg.wait_for_selector('text=Bring back'); pg.click('text=Bring back'); pg.wait_for_selector('text=is back in'); ok(True, 'typed code works, brought back')
            pg.click('#undo'); pg.wait_for_selector('text=PB-2 is out'); ok(True, 'undo works')
            pg.click('#next'); pg.wait_for_selector('text=Bring back', timeout=15000)
            pg.route(f'http://127.0.0.1:{port}/**', lambda r: r.abort()); pg.click('text=Bring back'); pg.wait_for_selector('text=NOT saved'); ok('Bring back' in pg.inner_text('main'), 'no signal: says NOT saved, status unchanged')
            pg.unroute(f'http://127.0.0.1:{port}/**')
            ok(not pg.errs, 'no page errors ' + str(pg.errs)); br.close()
        print('staff'); br, pg = page(p, 8797)
        pg.goto(BASE + '/gear-scan.html'); pg.fill('#nm', 'Dravin'); pg.fill('#pw', '1357'); pg.click('#go'); pg.wait_for_selector('#scan')
        pg.click('#labs'); ok(pg.locator('#af').count() == 0, 'staff cannot add gear')
        pg.goto(BASE + '/gear-scan.html?g=PB-3'); pg.wait_for_selector('text=Send out'); ok(True, 'staff stay signed in when a normal camera opens the label')
        pg.click('text=Needs repair'); pg.wait_for_selector('text=is in repair'); ok(True, 'marked for repair'); br.close()
finally:
    srv.shutdown() if hasattr(srv, 'shutdown') else None; b1.kill(); b2.kill()
print(f'gear scanner: {n} checks passed')
