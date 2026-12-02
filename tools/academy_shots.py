#!/usr/bin/env python3
"""Captures real screens of the staff app and booking page for the Academy's
walkthroughs, filled with DEMO data (the backend is mocked — nothing live is
touched). Writes img/academy/shots/*.webp and academy-walkthroughs.js.

Run from the repo root:  python3 tools/academy_shots.py
"""
import json, os, threading, functools, io
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SHOTS = os.path.join(ROOT, 'img', 'academy', 'shots')
os.makedirs(SHOTS, exist_ok=True)
PORT = 8765
VW, VH = 390, 760

TODAY = '2026-12-14'
BOOKINGS = [
    {'ref': 'APR-DEMO1', 'fname': 'Demo', 'lname': 'Guest (Sam)', 'phone': '+1 000 000 0000', 'datetime': TODAY + 'T10:00', 'groupSize': '2', 'kidsCount': '0',
     'gear': '2× Paddle Board', 'duration': 'Half Day', 'notes': 'Princess Margaret Beach · first time paddling', 'status': 'pending'},
    {'ref': 'APR-DEMO2', 'fname': 'Demo', 'lname': 'Guest (Ana)', 'phone': '+1 000 000 0001', 'datetime': TODAY + 'T13:30', 'groupSize': '3', 'kidsCount': '1',
     'gear': '1× Paddle Board, 2× Snorkel Set', 'duration': 'Full Day', 'notes': 'Lower Bay', 'status': 'confirmed'},
    {'ref': 'APR-DEMO3', 'fname': 'Demo', 'lname': 'Guest (Lee)', 'phone': '+1 000 000 0002', 'datetime': TODAY + 'T08:30', 'groupSize': '1', 'kidsCount': '0',
     'gear': '1× Floating Tube', 'duration': '1 Hour', 'notes': 'Friendship Bay', 'status': 'done'},
]
for b in BOOKINGS:
    for k in ('driverLat', 'driverLng', 'driverLocAt', 'assignedDriverName'):
        b.setdefault(k, 'N/A')
CHATS = [{'convo': 'a' * 32, 'tag': 'aaaaaa', 'name': 'Demo Guest (Maria)', 'lastText': 'Is the paddleboard OK for my 9-year-old?', 'lastFrom': 'guest', 'lastAt': TODAY + 'T09:12:00Z', 'count': 1}]
THREAD = [{'from': 'guest', 'name': 'Demo Guest (Maria)', 'text': 'Hi! Is the paddleboard OK for my 9-year-old? Do you have kids\' life jackets?', 'at': TODAY + 'T09:12:00Z'}]


def mock(route):
    req = route.request
    body = {}
    try:
        body = json.loads(req.post_data or '{}')
    except Exception:
        pass
    a = body.get('action') or (req.url.split('action=')[1].split('&')[0] if 'action=' in req.url else '')
    out = {'ok': True}
    if a == 'verifyPin': out = {'ok': True, 'token': 'demo-token'}
    elif a == 'getDispatchBookings': out = {'ok': True, 'bookings': BOOKINGS}
    elif a == 'getServiceStatus': out = {'ok': True, 'status': {'KAY': {'off': True, 'reason': 'Coming soon'}}, 'bankGuide': False}
    elif a == 'getDrivers': out = {'ok': True, 'drivers': []}
    elif a == 'staffGetChats': out = {'ok': True, 'chats': CHATS}
    elif a == 'staffGetChatThread': out = {'ok': True, 'messages': THREAD}
    elif a == 'getAvailability': out = {'ok': True, 'available': {k: 5 for k in ('SUP', 'KAY', 'KAY2', 'SNK', 'FLT', 'FLC', 'BPG', 'LJA', 'LJK')}, 'deals': []}
    elif a == 'getWeather': out = {'ok': True, 'weather': {'status': 'good', 'windNowKmh': 14, 'conditionLabel': 'Sunny', 'conditionIcon': '☀️', 'checkedAt': TODAY + 'T07:00:00Z'}}
    elif a in ('getSitePhotos',): out = {'ok': True, 'photos': {}}
    elif a == 'getPublicTeam': out = {'ok': True, 'team': []}
    elif a == 'checkBooking': out = {'ok': True, 'found': True, 'status': 'pending'}
    elif a == 'payLink': out = {'ok': True, 'url': None}
    elif body.get('fname'): out = {'ok': True, 'ref': body.get('ref', 'APR-DEMO9')}
    route.fulfill(status=200, content_type='application/json', body=json.dumps(out))


def serve():
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a, **k):
            pass
    h = functools.partial(Quiet, directory=ROOT)
    s = ThreadingHTTPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


def save(page, name):
    png = page.screenshot()
    im = Image.open(io.BytesIO(png)).convert('RGB')
    for W in (480, 960):
        x = im.copy()
        if x.width > W:
            x = x.resize((W, round(x.height * W / x.width)), Image.LANCZOS)
        x.save(os.path.join(SHOTS, f'{name}-{W}.webp'), 'WEBP', quality=80, method=6)


def box(page, sel, pad=6):
    el = page.locator(sel).first
    b = el.bounding_box()
    if not b:
        raise RuntimeError('no box for ' + sel)
    x, y, w, h = b['x'] - pad, b['y'] - pad, b['width'] + pad * 2, b['height'] + pad * 2
    x, y = max(0, x), max(0, y)
    w, h = min(VW - x, w), min(VH - y, h)
    return {'x': round(100 * x / VW, 2), 'y': round(100 * y / VH, 2), 'w': round(100 * w / VW, 2), 'h': round(100 * h / VH, 2)}


def tbox(page, text, pad=6):
    el = page.get_by_text(text, exact=False).first
    b = el.bounding_box()
    x, y, w, h = b['x'] - pad, b['y'] - pad, b['width'] + pad * 2, b['height'] + pad * 2
    x, y = max(0, x), max(0, y)
    return {'x': round(100 * x / VW, 2), 'y': round(100 * y / VH, 2), 'w': round(100 * min(VW - x, w) / VW, 2), 'h': round(100 * min(VH - y, h) / VH, 2)}


def scroll_to(page, sel, top=120):
    page.evaluate("""([s,t]) => { const e=document.querySelector(s); if(!e) return; const r=e.getBoundingClientRect(); window.scrollBy(0, r.top - t); }""", [sel, top])
    page.wait_for_timeout(250)


def main():
    srv = serve()
    shots = {}
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={'width': VW, 'height': VH}, device_scale_factor=2.5, is_mobile=True, has_touch=True,
                             service_workers='block', timezone_id='America/St_Vincent')
        ctx.route('**/script.google.com/**', mock)
        ctx.route('**/aquatic-platform.onrender.com/**', lambda r: r.fulfill(status=200, body='{}', content_type='application/json'))
        ctx.route('**/api.open-meteo.com/**', lambda r: r.fulfill(status=200, body='{}', content_type='application/json'))
        page = ctx.new_page()

        # ── Dispatch: sign in ──
        page.goto(f'http://127.0.0.1:{PORT}/dispatch.html')
        page.wait_for_timeout(600)
        page.click('#keepSignedIn')
        for d in '51':
            page.click(f'.pin-btn:text-is("{d}")')
        save(page, 'dispatch-pin')
        shots['dispatch-pin'] = {'keep': box(page, 'label:has(#keepSignedIn)'), 'pad': box(page, '.pin-pad'), 'forgot': box(page, 'a[href*="forgot"], a[href*="PIN"]')}
        for d in '50':
            page.click(f'.pin-btn:text-is("{d}")')
        page.wait_for_selector('#app', state='visible')
        page.wait_for_timeout(900)
        # list
        scroll_to(page, '.refresh', 70)
        save(page, 'dispatch-list')
        shots['dispatch-list'] = {'refresh': box(page, '.refresh'), 'status': box(page, '.status-pill'), 'confirm': box(page, '.btn.confirm[data-ref]'), 'guest': box(page, '.card .btn.wa')}
        # delivering card (2nd card = confirmed)
        scroll_to(page, '.card:nth-child(2)', 40)
        save(page, 'dispatch-delivering')
        shots['dispatch-delivering'] = {'start': box(page, '.card:nth-child(2) button:has-text("Start Delivery")'), 'share': box(page, '.card:nth-child(2) button:has-text("Share Location")'),
                                        'done': box(page, '.card:nth-child(2) .done-btn'), 'card': box(page, '.card:nth-child(2)', 2)}
        # services
        page.evaluate('window.scrollTo(0,0)')
        page.click('#svcPanel summary')
        page.wait_for_timeout(400)
        scroll_to(page, '#svcPanel', 10)
        save(page, 'dispatch-services')
        shots['dispatch-services'] = {'panel': box(page, '#svcPanel summary'), 'list': box(page, '#svcList', 0), 'off': box(page, '#svcList .svc-toggle.turn-off'),
                                      'on': box(page, '#svcList .svc-toggle.turn-on')}
        page.click('#svcPanel summary')
        # chats
        page.click('#chatPanel summary')
        page.wait_for_timeout(500)
        page.fill('#staffName', 'Jay')
        scroll_to(page, '#chatPanel', 10)
        save(page, 'dispatch-chats')
        shots['dispatch-chats'] = {'name': box(page, '#staffName'), 'row': box(page, '.chat-row')}
        page.click('.chat-row')
        page.wait_for_timeout(500)
        page.fill('#chatReply', 'Hi! Yes — kids can join with an adult, and kids\' life jackets are free. What time suits you?')
        scroll_to(page, '#chatThread', 10)
        save(page, 'dispatch-chat')
        shots['dispatch-chat'] = {'msgs': box(page, '#chatThreadMsgs'), 'reply': box(page, '#chatReply'), 'send': box(page, '#chatReplyBtn')}

        # ── Booking page ──
        page2 = ctx.new_page()
        page2.goto(f'http://127.0.0.1:{PORT}/index.html')
        page2.wait_for_timeout(1500)
        page2.evaluate("""() => { document.querySelectorAll('[id*="cookie"],[class*="cookie"],[id*="chatFab"],[class*="chat-fab"],.help-fab,#helpFab').forEach(e=>e.style.display='none'); }""")
        page2.fill('#datetime', TODAY + 'T10:00')
        page2.select_option('#beach', 'Princess Margaret Beach')
        page2.wait_for_timeout(300)
        # pick paddle board +1
        sup = page2.locator('#gearGrid [onclick*="SUP"], #gearGrid button:has-text("+")').first
        sup.click()
        page2.wait_for_timeout(300)
        page2.locator('#durGrid > *').nth(3).click()
        page2.wait_for_timeout(300)
        scroll_to(page2, '#gearGrid', 140)
        save(page2, 'booking-gear')
        shots['booking-gear'] = {'gear': box(page2, '#gearGrid > *:first-child', 2)}
        scroll_to(page2, '#durGrid', 200)
        shots['booking-gear-2'] = {'dur': box(page2, '#durGrid', 2), 'next': box(page2, '#btnNext')}
        save(page2, 'booking-duration')
        page2.evaluate('window.scrollTo(0,0)')
        scroll_to(page2, '#datetime', 150)
        shots['booking-when'] = {'when': box(page2, '#datetime'), 'beach': box(page2, '#beach')}
        save(page2, 'booking-when')
        page2.click('#btnNext')
        page2.wait_for_timeout(500)
        page2.fill('#fname', 'Demo')
        page2.fill('#lname', 'Guest')
        page2.fill('#phone', '+1 000 000 0000')
        page2.select_option('#groupSize', '2')
        scroll_to(page2, '#fname', 160)
        save(page2, 'booking-details')
        shots['booking-details'] = {'name': box(page2, '.form-row'), 'phone': box(page2, '#phone'), 'group': box(page2, '#groupSize')}
        page2.check('#waiverAccepted')
        c = page2.locator('#waiverSigCanvas').bounding_box()
        page2.mouse.move(c['x'] + 30, c['y'] + c['height'] * .6)
        page2.mouse.down()
        for i in range(1, 30):
            page2.mouse.move(c['x'] + 30 + i * 8, c['y'] + c['height'] * (.6 - .25 * ((i % 6) / 6)))
        page2.mouse.up()
        page2.wait_for_timeout(300)
        scroll_to(page2, '#waiverCheck', 120)
        save(page2, 'booking-waiver')
        shots['booking-waiver'] = {'tick': box(page2, '#waiverCheck'), 'sign': box(page2, '#waiverSigCanvas')}
        scroll_to(page2, '#btnBook', 360)
        shots['booking-confirm'] = {'book': box(page2, '#btnBook')}
        save(page2, 'booking-confirm')
        page2.click('#btnBook')
        page2.wait_for_timeout(2500)
        scroll_to(page2, '#successScreen', 70)
        save(page2, 'booking-success')
        try:
            shots['booking-success'] = {'ref': box(page2, '#successScreen [id*="ef"], #successScreen strong'), 'deposit': box(page2, '#successScreen [class*="dep"], #successScreen [id*="dep"]')}
        except Exception:
            shots['booking-success'] = {}

        # ── Field app (handover + delivery proof) ──
        page3 = ctx.new_page()
        page3.goto(f'http://127.0.0.1:{PORT}/field-app.html')
        page3.wait_for_timeout(1500)
        page3.locator('input').first.fill('5150')
        page3.get_by_text('SIGN IN', exact=False).first.click(); page3.wait_for_timeout(1000)
        page3.get_by_text('SIGN IN AS', exact=False).first.click(); page3.wait_for_timeout(1000)
        page3.get_by_text('Demo Guest (Ana)', exact=False).first.click(); page3.wait_for_timeout(900)
        save(page3, 'field-job')
        shots['field-job'] = {'status': tbox(page3, 'DELIVERING'), 'workflow': tbox(page3, 'WORKFLOW'), 'scan': tbox(page3, 'SCAN & CHECK OUT')}
        page3.get_by_text('SCAN & CHECK OUT', exact=False).first.click(); page3.wait_for_timeout(800)
        page3.get_by_text('MARK ALL', exact=False).first.click(); page3.wait_for_timeout(700)
        save(page3, 'field-scan')
        shots['field-scan'] = {'mark': tbox(page3, 'MARK ALL'), 'safety': tbox(page3, 'SAFETY PREFLIGHT'), 'next': tbox(page3, 'CONTINUE TO WAIVER')}
        page3.get_by_text('CONTINUE TO WAIVER', exact=False).first.click(); page3.wait_for_timeout(900)
        open('/tmp/apr/field-waiver.txt', 'w').write(page3.inner_text('body'))
        for _ in range(2):
            page3.get_by_text('TAP TO CONFIRM', exact=False).first.click(); page3.wait_for_timeout(250)
        cv = page3.locator('canvas').first
        cv.scroll_into_view_if_needed(); page3.evaluate("document.querySelector('canvas').scrollIntoView({block:'center'})"); page3.wait_for_timeout(400)
        c = cv.bounding_box()
        page3.mouse.move(c['x'] + 20, c['y'] + c['height'] * .6); page3.mouse.down()
        for i in range(1, 24):
            page3.mouse.move(c['x'] + 20 + i * 8, c['y'] + c['height'] * (.6 - .3 * ((i % 5) / 5)))
        page3.mouse.up(); page3.wait_for_timeout(300)
        page3.evaluate("document.querySelector('canvas').scrollIntoView({block:'end'})"); page3.wait_for_timeout(300)
        save(page3, 'field-handover')
        shots['field-handover'] = {'acks': tbox(page3, 'GUEST ACKNOWLEDGES'), 'sign': box(page3, 'canvas')}
        page3.get_by_text('delivery proof', exact=False).first.click(); page3.wait_for_timeout(1500)
        open('/tmp/apr/field-deliver.txt', 'w').write(page3.inner_text('body'))
        save(page3, 'field-proof')
        try:
            shots['field-proof'] = {'photo': tbox(page3, 'capture delivery photo')}
        except Exception as e:
            shots['field-proof'] = {}
        br.close()

    srv.shutdown()
    with open('/tmp/apr/shots.json', 'w') as f:
        json.dump(shots, f, indent=1)
    print(json.dumps(shots, indent=1))


if __name__ == '__main__':
    main()
