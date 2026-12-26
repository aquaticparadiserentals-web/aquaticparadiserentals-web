#!/usr/bin/env python3
"""Staff field app, end to end, in a phone browser against the real Code.gs
(in-memory fake). Checks the honest gear check, the real delivery photo, and
that the CEO console can view the photo. Nothing live is touched.

    python3 tests/field_e2e.py
"""
import io, os, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright

H.WEB, H.API = 8775, 8794
ok = H.ok
PHOTO = '/tmp/apr_test_delivery.jpg'


def make_photo():
    from PIL import Image, ImageDraw
    im = Image.new('RGB', (2400, 1800), (40, 140, 170))
    ImageDraw.Draw(im).rectangle([600, 900, 1800, 1300], fill=(240, 120, 60))
    im.save(PHOTO, 'JPEG', quality=90)


def start_seeded_backend():
    env = dict(os.environ, SEED_BOOKING='1')
    p = subprocess.Popen(['node', os.path.join(H.ROOT, 'tests', 'academy-mock-backend.js'), str(H.API)], env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    for _ in range(50):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{H.API}/?action=academyInfo', timeout=1)
            return p
        except Exception:
            time.sleep(0.1)
    raise RuntimeError('backend did not start')


def tap(pg, sel):
    # The app's bottom tab bar floats over the page; scroll the item to the
    # middle of the screen first, as a person would, then tap it.
    loc = pg.locator(sel).first
    for _ in range(12):
        box = loc.bounding_box()
        if box and 200 < box['y'] < 470:
            break
        pg.mouse.move(195, 400)
        pg.mouse.wheel(0, 120 if (not box or box['y'] >= 470) else -120)
        pg.wait_for_timeout(150)
    print('    tap', sel, loc.bounding_box()['y'])
    loc.click(timeout=5000)


def main():
    make_photo()
    srv, be = H.serve(), start_seeded_backend()
    net = H.Net()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            ctx, pg = H.new_page(br, net)
            pg.add_init_script("localStorage.setItem('apr_staff_name','Kevin')")
            pg.goto(f'http://127.0.0.1:{H.WEB}/field-app.html')
            pg.wait_for_selector('input[type=password]')
            pg.fill('input[type=password]', '1357')
            pg.keyboard.press('Enter')
            pg.wait_for_selector('text=Sign in as', timeout=10000)

            print('Welcome + today: real date and counts')
            body = pg.inner_text('body')
            ok('14 May' not in body and 'ENE 12kt' not in body, 'no fixed demo date or wind')
            ok('1 dispatch' in body, 'job count comes from real bookings')
            pg.click('text=Sign in as')
            pg.wait_for_timeout(600)
            body = pg.inner_text('body')
            ok('$1.0k' not in body and 'XCD today' not in body, 'no made-up money figure')
            pg.click('button:has-text("Ann")')
            pg.wait_for_timeout(600)

            print('Gear check is honest')
            pg.click('button:has-text("Gear scanned")')
            pg.wait_for_timeout(3000)
            ok('all items verified' not in pg.inner_text('body').lower(), 'nothing ticks itself after waiting')
            ok('tick 5 more' in pg.inner_text('body').lower(), 'continue blocked: 2 items + 3 safety checks to tick')
            for label in ['SUP', 'Kayak', 'Life jacket (PFD) fitted', 'Safety whistle', 'Wind and current checked']:
                tap(pg, f'[role=checkbox]:has-text("{label}")')
            ok('continue to waiver' in pg.inner_text('body').lower(), 'continue unlocks only after every tick')

            print('Delivery photo is real')
            # back to the job card, then the delivery step
            pg.click('button:has-text("Today")')
            pg.wait_for_timeout(400)
            pg.click('button:has-text("Ann")'); pg.wait_for_timeout(500)
            tap(pg, 'button:has-text("Delivered + photo proof")')
            pg.wait_for_timeout(500)
            ok('tick the 3 checks above' in pg.inner_text('body').lower(), 'mark delivered blocked until checks ticked')
            pg.set_input_files('#aprDeliveryCam', PHOTO)
            pg.wait_for_selector('text=SAVED', timeout=15000)
            ok(pg.is_visible('img[alt="Delivery photo"]'), 'the real photo shows on screen')
            ok('saveDeliveryPhoto' in net.calls, 'photo sent to the backend')
            sent = [b for b in net.bodies if 'saveDeliveryPhoto' in b][0]
            ok(len(sent) < 600000, 'photo shrunk before upload (%d bytes)' % len(sent))
            for label in ['Guest present', 'Return time agreed', 'items handed over']:
                tap(pg, f'[role=checkbox]:has-text("{label}")')
            tap(pg, 'button:has-text("Open handover checklist")')
            pg.wait_for_selector('.ops >> text=Next step', timeout=10000)
            ok('ccJob' in net.calls and pg.is_disabled('.ops button:text-is("Start delivery")'), 'handover opens the rental checklist, locked until the checks are done')
            ok(not pg._errs, 'no field app errors: ' + '; '.join(pg._errs))

            print('CEO console can view it')
            actx, ap = H.new_page(br, net)
            ap.goto(f'http://127.0.0.1:{H.WEB}/admin.html')
            ap.wait_for_timeout(1200)
            ap.fill('#ceoPass', '2468'); ap.click('.ceo-signin')
            ap.wait_for_selector('#appShell', state='visible', timeout=10000)
            ap.evaluate("switchATab('bookings')")
            ap.wait_for_selector('button:has-text("View Delivery Photo")', timeout=10000)
            ap.click('button:has-text("View Delivery Photo")')
            ap.wait_for_selector('#deliveryPhotoOverlay img', timeout=10000)
            ok(True, 'CEO opens the delivery photo')
            ok(not ap._errs, 'no admin errors: ' + '; '.join(ap._errs))
            br.close()
    finally:
        srv.shutdown(); be.kill()
    print(f'{len(H.checks)} checks passed')


if __name__ == '__main__':
    main()
