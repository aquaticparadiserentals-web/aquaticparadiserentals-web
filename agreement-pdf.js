// Makes the rental agreement PDF: a blank fillable form, or a guest's signed copy.
// Same code on the phone, in the CEO Console and in Node (tools/build_blank_pdf.js).
// A4, body text 12pt. The wording is whatever version it is given, never its own copy.
(function (root, make) { if (typeof module === 'object' && module.exports) module.exports = make(); else root.AprPdf = make(); })(typeof self !== 'undefined' ? self : this, function () {
  const W = 595.28, H = 841.89, M = 48, BOTTOM = 62, SIZE = 12, LEAD = 16.5;
  const clean = s => String(s === undefined || s === null || s === 'N/A' ? '' : s).normalize('NFC').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '').replace(/[\t\r\n]+/g, ' ').trim();
  const when = v => { const d = new Date(v); return isNaN(d) ? clean(v) : d.toLocaleString('en-GB', { timeZone: 'America/St_Vincent', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const wall = v => { const m = String(v || '').match(/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5])).toLocaleString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : clean(v); };
  const money = n => 'XCD ' + (Number(n) || 0).toFixed(2);

  async function build(o) {
    const { PDFLib, fontkit, fonts, logo, mode, content, version } = o, { PDFDocument, rgb, StandardFonts } = PDFLib;
    const C = { teal: rgb(.012, .45, .49), ink: rgb(.07, .13, .18), soft: rgb(.32, .38, .42), line: rgb(.72, .79, .81), pale: rgb(.93, .97, .97), red: rgb(.7, .15, .08) };
    const pdf = await PDFDocument.create(); pdf.registerFontkit(fontkit);
    // Whole font on purpose: this library's own trimming drops letters. The files in fonts/pdf are already trimmed.
    const reg = await pdf.embedFont(fonts.regular), bold = await pdf.embedFont(fonts.bold), mark = await pdf.embedJpg(logo);
    const blank = mode === 'blank', ref = blank ? '' : clean(o.doc.ref), form = blank ? pdf.getForm() : null, plain = blank ? await pdf.embedFont(StandardFonts.Helvetica) : null;
    pdf.setTitle('Rental Agreement ' + version + (ref ? ' ' + ref : '')); pdf.setAuthor('Aquatic Paradise Rentals'); pdf.setSubject('Rental agreement and liability waiver'); pdf.setLanguage(o.lang || 'en');
    let page, y;
    const fits = h => y - h >= BOTTOM, need = h => { if (!fits(h)) add(); };
    function add() { page = pdf.addPage([W, H]); y = H - M; if (pdf.getPageCount() > 1) { page.drawText('Aquatic Paradise Rentals', { x: M, y, size: 10, font: bold, color: C.teal }); y -= 26; } }
    // Breaks long words too, so a very long name or email never runs off the page.
    function lines(text, font, size, width) {
      const out = []; let cur = '';
      clean(text).split(' ').forEach(w => {
        while (font.widthOfTextAtSize(w, size) > width) { let n = w.length; while (n > 1 && font.widthOfTextAtSize(w.slice(0, n), size) > width - (cur ? font.widthOfTextAtSize(cur + ' ', size) : 0)) n--; if (cur && n < 4) { out.push(cur); cur = ''; continue; } out.push((cur ? cur + ' ' : '') + w.slice(0, n)); cur = ''; w = w.slice(n); }
        const t = cur ? cur + ' ' + w : w; if (font.widthOfTextAtSize(t, size) <= width) cur = t; else { out.push(cur); cur = w; }
      });
      if (cur) out.push(cur); return out.length ? out : [''];
    }
    function para(text, { font = reg, size = SIZE, lead = LEAD, x = M, width = W - 2 * M, color = C.ink, after = 6 } = {}) { lines(text, font, size, width).forEach(l => { need(lead); y -= lead; page.drawText(l, { x, y: y + 4, size, font, color }); }); y -= after; }
    function heading(t, keep) { need(34 + (keep || 30)); y -= 12; page.drawRectangle({ x: M, y: y - 17, width: W - 2 * M, height: 24, color: C.teal }); page.drawText(t, { x: M + 10, y: y - 9, size: 13, font: bold, color: rgb(1, 1, 1) }); y -= 28; }
    function row(k, v) { const kw = 158, ls = lines(v, reg, SIZE, W - 2 * M - kw - 10); need(ls.length * LEAD + 6); const top = y; ls.forEach((l, i) => page.drawText(l, { x: M + kw, y: y - 13 - i * LEAD, size: SIZE, font: reg, color: C.ink })); page.drawText(k, { x: M, y: top - 13, size: SIZE, font: bold, color: C.soft }); y -= ls.length * LEAD + 5; page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: .6, color: C.line }); }
    let fn = 0;
    const box = (name, x, w, h = 26, multi) => { const f = form.createTextField((name || 'field') + '_' + ++fn); if (multi) f.enableMultiline(); f.addToPage(page, { x, y: y - h, width: w, height: h, font: plain, borderWidth: 1, borderColor: C.line, backgroundColor: rgb(1, 1, 1), textColor: C.ink }); f.setFontSize(12); return f; };
    function fields(list) { // [label, share of the row, height?]
      const total = W - 2 * M, gap = 14, h = Math.max(...list.map(f => f[2] || 28)); need(h + 30); let x = M; const usable = total - gap * (list.length - 1), sum = list.reduce((a, f) => a + f[1], 0);
      y -= 15; list.forEach(f => { const w = usable * f[1] / sum; page.drawText(f[0], { x, y: y + 1, size: 11, font: bold, color: C.soft }); f.x = x; f.w = w; x += w + gap; });
      y -= 4; list.forEach(f => box(f[0].toLowerCase().replace(/[^a-z]+/g, '_'), f.x, f.w, h, h > 40)); y -= h + 7;
    }
    function tick(label, x, width, name) { const ls = lines(label, reg, SIZE, width - 26); need(ls.length * LEAD + 6); const c = form.createCheckBox((name || 'tick') + '_' + ++fn); c.addToPage(page, { x, y: y - 17, width: 15, height: 15, borderWidth: 1, borderColor: C.soft, backgroundColor: rgb(1, 1, 1), textColor: C.teal }); ls.forEach((l, i) => page.drawText(l, { x: x + 24, y: y - 14 - i * LEAD, size: SIZE, font: reg, color: C.ink })); return ls.length * LEAD + 5; }
    function signLine(a, b) { need(62); y -= 40; [[a, M, 300], [b, M + 324, W - 2 * M - 324]].forEach(([t, x, w]) => { page.drawLine({ start: { x, y }, end: { x: x + w, y }, thickness: 1, color: C.ink }); page.drawText(t, { x, y: y - 14, size: 11, font: reg, color: C.soft }); }); y -= 22; }

    add();
    page.drawImage(mark, { x: M - 6, y: H - 118, width: 88, height: 88 });
    lines('Rental Agreement and Liability Waiver', bold, 20, W - M - 146).forEach((l, i) => page.drawText(l, { x: 146, y: H - 62 - i * 24, size: 20, font: bold, color: C.teal }));
    page.drawText('Aquatic Paradise Rentals, Bequia, St. Vincent and the Grenadines', { x: 146, y: H - 84, size: 11, font: reg, color: C.ink });
    page.drawText('WhatsApp +1 784 496 3447   aquaticparadiserentals@gmail.com', { x: 146, y: H - 100, size: 11, font: reg, color: C.ink });
    page.drawLine({ start: { x: M, y: H - 126 }, end: { x: W - M, y: H - 126 }, thickness: 2, color: C.teal }); y = H - 130;

    const d = o.doc || {}, p = o.policy || {};
    if (blank) {
      heading('Your rental');
      fields([['Full legal name', 3], ['Booking reference', 1.6]]); fields([['Phone or WhatsApp', 1], ['Email', 1.4]]);
      need(46); y -= 15; page.drawText('Equipment (write how many)', { x: M, y: y + 1, size: 11, font: bold, color: C.soft }); y -= 6;
      const gear = ['Paddle board', 'Snorkel set', 'Floating tube', 'Lounge chair', 'Paddle game', 'Life jacket'], cw = (W - 2 * M) / 3;
      for (let i = 0; i < gear.length; i += 3) { need(30); gear.slice(i, i + 3).forEach((g, j) => { box('qty_' + g.toLowerCase().replace(/ /g, '_'), M + j * cw, 34, 22); page.drawText(g, { x: M + j * cw + 42, y: y - 16, size: SIZE, font: reg, color: C.ink }); }); y -= 28; }
      fields([['Date', 1], ['Delivery time', 1], ['Collection time', 1], ['Rental length', 1]]); fields([['Beach or delivery place', 2], ['Total price (XCD)', 1], ['Paid (XCD)', 1]]);
      fields([['Other adults taking part (each signs their own form)', 3], ['Number under 18', 1]]);
    } else {
      heading('Your rental');
      [['Booking reference', ref], ['Name', d.name], ['Phone', d.phone], ['Email', d.email], ['Equipment', d.gear], ['Rental length', d.duration], ['Start', wall(d.datetime)], ['Delivery place', d.beach], ['Group size', d.groupSize], ['Total price', money(d.total)], ['Deposit', p.depositPct ? money(d.deposit) + (Math.abs(d.deposit - Math.ceil(d.total * p.depositPct / 100)) < .01 ? ' (' + p.depositPct + '%)' : '') : ''], ['How to pay', d.payLabel]].filter(r => clean(r[1])).forEach(r => row(r[0], r[1]));
    }
    heading('The agreement', 60);
    if (o.draft) para('DRAFT FOR LEGAL REVIEW. NOT FOR SIGNING.', { font: bold, color: C.red });
    para(content.intro);
    content.clauses.forEach((c, i) => { need(LEAD * 3); para((i + 1) + '. ' + c.h, { font: bold, after: 0 }); para(c.t, { after: 7 }); });
    heading(blank ? 'Please tick and sign' : 'What was agreed', 80);
    ['agreement', 'risks', 'safety', 'accurate', 'esign'].filter(k => !(blank && k === 'esign')).forEach(k => {
      if (blank) y -= tick(content.acks[k], M, W - 2 * M, 'agree_' + k); else { const ls = lines(content.acks[k], reg, SIZE, W - 2 * M - 22); need(ls.length * LEAD + 4); page.drawSvgPath('M1 6 L5 10 L12 1', { x: M, y: y - 4, borderColor: C.teal, borderWidth: 2 }); ls.forEach((l, i) => page.drawText(l, { x: M + 22, y: y - 14 - i * LEAD, size: SIZE, font: reg, color: C.ink })); y -= ls.length * LEAD + 4; }
    });
    if (blank) {
      signLine('Signature of the person named above', 'Date');
      heading('Parent or legal guardian, for anyone under 18', 200);
      fields([['Names of everyone under 18', 2.2], ['Your relationship', 1]]); y -= tick('I am their parent or legal guardian and I give my consent.', M, W - 2 * M, 'guardian'); signLine('Parent or guardian signature', 'Date');
      signLine('Staff signature', 'Date and time of handover');
    } else {
      const who = { lead: 'Person who booked', adult: 'Adult taking part', guardian: 'Parent or legal guardian' };
      heading('Signatures', 120);
      for (const s of d.signatures) {
        const img = s.image ? await (async () => { const b = Uint8Array.from(atob(s.image), c => c.charCodeAt(0)); try { return b[0] === 255 ? await pdf.embedJpg(b) : await pdf.embedPng(b); } catch (e) { return null; } })() : null;
        need(img ? 158 : 116); para((who[s.role] || 'Signed by') + ': ' + clean(s.name), { font: bold, after: 0 });
        if (s.signsFor) para('For: ' + clean(s.signsFor), { after: 0 });
        if (img) { const k = Math.min(230 / img.width, 62 / img.height); y -= 68; page.drawRectangle({ x: M, y, width: 246, height: 68, borderColor: C.line, borderWidth: 1 }); page.drawImage(img, { x: M + 8, y: y + 3, width: img.width * k, height: img.height * k }); y -= 4; }
        else if (s.typed) para('Signed by typing: ' + clean(s.typed), { size: 15, lead: 22, after: 0 });
        else para(s.hidden ? 'Signature held by Aquatic Paradise Rentals.' : s.imageMissing ? 'The signature image could not be loaded.' : 'Signature on file.', { after: 0 });
        para((s.type === 'drawn' ? 'Drawn signature' : 'Typed signature') + ', ' + when(s.signedAt) + ' (St. Vincent time), agreement ' + s.version, { size: 11, lead: 15, color: C.soft, after: 0 });
        para('Record ' + s.id + ', check code ' + String(s.recordHash).slice(0, 16), { size: 10, lead: 14, color: C.soft, after: 10 });
      }
      if (d.pending && d.pending.length) para('Still to sign: ' + d.pending.map(x => clean(x.name)).join(', '), { font: bold, color: C.red });
      para('These are drawn or typed electronic signatures, stored with the time and the exact wording shown above. They are not certificate-based digital signatures. Wording check code: ' + String(d.textHash).slice(0, 16) + '.', { size: 11, lead: 15, color: C.soft });
    }
    const pages = pdf.getPages(), foot = 'Agreement ' + version + (o.draft ? ' DRAFT' : '') + (ref ? '   Booking ' + ref : '');
    pages.forEach((pg, i) => { pg.drawLine({ start: { x: M, y: 46 }, end: { x: W - M, y: 46 }, thickness: .8, color: C.line }); pg.drawText(foot, { x: M, y: 31, size: 10, font: reg, color: C.soft }); const t = 'Page ' + (i + 1) + ' of ' + pages.length; pg.drawText(t, { x: W - M - reg.widthOfTextAtSize(t, 10), y: 31, size: 10, font: reg, color: C.soft }); });
    return pdf.save();
  }
  // In a browser: loads the PDF library only when someone asks for a PDF.
  let kit;
  function script(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load the PDF maker')); document.head.append(s); }); }
  async function assets() {
    if (!kit) kit = (async () => { await Promise.all([script('assets/vendor/pdf-lib.min.js'), script('assets/vendor/fontkit.umd.min.js')]); const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error('Could not load ' + u); return r.arrayBuffer(); }; const [regular, bold, logo] = await Promise.all(['fonts/pdf/NotoSans-Regular.ttf', 'fonts/pdf/NotoSans-Bold.ttf', 'logo.jpg'].map(get)); return { PDFLib: window.PDFLib, fontkit: window.fontkit, fonts: { regular, bold }, logo }; })();
    try { return await kit; } catch (e) { kit = null; throw e; }
  }
  async function signed(doc) { return build(Object.assign({ mode: 'signed', content: doc.content, version: doc.version, policy: doc.policy, lang: doc.lang, doc }, await assets())); }
  function save(bytes, name) { const u = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  return { build, signed, save, assets };
});
