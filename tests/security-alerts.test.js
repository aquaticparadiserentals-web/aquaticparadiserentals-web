// Security emails: guessing, CEO sign-in and changed passwords each tell the owner.
//   node tests/security-alerts.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const env = makeEnv(); const mails = [];
env.ctx.GmailApp.sendEmail = (to, subject, body) => mails.push({ to, subject, body });
const made = env.ctx.seedDefaultPins();
const adminPin = made[0].split(': ')[1], staffPin = made[1].split(': ')[1];
const bad = p => p === '0001' ? '0002' : '0001';
let r = env.ctx.verifyPin({ role: 'staff', pin: staffPin });
ok(r.ok && mails.length === 0, 'staff sign-in sends no email');
r = env.ctx.verifyPin({ role: 'admin', pin: adminPin });
ok(r.ok && mails.length === 1 && /signed in to the CEO Console/.test(mails[0].subject), 'CEO sign-in emails the owner');
ok(mails[0].to === 'aquaticparadiserentals@gmail.com', 'goes to the business Gmail');
for (let i = 0; i < 4; i++) env.ctx.verifyPin({ role: 'admin', pin: bad(adminPin) });
ok(mails.length === 1, 'a few typos send nothing');
for (let i = 0; i < 4; i++) r = env.ctx.verifyPin({ role: 'admin', pin: bad(adminPin) });
ok(/locked/i.test(r.error) && mails.length === 2 && /guessing/.test(mails[1].subject), 'five wrong tries lock it and send one email');
r = env.ctx.verifyPin({ role: 'admin', pin: adminPin });
ok(!r.ok, 'locked even with the right PIN');
env.ctx.GmailApp.sendEmail = () => { throw new Error('quota'); };
ok(env.ctx.verifyPin({ role: 'staff', pin: staffPin }).ok, 'staff can still sign in');
env.ctx._pinClearFailures('admin');
ok(env.ctx.verifyPin({ role: 'admin', pin: adminPin }).ok, 'a mail problem never blocks a sign-in');
env.ctx.GmailApp.sendEmail = (to, subject, body) => mails.push({ to, subject, body });
ok(env.ctx._setCeoPassword('Example12345').ok && /password was changed/.test(mails[mails.length - 1].subject), 'password change emails the owner');
ok(!mails.some(m => m.body.includes(adminPin) || m.body.includes('Example12345')), 'no PIN or password in any email');
console.log('security alerts: ' + n + ' checks passed');
