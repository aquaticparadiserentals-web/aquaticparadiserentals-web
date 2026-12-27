// Makes the blank fillable contracts from agreement/master.json.
//   npm i --prefix /tmp/x is not needed: uses the copies in assets/vendor.
//   node tools/build_blank_pdf.js [out folder]
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f));
const PDFLib = require('../assets/vendor/pdf-lib.min.js'), fontkit = require('../assets/vendor/fontkit.umd.min.js'), AprPdf = require('../agreement-pdf.js');
const kit = { PDFLib, fontkit: fontkit.default || fontkit, fonts: { regular: rd('fonts/pdf/NotoSans-Regular.ttf'), bold: rd('fonts/pdf/NotoSans-Bold.ttf') }, logo: rd('logo.jpg') };
module.exports = { kit, AprPdf };
if (require.main === module) (async () => {
  const m = JSON.parse(rd('agreement/master.json')), out = process.argv[2] || path.join(root, 'agreement'); fs.mkdirSync(out, { recursive: true });
  for (const [v, draft] of [[m.published, false], [m.draft, true]]) {
    const f = path.join(out, 'APR-Rental-Agreement-Blank-' + v.version + (draft ? '-DRAFT' : '') + '.pdf');
    fs.writeFileSync(f, await AprPdf.build(Object.assign({ mode: 'blank', content: v.content, version: v.version, policy: v.policy, draft }, kit))); console.log(f, fs.statSync(f).size);
  }
})();
