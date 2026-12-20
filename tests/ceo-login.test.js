// CEO password login, run against the real Code.gs in a fake Apps Script.
//   node tests/ceo-login.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');

let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// Fresh backend with the old default PINs seeded, as on the live script.
const env = makeEnv();
const { ctx, props } = env;
ctx.seedDefaultPins('2468', '1357');
const ADMIN = ctx.APP_TOKEN;
const post = body => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);

// 1. Before a password is set: old PIN still works, info says not set.
ok(post({ action: 'ceoLoginInfo' }).passwordSet === false, 'info: no password yet');
ok(post({ action: 'verifyPin', role: 'admin', pin: '2468' }).ok === true, 'admin PIN works before password is set');

// 2. Setting the password needs the admin token.
ok(post({ action: 'changePin', role: 'admin', newPassword: 'Bequia2026sea' }).error === 'Unauthorized', 'no token: cannot set password');
ok(post({ action: 'changePin', role: 'admin', token: ctx.STAFF_TOKEN, newPassword: 'Bequia2026sea' }).error === 'Unauthorized', 'staff token: cannot set password');

// 3. Weak passwords refused.
ok(/at least 10/.test(post({ action: 'changePin', role: 'admin', token: ADMIN, newPassword: 'short1' }).error), 'too short refused');
ok(/letters and numbers/.test(post({ action: 'changePin', role: 'admin', token: ADMIN, newPassword: 'onlyletterspassword' }).error), 'letters only refused');
ok(/letters and numbers/.test(post({ action: 'changePin', role: 'admin', token: ADMIN, newPassword: '12345678901' }).error), 'numbers only refused');
ok(!props.APR_CEO_PASS_HASH, 'nothing stored after refusals');

// 4. Set a good password.
const oldToken = props.APR_APP_TOKEN;
const set = post({ action: 'changePin', role: 'admin', token: ADMIN, newPassword: 'Bequia2026sea' });
ok(set.ok && set.relogin, 'good password accepted');
ok(props.APR_CEO_PASS_HASH && props.APR_CEO_PASS_HASH.length === 64, 'hash stored');
ok(!Object.values(props).some(v => String(v).includes('Bequia2026sea')), 'password itself never stored');
ok(props.APR_APP_TOKEN !== oldToken, 'admin token rotated (old sessions signed out)');
ok(post({ action: 'ceoLoginInfo' }).passwordSet === true, 'info: password set');

// New request = fresh script run, like Apps Script. Load a new context on the same properties.
const env2 = makeEnv();
Object.assign(env2.props, props);
const ctx2 = env2.ctx;
const post2 = body => JSON.parse(ctx2.doPost({ postData: { contents: JSON.stringify(body) } }).s);
// Re-evaluate the token global for this fresh run.
ctx2.APP_TOKEN = ctx2._getOrCreateToken('APR_APP_TOKEN');

// 5. Old PIN stops working; password works and returns the NEW token.
ok(post2({ action: 'verifyPin', role: 'admin', pin: '2468' }).ok === false, 'old admin PIN no longer works');
const good = post2({ action: 'verifyPin', role: 'admin', pin: 'Bequia2026sea' });
ok(good.ok && good.token === props.APR_APP_TOKEN && good.token !== oldToken, 'password signs in with the new token');
ok(post2({ action: 'verifyPin', role: 'admin', pin: 'bequia2026sea' }).ok === false, 'password is case-sensitive');

// 6. Staff PIN unaffected.
ok(post2({ action: 'verifyPin', role: 'staff', pin: '1357' }).ok === true, 'staff PIN still works');

// 7. Admin PIN change is refused once password is set; staff PIN change still allowed.
ok(/no longer used/.test(post2({ action: 'changePin', role: 'admin', token: ctx2.APP_TOKEN, newPin: '4321' }).error), 'admin PIN change refused after password set');
ok(post2({ action: 'changePin', role: 'staff', token: ctx2.APP_TOKEN, newPin: '2468' }).ok === true, 'staff PIN can still be changed');

// 8. Lockout after 5 wrong passwords.
const c2 = ctx2.CacheService.getScriptCache(); c2.remove('pin_fail_admin');
for (let i = 0; i < 5; i++) post2({ action: 'verifyPin', role: 'admin', pin: 'wrongpass' + i });
ok(/locked/.test(post2({ action: 'verifyPin', role: 'admin', pin: 'Bequia2026sea' }).error || ''), 'locked after 5 wrong tries');

console.log('ceo login: ' + n + ' checks passed');
