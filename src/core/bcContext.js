'use strict';
/**
 * Business Central context for a trans-unit, derived from the AL compiler output:
 *   id   = "Table 2328808854 - Field 1296262074 - Property 2879900210"
 *   note = (from="Xliff Generator") "Table Customer - Field Name - Property Caption"
 *   note = (from="Developer") free comment / Comment= of a Label
 * Knowing the property (Caption, ToolTip, OptionCaption, Label…) lets the prompt
 * and the validator apply the right BC rules.
 */

// Hashes the AL compiler uses for the most frequent properties (stable across versions).
const PROPERTY_HASHES = {
  '2879900210': 'Caption',
  '1295455071': 'ToolTip',
  '62802879': 'OptionCaption',
  '1968111052': 'InstructionalText',
};

const OBJECT_TYPES = [
  'Table', 'TableExtension', 'Page', 'PageExtension', 'Report', 'ReportExtension', 'Codeunit',
  'XmlPort', 'Query', 'Enum', 'EnumExtension', 'EnumValue', 'PermissionSet', 'Profile', 'Interface',
];

function parseGeneratorNote(text) {
  // "Table Customer - Field Name - Property Caption" | "Codeunit X - Method Y - NamedType ErrMsg"
  const parts = String(text || '').split(' - ').map((s) => s.trim());
  const out = {};
  for (const p of parts) {
    const sp = p.indexOf(' ');
    if (sp < 0) continue;
    const kind = p.slice(0, sp);
    const name = p.slice(sp + 1);
    if (!out.objectType && OBJECT_TYPES.includes(kind)) { out.objectType = kind; out.objectName = name; continue; }
    if (kind === 'Property') out.property = name;
    else if (kind === 'NamedType') { out.property = 'Label'; out.labelName = name; }
    else if (kind === 'Field' || kind === 'Control' || kind === 'Action' || kind === 'Column' || kind === 'Method' || kind === 'Value' || kind === 'EnumValue') {
      out.elementKind = kind; out.elementName = name;
    }
  }
  return out;
}

function parseId(id) {
  const out = {};
  const parts = String(id || '').split(' - ');
  if (parts[0]) {
    const [kind] = parts[0].split(' ');
    if (OBJECT_TYPES.includes(kind)) out.objectType = kind;
  }
  const last = parts[parts.length - 1] || '';
  const mProp = last.match(/^Property (\d+)$/);
  if (mProp && PROPERTY_HASHES[mProp[1]]) out.property = PROPERTY_HASHES[mProp[1]];
  if (/^NamedType /.test(last)) out.property = 'Label';
  return out;
}

/**
 * @param {{id:string, notes?:{from:string,text:string}[], maxLength?:number}} unit
 */
function contextOf(unit) {
  const ctx = parseId(unit.id);
  for (const n of unit.notes || []) {
    if (/xliff generator/i.test(n.from || '')) Object.assign(ctx, parseGeneratorNote(n.text));
    else if (/developer/i.test(n.from || '') && n.text) ctx.comment = String(n.text).slice(0, 200);
  }
  if (unit.maxLength) ctx.maxLength = unit.maxLength;
  return ctx;
}

/** Compact one-line hint sent to the model (keeps tokens low). */
function describe(ctx) {
  const bits = [];
  if (ctx.property) bits.push(ctx.property);
  if (ctx.objectType) bits.push(`${ctx.objectType}${ctx.objectName ? ' ' + ctx.objectName : ''}`);
  if (ctx.elementName) bits.push(`${ctx.elementKind || ''} ${ctx.elementName}`.trim());
  if (ctx.comment) bits.push(`note: ${ctx.comment}`);
  if (ctx.maxLength) bits.push(`max ${ctx.maxLength} chars`);
  return bits.join(' | ');
}

module.exports = { contextOf, describe, parseGeneratorNote, parseId, PROPERTY_HASHES };
