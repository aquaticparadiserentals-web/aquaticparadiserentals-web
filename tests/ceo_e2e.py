#!/usr/bin/env python3
"""CEO login, end to end, in a phone-sized headless browser against the real
Code.gs (in the in-memory fake). Nothing live is touched.

    python3 tests/ceo_e2e.py
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright

H.WEB, H.API = 8773, 8792
ok = H.ok
PASSWORD = 'Bequia2026sea'


def admin_login(pg, secret):
    pg.fill('#ceoPass', secret)
    pg.click('.ceo-signin')
    pg.wait_for_timeout(1500)


def main():
    srv, be = H.serve(), H.start_backend()
    net = H.Net()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            ctx, pg = H.new_page(br, net)
            pg.goto(f'http://127.0.0.1:{H.WEB}/admin.html')
            pg.wait_for_timeout(1500)

            print('Before the password is set')
            ok('CEO Login' in pg.inner_text('#pinGate'), 'login screen says CEO Login')
            ok('not set yet' in pg.inner_text('#ceoHint'), 'hint: use the old PIN until the password is set')
            admin_login(pg, '1784')
            ok(pg.is_visible('#appShell'), 'old admin PIN still opens the CEO console')
            ok('APR CEO Console' in pg.inner_text('header'), 'console is named CEO Console')

            print('Set the CEO password')
            pg.evaluate("switchATab('settings')")
            pg.wait_for_timeout(400)
            pg.fill('#ceoPass1', 'short1'); pg.fill('#ceoPass2', 'short1')
            pg.click('button[onclick="setCeoPassword()"]'); pg.wait_for_timeout(300)
            ok('10 characters' in pg.inner_text('#ceoPassMsg'), 'too-short password refused')
            pg.fill('#ceoPass1', PASSWORD); pg.fill('#ceoPass2', PASSWORD + 'x')
            pg.click('button[onclick="setCeoPassword()"]'); pg.wait_for_timeout(300)
            ok("don't match" in pg.inner_text('#ceoPassMsg'), 'mismatch refused')
            pg.fill('#ceoPass2', PASSWORD)
            pg.click('button[onclick="setCeoPassword()"]'); pg.wait_for_timeout(1500)
            ok('CEO password set' in pg.inner_text('#ceoPassMsg'), 'password saved')
            pg.wait_for_timeout(3500)
            ok(pg.is_visible('#pinGate') and not pg.is_visible('#appShell'), 'signed out after setting password')
            pg.wait_for_timeout(800)
            ok(pg.inner_text('#ceoHint').strip() == 'Enter your CEO password', 'hint now asks for the password')

            print('After the password is set')
            pg.fill('#ceoPass', '1784'); pg.click('.ceo-signin')
            pg.wait_for_selector('#pinError:has-text("Incorrect password")', timeout=5000)
            ok(not pg.is_visible('#appShell'), 'old admin PIN no longer works')
            ok(True, 'clear error shown')
            pg.wait_for_timeout(1300)
            admin_login(pg, PASSWORD)
            ok(pg.is_visible('#appShell'), 'CEO password opens the console')
            pg.evaluate("switchATab('inventory')")
            pg.wait_for_timeout(1500)
            ok(pg.is_visible('#appShell'), 'inventory opens with the new session')

            print('Staff Academy CEO console')
            actx, ap = H.new_page(br, net)
            ap.goto(f'http://127.0.0.1:{H.WEB}/academy.html')
            ap.click('.roles button:has-text("CEO")')
            ap.fill('#ceoPass', PASSWORD)
            ap.click('button:has-text("Sign in")')
            ap.wait_for_selector('text=Training overview', timeout=8000)
            ok('CEO console' in ap.inner_text('header'), 'academy CEO console opens with the password')
            sctx, sp = H.new_page(br, net)
            sp.goto(f'http://127.0.0.1:{H.WEB}/academy.html')
            ok(sp.is_visible('.pad'), 'staff still get the PIN pad')

            for page in (pg, ap, sp):
                ok(not page._errs, 'no page errors: ' + '; '.join(page._errs))
            br.close()
    finally:
        srv.shutdown(); be.kill()
    print(f'{len(H.checks)} checks passed')


if __name__ == '__main__':
    main()
