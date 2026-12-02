// Delivery proof photo: field app saves it, only the CEO token can view it.
//   node tests/delivery-photo.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const { ctx, sheets } = makeEnv();
const post = b => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).s);
const ADMIN = ctx.APP_TOKEN, STAFF = ctx.STAFF_TOKEN;

// a booking row
const sh = ctx._sheet();
const row = ctx.FIELDS.map(f => f === 'ref' ? 'APR-TEST1' : f === 'fname' ? 'Ann' : '');
sh.appendRow(row);
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xd9]).toString('base64');

ok(post({ action: 'saveDeliveryPhoto', ref: 'APR-TEST1', photoBase64: JPEG }).error === 'Unauthorized', 'no token refused');
ok(post({ action: 'saveDeliveryPhoto', token: STAFF, ref: 'NOPE', photoBase64: JPEG }).error === 'Booking not found', 'unknown booking refused');
ok(/large/.test(post({ action: 'saveDeliveryPhoto', token: STAFF, ref: 'APR-TEST1', photoBase64: 'A'.repeat(4000001) }).error), 'huge photo refused');
const saved = post({ action: 'saveDeliveryPhoto', token: STAFF, ref: 'APR-TEST1', photoBase64: 'data:image/jpeg;base64,' + JPEG, mimeType: 'image/jpeg' });
ok(saved.ok, 'staff can save the delivery photo');
const header = sh.rows[0], idx = header.indexOf('deliveryPhotoUrl');
ok(idx > -1 && /^https:\/\/drive\.google\.com\/file\/d\//.test(sh.rows[1][idx]), 'photo linked on the booking');
ok(post({ action: 'getDeliveryPhoto', token: STAFF, ref: 'APR-TEST1' }).error === 'Unauthorized', 'staff cannot view photos');
const got = post({ action: 'getDeliveryPhoto', token: ADMIN, ref: 'APR-TEST1' });
ok(got.ok && got.base64 === JPEG && got.mimeType === 'image/jpeg', 'CEO can view the photo');
const b = ctx.getBookings(10)[0];
ok(/^https:/.test(b.deliveryPhotoUrl), 'bookings list includes the photo link for the CEO console');
ok(!ctx.getDispatchBookings || !('deliveryPhotoUrl' in (ctx.getDispatchBookings()[0] || {})), 'dispatch list does not expose it');
console.log('delivery photo: ' + n + ' checks passed');
