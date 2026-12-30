#!/usr/bin/env python3
"""End-to-end test of the Staff Academy in a phone-sized headless browser.

The live backend URL is redirected to tests/academy-mock-backend.js, which
runs the real Code.gs in an in-memory fake — so this exercises the page,
the sync, and the backend logic together, without touching anything live.

    python3 tests/academy_e2e.py
"""
import json, os, subprocess, sys, time, threading, functools, urllib.request
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
WEB, API = 8771, 8790
checks = []


def ok(cond, msg):
    if not cond:
        raise AssertionError('FAILED: ' + msg)
    checks.append(msg)
    print('  ✓', msg)


def serve():
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a, **k):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    s = ThreadingHTTPServer(('127.0.0.1', WEB), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def start_backend():
    p = subprocess.Popen(['node', os.path.join(ROOT, 'tests', 'academy-mock-backend.js'), str(API)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    for _ in range(50):
        try:
            urllib.request.urlopen(f'http://127.0.0.1:{API}/?action=academyInfo', timeout=1)
            return p
        except Exception:
            time.sleep(0.1)
    raise RuntimeError('mock backend did not start')


class Net:
    def __init__(self):
        self.calls = []
        self.bodies = []

    def route(self, route):
        req = route.request
        url = req.url
        q = url.split('?', 1)[1] if '?' in url else ''
        self.bodies.append(req.post_data or url)
        self.calls.append(json.loads(req.post_data or '{}').get('action') if req.method == 'POST' else 'GET:' + q)
        data = req.post_data.encode() if req.post_data else None
        r = urllib.request.Request(f'http://127.0.0.1:{API}/' + ('?' + q if q else ''), data=data, method=req.method,
                                   headers={'Content-Type': 'text/plain'})
        body = urllib.request.urlopen(r, timeout=30).read()
        route.fulfill(status=200, content_type='application/json', body=body)


def new_page(br, net, offline=False):
    ctx = br.new_context(viewport={'width': 390, 'height': 820}, service_workers='block', has_touch=True)
    ctx.route('**/script.google.com/**', net.route)
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('dialog', lambda d: d.accept())
    pg._errs = errs
    return ctx, pg


def pin(pg, digits):
    for d in digits:
        pg.click(f'.pad button:text-is("{d}")')


def go(pg, h):
    pg.evaluate(f"location.hash='{h}'")
    pg.wait_for_timeout(350)


def wait_sync(pg):
    pg.evaluate("window.__academy && 0")
    for _ in range(60):
        pending = pg.evaluate("window.__academy.store.d.events.filter(e=>!e.synced).length")
        syncing = pg.evaluate("window.__academy.S.syncing")
        if not pending and not syncing:
            return
        pg.wait_for_timeout(200)
    raise AssertionError('sync did not finish')


def sync_now(pg):
    pg.click('#syncBtn')
    pg.wait_for_timeout(400)
    wait_sync(pg)
    pg.wait_for_timeout(300)


def main():
    srv, be = serve(), start_backend()
    net = Net()
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()

            print('Owner: approvals, settings, studio')
            octx, op = new_page(br, net)
            op.goto(f'http://127.0.0.1:{WEB}/academy.html')
            op.click('.roles button:has-text("CEO")')
            op.fill('#ceoPass', '2468')
            op.click('button:has-text("Sign in")')
            op.wait_for_selector('text=Training overview')
            op.wait_for_timeout(800)
            ok(op.is_visible('text=Training overview'), 'owner signs in with admin PIN')
            ok(op.evaluate('window.__academy.S.backend') == 'ready', 'backend detected as ready')
            go(op, '#/o/content')
            op.click('text=Approve & publish all non-safety lessons')
            op.wait_for_timeout(2500)
            pubs = op.evaluate("window.__academy.lessons().filter(l=>l.status==='published').map(l=>l.id)")
            ok(len(pubs) == 17 and 'L06' not in pubs and 'L01' in pubs, f'bulk publish: 17 non-safety lessons published, safety ones held ({len(pubs)})')
            # safety lesson L06 needs reviewer
            op.evaluate("UI.statusDialog('L06')")
            op.select_option('#sdS', 'approved')
            op.fill('#sdName', '')
            op.click('#modal button:has-text("Save status")')
            op.wait_for_timeout(400)
            ok(op.is_visible('#modal.on'), 'safety approval blocked without reviewer')
            op.fill('#sdName', 'A. Instructor')
            op.fill('#sdQual', 'ISA SUP Instructor, first-aid certified')
            op.click('#modal button:has-text("Save status")')
            op.wait_for_timeout(1200)
            op.evaluate("UI.statusDialog('L06')")
            op.select_option('#sdS', 'published')
            op.click('#modal button:has-text("Save status")')
            op.wait_for_timeout(1200)
            ok(op.evaluate("window.__academy.lessons().find(l=>l.id==='L06').status") == 'published', 'L06 approved with reviewer, then published')
            # settings
            go(op, '#/o/settings')
            op.select_option('#tsBasis', 'daily')
            op.fill('#tsRate', '30')
            op.fill('#tsHours', '6')
            op.fill('#tsCom', '10')
            op.check('#tsOk')
            op.click('text=Save terms')
            op.wait_for_timeout(1200)
            ok('EC$420' in op.inner_text('main'), 'budget planner: 14 days × EC$30 = EC$420 of EC$500')
            op.fill('#tsLen', '1'); op.click('text=Save terms'); op.wait_for_timeout(300)
            ok(op.evaluate("window.__academy.S.settings.trial.lengthDays") == 14, 'a 1-day trial is refused')
            op.fill('#tsLen', '7'); op.click('text=Save terms'); op.wait_for_timeout(1200)
            t7 = op.inner_text('main')
            ok('7-day trial terms' in t7 and 'EC$210' in t7, 'trial length 7 days → budget EC$210')
            op.evaluate("location.reload()"); op.wait_for_timeout(1500)
            ok(op.evaluate("window.__academy.S.settings.trial.lengthDays") == 7, 'trial length survives a reload')
            plan = op.evaluate("window.__academy.planFor(7)")
            got = [l for d in plan for l in d['lessons']]
            ok(len(plan) == 7 and len(got) == 25 and len(set(got)) == 25 and max(len(d['lessons']) for d in plan) <= 5, '7-day plan keeps all 25 lessons, at most 5 a day')
            go(op, '#/o/settings'); op.fill('#tsLen', '14'); op.click('text=Save terms'); op.wait_for_timeout(1200)
            # studio: replace L01 step 1 picture with an annotated owner photo
            go(op, '#/o/edit/L01')
            op.set_input_files('#up-steps\\.0\\.img', os.path.join(ROOT, 'img/academy/photo/hero-960.webp'))
            op.wait_for_selector('#anCv')
            op.wait_for_timeout(500)
            box = op.locator('#anCv').bounding_box()
            op.mouse.move(box['x'] + 40, box['y'] + 40); op.mouse.down(); op.mouse.move(box['x'] + 140, box['y'] + 110); op.mouse.up()
            op.click('#anOk')
            op.wait_for_timeout(300)
            ok(op.is_visible('#modal.on'), 'photo needs a description before use')
            op.fill('#anAlt', 'Our boards lined up on Princess Margaret Beach')
            op.click('#anOk')
            op.wait_for_timeout(2500)
            ok(op.locator('img[data-media]').count() >= 1, 'annotated photo uploaded and shown in editor')
            op.fill('#edNote', 'Real beach photo for step 1')
            op.click('text=Save & submit for review')
            op.wait_for_timeout(1500)
            st = op.evaluate("window.__academy.lessons().find(l=>l.id==='L01')")
            ok(st['status'] == 'awaiting_owner' and st['version'] >= 3, 'edited lesson saved as a new version awaiting review')
            # video link
            go(op, '#/o/video/new')
            op.fill('#vTitle', 'Maker\'s guide: inflating an iSUP')
            op.fill('#vUrl', 'https://www.youtube.com/watch?v=abcdefghijk')
            op.fill('#vSum', 'How to unroll, attach the pump and inflate to the pressure on the board.')
            op.check('#vSafe')
            op.click('text=Save & submit for review')
            op.wait_for_timeout(1200)
            vid = op.evaluate("window.__academy.S.content")
            vids = [k for k in vid if k.startswith('V-')]
            ok(len(vids) == 1 and vid[vids[0]]['status'] == 'awaiting_safety', 'safety video saved awaiting safety review')

            print('Trainee: lessons, quiz, practical, sandbox')
            tnet = Net()
            tctx, tp = new_page(br, tnet)
            tp.goto(f'http://127.0.0.1:{WEB}/academy.html')
            pin(tp, '1357')
            tp.wait_for_selector('text=Who is training?')
            tp.wait_for_timeout(800)
            ok(tp.locator('.who button').count() == 2, 'roster names shown for trainee picker')
            tp.click('.who button:has-text("Kevin Demo")')
            tp.wait_for_timeout(1500)
            ok(tp.is_visible('text=Hi Kevin'), 'trainee home')
            ids = tp.evaluate("window.__academy.lessons().filter(l=>l.status==='published').map(l=>l.id)")
            ok('L01' in ids and 'L04' not in ids, 'trainee only sees published lessons')
            l01 = tp.evaluate("window.__academy.lessons().find(l=>l.id==='L01')")
            ok(l01['version'] == 2, 'trainee keeps the published version while an edit awaits review')
            go(tp, '#/lesson/L01')
            # layout checks
            for sel, label in [('.objective', 'learning objective'), ('.step .n', 'numbered step cards'), ('.listen', 'audio narration buttons'), ('.safety', 'safety notes'), ('a[href="#/quiz/L01"]', 'interactive assessment'), ('#gate', 'completion block')]:
                ok(tp.locator(sel).count() > 0, 'lesson layout has ' + label)
            ok(tp.evaluate("[...document.querySelectorAll('main img')].every(i=>i.hasAttribute('alt') && (i.alt.length>0 || i.closest('.lrow')))"), 'every lesson image has alt text')
            ok(tp.locator('.kind').count() > 0, 'images carry kind labels')
            tp.locator('figure.fig img').first.click()
            ok(tp.is_visible('#lightbox.on'), 'image enlarges in lightbox')
            tp.click('#lightbox button[aria-label="Zoom in"]'); tp.click('#lightbox button[aria-label="Close"]')
            for i in range(tp.locator('.step').count()):
                tp.locator('.step').nth(i).scroll_into_view_if_needed(); tp.wait_for_timeout(120)
            tp.wait_for_timeout(500)
            ok(tp.locator('#gate .ok').count() >= 1, 'looking at every step is recorded')
            ok(tp.locator('button:has-text("Complete lesson")').is_disabled(), 'cannot complete before passing quiz')
            # quiz — answer correctly using the content
            quiz = tp.evaluate("window.__academy.lessons().find(l=>l.id==='L01').quiz")
            go(tp, '#/quiz/L01')
            for q in quiz:
                if q['type'] == 'sequence':
                    for item in q['items']:
                        tp.click(f'.seqpool .seqitem:has-text("{item}")'); tp.wait_for_timeout(80)
                else:
                    tp.click(f'[data-k="{q["answer"]}"]')
                tp.wait_for_timeout(150)
                ok(tp.locator('.explain').count() == 1, 'explanation after answer: ' + q['q'][:40])
                tp.click('#qfb .btn')
                tp.wait_for_timeout(150)
            ok('100%' in tp.inner_text('main'), 'quiz scored 100%')
            go(tp, '#/lesson/L01')
            tp.click('button:has-text("Complete lesson")')
            tp.wait_for_timeout(500)
            ok(tp.is_visible('text=You completed this lesson'), 'lesson completed')
            # wrong attempt on L03 to create an improvement area
            q3 = tp.evaluate("window.__academy.lessons().find(l=>l.id==='L03').quiz")
            go(tp, '#/quiz/L03')
            for q in q3:
                wrong = (q.get('answer', 0) + 1) % max(2, len(q.get('options', [1, 2])))
                if q['type'] == 'sequence':
                    for item in reversed(q['items']):
                        tp.click(f'.seqpool .seqitem:has-text("{item}")'); tp.wait_for_timeout(60)
                else:
                    tp.click(f'[data-k="{wrong}"]')
                tp.wait_for_timeout(100); tp.click('#qfb .btn'); tp.wait_for_timeout(100)
            ok('Not passed yet' in tp.inner_text('main'), 'failed quiz shows retry')
            # role-play
            go(tp, '#/roleplay/RP_NERVOUS')
            for _ in range(3):
                tp.click('.opt >> nth=0'); tp.wait_for_timeout(150)
            ok('100%' in tp.inner_text('main'), 'role-play scored')
            # walkthrough
            go(tp, '#/walk')
            n_walks = tp.locator('a.lrow').count()
            ok(n_walks >= 12, f'{n_walks} platform walkthroughs listed')
            go(tp, '#/walk/W_BOOK')
            ok(tp.locator('.hot').count() >= 1, 'walkthrough highlights the exact button')
            # gear library + live inventory
            go(tp, '#/gear')
            tp.fill('#gq', 'valve'); tp.wait_for_timeout(300)
            ok(tp.locator('.gcard').count() >= 1, 'gear search works')
            go(tp, '#/gear/pfd')
            ok(tp.is_visible('text=Front-view photo') and tp.is_visible('text=not verified yet'), 'equipment profile shows empty photo slots and unverified specs honestly')

            print('Sandbox: no live calls')
            before = len(tnet.calls)
            go(tp, '#/sandbox/shift')
            for c in tp.locator('.sb-c').all(): c.check()
            tp.select_option('#sbWind', 'go'); tp.click('text=Start shift'); tp.wait_for_timeout(200)
            ok(tp.is_visible('h1:has-text("Start a shift")'), 'sandbox rejects wrong weather call')
            tp.select_option('#sbWind', 'caution'); tp.click('text=Start shift'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/gear'); tp.fill('#sbQ', '3'); tp.click('text=Check my answer'); tp.wait_for_timeout(200)
            go(tp, '#/sandbox/create'); tp.select_option('#sbItem', 'SUP'); tp.select_option('#sbBeach', 'Lower Bay'); tp.click('text=Create demo booking'); tp.wait_for_timeout(200)
            go(tp, '#/sandbox/chat'); tp.click('.opt >> nth=0'); tp.wait_for_timeout(1800)
            go(tp, '#/sandbox/payment'); tp.select_option('#sbMethod', 'card'); tp.click('text=Record payment'); tp.wait_for_timeout(200)
            ok('Never take card numbers' in tp.inner_text('main'), 'sandbox blocks taking card numbers')
            tp.select_option('#sbMethod', 'cash'); tp.select_option('#sbGiven', '100'); tp.fill('#sbChange', '60'); tp.click('text=Record payment'); tp.wait_for_timeout(2600)
            go(tp, '#/sandbox/waiver'); tp.check('#sbAgree'); tp.check('#sbAdult')
            tp.locator('#sbSig').scroll_into_view_if_needed(); b = tp.locator('#sbSig').bounding_box(); tp.mouse.move(b['x'] + 20, b['y'] + 60); tp.mouse.down()
            for i in range(20): tp.mouse.move(b['x'] + 20 + i * 10, b['y'] + 60 + (i % 3) * 10)
            tp.mouse.up(); tp.click('text=Save signature'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/assign'); tp.check('.sb-a[value="PB-5"]'); tp.click('button:has-text("Assign")'); tp.wait_for_timeout(200)
            ok('maintenance' in tp.inner_text('#sbFb'), 'sandbox blocks assigning gear in maintenance')
            tp.uncheck('.sb-a[value="PB-5"]'); tp.check('.sb-a[value="PB-1"]'); tp.check('.sb-a[value="LJ-A1"]'); tp.check('.sb-a[value="LJ-A2"]'); tp.click('button:has-text("Assign")'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/proof'); tp.set_input_files('#sbPhoto', os.path.join(ROOT, 'img/academy/photo/hero-480.webp'))
            for c in tp.locator('.sb-p:not([disabled])').all(): c.check()
            tp.click('text=Save proof of delivery'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/close')
            for c in tp.locator('.sb-r').all(): c.check()
            tp.select_option('#sbDmg', 'no'); tp.click('text=Done — close booking'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/report'); tp.check('#sbRepOk'); tp.click('text=Submit practice report'); tp.wait_for_timeout(300)
            go(tp, '#/sandbox/commission'); tp.fill('#sbCom', '25.5'); tp.click('button:has-text("Check")'); tp.wait_for_timeout(1800)
            done = tp.evaluate("Object.keys(window.__academy.sbx().done).length")
            ok(done == 11, f'all 11 sandbox tasks completed ({done}: ' + str(tp.evaluate("Object.keys(window.__academy.sbx().done)")) + ')')
            sandbox_calls = [c for c in tnet.calls[before:] if c not in ('academySync', 'academyState', 'GET:action=academyInfo')]
            ok(not sandbox_calls, 'sandbox made no booking/payment/inventory calls: ' + str(sandbox_calls))
            ok(not any(x in ''.join(tnet.bodies[before:]) for x in ('SBX-', 'Demo Guest', 'sbSig', 'Lower Bay')), 'no sandbox booking, guest or signature data left the phone')

            print('Practical + sign-off + clearance loop')
            go(tp, '#/lesson/L06')
            for i in range(tp.locator('.step').count()):
                tp.locator('.step').nth(i).scroll_into_view_if_needed(); tp.wait_for_timeout(100)
            q6 = tp.evaluate("window.__academy.lessons().find(l=>l.id==='L06').quiz")
            go(tp, '#/quiz/L06')
            for q in q6:
                if q['type'] == 'sequence':
                    for item in q['items']: tp.click(f'.seqpool .seqitem:has-text("{item}")'); tp.wait_for_timeout(60)
                else: tp.click(f'[data-k="{q["answer"]}"]')
                tp.wait_for_timeout(100); tp.click('#qfb .btn'); tp.wait_for_timeout(100)
            go(tp, '#/lesson/L06')
            tp.click('text=Supervisor: record the check')
            tp.fill('#pcWho', 'Shamar Demo'); tp.click('text=Record check'); tp.wait_for_timeout(300)
            ok(tp.is_visible('#modal.on'), 'practical check needs every item ticked')
            for c in tp.locator('.pc').all(): c.check()
            tp.fill('#pcWho', 'Kevin Demo'); tp.click('text=Record check'); tp.wait_for_timeout(300)
            ok(tp.is_visible('#modal.on'), 'trainee cannot sign their own practical')
            tp.fill('#pcWho', 'Shamar Demo'); tp.click('text=Record check'); tp.wait_for_timeout(500)
            tp.click('button:has-text("Complete lesson")'); tp.wait_for_timeout(400)
            ok(tp.is_visible('text=Waiting for owner sign-off'), 'safety lesson waits for owner sign-off')

            print('Offline then reconnect')
            tctx.set_offline(True)
            tp.evaluate("UI.walkDone('W_SIGNIN')"); tp.wait_for_timeout(300)
            pend = tp.evaluate("window.__academy.store.d.events.filter(e=>!e.synced).length")
            ok(pend >= 1, f'offline progress saved on phone ({pend} waiting)')
            ok('offline' in tp.get_attribute('#syncBtn', 'class'), 'sync badge shows offline')
            tctx.set_offline(False)
            tp.evaluate("window.dispatchEvent(new Event('online'))")
            wait_sync(tp)
            ok(tp.evaluate("window.__academy.store.d.events.filter(e=>!e.synced).length") == 0, 'progress synced when signal returns')

            print('Owner monitors remotely and signs off')
            go(op, '#/o/overview'); sync_now(op)
            go(op, '#/o/overview')
            ok('Kevin Demo' in op.inner_text('main'), 'trainee appears on owner dashboard')
            go(op, '#/o/signoffs')
            ok('Life jacket selection' in op.inner_text('main'), 'pending practical shows in sign-off queue')
            op.click('button:has-text("Review & decide")')
            op.fill('#soNote', 'Good lift test.'); op.click('text=Approve sign-off'); op.wait_for_timeout(500)
            wait_sync(op)
            kid = op.evaluate("window.__academy.S.roster.find(r=>r.name==='Kevin Demo').id")
            go(op, f'#/o/trainee/{kid}')
            op.fill('#tStart', time.strftime('%Y-%m-%d')); op.click('text=Save trial details'); op.wait_for_timeout(1200)
            op.click('text=Log a mistake'); op.select_option('#mkArea', 'Equipment care'); op.fill('#mkText', 'Left a board in the sun'); op.click('#modal button:has-text("Save")'); op.wait_for_timeout(500)
            wait_sync(op); go(op, f'#/o/trainee/{kid}')
            txt = op.inner_text('main')
            ok('Day 1 of 14' in txt, 'trial start set → day 1 of 14')
            ok('Equipment care' in txt and 'Equipment identification: quiz not passed' in txt, 'improvement areas from quiz + mistake log')
            ok('Signed off' in txt, 'sign-off reflected in trainee table')

            print('Trainee sees clearance + terms')
            sync_now(tp); go(tp, '#/home')
            home = tp.inner_text('main')
            ok('Trial day 1 of 14' in home, 'trainee sees trial day')
            cleared = tp.evaluate("window.__academy.S.content && document.querySelectorAll('.pill.good').length")
            ok('Cleared' in home, 'clearance for life jackets granted after sign-off')
            go(tp, '#/trial')
            ok('EC$30 per day' in tp.inner_text('main') and '10%' in tp.inner_text('main'), 'trainee sees approved pay and commission terms')

            ok(not op._errs and not tp._errs, 'no JavaScript errors: ' + str(op._errs + tp._errs))
            br.close()
    finally:
        be.kill(); srv.shutdown()
    print(f'\nacademy e2e: {len(checks)} checks passed')


if __name__ == '__main__':
    main()
