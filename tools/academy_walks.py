#!/usr/bin/env python3
"""Builds academy-walkthroughs.js.

1. Captures Academy screens (sandbox + shift report) for the steps that are
   not in the live staff app yet.
2. Combines them with the live-app hotspots from tools/academy_shots.py
   (saved to img/academy/shots/hotspots.json).

Run after academy_shots.py:  python3 tools/academy_walks.py
"""
import json, os, sys, subprocess, time, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import academy_shots as A
from playwright.sync_api import sync_playwright

ROOT = A.ROOT
HOT = os.path.join(A.SHOTS, 'hotspots.json')


def capture_academy(shots):
    srv = A.serve()
    be = subprocess.Popen(['node', os.path.join(ROOT, 'tests', 'academy-mock-backend.js'), '8791'], stdout=subprocess.DEVNULL)
    time.sleep(0.8)

    def fwd(route):
        req = route.request
        q = req.url.split('?', 1)[1] if '?' in req.url else ''
        r = urllib.request.Request('http://127.0.0.1:8791/' + ('?' + q if q else ''), data=req.post_data.encode() if req.post_data else None, method=req.method)
        route.fulfill(status=200, content_type='application/json', body=urllib.request.urlopen(r).read())
    try:
        with sync_playwright() as p:
            br = p.chromium.launch()
            ctx = br.new_context(viewport={'width': A.VW, 'height': A.VH}, device_scale_factor=2.5, is_mobile=True, has_touch=True, service_workers='block')
            ctx.route('**/script.google.com/**', fwd)
            pg = ctx.new_page()
            pg.goto(f'http://127.0.0.1:{A.PORT}/academy.html')
            pg.wait_for_timeout(500)
            for d in '5150':
                pg.click(f'.pad button:text-is("{d}")')
            pg.wait_for_selector('.who button')
            pg.click('.who button:has-text("Kevin Demo")')
            pg.wait_for_timeout(800)
            # make a demo booking so the payment / assign screens have data
            pg.evaluate("location.hash='#/sandbox/create'"); pg.wait_for_timeout(300)
            pg.select_option('#sbItem', 'SUP'); pg.select_option('#sbBeach', 'Lower Bay'); pg.click('text=Create demo booking'); pg.wait_for_timeout(400)

            def at(h, name, keys):
                pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(400)
                return name, keys
            pg.evaluate("location.hash='#/sandbox/payment'"); pg.wait_for_timeout(400)
            pg.select_option('#sbMethod', 'cash'); pg.select_option('#sbGiven', '100'); pg.fill('#sbChange', '60')
            A.scroll_to(pg, '.card', 120)
            A.save(pg, 'sbx-payment')
            shots['sbx-payment'] = {'method': A.box(pg, '#sbMethod'), 'change': A.box(pg, '#sbChange'), 'record': A.box(pg, 'button:has-text("Record payment")')}
            pg.evaluate("location.hash='#/sandbox/assign'"); pg.wait_for_timeout(400)
            pg.check('.sb-a[value="PB-1"]'); pg.check('.sb-a[value="LJ-A1"]'); pg.check('.sb-a[value="LJ-A2"]')
            A.scroll_to(pg, 'h1', 80)
            A.save(pg, 'sbx-assign')
            shots['sbx-assign'] = {'need': A.box(pg, 'main > p'), 'maint': A.box(pg, 'label:has(.sb-a[value="PB-5"])')}
            pg.evaluate("location.hash='#/sandbox/commission'"); pg.wait_for_timeout(400)
            pg.fill('#sbCom', '25.50')
            A.scroll_to(pg, 'h1', 80)
            A.save(pg, 'sbx-commission')
            shots['sbx-commission'] = {'rate': A.box(pg, 'main p:has-text("Commission rate")'), 'answer': A.box(pg, '#sbCom')}
            pg.evaluate("location.hash='#/tool/shift'"); pg.wait_for_timeout(400)
            for c in pg.locator('.sh-c').all()[:3]:
                c.check()
            pg.fill('#shDone', 'APR-7KQ2, APR-9XB1')
            A.scroll_to(pg, 'h1', 70)
            A.save(pg, 'tool-shift')
            shots['tool-shift'] = {'checks': A.box(pg, 'label:has(.sh-c[data-k="0"])'), 'done': A.box(pg, '#shDone')}
            A.scroll_to(pg, '#shDmg', 260)
            A.save(pg, 'tool-shift-send')
            shots['tool-shift-send'] = {'cash': A.box(pg, '.card:has-text("Cash:")'), 'send': A.box(pg, 'button:has-text("Send to Delroy")')}
            br.close()
    finally:
        be.kill(); srv.shutdown()


def sh(name, alt, kind='screenshot'):
    return {'src': f'img/academy/shots/{name}-960.webp', 'sm': f'img/academy/shots/{name}-480.webp', 'alt': alt, 'kind': kind}


def build(H):
    def S(name, keys, t, c, alt, kind='screenshot'):
        return {'img': sh(name, alt, kind), 'hot': [H[name][k] for k in keys if H.get(name, {}).get(k) and H[name][k]['h'] > 0], 't': t, 'c': c}
    STAFF, BOOK, FIELD, ACAD = 'Staff app (dispatch)', 'Booking page', 'Field app', 'Staff Academy'
    W = [
        {'id': 'W_SIGNIN', 'title': 'Sign in', 'app': STAFF, 'steps': [
            S('dispatch-pin', ['keep'], 'Tick "Keep me signed in" — your own phone only', 'Tick this before typing your PIN, so guest calls reach you for 12 hours. Never on someone else\'s phone.', 'Staff app PIN screen with the keep-signed-in box'),
            S('dispatch-pin', ['pad'], 'Type your 4-digit staff PIN', 'Delroy gives you the PIN in person. Never share it.', 'Staff app PIN keypad'),
            S('dispatch-pin', ['forgot'], 'Forgot your PIN?', 'Tap here to message Delroy for a reset.', 'Forgot PIN link on the sign-in screen')]},
        {'id': 'W_SHIFT', 'title': 'Start a shift', 'app': STAFF, 'sandbox': 'shift', 'noteShort': 'Checklist — no button yet',
         'note': 'There is no "start shift" button in the staff app yet. Starting a shift means signing in and doing these checks, plus the wind reading.', 'steps': [
            S('dispatch-pin', ['pad'], 'Sign in', 'Sign in on your own phone with your staff PIN.', 'Staff app PIN keypad'),
            S('dispatch-services', ['panel'], 'Check what is switched off', 'Open Equipment & Services. Anything marked not available stays off until fixed.', 'Equipment and Services panel'),
            S('dispatch-list', ['refresh'], 'Refresh today\'s bookings', 'Tap Refresh to load the newest bookings.', 'Refresh button above the bookings list'),
            S('dispatch-list', ['status'], 'Look for Pending bookings', 'Pending means a guest is waiting for an answer. Deal with these first.', 'A pending booking status label')]},
        {'id': 'W_GEAR', 'title': 'View available equipment', 'app': STAFF, 'sandbox': 'gear', 'steps': [
            S('dispatch-services', ['panel'], 'Open Equipment & Services', 'It lists every type of gear and service guests can book.', 'Equipment and Services heading'),
            S('dispatch-services', ['list'], 'Green = available', 'Each line shows if guests can book it right now.', 'List of gear with availability'),
            S('dispatch-services', ['off'], 'Turn something off', 'Broken or unsafe? Tap Turn Off, pick a reason. Guests see it straight away.', 'Turn Off button'),
            S('dispatch-services', ['on'], 'Turn it back on', 'When it is ready again, tap Make Available — or guests can\'t book it.', 'Make Available button')]},
        {'id': 'W_BOOK', 'title': 'Create a booking', 'app': BOOK, 'sandbox': 'create', 'steps': [
            S('booking-when', ['when', 'beach'], 'Date, time and beach', 'Pick when and which beach.', 'Booking page date and beach fields'),
            S('booking-gear', ['gear'], 'Choose the gear', 'Tap + to add items. The tick shows what is selected.', 'Gear cards with plus and minus buttons'),
            S('booking-duration', ['dur', 'next'], 'Choose how long, then Continue', 'The summary shows the total.', 'Duration buttons and Continue'),
            S('booking-details', ['name', 'phone', 'group'], 'Guest details', 'Name, WhatsApp number and group size. Add children if any.', 'Guest details form'),
            S('booking-waiver', ['tick', 'sign'], 'Guest agrees and signs', 'The guest ticks the waiver and signs with a finger.', 'Waiver tick box and signature pad'),
            S('booking-confirm', ['book'], 'Confirm Booking', 'Check the total, then tap Confirm Booking.', 'Confirm Booking button'),
            S('booking-success', ['ref', 'deposit'], 'Note the reference', 'The booking appears as Pending in the staff app. The deposit to hold the slot is shown here.', 'Booking received screen with reference and deposit')]},
        {'id': 'W_CHAT', 'title': 'Respond to customers', 'app': STAFF, 'sandbox': 'chat', 'steps': [
            S('dispatch-chats', ['name'], 'Type your first name once', 'Guests see it on your replies.', 'First name box in Guest Chats'),
            S('dispatch-chats', ['row'], 'Open the chat that is waiting', 'A gold border means the guest is waiting for an answer.', 'A waiting guest chat'),
            S('dispatch-chat', ['msgs'], 'Read the whole message', 'Answer every question the guest asked.', 'Guest chat messages'),
            S('dispatch-chat', ['reply', 'send'], 'Reply and send', 'Friendly, clear, and help them book.', 'Reply box and Send reply button')]},
        {'id': 'W_PAY', 'title': 'Record a payment', 'app': ACAD + ' sandbox', 'sandbox': 'payment', 'noteShort': 'Not in the live app yet',
         'note': 'Staff cannot record payments in the live app yet. Today: count it, then message Delroy the booking reference, amount and method — he records it in admin. This walkthrough uses the training sandbox.', 'steps': [
            S('sbx-payment', ['method'], 'Choose how the guest pays', 'Cash, or bank transfer arranged by Delroy. Never write down card numbers.', 'Payment method choice in the sandbox', 'sandbox'),
            S('sbx-payment', ['change'], 'Work out the change', 'Count the cash in front of the guest, then count the change back.', 'Change field in the sandbox', 'sandbox'),
            S('sbx-payment', ['record'], 'Record it — and tell Delroy', 'In real life, message Delroy: reference · amount · method.', 'Record payment button in the sandbox', 'sandbox')]},
        {'id': 'W_WAIVER', 'title': 'Complete a waiver', 'app': BOOK + ' and ' + FIELD, 'sandbox': 'waiver', 'steps': [
            S('booking-waiver', ['tick', 'sign'], 'Online, when booking', 'Most guests tick and sign on the booking page.', 'Online waiver on the booking page'),
            S('field-handover', ['acks'], 'At handover: confirm the safety points', 'If not signed yet, open the job in the field app. The guest confirms each point.', 'Field app guest acknowledgements'),
            S('field-handover', ['sign'], 'Guest signs on your phone', 'An adult signs for children. No signature — no gear.', 'Field app signature box')]},
        {'id': 'W_ASSIGN', 'title': 'Assign equipment', 'app': ACAD + ' sandbox', 'sandbox': 'assign', 'noteShort': 'Not in the live app yet',
         'note': 'The live apps do not record which board codes go to which booking yet. Write the codes on the delivery record and in your WhatsApp photo message. Practise picking the right codes here.', 'steps': [
            S('sbx-assign', ['need'], 'Read what the booking needs', 'Gear plus one life jacket per person.', 'What the booking needs, in the sandbox', 'sandbox'),
            S('sbx-assign', ['maint'], 'Never pick gear in maintenance', 'Items marked Maintenance cannot go out.', 'An item marked maintenance in the sandbox', 'sandbox')]},
        {'id': 'W_DELIVER', 'title': 'Deliver and hand over', 'app': STAFF + ' and ' + FIELD, 'steps': [
            S('dispatch-delivering', ['start'], 'Leaving? Tap Start Delivery', 'Your location is shared every minute while the app stays open.', 'Start Delivery button'),
            S('dispatch-delivering', ['share'], 'Share Location any time', 'Sends your position once.', 'Share Location button'),
            S('field-job', ['status'], 'In the field app, the job card', 'Shows guest, gear and the handover steps. The status buttons are at the top.', 'Field app job card'),
            S('field-handover', ['acks'], 'Life jackets, briefing, conditions', 'Fit jackets, brief, then the guest confirms each point.', 'Field app acknowledgements')]},
        {'id': 'W_PROOF', 'title': 'Upload proof of delivery', 'app': FIELD, 'sandbox': 'proof', 'noteShort': 'Photo not saved yet — use WhatsApp',
         'note': 'The photo step in the field app does not save the photo yet. Take it anyway, and also send it to the team WhatsApp — that is the record until photo upload is built.', 'steps': [
            S('field-handover', ['sign'], 'Signature first', 'The guest signs and confirms the safety points.', 'Field app signature box'),
            S('field-proof', ['photo'], 'Delivery photo', 'Gear, guests and life jackets all in the frame. Then send it on WhatsApp too.', 'Field app delivery photo step')]},
        {'id': 'W_CLOSE', 'title': 'Close a booking', 'app': STAFF, 'sandbox': 'close', 'steps': [
            S('dispatch-delivering', ['card'], 'Find the booking', 'Check the guest and gear on the card.', 'A booking card in the staff app'),
            S('dispatch-delivering', ['done'], 'Tap Done — only when everything is back', 'Count and check all gear first. Done frees the gear for other guests.', 'Done button')]},
        {'id': 'W_REPORT', 'title': 'Submit a daily report', 'app': ACAD, 'steps': [
            S('tool-shift', ['checks'], 'Tick the closing checks', 'Open Practice → Shift report. Tick only what is really done.', 'Shift report checklist'),
            S('tool-shift', ['done'], 'List the bookings you completed', 'Use the booking references.', 'Bookings completed field'),
            S('tool-shift-send', ['cash'], 'Cash from the Cash Counter', 'Your count appears here. Report any difference exactly.', 'Cash summary in the shift report'),
            S('tool-shift-send', ['send'], 'Send to Delroy on WhatsApp', 'WhatsApp opens with the report written. You press send.', 'Send to Delroy button')]},
        {'id': 'W_COMMISSION', 'title': 'Review your commission', 'app': ACAD + ' sandbox', 'sandbox': 'commission', 'noteShort': 'Statement comes from Delroy',
         'note': 'Staff cannot see commission in the live app. Delroy sends your statement. Your approved rate is under My trial. Practise the sum here.', 'steps': [
            S('sbx-commission', ['rate'], 'Know your rate', 'Commission is a % of completed bookings credited to you.', 'Commission rate in the sandbox', 'sandbox'),
            S('sbx-commission', ['answer'], 'Add your sales, times the rate', 'Then check it matches Delroy\'s statement.', 'Commission answer field', 'sandbox')]},
    ]
    return W


def main():
    H = json.load(open('/tmp/apr/shots.json')) if os.path.exists('/tmp/apr/shots.json') else json.load(open(HOT))
    capture_academy(H)
    H['booking-duration'] = H.pop('booking-gear-2', H.get('booking-duration', {}))
    json.dump(H, open(HOT, 'w'), indent=1)
    W = build(H)
    for w in W:
        for s in w['steps']:
            assert os.path.exists(os.path.join(ROOT, s['img']['src'])), s['img']['src']
    js = ('/* Generated by tools/academy_walks.py — real screens of our apps with DEMO data.\n'
          '   Hotspots are % of the screenshot. Re-run the tools to refresh. */\nwindow.ACADEMY_WALKS = ' + json.dumps(W, indent=1, ensure_ascii=False) + ';\n')
    open(os.path.join(ROOT, 'academy-walkthroughs.js'), 'w').write(js)
    print('walkthroughs:', len(W), 'steps:', sum(len(w['steps']) for w in W), 'missing hotspots:', [(w['id'], i) for w in W for i, s in enumerate(w['steps']) if not s['hot']])


if __name__ == '__main__':
    main()
