// Checks the Google search data (JSON-LD) parses and its prices match the booking page. Run: node tests/seo.test.js
const fs = require('fs'), path = require('path');
const page = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ld = JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const grab = (n) => Function('"use strict";return ' + page.match(new RegExp('const ' + n + ' = (\\[[\\s\\S]*?\\n\\]);'))[1])();
const GEAR = grab('GEAR'), PKG = grab('PACKAGES');
const want = {
  'Paddle Board — 1 hour': GEAR.find(g => g.id === 'SUP').price60,
  'Snorkel Set — 1 hour': GEAR.find(g => g.id === 'SNK').price60,
  'Floating Tube — 1 hour': GEAR.find(g => g.id === 'FLT').price60,
};
PKG.forEach(p => { want[p.name] = p.price; });
let fail = 0;
const offers = ld.hasOfferCatalog.itemListElement;
for (const [name, price] of Object.entries(want)) {
  const o = offers.find(x => x.name === name);
  if (!o || Number(o.price) !== price) { fail++; console.log('FAIL', name, o && o.price, '≠', price); }
}
if (offers.length !== Object.keys(want).length) { fail++; console.log('FAIL offer count'); }
console.log(fail ? fail + ' SEO checks failed' : offers.length + '/' + offers.length + ' SEO price checks passed');
process.exit(fail ? 1 : 0);
