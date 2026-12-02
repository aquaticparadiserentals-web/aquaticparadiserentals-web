// Content checks for the Staff Academy.   node tests/academy.test.js
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..');
const ctx = { window: {} }; vm.createContext(ctx);
['academy-config.js', 'academy-content.js', 'academy-walkthroughs.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx));
const A = ctx.window.ACADEMY, CFG = ctx.window.ACADEMY_CONFIG, W = ctx.window.ACADEMY_WALKS;
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const imgs = [];
const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (typeof o.src === 'string') imgs.push(o); Object.values(o).forEach(walk); };
walk(A); walk(W);
imgs.forEach(im => { ok(fs.existsSync(path.join(root, im.src)), 'missing image ' + im.src); if (im.sm) ok(fs.existsSync(path.join(root, im.sm)), 'missing ' + im.sm); ok(im.alt && im.alt.length > 5, 'alt text for ' + im.src); ok(['business', 'manufacturer', 'illustration', 'screenshot', 'sandbox'].includes(im.kind), 'kind label for ' + im.src); });
ok(A.lessons.length === 25, '25 lessons');
A.lessons.forEach((l, i) => {
  ok(l.num === i + 1 && l.id === 'L' + String(i + 1).padStart(2, '0'), 'lesson numbering ' + l.id);
  ok(l.image && l.objective && l.minutes > 0, l.id + ' has main image, objective, time');
  ok(l.steps.length >= 3 && l.steps.every(s => s.t && s.c && (s.img || s.icon)), l.id + ' has numbered visual steps with captions');
  ok(l.steps.some(s => s.img), l.id + ' is not text-only (has step pictures)');
  ok(l.quiz.length >= 1 && l.practical.length >= 1, l.id + ' has assessment and practical checklist');
  l.quiz.forEach(q => { ok(q.explain, l.id + ' question has explanation'); if (q.type !== 'sequence') ok(q.answer >= 0 && q.answer < q.options.length, l.id + ' answer in range'); });
  if (l.safety) ok(l.safetyNotes.length > 0, l.id + ' safety lesson has safety notes');
});
const code = fs.readFileSync(path.join(root, 'Code.gs'), 'utf8');
const serverSafety = JSON.parse(code.match(/ACADEMY_SAFETY_LESSONS = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
ok(JSON.stringify(serverSafety) === JSON.stringify(A.lessons.filter(l => l.safety).map(l => l.id)), 'backend safety list matches content');
const required = ['Correct and incorrect fin fitting', 'Proper and improper storage', 'condition', 'life jacket fitting', 'guest behaviour', 'customer service', 'delivery documentation', 'cash reconciliation'];
const titles = A.lessons.flatMap(l => l.compare.map(c => c.title.toLowerCase())).join(' | ');
['fin fitting', 'storage', 'condition', 'life jacket fitting', 'guest behaviour', 'professional and unprofessional', 'delivery documentation', 'cash reconciliation'].forEach(t => ok(titles.includes(t), 'comparison exists: ' + t));
const planned = new Set(A.trialPlan.flatMap(p => p.lessons));
ok(A.trialPlan.length === 14 && A.lessons.every(l => planned.has(l.id)), '14-day plan covers all 25 lessons');
ok(CFG.trial.budgetXCD === 500 && CFG.trial.payRateXCD === null && CFG.trial.termsApproved === false, 'EC$500 budget, pay terms left for owner');
CFG.clearances.forEach(c => ok(A.lessons.find(l => l.id === c.lesson && l.supervisor), 'clearance tied to supervised lesson ' + c.lesson));
const spec = ['sup', 'seat', 'kayak', 'mask', 'snorkel', 'fins', 'tube', 'lounge', 'games', 'pfd', 'pump', 'paddle', 'acc'];
ok(spec.every(id => A.equipment.find(e => e.id === id)), 'all equipment profiles present');
A.equipment.forEach(e => { ok(e.diagram && e.prep.length && e.inspect.length && e.clean.length && e.store.length, e.id + ' profile complete'); ok(e.specs.verified === false, e.id + ' specs not claimed verified'); });
// no invented links in content
ok(!/https?:\/\//.test(fs.readFileSync(path.join(root, 'academy-content.js'), 'utf8')), 'content contains no invented URLs');
// sandbox prices match the live booking page
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const gear = idx.slice(idx.indexOf('const GEAR = ['), idx.indexOf('];', idx.indexOf('const GEAR = [')) + 2);
const G = vm.runInNewContext(gear.replace('const GEAR =', 'GEAR =') + ';GEAR');
Object.entries(A.sandbox.prices).forEach(([k, p]) => { const g = G.find(x => x.id === k); Object.keys(p).filter(x => x.startsWith('price')).forEach(f => ok(g[f] === p[f], `sandbox ${k}.${f} matches booking page`)); });
ok(W.length >= 12 && W.every(w => w.steps.every(s => s.hot.length)), 'walkthroughs have highlighted buttons');
console.log('academy content: ' + n + ' checks passed');
