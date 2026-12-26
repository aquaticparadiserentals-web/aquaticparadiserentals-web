// agreement/master.json is the only place the starting agreement wording lives.
// This copies it into Code.gs (the only file clasp pushes) and agreement-data.js
// (the booking page's fallback for when the backend can't be reached).
//   node tools/build_agreement.js          write
//   node tools/build_agreement.js --check  fail if anything is out of step
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), at = f => path.join(root, f);
const master = JSON.parse(fs.readFileSync(at('agreement/master.json'), 'utf8'));
const canon = c => [c.title, c.intro].concat(c.clauses.map(x => x.h + '\n' + x.t), ['agreement', 'risks', 'safety', 'accurate', 'esign'].map(k => c.acks[k])).join('\n\n');
const hash = c => crypto.createHash('sha256').update(canon(c), 'utf8').digest('hex');
function outputs() {
  const seed = '// >>> AGREEMENT SEED (made by tools/build_agreement.js from agreement/master.json, do not edit here)\nvar AGREEMENT_SEED = ' +
    JSON.stringify(master) + ';\n// <<< AGREEMENT SEED';
  const code = fs.readFileSync(at('Code.gs'), 'utf8').replace(/\/\/ >>> AGREEMENT SEED[\s\S]*?\/\/ <<< AGREEMENT SEED/, () => seed);
  const p = master.published;
  const js = '// Made by tools/build_agreement.js from agreement/master.json. Do not edit.\n// Fallback only: the live wording comes from the backend.\nwindow.APR_AGREEMENT = ' +
    JSON.stringify({ versionId: p.id, version: p.version, lang: 'en', content: p.content, policy: p.policy, hash: hash(p.content) }) + ';\n';
  return { 'Code.gs': code, 'agreement-data.js': js };
}
if (require.main === module) {
  const out = outputs();
  for (const f in out) {
    const now = fs.existsSync(at(f)) ? fs.readFileSync(at(f), 'utf8') : '';
    if (process.argv.includes('--check')) { if (now !== out[f]) { console.error(f + ' is out of step: run node tools/build_agreement.js'); process.exit(1); } }
    else fs.writeFileSync(at(f), out[f]);
  }
  console.log('agreement in step', hash(master.published.content).slice(0, 12));
}
module.exports = { canon, hash, master };
