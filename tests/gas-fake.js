// In-memory fake of the Apps Script services, enough to run Code.gs.
const fs = require('fs'), path = require('path'), vm = require('vm');
function makeEnv() {
  const props = {}, cache = {}, sheets = {}, files = {}, mails = [];
  let uuidN = 0;
  function sheet(name) {
    const rows = [];
    const sh = {
      name, rows,
      appendRow(r) { rows.push(r.slice()); },
      getLastRow() { return rows.length; },
      getLastColumn() { return rows.reduce((m, r) => Math.max(m, r.length), 0); },
      setFrozenRows() {},
      getDataRange() { return { getValues: () => rows.map(r => r.slice()) }; },
      getRange(a, c, nr, nc) {
        if (typeof a === 'string') return { setFontWeight() {}, setValue() {}, setNumberFormat() {} };
        return {
          getValues: () => { const out = []; for (let i = 0; i < (nr || 1); i++) { const r = rows[a - 1 + i] || []; out.push(Array.from({ length: nc || 1 }, (_, j) => r[c - 1 + j] === undefined ? '' : r[c - 1 + j])); } return out; },
          setValues: (vals) => { vals.forEach((v, i) => { const idx = a - 1 + i; rows[idx] = rows[idx] || []; v.forEach((x, j) => { rows[idx][c - 1 + j] = x; }); }); },
          setValue: (v) => { rows[a - 1] = rows[a - 1] || []; rows[a - 1][c - 1] = v; },
        };
      },
      deleteRow(i) { rows.splice(i - 1, 1); },
    };
    return sh;
  }
  const ss = { getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = sheet(n)), getId: () => 'ss' };
  const ctx = {
    console, JSON, Math, Date, Number, String, Array, Object, RegExp, Error, isNaN, parseInt, parseFloat, encodeURIComponent, decodeURIComponent,
    Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); }, deleteProperty: k => { delete props[k]; }, getProperties: () => props }) },
    CacheService: { getScriptCache: () => ({ get: k => cache[k] || null, put: (k, v) => { cache[k] = v; }, remove: k => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    Utilities: {
      getUuid: () => { uuidN++; return ('0000000' + uuidN.toString(16)).slice(-8) + '-aaaa-bbbb-cccc-' + ('00000000000' + uuidN).slice(-12); },
      base64Decode: s => Array.from(Buffer.from(s, 'base64')), base64Encode: b => Buffer.from(b).toString('base64'),
      newBlob: (bytes, mime, name) => ({ bytes, mime, name, getBytes: () => bytes, getContentType: () => mime }),
      computeDigest: (alg, s) => Array.from(require('crypto').createHash('sha256').update(s).digest()).map(b => b > 127 ? b - 256 : b),
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeHmacSha256Signature: (s, k) => Array.from(require('crypto').createHmac('sha256', k).update(s).digest()).map(b => b > 127 ? b - 256 : b),
      formatDate: (d, tz, f) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value])); return f === 'yyyy-MM-dd' ? `${p.year}-${p.month}-${p.day}` : f === "yyyy-MM-dd'T'HH:mm" ? `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}` : new Intl.DateTimeFormat('en-US', { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }).format(d); },
    },
    DriveApp: {
      getFoldersByName: () => ({ hasNext: () => false }),
      createFolder: () => ({ createFile: blob => { const id = 'file' + Object.keys(files).length; files[id] = blob; return { getId: () => id, getUrl: () => 'https://drive.google.com/file/d/' + id + '/view', setSharing() {} }; } }),
      getFileById: id => ({ getBlob: () => files[id] }),
      Access: {}, Permission: {},
    },
    ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    MailApp: { sendEmail() {} }, GmailApp: { sendEmail(to, subject, body, opts) { mails.push({ to, subject, body, html: opts && opts.htmlBody }); } }, ScriptApp: { getProjectTriggers: () => [] }, UrlFetchApp: { fetch() { throw new Error('no network'); } },
    Session: { getScriptTimeZone: () => 'America/St_Vincent' },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8'), ctx);
  return { ctx, props, sheets, files, mails };
}

module.exports = { makeEnv };
