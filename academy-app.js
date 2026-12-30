/* ────────────────────────────────────────────────────────────────────
   Aquatic Paradise Rentals — Staff Academy app
   Owner: Delroy Stapleton (internal)

   Works offline-first: progress is saved on the phone straight away and
   sent to the backend when there is signal. Until the backend's academy
   update is deployed (see PROGRESS.md), everything stays on the phone and
   the app says so.

   The Training Sandbox (#/sandbox) never calls the backend — all its data
   is demo data held in this browser tab only.
   ──────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  const A = window.ACADEMY, CFG = window.ACADEMY_CONFIG || {}, WALKS = window.ACADEMY_WALKS || [];
  const BACKEND = 'https://script.google.com/macros/s/AKfycbzr1KHela518-pgQ3dJyvv77tm9z2JWo_TTovRNys6RwYNBIUfdyJKxGF_ETzNk9m47Ww/exec';
  const LS_KEY = 'apr_academy_v1', STAFF_SESSION_KEY = 'apr_staff_session', OWNER_KEY = 'apr_academy_owner', SBX_KEY = 'apr_academy_sandbox';
  const STAFF_SESSION_MS = 12 * 3600000, OWNER_SESSION_MS = 8 * 3600000, OFFLINE_GRACE_MS = 14 * 86400000;
  const PASS = Number(CFG.passMarkPct) || 80;
  const STATUS = {
    draft: ['Draft', 'grey'], awaiting_owner: ['Awaiting owner review', 'warn'], awaiting_safety: ['Awaiting qualified safety review', 'warn'],
    approved: ['Approved', 'good'], published: ['Published', 'navy'], revision: ['Revision required', 'bad'], archived: ['Archived', 'grey'],
  };
  const KIND_LABEL = { business: 'APR photo', manufacturer: 'Manufacturer product photo', illustration: 'Instructional example · illustration', screenshot: 'Real app screen · demo data', sandbox: 'Training sandbox · practice only', owner: 'Owner photo' };

  // ── tiny helpers ───────────────────────────────────────────────────
  const $ = (s, r = document) => r.querySelector(s);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = p => (p || 'e') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fmtDate = t => { try { return new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
  const fmtDT = t => { try { return new Date(t).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  const money = n => 'EC$' + (Math.round(Number(n || 0) * 100) / 100).toFixed(2).replace(/\.00$/, '');
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const daysBetween = (a, b) => Math.floor((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 86400000);
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(() => { t.style.display = 'none'; }, ms || 2600); }

  const ICON = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8', sun: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
    phone: 'M7 2h10v20H7zM11 18h2', lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 3', check: 'M4 12l5 5L20 6',
    x: 'M6 6l12 12M18 6L6 18', camera: 'M3 7h4l2-3h6l2 3h4v13H3zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', cash: 'M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v6M18 9v6',
    truck: 'M1 5h13v11H1zM14 9h4l3 3v4h-7M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
    alert: 'M12 3l10 18H2zM12 10v5M12 18v.5', chat: 'M4 4h16v12H8l-4 4z', star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
    handshake: 'M2 12l5-5 4 3 4-3 7 5-6 6-3-2-3 2zM7 7l5 4', clipboard: 'M8 4h8v3H8zM6 5H4v17h16V5h-2M8 12h8M8 16h5', pump: 'M10 2h4v4h-4zM9 6h6v12H9zM6 20h12M12 2v-1',
    board: 'M3 12c0-3 4-5 9-5s9 2 9 5-4 5-9 5-9-2-9-5zM8 12h8', vest: 'M8 3h8l2 4v14H6V7zM12 7v14M9 11h6M9 15h6', paddle: 'M12 2v14M9 16h6l-1 6h-4z',
    map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15', flag: 'M5 21V4h11l-2 4 2 4H5', hand: 'M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V3.5a1.5 1.5 0 0 1 3 0V10M13 10V5a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-12 3l-2-4a1.5 1.5 0 0 1 2.5-1.5L7 13',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', 'first-aid': 'M3 7h18v13H3zM8 7V4h8v3M12 10v7M8.5 13.5h7',
    calc: 'M5 2h14v20H5zM8 6h8v3H8zM8 13h2M12 13h2M16 13v6M8 17h2M12 17h2', list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
    qr: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM20 14v.01M14 20h.01M20 20h.01M17 17h3v3', whatsapp: 'M4 20l1.5-4.5A8 8 0 1 1 8.5 19zM9 9c0 3 3 6 6 6l1-2-2-1-1 1c-1-.5-2-1.5-2.5-2.5l1-1-1-2z',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4', book: 'M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-7a3 3 0 0 0-3 3', video: 'M3 6h13v12H3zM16 10l5-3v10l-5-3z',
    play: 'M7 4l13 8-13 8z', speaker: 'M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11', zoom: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M11 8v6M8 11h6',
    grid: 'M3 3h8v8H3zM13 3h8v8h-8zM3 13h8v8H3zM13 13h8v8h-8z', tool: 'M14 6a4 4 0 0 0 5 5l-9 9-3-3z', mic: 'M9 3h6v10H9zM5 11a7 7 0 0 0 14 0M12 18v3',
    pen: 'M4 20l4-1 11-11-3-3L5 16zM14 6l3 3', upload: 'M12 16V4M7 9l5-5 5 5M4 20h16', back: 'M15 5l-7 7 7 7', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.7a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.7a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z',
    sync: 'M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  };
  const ico = (n, s = 24, w = 2) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n] || ICON.check}"/></svg>`;

  // ── local store ────────────────────────────────────────────────────
  const store = (() => {
    let d;
    try { d = JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch (e) { d = null; }
    d = d || {};
    d.events = d.events || []; d.cache = d.cache || {}; d.seen = d.seen || {}; d.localMedia = d.localMedia || [];
    return {
      d,
      save() { try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch (e) { toast('Phone storage is full — some progress may not save.'); } },
    };
  })();

  // ── IndexedDB for media (owner photos, voice notes, videos) ───────
  const mediaDB = (() => {
    let dbp = null;
    function db() {
      if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open('apr-academy', 1); r.onupgradeneeded = () => r.result.createObjectStore('media'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
      return dbp;
    }
    return {
      async get(id) { try { const x = await db(); return await new Promise(res => { const q = x.transaction('media').objectStore('media').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch (e) { return null; } },
      async put(id, blob) { try { const x = await db(); await new Promise(res => { const t = x.transaction('media', 'readwrite'); t.objectStore('media').put(blob, id); t.oncomplete = res; t.onerror = res; }); } catch (e) {} },
      async keys() { try { const x = await db(); return await new Promise(res => { const q = x.transaction('media').objectStore('media').getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => res([]); }); } catch (e) { return []; } },
    };
  })();

  // ── session / app state ────────────────────────────────────────────
  const S = {
    role: null, token: null, trainee: store.d.trainee || null,
    backend: store.d.cache.backend || 'unknown', syncing: false, lastSync: store.d.cache.lastSync || null,
    roster: store.d.cache.roster || [], inventory: store.d.cache.inventory || null,
    content: store.d.cache.content || {}, settings: store.d.cache.settings || {}, remote: store.d.cache.remote || {},
    overview: store.d.cache.overview || null, mediaUrls: {}, pin: '', loginRole: 'staff',
  };

  // ── backend ────────────────────────────────────────────────────────
  async function api(action, body, timeout) {
    const res = await fetch(BACKEND, {
      method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action, token: S.token }, body || {})), signal: AbortSignal.timeout(timeout || 20000),
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const j = await res.json();
    if (j && j.error === 'Offline') throw new Error('Offline');
    return j;
  }
  // The academy actions only exist once the backend update is deployed. Never
  // POST an academy action before this says 'ready': an unknown action falls
  // through to the booking handler in the current backend.
  async function detectBackend() {
    if (!navigator.onLine) return S.backend;
    try {
      const r = await fetch(BACKEND + '?action=academyInfo', { signal: AbortSignal.timeout(10000) });
      const j = await r.json();
      if (j && j.error === 'Offline') return S.backend;
      S.backend = j && j.academy ? 'ready' : 'missing';
    } catch (e) { /* keep the last known answer */ }
    store.d.cache.backend = S.backend; store.save();
    return S.backend;
  }

  // ── content (lessons + owner edits + statuses) ─────────────────────
  function defaultStatus(l) { return (CFG.statusOverrides || {})[l.id] || (l.safety ? 'awaiting_safety' : 'awaiting_owner'); }
  function rec(id) { return S.content[id] || null; }
  function lessons(includeArchived) {
    const out = A.lessons.map(base => {
      const r = rec(base.id);
      const l = Object.assign({}, base, r && r.data ? r.data : {});
      l.id = base.id; l.num = base.num; l.builtIn = true;
      l.status = (r && r.status) || defaultStatus(base);
      l.version = r ? r.version : 0; l.reviewer = r && r.reviewer; l.savedAt = r && r.savedAt;
      return l;
    });
    Object.keys(S.content).filter(k => k.indexOf('C-') === 0).forEach(k => {
      const r = S.content[k]; if (!r.data) return;
      out.push(Object.assign({ steps: [], compare: [], safetyNotes: [], quiz: [], practical: [] }, r.data, { id: k, num: r.data.num || 26 + out.length - A.lessons.length, custom: true, status: r.status || 'draft', version: r.version, reviewer: r.reviewer, savedAt: r.savedAt }));
    });
    return out.filter(l => includeArchived || l.status !== 'archived').sort((a, b) => a.num - b.num);
  }
  const lessonById = id => lessons(true).find(l => l.id === id);
  const visible = l => l && (S.role === 'owner' || l.status === 'published');
  function equipmentList() {
    return A.equipment.map(e => {
      const r = rec('EQ-' + e.id);
      if (!r || !r.data || (S.role !== 'owner' && r.status !== 'published')) return e;
      const d = r.data, out = Object.assign({}, e);
      out.photos = Object.assign({}, e.photos);
      ['front', 'side'].forEach(k => { if (d.photos && d.photos[k]) out.photos[k] = d.photos[k]; });
      ['setup', 'damage'].forEach(k => { if (d.photos && d.photos[k] && d.photos[k].length) out.photos[k + 'Owner'] = d.photos[k]; });
      if (d.specs) out.ownerSpecs = d.specs;
      out.eqStatus = r.status;
      return out;
    });
  }
  function videos() {
    return Object.keys(S.content).filter(k => k.indexOf('V-') === 0).map(k => Object.assign({ id: k, status: S.content[k].status, version: S.content[k].version }, S.content[k].data || {}))
      .filter(v => v.status !== 'archived' && (S.role === 'owner' || v.status === 'published'));
  }

  // ── events & progress ─────────────────────────────────────────────
  function addEvent(type, data) {
    const t = S.trainee || {};
    const ev = Object.assign({ id: uid('ev'), t: new Date().toISOString(), type, staffId: data && data.staffId || t.id || '', staffName: data && data.staffName || t.name || '', by: S.role || 'staff' }, data || {});
    store.d.events.push(ev); store.save();
    queueSync();
    return ev;
  }
  function eventsFor(staffId) {
    const seen = new Set(), out = [];
    const remote = (S.remote[staffId] || []).concat(S.overview && S.overview.events ? S.overview.events.filter(e => e.staffId === staffId) : []);
    store.d.events.filter(e => e.staffId === staffId).concat(remote).forEach(e => { if (!seen.has(e.id)) { seen.add(e.id); out.push(e); } });
    return out.sort((a, b) => String(a.t).localeCompare(String(b.t)));
  }
  function allStaffIds() {
    const ids = new Set(S.roster.map(r => r.id));
    store.d.events.forEach(e => e.staffId && ids.add(e.staffId));
    (S.overview && S.overview.events || []).forEach(e => e.staffId && ids.add(e.staffId));
    return [...ids];
  }
  function staffName(id) { const r = S.roster.find(x => x.id === id); if (r) return r.name; const e = store.d.events.concat(S.overview && S.overview.events || []).find(x => x.staffId === id && x.staffName); return e ? e.staffName : id; }

  function lessonProgress(l, evs) {
    const mine = evs.filter(e => e.lessonId === l.id);
    const quizzes = mine.filter(e => e.type === 'quiz_attempt');
    const best = quizzes.reduce((m, e) => Math.max(m, pct(e.score, e.max)), 0);
    const first = quizzes.length ? pct(quizzes[0].score, quizzes[0].max) : null;
    const studied = mine.some(e => e.type === 'lesson_studied');
    const practical = mine.filter(e => e.type === 'practical_check').pop() || null;
    const signoff = mine.filter(e => e.type === 'owner_signoff').pop() || null;
    const complete = mine.some(e => e.type === 'lesson_complete');
    const quizPassed = !l.quiz || !l.quiz.length || best >= PASS;
    const needsPractical = !!l.supervisor;
    let state = 'new';
    if (studied || quizzes.length) state = 'started';
    if (quizPassed && studied) state = 'quiz_passed';
    if (complete) state = needsPractical ? (signoff && signoff.decision === 'approved' ? 'signed_off' : (signoff && signoff.decision === 'rejected' ? 'redo' : 'awaiting_signoff')) : 'complete';
    return { state, best, first, attempts: quizzes.length, studied, practical, signoff, complete, quizPassed, needsPractical };
  }
  const STATE_LABEL = { new: ['Not started', 'grey'], started: ['In progress', 'warn'], quiz_passed: ['Ready to complete', 'warn'], awaiting_signoff: ['Waiting for owner sign-off', 'warn'], redo: ['Redo practical', 'bad'], complete: ['Complete', 'good'], signed_off: ['Signed off', 'good'] };

  function trialInfo(staffId) {
    const t = (S.settings.trainees || {})[staffId] || {};
    const len = (S.settings.trial && S.settings.trial.lengthDays) || (CFG.trial && CFG.trial.lengthDays) || 14;
    if (!t.start) return { started: false, len };
    const day = Math.max(1, Math.min(len, daysBetween(t.start, todayStr()) + 1));
    const over = daysBetween(t.start, todayStr()) + 1 > len;
    return { started: true, start: t.start, day, len, over, status: t.status || 'active', note: t.note || '' };
  }
  // The written plan covers 14 days. A shorter trial squeezes the same lessons, in order, into fewer days.
  function planFor(len) {
    const base = A.trialPlan, full = base.length;
    if (!(len < full)) return base;
    const days = Array.from({ length: len }, (_, i) => ({ day: i + 1, lessons: [], focus: [] }));
    base.forEach(p => {
      const d = days[Math.min(len, Math.ceil(p.day * len / full)) - 1];
      d.lessons = d.lessons.concat(p.lessons);
      d.focus.push(p.focus.replace('Day 7 check-in with Delroy.', 'Check-in with Delroy').replace('Day 14 review', 'last day review'));
    });
    return days.map(d => ({ day: d.day, lessons: d.lessons, focus: d.focus.join(' · ') }));
  }
  function assignedLessons(staffId) {
    const ti = trialInfo(staffId), plan = planFor(ti.len);
    const upto = ti.started ? ti.day : plan.length;
    const ids = plan.filter(p => p.day <= upto).flatMap(p => p.lessons);
    return ids.map(lessonById).filter(Boolean);
  }
  function clearances(staffId) {
    const evs = eventsFor(staffId);
    return (CFG.clearances || []).map(c => { const l = lessonById(c.lesson); const p = l ? lessonProgress(l, evs) : null; return Object.assign({}, c, { ok: !!(p && p.state === 'signed_off') }); });
  }
  function trialTerms() { return Object.assign({}, CFG.trial || {}, S.settings.trial || {}); }

  // ── sync ───────────────────────────────────────────────────────────
  let syncTimer = null;
  // The sign-in was replaced (new PIN or CEO password). Stop asking the server every
  // minute, or it emails the owner a "failed auth attempts" alert each hour.
  // Saved progress stays on the phone and goes up after the next sign-in.
  function sessionExpired() {
    S.token = null; S.expired = true;
    try { localStorage.removeItem(STAFF_SESSION_KEY); sessionStorage.removeItem(OWNER_KEY); } catch (e) {}
    toast('Please sign in again. Your progress is safe on this phone.', 5000);
    renderSync();
  }
  function queueSync() { clearTimeout(syncTimer); syncTimer = setTimeout(sync, 1500); }
  async function sync(force) {
    if (S.syncing || !S.token) return;
    if (!navigator.onLine) { renderSync(); return; }
    S.syncing = true; renderSync();
    try {
      if (S.backend !== 'ready' || force) await detectBackend();
      if (S.backend !== 'ready') return;
      const pending = store.d.events.filter(e => !e.synced);
      for (let i = 0; i < pending.length; i += 40) {
        const batch = pending.slice(i, i + 40);
        const r = await api('academySync', { events: batch });
        if (r && r.error === 'Unauthorized') { sessionExpired(); return; }
        if (!r || !r.ok) throw new Error((r && r.error) || 'Sync failed');
        const acc = new Set(r.accepted || []);
        store.d.events.forEach(e => { if (acc.has(e.id)) e.synced = true; });
        store.save();
      }
      if (S.role === 'owner') {
        const r = await api('academyOverview', {}, 30000);
        if (r && r.error === 'Unauthorized') { sessionExpired(); return; }
        if (r && r.ok) { S.overview = r; S.content = r.content || {}; S.settings = r.settings || {}; S.roster = r.roster || S.roster; }
      } else {
        const r = await api('academyState', { staffId: S.trainee && S.trainee.id }, 30000);
        if (r && r.error === 'Unauthorized') { sessionExpired(); return; }
        if (r && r.ok) {
          S.content = r.content || {}; S.settings = r.settings || {}; S.inventory = r.inventory || S.inventory;
          if (S.trainee) S.remote[S.trainee.id] = r.events || [];
        }
      }
      // forget synced events older than 60 days so the phone never fills up
      const cutoff = Date.now() - 60 * 86400000;
      store.d.events = store.d.events.filter(e => !e.synced || new Date(e.t).getTime() > cutoff);
      S.lastSync = new Date().toISOString();
      Object.assign(store.d.cache, { content: S.content, settings: S.settings, roster: S.roster, inventory: S.inventory, remote: S.remote, overview: S.overview, lastSync: S.lastSync });
      store.save();
      autoCacheMedia();
    } catch (e) {
      console.warn('sync', e);
    } finally {
      S.syncing = false; renderSync();
      // Refresh only overview-style screens, keeping the scroll position, so a
      // background sync never wipes a form, a quiz or the sandbox.
      const h = location.hash || '#/home';
      if (S.role && !$('.modal.on') && !document.activeElement.matches('input,textarea,select') && /^#\/(home|lessons|trial|gear$|videos$|o\/(overview|trainee|signoffs|content))/.test(h)) { route._keep = h; route(); }
    }
  }
  function syncState() {
    const pending = store.d.events.filter(e => !e.synced).length;
    if (S.expired) return ['offline', 'Sign in again'];
    if (!navigator.onLine) return ['offline', pending ? pending + ' waiting · offline' : 'Offline'];
    if (S.backend === 'missing') return ['local', 'Saved on this phone'];
    if (S.syncing) return ['pending', 'Syncing…'];
    if (pending) return ['pending', pending + ' waiting'];
    return ['', 'Synced'];
  }
  function renderSync() { const el = $('#syncBtn'); if (!el) return; const [c, t] = syncState(); el.className = 'sync ' + c; el.innerHTML = '<i></i>' + esc(t); }
  window.addEventListener('online', () => { renderSync(); sync(); });
  window.addEventListener('offline', renderSync);
  setInterval(() => { if (!document.hidden) sync(); }, 60000);

  // ── media (owner uploads) ─────────────────────────────────────────
  async function mediaUrl(id) {
    if (!id) return '';
    if (S.mediaUrls[id]) return S.mediaUrls[id];
    let blob = await mediaDB.get(id);
    if (!blob && S.backend === 'ready' && navigator.onLine && S.token) {
      try {
        const r = await api('academyMedia', { mediaId: id }, 120000);
        if (r && r.ok && r.data) {
          const bin = atob(r.data), arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          blob = new Blob([arr], { type: r.mime || 'application/octet-stream' });
          await mediaDB.put(id, blob);
        }
      } catch (e) { /* weak signal: try again later */ }
    }
    if (!blob) return '';
    return (S.mediaUrls[id] = URL.createObjectURL(blob));
  }
  async function hydrateMedia(root) {
    const els = (root || document).querySelectorAll('[data-media]:not([data-hydrated])');
    for (const el of els) {
      el.setAttribute('data-hydrated', '1');
      const id = el.getAttribute('data-media');
      if (el.tagName === 'VIDEO' && !el.hasAttribute('data-autoload')) continue; // videos load on tap
      const u = await mediaUrl(id);
      if (u) { el.src = u; el.classList.remove('loading'); }
      else if (el.tagName === 'IMG') { el.alt = (el.alt || '') + ' (not downloaded yet — needs signal)'; }
    }
  }
  function mediaRefs() {
    const ids = new Set();
    const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); Object.keys(o).forEach(k => { if ((k === 'media' || k === 'mediaSm' || k === 'voice' || k === 'poster') && typeof o[k] === 'string') ids.add(o[k]); else walk(o[k]); }); };
    Object.keys(S.content).forEach(k => { const r = S.content[k]; if (r && (S.role === 'owner' || r.status === 'published')) walk(r.data); });
    return [...ids];
  }
  // On good connections, quietly download published photos and voice notes
  // (not videos) so lessons work offline later.
  async function autoCacheMedia() {
    const c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    const have = new Set(await mediaDB.keys());
    const vids = new Set(videos().map(v => v.source && v.source.media).filter(Boolean));
    for (const id of mediaRefs()) { if (!have.has(id) && !vids.has(id)) await mediaUrl(id); }
  }
  async function downloadAllForOffline() {
    toast('Saving lessons for offline…', 4000);
    const urls = new Set(['academy.html', 'academy-app.js', 'academy-content.js', 'academy-config.js', 'academy-walkthroughs.js', 'logo.jpg', 'fonts/fonts.css', 'fonts/Inter-UcC73FwrK3.woff2']);
    const add = im => { if (im && im.src) { urls.add(im.src); if (im.sm) urls.add(im.sm); } };
    lessons().filter(visible).forEach(l => { add(l.image); (l.steps || []).forEach(s => add(s.img)); (l.compare || []).forEach(c => { add(c.good && c.good.img); add(c.bad && c.bad.img); }); (l.quiz || []).forEach(q => (q.options || []).forEach(o => add(o.img))); });
    A.equipment.forEach(e => { add(e.photos.front); (e.photos.more || []).concat(e.photos.setup || [], e.damage || []).forEach(add); add(e.diagram); });
    WALKS.forEach(w => w.steps.forEach(s => add(s.img)));
    let ok = 0;
    for (const u of urls) { try { const r = await fetch(u, { cache: 'reload' }); if (r.ok) ok++; } catch (e) {} }
    for (const id of mediaRefs()) { if (await mediaUrl(id)) ok++; }
    toast(ok + ' files saved. Lessons now open with no signal.', 4000);
  }

  // image compression for uploads
  async function compressImage(fileOrBlob, maxSide, q) {
    const url = URL.createObjectURL(fileOrBlob);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const sc = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let b = await new Promise(r => c.toBlob(r, 'image/webp', q || 0.78));
      if (!b || b.type !== 'image/webp') b = await new Promise(r => c.toBlob(r, 'image/jpeg', q || 0.8));
      return b;
    } finally { URL.revokeObjectURL(url); }
  }
  const blobToB64 = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.readAsDataURL(b); });
  async function uploadMedia(blob, kind, meta) {
    if (S.backend === 'ready' && navigator.onLine) {
      const r = await api('academyUploadMedia', Object.assign({ kind, mime: blob.type, data: await blobToB64(blob) }, meta || {}), 180000);
      if (!r || !r.ok) throw new Error((r && r.error) || 'Upload failed');
      await mediaDB.put(r.mediaId, blob);
      return r.mediaId;
    }
    const id = uid('LM'); await mediaDB.put(id, blob); store.d.localMedia.push(id); store.save();
    return id;
  }

  // ── rendering primitives ──────────────────────────────────────────
  function kindBadge(k) { return `<span class="kind ${esc(k)}">${esc(KIND_LABEL[k] || k)}</span>`; }
  function imgTag(im, opts) {
    opts = opts || {};
    if (!im) return '';
    const alt = esc(im.alt || '');
    if (im.media) return `<img data-media="${esc(im.media)}" alt="${alt}" loading="lazy" decoding="async" class="loading" onclick="UI.zoomMedia('${esc(im.media)}', this.alt)" ${opts.cls ? 'class="' + opts.cls + '"' : ''}/>`;
    const srcset = im.sm ? ` srcset="${esc(im.sm)} 480w, ${esc(im.src)} 960w" sizes="${opts.sizes || '(min-width:720px) 470px, 100vw'}"` : '';
    return `<img src="${esc(im.sm || im.src)}"${srcset} alt="${alt}" loading="lazy" decoding="async" onclick="UI.zoom('${esc(im.src)}', this.alt)"/>`;
  }
  function fig(im, cap) {
    if (!im) return '';
    return `<figure class="fig">${imgTag(im)}<button class="zoom" type="button" aria-label="Enlarge image" onclick="this.previousElementSibling.click()">${ico('zoom', 20)}</button>
      <figcaption>${kindBadge(im.kind || (im.media ? 'owner' : 'illustration'))}${cap ? '<span>' + esc(cap) + '</span>' : ''}</figcaption></figure>`;
  }
  const statusPill = s => { const [t, c] = STATUS[s] || [s, 'grey']; return `<span class="pill ${c}">${esc(t)}</span>`; };
  const statePill = st => { const [t, c] = STATE_LABEL[st] || [st, 'grey']; return `<span class="pill ${c}">${esc(t)}</span>`; };
  const crumb = (href, label) => `<div class="crumb"><a class="back" href="${href}">${ico('back', 18)} ${esc(label || 'Back')}</a></div>`;
  function thumbOf(l) { const im = l.image || (l.steps || []).map(s => s.img).find(Boolean); if (!im) return '<span class="th"></span>'; if (im.media) return `<img class="th" data-media="${esc(im.media)}" alt=""/>`; return `<img class="th" src="${esc(im.sm || im.src)}" alt="" loading="lazy"/>`; }

  // ── speech / narration ────────────────────────────────────────────
  let speakingBtn = null, audioEl = null;
  function stopNarration() { try { speechSynthesis.cancel(); } catch (e) {} if (audioEl) { audioEl.pause(); audioEl = null; } if (speakingBtn) speakingBtn.classList.remove('on'); speakingBtn = null; }
  async function narrate(btn, text, voiceId, onend) {
    const was = speakingBtn === btn; stopNarration(); if (was && !onend) return;
    speakingBtn = btn; if (btn) btn.classList.add('on');
    const done = () => { if (btn) btn.classList.remove('on'); if (speakingBtn === btn) speakingBtn = null; if (onend) onend(); };
    if (voiceId) { const u = await mediaUrl(voiceId); if (u) { audioEl = new Audio(u); audioEl.onended = done; audioEl.play().catch(done); return; } }
    if (!('speechSynthesis' in window)) { toast('Read-aloud is not supported on this phone.'); done(); return; }
    const u = new SpeechSynthesisUtterance(text); u.rate = 0.92; u.lang = 'en'; u.onend = done; u.onerror = done; speechSynthesis.speak(u);
  }

  // ── router ────────────────────────────────────────────────────────
  const app = () => $('#app');
  function route() {
    stopNarration();
    if (!S.role) return viewSignIn();
    if (S.role === 'staff' && !S.trainee) return viewWho();
    const h = (location.hash || '#/home').slice(2).split('/');
    const [p0, p1, p2] = h;
    const R = {
      home: viewHome, lessons: viewLessons, lesson: () => viewLesson(p1), quiz: () => viewQuiz(p1), gear: () => p1 ? viewGearItem(p1) : viewGear(),
      videos: () => p1 ? viewVideo(p1) : viewVideos(), walk: () => p1 ? viewWalk(p1, Number(p2) || 0) : viewWalks(), practice: viewPractice,
      sandbox: () => viewSandbox(p1), tool: () => p1 === 'cash' ? viewCash() : viewShift(), roleplay: () => viewRoleplay(p1), trial: viewMyTrial,
      o: () => ownerRoute(p1, p2, h[3]),
    };
    const fn = R[p0] || viewHome;
    if (p0 === 'o' && S.role !== 'owner') { location.hash = '#/home'; return; }
    fn();
    hydrateMedia(app());
    renderSync();
    window.scrollTo(0, (route._keep && route._keep === location.hash) ? window.scrollY : 0);
    route._keep = null;
  }
  window.addEventListener('hashchange', route);

  function shell(body, active) {
    const t = S.trainee;
    const sub = S.role === 'owner' ? 'CEO console' : (t ? esc(t.name) + ' · Staff Academy' : 'Staff Academy');
    const nav = S.role === 'owner'
      ? [['o/overview', 'grid', 'Overview'], ['o/content', 'book', 'Content'], ['o/studio', 'camera', 'Studio'], ['o/signoffs', 'check', 'Sign-offs'], ['o/settings', 'gear', 'Settings']]
      : [['home', 'home', 'Home'], ['lessons', 'book', 'Lessons'], ['gear', 'board', 'Gear'], ['videos', 'video', 'Videos'], ['practice', 'tool', 'Practice']];
    document.body.classList.toggle('owner', S.role === 'owner');
    app().innerHTML = `<header class="top"><img src="logo.jpg" alt="Aquatic Paradise Rentals logo" width="38" height="38"/>
      <div class="brand"><b>Staff Academy</b><span>${sub}</span></div>
      <button class="sync" id="syncBtn" type="button" onclick="UI.syncNow()" aria-label="Sync status"></button></header>
      <main>${backendBanner()}${body}</main>
      <nav class="nav" aria-label="Main">${nav.map(([h, i, l]) => `<a href="#/${h}" class="${active === h ? 'on' : ''}" ${active === h ? 'aria-current="page"' : ''}>${ico(i)}<span>${l}</span></a>`).join('')}</nav>`;
  }
  function backendBanner() {
    if (S.backend !== 'missing') return '';
    return S.role === 'owner'
      ? `<div class="banner warn"><b>Backend update not deployed yet.</b> Everything works, but progress and uploads stay on each phone, and you can't see trainees' phones from here. Deploy the Code.gs update (PROGRESS.md → Staff Academy) to switch on remote monitoring.</div>`
      : `<div class="banner info">Your progress is saved on this phone. It will be sent to Delroy once the system update is live.</div>`;
  }

  // ── sign-in ───────────────────────────────────────────────────────
  function viewSignIn() {
    document.body.classList.remove('owner');
    app().innerHTML = `<div class="signin"><div class="box">
      <img src="logo.jpg" alt="Aquatic Paradise Rentals logo" width="84" height="84"/>
      <h1 style="margin-top:10px">Staff Academy</h1>
      <p class="muted small" style="margin:0">Training for the Aquatic Paradise team</p>
      <div class="roles" role="tablist">
        <button type="button" class="${S.loginRole === 'staff' ? 'on' : ''}" onclick="UI.setLoginRole('staff')">${ico('user', 20)}<br>Staff</button>
        <button type="button" class="${S.loginRole === 'owner' ? 'on' : ''}" onclick="UI.setLoginRole('owner')">${ico('shield', 20)}<br>CEO</button>
      </div>
      ${S.loginRole === 'owner' ? `
      <p class="small muted" style="margin:0">Enter your CEO password (or your 4-digit admin PIN if you haven't set the password yet)</p>
      <form onsubmit="event.preventDefault(); UI.ceoSubmit()" style="display:flex;flex-direction:column;gap:10px;margin-top:10px">
        <input type="text" name="username" value="CEO" autocomplete="username" hidden/>
        <input id="ceoPass" type="password" autocomplete="current-password" placeholder="Password" aria-label="CEO password" maxlength="128" required style="padding:14px;border-radius:10px;border:1px solid #cfd8e3;font-size:1rem"/>
        <button class="btn block" type="submit">Sign in</button>
      </form>` : `
      <p class="small muted" style="margin:0">Enter your staff PIN</p>
      <div class="dots" aria-label="${S.pin.length} of 4 digits entered">${[0, 1, 2, 3].map(i => `<i class="${i < S.pin.length ? 'f' : ''}"></i>`).join('')}</div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" onclick="UI.pin('${n}')">${n}</button>`).join('')}
        <button type="button" onclick="UI.pin('clr')" aria-label="Clear">CLR</button><button type="button" onclick="UI.pin('0')">0</button><button type="button" onclick="UI.pin('del')" aria-label="Delete">⌫</button></div>
      `}
      ${store.d.lastLogin && Date.now() - store.d.lastLogin.at < OFFLINE_GRACE_MS && store.d.lastLogin.role === 'staff' ? `<button class="btn ghost block" style="margin-top:12px" type="button" onclick="UI.offline()">No signal? Continue offline</button>` : ''}
      <p class="small muted" style="margin-top:14px">Never share your PIN. Forgot it? <a href="https://wa.me/17844963447?text=${encodeURIComponent('Hi, I need my Academy PIN reset.')}" target="_blank" rel="noopener">Message Delroy</a></p>
    </div></div>`;
  }
  async function checkPin() {
    const role = S.loginRole === 'owner' ? 'admin' : 'staff', pin = S.pin;
    let r = null;
    try {
      const res = await fetch(BACKEND, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'verifyPin', role, pin }), signal: AbortSignal.timeout(12000) });
      r = res.ok ? await res.json() : null;
    } catch (e) { r = null; }
    S.pin = '';
    if (!r || !r.ok || !r.token) { toast(r && r.error === 'Offline' ? 'No signal — can\'t check the PIN.' : (r && r.error) || 'Wrong PIN'); viewSignIn(); return; }
    enter(role === 'admin' ? 'owner' : 'staff', r.token);
  }
  function enter(role, token) {
    S.role = role; S.token = token; S.expired = false;
    if (role === 'staff') { try { localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify({ token, until: Date.now() + STAFF_SESSION_MS })); } catch (e) {} }
    else { try { sessionStorage.setItem(OWNER_KEY, JSON.stringify({ token, until: Date.now() + OWNER_SESSION_MS })); } catch (e) {} }
    store.d.lastLogin = { role, at: Date.now() }; store.save();
    if (role === 'owner' && !/^#\/o\//.test(location.hash)) location.hash = '#/o/overview';
    if (role === 'staff' && /^#\/o\//.test(location.hash)) location.hash = '#/home';
    route();
    detectBackend().then(() => { if (role === 'staff') loadRoster(); sync(true); });
  }
  async function loadRoster() {
    if (S.backend !== 'ready') return;
    try { const r = await api('academyRoster'); if (r && r.ok) { S.roster = r.roster || []; store.d.cache.roster = S.roster; store.save(); if (!S.trainee) route(); } } catch (e) {}
  }
  function viewWho() {
    const list = S.roster || [];
    app().innerHTML = `<div class="signin"><div class="box">
      <img src="logo.jpg" alt="" width="64" height="64" style="width:64px;height:64px"/>
      <h1 style="font-size:24px;margin-top:8px">Who is training?</h1>
      <p class="small muted">Tap your name. Your progress is saved under it.</p>
      <div class="who">${list.map(r => `<button type="button" onclick="UI.pickTrainee('${esc(r.id)}')"><span class="av">${esc((r.name || '?')[0])}</span><span>${esc(r.name)}<br><span class="small muted" style="font-weight:600">${esc(r.role || '')}</span></span></button>`).join('')}</div>
      ${list.length ? '<p class="small muted" style="margin:14px 0 6px">Not on the list?</p>' : '<p class="small muted">Type your first and last name. Delroy can add you to the team list in admin.</p>'}
      <div class="field"><label for="whoName" class="sr">Your name</label><input id="whoName" maxlength="40" placeholder="Your full name" autocomplete="name"/></div>
      <button class="btn block" type="button" onclick="UI.pickTrainee(null)">Continue</button>
      <button class="btn ghost block" style="margin-top:8px" type="button" onclick="UI.signOut()">Sign out</button>
    </div></div>`;
  }

  // ── trainee: home ─────────────────────────────────────────────────
  function viewHome() {
    if (S.role === 'owner') { location.hash = '#/o/overview'; return; }
    const id = S.trainee.id, evs = eventsFor(id), ti = trialInfo(id);
    const pub = lessons().filter(visible);
    const assigned = assignedLessons(id).filter(visible);
    const done = pub.filter(l => ['complete', 'signed_off', 'awaiting_signoff'].includes(lessonProgress(l, evs).state));
    const todayPlan = ti.started ? planFor(ti.len).find(p => p.day === ti.day) : null;
    const todays = todayPlan ? todayPlan.lessons.map(lessonById).filter(Boolean) : [];
    // Short path for people who already work here: the daily job first, the rest after.
    const START = ['L11', 'L13', 'L16', 'L17', 'L12', 'L24'];
    const starters = START.map(lessonById).filter(visible);
    const mine = assigned.length ? assigned : pub;
    const order = ti.started ? mine : starters.filter(l => mine.includes(l)).concat(mine.filter(l => !START.includes(l.id)));
    const next = order.find(l => !['complete', 'signed_off', 'awaiting_signoff'].includes(lessonProgress(l, evs).state));
    const cl = clearances(id);
    shell(`
      <div class="hero"><img src="img/academy/photo/hero-960.webp" alt="Our paddleboards on the beach" width="960" height="640"/>
        <div class="in"><p>${ti.started ? `Trial day ${ti.day} of ${ti.len}` : 'Welcome'}</p><h1>Hi ${esc((S.trainee.name || '').split(' ')[0])} 👋</h1>
        <p>${todayPlan ? esc(todayPlan.focus) : 'Learn the Aquatic Paradise way, one lesson at a time.'}</p></div></div>
      <div class="card row" style="gap:16px">
        <div class="ring" style="--p:${pct(done.length, pub.length || 1)}"><b>${pct(done.length, pub.length || 1)}%</b></div>
        <div style="flex:1;min-width:180px"><h3>Your progress</h3><p class="muted small" style="margin:0">${done.length} of ${pub.length} available lessons done${assigned.length ? ` · ${assigned.filter(l => !['complete', 'signed_off', 'awaiting_signoff'].includes(lessonProgress(l, evs).state)).length} assigned lessons to go` : ''}</p>
        ${next ? `<a class="btn" style="margin-top:10px" href="#/lesson/${next.id}">${ico('play', 18)} Continue: ${esc(next.title)}</a>` : ''}</div>
      </div>
      ${!pub.length ? `<div class="banner info" style="margin-top:12px">No lessons are published yet. Delroy is reviewing them — check back soon. You can still use Gear, Practice and the Sandbox.</div>` : ''}
      ${todays.length ? `<h2>Today's lessons</h2>${todays.map(l => lessonRow(l, evs)).join('')}<p class="small muted">Training happens during your paid working hours.</p>` : ''}
      ${!todays.length && starters.length ? `<h2>Start here: ${starters.length} short lessons</h2>${starters.map(l => lessonRow(l, evs)).join('')}` : ''}
      <h2>Every day</h2>
      <div class="tiles">
        <a class="tile" href="dispatch.html"><span class="ic">${ico('phone')}</span><b>Bookings</b><span>Open the staff app</span></a>
        <a class="tile" href="#/tool/shift"><span class="ic">${ico('whatsapp')}</span><b>Shift report</b><span>Send your end-of-day report</span></a>
        <a class="tile" href="#/tool/cash"><span class="ic">${ico('calc')}</span><b>Cash counter</b><span>Count and reconcile</span></a>
        <a class="tile" href="#/gear"><span class="ic">${ico('board')}</span><b>Gear library</b><span>Photos, parts, checks</span></a>
      </div>
      <details class="card" style="margin-top:16px"><summary style="font-weight:800;min-height:32px;cursor:pointer">More training</summary>
      <div class="tiles" style="margin-top:12px">
        <a class="tile" href="#/lessons"><span class="ic">${ico('book')}</span><b>Lessons</b><span>All 25 visual lessons</span></a>
        <a class="tile" href="#/walk"><span class="ic">${ico('phone')}</span><b>App walkthroughs</b><span>Which button to tap</span></a>
        <a class="tile" href="#/sandbox"><span class="ic">${ico('tool')}</span><b>Practice sandbox</b><span>Demo data — safe to try</span></a>
        <a class="tile" href="#/videos"><span class="ic">${ico('video')}</span><b>Videos</b><span>Owner demonstrations</span></a>
        <a class="tile" href="#/trial"><span class="ic">${ico('cash')}</span><b>My trial</b><span>Plan, terms, earnings</span></a>
      </div></details>
      <h2>Duties you can do alone</h2>
      <div class="card"><p class="small muted" style="margin-top:0">Safety duties need Delroy's sign-off after a practical check. Until then, do them only with a supervisor.</p>
      ${cl.map(c => `<div class="row" style="padding:7px 0;border-top:1px solid var(--line)"><span style="color:${c.ok ? 'var(--good)' : 'var(--muted)'}">${ico(c.ok ? 'check' : 'lock', 20)}</span><span style="flex:1;font-weight:700">${esc(c.label)}</span>${c.ok ? '<span class="pill good">Cleared</span>' : '<span class="pill grey">With supervisor</span>'}</div>`).join('')}</div>
      <p class="small muted" style="margin-top:18px">This academy is internal training. It is not a professional water-sports, lifeguard or first-aid qualification.</p>
      <div class="row" style="margin-top:8px"><button class="btn ghost sm" type="button" onclick="UI.offlineSave()">${ico('upload', 16)} Save lessons for offline</button><button class="btn ghost sm" type="button" onclick="UI.switchTrainee()">Not ${esc((S.trainee.name || '').split(' ')[0])}?</button><button class="btn ghost sm" type="button" onclick="UI.signOut()">Sign out</button></div>
    `, 'home');
  }
  function lessonRow(l, evs) {
    const vis = visible(l);
    const p = evs ? lessonProgress(l, evs) : null;
    return `<button type="button" class="lrow ${vis ? '' : 'locked'}" onclick="${vis ? `location.hash='#/lesson/${l.id}'` : `UI.toast('Waiting for owner approval')`}">
      ${thumbOf(l)}<span style="flex:1;min-width:0"><span class="num">LESSON ${String(l.num).padStart(2, '0')}${l.safety ? ' · SAFETY' : ''}</span><br><span class="t">${esc(l.title)}</span><br><span class="m">${l.minutes} min${l.supervisor ? ' · supervisor check' : ''}</span></span>
      ${S.role === 'owner' ? statusPill(l.status) : (vis ? statePill(p.state) : '<span class="pill grey">' + ico('lock', 14) + ' Not yet</span>')}</button>`;
  }
  function viewLessons() {
    const evs = S.role === 'owner' ? [] : eventsFor(S.trainee.id);
    const all = lessons();
    const pub = all.filter(visible), locked = all.filter(l => !visible(l));
    shell(`<h1>Lessons</h1><p class="lead">Every lesson has pictures, steps, right-and-wrong examples, a quiz and a practical check.</p>
      ${pub.map(l => lessonRow(l, evs)).join('') || '<div class="banner info">No lessons published yet.</div>'}
      ${locked.length && S.role !== 'owner' ? `<details class="card" style="margin-top:16px"><summary style="font-weight:800;min-height:32px;cursor:pointer">Coming soon (${locked.length})</summary><p class="small muted">These are waiting for Delroy's approval${locked.some(l => l.safety) ? ' or a safety review' : ''}.</p>${locked.map(l => lessonRow(l, evs)).join('')}</details>` : ''}`, 'lessons');
  }

  // ── lesson page ───────────────────────────────────────────────────
  let stepObserver = null;
  function viewLesson(id) {
    const l = lessonById(id);
    if (!l) { shell('<h1>Lesson not found</h1>' + crumb('#/lessons', 'Lessons'), 'lessons'); return; }
    if (!visible(l)) { shell(crumb('#/lessons', 'Lessons') + `<h1>${esc(l.title)}</h1><div class="banner warn">This lesson is waiting for owner approval${l.safety ? ' and a qualified safety review' : ''}. Ask your supervisor to show you in person until then.</div>`, 'lessons'); return; }
    const owner = S.role === 'owner';
    const evs = owner ? [] : eventsFor(S.trainee.id);
    const p = owner ? null : lessonProgress(l, evs);
    const seen = (store.d.seen[(S.trainee ? S.trainee.id : 'owner') + ':' + l.id]) || [];
    const vids = videos().filter(v => v.lessonId === l.id || (!v.lessonId && v.category === l.video));
    const rp = l.roleplay && A.roleplays[l.roleplay];
    const walk = l.walkthrough && WALKS.find(w => w.id === l.walkthrough);
    shell(`${crumb(owner ? '#/o/content' : '#/lessons', owner ? 'Content' : 'Lessons')}
      ${owner ? `<div class="banner info">Owner preview · ${statusPill(l.status)} · <a href="#/o/edit/${l.id}">Edit in Studio</a></div>` : ''}
      <p class="num" style="margin:0;font-weight:800;color:var(--teal);font-size:13px;letter-spacing:.05em">LESSON ${String(l.num).padStart(2, '0')}</p>
      <h1>${esc(l.title)}</h1>
      <div class="meta"><span class="pill">${ico('clock', 14)} ${l.minutes} min</span>${l.safety ? `<span class="pill bad">${ico('shield', 14)} Safety-critical</span>` : ''}${l.supervisor ? `<span class="pill warn">${ico('user', 14)} Supervisor check</span>` : ''}${p ? statePill(p.state) : ''}
        <button type="button" class="listen" onclick="UI.listenAll(this,'${l.id}')">${ico('speaker', 16)} Listen to lesson</button></div>
      ${fig(l.image)}
      <div class="objective"><b>Learning objective</b>${esc(l.objective)}</div>
      <h2>Step by step</h2>
      <div class="steps">${(l.steps || []).map((s, i) => stepCard(l, s, i, seen.includes(i))).join('')}</div>
      ${(l.compare || []).length ? `<h2>Right and wrong</h2>${l.compare.map(c => `<h3 style="margin-top:14px">${esc(c.title)}</h3><div class="cmp">
          <div class="side good"><div class="tag">${ico('check', 18, 3)} Correct</div>${imgTag(c.good.img, { sizes: '50vw' })}<p>${esc(c.good.c)}</p></div>
          <div class="side bad"><div class="tag">${ico('x', 18, 3)} Wrong</div>${imgTag(c.bad.img, { sizes: '50vw' })}<p>${esc(c.bad.c)}</p></div></div>`).join('')}` : ''}
      ${(l.safetyNotes || []).length ? `<h2>Safety notes</h2><div class="safety"><h3>${ico('alert', 20)} Important</h3><ul>${l.safetyNotes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div>` : ''}
      ${walk ? `<h2>See it in the app</h2><a class="tile" style="min-height:0;flex-direction:row;align-items:center" href="#/walk/${walk.id}"><span class="ic">${ico('phone')}</span><span><b>${esc(walk.title)}</b><br><span>${walk.steps.length} screens · the exact buttons to tap</span></span></a>` : ''}
      ${vids.length ? `<h2>Demonstration videos</h2>${vids.map(videoCard).join('')}` : `<h2>Demonstration video</h2><div class="slot"><b>No video yet</b>Optional. ${owner ? '<a href="#/o/video/new">Record one in the Studio</a>' : 'Delroy can add a demonstration video here.'}</div>`}
      ${(l.quiz || []).length ? `<h2>Check your knowledge</h2><div class="card"><p style="margin-top:0">${l.quiz.length} questions · pass mark ${PASS}%. You see the answer explained after each one.</p>
         ${p ? `<p class="small muted">${p.attempts ? `Attempts: ${p.attempts} · best score ${p.best}%` : 'Not tried yet.'}</p>` : ''}<a class="btn" href="#/quiz/${l.id}">${ico('play', 18)} ${p && p.attempts ? 'Try again' : 'Start the quiz'}</a></div>` : ''}
      ${rp ? `<h2>Role-play</h2><a class="tile" style="min-height:0;flex-direction:row;align-items:center" href="#/roleplay/${l.roleplay}"><span class="ic">${ico('chat')}</span><span><b>${esc(rp.title)}</b><br><span>Choose what to say. See how a guest reacts.</span></span></a>` : ''}
      ${l.sandbox ? `<h2>Practise safely</h2><a class="tile" style="min-height:0;flex-direction:row;align-items:center" href="#/sandbox/${l.sandbox}"><span class="ic">${ico('tool')}</span><span><b>Open the training sandbox</b><br><span>Demo data only — nothing reaches real bookings</span></span></a>` : ''}
      ${(l.practical || []).length ? `<h2>Practical demonstration</h2><div class="card"><p class="small muted" style="margin-top:0">Show these in person. ${l.supervisor ? 'A supervisor checks you, then Delroy signs it off.' : 'A supervisor or co-worker watches you.'}</p>
         <ol class="clean">${l.practical.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
         ${p && p.practical ? `<p class="small" style="color:var(--good);font-weight:700">${ico('check', 16)} Checked by ${esc(p.practical.detail && p.practical.detail.supervisor || 'supervisor')} on ${fmtDate(p.practical.t)}</p>` : ''}
         ${p && p.signoff ? `<p class="small" style="font-weight:700;color:${p.signoff.decision === 'approved' ? 'var(--good)' : 'var(--bad)'}">Owner: ${p.signoff.decision === 'approved' ? 'signed off' : 'redo needed'}${p.signoff.detail && p.signoff.detail.note ? ' — ' + esc(p.signoff.detail.note) : ''}</p>` : ''}
         ${!owner ? `<button class="btn ghost" type="button" onclick="UI.practical('${l.id}')">${ico('clipboard', 18)} Supervisor: record the check</button>` : ''}</div>` : ''}
      ${!owner ? completionBlock(l, p) : ''}
    `, S.role === 'owner' ? 'o/content' : 'lessons');
    if (!owner) watchSteps(l);
  }
  function stepCard(l, s, i, seen) {
    const pic = s.img ? `<div class="pic">${fig(s.img)}</div>` : `<div class="icon-pic" role="img" aria-label="${esc(s.t)}">${ico(s.icon || 'check', 72, 1.6)}</div>`;
    const say = 'Step ' + (i + 1) + '. ' + s.t + '. ' + s.c + (s.warn ? ' Important: ' + s.warn : '');
    return `<article class="step" data-step="${i}" id="step-${i}"><div class="hd"><span class="n" aria-hidden="true">${i + 1}</span><h3><span class="sr">Step ${i + 1}: </span>${esc(s.t)}</h3></div>
      ${pic}<p class="cap">${esc(s.c)}</p>${s.warn ? `<p class="warn">${ico('alert', 16)} ${esc(s.warn)}</p>` : ''}
      ${s.video ? `<div style="margin:0 12px 8px"><video controls preload="none" playsinline data-media="${esc(s.video)}" style="width:100%;border-radius:12px;background:#000"></video><button class="btn ghost sm" type="button" onclick="UI.loadVideo(this)">${ico('play', 16)} Load video</button></div>` : ''}
      <div class="ft"><button type="button" class="listen" onclick="UI.say(this, ${esc(JSON.stringify(say))}, ${s.voice ? `'${esc(s.voice)}'` : 'null'})">${ico('speaker', 16)} ${s.voice ? 'Delroy explains' : 'Listen'}</button>
      <span class="spacer"></span>${seen ? `<span class="small" style="color:var(--good);font-weight:700">${ico('check', 16)} Seen</span>` : ''}</div></article>`;
  }
  function watchSteps(l) {
    if (stepObserver) stepObserver.disconnect();
    const key = S.trainee.id + ':' + l.id, n = (l.steps || []).length;
    const seen = new Set(store.d.seen[key] || []);
    stepObserver = new IntersectionObserver(ents => {
      ents.forEach(e => { if (e.isIntersecting) seen.add(Number(e.target.dataset.step)); });
      store.d.seen[key] = [...seen]; store.save();
      if (seen.size >= n && !eventsFor(S.trainee.id).some(e => e.lessonId === l.id && e.type === 'lesson_studied')) {
        addEvent('lesson_studied', { lessonId: l.id }); const g = $('#gate'); if (g) { route._keep = location.hash; route(); }
      }
    }, { threshold: 0.6 });
    document.querySelectorAll('.step').forEach(el => stepObserver.observe(el));
  }
  function completionBlock(l, p) {
    const needQuiz = (l.quiz || []).length > 0;
    const okPractical = !l.supervisor || !!p.practical;
    const can = p.studied && p.quizPassed && okPractical && !p.complete;
    return `<h2>Finish this lesson</h2><div class="card" id="gate"><div class="gate">
      <div class="${p.studied ? 'ok' : 'no'}">${ico(p.studied ? 'check' : 'clock', 20)} Looked at every step</div>
      ${needQuiz ? `<div class="${p.quizPassed ? 'ok' : 'no'}">${ico(p.quizPassed ? 'check' : 'clock', 20)} Quiz passed (${PASS}% or more)</div>` : ''}
      ${l.supervisor ? `<div class="${p.practical ? 'ok' : 'no'}">${ico(p.practical ? 'check' : 'clock', 20)} Supervisor practical check recorded</div>` : ''}
      ${l.supervisor ? `<div class="${p.signoff && p.signoff.decision === 'approved' ? 'ok' : 'no'}">${ico(p.signoff && p.signoff.decision === 'approved' ? 'check' : 'clock', 20)} Owner sign-off (after you finish)</div>` : ''}
    </div>
    ${p.complete ? `<p style="font-weight:800;color:var(--good)">${ico('check', 18)} You completed this lesson on ${fmtDate((eventsFor(S.trainee.id).find(e => e.lessonId === l.id && e.type === 'lesson_complete') || {}).t)}.</p>` : ''}
    ${!p.complete ? `<button class="btn block good" type="button" ${can ? '' : 'disabled'} onclick="UI.complete('${l.id}')">${ico('check', 18)} Complete lesson</button>` : ''}</div>`;
  }
  function videoCard(v) {
    const src = v.source || {};
    let player = '';
    if (src.kind === 'upload') player = `<video controls preload="none" playsinline data-media="${esc(src.media)}" ${v.poster ? '' : ''} style="width:100%;border-radius:12px;background:#000;aspect-ratio:16/9"></video>
      <div class="row" style="margin-top:6px"><button class="btn sm" type="button" onclick="UI.loadVideo(this)">${ico('play', 16)} Load video${v.sizeMB ? ' (' + v.sizeMB + ' MB)' : ''}</button><span class="small muted">Loads only when you tap — saves data.</span></div>`;
    else if (src.kind === 'link') {
      const yt = (String(src.url).match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
      player = yt ? `<div class="slot" style="padding:0;overflow:hidden" data-yt="${esc(yt)}"><button class="btn block navy" type="button" onclick="UI.loadYT(this)">${ico('play', 18)} Play video (loads from YouTube)</button></div>`
        : `<a class="btn ghost" href="${esc(src.url)}" target="_blank" rel="noopener">${ico('play', 18)} Open video link</a>`;
    }
    return `<div class="card" style="margin-bottom:10px"><div class="row"><h3 style="margin:0;flex:1">${esc(v.title)}</h3>${src.kind === 'link' ? '<span class="kind">Approved link</span>' : '<span class="kind owner">Owner video</span>'}${S.role === 'owner' ? statusPill(v.status) : ''}</div>
      <div style="margin-top:10px">${player}</div>
      ${v.captions ? `<details style="margin-top:8px"><summary class="small" style="font-weight:700;cursor:pointer">Captions / transcript</summary><p class="small" style="white-space:pre-wrap">${esc(v.captions.replace(/^WEBVTT[\s\S]*?\n\n/, ''))}</p></details>` : ''}
      <p class="small" style="margin-bottom:0"><b>Summary:</b> ${esc(v.summary || '')}</p></div>`;
  }

  // ── quiz engine ───────────────────────────────────────────────────
  let QZ = null;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function viewQuiz(id) {
    const l = lessonById(id);
    if (!l || !visible(l) || !(l.quiz || []).length) { location.hash = '#/lesson/' + id; return; }
    if (!QZ || QZ.id !== id) QZ = { id, i: 0, score: 0, answers: [], wrong: [], answered: false, seq: null };
    const q = l.quiz[QZ.i];
    if (QZ.i >= l.quiz.length) return quizResult(l);
    let body = '';
    const choose = `UI.answer`;
    if (q.type === 'mcq') {
      body = (q.img ? fig(q.img) : '') + q.options.map((o, k) => `<button type="button" class="opt" data-k="${k}" onclick="${choose}(${k})"><span class="k">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('');
    } else if (q.type === 'imgpick') {
      body = `<div class="imgopts">${q.options.map((o, k) => `<button type="button" class="imgopt" data-k="${k}" onclick="${choose}(${k})" aria-label="Option ${esc(o.label)}: ${esc(o.img.alt)}">${imgTag(Object.assign({}, o.img), { sizes: '200px' }).replace(/onclick="[^"]*"/, '')}<span>${esc(o.label)}</span></button>`).join('')}</div>`;
    } else if (q.type === 'sequence') {
      if (!QZ.seq) QZ.seq = { pool: shuffle(q.items), picked: [] };
      const sq = QZ.seq;
      body = `<p class="small muted">Tap the steps in the right order.</p><div class="seqdone">${sq.picked.map((t, k) => `<div class="seqitem"><span class="k">${k + 1}</span>${esc(t)}</div>`).join('')}</div>
        <div class="seqpool" style="margin-top:10px">${sq.pool.filter(t => !sq.picked.includes(t)).map(t => `<button type="button" class="seqitem" ${QZ.answered ? 'disabled' : ''} onclick="UI.seqPick(${esc(JSON.stringify(t))})"><span class="k" style="background:var(--sea);color:var(--teal-d)">?</span>${esc(t)}</button>`).join('')}</div>
        ${sq.picked.length && !QZ.answered ? `<button class="btn ghost sm" type="button" style="margin-top:8px" onclick="UI.seqUndo()">Undo</button>` : ''}`;
    }
    shell(`${crumb('#/lesson/' + id, 'Back to lesson')}
      <div class="row"><b style="flex:1">${esc(l.title)} · quiz</b><span class="small muted">Question ${QZ.i + 1} of ${l.quiz.length}</span></div>
      <div class="bar" style="margin:8px 0 14px"><i style="width:${pct(QZ.i, l.quiz.length)}%"></i></div>
      <div class="q"><div class="qn">${q.scenario ? 'Scenario' : q.type === 'imgpick' ? 'Picture question' : q.type === 'sequence' ? 'Put in order' : 'Question'}</div><h3>${esc(q.q)}</h3>${body}<div id="qfb"></div></div>`, 'lessons');
  }
  function quizFeedback(ok, q, l) {
    QZ.answered = true;
    if (ok) QZ.score++; else QZ.wrong.push(QZ.i);
    $('#qfb').innerHTML = `<div class="explain ${ok ? 'ok' : 'no'}">${ok ? '✓ Correct. ' : '✗ Not quite. '}${esc(q.explain)}</div>
      <button class="btn block" style="margin-top:12px" type="button" onclick="UI.nextQ()">${QZ.i + 1 < l.quiz.length ? 'Next question' : 'See my score'}</button>`;
    narrateMaybe(q.explain);
  }
  function narrateMaybe() { /* explanations are read on request only */ }
  function quizResult(l) {
    const max = l.quiz.length, p = pct(QZ.score, max), pass = p >= PASS;
    if (!QZ.recorded) {
      QZ.recorded = true;
      if (S.role !== 'owner') addEvent('quiz_attempt', { lessonId: l.id, score: QZ.score, max, detail: { wrong: QZ.wrong, pct: p } });
    }
    const evs = S.role === 'owner' ? [] : eventsFor(S.trainee.id);
    const attempts = evs.filter(e => e.type === 'quiz_attempt' && e.lessonId === l.id);
    shell(`${crumb('#/lesson/' + l.id, 'Back to lesson')}<div class="q" style="text-align:center">
      <div class="score">${p}%</div><p style="font-weight:800;font-size:20px;color:${pass ? 'var(--good)' : 'var(--bad)'}">${pass ? 'Passed — well done!' : 'Not passed yet'}</p>
      <p class="muted">${QZ.score} of ${max} correct · pass mark ${PASS}%${attempts.length > 1 ? ` · attempt ${attempts.length} (first try: ${pct(attempts[0].score, attempts[0].max)}%)` : ''}</p>
      ${QZ.wrong.length ? `<div style="text-align:left"><h3>Look again at:</h3><ul class="clean">${QZ.wrong.map(i => `<li>${esc(l.quiz[i].q)}</li>`).join('')}</ul></div>` : ''}
      <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" type="button" onclick="UI.retryQuiz('${l.id}')">Try again</button><a class="btn" href="#/lesson/${l.id}">Back to lesson</a></div></div>`, 'lessons');
  }

  // ── role-play ─────────────────────────────────────────────────────
  let RP = null;
  function viewRoleplay(id) {
    const rp = A.roleplays[id];
    if (!rp) { location.hash = '#/practice'; return; }
    if (!RP || RP.id !== id) RP = { id, node: 'start', log: [], score: 0, max: 0, recorded: false };
    const n = rp.nodes[RP.node];
    const end = n.end;
    if (end && !RP.recorded) { RP.recorded = true; if (S.role !== 'owner') addEvent('roleplay_attempt', { lessonId: rp.lesson, score: RP.score, max: RP.max, detail: { roleplay: id } }); }
    shell(`${crumb('#/practice', 'Practice')}<h1>${esc(rp.title)}</h1><p class="lead">Customer-service role-play. Pick what you would say.</p>
      <div class="chatbox">${RP.log.map(x => `<div class="bub guest">${esc(x.say)}</div><div class="bub me">${esc(x.pick)}</div><div class="bub fb">${x.score === 2 ? '✓ Great answer. ' : x.score === 1 ? '◐ Okay. ' : '✗ Better not. '}${esc(x.fb)}</div>`).join('')}
      ${!end ? `<div class="bub guest">${esc(n.say)}</div>` : ''}</div>
      ${!end ? `<div style="margin-top:12px">${n.choices.map((c, k) => `<button type="button" class="opt" onclick="UI.rpPick(${k})"><span class="k">${'ABC'[k]}</span><span>${esc(c.t)}</span></button>`).join('')}</div>`
        : `<div class="q" style="text-align:center;margin-top:14px"><div class="score">${pct(RP.score, RP.max)}%</div><p class="muted">${RP.score} of ${RP.max} points</p><div class="row" style="justify-content:center"><button class="btn ghost" type="button" onclick="UI.rpRestart()">Try again</button><a class="btn" href="#/practice">Done</a></div></div>`}`, 'practice');
  }

  // ── gear library ──────────────────────────────────────────────────
  let gearFilter = { q: '', g: '' };
  function invFor(e) {
    if (!S.inventory || !e.inventory) return null;
    const cats = Array.isArray(e.inventory) ? e.inventory : [e.inventory];
    return S.inventory.filter(i => cats.includes(i.category));
  }
  function viewGear() {
    const list = equipmentList(), groups = [...new Set(list.map(e => e.group))];
    const q = gearFilter.q.toLowerCase().trim();
    const hits = list.filter(e => (!gearFilter.g || e.group === gearFilter.g) && (!q || (e.name + ' ' + e.keywords + ' ' + e.code + ' ' + e.components.join(' ')).toLowerCase().includes(q)));
    shell(`<h1>Gear library</h1><p class="lead">Every item we rent: photos, parts, how to prepare, check, clean and store it.</p>
      <label class="sr" for="gq">Search gear</label><input id="gq" class="search" type="search" placeholder="Search: valve, leash, kids jacket…" value="${esc(gearFilter.q)}" oninput="UI.gearSearch(this.value)"/>
      <div class="chips"><button type="button" class="chip ${!gearFilter.g ? 'on' : ''}" onclick="UI.gearGroup('')">All</button>${groups.map(g => `<button type="button" class="chip ${gearFilter.g === g ? 'on' : ''}" onclick="UI.gearGroup(${esc(JSON.stringify(g))})">${esc(g)}</button>`).join('')}</div>
      <div class="ggrid" id="gearGrid">${hits.map(e => { const im = e.photos.front || e.diagram; const inv = invFor(e); return `<a class="gcard" href="#/gear/${e.id}" style="text-decoration:none;color:inherit">${im.media ? `<img data-media="${esc(im.media)}" alt="${esc(im.alt)}"/>` : `<img src="${esc(im.sm || im.src)}" alt="${esc(im.alt)}" loading="lazy"/>`}
        <div><b style="font-size:15px;line-height:1.25;display:block">${esc(e.name)}</b><span class="small muted">${esc(e.code)}${inv ? ' · ' + inv.filter(i => i.status === 'available').length + ' available' : ''}</span>${e.availability ? '<br><span class="pill warn" style="margin-top:4px">Coming soon</span>' : ''}</div></a>`; }).join('') || '<p class="muted">No gear matches that search.</p>'}</div>
      ${!S.inventory ? `<p class="small muted" style="margin-top:14px">Live stock counts appear here once the system update is live.</p>` : ''}`, 'gear');
  }
  function viewGearItem(id) {
    const e = equipmentList().find(x => x.id === id);
    if (!e) { location.hash = '#/gear'; return; }
    const inv = invFor(e), owner = S.role === 'owner';
    const slot = (label) => `<div class="slot"><b>${esc(label)}</b>Photo not taken yet.${owner ? ` <a href="#/o/equip/${e.id}">Add it in the Studio</a>` : ' Delroy will add a real photo.'}</div>`;
    const specs = e.ownerSpecs;
    shell(`${crumb('#/gear', 'Gear library')}<h1>${esc(e.name)}</h1>
      <div class="meta"><span class="pill navy">Code ${esc(e.code)}</span><span class="pill">${esc(e.group)}</span>${e.availability ? `<span class="pill warn">${esc(e.availability)}</span>` : ''}${owner ? ` <a class="btn sm ghost" href="#/o/equip/${e.id}">${ico('camera', 16)} Edit photos & specs</a>` : ''}</div>
      <div class="photogrid"><div><h3>Front view</h3>${e.photos.front ? fig(e.photos.front) : slot('Front-view photo')}</div><div><h3>Side view</h3>${e.photos.side ? fig(e.photos.side) : slot('Side-view photo')}</div></div>
      <h2>Parts</h2>${fig(e.diagram)}
      ${inv ? `<h2>In our fleet now</h2><div class="card"><p class="small muted" style="margin-top:0">From the live inventory list.</p><div class="inv">${inv.map(i => `<span class="${esc(i.status)}" title="${esc(i.notes || '')}">${esc(i.label)}${i.notes ? ' · ' + esc(i.notes) : ''}${i.status !== 'available' ? ' (' + esc(i.status) + ')' : ''}</span>`).join('') || '<span class="muted">None listed</span>'}</div></div>` : (e.inventory ? '' : '<p class="small muted">Not tracked item-by-item in the inventory list.</p>')}
      <h2>Prepare it</h2><div class="card"><ol class="clean">${e.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ol></div>
      <h3 style="margin-top:16px">Correct setup</h3>${(e.photos.setupOwner || []).map(fig).join('') || (e.photos.setup || []).map(im => fig(im)).join('') || slot('Correct-setup photo')}
      <h2>Inspection points</h2><div class="card"><ul class="clean">${e.inspect.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <h2>Common damage</h2>${(e.photos.damageOwner || []).map(fig).join('')}${(e.damage || []).map(im => fig(im)).join('') || (e.photos.damageOwner ? '' : slot('Damage example photo'))}
      <h2>Cleaning</h2><div class="card"><ul class="clean">${e.clean.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <h2>Storage</h2><div class="card"><ul class="clean">${e.store.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      ${(e.photos.more || []).length ? `<h2>More photos</h2><div class="photogrid">${e.photos.more.map(im => fig(im)).join('')}</div>` : ''}
      <h2>Operating specifications</h2><div class="card">
        ${specs && specs.verified && (specs.values || []).length ? `<dl class="kv">${specs.values.map(v => `<dt>${esc(v.label)}</dt><dd>${esc(v.value)}</dd>`).join('')}</dl><p class="small muted">Source: ${esc(specs.source || 'manufacturer label / manual')} · verified by the owner${specs.verifiedAt ? ' on ' + fmtDate(specs.verifiedAt) : ''}.</p>`
          : `<p style="margin-top:0"><span class="pill warn">Manufacturer specifications not verified yet</span></p><p class="small">Until Delroy enters them from the label or manual, follow what is printed on the item itself (for boards: the pressure printed beside the valve). Never guess.</p>`}
        ${e.specs.owner.length ? `<h3 style="margin-top:10px">Owner records</h3><ul class="clean small">${e.specs.owner.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        ${e.specs.note ? `<p class="small muted">${esc(e.specs.note)}</p>` : ''}</div>`, owner ? 'o/content' : 'gear');
  }

  // ── videos ────────────────────────────────────────────────────────
  function viewVideos() {
    const vs = videos();
    shell(`<h1>Video training centre</h1><p class="lead">Short demonstrations recorded by Delroy, plus approved manufacturer videos. Videos never play by themselves and only load when you tap.</p>
      ${A.videoCategories.map(c => { const list = vs.filter(v => v.category === c.id); return `<h2>${esc(c.label)}</h2>${list.length ? list.map(videoCard).join('') : `<div class="slot"><b>No videos yet</b>${S.role === 'owner' ? '<a href="#/o/video/new">Add one</a>' : 'Coming soon.'}</div>`}`; }).join('')}`, S.role === 'owner' ? 'o/content' : 'videos');
  }
  function viewVideo(id) { const v = videos().find(x => x.id === id); shell(crumb('#/videos', 'Videos') + (v ? videoCard(v) : '<p>Video not found.</p>'), 'videos'); }

  // ── walkthroughs ──────────────────────────────────────────────────
  function viewWalks() {
    shell(`${crumb('#/practice', 'Practice')}<h1>App walkthroughs</h1><p class="lead">Real screens from our apps, with the exact button highlighted. Guests shown are demo data.</p>
      ${WALKS.map(w => `<a class="lrow" href="#/walk/${w.id}" style="text-decoration:none;color:inherit"><img class="th" src="${esc(w.steps[0].img.sm || w.steps[0].img.src)}" alt="" style="object-fit:cover;object-position:top"/><span style="flex:1"><span class="t">${esc(w.title)}</span><br><span class="m">${w.steps.length} screens · ${esc(w.app)}</span>${w.note ? `<br><span class="pill warn" style="margin-top:4px">${esc(w.noteShort || 'Not in the live app yet')}</span>` : ''}</span></a>`).join('')}`, 'practice');
  }
  function viewWalk(id, i) {
    const w = WALKS.find(x => x.id === id);
    if (!w) { location.hash = '#/walk'; return; }
    i = Math.max(0, Math.min(w.steps.length - 1, i));
    const s = w.steps[i];
    shell(`${crumb('#/walk', 'Walkthroughs')}<h1>${esc(w.title)}</h1><p class="lead">${esc(w.app)}</p>
      ${w.note ? `<div class="banner warn">${esc(w.note)}</div>` : ''}
      <div class="row" style="margin-bottom:10px"><span class="pill navy">Screen ${i + 1} of ${w.steps.length}</span>${kindBadge(s.img.kind)}</div>
      <div class="walk"><img src="${esc(s.img.src)}" alt="${esc(s.img.alt)}" onclick="UI.zoom('${esc(s.img.src)}', this.alt)"/>${(s.hot || []).map(h => `<span class="hot" style="left:${h.x}%;top:${h.y}%;width:${h.w}%;height:${h.h}%" aria-hidden="true"></span>`).join('')}</div>
      <div class="card" style="margin-top:12px"><div class="row"><span class="n" style="width:36px;height:36px;border-radius:50%;background:#FFC857;color:#3B2B00;font-weight:800;display:flex;align-items:center;justify-content:center">${i + 1}</span><b style="flex:1;font-size:18px">${esc(s.t)}</b>
        <button type="button" class="listen" onclick="UI.say(this, ${esc(JSON.stringify(s.t + '. ' + s.c))}, null)">${ico('speaker', 16)} Listen</button></div><p style="margin-bottom:0">${esc(s.c)}</p></div>
      <div class="row" style="margin-top:12px"><a class="btn ghost" href="#/walk/${id}/${i - 1}" ${i === 0 ? 'style="visibility:hidden"' : ''}>← Back</a><span class="spacer"></span>
        ${i < w.steps.length - 1 ? `<a class="btn" href="#/walk/${id}/${i + 1}">Next →</a>` : `<button class="btn good" type="button" onclick="UI.walkDone('${id}')">${ico('check', 18)} Done</button>`}</div>
      ${w.sandbox ? `<a class="btn ghost block" style="margin-top:10px" href="#/sandbox/${w.sandbox}">${ico('tool', 18)} Practise it in the sandbox</a>` : ''}`, 'practice');
  }

  // ── practice hub ──────────────────────────────────────────────────
  function viewPractice() {
    shell(`<h1>Practice</h1><p class="lead">Try things safely. Nothing here touches real bookings, stock or money.</p>
      <div class="tiles">
        <a class="tile" href="#/sandbox"><span class="ic">${ico('tool')}</span><b>Training sandbox</b><span>Book, pay, sign, deliver, report — demo data</span></a>
        <a class="tile" href="#/walk"><span class="ic">${ico('phone')}</span><b>App walkthroughs</b><span>${WALKS.length} guided screens</span></a>
        <a class="tile" href="#/tool/cash"><span class="ic">${ico('calc')}</span><b>Cash counter</b><span>Count and reconcile</span></a>
        <a class="tile" href="#/tool/shift"><span class="ic">${ico('whatsapp')}</span><b>Shift report</b><span>Build your WhatsApp report</span></a>
      </div>
      <h2>Role-plays</h2>${Object.keys(A.roleplays).map(k => `<a class="lrow" href="#/roleplay/${k}" style="text-decoration:none;color:inherit"><span class="th" style="display:flex;align-items:center;justify-content:center;color:var(--teal)">${ico('chat', 30)}</span><span style="flex:1"><span class="t">${esc(A.roleplays[k].title)}</span><br><span class="m">Customer-service simulation</span></span></a>`).join('')}`, 'practice');
  }

  // ── TRAINING SANDBOX (no network, demo data only) ─────────────────
  const SBX_TASKS = [
    ['shift', 'Start a shift', 'clock'], ['gear', 'View available equipment', 'box'], ['create', 'Create a booking', 'book'], ['chat', 'Respond to a customer', 'chat'],
    ['payment', 'Record a payment', 'cash'], ['waiver', 'Complete a waiver', 'pen'], ['assign', 'Assign equipment', 'list'], ['proof', 'Upload proof of delivery', 'camera'],
    ['close', 'Close a booking', 'check'], ['report', 'Submit a daily report', 'whatsapp'], ['commission', 'Review commission', 'calc'],
  ];
  function sbx() {
    let s; try { s = JSON.parse(sessionStorage.getItem(SBX_KEY) || 'null'); } catch (e) { s = null; }
    return s || { done: {}, bookings: [], cash: 0, sig: false, photo: false, assigned: [], payments: [] };
  }
  function sbxSave(s) { try { sessionStorage.setItem(SBX_KEY, JSON.stringify(s)); } catch (e) {} }
  function sbxDone(task) {
    const s = sbx(); if (!s.done[task]) { s.done[task] = true; sbxSave(s); if (S.role !== 'owner') addEvent('sandbox_complete', { detail: { task } }); }
    toast('✓ Task complete'); route._keep = null; location.hash = '#/sandbox';
  }
  const sbxBooking = s => s.bookings[s.bookings.length - 1];
  function viewSandbox(task) {
    const s = sbx();
    const head = `<div class="ribbon">TRAINING SANDBOX · DEMO DATA · NOTHING IS SENT TO THE LIVE SYSTEM</div>`;
    if (!task) {
      const n = Object.keys(s.done).length;
      shell(`${crumb('#/practice', 'Practice')}${head}<h1>Training sandbox</h1><p class="lead">Work through a full booking from start of shift to commission. ${n} of ${SBX_TASKS.length} tasks done.</p>
        <div class="bar" style="margin-bottom:14px"><i style="width:${pct(n, SBX_TASKS.length)}%"></i></div>
        ${SBX_TASKS.map(([id, t, i], k) => `<a class="lrow" href="#/sandbox/${id}" style="text-decoration:none;color:inherit"><span class="th" style="display:flex;align-items:center;justify-content:center;color:var(--teal);height:52px;width:52px">${ico(i, 26)}</span><span style="flex:1"><span class="num">TASK ${k + 1}</span><br><span class="t">${t}</span></span>${s.done[id] ? '<span class="pill good">Done</span>' : ''}</a>`).join('')}
        <button class="btn ghost" style="margin-top:14px" type="button" onclick="UI.sbxReset()">${ico('sync', 16)} Reset sandbox</button>`, 'practice');
      return;
    }
    const t = SBX_TASKS.find(x => x[0] === task);
    const P = A.sandbox.prices, D = A.sandbox.durations;
    const b = sbxBooking(s);
    const needBooking = `<div class="banner warn">Do task 3 "Create a booking" first.</div><a class="btn" href="#/sandbox/create">Create a booking</a>`;
    let body = '';
    if (task === 'shift') {
      body = `<p>Before the first guest: tick each item, then make the weather call.</p>
        ${['Signed in to the staff app on my own phone', 'Business phone charged and sealed in its waterproof case', 'Walkie-talkies charged and on the same channel', 'First aid kit checked'].map((x, k) => `<label class="check"><input type="checkbox" class="sb-c"/> <span>${x}</span></label>`).join('')}
        <div class="field"><label for="sbWind">Anemometer reading (demo): <b>31 km/h</b>. What is the call?</label><select id="sbWind"><option value="">Choose…</option><option value="go">Go — normal</option><option value="caution">Caution — brief extra, watch closely, call Delroy if rising</option><option value="stop">Stop — no rentals</option></select></div>
        <p class="small muted">Our system warns at about 28 km/h and marks unsafe at about 37 km/h.</p>
        <button class="btn block" type="button" onclick="UI.sbxShift()">Start shift</button>`;
    } else if (task === 'gear') {
      body = `<table class="t"><thead><tr><th>Code</th><th>Item</th><th>Status</th></tr></thead><tbody>${A.sandbox.inventory.map(i => `<tr><td class="num"><b>${esc(i.code)}</b></td><td>${esc(i.type === 'PFD' ? 'Life jacket' : (P[i.type] || {}).name || i.type)}${i.note ? ' · ' + esc(i.note) : ''}</td><td>${i.status === 'maintenance' ? '<span class="pill bad">Maintenance</span>' : '<span class="pill good">Available</span>'}</td></tr>`).join('')}</tbody></table>
        <div class="field" style="margin-top:12px"><label for="sbQ">How many paddleboards can go out right now?</label><input id="sbQ" type="number" inputmode="numeric" min="0"/></div>
        <button class="btn block" type="button" onclick="UI.sbxGear()">Check my answer</button>`;
    } else if (task === 'create') {
      body = `<p>A demo guest walks up. Book them like on the real booking page.</p>
        <div class="field"><label for="sbGuest">Guest</label><select id="sbGuest">${A.sandbox.guests.map((g, k) => `<option value="${k}">${esc(g.name)} · group of ${g.group}</option>`).join('')}</select></div>
        <div class="field"><label for="sbItem">Gear</label><select id="sbItem" onchange="UI.sbxTotal()">${Object.keys(P).map(k => `<option value="${k}">${esc(P[k].name)}</option>`).join('')}</select></div>
        <div class="field"><label for="sbQty">How many</label><input id="sbQty" type="number" min="1" max="4" value="1" oninput="UI.sbxTotal()"/></div>
        <div class="field"><label for="sbDur">Duration</label><select id="sbDur" onchange="UI.sbxTotal()">${D.map(d => `<option value="${d.key}">${d.label}</option>`).join('')}</select></div>
        <div class="field"><label for="sbTime">Start time</label><input id="sbTime" type="time" value="10:00"/></div>
        <div class="field"><label for="sbBeach">Beach</label><select id="sbBeach"><option value="">Choose…</option><option>Princess Margaret Beach</option><option>Lower Bay</option><option>Friendship Bay</option></select></div>
        <div class="card" style="background:var(--sea)"><b>Total: <span id="sbTot">—</span></b></div>
        <button class="btn block" style="margin-top:12px" type="button" onclick="UI.sbxCreate()">Create demo booking</button>`;
    } else if (task === 'chat') {
      const c = A.sandbox.chat;
      body = `<div class="chatbox"><div class="bub guest">${esc(c.guest)}</div></div><p style="margin-top:14px;font-weight:700">Choose the best reply:</p>
        ${c.replies.map((r, k) => `<button type="button" class="opt" onclick="UI.sbxChat(${k})"><span class="k">${'ABC'[k]}</span><span>${esc(r.t)}</span></button>`).join('')}<div id="sbFb"></div>`;
    } else if (task === 'payment') {
      if (!b) body = needBooking;
      else body = `<div class="card"><b>${esc(b.ref)}</b> · ${esc(b.guest)}<br>${esc(b.qty + '× ' + b.item)} · ${esc(b.dur)}<br><b style="font-size:20px">Total ${money(b.total)}</b></div>
        <div class="field" style="margin-top:12px"><label for="sbMethod">Payment method</label><select id="sbMethod"><option value="">Choose…</option><option value="cash">Cash (EC$)</option><option value="bank">Bank transfer (details sent by Delroy on WhatsApp)</option><option value="card">Card — guest writes the card number down for me</option></select></div>
        <div class="field"><label for="sbGiven">Guest hands you (EC$)</label><select id="sbGiven">${[b.total, 50, 100, 200].filter((v, k, a) => v >= b.total && a.indexOf(v) === k).map(v => `<option value="${v}">${money(v)}</option>`).join('')}</select></div>
        <div class="field"><label for="sbChange">Change to give back (EC$)</label><input id="sbChange" type="number" inputmode="decimal" min="0" step="1"/></div>
        <button class="btn block" type="button" onclick="UI.sbxPay()">Record payment</button><div id="sbFb"></div>`;
    } else if (task === 'waiver') {
      if (!b) body = needBooking;
      else body = `<p>${esc(b.guest)} has not signed online. They sign here at handover.</p>
        <div class="card small" style="max-height:140px;overflow:auto">RENTAL AGREEMENT & LIABILITY WAIVER (demo copy). By signing, the guest accepts the risks of water sports, agrees to wear a life jacket at all times on the water, and confirms everyone in the group is comfortable in open water.</div>
        <label class="check" style="margin-top:10px"><input type="checkbox" id="sbAgree"/> <span>Guest has read and agrees</span></label>
        <label class="check"><input type="checkbox" id="sbAdult"/> <span>An adult signs for any child in the group</span></label>
        <p style="font-weight:700;margin-bottom:6px">Guest signature</p><canvas class="sig" id="sbSig" aria-label="Signature pad"></canvas>
        <div class="row" style="margin-top:8px"><button class="btn ghost sm" type="button" onclick="UI.sbxSigClear()">Clear</button></div>
        <button class="btn block" style="margin-top:12px" type="button" onclick="UI.sbxWaiver()">Save signature</button>`;
    } else if (task === 'assign') {
      if (!b) body = needBooking;
      else body = `<p>Booking needs <b>${b.qty}× ${esc(b.item)}</b> and <b>${b.group} life jackets</b> (one per person). Tap the codes you will hand over.</p>
        <div class="grid two">${A.sandbox.inventory.map(i => `<label class="check"><input type="checkbox" class="sb-a" value="${esc(i.code)}"/> <span><b>${esc(i.code)}</b> ${esc(i.type === 'PFD' ? 'Life jacket' : (P[i.type] || {}).name || '')}${i.note ? ' · ' + esc(i.note) : ''}${i.status === 'maintenance' ? ' <span class="pill bad">Maintenance</span>' : ''}</span></label>`).join('')}</div>
        <button class="btn block" style="margin-top:12px" type="button" onclick="UI.sbxAssign()">Assign</button><div id="sbFb"></div>`;
    } else if (task === 'proof') {
      if (!b) body = needBooking;
      else body = `<p>Take a practice delivery photo. <b>It stays on this phone and is never uploaded.</b></p>
        <label class="btn ghost block" for="sbPhoto">${ico('camera', 18)} Take or choose a photo</label><input id="sbPhoto" type="file" accept="image/*" capture="environment" class="sr" onchange="UI.sbxPhoto(this)"/>
        <img id="sbPrev" alt="Your practice delivery photo" style="display:none;margin-top:10px;border-radius:12px;max-height:280px;object-fit:cover;width:100%"/>
        <h3 style="margin-top:14px">Delivery record</h3>
        <label class="check"><input type="checkbox" class="sb-p" ${s.sig ? 'checked' : ''} disabled/> <span>Guest signature ${s.sig ? '(saved in task 6)' : '— do task 6 first'}</span></label>
        <label class="check"><input type="checkbox" class="sb-p"/> <span>Life jackets fitted and lift-tested</span></label>
        <label class="check"><input type="checkbox" class="sb-p"/> <span>Safety briefing given</span></label>
        <label class="check"><input type="checkbox" class="sb-p" ${s.assigned.length ? 'checked' : ''} disabled/> <span>Gear codes: ${s.assigned.length ? esc(s.assigned.join(', ')) : '— do task 7 first'}</span></label>
        <button class="btn block" type="button" onclick="UI.sbxProof()">Save proof of delivery</button>`;
    } else if (task === 'close') {
      if (!b) body = needBooking;
      else body = `<p>The guest is back. Count and check everything in front of them, then close the booking.</p>
        ${(s.assigned.length ? s.assigned : ['Board', 'Fin', 'Leash', 'Paddle', 'Life jacket']).concat(s.assigned.some(c => c.indexOf('PB') === 0) ? ['Fin, leash and paddle for each board', 'Pump'] : []).map(x => `<label class="check"><input type="checkbox" class="sb-r"/> <span>${esc(x)} returned and checked</span></label>`).join('')}
        <div class="field"><label for="sbDmg">Any damage?</label><select id="sbDmg"><option value="">Choose…</option><option value="no">No damage</option><option value="yes">Yes — photo, gear code, tell Delroy</option></select></div>
        <button class="btn block good" type="button" onclick="UI.sbxClose()">☑ Done — close booking</button>`;
    } else if (task === 'report') {
      const done = s.bookings.filter(x => x.status === 'done'), cash = s.payments.filter(p => p.method === 'cash').reduce((a, p) => a + p.amount, 0);
      const text = `End of shift report (TRAINING)\n${S.trainee ? S.trainee.name : ''} · ${new Date().toLocaleDateString()}\nBookings done: ${done.length} (${done.map(x => x.ref).join(', ') || 'none'})\nCash taken: ${money(cash)}\nGear back and stored in shade: yes\nDamage/faults: ${s.damage ? 'see photos' : 'none'}\nPhone + walkies on charge: yes`;
      body = `<p>This is the report you would send Delroy. In the sandbox it is <b>not sent</b>.</p><textarea class="card" style="width:100%;min-height:200px;font:inherit" id="sbRep">${esc(text)}</textarea>
        <label class="check"><input type="checkbox" id="sbRepOk"/> <span>I checked every line is true</span></label><button class="btn block" type="button" onclick="UI.sbxReport()">Submit practice report</button>
        <p class="small muted">For your real report use <a href="#/tool/shift">Shift report</a>.</p>`;
    } else if (task === 'commission') {
      const terms = trialTerms(), real = terms.termsApproved && terms.commissionPct != null;
      const rate = real ? Number(terms.commissionPct) : 10;
      const sales = [120, 80, 55];
      body = `<p>Demo week: you were credited with three completed bookings: ${sales.map(money).join(', ')}.</p>
        <p>Commission rate for this exercise: <b>${rate}%</b> ${real ? '(your approved rate)' : '<span class="pill warn">example only — not your real rate</span>'}</p>
        <p class="small muted">Commission is worked out on completed bookings credited to you, by rental date.</p>
        <div class="field"><label for="sbCom">Your commission for the week (EC$)</label><input id="sbCom" type="number" inputmode="decimal" step="0.01"/></div>
        <button class="btn block" type="button" onclick="UI.sbxCommission(${sales.reduce((a, x) => a + x, 0) * rate / 100})">Check</button><div id="sbFb"></div>`;
    }
    shell(`${crumb('#/sandbox', 'Sandbox')}${head}<p class="num" style="margin:0;font-weight:800;color:var(--teal);font-size:13px">TASK ${SBX_TASKS.indexOf(t) + 1} OF ${SBX_TASKS.length}</p><h1>${esc(t[1])}</h1>${body}`, 'practice');
    if (task === 'create') UI.sbxTotal();
    if (task === 'waiver' && $('#sbSig')) sigPad($('#sbSig'));
  }
  function sigPad(cv) {
    const ctx = cv.getContext('2d'); const r = cv.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.strokeStyle = '#0B2545';
    let down = false, len = 0, last = null; cv._len = () => len; cv._clear = () => { ctx.clearRect(0, 0, cv.width, cv.height); len = 0; };
    const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    cv.onpointerdown = e => { down = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!down) return; const p = pt(e); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); len += Math.hypot(p[0] - last[0], p[1] - last[1]); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { down = false; };
  }

  // ── tools: cash counter + shift report (real, no backend) ─────────
  const DENOMS = [100, 50, 20, 10, 5, 2, 1, 0.25, 0.1, 0.05];
  function viewCash() {
    const c = store.d.cashDraft || {};
    shell(`${crumb('#/practice', 'Practice')}<h1>Cash counter</h1><p class="lead">Count by note and coin, then compare with the day's cash bookings. Saved on this phone only.</p>
      <div class="card"><table class="t"><thead><tr><th>EC$</th><th>How many</th><th class="num">Value</th></tr></thead><tbody>
      ${DENOMS.map(d => `<tr><td><b>${d >= 1 ? '$' + d : d * 100 + '¢'}</b> <span class="small muted">${d >= 5 ? 'note' : 'coin'}</span></td><td><input type="number" min="0" inputmode="numeric" style="width:90px;padding:8px;border:1.5px solid var(--line);border-radius:10px;font:inherit" value="${c['d' + d] || ''}" data-d="${d}" oninput="UI.cashCalc()" aria-label="Number of ${d} dollar"/></td><td class="num" id="cv${String(d).replace('.', '_')}">—</td></tr>`).join('')}
      </tbody></table>
      <div class="field" style="margin-top:12px"><label for="cUsd">US dollars counted (if any)</label><input id="cUsd" type="number" min="0" inputmode="decimal" value="${c.usd || ''}" oninput="UI.cashCalc()"/></div>
      <div class="field"><label for="cFloat">Float you started with (EC$)</label><input id="cFloat" type="number" min="0" inputmode="decimal" value="${c.float || ''}" oninput="UI.cashCalc()"/></div>
      <div class="field"><label for="cBook">Cash paid for today's completed bookings (EC$)</label><input id="cBook" type="number" min="0" inputmode="decimal" value="${c.book || ''}" oninput="UI.cashCalc()"/></div>
      <div id="cOut" class="card" style="background:var(--sea)"></div>
      <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" onclick="UI.cashClear()">Clear</button><a class="btn" href="#/tool/shift">Add to shift report →</a></div></div>
      <p class="small muted">US$ is converted at EC$2.70 = US$1, the same rate the booking page uses.</p>`, 'practice');
    UI.cashCalc();
  }
  function cashResult() {
    const c = store.d.cashDraft || {};
    const ec = DENOMS.reduce((a, d) => a + (Number(c['d' + d]) || 0) * d, 0);
    const usd = Number(c.usd) || 0, total = ec + usd * 2.7;
    const float = Number(c.float) || 0, book = Number(c.book) || 0, diff = Math.round((total - float - book) * 100) / 100;
    return { ec, usd, total, float, book, diff, any: total > 0 || book > 0 };
  }
  function viewShift() {
    const r = cashResult(), d = store.d.shiftDraft || {};
    shell(`${crumb('#/practice', 'Practice')}<h1>End-of-shift report</h1><p class="lead">Fill this in, then send it to Delroy on WhatsApp. It opens WhatsApp with the message ready — you press send.</p>
      ${['Every booking shows the right status in the staff app', 'All gear back, counted, rinsed and stored in the shade', 'Damaged items set to maintenance and reported', 'Business phone and walkie-talkies on charge'].map((x, k) => `<label class="check"><input type="checkbox" class="sh-c" data-k="${k}" ${d['c' + k] ? 'checked' : ''} onchange="UI.shiftSave()"/> <span>${x}</span></label>`).join('')}
      <div class="field"><label for="shDone">Bookings completed today (references)</label><input id="shDone" value="${esc(d.done || '')}" placeholder="e.g. APR-7KQ2, APR-9XB1" oninput="UI.shiftSave()"/></div>
      <div class="field"><label for="shDmg">Damage, faults or incidents</label><textarea id="shDmg" rows="2" placeholder="None, or what happened + gear code" oninput="UI.shiftSave()">${esc(d.dmg || '')}</textarea></div>
      <div class="field"><label for="shNote">Anything else for Delroy</label><textarea id="shNote" rows="2" oninput="UI.shiftSave()">${esc(d.note || '')}</textarea></div>
      <div class="card" style="background:var(--sea)"><b>Cash:</b> ${r.any ? `counted ${money(r.total)}, float ${money(r.float)}, cash bookings ${money(r.book)} → ${r.diff === 0 ? '<b style="color:var(--good)">matches</b>' : `<b style="color:var(--bad)">${r.diff > 0 ? 'over' : 'short'} ${money(Math.abs(r.diff))}</b>`}` : 'not counted yet — <a href="#/tool/cash">open the cash counter</a>'}</div>
      <button class="btn block" style="margin-top:12px" type="button" onclick="UI.sendShift()">${ico('whatsapp', 18)} Send to Delroy on WhatsApp</button>`, 'practice');
  }

  // ── my trial ──────────────────────────────────────────────────────
  function viewMyTrial() {
    const id = S.trainee.id, ti = trialInfo(id), terms = trialTerms(), evs = eventsFor(id);
    shell(`${crumb('#/home', 'Home')}<h1>My ${ti.len}-day trial</h1>
      <div class="card">${ti.started ? `<p style="margin-top:0"><b>Day ${ti.day} of ${ti.len}</b> · started ${fmtDate(ti.start)}${ti.over ? ' · trial period finished' : ''}</p><div class="bar"><i style="width:${pct(ti.day, ti.len)}%"></i></div>` : '<p style="margin:0">Your trial start date has not been set yet. Delroy sets it on your first day.</p>'}</div>
      <h2>Pay and commission</h2><div class="card">${terms.termsApproved ? `<dl class="kv">
          <dt>Pay</dt><dd>${terms.payRateXCD != null ? money(terms.payRateXCD) + ' per ' + (terms.payBasis === 'hourly' ? 'hour' : 'day') : 'see agreement'}</dd>
          <dt>Paid hours per day</dt><dd>${terms.paidHoursPerDay != null ? esc(terms.paidHoursPerDay) : '—'}</dd>
          <dt>Training</dt><dd>${esc(terms.trainingMinutesPerDay || 60)} min a day, during paid hours</dd>
          <dt>Commission</dt><dd>${terms.commissionPct != null ? esc(terms.commissionPct) + '% of completed bookings credited to you' : 'the % on your team record — ask Delroy'}</dd></dl>${terms.termsNote ? `<p class="small">${esc(terms.termsNote)}</p>` : ''}
          <p class="small muted">Delroy sends your commission statement. Try the commission exercise in the <a href="#/sandbox/commission">sandbox</a>.</p>`
        : `<p style="margin:0">Your trial pay terms are being finalised. Delroy will confirm them with you in person before your first paid day.</p>`}</div>
      <h2>The plan</h2>${planFor(ti.len).map(p => `<div class="card" style="margin-bottom:8px;${ti.started && p.day === ti.day ? 'border:2px solid var(--turq)' : ''}"><div class="row"><span class="pill ${ti.started && p.day < ti.day ? 'good' : ti.started && p.day === ti.day ? 'navy' : 'grey'}">Day ${p.day}</span><b style="flex:1">${esc(p.focus)}</b></div>
        ${p.lessons.length ? `<div style="margin-top:6px">${p.lessons.map(lid => { const l = lessonById(lid); if (!l) return ''; const st = visible(l) ? lessonProgress(l, evs).state : null; return `<a class="chip" style="display:inline-block;margin:3px;text-decoration:none;color:inherit" href="#/lesson/${lid}">${esc(l.num + '. ' + l.title)} ${st ? (['complete', 'signed_off'].includes(st) ? '✓' : '') : '🔒'}</a>`; }).join('')}</div>` : ''}</div>`).join('')}
      <p class="small muted">Completing this academy is internal training only. It is not a professional qualification.</p>`, 'home');
  }

  // ── OWNER CONSOLE ─────────────────────────────────────────────────
  function ownerRoute(p1, p2, p3) {
    const R = { overview: oOverview, trainee: () => oTrainee(p2), content: oContent, edit: () => oEdit(p2), studio: oStudio, signoffs: oSignoffs, settings: oSettings, video: () => oVideo(p2), equip: () => oEquip(p2), history: () => oHistory(p2) };
    (R[p1] || oOverview)();
  }
  function salesFor(id) { return (S.overview && S.overview.sales && S.overview.sales[id]) || null; }
  function pendingSignoffs() {
    const out = [];
    allStaffIds().forEach(id => {
      const evs = eventsFor(id);
      lessons().forEach(l => { const p = lessonProgress(l, evs); if (p.state === 'awaiting_signoff') out.push({ id, l, p }); });
    });
    return out;
  }
  function budgetInfo() {
    const t = trialTerms(); const budget = Number(t.budgetXCD) || 500;
    const perDay = t.payRateXCD == null ? null : (t.payBasis === 'hourly' ? Number(t.payRateXCD) * (Number(t.paidHoursPerDay) || 0) : Number(t.payRateXCD));
    const other = (t.otherCosts || []).reduce((a, c) => a + (Number(c.amountXCD) || 0), 0);
    const len = Number(t.lengthDays) || 14;
    const planned = perDay == null ? null : perDay * len + other;
    let spent = other;
    allStaffIds().forEach(id => { const ti = trialInfo(id); if (ti.started && perDay != null) spent += perDay * Math.min(ti.day, len); });
    return { budget, perDay, other, planned, spent: perDay == null ? null : spent, len };
  }
  function oOverview() {
    const ids = allStaffIds(), so = pendingSignoffs(), all = lessons();
    const review = all.filter(l => ['awaiting_owner', 'awaiting_safety', 'revision', 'draft'].includes(l.status)).length;
    const bi = budgetInfo(), terms = trialTerms();
    shell(`<h1>Training overview</h1><p class="lead">${S.lastSync ? 'Last updated ' + fmtDT(S.lastSync) : 'Not synced yet'} · <a href="#" onclick="UI.syncNow();return false">Refresh</a></p>
      <div class="tiles">
        <a class="tile" href="#/o/signoffs"><span class="ic">${ico('check')}</span><b>${so.length} sign-off${so.length === 1 ? '' : 's'} waiting</b><span>Practical checks to approve</span></a>
        <a class="tile" href="#/o/content"><span class="ic">${ico('book')}</span><b>${review} lesson${review === 1 ? '' : 's'} to review</b><span>${all.filter(l => l.status === 'published').length} of ${all.length} published</span></a>
        <a class="tile" href="#/o/settings"><span class="ic">${ico('cash')}</span><b>${bi.spent == null ? 'Set pay terms' : money(bi.spent) + ' of ' + money(bi.budget)}</b><span>Trial budget${bi.spent == null ? ' — not set' : ' used so far'}</span></a>
        <a class="tile" href="#/o/studio"><span class="ic">${ico('camera')}</span><b>Recording studio</b><span>Photos, voice, video, lessons</span></a>
      </div>
      ${!terms.termsApproved ? `<div class="banner warn" style="margin-top:12px">Trial pay terms are not approved yet, so trainees see "being finalised". <a href="#/o/settings">Set them in Settings</a>.</div>` : ''}
      <h2>Trainees</h2>
      ${ids.length ? ids.map(id => oTraineeCard(id)).join('') : `<div class="banner info">No trainees yet. When a staff member signs in to the Academy and picks their name, they appear here.${S.backend !== 'ready' ? ' (Remote monitoring needs the backend update.)' : ''}</div>`}
      <div class="row" style="margin-top:20px"><a class="btn ghost sm" href="#/lessons">${ico('eye', 16)} Preview trainee view</a><a class="btn ghost sm" href="#/gear">${ico('board', 16)} Gear library</a><button class="btn ghost sm" type="button" onclick="UI.signOut()">Sign out</button></div>`, 'o/overview');
  }
  function oTraineeCard(id) {
    const evs = eventsFor(id), ti = trialInfo(id), pub = lessons().filter(l => l.status === 'published');
    const assigned = assignedLessons(id);
    const doneN = assigned.filter(l => ['complete', 'signed_off', 'awaiting_signoff'].includes(lessonProgress(l, evs).state)).length;
    const qs = evs.filter(e => e.type === 'quiz_attempt'), avg = qs.length ? Math.round(qs.reduce((a, e) => a + pct(e.score, e.max), 0) / qs.length) : null;
    const mistakes = evs.filter(e => e.type === 'mistake').length, sales = salesFor(id);
    const last = evs[evs.length - 1];
    return `<a class="card" href="#/o/trainee/${encodeURIComponent(id)}" style="display:block;text-decoration:none;color:inherit;margin-bottom:10px">
      <div class="row"><b style="font-size:18px;flex:1">${esc(staffName(id))}</b>${ti.started ? `<span class="pill navy">Day ${ti.day}/${ti.len}</span>` : '<span class="pill grey">Trial not started</span>'}${ti.status && ti.status !== 'active' ? `<span class="pill ${ti.status === 'offered' ? 'good' : ti.status === 'ended' ? 'bad' : 'warn'}">${esc(ti.status)}</span>` : ''}</div>
      <div class="bar" style="margin:10px 0"><i style="width:${pct(doneN, assigned.length || 1)}%"></i></div>
      <div class="row small muted" style="gap:14px"><span>${doneN}/${assigned.length} assigned done</span><span>Avg quiz ${avg == null ? '—' : avg + '%'}</span><span>${mistakes} mistake${mistakes === 1 ? '' : 's'}</span><span>Sales ${sales ? sales.count + ' · ' + money(sales.total) : '—'}</span><span>${last ? 'Active ' + fmtDT(last.t) : 'No activity'}</span></div></a>`;
  }
  function improvementAreas(id) {
    const evs = eventsFor(id), out = [];
    lessons().forEach(l => {
      const p = lessonProgress(l, evs);
      if (p.attempts && !p.quizPassed) out.push(`${l.title}: quiz not passed yet (best ${p.best}%)`);
      else if (p.attempts >= 3) out.push(`${l.title}: needed ${p.attempts} attempts`);
      if (p.state === 'redo') out.push(`${l.title}: practical needs redoing`);
    });
    const counts = {};
    evs.filter(e => e.type === 'mistake').forEach(e => { const c = (e.detail && e.detail.area) || 'Other'; counts[c] = (counts[c] || 0) + 1; });
    Object.keys(counts).forEach(c => out.push(`Operational mistakes — ${c}: ${counts[c]}`));
    return out;
  }
  function oTrainee(id) {
    id = decodeURIComponent(id || '');
    const evs = eventsFor(id), ti = trialInfo(id), all = lessons(), assigned = new Set(assignedLessons(id).map(l => l.id));
    const sales = salesFor(id), cl = clearances(id), imp = improvementAreas(id);
    const mistakes = evs.filter(e => e.type === 'mistake');
    const sbxDoneN = new Set(evs.filter(e => e.type === 'sandbox_complete').map(e => e.detail && e.detail.task)).size;
    shell(`${crumb('#/o/overview', 'Overview')}<h1>${esc(staffName(id))}</h1>
      <div class="card"><div class="row"><b style="flex:1">${ti.len}-day trial</b>${ti.started ? `<span class="pill navy">Day ${ti.day} of ${ti.len}</span>` : ''}</div>
        <div class="row" style="margin-top:10px"><div class="field" style="margin:0;flex:1;min-width:160px"><label for="tStart">Start date</label><input id="tStart" type="date" value="${esc(ti.start || '')}"/></div>
        <div class="field" style="margin:0;flex:1;min-width:160px"><label for="tStatus">Status</label><select id="tStatus">${['active', 'extended', 'offered', 'ended'].map(s => `<option value="${s}" ${ti.status === s ? 'selected' : ''}>${{ active: 'Active', extended: 'Extended', offered: 'Job offered', ended: 'Ended' }[s]}</option>`).join('')}</select></div></div>
        <div class="field" style="margin-top:10px"><label for="tNote">Review notes (halfway / last day)</label><textarea id="tNote" rows="2">${esc(ti.note || '')}</textarea></div>
        <button class="btn sm" type="button" onclick="UI.saveTrainee('${esc(id)}')">Save trial details</button></div>
      <div class="grid two" style="margin-top:12px">
        <div class="card"><h3>Sales during trial</h3>${sales ? `<p style="margin:0;font-size:22px;font-weight:800">${sales.count} bookings · ${money(sales.total)}</p><p class="small muted">Bookings credited to them in admin (staff on booking), within the trial dates.</p>` : '<p class="small muted" style="margin:0">Appears once the backend update is live and bookings are credited to them in admin → Bookings.</p>'}</div>
        <div class="card"><h3>Practice</h3><p style="margin:0">Sandbox tasks: <b>${sbxDoneN}/${SBX_TASKS.length}</b> · Role-plays: <b>${evs.filter(e => e.type === 'roleplay_attempt').length}</b> · Walkthroughs: <b>${new Set(evs.filter(e => e.type === 'walk_complete').map(e => e.detail && e.detail.walk)).size}/${WALKS.length}</b></p></div>
      </div>
      <h2>Improvement areas</h2><div class="card">${imp.length ? `<ul class="clean">${imp.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '<p class="muted" style="margin:0">Nothing flagged yet.</p>'}</div>
      <h2>Clearances</h2><div class="card">${cl.map(c => `<div class="row" style="padding:5px 0"><span style="color:${c.ok ? 'var(--good)' : 'var(--muted)'}">${ico(c.ok ? 'check' : 'lock', 18)}</span><span style="flex:1">${esc(c.label)}</span>${c.ok ? '<span class="pill good">Cleared</span>' : '<span class="pill grey">Supervised only</span>'}</div>`).join('')}</div>
      <h2>Lessons</h2><div class="card" style="overflow:auto"><table class="t"><thead><tr><th>Lesson</th><th>Status</th><th>Quiz</th><th>Practical</th></tr></thead><tbody>
        ${all.map(l => { const p = lessonProgress(l, evs); return `<tr><td>${assigned.has(l.id) ? '<b>' : ''}${l.num}. ${esc(l.title)}${assigned.has(l.id) ? '</b>' : ''}${l.status !== 'published' ? ' <span class="small muted">(unpublished)</span>' : ''}</td><td>${statePill(p.state)}</td><td class="num">${p.attempts ? `${p.best}% <span class="small muted">(${p.attempts}× · first ${p.first}%)</span>` : '—'}</td>
          <td>${l.supervisor ? (p.practical ? `<span class="small">by ${esc(p.practical.detail && p.practical.detail.supervisor || '?')}</span>` : '—') : '<span class="small muted">n/a</span>'}${p.state === 'awaiting_signoff' ? `<br><button class="btn sm good" type="button" onclick="UI.signoff('${esc(id)}','${l.id}')">Review</button>` : ''}</td></tr>`; }).join('')}</tbody></table>
        <p class="small muted">Bold = assigned so far in the trial plan.</p></div>
      <h2>Operational mistakes</h2><div class="card">${mistakes.length ? mistakes.slice().reverse().map(m => `<div style="padding:8px 0;border-bottom:1px solid var(--line)"><b>${esc(m.detail && m.detail.area || 'Mistake')}</b> <span class="small muted">· ${fmtDT(m.t)}</span><br>${esc(m.detail && m.detail.text || '')}</div>`).join('') : '<p class="muted" style="margin-top:0">None logged.</p>'}
        <button class="btn ghost sm" style="margin-top:10px" type="button" onclick="UI.logMistake('${esc(id)}')">${ico('alert', 16)} Log a mistake</button></div>`, 'o/overview');
  }
  function oSignoffs() {
    const so = pendingSignoffs();
    shell(`<h1>Sign-offs</h1><p class="lead">Practical checks recorded by a supervisor. Approving one clears the trainee for that duty on their own.</p>
      ${so.length ? so.map(x => `<div class="card" style="margin-bottom:10px"><div class="row"><b style="flex:1">${esc(staffName(x.id))} — ${esc(x.l.title)}</b>${x.l.safety ? '<span class="pill bad">Safety</span>' : ''}</div>
        <p class="small" style="margin:6px 0">Quiz best ${x.p.best}% · checked by <b>${esc(x.p.practical && x.p.practical.detail && x.p.practical.detail.supervisor || '?')}</b> on ${fmtDT(x.p.practical && x.p.practical.t)}</p>
        ${x.p.practical && x.p.practical.detail && x.p.practical.detail.note ? `<p class="small">"${esc(x.p.practical.detail.note)}"</p>` : ''}
        ${x.p.practical && x.p.practical.detail && x.p.practical.detail.evidence ? `<img data-media="${esc(x.p.practical.detail.evidence)}" alt="Evidence photo from the practical check" style="max-height:220px;border-radius:10px"/>` : ''}
        <button class="btn good sm" type="button" onclick="UI.signoff('${esc(x.id)}','${x.l.id}')">Review & decide</button></div>`).join('') : '<div class="banner info">Nothing waiting. </div>'}`, 'o/signoffs');
  }
  function oContent() {
    const all = lessons(true), vs = videos();
    shell(`<h1>Content & approvals</h1><p class="lead">Only <b>Published</b> lessons are shown to trainees. Safety lessons need a qualified reviewer recorded before approval.</p>
      <div class="chips">${Object.keys(STATUS).map(s => `<span class="pill ${STATUS[s][1]}">${STATUS[s][0]}: ${all.filter(l => l.status === s).length}</span>`).join(' ')}</div>
      <div class="row" style="margin:10px 0"><button class="btn sm" type="button" onclick="UI.bulkApprove()">Approve & publish all non-safety lessons awaiting review</button><a class="btn sm ghost" href="#/o/edit/new">${ico('pen', 16)} New lesson</a></div>
      <h2>Lessons</h2>${all.map(l => `<div class="card" style="margin-bottom:8px;padding:12px"><div class="row"><span style="flex:1;min-width:200px"><b>${l.num}. ${esc(l.title)}</b> ${l.safety ? '<span class="pill bad">Safety</span>' : ''} ${l.custom ? '<span class="pill">Custom</span>' : ''}<br><span class="small muted">v${l.version || 0}${l.savedAt ? ' · saved ' + fmtDate(l.savedAt) : ' · built-in draft'}${l.reviewer && l.reviewer.name ? ' · reviewed by ' + esc(l.reviewer.name) : ''}</span></span>${statusPill(l.status)}</div>
        <div class="row" style="margin-top:8px"><a class="btn sm ghost" href="#/lesson/${l.id}">${ico('eye', 16)} Preview</a><a class="btn sm ghost" href="#/o/edit/${l.id}">${ico('pen', 16)} Edit</a><button class="btn sm ghost" type="button" onclick="UI.statusDialog('${l.id}')">Change status</button><a class="btn sm ghost" href="#/o/history/${l.id}">History</a></div></div>`).join('')}
      <h2>Videos</h2>${vs.map(v => `<div class="card" style="margin-bottom:8px;padding:12px"><div class="row"><b style="flex:1">${esc(v.title)}</b>${statusPill(v.status)}</div><div class="row" style="margin-top:8px"><a class="btn sm ghost" href="#/o/video/${v.id}">Edit</a><button class="btn sm ghost" type="button" onclick="UI.statusDialog('${v.id}')">Change status</button></div></div>`).join('') || '<p class="muted">No videos yet.</p>'}<a class="btn sm" href="#/o/video/new">${ico('video', 16)} Add a video</a>
      <h2>Equipment photos & specs</h2>${A.equipment.map(e => { const r = rec('EQ-' + e.id); return `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(e.name)}</span>${r ? statusPill(r.status) : '<span class="pill grey">No owner photos</span>'}<a class="btn sm ghost" href="#/o/equip/${e.id}">Edit</a></div>`; }).join('')}`, 'o/content');
  }
  function oHistory(id) {
    const vs = (S.overview && S.overview.versions && S.overview.versions[id]) || [];
    shell(`${crumb('#/o/content', 'Content')}<h1>Version history</h1><p class="lead">${esc((lessonById(id) || {}).title || id)}</p>
      ${vs.length ? vs.slice().reverse().map(v => `<div class="card" style="margin-bottom:8px"><div class="row"><b style="flex:1">Version ${v.version}</b>${statusPill(v.status)}</div><p class="small muted" style="margin:4px 0">${fmtDT(v.savedAt)}${v.note ? ' · ' + esc(v.note) : ''}${v.reviewer && v.reviewer.name ? ' · reviewer ' + esc(v.reviewer.name) + ' (' + esc(v.reviewer.qualification || '') + ')' : ''}</p>
        ${v.hasData ? `<button class="btn sm ghost" type="button" onclick="UI.restoreVersion('${esc(id)}', ${v.version})">Restore as a new draft</button>` : ''}</div>`).join('') : '<div class="banner info">No saved versions yet. The built-in lesson is version 0.</div>'}`, 'o/content');
  }

  // ── studio (editor) ───────────────────────────────────────────────
  let ED = null;
  function blankLesson() { return { title: 'New lesson', minutes: 10, safety: false, supervisor: false, objective: '', image: null, steps: [{ t: '', c: '' }], compare: [], safetyNotes: [], quiz: [], practical: [], video: 'service' }; }
  function oStudio() {
    shell(`<h1>Recording studio</h1><p class="lead">Record a procedure once on your phone and every future employee learns it the same way.</p>
      <div class="tiles">
        <a class="tile" href="#/o/edit/new"><span class="ic">${ico('pen')}</span><b>New lesson</b><span>Step-by-step with your photos and voice</span></a>
        <a class="tile" href="#/o/video/new"><span class="ic">${ico('video')}</span><b>Add a video</b><span>Upload from phone or approved link</span></a>
        <a class="tile" href="#/o/content"><span class="ic">${ico('book')}</span><b>Edit a lesson</b><span>Replace drawings with your photos</span></a>
        <a class="tile" href="#/o/equip/sup"><span class="ic">${ico('camera')}</span><b>Gear photos</b><span>Front, side, setup, damage, specs</span></a>
      </div>
      <h2>Tips for good training media</h2><div class="card"><ul class="clean">
        <li>Shoot in good light, phone held sideways, one action per photo.</li><li>Use the annotation tools to circle the exact part and add step numbers.</li>
        <li>Keep videos under 60 seconds. They upload faster and stream better on weak signal.</li><li>Always write the description (alt text) — it is read aloud for staff who prefer listening.</li>
        <li>Never film guests without their permission.</li></ul></div>
      ${S.backend !== 'ready' ? '<div class="banner warn">Until the backend update is live, uploads are kept only on this phone.</div>' : ''}`, 'o/studio');
  }
  function oEdit(id) {
    if (!ED || ED.id !== id) {
      if (id === 'new') ED = { id: 'new', data: blankLesson(), dirty: false };
      else { const l = lessonById(id); if (!l) { location.hash = '#/o/content'; return; } const d = JSON.parse(JSON.stringify(l)); ['status', 'version', 'reviewer', 'savedAt', 'builtIn', 'custom', 'id', 'num'].forEach(k => delete d[k]); ED = { id, data: d, safetyBase: !!l.safety, dirty: false }; }
    }
    const d = ED.data, l = id !== 'new' ? lessonById(id) : null;
    const imgField = (im, path, label) => `<div class="card" style="padding:10px;background:#FAFCFC">
      <b class="small">${esc(label)}</b>${im ? `<div style="margin-top:6px">${fig(im)}</div>` : '<div class="slot" style="margin-top:6px">No picture</div>'}
      <div class="row" style="margin-top:8px"><label class="btn sm" for="up-${path}">${ico('camera', 16)} ${im ? 'Replace with photo' : 'Add photo'}</label><input id="up-${path}" class="sr" type="file" accept="image/*" capture="environment" onchange="UI.edPhoto(this,'${path}')"/>
      ${im ? `<button class="btn sm ghost" type="button" onclick="UI.edSet('${path}', null)">Remove</button>` : ''}</div></div>`;
    shell(`${crumb('#/o/content', 'Content')}<h1>${id === 'new' ? 'New lesson' : 'Edit lesson'}</h1>
      ${l ? `<p class="lead">${statusPill(l.status)} · version ${l.version || 0}. Saving creates a new version; the trainee view changes only when it is published.</p>` : ''}
      <div class="field"><label for="edTitle">Lesson title</label><input id="edTitle" value="${esc(d.title)}" oninput="UI.edVal('title', this.value)"/></div>
      <div class="row"><div class="field" style="flex:1"><label for="edMin">Estimated time (minutes)</label><input id="edMin" type="number" min="1" value="${esc(d.minutes)}" oninput="UI.edVal('minutes', Number(this.value))"/></div>
        <div class="field" style="flex:1"><label for="edVid">Video category</label><select id="edVid" onchange="UI.edVal('video', this.value)">${A.videoCategories.map(c => `<option value="${c.id}" ${d.video === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></div></div>
      <label class="check"><input type="checkbox" ${d.safety ? 'checked' : ''} onchange="UI.edVal('safety', this.checked)"/> <span><b>Safety-critical</b> — needs a qualified safety reviewer before approval</span></label>
      <label class="check"><input type="checkbox" ${d.supervisor ? 'checked' : ''} onchange="UI.edVal('supervisor', this.checked)"/> <span><b>Supervisor practical check</b> and owner sign-off required</span></label>
      <div class="field"><label for="edObj">Learning objective</label><textarea id="edObj" rows="2" oninput="UI.edVal('objective', this.value)">${esc(d.objective)}</textarea></div>
      ${imgField(d.image, 'image', 'Main instructional image')}
      <h2>Steps</h2>
      ${(d.steps || []).map((s, i) => `<div class="card" style="margin-bottom:10px"><div class="row"><span class="pill navy">Step ${i + 1}</span><span class="spacer"></span>
          <button class="btn sm ghost" type="button" onclick="UI.edMove(${i},-1)" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button><button class="btn sm ghost" type="button" onclick="UI.edMove(${i},1)" ${i === d.steps.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button><button class="btn sm ghost" type="button" onclick="UI.edDel(${i})" aria-label="Delete step">${ico('trash', 16)}</button></div>
        <div class="field" style="margin-top:8px"><label for="st${i}">Step title</label><input id="st${i}" value="${esc(s.t)}" oninput="UI.edStep(${i},'t',this.value)"/></div>
        <div class="field"><label for="sc${i}">Short caption</label><textarea id="sc${i}" rows="2" oninput="UI.edStep(${i},'c',this.value)">${esc(s.c)}</textarea></div>
        <div class="field"><label for="sw${i}">Warning (optional)</label><input id="sw${i}" value="${esc(s.warn || '')}" oninput="UI.edStep(${i},'warn',this.value)"/></div>
        ${imgField(s.img, 'steps.' + i + '.img', 'Step picture')}
        <div class="row" style="margin-top:8px">
          <button class="btn sm ghost" type="button" onclick="UI.recordVoice(${i})">${ico('mic', 16)} ${s.voice ? 'Re-record voice' : 'Record voice instruction'}</button>
          ${s.voice ? `<button class="listen" type="button" onclick="UI.say(this,'',${esc(JSON.stringify(s.voice))})">${ico('play', 14)} Play</button><button class="btn sm ghost" type="button" onclick="UI.edStep(${i},'voice',null,true)">Remove voice</button>` : ''}
          <label class="btn sm ghost" for="sv${i}">${ico('video', 16)} ${s.video ? 'Replace clip' : 'Add short clip'}</label><input id="sv${i}" class="sr" type="file" accept="video/*" capture="environment" onchange="UI.edClip(this,${i})"/>
          ${s.video ? `<button class="btn sm ghost" type="button" onclick="UI.edStep(${i},'video',null,true)">Remove clip</button>` : ''}</div></div>`).join('')}
      <button class="btn ghost" type="button" onclick="UI.edAdd()">+ Add step</button>
      <h2>Safety notes</h2><div class="field"><label for="edSafe">One per line</label><textarea id="edSafe" rows="3" oninput="UI.edLines('safetyNotes', this.value)">${esc((d.safetyNotes || []).join('\n'))}</textarea></div>
      <h2>Practical checklist</h2><div class="field"><label for="edPrac">One item per line</label><textarea id="edPrac" rows="3" oninput="UI.edLines('practical', this.value)">${esc((d.practical || []).join('\n'))}</textarea></div>
      <p class="small muted">Quiz questions and right/wrong comparisons are kept from the current version${(d.quiz || []).length ? ` (${d.quiz.length} questions)` : ''}.</p>
      <div class="card" style="margin-top:16px;border:2px solid var(--navy)"><div class="field"><label for="edNote">What changed (for version history)</label><input id="edNote" placeholder="e.g. Replaced drawings with real photos"/></div>
        <div class="row"><button class="btn ghost" type="button" onclick="UI.edSave('draft')">Save draft</button><button class="btn" type="button" onclick="UI.edSave('${d.safety ? 'awaiting_safety' : 'awaiting_owner'}')">Save & submit for review</button></div></div>`, 'o/studio');
  }
  function oVideo(id) {
    const v = id && id !== 'new' ? videos().find(x => x.id === id) : null;
    const d = v || { title: '', category: 'prep', lessonId: '', summary: '', captions: '', source: null };
    shell(`${crumb('#/o/content', 'Content')}<h1>${v ? 'Edit video' : 'Add a video'}</h1>
      <div class="field"><label for="vTitle">Title</label><input id="vTitle" value="${esc(d.title)}"/></div>
      <div class="row"><div class="field" style="flex:1"><label for="vCat">Category</label><select id="vCat">${A.videoCategories.map(c => `<option value="${c.id}" ${d.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select></div>
      <div class="field" style="flex:1"><label for="vLesson">Show on lesson (optional)</label><select id="vLesson"><option value="">— none —</option>${lessons().map(l => `<option value="${l.id}" ${d.lessonId === l.id ? 'selected' : ''}>${l.num}. ${esc(l.title)}</option>`).join('')}</select></div></div>
      <h2>Video source</h2>${d.source ? `<p class="small">Current: ${d.source.kind === 'upload' ? 'uploaded video' : esc(d.source.url)}</p>` : ''}
      <div class="card"><label class="btn" for="vFile">${ico('upload', 18)} Upload from phone (max 25 MB)</label><input id="vFile" class="sr" type="file" accept="video/*" capture="environment" onchange="UI.vPick(this)"/><p class="small muted" id="vFileInfo">Tip: record in 720p and keep it under a minute.</p>
        <p style="margin:10px 0 4px;font-weight:700">or an approved manufacturer link</p><input id="vUrl" class="search" style="background-image:none;padding-left:14px" placeholder="https://… (paste the real link — never guessed)" value="${d.source && d.source.kind === 'link' ? esc(d.source.url) : ''}"/></div>
      <div class="field" style="margin-top:12px"><label for="vSum">Written summary (required — for staff who can't play video)</label><textarea id="vSum" rows="3">${esc(d.summary)}</textarea></div>
      <div class="field"><label for="vCap">Captions or transcript (optional; WebVTT or plain text)</label><textarea id="vCap" rows="4">${esc(d.captions)}</textarea></div>
      <label class="check"><input type="checkbox" id="vSafe" ${d.safety ? 'checked' : ''}/> <span>Shows a safety-critical procedure (needs a qualified reviewer before approval)</span></label>
      <button class="btn block" type="button" onclick="UI.vSave('${esc(id || 'new')}')">Save & submit for review</button>`, 'o/studio');
  }
  function oEquip(id) {
    const e = A.equipment.find(x => x.id === id); if (!e) { location.hash = '#/o/content'; return; }
    const r = rec('EQ-' + id), d = (ED && ED.id === 'EQ-' + id) ? ED.data : JSON.parse(JSON.stringify((r && r.data) || { photos: {}, specs: { verified: false, values: [], source: '' } }));
    ED = { id: 'EQ-' + id, data: d };
    d.photos = d.photos || {}; d.specs = d.specs || { verified: false, values: [], source: '' };
    const one = (k, label) => `<div class="card" style="padding:10px"><b class="small">${label}</b>${d.photos[k] ? fig(d.photos[k]) : '<div class="slot" style="margin-top:6px">Not taken</div>'}
      <div class="row" style="margin-top:8px"><label class="btn sm" for="eq-${k}">${ico('camera', 16)} Take photo</label><input id="eq-${k}" class="sr" type="file" accept="image/*" capture="environment" onchange="UI.edPhoto(this,'photos.${k}')"/>${d.photos[k] ? `<button class="btn sm ghost" type="button" onclick="UI.edSet('photos.${k}', null)">Remove</button>` : ''}</div></div>`;
    const many = (k, label) => `<div class="card" style="padding:10px"><b class="small">${label}</b>${(d.photos[k] || []).map((im, i) => `<div style="margin-top:6px">${fig(im)}<button class="btn sm ghost" type="button" onclick="UI.edRemoveArr('photos.${k}', ${i})">Remove</button></div>`).join('')}
      <div class="row" style="margin-top:8px"><label class="btn sm" for="eq-${k}">${ico('camera', 16)} Add photo</label><input id="eq-${k}" class="sr" type="file" accept="image/*" capture="environment" onchange="UI.edPhoto(this,'photos.${k}+')"/></div></div>`;
    shell(`${crumb('#/gear/' + id, 'Gear profile')}<h1>${esc(e.name)}</h1><p class="lead">Your real photos replace the product photos and drawings. ${r ? statusPill(r.status) : ''}</p>
      <div class="grid two">${one('front', 'Front-view photo')}${one('side', 'Side-view photo')}</div>
      <div class="grid two" style="margin-top:12px">${many('setup', 'Correct setup photos')}${many('damage', 'Damage examples (real)')}</div>
      <h2>Manufacturer operating specifications</h2><div class="card"><p class="small muted" style="margin-top:0">Copy these exactly from the label on the item or the maker's manual. Do not estimate.</p>
        ${(d.specs.values || []).map((v, i) => `<div class="row" style="margin-bottom:6px"><input aria-label="Specification name" style="flex:1;padding:10px;border:1.5px solid var(--line);border-radius:10px" value="${esc(v.label)}" oninput="UI.specVal(${i},'label',this.value)" placeholder="e.g. Recommended pressure"/><input aria-label="Specification value" style="flex:1;padding:10px;border:1.5px solid var(--line);border-radius:10px" value="${esc(v.value)}" oninput="UI.specVal(${i},'value',this.value)" placeholder="e.g. 15 PSI"/><button class="btn sm ghost" type="button" onclick="UI.specDel(${i})" aria-label="Remove">${ico('trash', 16)}</button></div>`).join('')}
        <button class="btn sm ghost" type="button" onclick="UI.specAdd()">+ Add specification</button>
        <div class="field" style="margin-top:10px"><label for="spSrc">Source (label, manual page, maker's website)</label><input id="spSrc" value="${esc(d.specs.source || '')}" oninput="UI.specSrc(this.value)"/></div>
        <label class="check"><input type="checkbox" id="spVer" ${d.specs.verified ? 'checked' : ''} onchange="UI.specVer(this.checked)"/> <span>I checked these against the manufacturer's label or manual</span></label></div>
      <div class="row" style="margin-top:14px"><button class="btn ghost" type="button" onclick="UI.eqSave('${id}','draft')">Save draft</button><button class="btn" type="button" onclick="UI.eqSave('${id}','published')">Save & publish</button></div>`, 'o/studio');
  }
  function oSettings() {
    const t = trialTerms(), bi = budgetInfo();
    shell(`<h1>Settings</h1><h2>${bi.len}-day trial terms</h2><div class="card">
      <p class="small muted" style="margin-top:0">Trainees only see these after you tick "Terms approved". Nothing is filled in for you.</p>
      <div class="row"><div class="field" style="flex:1"><label for="tsBasis">Pay basis</label><select id="tsBasis"><option value="">— not set —</option><option value="daily" ${t.payBasis === 'daily' ? 'selected' : ''}>Per day</option><option value="hourly" ${t.payBasis === 'hourly' ? 'selected' : ''}>Per hour</option></select></div>
        <div class="field" style="flex:1"><label for="tsRate">Pay rate (EC$)</label><input id="tsRate" type="number" min="0" step="0.5" value="${t.payRateXCD == null ? '' : esc(t.payRateXCD)}"/></div></div>
      <div class="row"><div class="field" style="flex:1"><label for="tsHours">Paid hours per day</label><input id="tsHours" type="number" min="0" step="0.5" value="${t.paidHoursPerDay == null ? '' : esc(t.paidHoursPerDay)}"/></div>
        <div class="field" style="flex:1"><label for="tsTrain">Training minutes per day (inside paid hours)</label><input id="tsTrain" type="number" min="0" value="${esc(t.trainingMinutesPerDay || 60)}"/></div></div>
      <div class="row"><div class="field" style="flex:1"><label for="tsCom">Commission % (blank = use each person's Team record)</label><input id="tsCom" type="number" min="0" max="100" step="0.5" value="${t.commissionPct == null ? '' : esc(t.commissionPct)}"/></div>
        <div class="field" style="flex:1"><label for="tsBudget">Trial budget (EC$)</label><input id="tsBudget" type="number" min="0" value="${esc(t.budgetXCD || 500)}"/></div></div>
      <div class="field"><label for="tsLen">Trial length (days)</label><input id="tsLen" type="number" min="3" max="30" step="1" value="${esc(bi.len)}"/></div>
      <div class="field"><label for="tsOther">Other trial costs — one per line as "label: amount"</label><textarea id="tsOther" rows="2" placeholder="Staff T-shirt: 30">${esc((t.otherCosts || []).map(c => c.label + ': ' + c.amountXCD).join('\n'))}</textarea></div>
      <div class="field"><label for="tsNote">Note shown to trainees</label><textarea id="tsNote" rows="2">${esc(t.termsNote || '')}</textarea></div>
      <label class="check"><input type="checkbox" id="tsOk" ${t.termsApproved ? 'checked' : ''}/> <span><b>Terms approved</b> — show them to trainees</span></label>
      <button class="btn" type="button" onclick="UI.saveSettings()">Save terms</button></div>
      <h2>Budget planner</h2><div class="card">${bi.perDay == null ? '<p style="margin:0">Set a pay basis and rate to see the plan.</p>' : `<dl class="kv"><dt>Cost per trainee per day</dt><dd>${money(bi.perDay)}</dd><dt>Full ${bi.len}-day trial (one trainee)</dt><dd>${money(bi.perDay * bi.len)}</dd><dt>Other costs</dt><dd>${money(bi.other)}</dd><dt>Planned total</dt><dd style="color:${bi.planned > bi.budget ? 'var(--bad)' : 'var(--good)'}">${money(bi.planned)} of ${money(bi.budget)}</dd><dt>Used so far (all trainees)</dt><dd>${money(bi.spent)}</dd><dt>Left</dt><dd>${money(bi.budget - bi.spent)}</dd></dl>${bi.planned > bi.budget ? '<p class="small" style="color:var(--bad);font-weight:700">The planned trial costs more than the budget.</p>' : ''}`}</div>
      <h2>Offline & system</h2><div class="card"><p style="margin-top:0">Backend: <b>${S.backend === 'ready' ? 'connected' : S.backend === 'missing' ? 'academy update not deployed' : 'unknown'}</b> · Events waiting on this phone: ${store.d.events.filter(e => !e.synced).length}</p>
        <div class="row"><button class="btn ghost sm" type="button" onclick="UI.syncNow()">${ico('sync', 16)} Sync now</button><button class="btn ghost sm" type="button" onclick="UI.offlineSave()">Save all for offline</button><button class="btn ghost sm" type="button" onclick="UI.signOut()">Sign out</button></div></div>`, 'o/settings');
  }

  // ── owner writes ──────────────────────────────────────────────────
  async function ownerSave(id, status, data, extra) {
    const body = Object.assign({ id, status, data }, extra || {});
    if (S.backend === 'ready' && navigator.onLine) {
      const r = await api('academySaveContent', body, 60000);
      if (!r || !r.ok) throw new Error((r && r.error) || 'Save failed');
      S.content[id] = r.record;
      if (r.versions) { S.overview = S.overview || {}; S.overview.versions = S.overview.versions || {}; S.overview.versions[id] = r.versions; }
    } else {
      if (S.backend === 'ready') throw new Error('No signal — try again when you are online.');
      const prev = S.content[id] || {};
      S.content[id] = { id, status, data: data === undefined ? prev.data : data, version: (prev.version || 0) + 1, savedAt: new Date().toISOString(), reviewer: (extra && extra.reviewer) || prev.reviewer || null };
    }
    store.d.cache.content = S.content; store.save();
  }
  function setPath(obj, path, val) {
    const parts = path.split('.'); let o = obj;
    for (let i = 0; i < parts.length - 1; i++) { const k = /^\d+$/.test(parts[i]) ? Number(parts[i]) : parts[i]; o = o[k] = o[k] || {}; }
    const last = parts[parts.length - 1];
    if (last.endsWith('+')) { const k = last.slice(0, -1); o[k] = (o[k] || []).concat([val]); } else o[/^\d+$/.test(last) ? Number(last) : last] = val;
  }
  function modal(html) { $('#modalSheet').innerHTML = html; $('#modal').classList.add('on'); hydrateMedia($('#modalSheet')); const f = $('#modalSheet').querySelector('input,textarea,select,button'); if (f) f.focus(); }
  function closeModal() { $('#modal').classList.remove('on'); $('#modalSheet').innerHTML = ''; }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

  // annotation editor: draw arrows, circles, numbers and lines on a photo
  function annotate(blob) {
    return new Promise(resolve => {
      const url = URL.createObjectURL(blob);
      modal(`<h2 style="margin-top:0">Mark up the photo</h2><p class="small muted">Circle the part, draw an arrow, or add step numbers.</p>
        <div class="tools" id="anTools"><button type="button" class="on" data-t="circle">◯ Circle</button><button type="button" data-t="arrow">➜ Arrow</button><button type="button" data-t="num">① Number</button><button type="button" data-t="pen">✎ Draw</button>
          <button type="button" data-c="#FFC857" style="background:#FFC857;width:38px" aria-label="Yellow"></button><button type="button" data-c="#E53935" style="background:#E53935;width:38px" aria-label="Red"></button><button type="button" data-c="#FFFFFF" style="background:#fff;width:38px" aria-label="White"></button><button type="button" data-undo="1">↶ Undo</button></div>
        <div class="annot"><canvas id="anCv"></canvas></div>
        <div class="field" style="margin-top:12px"><label for="anAlt">Describe the photo (required — read aloud to staff)</label><input id="anAlt" placeholder="e.g. Valve pin turned up, closed, ready to pump"/></div>
        <div class="row"><button class="btn ghost" type="button" id="anCancel">Cancel</button><span class="spacer"></span><button class="btn" type="button" id="anOk">Use this photo</button></div>`);
      const cv = $('#anCv'), ctx = cv.getContext('2d'), img = new Image();
      let tool = 'circle', color = '#FFC857', shapes = [], cur = null, n = 1;
      img.onload = () => { const sc = Math.min(1, 1600 / Math.max(img.width, img.height)); cv.width = img.width * sc; cv.height = img.height * sc; draw(); };
      img.src = url;
      const lw = () => Math.max(4, cv.width / 160);
      function draw() {
        ctx.drawImage(img, 0, 0, cv.width, cv.height);
        shapes.concat(cur ? [cur] : []).forEach(s => {
          ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = lw(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4;
          if (s.t === 'circle') { ctx.beginPath(); ctx.ellipse((s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2, Math.abs(s.x2 - s.x1) / 2 || 1, Math.abs(s.y2 - s.y1) / 2 || 1, 0, 0, 7); ctx.stroke(); }
          if (s.t === 'arrow') { const a = Math.atan2(s.y2 - s.y1, s.x2 - s.x1), h = lw() * 4; ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s.x2, s.y2); ctx.lineTo(s.x2 - h * Math.cos(a - .5), s.y2 - h * Math.sin(a - .5)); ctx.lineTo(s.x2 - h * Math.cos(a + .5), s.y2 - h * Math.sin(a + .5)); ctx.closePath(); ctx.fill(); }
          if (s.t === 'pen') { ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }
          if (s.t === 'num') { const r = lw() * 5; ctx.beginPath(); ctx.arc(s.x1, s.y1, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = s.c === '#FFFFFF' || s.c === '#FFC857' ? '#0B2545' : '#fff'; ctx.font = `800 ${r * 1.2}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(s.n), s.x1, s.y1 + 1); }
          ctx.shadowBlur = 0;
        });
      }
      const pt = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
      cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); const [x, y] = pt(e); if (tool === 'num') { shapes.push({ t: 'num', x1: x, y1: y, n: n++, c: color }); draw(); return; } cur = { t: tool, x1: x, y1: y, x2: x, y2: y, c: color, pts: [[x, y]] }; };
      cv.onpointermove = e => { if (!cur) return; const [x, y] = pt(e); cur.x2 = x; cur.y2 = y; if (cur.t === 'pen') cur.pts.push([x, y]); draw(); };
      cv.onpointerup = () => { if (cur) { shapes.push(cur); cur = null; draw(); } };
      $('#anTools').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { tool = b.dataset.t; [...$('#anTools').children].forEach(x => x.dataset.t && x.classList.toggle('on', x === b)); } if (b.dataset.c) color = b.dataset.c; if (b.dataset.undo) { const s = shapes.pop(); if (s && s.t === 'num') n--; draw(); } };
      $('#anCancel').onclick = () => { URL.revokeObjectURL(url); closeModal(); resolve(null); };
      $('#anOk').onclick = () => {
        const alt = $('#anAlt').value.trim();
        if (alt.length < 6) { toast('Please describe the photo first.'); $('#anAlt').focus(); return; }
        cv.toBlob(b => { URL.revokeObjectURL(url); closeModal(); resolve({ blob: b, alt }); }, 'image/jpeg', 0.92);
      };
    });
  }
  function recordVoice() {
    return new Promise(resolve => {
      if (!navigator.mediaDevices || !window.MediaRecorder) { toast('This phone cannot record audio here.'); resolve(null); return; }
      modal(`<h2 style="margin-top:0">Record voice instruction</h2><p class="small muted">Speak clearly, up to 90 seconds.</p>
        <div style="text-align:center;margin:18px 0"><div id="vrT" style="font-size:40px;font-weight:800;color:var(--navy)">0:00</div></div>
        <div class="row"><button class="btn ghost" type="button" id="vrCancel">Cancel</button><span class="spacer"></span><button class="btn bad" type="button" id="vrGo">${ico('mic', 18)} Start</button></div>`);
      let rec = null, chunks = [], t0 = 0, iv = null, stream = null;
      const stopAll = () => { clearInterval(iv); if (stream) stream.getTracks().forEach(t => t.stop()); };
      $('#vrCancel').onclick = () => { try { rec && rec.state !== 'inactive' && rec.stop(); } catch (e) {} stopAll(); closeModal(); resolve(null); };
      $('#vrGo').onclick = async () => {
        if (rec && rec.state === 'recording') { rec.stop(); return; }
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { toast('Microphone permission was refused.'); return; }
        const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg'].find(m => MediaRecorder.isTypeSupported(m)) || '';
        rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : undefined);
        rec.ondataavailable = e => chunks.push(e.data);
        rec.onstop = () => { stopAll(); closeModal(); resolve(new Blob(chunks, { type: (rec.mimeType || 'audio/webm').split(';')[0] })); };
        rec.start(); t0 = Date.now(); $('#vrGo').innerHTML = '■ Stop';
        iv = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); $('#vrT').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); if (s >= 90) rec.stop(); }, 250);
      };
    });
  }

  // ── public UI handlers ────────────────────────────────────────────
  let zoomLevel = 1;
  const UI = window.UI = {
    toast,
    setLoginRole(r) { S.loginRole = r; S.pin = ''; viewSignIn(); },
    ceoSubmit() { const el = document.getElementById('ceoPass'); S.pin = el ? el.value : ''; if (S.pin) checkPin(); },
    pin(d) { if (d === 'clr') S.pin = ''; else if (d === 'del') S.pin = S.pin.slice(0, -1); else if (S.pin.length < 4) S.pin += d; viewSignIn(); if (S.pin.length === 4) checkPin(); },
    offline() { S.role = 'staff'; S.token = null; route(); },
    signOut() { try { localStorage.removeItem(STAFF_SESSION_KEY); sessionStorage.removeItem(OWNER_KEY); } catch (e) {} S.role = null; S.token = null; S.expired = false; location.hash = ''; route(); },
    switchTrainee() { S.trainee = null; store.d.trainee = null; store.save(); route(); },
    pickTrainee(id) {
      if (id) { const r = S.roster.find(x => x.id === id); S.trainee = { id: r.id, name: r.name }; }
      else { const n = ($('#whoName').value || '').trim(); if (n.length < 2) { toast('Type your name'); return; } S.trainee = { id: 'name-' + n.toLowerCase().replace(/[^a-z0-9]+/g, '-'), name: n }; }
      store.d.trainee = S.trainee; store.save(); location.hash = '#/home'; route(); sync();
    },
    syncNow() { if (S.expired) { UI.signOut(); return; } if (!navigator.onLine) { toast('No signal. Progress is safe on this phone.'); return; } sync(true); toast('Syncing…'); },
    offlineSave: downloadAllForOffline,
    zoom(src, alt) { zoomLevel = 1; const i = $('#lbImg'); i.src = src; i.alt = alt || ''; $('#lbCap').textContent = alt || ''; i.style.transform = ''; i.style.width = Math.min(window.innerWidth, 1200) + 'px'; $('#lightbox').classList.add('on'); },
    async zoomMedia(id, alt) { const u = await mediaUrl(id); if (u) UI.zoom(u, alt); },
    zoomBy(d) { zoomLevel = Math.max(1, Math.min(4, zoomLevel + d * 0.5)); $('#lbImg').style.width = Math.min(window.innerWidth, 1200) * zoomLevel + 'px'; },
    closeLightbox() { $('#lightbox').classList.remove('on'); },
    say(btn, text, voice) { narrate(btn, text, voice); },
    listenAll(btn, id) {
      const l = lessonById(id); if (!l) return;
      const parts = [{ t: l.title + '. ' + l.objective }].concat((l.steps || []).map((s, i) => ({ t: 'Step ' + (i + 1) + '. ' + s.t + '. ' + s.c + (s.warn ? ' Important: ' + s.warn : ''), v: s.voice })), (l.safetyNotes || []).length ? [{ t: 'Safety notes. ' + l.safetyNotes.join('. ') }] : []);
      if (speakingBtn === btn) { stopNarration(); return; }
      let k = 0; const next = () => { if (k >= parts.length || speakingBtn !== btn && k > 0) { stopNarration(); return; } const p = parts[k++]; const el = document.getElementById('step-' + (k - 2)); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); narrate(btn, p.t, p.v, next); };
      stopNarration(); speakingBtn = btn; next();
    },
    async loadVideo(btn) { const v = btn.parentElement.parentElement.querySelector('video') || btn.parentElement.querySelector('video'); if (!v) return; btn.disabled = true; btn.textContent = 'Loading…'; const u = await mediaUrl(v.dataset.media); if (u) { v.src = u; btn.remove(); } else { btn.disabled = false; btn.textContent = 'Needs signal — try again'; } },
    loadYT(btn) { const w = btn.parentElement, id = w.dataset.yt; w.innerHTML = `<iframe title="Training video" style="width:100%;aspect-ratio:16/9;border:0" src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`; },
    // quiz
    answer(k) {
      const l = lessonById(QZ.id), q = l.quiz[QZ.i]; if (QZ.answered) return;
      document.querySelectorAll('.opt,.imgopt').forEach(b => { b.disabled = true; const kk = Number(b.dataset.k); if (kk === q.answer) b.classList.add('right'); else if (kk === k) b.classList.add('wrong'); });
      QZ.answers.push(k); quizFeedback(k === q.answer, q, l);
    },
    seqPick(t) { const sq = QZ.seq; sq.picked.push(t); const l = lessonById(QZ.id), q = l.quiz[QZ.i]; if (sq.picked.length === q.items.length) { QZ.answered = true; viewQuiz(QZ.id); const ok = sq.picked.every((x, i) => x === q.items[i]); QZ.answered = false; quizFeedback(ok, ok ? q : Object.assign({}, q, { explain: 'Right order: ' + q.items.join(' → ') + '. ' + q.explain }), l); document.querySelectorAll('.seqdone .seqitem').forEach((el, i) => { el.style.borderColor = sq.picked[i] === q.items[i] ? 'var(--good)' : 'var(--bad)'; }); } else viewQuiz(QZ.id); },
    seqUndo() { QZ.seq.picked.pop(); viewQuiz(QZ.id); },
    nextQ() { QZ.i++; QZ.answered = false; QZ.seq = null; viewQuiz(QZ.id); window.scrollTo(0, 0); },
    retryQuiz(id) { QZ = null; location.hash = '#/quiz/' + id; viewQuiz(id); },
    // roleplay
    rpPick(k) { const rp = A.roleplays[RP.id], n = rp.nodes[RP.node], c = n.choices[k]; RP.log.push({ say: n.say, pick: c.t, fb: c.fb, score: c.score }); RP.score += c.score; RP.max += 2; RP.node = c.next; viewRoleplay(RP.id); },
    rpRestart() { RP = null; route(); },
    // lessons
    complete(id) { addEvent('lesson_complete', { lessonId: id }); toast('Lesson complete ✓'); route._keep = location.hash; route(); },
    practical(id) {
      const l = lessonById(id);
      modal(`<h2 style="margin-top:0">Practical check — ${esc(l.title)}</h2><p class="small muted">For the supervisor. Tick only what you saw ${esc(S.trainee.name)} do correctly.</p>
        ${l.practical.map((x, i) => `<label class="check"><input type="checkbox" class="pc"/> <span>${esc(x)}</span></label>`).join('')}
        <div class="field"><label for="pcWho">Supervisor name</label><input id="pcWho" autocomplete="name"/></div>
        <div class="field"><label for="pcNote">Notes (optional)</label><textarea id="pcNote" rows="2"></textarea></div>
        ${S.backend === 'ready' ? `<label class="btn ghost sm" for="pcPhoto">${ico('camera', 16)} Add an evidence photo (optional)</label><input id="pcPhoto" type="file" accept="image/*" capture="environment" class="sr" onchange="this.previousElementSibling.textContent='Photo added ✓'"/>` : ''}
        <div class="row" style="margin-top:12px"><button class="btn ghost" type="button" onclick="UI.closeModal()">Cancel</button><span class="spacer"></span><button class="btn good" type="button" onclick="UI.savePractical('${id}')">Record check</button></div>`);
    },
    async savePractical(id) {
      const items = [...document.querySelectorAll('.pc')].map(c => c.checked), who = ($('#pcWho').value || '').trim();
      if (!items.every(Boolean)) { toast('Every item must be shown correctly before recording the check.'); return; }
      if (who.length < 2) { toast('Supervisor name is required.'); return; }
      if (who.toLowerCase() === (S.trainee.name || '').toLowerCase()) { toast('The trainee cannot check themselves.'); return; }
      let evidence = null; const f = $('#pcPhoto') && $('#pcPhoto').files[0];
      if (f) { try { const b = await compressImage(f, 1280, 0.75); const r = await api('academyUploadEvidence', { mime: b.type, data: await blobToB64(b), staffId: S.trainee.id }, 120000); if (r && r.ok) { evidence = r.mediaId; await mediaDB.put(r.mediaId, b); } } catch (e) { toast('Photo not sent — check saved without it.'); } }
      addEvent('practical_check', { lessonId: id, detail: { supervisor: who, items, note: ($('#pcNote').value || '').trim(), evidence } });
      closeModal(); toast('Practical check recorded ✓'); route._keep = location.hash; route();
    },
    closeModal,
    walkDone(id) { if (S.role !== 'owner') addEvent('walk_complete', { detail: { walk: id } }); toast('Walkthrough done ✓'); location.hash = '#/walk'; },
    // gear
    gearSearch(v) { gearFilter.q = v; const pos = $('#gq').selectionStart; viewGear(); const i = $('#gq'); i.focus(); try { i.setSelectionRange(pos, pos); } catch (e) {} hydrateMedia(app()); },
    gearGroup(g) { gearFilter.g = g; viewGear(); hydrateMedia(app()); },
    // sandbox
    sbxReset() { sessionStorage.removeItem(SBX_KEY); route(); },
    sbxShift() { const all = [...document.querySelectorAll('.sb-c')].every(c => c.checked), w = $('#sbWind').value; if (!all) return toast('Tick every check first.'); if (w !== 'caution') return toast(w === 'go' ? '31 km/h is above our 28 km/h caution level — not a normal day.' : w === 'stop' ? 'Not yet unsafe (37 km/h). Caution: brief extra and watch closely.' : 'Choose the weather call.', 4200); sbxDone('shift'); },
    sbxGear() { const v = Number($('#sbQ').value); if (v === 3) sbxDone('gear'); else toast('Look again: PB-5 is in maintenance and cannot go out. Answer: 3.', 4200); },
    sbxTotal() { const P = A.sandbox.prices, it = $('#sbItem'); if (!it) return; const p = P[it.value][$('#sbDur').value]; const q = Math.max(1, Number($('#sbQty').value) || 1); $('#sbTot').textContent = p == null ? 'Not offered for this duration' : money(p * q); },
    sbxCreate() {
      const P = A.sandbox.prices, k = $('#sbItem').value, dur = $('#sbDur').value, p = P[k][dur], q = Math.max(1, Number($('#sbQty').value) || 1), beach = $('#sbBeach').value, g = A.sandbox.guests[Number($('#sbGuest').value)];
      if (p == null) return toast('That item is not offered for this duration — pick another.');
      if (!beach) return toast('Choose the beach.');
      const s = sbx(); s.bookings.push({ ref: 'SBX-' + Math.random().toString(36).slice(2, 6).toUpperCase(), guest: g.name, group: g.group, type: k, item: P[k].name, qty: q, dur: (A.sandbox.durations.find(d => d.key === dur) || {}).label, total: p * q, beach, status: 'pending' }); s.assigned = []; s.sig = false; sbxSave(s);
      toast('Demo booking ' + s.bookings[s.bookings.length - 1].ref + ' created (Pending)'); sbxDone('create');
    },
    sbxChat(k) { const r = A.sandbox.chat.replies[k]; $('#sbFb').innerHTML = `<div class="explain ${r.ok ? 'ok' : 'no'}">${r.ok ? '✓ ' : '✗ '}${esc(r.fb)}</div>`; if (r.ok) setTimeout(() => sbxDone('chat'), 1400); },
    sbxPay() {
      const s = sbx(), b = sbxBooking(s), m = $('#sbMethod').value, given = Number($('#sbGiven').value), ch = Number($('#sbChange').value);
      if (m === 'card') { $('#sbFb').innerHTML = '<div class="explain no">✗ Never take card numbers. Card payments are arranged by Delroy on WhatsApp.</div>'; return; }
      if (!m) return toast('Choose the method.');
      if (m === 'cash' && Math.abs(ch - (given - b.total)) > 0.001) { $('#sbFb').innerHTML = `<div class="explain no">✗ Check the change: ${money(given)} − ${money(b.total)} = ${money(given - b.total)}.</div>`; return; }
      s.payments.push({ ref: b.ref, method: m, amount: b.total }); sbxSave(s);
      $('#sbFb').innerHTML = `<div class="explain ok">✓ Recorded. In real life, message Delroy now: "${esc(b.ref)} · ${money(b.total)} · ${m}". He records it in admin.</div>`; setTimeout(() => sbxDone('payment'), 2200);
    },
    sbxSigClear() { const c = $('#sbSig'); c && c._clear(); },
    sbxWaiver() { const c = $('#sbSig'); if (!$('#sbAgree').checked || !$('#sbAdult').checked) return toast('Both boxes must be ticked.'); if (!c || c._len() < 40) return toast('The guest needs to sign in the box.'); const s = sbx(); s.sig = true; sbxSave(s); sbxDone('waiver'); },
    sbxAssign() {
      const s = sbx(), b = sbxBooking(s), picked = [...document.querySelectorAll('.sb-a:checked')].map(c => c.value), inv = A.sandbox.inventory;
      const items = picked.map(c => inv.find(i => i.code === c));
      if (items.some(i => i.status === 'maintenance')) { $('#sbFb').innerHTML = '<div class="explain no">✗ You picked an item in maintenance. It cannot go out.</div>'; return; }
      const nGear = items.filter(i => i.type === b.type).length, nPfd = items.filter(i => i.type === 'PFD').length, other = items.filter(i => i.type !== b.type && i.type !== 'PFD').length;
      if (nGear !== b.qty || nPfd < b.group || other) { $('#sbFb').innerHTML = `<div class="explain no">✗ Needed: ${b.qty}× ${esc(b.item)} and ${b.group} life jackets, nothing else. You picked ${nGear} and ${nPfd}${other ? ' plus other items' : ''}.</div>`; return; }
      s.assigned = picked; sbxSave(s); sbxDone('assign');
    },
    sbxPhoto(inp) { const f = inp.files[0]; if (!f) return; const u = URL.createObjectURL(f); const i = $('#sbPrev'); i.src = u; i.style.display = 'block'; const s = sbx(); s.photo = true; sbxSave(s); },
    sbxProof() { const s = sbx(); if (!s.photo) return toast('Take the delivery photo first.'); if (![...document.querySelectorAll('.sb-p')].every(c => c.checked)) return toast('Every line of the delivery record must be done.'); const b = sbxBooking(s); b.status = 'delivering'; sbxSave(s); sbxDone('proof'); },
    sbxClose() { if (![...document.querySelectorAll('.sb-r')].every(c => c.checked)) return toast('Count and check every item before closing.'); const d = $('#sbDmg').value; if (!d) return toast('Say whether there was damage.'); const s = sbx(), b = sbxBooking(s); b.status = 'done'; s.damage = d === 'yes'; sbxSave(s); sbxDone('close'); },
    sbxReport() { if (!$('#sbRepOk').checked) return toast('Check every line first.'); sbxDone('report'); },
    sbxCommission(ans) { const v = Number($('#sbCom').value); if (Math.abs(v - ans) < 0.01) { $('#sbFb').innerHTML = `<div class="explain ok">✓ Right: total sales × rate = ${money(ans)}.</div>`; setTimeout(() => sbxDone('commission'), 1600); } else $('#sbFb').innerHTML = `<div class="explain no">✗ Add the three sales, then multiply by the rate. Answer: ${money(ans)}.</div>`; },
    // tools
    cashCalc() {
      const c = store.d.cashDraft = store.d.cashDraft || {};
      document.querySelectorAll('[data-d]').forEach(i => { const d = Number(i.dataset.d); c['d' + d] = i.value; const el = $('#cv' + String(d).replace('.', '_')); if (el) el.textContent = i.value ? money(Number(i.value) * d) : '—'; });
      ['usd', 'float', 'book'].forEach(k => { const el = $('#c' + k[0].toUpperCase() + k.slice(1)); if (el) c[k] = el.value; });
      store.save();
      const r = cashResult(), out = $('#cOut'); if (!out) return;
      out.innerHTML = `<dl class="kv"><dt>EC$ counted</dt><dd>${money(r.ec)}</dd><dt>US$ (×2.70)</dt><dd>${money(r.usd * 2.7)}</dd><dt>Total counted</dt><dd>${money(r.total)}</dd><dt>Minus float</dt><dd>${money(r.float)}</dd><dt>Cash bookings</dt><dd>${money(r.book)}</dd>
        <dt>Difference</dt><dd style="color:${r.diff === 0 ? 'var(--good)' : 'var(--bad)'}">${r.diff === 0 ? 'Matches ✓' : (r.diff > 0 ? 'Over ' : 'Short ') + money(Math.abs(r.diff))}</dd></dl>${r.diff !== 0 && r.any ? '<p class="small" style="margin-bottom:0;font-weight:700">Report the exact difference. Never cover a shortfall yourself.</p>' : ''}`;
    },
    cashClear() { store.d.cashDraft = {}; store.save(); route(); },
    shiftSave() { const d = store.d.shiftDraft = store.d.shiftDraft || {}; document.querySelectorAll('.sh-c').forEach(c => { d['c' + c.dataset.k] = c.checked; }); d.done = $('#shDone').value; d.dmg = $('#shDmg').value; d.note = $('#shNote').value; d.date = todayStr(); store.save(); },
    sendShift() {
      UI.shiftSave(); const d = store.d.shiftDraft, r = cashResult();
      const checks = ['Bookings up to date', 'Gear back, rinsed, in shade', 'Faults reported', 'Phone + walkies charging'];
      const lines = ['🧾 End of shift — ' + (S.trainee ? S.trainee.name : '') + ' — ' + new Date().toLocaleDateString(),
        ...checks.map((c, k) => (d['c' + k] ? '✅ ' : '❌ ') + c), 'Bookings done: ' + (d.done || 'none'),
        'Cash: ' + (r.any ? `counted ${money(r.total)} (EC ${money(r.ec)}${r.usd ? ' + US$' + r.usd : ''}), float ${money(r.float)}, cash bookings ${money(r.book)} → ${r.diff === 0 ? 'matches' : (r.diff > 0 ? 'OVER ' : 'SHORT ') + money(Math.abs(r.diff))}` : 'not counted'),
        'Damage/faults: ' + (d.dmg || 'none'), d.note ? 'Notes: ' + d.note : ''].filter(Boolean);
      if (S.role !== 'owner') addEvent('shift_report', { detail: { date: todayStr(), cashDiff: r.any ? r.diff : null, checks: checks.map((c, k) => !!d['c' + k]) } });
      window.open('https://wa.me/17844963447?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    },
    // owner
    signoff(staffId, lessonId) {
      const l = lessonById(lessonId), p = lessonProgress(l, eventsFor(staffId));
      modal(`<h2 style="margin-top:0">Sign off: ${esc(l.title)}</h2><p><b>${esc(staffName(staffId))}</b> · quiz best ${p.best}% · practical checked by ${esc(p.practical && p.practical.detail && p.practical.detail.supervisor || '—')}</p>
        ${l.safety ? '<div class="banner warn">Approving clears this person to do this safety duty without a supervisor. Internal clearance only — not a professional qualification.</div>' : ''}
        <div class="field"><label for="soNote">Note to the trainee</label><textarea id="soNote" rows="2"></textarea></div>
        <div class="row"><button class="btn bad" type="button" onclick="UI.doSignoff('${esc(staffId)}','${lessonId}','rejected')">Redo needed</button><span class="spacer"></span><button class="btn good" type="button" onclick="UI.doSignoff('${esc(staffId)}','${lessonId}','approved')">Approve sign-off</button></div>`);
    },
    doSignoff(staffId, lessonId, decision) { addEvent('owner_signoff', { staffId, staffName: staffName(staffId), lessonId, decision, detail: { decision, note: ($('#soNote').value || '').trim() } }); closeModal(); toast(decision === 'approved' ? 'Signed off ✓' : 'Sent back for redo'); route(); },
    logMistake(staffId) {
      modal(`<h2 style="margin-top:0">Log an operational mistake</h2><div class="field"><label for="mkArea">Area</label><select id="mkArea">${['Safety', 'Equipment care', 'Bookings', 'Payments & cash', 'Customer service', 'Delivery & collection', 'Reporting', 'Punctuality', 'Other'].map(a => `<option>${a}</option>`).join('')}</select></div>
        <div class="field"><label for="mkText">What happened (facts only)</label><textarea id="mkText" rows="3"></textarea></div>
        <div class="row"><button class="btn ghost" type="button" onclick="UI.closeModal()">Cancel</button><span class="spacer"></span><button class="btn" type="button" onclick="UI.saveMistake('${esc(staffId)}')">Save</button></div>`);
    },
    saveMistake(staffId) { const t = ($('#mkText').value || '').trim(); if (t.length < 4) return toast('Describe what happened.'); addEvent('mistake', { staffId, staffName: staffName(staffId), detail: { area: $('#mkArea').value, text: t } }); closeModal(); route(); },
    async saveTrainee(staffId) {
      const st = S.settings.trainees = S.settings.trainees || {};
      st[staffId] = { start: $('#tStart').value, status: $('#tStatus').value, note: $('#tNote').value, name: staffName(staffId) };
      try { await saveSettingsRemote(); toast('Saved ✓'); route(); } catch (e) { toast(e.message); }
    },
    async saveSettings() {
      const n = v => v === '' ? null : Number(v);
      const len = Number($('#tsLen').value);
      if (!Number.isInteger(len) || len < 3 || len > 30) return toast('Trial length must be a whole number from 3 to 30 days.');
      const other = ($('#tsOther').value || '').split('\n').map(x => x.split(':')).filter(x => x[0].trim() && x.length > 1).map(x => ({ label: x[0].trim(), amountXCD: Number(x.slice(1).join(':')) || 0 }));
      S.settings.trial = Object.assign({}, S.settings.trial || {}, { payBasis: $('#tsBasis').value, payRateXCD: n($('#tsRate').value), paidHoursPerDay: n($('#tsHours').value), trainingMinutesPerDay: n($('#tsTrain').value) || 60,
        commissionPct: n($('#tsCom').value), budgetXCD: n($('#tsBudget').value) || 500, otherCosts: other, termsNote: $('#tsNote').value, termsApproved: $('#tsOk').checked, lengthDays: len });
      if (S.settings.trial.termsApproved && (!S.settings.trial.payBasis || S.settings.trial.payRateXCD == null)) { toast('Set the pay basis and rate before approving the terms.'); S.settings.trial.termsApproved = false; return; }
      try { await saveSettingsRemote(); toast('Terms saved ✓'); route(); } catch (e) { toast(e.message); }
    },
    statusDialog(id) {
      const isVid = id.indexOf('V-') === 0, item = isVid ? videos().find(v => v.id === id) : lessonById(id);
      const safety = !!item.safety;
      modal(`<h2 style="margin-top:0">${esc(item.title)}</h2><p>Current status: ${statusPill(item.status)}</p>
        <div class="field"><label for="sdS">New status</label><select id="sdS" onchange="document.getElementById('sdRev').style.display=(['approved','published'].includes(this.value)&&${safety})?'block':'none'">${Object.keys(STATUS).map(s => `<option value="${s}" ${s === item.status ? 'selected' : ''}>${STATUS[s][0]}</option>`).join('')}</select></div>
        <div id="sdRev" style="display:${safety && ['approved', 'published'].includes(item.status) ? 'block' : 'none'}"><div class="banner warn">Safety-critical: record the qualified person who reviewed this against manufacturer instructions and safe practice.</div>
          <div class="field"><label for="sdName">Reviewer name</label><input id="sdName" value="${esc(item.reviewer && item.reviewer.name || '')}"/></div>
          <div class="field"><label for="sdQual">Qualification (e.g. ISA SUP instructor, lifeguard, first-aid instructor)</label><input id="sdQual" value="${esc(item.reviewer && item.reviewer.qualification || '')}"/></div>
          <div class="field"><label for="sdDate">Review date</label><input id="sdDate" type="date" value="${esc(item.reviewer && item.reviewer.date || todayStr())}"/></div></div>
        <div class="field"><label for="sdNote">Note</label><input id="sdNote"/></div>
        <p class="small muted">Trainees only see Published items. Publishing needs Approved first.</p>
        <div class="row"><button class="btn ghost" type="button" onclick="UI.closeModal()">Cancel</button><span class="spacer"></span><button class="btn" type="button" onclick="UI.setStatus('${id}')">Save status</button></div>`);
    },
    async setStatus(id) {
      const isVid = id.indexOf('V-') === 0, item = isVid ? videos().find(v => v.id === id) : lessonById(id);
      const s = $('#sdS').value; let reviewer = item.reviewer || null;
      if (item.safety && ['approved', 'published'].includes(s)) {
        reviewer = { name: $('#sdName').value.trim(), qualification: $('#sdQual').value.trim(), date: $('#sdDate').value };
        if (reviewer.name.length < 2 || reviewer.qualification.length < 2) return toast('Reviewer name and qualification are required for safety content.');
      }
      if (s === 'published' && !['approved', 'published'].includes(item.status)) return toast('Approve it first, then publish.');
      try { await ownerSave(id, s, undefined, { reviewer, note: $('#sdNote').value, statusOnly: true }); closeModal(); toast('Status saved ✓'); route(); } catch (e) { toast(e.message); }
    },
    async bulkApprove() {
      const targets = lessons().filter(l => !l.safety && l.status === 'awaiting_owner');
      if (!targets.length) return toast('Nothing to approve.');
      if (!confirm('Approve and publish ' + targets.length + ' non-safety lessons? Trainees will see them straight away. Safety lessons are not included.')) return;
      try { for (const l of targets) { await ownerSave(l.id, 'approved', undefined, { statusOnly: true, note: 'Bulk approved' }); await ownerSave(l.id, 'published', undefined, { statusOnly: true, note: 'Bulk published' }); } toast(targets.length + ' lessons published ✓'); route(); } catch (e) { toast(e.message); }
    },
    async restoreVersion(id, version) { try { const r = await api('academyRestore', { id, version }); if (!r || !r.ok) throw new Error((r && r.error) || 'Restore failed'); S.content[id] = r.record; toast('Restored as a new draft ✓'); location.hash = '#/o/content'; } catch (e) { toast(e.message); } },
    // editor
    edVal(k, v) { ED.data[k] = v; ED.dirty = true; },
    edStep(i, k, v, rerender) { if (v == null || v === '') delete ED.data.steps[i][k]; else ED.data.steps[i][k] = v; ED.dirty = true; if (rerender) { route._keep = location.hash; route(); } },
    edLines(k, v) { ED.data[k] = v.split('\n').map(x => x.trim()).filter(Boolean); ED.dirty = true; },
    edAdd() { ED.data.steps.push({ t: '', c: '' }); route._keep = location.hash; route(); },
    edDel(i) { if (!confirm('Delete step ' + (i + 1) + '?')) return; ED.data.steps.splice(i, 1); route._keep = location.hash; route(); },
    edMove(i, d) { const s = ED.data.steps, j = i + d; [s[i], s[j]] = [s[j], s[i]]; route._keep = location.hash; route(); },
    edSet(path, v) { setPath(ED.data, path, v); route._keep = location.hash; route(); },
    edRemoveArr(path, i) { const parts = path.split('.'); let o = ED.data; parts.slice(0, -1).forEach(p => o = o[p]); o[parts[parts.length - 1]].splice(i, 1); route._keep = location.hash; route(); },
    async edPhoto(inp, path) {
      const f = inp.files[0]; inp.value = ''; if (!f) return;
      const pre = await compressImage(f, 1800, 0.9); const a = await annotate(pre); if (!a) return;
      toast('Uploading photo…', 8000);
      try {
        const lg = await compressImage(a.blob, 1280, 0.78), sm = await compressImage(a.blob, 560, 0.74);
        const id1 = await uploadMedia(lg, 'image', { alt: a.alt }), id2 = await uploadMedia(sm, 'image', { alt: a.alt });
        setPath(ED.data, path, { media: id1, mediaSm: id2, alt: a.alt, kind: 'owner' }); toast('Photo added ✓'); route._keep = location.hash; route();
      } catch (e) { toast('Upload failed: ' + e.message, 4000); }
    },
    async recordVoice(i) { const b = await recordVoice(); if (!b) return; toast('Saving voice note…', 6000); try { const id = await uploadMedia(b, 'audio', {}); ED.data.steps[i].voice = id; toast('Voice instruction saved ✓'); route._keep = location.hash; route(); } catch (e) { toast('Upload failed: ' + e.message); } },
    async edClip(inp, i) { const f = inp.files[0]; inp.value = ''; if (!f) return; if (f.size > 25 * 1048576) return toast('That clip is over 25 MB. Record a shorter one.', 4000); toast('Uploading clip… keep this screen open', 20000); try { const id = await uploadMedia(f, 'video', {}); ED.data.steps[i].video = id; toast('Clip added ✓'); route._keep = location.hash; route(); } catch (e) { toast('Upload failed: ' + e.message); } },
    async edSave(status) {
      const d = ED.data; if (!d.title || d.title.trim().length < 3) return toast('Give the lesson a title.');
      if ((d.steps || []).some(s => !s.t || !s.c)) return toast('Every step needs a title and a caption.');
      if ((d.steps || []).some(s => s.img && s.img.media && !s.img.alt)) return toast('Every photo needs a description.');
      let id = ED.id; if (id === 'new') { id = 'C-' + Date.now().toString(36).toUpperCase(); d.custom = true; d.num = 26 + Object.keys(S.content).filter(k => k.indexOf('C-') === 0).length; }
      if (d.safety && status === 'awaiting_owner') status = 'awaiting_safety';
      try { await ownerSave(id, status, d, { note: ($('#edNote') && $('#edNote').value) || '' }); ED = null; toast('Saved ✓'); location.hash = '#/o/content'; } catch (e) { toast(e.message, 4000); }
    },
    _vFile: null,
    vPick(inp) { const f = inp.files[0]; if (!f) return; if (f.size > 25 * 1048576) { toast('Over 25 MB — record a shorter clip.', 4000); inp.value = ''; return; } UI._vFile = f; $('#vFileInfo').textContent = 'Selected: ' + f.name + ' (' + (f.size / 1048576).toFixed(1) + ' MB)'; },
    async vSave(id) {
      const title = $('#vTitle').value.trim(), summary = $('#vSum').value.trim(), url = $('#vUrl').value.trim();
      if (title.length < 3) return toast('Add a title.'); if (summary.length < 10) return toast('The written summary is required.');
      const prev = id !== 'new' ? videos().find(v => v.id === id) : null;
      let source = prev ? prev.source : null, sizeMB = prev ? prev.sizeMB : null;
      if (UI._vFile) { toast('Uploading video… keep this screen open', 60000); try { source = { kind: 'upload', media: await uploadMedia(UI._vFile, 'video', { alt: title }) }; sizeMB = +(UI._vFile.size / 1048576).toFixed(1); } catch (e) { return toast('Upload failed: ' + e.message, 5000); } UI._vFile = null; }
      else if (url) { if (!/^https:\/\/[^\s]+\.[^\s]+/.test(url)) return toast('Paste a full https:// link.'); source = { kind: 'link', url }; }
      if (!source) return toast('Upload a video or paste an approved link.');
      const safety = $('#vSafe').checked;
      const data = { title, category: $('#vCat').value, lessonId: $('#vLesson').value, summary, captions: $('#vCap').value, source, sizeMB, safety };
      try { await ownerSave(id === 'new' ? 'V-' + Date.now().toString(36).toUpperCase() : id, safety ? 'awaiting_safety' : 'awaiting_owner', data, { note: prev ? 'Edited' : 'Added' }); toast('Video saved — approve it in Content ✓', 3500); location.hash = '#/o/content'; } catch (e) { toast(e.message); }
    },
    specVal(i, k, v) { ED.data.specs.values[i][k] = v; },
    specAdd() { ED.data.specs.values.push({ label: '', value: '' }); route._keep = location.hash; route(); },
    specDel(i) { ED.data.specs.values.splice(i, 1); route._keep = location.hash; route(); },
    specSrc(v) { ED.data.specs.source = v; },
    specVer(v) { ED.data.specs.verified = v; if (v) ED.data.specs.verifiedAt = new Date().toISOString(); },
    async eqSave(id, status) {
      const d = ED.data; d.specs.values = (d.specs.values || []).filter(v => v.label.trim() && v.value.trim());
      if (d.specs.verified && !d.specs.values.length) return toast('Add at least one specification, or untick verified.');
      if (d.specs.verified && (d.specs.source || '').trim().length < 3) return toast('Say where the specifications come from.');
      try { await ownerSave('EQ-' + id, status, d, { note: 'Equipment photos/specs' }); ED = null; toast('Saved ✓'); location.hash = '#/gear/' + id; } catch (e) { toast(e.message); }
    },
  };
  async function saveSettingsRemote() {
    if (S.backend === 'ready') {
      if (!navigator.onLine) throw new Error('No signal — try again when you are online.');
      const r = await api('academySaveSettings', { settings: S.settings });
      if (!r || !r.ok) throw new Error((r && r.error) || 'Save failed');
      S.settings = r.settings;
    }
    store.d.cache.settings = S.settings; store.save();
  }

  // ── boot ──────────────────────────────────────────────────────────
  (function boot() {
    try { const o = JSON.parse(sessionStorage.getItem(OWNER_KEY) || 'null'); if (o && o.token && o.until > Date.now()) { enter('owner', o.token); return; } } catch (e) {}
    try { const s = JSON.parse(localStorage.getItem(STAFF_SESSION_KEY) || 'null'); if (s && s.token && s.until > Date.now()) { enter('staff', s.token); return; } } catch (e) {}
    route();
  })();
  window.__academy = { S, store, lessons, lessonProgress, eventsFor, trialInfo, planFor, budgetInfo, sbx };
})();
