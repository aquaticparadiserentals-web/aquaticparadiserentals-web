#!/usr/bin/env python3
"""Partner tracker in the CEO Console, end to end, against the real Code.gs in
the in-memory fake. Nothing live is touched.   python3 tests/partner_e2e.py"""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright
H.WEB, H.API = 8775, 8794
ok = H.ok
SHOTS = os.environ.get('SHOTS')


class OldNet(H.Net):
    """The live backend before the update: it does not know the tracker."""
    def route(self, route):
        if 'action=partnerInfo' in route.request.url:
            return route.fulfill(status=200, content_type='application/json', body='{"ok":true,"message":"running"}')
        return super().route(route)


def sign_in(pg):
    pg.goto(f'http://127.0.0.1:{H.WEB}/admin.html'); pg.wait_for_timeout(1200)
    pg.fill('#ceoPass', '2468'); pg.click('.ceo-signin'); pg.wait_for_selector('#appShell', state='visible', timeout=8000)
    pg.evaluate("switchATab('partners')"); pg.wait_for_timeout(1500)


def main():
    srv, be = H.serve(), H.start_backend()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            print('Before the backend update')
            net = OldNet(); ctx, pg = H.new_page(br, net); sign_in(pg)
            ok('not switched on yet' in pg.inner_text('#ptkNotice'), 'says saving is off')
            ok(pg.is_visible('#ptkSheet') and pg.get_attribute('#ptkSheet', 'href').startswith('https://claude.ai/artifact/'), 'the partner sheet opens from the CEO section')
            pg.locator('#asec-partners').screenshot(path='/tmp/p.png')
            pg.click('#asec-partners summary:has-text("Price list")'); t = pg.inner_text('#ptkPrices')
            ok('520' in t and '$193' in t and '150.00' in t and 'Family Package' in t, 'price list and packs work before the update')
            pg.screenshot(path='/tmp/prices_phone.png', full_page=True)
            pg.select_option('#ptkPack', label='Family Package, Full Day, XCD 285'); ok('42.75' in pg.inner_text('#ptkResult') and pg.input_value('#ptkTotal') == '285', 'pack price, not the gear added up')
            pg.select_option('#ptkPack', label='Snorkel + Float Pack, Week (7 days), XCD 1000'); ok('150.00' in pg.inner_text('#ptkResult'), 'week pack')
            pg.click('button[aria-label="One more Snorkel set"]'); ok(pg.input_value('#ptkPack') == '' and pg.input_value('#ptkTotal') == '1230', 'changing the gear leaves the pack')
            pg.click('button:has-text("Clear")')
            pg.click('button[aria-label="One more Floating tube"]')
            ok('6.75' in pg.inner_text('#ptkResult'), 'calculator still works')
            ok(pg.is_disabled('#ptkSave'), 'save is off')
            ok(not any(c in ('getPartnerTracker', 'savePartnerEntry', 'savePartnerList') for c in net.calls), 'no new action is sent to the old backend')
            ctx.close()

            print('Work out and save')
            net = H.Net(); ctx, pg = H.new_page(br, net); sign_in(pg)
            ok(pg.inner_text('#ptkNotice').strip() == '', 'no notice')
            pg.select_option('#ptkPartner', 'Trinity Point')
            pg.select_option('#ptkLen', label='Week (7 days)')
            for g in ('Floating lounge chair', 'Floating tube'):
                for _ in range(2): pg.click(f'button[aria-label="One more {g}"]')
            ok(pg.input_value('#ptkTotal') == '540', 'Float Week is XCD 540')
            r = pg.inner_text('#ptkResult'); ok('81.00' in r and '459.00' in r and 'US$30.00' in r, '15% is 81, we keep 459')
            ok('savePartnerEntry' not in net.calls, 'nothing saved while working it out')
            if SHOTS: pg.screenshot(path=SHOTS + '/calc.png', full_page=True)
            pg.click('#ptkSave'); pg.wait_for_selector('#ptkMsg:has-text("Saved")')
            ok('Coming up' in pg.inner_text('#ptkTiles') and '81.00' in pg.inner_text('#ptkTiles'), 'shows as coming up')
            pg.click('#ptkEntries button:has-text("Finished and paid")'); pg.wait_for_selector('#ptkEntries button:has-text("I paid the partner")')
            ok('XCD 81.00\nOWED' in pg.inner_text('#ptkTiles').upper(), 'now owed')
            pg.click('#ptkEntries button:has-text("I paid the partner")'); pg.wait_for_selector('#ptkEntries button:has-text("Undo paid")')
            ok('XCD 0.00\nOWED' in pg.inner_text('#ptkTiles').upper(), 'nothing owed after paying')
            pg.select_option('#ptkPartner', 'AQUA on Bequia'); pg.fill('#ptkTotal', '195'); ok('29.25' in pg.inner_text('#ptkResult'), 'typed total works')
            pg.select_option('#ptkLen', label='1 Hour'); ok(pg.input_value('#ptkTotal') == '195', 'typed total is kept when only the length changes')
            pg.click('button:has-text("Clear")'); pg.fill('#ptkTotal', '100'); pg.click('#ptkSave')
            ok('Pick a partner' in pg.inner_text('#ptkMsg'), 'asks for a partner')

            print('Website booking')
            pg.evaluate("""partnerBookingsCache=[{ref:'APR-77',referral:'Partner: AQUA-BEQUIA',total:130,status:'done',datetime:'2026-12-31T10:00',fname:"O'Neil <b>",gear:'Floating Tube x2',duration:'Full Day'},{ref:'APR-78',referral:'Google',total:50,status:'done',datetime:'2026-12-31T10:00'}];ptkRenderWeb()""")
            ok('to check (1)' in pg.inner_text('#ptkWeb').lower(), 'only partner bookings are listed')
            pg.click('#ptkWeb button'); pg.wait_for_timeout(300)
            ok('19.50' in pg.inner_text('#ptkResult') and pg.input_value('#ptkStatus') == 'finished', 'filled in to check')
            pg.click('#ptkSave'); pg.wait_for_selector('#ptkMsg:has-text("Saved")'); pg.wait_for_timeout(400)
            pg.evaluate("ptkRenderWeb()"); ok(pg.inner_text('#ptkWeb').strip() == '', 'saved booking leaves the list')
            ok("O'Neil <b>" in pg.inner_text('#ptkEntries'), 'guest name shown as plain text')

            print('Who we asked')
            pg.click('#ptkPeople summary'); pg.fill('#ptkPaste', "Test Villa | Said yes | Mary | Send link\nHill House"); pg.click('#ptkPeople button:has-text("Save to the list")')
            pg.wait_for_selector('#ptkPeople strong:has-text("Hill House")')
            ok('1 SAID YES' in pg.inner_text('#ptkPeople').upper(), 'counts who said yes')
            pg.select_option('select[aria-label="Status of Hill House"]', 'yes'); pg.wait_for_timeout(800)
            ok('2 SAID YES' in pg.inner_text('#ptkPeople').upper(), 'status saved')
            ok(not pg.is_visible('#ptkSheet'), 'old sheet button goes once partners are in the app')
            pg.click('button[aria-label="Change Hill House"]'); ok(pg.input_value('#ptkPaste') == 'Hill House | Said yes |  | ', 'line is ready to change')
            pg.fill('#ptkPaste', 'Hill House | Said yes | Ann | Send flyer\nTrinity Point | Said yes | | '); pg.click('#ptkPeople button:has-text("Save to the list")'); pg.wait_for_selector('#ptkPeople :text("Ann · Send flyer")')
            ok(pg.locator('#ptkPeople strong:has-text("Hill House")').count() == 1, 'changed, not added twice')
            ok('Owed XCD 0.00 · Paid XCD 81.00 · 1 finished' in pg.inner_text('#ptkPeople'), 'owed and paid for each partner')
            ok('Hill House' in pg.inner_text('#ptkPartner'), 'new partner can be picked')
            ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), 'fits a phone')
            if SHOTS: pg.screenshot(path=SHOTS + '/full.png', full_page=True)
            ok(not pg._errs, 'no page errors: ' + str(pg._errs))
            br.close()
        print(f'\n{len(H.checks)} checks passed')
    finally:
        be.kill(); srv.shutdown()


if __name__ == '__main__':
    main()
