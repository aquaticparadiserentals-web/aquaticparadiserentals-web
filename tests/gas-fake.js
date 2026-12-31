// In-memory fake of the Apps Script services, enough to run Code.gs.
const fs = require('fs'), path = require('path'), vm = require('vm');
function makeEnv() {
  const props = {}, cache = {}, sheets = {}, files = {};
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
      formatDate: (d, tz, f) => f === 'H' ? String((d.getUTCHours() + 20) % 24) : f === 'yyyy-MM-dd' ? new Date(d.getTime() - 144e5).toISOString().slice(0, 10) : d.toISOString(),
      getUuid: () => { uuidN++; return ('0000000' + uuidN.toString(16)).slice(-8) + '-aaaa-bbbb-cccc-' + ('00000000000' + uuidN).slice(-12); },
      base64Decode: s => Array.from(Buffer.from(s, 'base64')), base64Encode: b => Buffer.from(b).toString('base64'),
      newBlob: (bytes, mime, name) => ({ bytes, mime, name, getBytes: () => bytes, getContentType: () => mime }),
      computeDigest: (alg, s) => Array.from(require('crypto').createHash('sha256').update(s).digest()).map(b => b > 127 ? b - 256 : b),
      DigestAlgorithm: { SHA_256: 'sha256' },
    },
    DriveApp: {
      getFoldersByName: () => ({ hasNext: () => false }),
      createFolder: () => ({ createFile: blob => { const id = 'file' + Object.keys(files).length; files[id] = blob; return { getId: () => id, getUrl: () => 'https://drive.google.com/file/d/' + id + '/view', setSharing() {} }; } }),
      getFileById: id => ({ getBlob: () => files[id] }),
      Access: {}, Permission: {},
    },
    ContentService: { createTextOutput: s => ({ s, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    MailApp: { sendEmail() {} }, GmailApp: { sendEmail() {} }, ScriptApp: { getProjectTriggers: () => [] }, UrlFetchApp: { fetch() { throw new Error('no network'); } },
    Session: { getScriptTimeZone: () => 'America/St_Vincent' },
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'Code.gs'), 'utf8'), ctx);
  return { ctx, props, sheets, files };
}

module.exports = { makeEnv };
