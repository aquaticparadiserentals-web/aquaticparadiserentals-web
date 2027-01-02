// Partner tracker actions, run against the real Code.gs in a fake Apps Script.
//   node tests/partner-tracker.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const { ctx, sheets } = makeEnv();
ctx.seedDefaultPins('2468', '1357');
const post = b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).s);
const get = p => JSON.parse(ctx.doGet({ parameter: p }).s);
const S = ctx.STAFF_TOKEN, A = ctx.APP_TOKEN;
const entry = x => Object.assign({ action: 'savePartnerEntry', token: A, partner: 'Test Villa', code: 'TEST-VILLA', date: '2026-12-31', total: 540, pct: 15, commission: 81, status: 'booked' }, x);
ok(get({ action: 'partnerInfo' }).partnerTracker.v === 1, 'partnerInfo is public');
for (const a of ['getPartnerTracker', 'savePartnerEntry', 'updatePartnerEntry', 'savePartnerList']) {
  ok(post({ action: a }).error === 'Unauthorized', a + ' needs a sign-in');
  ok(post({ action: a, token: S }).error === 'Unauthorized', a + ' refuses the staff PIN');
}
const all = () => post({ action: 'getPartnerTracker', token: A });
ok(all().ok && all().entries.length === 0, 'starts empty');
const a = post(entry({ ref: 'APR-1', guest: '=HACK()' }));
ok(a.ok && a.commission === 81, '15% of 540 is 81');
let e = all().entries[0];
ok(e.total === 540 && e.commission === 81 && e.date === '2026-12-31' && e.status === 'booked' && !e.paidAt, 'saved as booked');
ok(String(sheets.PARTNER_LEDGER.rows[1][5]).startsWith("'") && e.guest === '=HACK()', 'formula made safe, shown as typed');
ok(/already/.test(post(entry({ ref: 'apr-1' })).error), 'same booking cannot be added twice');
ok(/match/.test(post(entry({ commission: 90 })).error), 'wrong sum refused');
ok(post(entry({ total: 195, commission: 29.25 })).commission === 29.25, 'cents kept');
ok(post(entry({ total: 0 })).ok === false && post(entry({ total: 'abc' })).ok === false && post(entry({ pct: 80 })).ok === false, 'bad numbers refused');
ok(!post(entry({ date: '2026-02-31' })).ok && !post(entry({ date: '' })).ok && !post(entry({ partner: ' ' })).ok, 'bad date or no partner refused');
ok(/finished first/.test(post({ action: 'updatePartnerEntry', token: A, id: a.id, paid: true }).error), 'cannot pay before it is finished');
ok(post({ action: 'updatePartnerEntry', token: A, id: a.id, status: 'finished' }).ok, 'finished');
ok(post({ action: 'updatePartnerEntry', token: A, id: a.id, paid: true }).ok && all().entries.find(x => x.id === a.id).paidAt, 'partner paid');
ok(/Undo/.test(post({ action: 'updatePartnerEntry', token: A, id: a.id, status: 'cancelled' }).error), 'paid row is protected');
ok(post({ action: 'updatePartnerEntry', token: A, id: a.id, paid: false }).ok && !all().entries.find(x => x.id === a.id).paidAt, 'undo paid');
ok(post({ action: 'updatePartnerEntry', token: A, id: a.id, status: 'cancelled' }).ok && post(entry({ ref: 'APR-1' })).ok, 'a cancelled row frees its booking number');
ok(!post({ action: 'updatePartnerEntry', token: A, id: 'nope', paid: true }).ok, 'unknown row refused');
ok(post({ action: 'savePartnerList', token: A, items: [{ name: 'Villa A', status: 'yes', contact: '+1 784 000' }, { name: 'Villa B' }] }).saved === 2, 'partners added');
ok(post({ action: 'savePartnerList', token: A, items: [{ name: 'villa a', status: 'no' }] }).ok, 'update by name');
const l = all().list;
ok(l.length === 2 && l[0].status === 'no' && l[0].contact === '+1 784 000' && l[1].status === 'sent', 'other fields kept, no duplicate');
// Real Sheets hides the leading ' when a cell is read back, so a status change must put it back.
const people = sheets.PARTNER_LIST.rows;
people[1] = people[1].map(v => String(v).replace(/^'/, ''));
ok(post({ action: 'savePartnerList', token: A, items: [{ name: 'Villa A', status: 'yes' }] }).ok && people[1][2] === "'+1 784 000", 'phone number stays protected after a status change');
ok(!post({ action: 'savePartnerList', token: A, items: [{ name: 'X', status: 'bad' }] }).ok, 'bad status refused');
ok(!sheets.BOOKINGS || sheets.BOOKINGS.rows.length <= 1, 'nothing fell through to bookings');
console.log('partner tracker: ' + n + ' checks passed');
