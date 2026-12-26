#!/usr/bin/env python3
"""Rental agreement and checklist, end to end, in a phone-sized browser against
the real Code.gs (in-memory fake). Nothing live is touched.

    python3 tests/contracts_e2e.py [folder for screenshots]
"""
import datetime, io, json, os, re, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
import academy_e2e as H
from playwright.sync_api import sync_playwright
H.WEB, H.API = 8777, 8797
ok, W = H.ok, 'http://127.0.0.1:8777/'
SHOTS = sys.argv[1] if len(sys.argv) > 1 else None


class Net(H.Net):
    down = False
    def route(self, route):
        if self.down: return route.abort('internetdisconnected')
        return super().route(route)


def api(body):
    r = urllib.request.Request(f'http://127.0.0.1:{H.API}/', data=json.dumps(body).encode(), method='POST')
    return json.loads(urllib.request.urlopen(r).read())


def shot(pg, name, full=False):
    if SHOTS: pg.screenshot(path=f'{SHOTS}/{name}.png', full_page=full)


def draw(pg, sel):
    pg.locator(sel).scroll_into_view_if_needed(); b = pg.locator(sel).bounding_box(); pg.mouse.move(b['x'] + 30, b['y'] + 90); pg.mouse.down()
    for x, y in [(70, 40), (110, 110), (160, 50), (210, 100), (260, 60)]: pg.mouse.move(b['x'] + x, b['y'] + y, steps=4)
    pg.mouse.up()


def no_sideways(pg, what):
    ok(pg.evaluate('document.documentElement.scrollWidth <= innerWidth + 1'), what + ': no sideways scrolling')


def photo():
    from PIL import Image; p = '/tmp/apr_cond.jpg'; Image.new('RGB', (2000, 1500), (40, 140, 170)).save(p, 'JPEG'); return p


def book(pg, group='1', kids='0', typed=False):
    pg.goto(W + 'index.html'); pg.wait_for_function("typeof goToDetails==='function' && !!document.querySelector('.gear-card')")
    pg.evaluate("toggleGear('SUP')")
    when = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=4) + datetime.timedelta(minutes=50)).strftime('%Y-%m-%dT%H:%M')
    pg.evaluate("([w])=>{const d=document.getElementById('datetime');d.removeAttribute('min');d.value=w;d.dispatchEvent(new Event('change'));const b=document.getElementById('beach');b.selectedIndex=1;b.dispatchEvent(new Event('change'))}", [when])
    pg.evaluate('goToDetails()'); pg.wait_for_selector('#agrText h4')
    pg.fill('#fname', 'Ann'); pg.fill('#lname', 'Guest'); pg.fill('#phone', '+1 784 555 0101'); pg.fill('#email', 'guest@example.com')
    pg.select_option('#groupSize', group); pg.fill('#kidsCount', kids); pg.locator('#kidsCount').blur()


def main():
    be = subprocess.Popen(['node', os.path.join(H.ROOT, 'tests', 'academy-mock-backend.js'), str(H.API)], env=dict(os.environ, TZ='America/St_Vincent'), stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
    for _ in range(50):
        try: urllib.request.urlopen(f'http://127.0.0.1:{H.API}/?action=academyInfo', timeout=1); break
        except Exception: time.sleep(.1)
    H.serve(); net = Net(); admin = api({'action': 'verifyPin', 'role': 'admin', 'pin': '2468'})['token']; staff = api({'action': 'verifyPin', 'role': 'staff', 'pin': '1357'})['token']
    for l, c in [('PB-01', 'paddle-board'), ('PB-02', 'paddle-board')]: api({'action': 'addInventoryItem', 'token': admin, 'label': l, 'category': c}); time.sleep(.01)
    try:
        with sync_playwright() as p:
            br = p.chromium.launch(executable_path=os.environ.get('CHROME') or None)
            print('Guest books'); ctx, pg = H.new_page(br, net); ctx.grant_permissions(['clipboard-read', 'clipboard-write']); book(pg, '3', '1')
            ok(pg.locator('#agrText h4').count() == 7 and 'v1.0' in pg.inner_text('#agrText'), 'full agreement shown with its version')
            ok(all(not c.is_checked() for c in pg.locator('#agrAcks input').all()) and pg.locator('#agrAcks input').count() == 5, 'five separate boxes, none ticked in advance')
            s = pg.inner_text('#agrSummary'); ok(all(x in s for x in ['Paddle Board', 'Princess', 'XCD 40', 'XCD 20', 'Cash (XCD or USD), Bank transfer', 'Scheduled collection']), 'summary filled in from the booking')
            ok(pg.input_value('#legalName') == 'Ann Guest', 'legal name filled in for checking')
            ok(pg.is_disabled('#btnBook') and pg.inner_text('#btnBook').strip() == 'Submit Booking Request', 'button says request and is locked')
            pg.locator('#agrPeople input[type=text], #agrPeople input:not([type])').nth(0).fill('Bob Guest'); pg.locator('#agrPeople input[aria-label^="Child"]').fill('Tom Guest')
            for c in pg.locator('#agrAcks input').all(): c.check()
            pg.locator('#agrPeople input[type=radio]').nth(1).check(); ok(pg.is_disabled('#btnBook'), 'still locked without a signature')
            draw(pg, '#waiverSigCanvas'); shot(pg, 'guest-sign'); pg.evaluate('clearWaiverSignature()'); ok(pg.is_disabled('#btnBook'), 'signature can be cleared'); draw(pg, '#waiverSigCanvas')
            no_sideways(pg, 'booking page'); shot(pg, 'guest-agreement', True)
            ok(pg.is_enabled('#btnBook'), 'unlocked when complete'); pg.click('#btnBook'); pg.wait_for_selector('#successScreen.show')
            ref = pg.inner_text('#bookingRef'); ok(re.match(r'APR-[2-9A-Z]{8}$', ref), 'reference ' + ref); ok('pending' in pg.inner_text('#successScreen').lower(), 'guest told it is pending')
            ok(not any((c or '').startswith('GET:data=') for c in net.calls), 'guest details never put in a web address')
            links = pg.locator('#agrLinks .agr-link'); ok(links.count() == 3, 'links for the other adult, the child and the signed copy'); no_sideways(pg, 'success page'); shot(pg, 'guest-success', True)
            job = api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']; ok(job['signedLead'] and len(job['people']) == 2, 'signature saved on the server')

            print('Other people sign'); url = {x['kind']: x['url'].split('/')[-1] for x in job['people']}
            c2, q = H.new_page(br, net); q.goto(W + url['adult']); q.wait_for_selector('#go'); ok('555 0101' not in q.content() and 'guest@example' not in q.content(), 'waiver page shows no contact details')
            q.click('#go'); ok('box' in q.inner_text('.err').lower(), 'says what is missing'); [c.check() for c in q.locator('.agr-ack input').all()]; draw(q, 'canvas'); no_sideways(q, 'waiver page'); shot(q, 'waiver', True); q.click('#go'); q.wait_for_selector('text=Signed. Thank you!')
            q.reload(); q.wait_for_selector('text=Already signed'); ok(True, 'second adult signed on their own phone')
            q.goto('about:blank'); q.goto(W + url['minor']); q.wait_for_selector('#go'); q.fill('#nm', 'Ann Guest'); [c.check() for c in q.locator('.agr-ack input').all()]; q.click('text=Type instead'); q.fill('#ty', 'Ann Guest'); q.click('#go'); ok('relationship' in q.inner_text('.err'), 'guardian must give their relationship'); q.select_option('#rel', 'Parent'); q.click('#go'); q.wait_for_selector('text=Signed. Thank you!'); ok(True, 'guardian consent signed by typing')
            q.goto('about:blank'); q.goto(W + url['adult'][:-3] + 'abc'); q.wait_for_selector("text=can't be opened"); ok(True, 'altered link refused')

            print('Signed copy'); d = api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']['agreementUrl'].split('/')[-1]; q.goto('about:blank'); q.goto(W + d); q.wait_for_selector('#dl'); no_sideways(q, 'agreement page'); shot(q, 'agreement', True)
            with q.expect_download(timeout=60000) as dl: q.click('#dl')
            path = '/tmp/apr_signed_e2e.pdf'; dl.value.save_as(path); txt = subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True).stdout
            ok(all(x in txt for x in [ref, 'Ann Guest', 'Bob Guest', 'Tom Guest', 'ASSUMPTION OF RISK', 'GOVERNING LAW', 'Agreement v1.0', 'Page 1 of']), 'downloaded PDF has the booking, everyone who signed and the wording')

            print('Staff'); c3, st = H.new_page(br, net); st.on('dialog', lambda x: None)
            st.add_init_script("localStorage.setItem('apr_staff_name','Kevin');localStorage.setItem('apr_staff_session',JSON.stringify({token:'%s',until:Date.now()+9e6}))" % staff)
            st.goto(W + 'dispatch.html'); st.wait_for_selector('.card'); st.click('text=Open checklist'); st.wait_for_selector('.ops >> text=Next step'); st.click('.ops >> text=Confirm booking'); st.wait_for_selector('.ops >> text=Start delivery')
            ok(st.locator('.ops button:text-is("Start delivery")').is_disabled() and 'Inventory allocated' in st.inner_text('#opsNeed'), 'delivery locked, missing items listed'); ok('XCD' not in st.inner_text('.ops'), 'no prices on the staff checklist'); shot(st, 'staff-checklist')
            st.click('text=Add gear codes'); st.fill('#ops_code', 'pb-01'); st.click('.ops >> text="Add code"'); st.click('text=Save codes'); st.wait_for_selector('.ops >> text=PB-01'); st.wait_for_timeout(300)
            st.click('#ops_i_equipment_inspected'); st.wait_for_selector('.ops button:text-is("Start delivery"):not([disabled])'); st.click('.ops button:text-is("Start delivery")'); st.wait_for_selector('#opsNeed >> text=Payment')
            ok(st.locator('.ops button:text-is("Hand over")').is_disabled(), 'handover locked until everything is done'); no_sideways(st, 'staff checklist')
            api({'action': 'ccPayment', 'token': admin, 'ref': ref, 'kind': 'balance', 'amount': 25, 'method': 'bank'}); jb = api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']; api({'action': 'ccPayment', 'token': admin, 'ref': ref, 'kind': 'balance', 'amount': jb['money']['due'], 'method': 'bank'}) if jb['money']['due'] else None
            st.click('.ops header button'); st.click('text=Open checklist'); st.wait_for_selector('.ops >> text=Hand over')

            print('No signal at the beach'); net.down = True
            for i in ['weather_ok', 'life_jackets', 'safety_briefing']: st.click('#ops_i_' + i); st.wait_for_function("k=>{const e=document.getElementById('ops_i_'+k);return e&&!e.closest('.it').querySelector('button[disabled]')&&/not sent/.test(e.closest('.it').innerText)}", arg=i)
            ok('Not received by the office yet' in st.inner_text('.ops') and api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']['needHandover'] != [], 'ticks are shown as on this phone, not as received'); shot(st, 'staff-offline')
            st.click('.ops button:text-is("Hand over")'); st.fill('#ops_boundaries', 'Inside the yellow buoys'); st.fill('#ops_guestName', 'Ann Guest'); st.check('#opsGuestOk'); st.click('text=Save handover'); st.wait_for_selector('text=NOT sent yet')
            ok(api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']['status'] == 'delivering', 'server has nothing yet')
            net.down = False; st.evaluate('AQPQueue.drainQueue()'); st.wait_for_selector('.ops >> text=Record return', timeout=20000); jb = api({'action': 'ccJob', 'token': admin, 'ref': ref})['job']
            ok(jb['status'] == 'active' and jb['handover']['guestName'] == 'Ann Guest', 'everything arrives in order when signal returns'); ok(sum(1 for h in jb['history'] if h['item'] == 'life_jackets') == 1, 'nothing saved twice'); shot(st, 'staff-active')

            print('Return with damage'); st.set_input_files('input[data-stage=damage]', photo()); st.wait_for_selector('.ops >> text=/Damage, Kevin/'); st.click('text=Record return'); st.select_option('#ops_condition', 'damaged'); st.fill('#ops_details', 'Tear along the left rail'); st.check('.ops .agr-ack input'); st.click('text=Save return'); st.wait_for_selector('.ops >> text=The owner decides')
            ok(api({'action': 'getAvailability', 'datetime': jb['datetime'], 'duration': jb['duration']})['ok'], 'return saved')

            print('Owner'); c4, ow = H.new_page(br, net); ow.goto(W + 'admin.html'); ow.wait_for_selector('#ceoPass, input[type=password]'); ow.locator('input[type=password]').first.fill('2468'); ow.keyboard.press('Enter'); ow.wait_for_selector('#tileContracts'); ow.click('#tileContracts'); ow.wait_for_selector('#ccApp .k')
            ok('Signed agreements' in ow.inner_text('#ccApp') and ref in ow.inner_text('#ccApp'), 'owner sees the booking in Contracts & Compliance'); no_sideways(ow, 'owner section'); shot(ow, 'owner-overview', True)
            ow.click('text=Damage & incidents'); ow.click('text=Look at it and decide'); ow.wait_for_selector('.ops >> text=Payments (owner only)'); ow.click('.ops >> text=View 1'); ow.wait_for_selector('.ops img'); ok(ow.evaluate("document.querySelector('.ops img').naturalWidth") == 1280, 'owner sees the damage photo'); ow.click('.ops header button')
            ow.click('.ops button:text-is("Decide")'); ow.select_option('#ops_decision', 'charge'); ow.fill('#ops_amount', '45'); ow.fill('#ops_why', 'Patch kit, receipt kept'); ow.click('text=Save decision'); ow.wait_for_selector('.ops >> text=Extra charges XCD 45.00'); ow.click('text=Clear this return'); ow.wait_for_selector('.ops header >> text=Completed'); ok(True, 'owner decided the charge and cleared the return')
            with ow.expect_download(timeout=60000) as dl: ow.click('.ops >> text=Download PDF')
            ok(dl.value.suggested_filename == f'APR-Agreement-{ref}.pdf', 'owner downloads the signed agreement'); ow.click('.ops header button')
            ow.click('#ccApp button:text-is("Agreement")'); ow.wait_for_selector('text=Guests sign this now'); ok('No lawyer' in ow.inner_text('#ccApp'), 'owner is told no legal review is on record'); shot(ow, 'owner-agreement')
            ow.locator('#ccApp .c', has_text='v2.0').locator('text=Open').click(); ok(ow.is_disabled('text=Publish v2.0'), 'publish locked without a legal review'); ow.click('text=Compare with v1.0'); ok(ow.locator('#ccApp ins').count() > 5, 'changes from the current version shown'); no_sideways(ow, 'agreement screen'); shot(ow, 'owner-draft', True)
            ow.click('text=Edit draft'); ow.fill('#cc_t0', 'Changed wording for the test.'); ow.click('text=Save draft'); ow.wait_for_selector('#ccApp [role=status]:text-is("Saved")'); ow.wait_for_timeout(300); ok('Changed wording for the test.' in ow.inner_text('#ccApp'), 'draft edited and saved'); ow.click('text=All versions'); ow.click('text=Check signed records'); ow.wait_for_selector('#ccApp >> text=signed records are unchanged'); ok(True, 'record check runs')

            print('Languages, rules, guest with no signal'); pg.goto(W + 'rules.html'); pg.wait_for_selector('#agr h4'); r = pg.inner_text('body'); ok('ASSUMPTION OF RISK' in r and 'cash (XCD or USD), bank transfer' in r, 'rules page uses the same agreement and payment methods')
            pg.goto(W + 'index.html'); pg.evaluate("setLanguage('de')"); book(pg, '1'); pg.wait_for_timeout(600); ok('Buchungsanfrage senden' in pg.inner_text('#btnBook') and 'auf Englisch' in pg.inner_text('#agrLangNote'), 'German guest is told the agreement is in English'); pg.evaluate("setLanguage('en')"); pg.wait_for_timeout(500)
            for c in pg.locator('#agrAcks input').all(): c.check()
            draw(pg, '#waiverSigCanvas'); net.down = True; pg.click('#btnBook'); pg.wait_for_selector('#successScreen.show', timeout=20000); ok('has not reached us yet' in pg.inner_text('#agrLinks'), 'offline guest is told it has not been received'); r2 = pg.inner_text('#bookingRef'); net.down = False; pg.evaluate('AQPQueue.drainQueue()'); pg.wait_for_timeout(1500); ok(api({'action': 'ccJob', 'token': admin, 'ref': r2})['job']['signedLead'], 'offline booking and signature arrive later')

            print('Desktop'); c5 = br.new_context(viewport={'width': 1280, 'height': 900}, service_workers='block'); c5.route('**/script.google.com/**', net.route); w = c5.new_page(); book(w, '2'); shot(w, 'desktop-booking', True); no_sideways(w, 'desktop booking')
            c6 = br.new_context(viewport={'width': 320, 'height': 640}, service_workers='block'); c6.route('**/script.google.com/**', net.route); n = c6.new_page(); book(n, '3', '1'); no_sideways(n, 'smallest phone (320)')
            for name, page in [('booking', pg), ('waiver', q), ('dispatch', st), ('owner', ow)]: ok(not page._errs, name + ' page: no script errors ' + str(page._errs[:2]))
            br.close()
        print(f'contracts e2e: {len(H.checks)} checks passed')
    finally:
        be.terminate()


if __name__ == '__main__':
    main()
