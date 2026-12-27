// Public health check: GET ?action=health. Run: node tests/health.test.js
const assert = require('assert');
const { makeEnv } = require('./gas-fake');
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };
const get = (ctx, params) => JSON.parse(ctx.doGet({ parameter: params }).s);

// Healthy: sheet exists, Telegram polled a minute ago.
let env = makeEnv();
env.ctx._sheet(); // creates the BOOKINGS sheet
env.props.TG_LAST_POLL = new Date(Date.now() - 60000).toISOString();
let h = get(env.ctx, { action: 'health' });
ok(h.ok && h.healthy === true, 'healthy: ' + JSON.stringify(h.problems));
ok(h.bookingsSheet === true && h.lockedDown === false, 'sheet found, not locked down');
ok(h.telegramMinutesAgo === 1, 'Telegram polled 1 minute ago');

// Nothing private in the reply.
env.props.TG_BOT_TOKEN = 'secret-bot-token';
env.props.STAFF_PIN = '9999';
const txt = JSON.stringify(get(makeEnv().ctx, { action: 'health' }));
ok(!/secret-bot-token|9999|phone|email/i.test(txt), 'no secrets or guest data');

// Problems are reported.
env = makeEnv();
env.props.TG_LAST_POLL = new Date(Date.now() - 60 * 60000).toISOString();
h = get(env.ctx, { action: 'health' });
ok(h.ok && h.healthy === false, 'unhealthy reported');
ok(h.problems.some(p => /bookings sheet/i.test(p)), 'missing sheet reported');
ok(h.problems.some(p => /Telegram/i.test(p)), 'stale Telegram reported');
ok(!env.sheets.BOOKINGS, 'the check does not create the sheet');

// Lockdown shows up instead of hiding the check.
env = makeEnv();
env.ctx._sheet();
env.props[env.ctx.LOCKDOWN_PROP_KEY] = 'true';
h = get(env.ctx, { action: 'health' });
ok(h.lockedDown === true && h.healthy === false, 'lockdown reported');
ok(get(env.ctx, { action: 'getPublicTeam' }).ok === false, 'other calls still blocked by lockdown');

// Cached for a minute.
env.props[env.ctx.LOCKDOWN_PROP_KEY] = 'false';
ok(get(env.ctx, { action: 'health' }).lockedDown === true, 'second check within a minute uses the saved answer');

console.log('health: ' + n + ' checks passed');
