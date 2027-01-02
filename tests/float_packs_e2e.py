#!/usr/bin/env python3
"""Float packs, harbour pick-up and stale sign-ins, in a phone-sized headless
browser against the real Code.gs in the in-memory fake. Nothing live is touched.

    python3 tests/float_packs_e2e.py
"""
import os, sys, json
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright
H.WEB, H.API = 8774, 8793
ok = H.ok


def main():
    srv, be = H.serve(), H.start_backend()
    net = H.Net()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            ctx, pg = H.new_page(br, net)
            base = f'http://127.0.0.1:{H.WEB}'
            print('Float packs')
            pg.goto(base + '/index.html?pack=week'); pg.wait_for_timeout(2500)
            ok('selected' in pg.get_attribute('#fp-week', 'class'), 'ad link opens with the Week Pack chosen')
            ok('XCD 540' in pg.inner_text('#fp-week') and 'XCD 230' in pg.inner_text('#fp-weekend'), 'pack prices match the ads: 540 and 230')
            ok('XCD 540' in pg.inner_text('#summaryLines'), 'order total is XCD 540')
            pg.click('#fp-weekend'); pg.wait_for_timeout(700)
            ok('XCD 230' in pg.inner_text('#summaryLines') and pg.evaluate('selectedDuration.key') == 'priceWE', 'Weekend Pack: 2 days, XCD 230')
            pg.click('#fp-weekend'); pg.wait_for_timeout(700)
            ok(pg.is_disabled('#btnNext'), 'tapping the pack again clears it')
            pg.click('#pkg-PKG_FAM'); pg.wait_for_timeout(500); pg.click('#fp-week'); pg.wait_for_timeout(700)
            ok(pg.evaluate('selectedPackage') is None and 'XCD 540' in pg.inner_text('#summaryLines'), 'a float pack replaces a day package')
            ok(pg.locator('#beach option').all_inner_texts()[-1] == 'Port Elizabeth Harbour (pick up)', 'harbour pick-up can be chosen')
            pg.select_option('#beach', 'Port Elizabeth Harbour (pick up)'); pg.click('#btnNext'); pg.wait_for_timeout(600)
            pg.fill('#fname', 'Test'); pg.fill('#lname', 'Yacht'); pg.fill('#phone', '+17845550000'); pg.check('#waiverAccepted')
            pg.evaluate("toggleSignatureMode({preventDefault(){}})"); pg.fill('#waiverSignature', 'Test Yacht')
            ok(pg.is_disabled('#btnBook') and 'Photo ID' in pg.inner_text('#bookMissing'), 'no ID photo: cannot book, and the page says why')
            pg.set_input_files('#idPhotoInput', {'name': 'bad.jpg', 'mimeType': 'image/jpeg', 'buffer': b'not a photo'}); pg.wait_for_timeout(700)
            ok(pg.is_disabled('#btnBook') and 'could not read' in pg.inner_text('#idPhotoStatus'), 'a broken photo does not count')
            pic = os.path.join(os.path.dirname(__file__), '..', 'hero.jpg')
            pg.set_input_files('#idPhotoInput', pic); pg.wait_for_timeout(1500)
            ok(pg.is_enabled('#btnBook'), 'with an ID photo the guest can book')
            pg.locator('.id-upload-box').screenshot(path='/tmp/id.png')
            pg.set_input_files('#idPhotoInput', []); pg.wait_for_timeout(500)
            ok(pg.is_disabled('#btnBook') and not pg.is_visible('#idPhotoPreview'), 'taking the photo away locks the button again')
            pg.set_input_files('#idPhotoInput', pic); pg.wait_for_timeout(1500)
            pg.click('#btnBook'); pg.wait_for_timeout(3500)
            sent = [b for b in net.bodies if 'idPhotoBase64' in b and 'Yacht' in b][-1]
            d = json.loads(sent)
            ok(len(d['idPhotoBase64']) > 1000, 'the ID photo goes in with the booking')
            ok(d['total'] == 540 and d['duration'] == 'Week (7 days)' and 'Harbour (pick up)' in d['notes'], 'the booking goes in at XCD 540, 7 days, harbour pick-up')
            ok(pg.locator('text=' + d['ref']).count() > 0, 'guest sees the booking reference')
            pg.goto(base + '/index.html?pack=snorkel'); pg.wait_for_timeout(1500)
            ok('XCD 1,000' in pg.inner_text('#fp-snorkel') and 'US$370' in pg.inner_text('#fp-snorkel') and '1000' in pg.inner_text('#summaryLines').replace(',', ''), 'Snorkel + Float Pack: 7 days, XCD 1,000 / US$370')
            pg.locator('#floatPackList').screenshot(path='/tmp/fp.png')
            m = lambda q: pg.evaluate("q => (chatFaqFor(q) || {}).id", q)
            ok([m(q) for q in ('Are the floats strong?', 'will it hold me', 'isnt that a pool float', 'why river tubes', 'do they have a cup holder', 'is there a drinks holder')] == ['floats'] * 6, 'chat explains why river tubes')
            ok([m('how much for a tube'), m('is it windy today'), m('are life jackets included'), m('what if it gets a puncture')] == ['prices', 'weather', 'lifejacket', 'damage'], 'other chat answers are unchanged')
            pg.goto(base + '/index.html?pack=nonsense'); pg.wait_for_timeout(1200)
            ok(pg.is_disabled('#btnNext'), 'an unknown pack link is ignored')
            pg.screenshot(path='/tmp/packs.png')
            ok(not pg._errs, 'no page errors ' + str(pg._errs))

            print('Old sign-in')
            ctx2, a = H.new_page(br, net)
            a.goto(base + '/academy.html'); a.wait_for_timeout(500)
            a.evaluate("""() => { const k = Object.keys(sessionStorage); }""")
            a.evaluate("""() => { window.__academy.S.role='owner'; window.__academy.S.token='old-token'; window.__academy.S.backend='ready'; UI.syncNow(); }""")
            a.wait_for_timeout(2500)
            ok(a.evaluate("window.__academy.S.token") is None, 'an old sign-in is dropped after one refusal')
            n = net.calls.count('academyOverview')
            a.evaluate("UI.syncNow && 0"); a.wait_for_timeout(1500)
            ok(net.calls.count('academyOverview') == n == 1, 'and it stops asking the server')
        print(f'\nfloat packs e2e: {len(H.checks)} checks passed')
    finally:
        be.terminate(); srv.shutdown()


if __name__ == '__main__':
    main()
