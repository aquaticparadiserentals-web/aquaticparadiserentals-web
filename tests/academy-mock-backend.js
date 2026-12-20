// Local stand-in for the live Apps Script URL, running the real Code.gs in
// the in-memory fake. Used by the browser tests and screenshot scripts.
//   node tests/academy-mock-backend.js 8790   (test PINs: admin 2468, staff 1357)
const http = require('http');
const { makeEnv } = require('./gas-fake');
const env = makeEnv();
env.ctx.seedDefaultPins('2468', '1357'); // test PINs (live PINs are random)
env.ctx.addStaff({ name: 'Kevin Demo', role: 'Trainee — gear & guests', phone: '000', commissionPct: 10 });
env.ctx.addStaff({ name: 'Shamar Demo', role: 'Ground operations lead', phone: '000', commissionPct: 15 });
// SEED_BOOKING=1 adds one of today's bookings for the field-app test.
if (process.env.SEED_BOOKING) {
  const sh = env.ctx._sheet();
  const today = new Date().toISOString().slice(0, 10);
  const v = { ref: 'APR-T1', fname: 'Ann', lname: 'Guest', phone: '17845550101', datetime: today + 'T10:00', groupSize: '2', gear: 'SUP, Kayak', duration: '2 Hours', status: 'confirmed', total: '120' };
  sh.appendRow(env.ctx.FIELDS.map(f => v[f] || ''));
}
const port = Number(process.argv[2]) || 8790;
http.createServer((req, res) => {
  const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  let body = '';
  req.on('data', c => body += c);
  req.on('end', () => {
    try {
      const url = new URL(req.url, 'http://x');
      if (url.pathname === '/__reset') { process.exit(0); }
      // Each Apps Script request is a fresh run that re-reads the tokens, so
      // a rotated admin token (after the CEO password is set) takes effect.
      env.ctx.APP_TOKEN = env.ctx._getOrCreateToken('APR_APP_TOKEN');
      env.ctx.STAFF_TOKEN = env.ctx._getOrCreateToken('APR_STAFF_TOKEN');
      const out = req.method === 'POST' ? env.ctx.doPost({ postData: { contents: body } }) : env.ctx.doGet({ parameter: Object.fromEntries(url.searchParams) });
      res.writeHead(200, cors); res.end(out.s);
    } catch (e) { res.writeHead(500, cors); res.end(JSON.stringify({ ok: false, error: String(e) })); }
  });
}).listen(port, () => console.log('mock backend on ' + port));
