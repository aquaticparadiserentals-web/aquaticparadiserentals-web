// Rental checklist: one full-screen panel per booking, used by dispatch.html
// (staff PIN) and the CEO Console (owner). The backend enforces every rule; this
// shows what is missing. Works with no signal: saves wait on the phone and are
// labelled as not sent until the backend answers.
window.AprOps = (() => {
  const { el } = window.AprAgree, KEY = 'apr_ops_job_';
  const LABEL = { pending: 'Pending confirmation', awaiting_payment: 'Awaiting payment', confirmed: 'Confirmed', ready: 'Ready for delivery', delivering: 'On the way', active: 'Rental active', collecting: 'Awaiting collection', returned: 'Returned, not cleared', done: 'Completed', cancelled: 'Cancelled', refunded: 'Refunded' };
  const CSS = `.ops{border:0;padding:0;width:100%;max-width:640px;height:100dvh;max-height:none;margin:0 auto;background:#F4F7F8;color:#0B1E2D;font:1rem/1.5 'Outfit',-apple-system,'Segoe UI',Roboto,sans-serif}.ops::backdrop{background:rgba(5,15,25,.7)}
.ops *{box-sizing:border-box}.ops header{position:sticky;top:0;z-index:2;background:#0B1E2D;color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center;text-align:left;border:0}.ops header div{flex:1;min-width:0}.ops header b{display:block;font-size:1.1rem}.ops header span{font-size:.95rem;color:#D5E6EA}
.ops-body{padding:14px 14px 80px}.ops section{background:#fff;border:1px solid #C9D6DA;border-radius:12px;padding:14px;margin-bottom:14px}.ops h3{font-size:1.05rem;margin:0 0 8px;color:#0B1E2D}.ops p{margin:0 0 8px;color:#0B1E2D}.ops .m{color:#4A5B66;font-size:.95rem}
.ops button,.ops a.b{min-height:48px;border-radius:10px;border:1px solid #8799A1;background:#fff;color:#0B1E2D;font:inherit;font-weight:600;padding:10px 14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;text-decoration:none}.ops button.go{background:#007A82;border-color:#007A82;color:#fff;width:100%}.ops button.red{color:#B3261E;border-color:#B3261E}.ops button[disabled]{background:#E3EAEC;color:#5A6B74;border-color:#C9D6DA;cursor:default}
.ops .r{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.ops .it{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid #E1E9EB}.ops .it:first-of-type{border-top:0}.ops .it>div{flex:1;min-width:0;overflow-wrap:anywhere}.ops .it input{width:28px;height:28px;margin:0;accent-color:#007A82;flex-shrink:0}.ops .mk{width:28px;height:28px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;font-weight:700;border:2px solid #8799A1;color:#5A6B74}.ops .mk.y{background:#13753F;border-color:#13753F;color:#fff}
.ops label.f{display:block;font-weight:600;margin:12px 0 5px;color:#0B1E2D}.ops input[type=text],.ops input[type=number],.ops select,.ops textarea{width:100%;min-height:48px;border:1px solid #8799A1;border-radius:8px;padding:9px 12px;font:inherit;background:#fff;color:#0B1E2D}.ops textarea{min-height:84px}
.ops .need{background:#FFF3D6;border-left:4px solid #B7791F;padding:10px 12px;color:#4A3300;margin-bottom:10px}.ops .wait{color:#8A5A00;font-weight:600;font-size:.95rem}.ops .bad{color:#B3261E;font-weight:600}.ops .ok{color:#13753F;font-weight:600}.ops canvas{width:100%;height:160px;border:1px solid #8799A1;border-radius:8px;touch-action:none;background:#fff;display:block}.ops .agr-text{max-height:260px;overflow:auto;border:1px solid #C9D6DA;border-radius:8px;padding:12px}.ops .agr-text h4{margin:12px 0 2px;font-size:1rem}.ops .agr-text p{margin:0}.ops .agr-ack{display:flex;gap:12px;padding:9px 0;align-items:flex-start}.ops .agr-ack input{width:26px;height:26px;flex-shrink:0;margin:0}
.ops :focus-visible{outline:3px solid #FBC62C;outline-offset:2px}`;
  let O, J, dlg, msg = '', view = 'main', waiting = [], F = {}, cached = 0;
  const eid = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('');
  const t = window.AprAgree.tr('en'), owner = () => O.role === 'owner';
  const time = v => { const d = new Date(v); return isNaN(d) ? String(v || '') : d.toLocaleString('en-GB', { timeZone: 'America/St_Vincent', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  const post = body => fetch(O.backend, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: AbortSignal.timeout(30000) }).then(r => r.json());
  const base = x => Object.assign({ token: O.token, by: O.by(), ref: O.ref, clientAt: new Date().toISOString(), eid: eid() }, x);
  // Saves that must not be lost at the beach go through the offline queue.
  async function save(x, key) { return AQPQueue.queueOrSend(O.backend, base(x), { dedupeKey: key || undefined, timeoutMs: 45000 }); }
  // Money, cancelling and owner decisions need a live answer, so they are never queued.
  async function live(x) { try { return await post(base(x)); } catch (e) { return { ok: false, error: 'No connection. Nothing was saved.' }; } }

  async function load() {
    let d; try { d = await post({ action: 'ccJob', token: O.token, by: O.by(), ref: O.ref }); } catch (e) { d = { error: 'Offline' }; }
    if (d.ok) { J = d.job; cached = 0; try { const keep = Object.assign({}, J); ['money', 'payments', 'history', 'incidents', 'agreementUrl'].forEach(k => delete keep[k]); localStorage.setItem(KEY + O.ref, JSON.stringify({ at: Date.now(), job: keep })); } catch (e) {} }
    else if (d.error === 'Offline') { if (!J) try { const c = JSON.parse(localStorage.getItem(KEY + O.ref)); if (c) { J = c.job; cached = c.at; } } catch (e) {} if (J && !cached) cached = Date.now(); if (!J) msg = 'No signal, and this booking was not opened on this phone before.'; }
    else msg = /Unknown action|went wrong|empty|missing field/i.test(d.error || '') ? 'The backend update has not been run yet, so the checklist is not available.' : d.error || 'Could not load.';
    await merge(); draw();
  }
  async function merge() { try { waiting = (await AQPQueue.list()).filter(q => q.ref === O.ref); } catch (e) { waiting = []; } }
  const pend = (action, item) => waiting.filter(q => q.action === action && (!item || q.item === item) && !q.refused).pop();
  // A signature taken on this phone with no signal counts here so the handover can
  // go on, but it is always labelled as not sent, and the backend checks it again.
  const heldSig = i => i.key === 'agreement_signed' ? !!pend('ccSignLead') : ['adult_waivers', 'guardian_consent'].includes(i.key) && !/add/i.test(i.note) && J.people.filter(p => (p.kind === 'minor') === (i.key === 'guardian_consent') && !p.signed).every(p => waiting.some(q => q.person === p.id && !q.refused));
  const isDone = i => { const p = i.manual && pend('ccCheck', i.key); return p ? p.done === true : i.done || (!i.manual && heldSig(i)); };
  const missing = stages => J.items.filter(i => stages.includes(i.stage) && !isDone(i)).map(i => i.label);

  function start(o) {
    O = o; J = null; msg = ''; view = 'main'; F = {}; cached = 0;
    if (!document.getElementById('opsCss')) document.head.append(el('style', { id: 'opsCss' }, CSS));
    if (dlg) dlg.remove(); dlg = el('dialog', { className: 'ops', 'aria-label': 'Rental checklist' }); document.body.append(dlg);
    dlg.addEventListener('close', () => { dlg.remove(); dlg = null; if (O.onClose) O.onClose(); }); dlg.showModal(); draw(); return load();
  }
  const note = (text, cls) => el('p', { className: cls || '', role: 'status' }, text);
  const btn = (label, fn, cls, off) => el('button', { type: 'button', className: cls || '', disabled: !!off, on: { click: fn } }, label);
  const sec = (h, ...k) => el('section', {}, el('h3', {}, h), ...k);
  const field = (label, input) => [el('label', { className: 'f', htmlFor: input.id }, label), input];
  const inp = (id, label, props) => field(label, el(props && props.rows ? 'textarea' : 'input', Object.assign({ id: 'ops_' + id, value: F[id] || '', maxLength: 1000, on: { input: e => { F[id] = e.target.value; } } }, props && props.rows ? {} : { type: 'text' }, props)));
  const sel = (id, label, opts) => field(label, el('select', { id: 'ops_' + id, on: { change: e => { F[id] = e.target.value; draw(); } } }, ...opts.map(([v, l]) => el('option', { value: v, selected: (F[id] || '') === v }, l))));
  const go = v => { view = v; msg = ''; draw(); dlg.scrollTop = 0; };
  async function run(work, okText, back) {
    if (!O.by()) { msg = 'Add your first name at the top of the staff page first.'; draw(); return null; }
    dlg.querySelectorAll('button').forEach(b => b.disabled = true);
    const r = await work(); if (!dlg) return r;
    msg = r && r.ok ? (r.queued ? 'Saved on this phone. NOT sent yet: it goes when you have signal.' : okText || 'Saved') : (r && r.error === 'Offline' ? 'No connection. Nothing was saved.' : (r && r.error) || 'Not saved. Try again.');
    if (r && r.ok && back) view = 'main';
    if (r && r.ok && !r.queued) await load(); else { await merge(); draw(); }
    return r;
  }
  const status = s => run(() => live({ action: 'update_status', status: s }), 'Status: ' + LABEL[s]);

  function draw() {
    if (!dlg) return;
    const y = dlg.scrollTop, act = document.activeElement && document.activeElement.id, good = /^(Saved|Status)/.test(msg) && !/NOT/.test(msg);
    dlg.replaceChildren(el('header', {}, el('div', {}, el('b', {}, 'Rental checklist'), el('span', {}, O.ref + (J ? ' · ' + (LABEL[J.status] || J.status) : ''))), btn(view === 'main' ? 'Close' : 'Back', () => view === 'main' ? dlg.close() : go('main'))),
      el('div', { className: 'ops-body' }, msg ? note(msg, good ? 'ok' : 'bad') : '', cached ? note('No signal. Showing what was saved on this phone at ' + time(cached) + '.', 'wait') : '', ...(J ? (VIEWS[view] || VIEWS.main)() : [note(msg ? '' : 'Loading…')])));
    dlg.scrollTop = y; if (act) { const a = document.getElementById(act); if (a) a.focus({ preventScroll: true }); }
    if (view === 'sign') mountSign();
  }

  function mainView() {
    const out = [], s = J.status, bad = waiting.filter(q => q.refused), wait = waiting.filter(q => !q.refused);
    if (wait.length) out.push(note(wait.length + (wait.length === 1 ? ' save is' : ' saves are') + ' waiting on this phone. Not received by the office yet.', 'wait'));
    bad.forEach(q => out.push(el('section', {}, note('Not accepted: ' + q.refused, 'bad'), btn('Remove this save', async () => { await AQPQueue.removeById(q.id); await merge(); draw(); }))));
    const digits = String(J.phone).replace(/\D/g, '');
    out.push(sec(J.name, el('p', {}, J.gear + ' · ' + J.duration), el('p', { className: 'm' }, time(J.datetime + ':00-04:00') + ' · ' + (J.beach || 'No beach given') + ' · Group ' + J.groupSize + (J.kidsCount ? ', ' + J.kidsCount + ' kids' : '')), digits ? el('div', { className: 'r' }, el('a', { className: 'b', href: 'https://wa.me/' + digits, target: '_blank', rel: 'noopener' }, 'WhatsApp guest')) : ''));
    out.push(...nextStep());
    const open = ['pending', 'awaiting_payment', 'confirmed', 'ready', 'delivering'].includes(s);
    out.push(sec('Checklist', ...J.items.map(i => {
      const p = i.manual && pend('ccCheck', i.key), done = isDone(i), tickable = i.manual && open && !i.na && i.key !== 'inventory_allocated';
      const mark = tickable ? el('input', { type: 'checkbox', id: 'ops_i_' + i.key, checked: done, 'aria-label': i.label, on: { change: e => { const on = e.target.checked; run(() => save({ action: 'ccCheck', item: i.key, done: on }, 'cc:' + O.ref + ':' + i.key), 'Saved'); } } }) : el('span', { className: 'mk' + (done ? ' y' : ''), 'aria-hidden': 'true' }, done ? '✓' : '');
      return el('div', { className: 'it' }, mark, el('div', {}, el('b', {}, i.label), tickable ? '' : el('span', { style: 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)' }, done ? ' done' : ' not done'), i.note ? el('div', { className: 'm' }, i.note) : '', done && i.by ? el('div', { className: 'm' }, i.by + ', ' + time(i.at)) : '', p || (!i.manual && !i.done && done) ? el('div', { className: 'wait' }, 'On this phone, not sent') : '',
        owner() && !done && open && ['payment', 'inventory_allocated'].includes(i.key) ? btn('Owner exception', () => { F = { item: i.key }; go('exception'); }) : ''));
    })));
    if (open) out.push(sec('Gear codes', el('p', {}, J.codes.length ? J.codes.join(', ') : 'No codes yet'), btn(J.codes.length ? 'Change codes' : 'Add gear codes', () => { F = { codes: J.codes.slice() }; go('codes'); })));
    out.push(sec('Who has signed', el('div', { className: 'it' }, el('span', { className: 'mk' + (J.signedLead ? ' y' : '') }, J.signedLead ? '✓' : ''), el('div', {}, el('b', {}, J.signedLead ? J.signedLead.name : J.name), el('div', { className: 'm' }, J.signedLead ? 'Booked and signed ' + time(J.signedLead.at) + ', agreement ' + J.signedLead.version : 'Booked, not signed yet'), J.signedLead || !open ? '' : btn('Sign on this phone', () => openSign({ kind: 'lead', name: J.name })))),
      ...J.people.map(p => el('div', { className: 'it' }, el('span', { className: 'mk' + (p.signed ? ' y' : '') }, p.signed ? '✓' : ''), el('div', {}, el('b', {}, p.name), el('div', { className: 'm' }, p.kind === 'minor' ? (p.signed ? 'Under 18, guardian signed' : 'Under 18, needs a parent or guardian') : p.signed ? 'Signed' : 'Not signed'),
        !p.signed && open ? el('div', { className: 'r' }, btn('Sign on this phone', () => openSign(p)), btn('Copy link', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(p.url); b.textContent = 'Copied'; } catch (x) { prompt('Copy:', p.url); } }), btn('Not coming', () => { F = { id: p.id, name: p.name }; go('remove'); }, 'red')) : ''))),
      open ? el('div', { className: 'r' }, btn('Add a person', () => { F = { kind: 'adult' }; go('add'); }), /more/.test((J.items.find(i => i.key === 'adult_waivers') || {}).note || '') ? btn('That\'s everyone', () => { F = {}; go('group'); }) : '') : ''));
    if (!['done', 'cancelled', 'refunded'].includes(s) || J.photos.length) out.push(sec('Condition photos', el('p', { className: 'm' }, J.photos.length ? J.photos.map(p => ({ before: 'Before delivery', handover: 'Handover', return: 'Return', damage: 'Damage' }[p.stage]) + ', ' + p.by + ', ' + time(p.at)).join(' · ') : 'None yet'), waiting.some(q => q.action === 'ccPhoto') ? note('A photo is waiting on this phone, not sent.', 'wait') : '',
      open ? el('div', { className: 'r' }, photoBtn('before', 'Before delivery'), photoBtn('handover', 'At handover')) : ['active', 'collecting'].includes(s) ? el('div', { className: 'r' }, photoBtn('return', 'Return photo'), photoBtn('damage', 'Damage photo')) : '',
      owner() && J.photos.length ? el('div', { className: 'r' }, ...J.photos.map((p, i) => btn('View ' + (i + 1), () => viewPhoto(p.id)))) : ''));
    if (owner()) out.push(...ownerBits());
    out.push(sec('Something went wrong?', btn('Report an incident', () => { F = {}; go('report'); }, 'red')));
    return out;
  }
  function nextStep() {
    const s = J.status, need = (list, text) => list.length ? el('div', { className: 'need', id: 'opsNeed' }, el('b', {}, text), ...list.map(x => el('div', {}, '• ' + x))) : '';
    if (s === 'pending' || s === 'awaiting_payment') return [sec('Next step', btn('Confirm booking', () => status('confirmed'), 'go'), s === 'pending' ? el('div', { className: 'r' }, btn('Ask for payment first', () => status('awaiting_payment'))) : '')];
    if (s === 'confirmed' || s === 'ready') { const n = missing(['leave']); return [sec('Next step', need(n, 'Before you leave'), btn('Start delivery', () => status('delivering'), 'go', n.length), s === 'confirmed' ? el('div', { className: 'r' }, btn('Mark ready', () => status('ready'), '', n.length)) : '')]; }
    if (s === 'delivering') { if (pend('ccHandover')) return [sec('Next step', note('Handover saved on this phone, not sent yet.', 'wait'))]; const n = missing(['leave', 'handover']); return [sec('Next step', need(n, 'Do not release the gear yet'), btn('Hand over', () => { F = { place: J.beach }; go('handover'); }, 'go', n.length))]; }
    if (s === 'active' || s === 'collecting') return [sec('Next step', J.handover ? el('p', {}, 'Due back ' + time(J.handover.expectedReturn)) : '', pend('ccReturn') ? note('Return saved on this phone, not sent yet.', 'wait') : btn('Record return', () => { F = { condition: 'good', bad: [] }; go('return'); }, 'go'), s === 'active' ? el('div', { className: 'r' }, btn('Going to collect', () => status('collecting'))) : '')];
    if (s === 'returned') return [sec('Next step', el('p', {}, 'The gear is back but something was damaged or missing. The owner decides what happens next.'), owner() ? btn('Clear this return', () => run(() => live({ action: 'ccClearReturn' }), 'Saved'), 'go') : '')];
    return [];
  }
  const money = n => 'XCD ' + (Number(n) || 0).toFixed(2);
  function ownerBits() {
    if (!J.money) return []; const m = J.money, live1 = !['done', 'refunded'].includes(J.status);
    return [sec('Payments (owner only)', el('p', {}, 'Total ' + money(m.total) + ' · Paid ' + money(m.paid) + (m.refunded ? ' · Refunded ' + money(m.refunded) : '') + (m.charges ? ' · Extra charges ' + money(m.charges) : '')), el('p', { className: m.due ? 'wait' : 'ok' }, m.due ? 'Still due: ' + money(m.due) : 'Paid in full'), ...J.payments.map(p => el('p', { className: 'm' }, p.kind + ' ' + money(p.amount) + (p.method ? ' by ' + p.method : '') + ', ' + time(p.at) + (p.note ? ', ' + p.note : ''))),
      el('div', { className: 'r' }, J.status === 'cancelled' || !live1 ? '' : btn('Record payment', () => { F = { kind: 'balance', amount: m.due || '', method: 'bank' }; go('pay'); }), m.paid > m.refunded ? btn('Record refund', () => { F = { kind: 'refund', amount: '', method: 'bank' }; go('pay'); }) : '', ['pending', 'awaiting_payment', 'confirmed', 'ready', 'delivering'].includes(J.status) ? btn('Cancel booking', () => { F = { reason: '' }; go('cancel'); }, 'red') : '')),
    J.agreementUrl ? sec('Signed agreement', el('div', { className: 'r' }, btn('Download PDF', downloadPdf), el('a', { className: 'b', href: J.agreementUrl, target: '_blank', rel: 'noopener noreferrer' }, 'Open guest copy'))) : '',
    ...J.incidents.map(i => sec('Report: ' + i.type, el('p', {}, i.details), el('p', { className: 'm' }, i.by + ', ' + time(i.at) + ' · ' + i.status + (i.decidedXcd ? ' ' + money(i.decidedXcd) : '') + (i.decisionNote ? ' · ' + i.decisionNote : '')), i.status === 'open' ? btn('Decide', () => { F = { id: i.id, decision: '' }; go('decide'); }) : '')),
    el('section', {}, el('details', {}, el('summary', { style: 'cursor:pointer;font-weight:600;min-height:44px;padding:8px 0' }, 'Full history (' + J.history.length + ')'), ...J.history.slice().reverse().map(h => el('p', { className: 'm' }, time(h.at) + ' · ' + h.by + ' · ' + h.item.replace(/_/g, ' ') + ': ' + h.value + (h.note ? ' (' + h.note + ')' : '')))))].filter(Boolean);
  }
  async function downloadPdf() { const r = await live({ action: 'ccDoc' }); if (!r.ok) { msg = r.error; return draw(); } try { AprPdf.save(await AprPdf.signed(r.doc), 'APR-Agreement-' + O.ref + '.pdf'); } catch (e) { console.error(e); msg = 'The PDF could not be made. Check your connection.'; draw(); } }
  async function viewPhoto(id) { const r = await live({ action: 'ccPhotoView', id }); if (!r.ok) { msg = r.error; return draw(); } F = { src: 'data:' + r.mimeType + ';base64,' + r.base64 }; go('photo'); }

  function photoBtn(stage, label) {
    const f = el('input', { type: 'file', accept: 'image/*', 'data-stage': stage, style: 'display:none', on: { change: async e => { const file = e.target.files[0]; if (!file) return; const b64 = await shrink(file).catch(() => null); if (!b64) { msg = 'That photo could not be read.'; return draw(); } run(() => save({ action: 'ccPhoto', stage, photoBase64: b64 }), 'Saved'); } } });
    f.setAttribute('capture', 'environment'); return el('span', {}, f, btn(label, () => f.click()));
  }
  function shrink(file) { return new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const k = Math.min(1, 1280 / Math.max(i.width, i.height)), c = el('canvas', { width: Math.round(i.width * k), height: Math.round(i.height * k) }); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8).split(',')[1]); }; i.onerror = no; i.src = u; }); }

  // ── Codes: camera where the phone supports it, typing everywhere ──
  let cam;
  const stopCam = () => { if (cam) { cam.getTracks().forEach(x => x.stop()); cam = null; } };
  const codeOf = raw => { const s = String(raw).trim(); const m = s.match(/[?&#](?:code|item|gear)=([^&#]+)/i); return (m ? decodeURIComponent(m[1]) : s).toUpperCase().slice(0, 50); };
  function addCode(c) { c = codeOf(c); if (c && !F.codes.includes(c)) F.codes.push(c); }
  async function scan() {
    try {
      const det = new BarcodeDetector({ formats: ['qr_code', 'code_128'] }); cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      const v = el('video', { autoplay: true, muted: true, playsInline: true, style: 'width:100%;border-radius:10px' }); v.srcObject = cam; document.getElementById('opsCam').replaceChildren(v);
      const loop = async () => { if (!cam || !dlg || view !== 'codes') return stopCam(); try { const f = await det.detect(v); if (f.length) { addCode(f[0].rawValue); stopCam(); return draw(); } } catch (e) {} setTimeout(loop, 250); }; loop();
    } catch (e) { stopCam(); msg = 'The camera could not be opened. Type the code instead.'; draw(); }
  }

  // ── Signing on the staff phone ──
  let pad, signWho, ag, acks, sigGo;
  async function openSign(p) { signWho = p; ag = await AprAgree.load(O.backend, 'en') || window.APR_AGREEMENT; acks = null; F = { name: p.kind === 'minor' ? '' : p.name }; go('sign'); }
  function mountSign() { const c = document.getElementById('opsSig'); if (c) pad = mountSignaturePad(c); AprAgree.renderText(document.getElementById('opsAgr'), ag); acks = AprAgree.ackBoxes(document.getElementById('opsAcks'), ag, () => {}, acks || {}); }
  async function sendSign() {
    const minor = signWho.kind === 'minor';
    const gap = (F.name || '').trim().length < 3 ? 'Enter the full legal name.' : minor && (!F.rel || !document.getElementById('opsGc').checked) ? 'The parent or guardian must confirm and choose their relationship.' : AprAgree.ACKS.some(k => !acks[k]) ? 'Tick every box.' : pad.isEmpty() ? 'Sign in the box.' : '';
    if (gap) { document.getElementById('opsSignErr').textContent = gap; return; }
    const agreement = { versionId: ag.versionId, hash: ag.hash, lang: ag.lang, name: F.name.trim(), acks, signedAt: new Date().toISOString(), signatureBase64: pad.getBase64(), guardian: minor ? { consent: true, relationship: F.rel } : null };
    const url = signWho.url ? Object.fromEntries(new URLSearchParams(signWho.url.split('#')[1])) : null;
    const body = signWho.kind === 'lead' ? { action: 'ccSignLead', agreement } : { action: 'ccWaiverSign', id: url.p, exp: url.e, key: url.k, agreement };
    // Kept on the phone if there's no signal, and shown as not sent until the office has it.
    const r = await run(() => save(body, 'sign:' + (signWho.id || O.ref)), 'Saved'); if (r && r.queued) go('main');
  }

  const VIEWS = {
    main: () => { stopCam(); return mainView(); },
    codes: () => [sec('Gear codes for this booking', el('p', { className: 'm' }, J.gear), ...F.codes.map((c, i) => el('div', { className: 'it' }, el('div', {}, el('b', {}, c)), btn('Remove', () => { F.codes.splice(i, 1); draw(); }))), el('div', { id: 'opsCam' }), ...inp('code', 'Type the code on the gear', { autocomplete: 'off', autocapitalize: 'characters', placeholder: 'PB-01' }),
      el('div', { className: 'r' }, btn('Add code', () => { addCode(F.code || ''); F.code = ''; draw(); }), 'BarcodeDetector' in window ? btn('Scan with camera', scan) : '')), btn('Save codes', async () => { const r = await run(() => live({ action: 'ccAllocate', codes: F.codes }), 'Saved', true); if (r && r.ok && r.gap) { msg = r.gap; draw(); } }, 'go')],
    handover: () => [sec('Hand over', ...inp('place', 'Where did you hand it over?'), ...inp('boundaries', 'Area the guest was told to stay in', { placeholder: 'For example: inside the yellow buoys' }), ...inp('existingDamage', 'Marks or damage already there (optional)', { rows: 2 }), ...inp('guestName', 'Name of the guest who received it'),
      el('label', { className: 'agr-ack' }, el('input', { type: 'checkbox', id: 'opsGuestOk', checked: !!F.ok, on: { change: e => { F.ok = e.target.checked; } } }), el('span', {}, 'The guest checked the gear with me and confirms they received it.'))), btn('Save handover', () => run(() => save({ action: 'ccHandover', place: F.place, boundaries: F.boundaries, existingDamage: F.existingDamage, guestName: F.guestName, guestConfirms: !!F.ok }, 'hand:' + O.ref), 'Saved', true), 'go')],
    return: () => [sec('Return inspection', ...sel('condition', 'Condition', [['good', 'All back, good condition'], ['damaged', 'Something is damaged'], ['missing', 'Something is missing']]), ...(F.condition !== 'good' ? [...inp('details', 'What is damaged or missing?', { rows: 3 }), J.codes.length ? el('div', {}, el('div', { style: 'font-weight:600;margin:12px 0 0' }, 'Which gear?'), ...J.codes.map(c => el('label', { className: 'agr-ack' }, el('input', { type: 'checkbox', checked: F.bad.includes(c), on: { change: e => { F.bad = F.bad.filter(x => x !== c); if (e.target.checked) F.bad.push(c); } } }), el('span', {}, c)))) : '', F.condition === 'damaged' ? el('p', { className: 'm' }, 'Take the damage photo first (Back, then Damage photo).') : ''] : []), ...inp('guestComments', 'What the guest said (optional)', { rows: 2 })),
      btn('Save return', () => run(() => save({ action: 'ccReturn', condition: F.condition, details: F.details, badCodes: F.bad, guestComments: F.guestComments }, 'ret:' + O.ref), 'Saved', true), 'go')],
    add: () => [sec('Add a person', ...inp('name', 'Full name', { maxLength: 120 }), ...sel('kind', 'Age', [['adult', '18 or older'], ['minor', 'Under 18']])), btn('Add', () => run(() => live({ action: 'ccAddParticipant', name: F.name, kind: F.kind }), 'Saved', true), 'go')],
    remove: () => [sec(F.name + ' is not coming', ...inp('why', 'Why?')), btn('Remove from the list', () => run(() => live({ action: 'ccRemoveParticipant', id: F.id, note: F.why }), 'Saved', true), 'red')],
    group: () => [sec('Smaller group than booked', el('p', {}, 'Only use this when everyone going on the water is on the list.'), ...inp('why', 'What changed?')), btn('Yes, this is everyone', () => run(() => live({ action: 'ccCheck', item: 'group_confirmed', done: true, note: F.why }), 'Saved', true), 'go')],
    exception: () => [sec('Owner exception', el('p', {}, 'Allows the gear out without this item. It is recorded with your reason. Safety and signature items can\'t be skipped.'), ...inp('why', 'Reason', { rows: 2 })), btn('Allow it', () => run(() => live({ action: 'ccException', item: F.item, note: F.why }), 'Saved', true), 'go')],
    report: () => [sec('Report an incident', el('p', { className: 'bad' }, 'Someone hurt? Call 999 or 911 first.'), ...sel('type', 'What kind?', [['other', 'Other'], ['injury', 'Someone was hurt'], ['near miss', 'Near miss'], ['equipment', 'Equipment problem']]), ...inp('details', 'What happened?', { rows: 4 })), btn('Send report', () => run(() => save({ action: 'ccReport', type: F.type, details: F.details }), 'Saved', true), 'go')],
    pay: () => [sec(F.kind === 'refund' ? 'Record a refund' : 'Record a payment', el('p', { className: 'm' }, 'This only records it. No money is moved.'), ...inp('amount', 'Amount (XCD)', { type: 'number', min: '0', step: '0.01', inputMode: 'decimal' }), ...sel('method', 'How', [['bank', 'Bank transfer'], ['cash', 'Cash'], ['card', 'Card']]), ...inp('why', 'Note, such as the bank reference')), btn(F.kind === 'refund' ? 'Save refund' : 'Save payment', async () => { const id = F.eid = F.eid || eid(), send = over => live({ action: 'ccPayment', kind: F.kind, amount: F.amount, method: F.method, note: F.why, eid: id, confirmOver: over }); await run(async () => { let r = await send(false); if (r.over && confirm(r.error + '. Save it anyway?')) r = await send(true); return r; }, 'Saved', true); }, 'go')],
    cancel: () => [sec('Cancel this booking', ...sel('reason', 'Who is cancelling?', [['', 'Choose one'], ['guest', 'The guest'], ['weather', 'Us, unsafe weather'], ['business', 'Us, another reason']]), F.reason ? el('p', { id: 'opsTerms' }, F.terms && F.termsFor === F.reason ? F.terms.text + ' Paid so far: ' + money(F.paid) + '.' : 'Checking the policy…') : '', F.reason === 'guest' && F.terms && F.terms.maxFee ? el('div', {}, ...inp('fee', 'Charge (XCD), up to ' + F.terms.maxFee.toFixed(2), { type: 'number', min: '0', step: '0.01' })) : '', ...inp('why', 'Note (optional)')), (() => { if (F.reason && F.termsFor !== F.reason) { const want = F.reason; live({ action: 'ccCancel', reason: want, preview: true }).then(r => { if (F.reason === want) { F.termsFor = want; F.terms = r.ok ? r.terms : { text: r.error, maxFee: 0 }; F.paid = r.paid; F.fee = ''; draw(); } }); } return ''; })(),
      btn('Cancel booking', () => run(() => live({ action: 'ccCancel', reason: F.reason, fee: F.fee, note: F.why }), 'Saved', true), 'red', !F.reason || F.termsFor !== F.reason)],
    decide: () => [sec('Your decision', el('p', { className: 'm' }, 'Look at the photos first, and hear the guest\'s side. Nobody is charged until you save a charge here.'), ...sel('decision', 'Decision', [['', 'Choose one'], ['charge', 'Charge the guest'], ['waive', 'No charge'], ['close', 'Close, nothing owed']]), ...(F.decision === 'charge' ? inp('amount', 'Charge (XCD)', { type: 'number', min: '0', step: '0.01' }) : []), ...inp('why', 'How you worked it out', { rows: 3 })), btn('Save decision', () => run(() => live({ action: 'ccDecide', id: F.id, decision: F.decision, amount: F.amount, note: F.why }), 'Saved', true), 'go', !F.decision)],
    photo: () => [el('section', {}, el('img', { src: F.src, alt: 'Condition photo', style: 'width:100%;border-radius:8px' }))],
    sign: () => { const minor = signWho.kind === 'minor'; return [sec(minor ? 'Parent or guardian of ' + signWho.name : 'Hand the phone to ' + signWho.name, el('div', { className: 'agr-text', id: 'opsAgr', tabIndex: 0 }), ...inp('name', 'Full legal name' + (minor ? ' of the parent or guardian' : ''), { maxLength: 120 }), ...(minor ? sel2('rel', 'Relationship', [['', 'Choose one'], ['Parent', 'Parent'], ['Legal guardian', 'Legal guardian']]) : []), el('div', { id: 'opsAcks' }), minor ? el('label', { className: 'agr-ack' }, el('input', { type: 'checkbox', id: 'opsGc' }), el('span', {}, 'I am the parent or legal guardian of ' + signWho.name + ' and I give my consent.')) : '', el('div', { style: 'font-weight:600;margin:12px 0 5px' }, 'Signature'), el('canvas', { id: 'opsSig', 'aria-label': 'Sign here' }), el('div', { className: 'r' }, btn('Clear', () => pad.clear())), el('p', { className: 'bad', id: 'opsSignErr', role: 'alert' })), btn('Save signature', sendSign, 'go')]; }
  };
  const sel2 = (id, label, opts) => field(label, el('select', { id: 'ops_' + id, on: { change: e => { F[id] = e.target.value; } } }, ...opts.map(([v, l]) => el('option', { value: v }, l)))); // no redraw: keeps the signature on screen
  window.addEventListener('aqp-sent', e => { if (dlg && O && e.detail.body.ref === O.ref) { if (/NOT sent/.test(msg)) msg = ''; load(); } });
  // Opening the list with signal keeps each live booking ready for the beach.
  async function cacheJobs(o, refs) { for (const ref of refs.slice(0, 12)) try { const had = JSON.parse(localStorage.getItem(KEY + ref) || '{}'); if (had.at > Date.now() - 300000) continue; const d = await fetch(o.backend, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ccJob', token: o.token, by: '', ref }), signal: AbortSignal.timeout(20000) }).then(r => r.json()); if (!d.ok) return; localStorage.setItem(KEY + ref, JSON.stringify({ at: Date.now(), job: d.job })); } catch (e) { return; } }
  function forget() { try { Object.keys(localStorage).filter(k => k.startsWith(KEY)).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
  return { open: start, LABEL, cacheJobs, forget };
})();
