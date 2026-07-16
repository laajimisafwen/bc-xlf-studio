const fs = require('fs');
const html = fs.readFileSync(__dirname + '/../src/webview/panel.html', 'utf8');
eval(html.match(/function fixAccelerator[\s\S]*?\n}\n/)[0]);
const cases = [
  ['Get &Price','Obtenir le prix','&Obtenir le prix'],
  ['Get &Price','Obtenir le &amp;prix','Obtenir le &prix'],
  ['Get &Price','Obtenir le [AMP]prix','Obtenir le &prix'],
  ['Get &Price','Obtenir & le prix','Obtenir &le prix'],
  ['Price','Obtenir le &prix','Obtenir le prix'],
  ['A && B','A && B','A && B'],
  ['Save &As','Enregistrer sous','&Enregistrer sous'],
];
let fail=0;
for (const [src,ai,exp] of cases){const got=fixAccelerator(src,ai);if(got!==exp){fail++;console.log('FAIL',{src,ai,got,exp})}else console.log('PASS',src)}
process.exit(fail?1:0);
