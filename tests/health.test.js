// GET ?action=health: public, yes/no answers and times only.
const assert = require('assert'), { makeEnv } = require('./gas-fake');
const { ctx } = makeEnv(); const r = JSON.parse(ctx.doGet({ parameter: { action: 'health' } }).s);
assert.ok(r.ok && typeof r.healthy === 'boolean' && Array.isArray(r.problems));
assert.ok(!JSON.stringify(r).includes(ctx.APP_TOKEN) && !JSON.stringify(r).includes(ctx.STAFF_TOKEN));
console.log('health: 2 checks passed');
