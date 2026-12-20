// PIN safety: no PIN in the code, and a new PIN signs out the old sign-ins.
//   node tests/pin-safety.test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { makeEnv } = require('./gas-fake');

let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const ROOT = path.join(__dirname, '..');

// 1. The old public defaults are gone from the backend and the CEO Console.
const code = fs.readFileSync(path.join(ROOT, 'Code.gs'), 'utf8');
const admin = fs.readFileSync(path.join(ROOT, 'admin.html'), 'utf8');
ok(!/['"]1784['"]|['"]5150['"]/.test(code), 'no old default PIN in Code.gs');
ok(!/['"]1784['"]|DEFAULT_PIN/.test(admin), 'no default PIN in admin.html');

// Each request is a fresh script run on the same Script Properties.
function run(props) {
  const env = makeEnv();
  Object.assign(env.props, props);
  env.ctx.APP_TOKEN = env.ctx._getOrCreateToken('APR_APP_TOKEN');
  env.ctx.STAFF_TOKEN = env.ctx._getOrCreateToken('APR_STAFF_TOKEN');
  const post = body => JSON.parse(env.ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);
  return { env, post };
}

// 2. A reset (no PIN set) makes random PINs, not easy ones, and reports them once.
const e0 = makeEnv();
const made = e0.ctx.seedDefaultPins();
ok(made.length === 2, 'both PINs made');
const adminPin = made[0].split(': ')[1], staffPin = made[1].split(': ')[1];
for (const p of [adminPin, staffPin]) {
  ok(/^\d{4}$/.test(p), 'PIN is 4 digits: ' + p);
  ok(!/^(\d)\1{3}$/.test(p) && p !== '1234', 'PIN is not an easy one: ' + p);
}
ok(!Object.values(e0.props).some(v => v === adminPin || v === staffPin), 'PIN itself never stored');
ok(e0.ctx.seedDefaultPins().length === 0, 'running it again changes nothing');
let r = run(e0.props);
ok(r.post({ action: 'verifyPin', role: 'admin', pin: adminPin }).ok, 'new admin PIN works');
const staffSignIn = r.post({ action: 'verifyPin', role: 'staff', pin: staffPin });
ok(staffSignIn.ok && staffSignIn.token, 'new staff PIN works');
const oldStaff = staffSignIn.token;
const adminTok = r.post({ action: 'verifyPin', role: 'admin', pin: adminPin }).token;
ok(r.post({ action: 'getDispatchBookings', token: oldStaff }).ok, 'staff sign-in reads dispatch');

// 3. Owner changes the staff PIN: every staff sign-in stops working, admin stays in.
const ch = r.post({ action: 'changePin', role: 'staff', token: adminTok, newPin: '8642' });
ok(ch.ok && ch.signedOut === 'staff' && !ch.relogin, 'staff PIN changed; owner not signed out');
r = run(r.env.props);
ok(/unauthor/i.test(r.post({ action: 'getDispatchBookings', token: oldStaff }).error || ''), 'old staff sign-in refused');
ok(!r.post({ action: 'verifyPin', role: 'staff', pin: staffPin }).ok, 'old staff PIN refused');
const newStaff = r.post({ action: 'verifyPin', role: 'staff', pin: '8642' });
ok(newStaff.ok && newStaff.token !== oldStaff, 'new staff PIN gives a new sign-in');
ok(r.post({ action: 'getDispatchBookings', token: adminTok }).ok, 'owner still signed in');

// 4. Owner changes the admin PIN: the old admin sign-in stops working.
const ca = r.post({ action: 'changePin', role: 'admin', token: adminTok, newPin: '9753' });
ok(ca.ok && ca.relogin, 'admin PIN changed; asks to sign in again');
r = run(r.env.props);
ok(/unauthor/i.test(r.post({ action: 'getBookings', token: adminTok }).error || ''), 'old admin sign-in refused');
const newAdmin = r.post({ action: 'verifyPin', role: 'admin', pin: '9753' });
ok(newAdmin.ok && newAdmin.token !== adminTok, 'new admin PIN gives a new sign-in');
ok(r.post({ action: 'getDispatchBookings', token: newStaff.token }).ok, 'staff stay signed in when the admin PIN changes');

console.log('pin safety: ' + n + ' checks passed');
