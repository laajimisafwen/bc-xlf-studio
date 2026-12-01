'use strict';
const zlib = require('zlib');

function unit(id, source, gen, extra = '') {
  return `        <trans-unit id="${id}" size-unit="char" translate="yes" xml:space="preserve"${extra}>
          <source>${source}</source>
          <note from="Developer" annotates="general" priority="2"></note>
          <note from="Xliff Generator" annotates="general" priority="3">${gen}</note>
        </trans-unit>`;
}

const SOURCE_XLF = `<?xml version="1.0" encoding="utf-8"?>
<xliff version="1.2" xmlns="urn:oasis:names:tc:xliff:document:1.2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="urn:oasis:names:tc:xliff:document:1.2 xliff-core-1.2-transitional.xsd">
  <file datatype="xml" source-language="en-US" target-language="en-US" original="Truck Heating">
    <body>
      <group id="body">
${[
    unit('Table 1 - Property 2879900210', 'Truck Heating Setup', 'Table Truck Heating Setup - Property Caption'),
    unit('Table 1 - Field 1 - Property 2879900210', 'Customer No.', 'Table Truck Heating Setup - Field Customer No. - Property Caption'),
    unit('Table 1 - Field 2 - Property 2879900210', 'Posting Date', 'Table Truck Heating Setup - Field Posting Date - Property Caption'),
    unit('Table 1 - Field 3 - Property 62802879', ' ,Open,Released', 'Table Truck Heating Setup - Field Status - Property OptionCaption'),
    unit('Page 2 - Control 1 - Property 1295455071', 'Specifies the number of the customer.', 'Page Truck Heating Card - Control Customer No. - Property ToolTip'),
    unit('Page 2 - Action 3 - Property 2879900210', 'Start &Heating', 'Page Truck Heating Card - Action StartHeating - Property Caption'),
    unit('Codeunit 3 - NamedType 4', 'Heating of truck %1 started at %2.', 'Codeunit Truck Heating Mgt. - NamedType HeatingStartedMsg'),
    unit('Page 2 - Property 2879900210', 'Customer No.', 'Page Truck Heating Card - Property Caption'),
    unit('Codeunit 3 - NamedType 5', 'Do you want to &post the &journal?', 'Codeunit Truck Heating Mgt. - NamedType ConfirmQst', ' maxwidth="60"'),
  ].join('\n')}
      </group>
    </body>
  </file>
</xliff>`;

/** Minimal ZIP writer → fake Microsoft_*.app (NAVX header + zip). */
function makeApp(files) {
  const locals = []; const centrals = []; let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const data = zlib.deflateRawSync(Buffer.from(content, 'utf8'));
    const nameBuf = Buffer.from(name, 'utf8');
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(Buffer.byteLength(content), 22); lh.writeUInt16LE(nameBuf.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(Buffer.byteLength(content), 24); ch.writeUInt16LE(nameBuf.length, 28); ch.writeUInt32LE(offset, 42);
    locals.push(lh, nameBuf, data); centrals.push(ch, nameBuf);
    offset += 30 + nameBuf.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); eocd.writeUInt16LE(Object.keys(files).length, 8); eocd.writeUInt16LE(Object.keys(files).length, 10);
  eocd.writeUInt32LE(cd.length, 12); eocd.writeUInt32LE(offset, 16);
  const header = Buffer.alloc(40); header.write('NAVX', 0);
  return Buffer.concat([header, ...locals, cd, eocd]);
}

const MS_FR_XLF = `<?xml version="1.0" encoding="utf-8"?>
<xliff version="1.2"><file source-language="en-US" target-language="fr-FR" original="Base Application"><body><group id="body">
<trans-unit id="a"><source>Customer No.</source><target>N° client</target></trans-unit>
<trans-unit id="b"><source>Posting Date</source><target>Date comptabilisation</target></trans-unit>
<trans-unit id="c"><source>Customer</source><target>Client</target></trans-unit>
<trans-unit id="d"><source>Journal</source><target>Feuille</target></trans-unit>
<trans-unit id="e"><source>Post</source><target>Valider</target></trans-unit>
<trans-unit id="f"><source>Specifies the number of the vendor.</source><target>Spécifie le numéro du fournisseur.</target></trans-unit>
<trans-unit id="g"><source>Released</source><target>Lancé</target></trans-unit>
<trans-unit id="h"><source>Open</source><target>Ouvert</target></trans-unit>
</group></body></file></xliff>`;

module.exports = { SOURCE_XLF, MS_FR_XLF, makeApp };
