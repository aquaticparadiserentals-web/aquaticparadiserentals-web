// Runs the real Code.gs Staff Academy actions against an in-memory fake of
// the Apps Script services (Sheets, Drive, Properties…). No Google account
// or network needed.   node tests/academy-backend.test.js
const assert = require('assert');

const { makeEnv } = require('./gas-fake');
const { ctx, sheets } = makeEnv();
const ADMIN = ctx.APP_TOKEN, STAFF = ctx.STAFF_TOKEN;
const post = body => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(body) } }).s);
const get = params => JSON.parse(ctx.doGet({ parameter: params }).s);
let n = 0; const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// feature detection
ok(get({ action: 'academyInfo' }).academy.v === 1, 'academyInfo answers');

// staff roster
ctx.addStaff({ name: 'Kevin Trainee', role: 'Gear dispatch', phone: '1784', commissionPct: 10 });
const roster = post({ action: 'academyRoster', token: STAFF });
ok(roster.ok && roster.roster.length === 1 && roster.roster[0].name === 'Kevin Trainee' && roster.roster[0].phone === undefined, 'roster: names only, no phone');
const KID = roster.roster[0].id;

// auth
ok(post({ action: 'academyRoster' }).error === 'Unauthorized', 'no token refused');
ok(post({ action: 'academyOverview', token: STAFF }).error === 'Unauthorized', 'staff cannot read owner overview');
ok(post({ action: 'academySaveContent', token: STAFF, id: 'L01', status: 'published' }).error === 'Unauthorized', 'staff cannot approve content');
ok(post({ action: 'academyUploadMedia', token: STAFF, kind: 'image', mime: 'image/png', data: 'AA==' }).error === 'Unauthorized', 'staff cannot upload lesson media');
ok(post({ action: 'academySomethingElse', token: ADMIN }).error === 'Unknown academy action', 'unknown academy action never reaches booking save');
ok(!sheets.BOOKINGS || sheets.BOOKINGS.rows.length <= 1, 'no booking rows created by academy calls');

// sync
const ev = (id, type, extra) => Object.assign({ id: 'ev-' + id + '-test', type, staffId: KID, staffName: 'Kevin Trainee', t: new Date().toISOString() }, extra || {});
let r = post({ action: 'academySync', token: STAFF, events: [ev('a1x', 'lesson_studied', { lessonId: 'L01' }), ev('a2x', 'quiz_attempt', { lessonId: 'L01', score: 3, max: 3 }), ev('a3x', 'owner_signoff', { lessonId: 'L06', decision: 'approved' }), { id: 'bad', type: 'lesson_complete', staffId: KID }]});
ok(r.ok && r.accepted.length === 2 && r.accepted.indexOf('ev-a3x-test') === -1, 'staff cannot forge owner sign-off; malformed ids dropped');
r = post({ action: 'academySync', token: STAFF, events: [ev('a1x', 'lesson_studied', { lessonId: 'L01' })] });
ok(r.accepted.length === 1 && sheets.ACADEMY_EVENTS.rows.length === 3, 'retry is idempotent (no duplicate row)');
r = post({ action: 'academySync', token: ADMIN, events: [ev('o1x', 'owner_signoff', { lessonId: 'L06', decision: 'approved', detail: { decision: 'approved' } }), ev('o2x', 'mistake', { detail: { area: 'Safety', text: 'Left board in sun' } })] });
ok(r.accepted.length === 2, 'owner events accepted with admin token');
ok(post({ action: 'academySync', token: STAFF, events: [ev('big', 'shift_report', { detail: { x: 'y'.repeat(6000) } })] }).accepted.length === 0, 'oversized detail refused');

// content workflow
let st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(st.ok && st.events.length === 4 && Object.keys(st.content).length === 0, 'state: own events, nothing published yet');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L01', status: 'published', statusOnly: true }).error.match(/Approve it first/), 'cannot publish before approval');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L01', status: 'approved', statusOnly: true }).ok, 'approve non-safety lesson');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L01', status: 'published', statusOnly: true }).ok, 'publish after approval');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L06', status: 'approved', statusOnly: true }).error.match(/qualified reviewer/), 'safety lesson needs reviewer');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L06', status: 'approved', statusOnly: true, reviewer: { name: 'A. Instructor', qualification: 'ISA SUP Instructor' } }).ok, 'safety lesson approved with reviewer');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L06', status: 'published', statusOnly: true }).ok, 'safety lesson published (reviewer carried)');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L06', status: 'approved', data: { title: 'Edited' }, reviewer: { name: 'A. Instructor', qualification: 'ISA' } }).error.match(/reviewed again/), 'edited safety content cannot skip re-review');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'C-NEW01', status: 'approved', data: { title: 'Custom', safety: true } }).error.match(/qualified reviewer/), 'custom lesson flagged safety also needs reviewer');
ok(post({ action: 'academySaveContent', token: ADMIN, id: '../x', status: 'draft' }).error === 'Unknown item', 'bad ids refused');
st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(st.content.L01 && st.content.L06 && st.content.L06.status === 'published', 'trainee sees published lessons');
// edit in progress keeps old published version visible
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L01', status: 'draft', data: { title: 'Business orientation v2' } }).ok, 'save a draft edit');
st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(st.content.L01 && st.content.L01.status === 'published' && st.content.L01.version === 2, 'draft edit does not replace the published version for trainees');
ok(post({ action: 'academySaveContent', token: ADMIN, id: 'L06', status: 'revision', statusOnly: true }).ok, 'mark revision required');
st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(!st.content.L06, 'revision-required lesson is pulled from trainees');
const ov = post({ action: 'academyOverview', token: ADMIN });
ok(ov.ok && ov.content.L01.status === 'draft' && ov.versions.L01.length === 3 && ov.events.length === 4, 'owner overview: latest drafts, versions, all events');
ok(post({ action: 'academyRestore', token: ADMIN, id: 'L01', version: 3 }).record.status === 'draft', 'restore version as draft');

// settings
ok(post({ action: 'academySaveSettings', token: ADMIN, settings: { trial: { termsApproved: true } } }).error.match(/pay basis/), 'cannot approve terms without pay');
ok(post({ action: 'academySaveSettings', token: ADMIN, settings: { trial: { payRateXCD: -5 } } }).error.match(/zero or more/), 'negative pay refused');
ok(post({ action: 'academySaveSettings', token: ADMIN, settings: { trial: { payBasis: 'daily', payRateXCD: 30, termsApproved: false, budgetXCD: 500 }, trainees: { [KID]: { start: '2026-12-01' } } } }).ok, 'save terms (unapproved)');
st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(st.settings.trial.payRateXCD === undefined && st.settings.trainees[KID].start === '2026-12-01', 'unapproved pay terms hidden from trainees');
post({ action: 'academySaveSettings', token: ADMIN, settings: { trial: { payBasis: 'daily', payRateXCD: 30, termsApproved: true }, trainees: { [KID]: { start: '2026-12-01' }, other: { start: '2026-12-01' } } } });
st = post({ action: 'academyState', token: STAFF, staffId: KID });
ok(st.settings.trial.payRateXCD === 30 && !st.settings.trainees.other, 'approved terms shown; other trainees\' records not shared');

// trial sales (read-only from BOOKINGS)
const sh = ctx._sheet();
const F = ctx.FIELDS, row = o => F.map(f => o[f] === undefined ? '' : o[f]);
sh.appendRow(row({ ref: 'R1', fname: 'A', datetime: '2026-12-03T10:00', total: 120, status: 'done', staffId: KID }));
sh.appendRow(row({ ref: 'R2', fname: 'B', datetime: '2026-12-04T10:00', total: 40, status: 'pending', staffId: KID }));
sh.appendRow(row({ ref: 'R3', fname: 'C', datetime: '2026-12-20T10:00', total: 55, status: 'done', staffId: KID }));
sh.appendRow(row({ ref: 'R4', fname: 'D', datetime: '2026-12-05T10:00', total: 80, status: 'confirmed', staffId: 'someone-else' }));
const sales = post({ action: 'academyOverview', token: ADMIN }).sales;
ok(sales[KID].count === 1 && sales[KID].total === 120, 'trial sales: only credited, non-pending, inside the 14 days');

// media
const png = Buffer.from('fakepngbytes').toString('base64');
let m = post({ action: 'academyUploadMedia', token: ADMIN, kind: 'image', mime: 'image/png', data: png, alt: 'Valve pin up' });
ok(m.ok && /^M-[a-f0-9]{20}$/.test(m.mediaId), 'owner uploads a photo');
ok(post({ action: 'academyUploadMedia', token: ADMIN, kind: 'image', mime: 'application/x-msdownload', data: png }).ok === false, 'bad file type refused');
ok(post({ action: 'academyUploadMedia', token: ADMIN, kind: 'video', mime: 'video/mp4', data: 'A'.repeat(36000001) }).error.match(/25 MB/), 'oversized video refused');
const got = post({ action: 'academyMedia', token: STAFF, mediaId: m.mediaId });
ok(got.ok && Buffer.from(got.data, 'base64').toString() === 'fakepngbytes' && got.mime === 'image/png', 'trainee downloads media through the token-gated action');
ok(post({ action: 'academyMedia', mediaId: m.mediaId }).error === 'Unauthorized', 'media needs a token');
ok(post({ action: 'academyUploadEvidence', token: STAFF, mime: 'image/jpeg', data: png, staffId: KID }).ok, 'supervisor evidence photo upload (staff)');

// regression: normal backend still answers
ok(get({}).message === 'APR Backend v4', 'existing doGet default unchanged');
ok(post({ action: 'getBookings', token: STAFF }).error === 'Unauthorized', 'existing admin-only action still refuses staff token');

console.log('academy backend: ' + n + ' checks passed');
