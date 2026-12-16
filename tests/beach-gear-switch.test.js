// The Dec 2026 beach gear starts switched OFF and hidden, and can only be switched on
// once it has a price and a counted unit. Run: node tests/beach-gear-switch.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');
const { ctx } = makeEnv();
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

const NEW = ['RNT', 'VBL', 'CRH', 'PKL', 'WTR'];
let st = ctx.getServiceStatus();
NEW.forEach(k => ok(st[k] && st[k].off && st[k].notLaunched, k + ' starts off and not launched'));
// Removed by the owner on 16 Dec 2026: not items any more.
['BCH', 'UMB', 'DRY', 'CLR', 'WAG', 'LTR'].forEach(k => ok(!st[k] && ctx.STOCK_KEYS.indexOf(k) === -1 && !ctx.GEAR_LABELS[k], k + ' removed'));
ok(!st.SUP, 'older gear is unaffected (on)');

// Turning on is refused while no units are counted.
let r = ctx.setServiceStatus({ key: 'RNT', off: false });
ok(!r.ok && /how many/i.test(r.error), 'refused with 0 units: ' + r.error);

// An item without a price can't be switched on (price removed just for this check).
const wtrPrice = ctx.PRICES.WTR; ctx.PRICES.WTR = {};
r = ctx.setServiceStatus({ key: 'WTR', off: false });
ok(!r.ok && /no price/i.test(r.error), 'refused without a price: ' + r.error);
ctx.PRICES.WTR = wtrPrice;
ok(ctx.PRICES.WTR['Full Day'] === 150, 'Water Trampoline is 150 a day');

// Staff-only pricing note: in the Dispatch reply, never in the public status reply.
const post = body => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);
const pub = JSON.stringify(post({ action: 'getServiceStatus' }));
ok(!/negotiat/i.test(pub), 'public reply has no negotiable note');
const staff = post({ action: 'getDispatchBookings', token: ctx.STAFF_TOKEN });
ok(staff.ok && staff.staffNotes.some(t => /locals/i.test(t)), 'staff see the locals note');
ok(post({ action: 'getDispatchBookings', token: 'wrong' }).ok === false, 'no note without the staff login');

// Count 3 roundnets, then switch on.
ctx.setStock({ items: { RNT: { total: 3, repair: 0 } } });
r = ctx.setServiceStatus({ key: 'RNT', off: false });
ok(r.ok, 'switched on after counting');
ok(r.status.RNT && r.status.RNT.on === true && !r.status.RNT.off, 'RNT reported on');
ok(r.status.VBL && r.status.VBL.notLaunched, 'other new items still off in the reply');

// Availability: on and counted.
const a = ctx._availabilityFor(Date.now(), Date.now() + 3600000);
ok(a.RNT.left === 3 && !a.RNT.off, 'RNT bookable, 3 left');
ok(a.VBL.off && a.VBL.left === 0, 'VBL not bookable');

// Switch off again with a reason, then on again.
r = ctx.setServiceStatus({ key: 'RNT', off: true, reason: 'Net torn' });
ok(r.ok && r.status.RNT.off && r.status.RNT.reason === 'Net torn', 'can be switched off with a reason');
r = ctx.setServiceStatus({ key: 'RNT', off: false });
ok(r.ok && r.status.RNT.on, 'back on');

// AI assistant note doesn't list not-launched items as "not available".
if (typeof ctx._aiLiveNote === 'function') {
  ctx.Utilities.formatDate = ctx.Utilities.formatDate || ((d, tz, f) => f === 'H' ? '10' : 'Wednesday');
  const note = ctx._aiLiveNote();
  ok(!/Volleyball Set|Water Trampoline/.test(note), 'AI note skips not-launched items');
}

// Bookings price-check by name.
ok(ctx._expectedTotal('Roundnet x2', 'Full Day') === 30, 'Roundnet x2 full day = 30');
ok(ctx._expectedTotal('Water Trampoline x2', 'Full Day') === 300, 'Water Trampoline x2 full day = 300');
ok(ctx._expectedTotal('Water Trampoline', '1 Hour') === null, 'Water Trampoline is not rented by the hour');
ok(ctx._expectedTotal('Dry Bag', 'Full Day') === null, 'removed items are not priced');
console.log(n + ' beach gear switch checks passed');
