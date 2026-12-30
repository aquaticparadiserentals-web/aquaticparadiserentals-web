/* Gear scanner. Scan the label on a board, float or rod to send it out, bring
   it back or mark it for repair. Statuses live in the same INVENTORY sheet as
   CEO Console → Fleet.
   Labels hold a link (…/gear-scan.html?g=PB-1), so a normal phone camera opens
   this page too. Anyone who isn't signed in sees only "found our gear?".
   Two backends: the newer one has gearList/gearScan (staff PIN allowed, scans
   logged). Until it is deployed, the CEO sign-in uses the older actions.
   Unknown POST actions fall through to saveBooking() there, so always check
   the public gearInfo GET first and never post a new action blindly. */
(function () {
  'use strict';
  var API = window.APR_GEAR_API || 'https://script.google.com/macros/s/AKfycbzr1KHela518-pgQ3dJyvv77tm9z2JWo_TTovRNys6RwYNBIUfdyJKxGF_ETzNk9m47Ww/exec';
  var SITE = 'https://aquaticparadiserental.vacations';
  var STAFF_KEY = 'apr_staff_token'; // shared with the field app
  var NAME_KEY = 'apr_gear_name';
  var TYPES = [
    ['paddle-board', 'Paddle board', 'PB-'], ['snorkel-set', 'Snorkel set', 'SK-'], ['floater', 'Float or tube', 'FL-'],
    ['lounge-chair', 'Floating lounge chair', 'LC-'], ['life-jacket-adult', 'Life jacket, adult', 'LJ-A'], ['life-jacket-kid', 'Life jacket, child', 'LJ-K'],
    ['beach-chair', 'Beach chair', 'BC-'], ['fishing-rod', 'Fishing rod', 'FR-'], ['cooler-bag', 'Cooler bag', 'CB-'],
    ['beach-game', 'Beach game', 'BG-'], ['kayak', 'Kayak', 'KY-']
  ];
  var STATUS = { 'available': 'Ready to rent', 'in-use': 'Out', 'maintenance': 'In repair' };

  var token = null, role = null, newBackend = null, items = [], wanted = null, stream = null, busy = false;
  var app = document.getElementById('app'), outBtn = document.getElementById('outBtn');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  // PB-01, pb 1 and PB-1 are the same label.
  function norm(c) {
    var m = /^([A-Z]+-?[A-Z]*?)-?0*(\d+)$/.exec(String(c || '').toUpperCase().replace(/[\s_]+/g, ''));
    return m ? m[1].replace(/-/g, '') + m[2] : String(c || '').toUpperCase().trim();
  }
  // What a label says → a gear code, or '' when it isn't one of ours.
  function readLabel(text) {
    text = String(text || '').trim();
    if (/^https?:/i.test(text)) {
      try {
        var u = new URL(text);
        if (u.origin !== SITE && u.origin !== location.origin) return '';
        return u.searchParams.get('g') || '';
      } catch (e) { return ''; }
    }
    return /^[A-Za-z]{2}[A-Za-z\- ]{0,3}\d{1,4}$/.test(text) ? text : '';
  }
  function find(code) { var n = norm(code); return items.filter(function (i) { return norm(i.label) === n; })[0]; }
  function typeName(cat) { var t = TYPES.filter(function (x) { return x[0] === cat; })[0]; return t ? t[1] : cat; }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? '' : d.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/St_Vincent' }); }

  function post(body) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 20000);
    return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), signal: c.signal })
      .then(function (r) { return r.json(); })
      .catch(function () { return { ok: false, error: 'Offline' }; })
      .then(function (r) { clearTimeout(t); return r || { ok: false, error: 'No answer' }; });
  }
  function why(r) { return r.error === 'Offline' ? 'No signal. NOT saved. Move to where you have signal and try again.' : (r.error || 'Something went wrong. NOT saved.'); }
  function checkBackend() {
    if (newBackend !== null) return Promise.resolve();
    return fetch(API + '?action=gearInfo').then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.ok) newBackend = !!d.gear; }).catch(function () { });
  }
  function load() {
    return post({ action: newBackend ? 'gearList' : 'getInventory', token: token }).then(function (r) {
      if (r.ok && Array.isArray(r.inventory)) { items = r.inventory; return r; }
      if (r.error === 'Unauthorized') { forget(); throw new Error('Please sign in again.'); }
      throw new Error(r.error === 'Offline' ? 'No signal. Try again when you have signal.' : (r.error || 'Could not load the gear list.'));
    });
  }
  function save(item, status, ref) {
    if (newBackend) return post({ action: 'gearScan', token: token, id: item.id, status: status, expect: item.status, by: store(NAME_KEY) || '', ref: ref || '' });
    return post({ action: 'updateInventoryStatus', token: token, id: item.id, status: status });
  }
  function forget() { if (role === 'staff') store(STAFF_KEY, null); token = null; role = null; items = []; outBtn.hidden = true; }

  function stopCam() { if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
  function show(html) { stopCam(); app.innerHTML = html; window.scrollTo(0, 0); }
  function on(id, fn) { var e = document.getElementById(id); if (e) e.addEventListener('click', fn); }
  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function msg(m) { return m ? '<div class="err" role="alert">' + esc(m) + '</div>' : ''; }

  // ── Not signed in ──
  function found() {
    var text = encodeURIComponent('Hello, I found your gear: ' + wanted + '. I am at: ');
    show('<div class="card"><h1>This belongs to Aquatic Paradise Rentals</h1><p>Label <b>' + esc(wanted) + '</b>. Did you find it, or do you need help with it? Please tell us where it is.</p>' +
      '<a class="btn" href="https://wa.me/17844963447?text=' + text + '">Message us on WhatsApp</a><a class="btn line" href="/">See what we rent</a></div>' +
      '<button class="btn line" id="staffIn">Staff sign in</button>');
    on('staffIn', function () { signIn(); });
  }
  function signIn(m) {
    checkBackend().then(function () {
      var staffOn = newBackend === true;
      show('<form class="card" id="f"><h1>Sign in</h1>' + msg(m) +
        (staffOn ? '<label for="who">Who are you?</label><select id="who"><option value="staff">Staff</option><option value="admin">Owner</option></select><label for="nm">Your first name</label><input id="nm" maxlength="20" autocomplete="given-name" value="' + esc(store(NAME_KEY) || '') + '">'
          : '<p class="soft">Owner sign-in only for now. The staff PIN starts working here after the backend update.</p>') +
        '<label for="pw">' + (staffOn ? 'PIN or password' : 'CEO password or admin PIN') + '</label><input id="pw" type="password" autocomplete="off">' +
        '<button class="btn" id="go">Sign in</button></form>');
      document.getElementById('f').addEventListener('submit', function (e) {
        e.preventDefault(); if (busy) return;
        var r = staffOn ? val('who') : 'admin', pw = document.getElementById('pw').value, nm = val('nm');
        if (staffOn && !nm) return signIn('Add your first name, so we know who scanned.');
        if (!pw) return signIn('Type your ' + (r === 'staff' ? 'PIN.' : 'password.'));
        if (nm) store(NAME_KEY, nm);
        busy = true; document.getElementById('go').disabled = true; document.getElementById('go').textContent = 'Signing in…';
        post({ action: 'verifyPin', role: r, pin: pw }).then(function (d) {
          busy = false;
          if (!d.ok || !d.token) return signIn(d.error === 'Offline' ? 'No signal. Try again when you have signal.' : (d.error || 'Could not sign in.'));
          token = d.token; role = r; if (r === 'staff') store(STAFF_KEY, token);
          start();
        });
      });
    });
  }
  function start() {
    show('<p class="soft">Getting the gear list…</p>');
    load().then(function () {
      outBtn.hidden = false;
      if (wanted) { var w = wanted; wanted = null; return open(w); }
      home();
    }).catch(function (e) { if (token) { home(e.message); } else signIn(e.message); });
  }

  // ── Main screens ──
  function home(m) {
    var n = function (s) { return items.filter(function (i) { return i.status === s; }).length; };
    var off = items.filter(function (i) { return i.status !== 'available'; });
    show(msg(m) + '<div class="card"><button class="btn" id="scan" style="margin-top:0">Scan gear</button>' +
      '<form id="tf"><label for="code">Or type the code</label><input id="code" placeholder="PB-1" autocapitalize="characters" autocomplete="off"><button class="btn line">Find it</button></form></div>' +
      '<div class="card"><h2>Gear right now</h2><div class="counts"><div><b>' + n('available') + '</b>Ready</div><div><b>' + n('in-use') + '</b>Out</div><div><b>' + n('maintenance') + '</b>In repair</div></div>' +
      (off.length ? '<h2 style="margin-top:16px">Out or in repair</h2>' + off.map(row).join('') : '<p class="soft" style="margin:12px 0 0">' + (items.length ? 'Everything is in and ready.' : 'No gear on the list yet.') + '</p>') +
      '<button class="btn line" id="again">Refresh</button></div>' +
      '<div class="card"><h2>Labels</h2><p class="soft">See every item, print test labels, or get the file for the label shop.</p><button class="btn line" id="labs">All gear and labels</button></div>');
    on('scan', function () { scan(); }); on('again', start); on('labs', function () { labels(); });
    document.getElementById('tf').addEventListener('submit', function (e) { e.preventDefault(); var c = val('code'); if (c) open(c); });
    rows();
  }
  function row(i) {
    return '<button class="row" data-id="' + esc(i.id) + '"><span><b>' + esc(i.label) + '</b> ' + esc(typeName(i.category)) + '<small>' + esc([i.ref, i.lastBy, i.lastAt && when(i.lastAt)].filter(Boolean).join(' · ') || i.notes || '') + '</small></span><span class="st ' + esc(i.status) + '">' + esc(STATUS[i.status] || i.status) + '</span></button>';
  }
  function rows() {
    app.querySelectorAll('.row').forEach(function (b) { b.addEventListener('click', function () { var i = items.filter(function (x) { return String(x.id) === b.dataset.id; })[0]; if (i) card(i); }); });
  }
  function open(code) {
    var i = find(code);
    if (i) return card(i);
    home('"' + code + '" is not on the gear list. Check the label, or ask the owner to add it.');
  }
  function card(i, m) {
    var s = i.status;
    show(msg(m) + '<div class="card"><h1>' + esc(i.label) + '</h1><p>' + esc(typeName(i.category)) + (i.notes ? '<br><span class="soft">' + esc(i.notes) + '</span>' : '') + '</p><p><span class="st ' + esc(s) + '">' + esc(STATUS[s] || s) + '</span></p>' +
      (s !== 'available' && i.lastAt ? '<p class="soft">Since ' + esc(when(i.lastAt)) + (i.lastBy ? ', by ' + esc(i.lastBy) : '') + (i.ref ? '<br>For: ' + esc(i.ref) : '') + '</p>' : '') +
      (s === 'available' && newBackend ? '<label for="ref">Guest name or booking (optional)</label><input id="ref" maxlength="40" autocomplete="off">' : '') +
      (s === 'available' ? '<button class="btn outb" data-to="in-use">Send out</button>' : '') +
      (s === 'in-use' ? '<button class="btn inb" data-to="available">Bring back</button>' : '') +
      (s === 'maintenance' ? '<button class="btn inb" data-to="available">Fixed, ready to rent</button>' : '<button class="btn line" data-to="maintenance">Needs repair</button>') +
      '</div><button class="btn line" id="next">Scan something else</button><button class="btn line" id="home">Back to start</button>');
    app.querySelectorAll('[data-to]').forEach(function (b) { b.addEventListener('click', function () { change(i, b.dataset.to, val('ref')); }); });
    on('next', function () { scan(); }); on('home', function () { home(); });
  }
  function change(i, to, ref) {
    if (busy) return; busy = true;
    var from = i.status;
    app.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    save(i, to, ref).then(function (r) {
      busy = false;
      if (r.conflict) { i.status = r.status; return card(i, 'Someone else just changed this. It is now: ' + (STATUS[r.status] || r.status) + '. Nothing was saved.'); }
      if (r.error === 'Unauthorized') { wanted = i.label; forget(); return signIn('Please sign in again. That was NOT saved.'); }
      if (!r.ok) return card(i, why(r));
      i.status = to; i.lastBy = store(NAME_KEY) || ''; i.lastAt = new Date().toISOString(); i.ref = to === 'in-use' ? ref : '';
      if (navigator.vibrate) navigator.vibrate(80);
      show('<div class="done" role="status"><h1>' + esc(i.label) + (to === 'in-use' ? ' is out' : to === 'available' ? ' is back in' : ' is in repair') + '</h1><p style="margin:0">Saved. ' + (to === 'available' ? 'Ready to rent again.' : to === 'in-use' ? 'Give the guest a life jacket and agree the return time.' : 'It won\'t be sent out until someone marks it fixed.') + '</p></div>' +
        '<button class="btn" id="next">Scan next</button><button class="btn line" id="undo">Undo</button><button class="btn line" id="home">Back to start</button>');
      on('next', function () { scan(); }); on('home', function () { home(); }); on('undo', function () { change(i, from, ''); });
    });
  }

  // ── Camera ──
  function scan() {
    show('<div class="card"><h2>Point at the label</h2><div class="cam"><video id="v" playsinline muted></video><i></i></div><p class="soft" id="hint" style="margin:10px 0 0" role="status">Hold it steady inside the box.</p></div><button class="btn line" id="stop">Stop</button>');
    on('stop', function () { home(); });
    var v = document.getElementById('v'), hint = document.getElementById('hint');
    var noCam = function () { home('The camera is blocked or missing. Allow the camera for this site in your phone settings, or type the code.'); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return noCam();
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }).then(function (s) {
      if (!document.body.contains(v)) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      stream = s; v.srcObject = s; v.play().catch(function () { });
      var cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      (function look() {
        if (stream !== s) return;
        if (v.readyState >= 2 && v.videoWidth) {
          // Only the middle square is on screen, so only read that part.
          var side = Math.min(v.videoWidth, v.videoHeight), out = Math.min(side, 640);
          cv.width = cv.height = out;
          cx.drawImage(v, (v.videoWidth - side) / 2, (v.videoHeight - side) / 2, side, side, 0, 0, out, out);
          var q = window.jsQR(cx.getImageData(0, 0, out, out).data, out, out, { inversionAttempts: 'dontInvert' });
          if (q && q.data) {
            var c = readLabel(q.data);
            if (c) { if (navigator.vibrate) navigator.vibrate(60); return open(c); }
            hint.textContent = 'That is not one of our gear labels.';
          }
        }
        setTimeout(look, 120);
      })();
    }).catch(noCam);
  }

  // ── Labels ──
  function link(i) { return SITE + '/gear-scan.html?g=' + encodeURIComponent(i.label); }
  function qr(text) { var q = window.qrcode(0, 'Q'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); }
  function sorted() { return items.slice().sort(function (a, b) { return String(a.label).localeCompare(String(b.label), 'en', { numeric: true }); }); }
  function labels(m, good) {
    var l = sorted();
    show('<div class="noprint">' + msg(m) + (good ? '<div class="done" role="status">' + esc(good) + '</div>' : '') +
      '<div class="card"><h1>Gear labels</h1><p>' + l.length + ' items, one label each.</p>' +
      '<button class="btn" id="csv">Download the file for the label shop</button><button class="btn line" id="pr">Print test labels</button><button class="btn line" id="home">Back to start</button></div>' +
      (role === 'admin' ? '<form class="card" id="af"><h2>Add gear</h2><label for="ty">What is it?</label><select id="ty">' + TYPES.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('') + '</select><label for="qty">How many? (1 to 20)</label><input id="qty" type="number" min="1" max="20" value="1"><label for="note">Colour or name (optional)</label><input id="note" maxlength="80"><button class="btn" id="add">Add</button></form>' : '') +
      '</div><div class="card"><div class="labels">' + l.map(function (i) { return '<div class="lab">' + qr(link(i)) + '<b>' + esc(i.label) + '</b><span>Aquatic Paradise Rentals<br>WhatsApp +1 (784) 496-3447</span></div>'; }).join('') + '</div></div>');
    on('home', function () { home(); }); on('pr', function () { window.print(); });
    on('csv', function () {
      var cell = function (s) { s = String(s == null ? '' : s); if (/^\s*[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      var text = '\ufeffCode,QR link,Item,Notes\r\n' + sorted().map(function (i) { return [i.label, link(i), typeName(i.category), i.notes].map(cell).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' })); a.download = 'APR gear labels.csv'; a.click();
    });
    var f = document.getElementById('af');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); if (busy) return;
      var t = TYPES.filter(function (x) { return x[0] === val('ty'); })[0], qty = Number(val('qty')), note = val('note');
      if (!(qty >= 1 && qty <= 20 && qty === Math.round(qty))) return labels('Choose a number from 1 to 20.');
      busy = true; document.getElementById('add').disabled = true; document.getElementById('add').textContent = 'Adding…';
      // Read the list again first, so two phones can't hand out the same number.
      load().then(function () {
        var top = items.reduce(function (mx, i) { var p = norm(t[2] + '1').slice(0, -1), n = norm(i.label); return n.indexOf(p) === 0 && /^\d+$/.test(n.slice(p.length)) ? Math.max(mx, Number(n.slice(p.length))) : mx; }, 0);
        var done = 0;
        return (function step() {
          if (done === qty) return Promise.resolve();
          return post({ action: 'addInventoryItem', token: token, label: t[2] + (top + done + 1), category: t[0], notes: note }).then(function (r) {
            if (!r.ok) throw new Error('Added ' + done + ' of ' + qty + '. ' + (r.error === 'Offline' ? 'Then the signal dropped.' : r.error));
            done++; return step();
          });
        })();
      }).then(load).then(function () { busy = false; labels('', 'Added ' + qty + '. Scroll down to see the new labels.'); })
        .catch(function (err) { busy = false; if (!token) return signIn(err.message); load().catch(function () { }).then(function () { labels(err.message); }); });
    });
  }

  outBtn.addEventListener('click', function () { forget(); signIn(); });
  window.addEventListener('pagehide', stopCam);
  document.addEventListener('visibilitychange', function () { if (document.hidden && stream) home(); });

  // ── Start ──
  var g = new URLSearchParams(location.search).get('g');
  if (g) wanted = readLabel(g) || null;
  checkBackend().then(function () {
    var t = store(STAFF_KEY);
    if (newBackend && t) { token = t; role = 'staff'; return start(); }
    if (wanted) return found();
    signIn();
  });
})();
