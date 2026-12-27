// Contracts & compliance: agreement versions, signing, release gate, handover,
// return, payments, access. Runs the real Code.gs in the in-memory fake.
//   node tests/contracts.test.js
process.env.TZ = 'America/St_Vincent';
const assert = require('assert'), { makeEnv } = require('./gas-fake');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; if (process.env.V) console.log('  ok', m); };
const { ctx, sheets, mails, props } = makeEnv();
const post = b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).s);
const get = q => JSON.parse(ctx.doGet({ parameter: q }).s);
const fresh = () => { ctx.CacheService.getScriptCache = () => ({ get: () => null, put() {}, remove() {} }); };
fresh();
const A = ctx.APP_TOKEN, S = ctx.STAFF_TOKEN;
const staff = (action, x) => post(Object.assign({ action, token: S, by: 'Kevin' }, x)), owner = (action, x) => post(Object.assign({ action, token: A, by: 'Owner' }, x));
const SIG = Buffer.from('signature '.repeat(30)).toString('base64'), JPG = Buffer.concat([Buffer.from([255, 216, 255, 224]), Buffer.alloc(60, 1)]).toString('base64');
const iso = h => { const d = new Date(Date.now() + h * 3600000); const z = v => String(v).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
const ag = get({ action: 'getAgreement' }).agreement;
const acks = { agreement: true, risks: true, safety: true, accurate: true, esign: true };
const sign = x => Object.assign({ versionId: ag.versionId, hash: ag.hash, lang: 'en', name: 'Ann Guest', acks, signedAt: new Date().toISOString() }, x);
let k = 0;
const book = x => Object.assign({ ref: 'APR-B' + (++k), fname: 'Ann', lname: 'Guest', phone: '17845550101', email: 'guest@example.com', datetime: iso(5), groupSize: '1', gear: 'Paddle Board x1', duration: '1 Hour', total: 40, notes: '🏖️ Beach: Lower Bay — ', waiverAccepted: true, source: 'PWA', agreement: sign(), signatureBase64: SIG, signatureMimeType: 'image/png' }, x);
const status = ref => ctx._findBooking(ref).status, setS = (ref, s, t) => post({ action: 'update_status', token: t || S, ref, status: s });

// ── agreement source ──
const { hash, master } = require('../tools/build_agreement.js');
ok(ag.version === 'v1.0' && ag.hash === hash(master.published.content), 'published wording is the master wording, same hash in Apps Script and Node');
const page = require('fs').readFileSync(__dirname + '/../agreement-data.js', 'utf8'); const w = {}; new Function('window', page)(w);
ok(w.APR_AGREEMENT.hash === ag.hash, 'website fallback matches the master wording');
ok(get({ action: 'getAgreement', lang: 'fr' }).agreement.lang === 'en', 'no reviewed French: English is shown and recorded as English');

// ── booking ──
let r = post(book()); const R1 = 'APR-B1';
ok(r.ok && r.signed && r.agreementUrl.includes('/agreement.html#d=APR-B1'), 'signed booking saved with a private copy link');
ok(status(R1) === 'pending', 'a new booking is only pending');
ok(mails.some(m => m.to === 'guest@example.com' && /Request Received/.test(m.subject) && m.body.includes('agreement.html#d=')), 'guest email says request received and carries the agreement link');
ok(mails.some(m => /bank transfer/.test(m.body) && /in cash \(XCD or USD\)/.test(m.body) && !/by card/.test(m.body)), 'email offers the same ways to pay as the policy: cash or bank transfer');
ok(/tick every box/.test(post(book({ agreement: sign({ acks: Object.assign({}, acks, { risks: false }) }) })).error), 'every acknowledgment is needed');
ok(/signature/i.test(post(book({ signatureBase64: '' })).error), 'missing signature refused by the server');
ok(/legal name/.test(post(book({ agreement: sign({ name: '' }) })).error), 'missing legal name refused');
ok(/updated/.test(post(book({ agreement: sign({ hash: 'x' }) })).error), 'wrong wording refused');
ok(/accept/.test(post(book({ agreement: undefined, waiverAccepted: false })).error), 'old page without a waiver refused');
ok(post(book({ agreement: undefined })).ok, 'old page that was signed still books (offline queue from before the update)');
ok(/Invalid|empty|missing/i.test(post(book({ phone: '' })).error), 'invalid details refused');
ok(post(book({ ref: R1 })).duplicate && ctx._ccRows('AGREEMENT_ACCEPTANCES', x => x.ref === R1).length === 1, 'duplicate submit saves nothing twice');
ok(post(book({ ref: R1, phone: '15550000' })).refTaken, 'another guest with the same reference is not told it is booked');
r = post(book({ total: 5 })); ok(ctx._findBooking('APR-B' + k).total === 40, 'wrong price replaced by the price list');
const typed = post(book({ signatureBase64: '', typedSignature: 'Ann Guest', notes: '=HYPERLINK("x")' })); ok(typed.ok && typed.signed, 'typed signature accepted');
ok(/names? of each|under 18/i.test(post(book({ kidsCount: 2, minors: ['Tom'] })).error), 'children must all be listed');

// ── stock ──
const T = iso(30); r = post(book({ gear: 'Paddle Board x8', datetime: T, total: 320 })); ok(r.ok && !r.soldOut, 'eight boards booked');
r = post(book({ datetime: T })); ok(r.soldOut && !ctx._findBooking('APR-B' + k), 'ninth board refused');
r = post(book({ datetime: T, source: 'WhatsApp' })); ok(r.soldOut, 'a public request can\'t pretend to be an owner booking to skip the stock check');

// ── group of four: 2 more adults, 1 child without guardian ──
r = post(book({ groupSize: '4', kidsCount: 1, otherAdults: ['Bob Guest', ''], minors: ['Tom Guest'], gear: 'Paddle Board x2, Snorkel Set x4', duration: '2 Hours', total: 230, datetime: iso(1) }));
const G = 'APR-B' + k; ok(r.ok && r.waivers.length === 3, 'three people get their own waiver link');
const link = u => Object.fromEntries(new URLSearchParams(u.split('#')[1])), L = r.waivers.map(x => link(x.url));
const wv = (l, x) => post(Object.assign({ action: 'ccWaiver', id: l.p, exp: l.e, key: l.k }, x)), sg = (l, a) => post({ action: 'ccWaiverSign', id: l.p, exp: l.e, key: l.k, agreement: a });
let v = wv(L[0]); ok(v.ok && v.waiver.name === 'Bob Guest' && !JSON.stringify(v).includes('17845550101') && !JSON.stringify(v).includes('guest@'), 'waiver page shows no phone, email or price');
ok(!wv(L[0], { key: L[1].k }).ok && !wv(L[0], { exp: String(+L[0].e + 9999) }).ok, 'altered waiver link refused');
const old = Math.floor(Date.now() / 1000) - 60; ok(/expired/.test(wv(L[0], { exp: String(old), key: ctx._ccLinkKey('waiver', L[0].p, old) }).error), 'expired waiver link refused');

// ── release gate ──
ok(setS(G, 'delivering').error.includes('can\'t go'), 'cannot deliver an unconfirmed booking');
ok(setS(G, 'confirmed').ok && mails.some(m => m.subject === 'Booking Confirmed | ' + G + ' | Aquatic Paradise Rentals'), 'confirming emails the guest');
const before = mails.length; setS(G, 'confirmed'); ok(mails.length === before, 'no duplicate confirmation email');
ok(/Inventory allocated, Equipment inspected/.test(setS(G, 'delivering').error), 'cannot leave before gear is allocated and inspected');
ctx._ccAdd; [['PB-01', 'paddle-board'], ['PB-02', 'paddle-board'], ['SK-01', 'snorkel-set'], ['SK-02', 'snorkel-set'], ['SK-03', 'snorkel-set'], ['SK-04', 'snorkel-set']].forEach(x => { ctx.addInventoryItem({ label: x[0], category: x[1] }); });
ok(/not in the inventory/.test(staff('ccAllocate', { ref: G, codes: ['ZZ-9'] }).error), 'unknown gear code refused');
ok(/more/.test(staff('ccAllocate', { ref: G, codes: ['PB-01'] }).gap), 'too few codes reported');
const codes = ['PB-01', 'PB-02', 'SK-01', 'SK-02', 'SK-03', 'SK-04'];
ok(staff('ccAllocate', { ref: G, codes }).gap === '', 'all gear allocated by code');
post(book({ datetime: iso(1), gear: 'Paddle Board x1' })); ok(/already on booking/.test(staff('ccAllocate', { ref: 'APR-B' + k, codes: ['PB-01'] }).error), 'same board can\'t go to two overlapping bookings');
ok(post({ action: 'ccCheck', token: S, ref: G, item: 'equipment_inspected', done: true }).error.includes('name'), 'staff must say who they are');
const tick = (item, x) => staff('ccCheck', Object.assign({ ref: G, item, done: true }, x));
ok(tick('equipment_inspected', { eid: 'evt-000001', clientAt: new Date().toISOString() }).ok && tick('equipment_inspected', { eid: 'evt-000001' }).duplicate, 'the same offline tick sent twice is saved once');
ok(tick('agreement_signed').error && tick('payment').error, 'signatures and payment can\'t be ticked by hand');
ok(setS(G, 'delivering').ok, 'delivery starts once allocated and inspected');
ok(/Hand over/.test(setS(G, 'active').error) && /return inspection/.test(setS(G, 'done').error), 'delivered and done can\'t be set without their records');
const hand = x => staff('ccHandover', Object.assign({ ref: G, eid: 'hand-00001', place: 'Lower Bay', boundaries: 'Inside the yellow buoys', guestName: 'Ann Guest', guestConfirms: true }, x));
r = hand(); ok(/Payment.*Adult.*Guardian.*Weather.*Life jackets.*Safety briefing/.test(r.error), 'gear held back, and staff see exactly what is missing');
props.apr_weather_latest = JSON.stringify({ status: 'unsafe', checkedAt: new Date().toISOString(), fetchedAt: new Date().toISOString(), windKmh: 45 });
const wx = tick('weather_ok'); ok(ctx.getWeather().status !== 'unsafe' || /unsafe/.test(wx.error), 'unsafe weather can\'t be approved'); ok(ctx.getWeather().status === 'unsafe', 'weather fixture is read'); delete props.apr_weather_latest;
['weather_ok', 'life_jackets', 'safety_briefing'].forEach(i => ok(tick(i).ok, i + ' ticked'));
ok(/skipped by anyone/.test(owner('ccException', { ref: G, item: 'life_jackets', note: 'in a real hurry today' }).error), 'even the owner can\'t skip a safety item');
ok(sg(L[0], sign({ name: 'Bob Guest', typedSignature: 'Bob Guest' })).ok && sg(L[0], sign({ name: 'Bob Guest', typedSignature: 'Bob Guest' })).already, 'second adult signs once');
ok(sg(L[1], sign({ name: 'Cara Friend', signatureBase64: SIG })).ok, 'third adult signs with their legal name');
ok(/guardian/.test(sg(L[2], sign({ name: 'Bob Guest', typedSignature: 'Bob Guest' })).error), 'a child\'s consent needs a parent or guardian');
ok(hand().error.includes('Guardian'), 'still held: guardian consent missing');
ok(sg(L[2], sign({ name: 'Ann Guest', typedSignature: 'Ann Guest', guardian: { consent: true, relationship: 'Mother' } })).ok, 'guardian signs for the child');
ok(hand().error === 'Do not release the gear. Still needed: Payment requirement satisfied', 'only payment is left');
ok(staff('ccPayment', { ref: G, kind: 'balance', amount: 230, method: 'bank' }).error === 'Unauthorized', 'staff can\'t record payments');
const jS = staff('ccJob', { ref: G }).job; ok(!jS.money && !jS.payments && !jS.incidents, 'staff see no prices');
ok(owner('ccPayment', { ref: G, kind: 'balance', amount: 999, method: 'bank' }).over, 'overpayment questioned');
ok(owner('ccPayment', { ref: G, kind: 'balance', amount: 230, method: 'bank', eid: 'pay-000001' }).ok && owner('ccPayment', { ref: G, kind: 'balance', amount: 230, method: 'bank', eid: 'pay-000001' }).duplicate, 'payment saved once');
ok(/confirm they received/.test(hand({ guestConfirms: false }).error), 'guest must acknowledge delivery');
r = hand(); ok(r.ok && status(G) === 'active' && r.expectedReturn, 'gear handed over once everything is done'); ok(hand().duplicate, 'handover sent twice is saved once');
ok(ctx.getInventory().find(i => i.label === 'PB-01').status === 'in-use', 'inventory shows the board out');

// ── gear stays reserved until it is back ──
const rowOf = ref => sheets.BOOKINGS.rows.find(x => x[0] === ref), dt = ctx.FIELDS.indexOf('datetime');
rowOf(G)[dt] = iso(-4); // rental time ended two hours ago, gear still out
const held = ctx._heldInWindow(Date.now(), Date.now() + 1800000); ok(held.SUP >= 2, 'overdue gear is still reserved');
const rec = sheets.RENTAL_RECORDS.rows.find(x => x[0] === 'REC-hand-00001'), dj = JSON.parse(rec[3]); dj.expectedReturn = new Date(Date.now() - 95 * 60000).toISOString(); rec[3] = JSON.stringify(dj);
ok(owner('ccOverview').bookings.find(b => b.ref === G).overdue, 'owner sees it overdue');
const back = x => staff('ccReturn', Object.assign({ ref: G, eid: 'retn-00001', condition: 'damaged', details: 'Tear along the left rail', badCodes: ['PB-02'] }, x));
ok(/damage photo/.test(back().error), 'damage needs a photo');
ok(/not a photo/.test(staff('ccPhoto', { ref: G, stage: 'damage', eid: 'foto-00000', photoBase64: Buffer.from('<script>').toString('base64') }).error), 'a file that is not a photo is refused');
ok(staff('ccPhoto', { ref: G, stage: 'damage', eid: 'foto-00001', photoBase64: JPG }).ok && staff('ccPhoto', { ref: G, stage: 'damage', eid: 'foto-00001', photoBase64: JPG }).duplicate, 'photo saved once');
r = back(); ok(r.ok && r.status === 'returned' && Math.abs(r.lateMinutes - 95) < 2, 'return recorded, 95 minutes late');
ok(ctx.getInventory().find(i => i.label === 'PB-02').status === 'maintenance' && ctx.getInventory().find(i => i.label === 'PB-01').status === 'available', 'damaged board held back, the rest free again');
let o = owner('ccOverview'); const dmg = o.incidents.find(i => i.type === 'damage'); ok(dmg && o.incidents.some(i => i.type === 'late return'), 'damage and lateness reported to the owner');
ok(owner('ccJob', { ref: G }).job.money.charges === 0, 'nobody is charged automatically');
ok(staff('ccDecide', { id: dmg.id, decision: 'charge', amount: 50, note: 'repair kit cost' }).error === 'Unauthorized', 'staff can\'t charge guests');
ok(owner('ccDecide', { id: dmg.id, decision: 'charge', amount: 50, note: 'Repair kit, receipt kept' }).ok && owner('ccJob', { ref: G }).job.money.charges === 50, 'owner decides the charge with a reason');
ok(/Only the owner|not been cleared|can't/.test(setS(G, 'done').error) && owner('ccClearReturn', { ref: G }).ok && status(G) === 'done', 'owner clears the return');

// ── cancellations ──
const canc = (h, x) => { post(book({ datetime: iso(h) })); const ref = 'APR-B' + k; owner('ccPayment', { ref, kind: 'balance', amount: 40, method: 'bank' }); return [ref, y => owner('ccCancel', Object.assign({ ref, reason: 'guest' }, x, y))]; };
let [c1, f1] = canc(5); ok(f1({ fee: 10 }).error && f1().refundDue === 40, 'early cancellation: no charge possible, full refund due');
let [c2, f2] = canc(1); ok(f2({ preview: true }).terms.maxFee === 20 && f2({ fee: 21 }).error && f2({ fee: 20 }).refundDue === 20, 'late cancellation: up to 50% and never more');
let [c3, f3] = canc(1, { reason: 'weather' }); ok(f3({ fee: 5 }).error && f3().refundDue === 40, 'bad weather: always a full refund');
ok(mails.some(m => /Booking Cancelled/.test(m.subject) && /after a late cancellation charge of XCD 20.00/.test(m.body)), 'cancellation email shows the refund and the charge');
ok(owner('ccPayment', { ref: c1, kind: 'refund', amount: 41, method: 'bank' }).error && owner('ccPayment', { ref: c1, kind: 'refund', amount: 40, method: 'bank' }).ok && status(c1) === 'refunded', 'refund recorded, never more than was paid');
ok(/Only the owner/.test((post(book()), setS('APR-B' + k, 'cancelled').error)), 'staff can\'t cancel a booking');
const today = ctx.Utilities.formatDate(new Date(), 'America/St_Vincent', 'yyyy-MM-dd'), cf = () => owner('getCashFlowSummary', { startDate: '2020-01-01', endDate: '2099-01-01' }).income, i0 = cf(); const cref = 'APR-B' + k; owner('ccCancel', { ref: cref, reason: 'business' }); ok(cf() === i0 - 40, 'cancelled bookings are not counted as income');

// ── signed copy and who can see it ──
const D = link(post({ action: 'ccJob', token: A, ref: G }).job.agreementUrl), doc = x => post(Object.assign({ action: 'ccDocLink', ref: D.d, exp: D.e, key: D.k }, x));
let d = doc(); ok(d.ok && d.doc.version === 'v1.0' && d.doc.signatures.length === 4, 'guest opens the signed agreement from the link');
ok(d.doc.signatures.filter(s => s.role !== 'lead').every(s => !s.image && !s.typed), 'other people\'s signatures are not shown to the lead guest');
ok(!doc({ ref: R1 }).ok && !doc({ key: '0'.repeat(64) }).ok, 'a link for one booking never opens another');
ok(post({ action: 'ccDoc', ref: G }).error === 'Unauthorized' && staff('ccDoc', { ref: G }).error === 'Unauthorized', 'staff and strangers can\'t open signed agreements');
['ccOverview', 'ccVersions', 'ccPublish', 'ccSaveDraft', 'ccCheckRecords', 'ccPhotoView', 'ccCancel', 'ccException'].forEach(a => ok(staff(a, { ref: G }).error === 'Unauthorized' && post({ action: a }).error === 'Unauthorized', a + ' is owner only'));
['ccJob', 'ccCheck', 'ccHandover', 'ccReturn', 'ccPhoto'].forEach(a => ok(post({ action: a, ref: G, by: 'x' }).error === 'Unauthorized', a + ' needs a sign-in'));
ok(post({ action: 'nope', ref: 'x' }).error === 'Unknown action' && post({ action: 'constructor' }).error === 'Unknown action', 'unknown requests refused');

// ── versions ──
let vs = owner('ccVersions').versions, draft = vs.find(x => x.version === 'v2.0'); ok(draft.status === 'draft' && draft.legalStatus === 'not_reviewed', 'proposed wording waits as a draft');
const pub = x => owner('ccPublish', Object.assign({ id: draft.id, hash: draft.hash, ownerApproves: true }, x));
ok(/lawyer/.test(pub().error), 'can\'t publish without a legal review');
ok(/Bar/.test(owner('ccSetLegal', { id: draft.id, hash: draft.hash, legalStatus: 'reviewed', reviewer: 'J' }).error), 'legal review needs a name and credentials');
owner('ccSetLegal', { id: draft.id, hash: draft.hash, legalStatus: 'reviewed', reviewer: 'Test Lawyer', credential: 'Test practice no. 1' });
draft.content.clauses[0].t += ' Extra.'; ok(owner('ccSaveDraft', { id: draft.id, version: 'v2.0', content: draft.content, policy: draft.policy }).ok && /lawyer/.test(pub().error), 'editing after review sends it back to the lawyer');
draft = owner('ccVersions').versions.find(x => x.version === 'v2.0'); owner('ccSetLegal', { id: draft.id, hash: draft.hash, legalStatus: 'reviewed', reviewer: 'Test Lawyer', credential: 'Test practice no. 1' });
ok(pub({ ownerApproves: false }).error, 'owner must approve too'); ok(pub({ effectiveAt: new Date(Date.now() + 86400000).toISOString() }).ok && get({ action: 'getAgreement' }).agreement.version === 'v1.0', 'scheduled version waits for its date');
const ver = sheets.AGREEMENT_VERSIONS.rows.find(x => x[1] === 'v2.0'); ver[15] = new Date(Date.now() - 1000).toISOString();
const a2 = get({ action: 'getAgreement' }).agreement; ok(a2.version === 'v2.0', 'new version goes live on its date');
ok(/can't be changed/.test(owner('ccSaveDraft', { id: draft.id, version: 'v2.0', content: draft.content, policy: draft.policy }).error), 'published wording is locked');
d = doc(); ok(d.doc.version === 'v1.0' && d.doc.content.clauses.length === 7, 'old signature still shows the old wording');
ok(post(book()).signed, 'a page opened before the change can still finish with the wording it showed');
ok(post(book({ agreement: Object.assign(sign(), { versionId: a2.versionId, hash: a2.hash }) })).signed && ctx._ccRows('AGREEMENT_ACCEPTANCES').pop().version === 'v2.0', 'new bookings record the new version');
const fr = JSON.parse(JSON.stringify(a2.content)); fr.title = 'CONTRAT DE LOCATION'; owner('ccSaveTranslation', { versionId: a2.versionId, lang: 'fr', content: fr });
ok(get({ action: 'getAgreement', lang: 'fr' }).agreement.lang === 'en', 'unreviewed translation is never shown'); ok(owner('ccSaveTranslation', { versionId: a2.versionId, lang: 'fr', content: fr, approve: true }).error, 'approving a translation needs a reviewer');
owner('ccSaveTranslation', { versionId: a2.versionId, lang: 'fr', content: fr, approve: true, reviewer: 'Test Translator' }); const af = get({ action: 'getAgreement', lang: 'fr' }).agreement; ok(af.lang === 'fr' && af.versionId === a2.versionId, 'reviewed translation is linked to its version');
ok(post(book({ agreement: Object.assign(sign(), { versionId: af.versionId, hash: af.hash, lang: 'fr' }) })).signed && ctx._ccRows('AGREEMENT_ACCEPTANCES').pop().lang === 'fr', 'the language signed is recorded');

// ── records can't be changed quietly ──
r = owner('ccCheckRecords'); ok(r.count > 8 && !r.bad.length, r.count + ' signed records check out');
const acc = sheets.AGREEMENT_ACCEPTANCES.rows, was = acc[3][4]; acc[3][4] = 'Someone Else'; ok(owner('ccCheckRecords').bad.length === 1, 'an edited record is found'); acc[3][4] = was;
const cut = acc.splice(4, 1)[0]; ok(owner('ccCheckRecords').bad.length >= 1, 'a deleted record is found'); acc.splice(4, 0, cut); ok(!owner('ccCheckRecords').bad.length, 'and it is clean again when restored');
console.log('contracts: ' + n + ' checks passed');
