'use strict';
/**
 * BC XLF Studio v4 — VS Code entry point.
 * Free AI providers only (keys are YOURS, stored in VS Code SecretStorage — none is
 * bundled), parallel routing, persistent learning memory, official Microsoft BC
 * terminology from .alpackages.
 */
const vscode = require('vscode');
const fs = require('fs');
const path = require('path');

const xliff = require('./core/xliff');
const T = require('./core/text');
const { MemoryStore } = require('./core/memory');
const { Glossary } = require('./core/glossary');
const { Router } = require('./core/router');
const { PROVIDERS, byId, discoverModels } = require('./core/providers');
const engine = require('./core/engine');
const alpackages = require('./core/alpackages');
const { contextOf } = require('./core/bcContext');
const LANGUAGES = require('./core/languages');

const KEYS_SECRET = 'bcXlfStudio.keys.v4';
let out; let memory; let routerCache = null; let ctxRef;

const cfg = () => vscode.workspace.getConfiguration('bcXlfStudio');
const log = (m) => out && out.appendLine(`${new Date().toISOString().slice(11, 19)} ${m}`);
const workspaceRoot = () => (vscode.workspace.workspaceFolders || [])[0]?.uri.fsPath;

// ───────────────────────── keys ─────────────────────────
async function readKeys() {
  try { return JSON.parse((await ctxRef.secrets.get(KEYS_SECRET)) || '{}'); } catch { return {}; }
}
async function writeKeys(keys) {
  await ctxRef.secrets.store(KEYS_SECRET, JSON.stringify(keys));
  routerCache = null;
}
const mask = (k) => (k.length > 10 ? `${k.slice(0, 4)}…${k.slice(-4)}` : '••••');

/** v3 shipped shared keys inside the VSIX: wipe them, keep the user's own keys. */
async function migrateFromV3() {
  const s = ctxRef.secrets;
  if ((await s.get('bcXlfStudio.v4migrated')) === '1') return;
  const keys = await readKeys();
  const addAll = (id, raw) => {
    try { for (const k of JSON.parse(raw || '[]')) if (k && k.trim()) { keys[id] = keys[id] || []; if (!keys[id].includes(k.trim())) keys[id].push(k.trim()); } } catch { /* ignore */ }
  };
  addAll('groq', await s.get('bcXlfStudio.extraGroqKeys'));
  addAll('gemini', await s.get('bcXlfStudio.extraGeminiKeys'));
  for (const k of ['bcXlfStudio.builtinGroqKeys', 'bcXlfStudio.builtinGeminiKeys', 'bcXlfStudio.builtinProvisioned', 'bcXlfStudio.extraGroqKeys', 'bcXlfStudio.extraGeminiKeys']) {
    try { await s.delete(k); } catch { /* ignore */ }
  }
  await writeKeys(keys);
  await s.store('bcXlfStudio.v4migrated', '1');
}

async function getRouter() {
  if (routerCache) return routerCache;
  const c = cfg();
  routerCache = new Router({
    keys: await readKeys(),
    order: c.get('providers.order'),
    modelOverrides: c.get('providers.models') || {},
    ollama: { enabled: c.get('providers.ollama.enabled', false), baseUrl: c.get('providers.ollama.baseUrl', 'http://localhost:11434/v1') },
    maxParallel: c.get('maxParallelRequests', 8),
    cache: { get: (k) => ctxRef.globalState.get(k), set: (k, v) => ctxRef.globalState.update(k, v) },
    log,
  });
  return routerCache;
}

async function hasAnyProvider() {
  const keys = await readKeys();
  return Object.values(keys).some((a) => (a || []).length) || cfg().get('providers.ollama.enabled', false);
}

async function ensureProvider() {
  if (await hasAnyProvider()) return true;
  const pick = await vscode.window.showWarningMessage(
    'BC XLF Studio : aucune clé IA gratuite configurée. Groq ou Google AI Studio : 1 minute, sans carte bancaire.',
    'Ajouter une clé gratuite', 'Continuer sans IA (mémoire + MyMemory)');
  if (pick === 'Ajouter une clé gratuite') { await manageKeys(); return hasAnyProvider(); }
  return pick !== undefined;
}

async function manageKeys() {
  const keys = await readKeys();
  const items = PROVIDERS.filter((p) => p.needsKey).map((p) => ({
    label: `${(keys[p.id] || []).length ? '$(pass-filled)' : '$(circle-large-outline)'} ${p.label}`,
    description: (keys[p.id] || []).length ? `${keys[p.id].length} clé(s)` : 'aucune clé',
    detail: p.freeNote,
    id: p.id,
  }));
  const p = await vscode.window.showQuickPick(items, { placeHolder: 'Fournisseurs IA 100 % gratuits — choisis-en un (plusieurs = plus rapide)' });
  if (!p) return;
  const prov = byId[p.id];
  const actions = [{ label: '$(link-external) Ouvrir la page pour créer une clé gratuite', a: 'open' }, { label: '$(add) Coller une clé', a: 'add' }];
  for (const [i, k] of (keys[prov.id] || []).entries()) actions.push({ label: `$(trash) Supprimer ${mask(k)}`, a: 'del', i }, { label: `$(beaker) Tester ${mask(k)}`, a: 'test', i });
  const act = await vscode.window.showQuickPick(actions, { placeHolder: prov.label });
  if (!act) return;
  if (act.a === 'open') { vscode.env.openExternal(vscode.Uri.parse(prov.signup)); return manageKeysAdd(prov); }
  if (act.a === 'add') return manageKeysAdd(prov);
  if (act.a === 'del') { keys[prov.id].splice(act.i, 1); await writeKeys(keys); vscode.window.showInformationMessage(`${prov.label} : clé supprimée.`); }
  if (act.a === 'test') await testKey(prov.id, keys[prov.id][act.i], true);
}

async function manageKeysAdd(prov) {
  const k = await vscode.window.showInputBox({ prompt: `Clé ${prov.label} (stockée chiffrée dans VS Code SecretStorage)`, password: true, ignoreFocusOut: true, placeHolder: prov.keyHint });
  if (!k || !k.trim()) return;
  const r = await testKey(prov.id, k.trim(), false);
  if (!r.ok) {
    const keep = await vscode.window.showWarningMessage(`${prov.label} : ${r.message}. Enregistrer quand même ?`, 'Enregistrer', 'Annuler');
    if (keep !== 'Enregistrer') return;
  }
  const keys = await readKeys();
  keys[prov.id] = [...new Set([...(keys[prov.id] || []), k.trim()])];
  await writeKeys(keys);
  vscode.window.showInformationMessage(`✅ ${prov.label} : clé enregistrée${r.ok ? ` — ${r.message}` : ''}.`);
}

async function testKey(providerId, key, notify) {
  const prov = byId[providerId];
  let r;
  try {
    const models = await discoverModels(prov, key);
    r = { ok: models.length > 0, message: models.length ? `${models.length} modèles utilisables (ex. ${models.slice(0, 2).join(', ')})` : 'clé valide mais aucun modèle texte trouvé' };
  } catch (e) { r = { ok: false, message: e.message }; }
  if (notify) (r.ok ? vscode.window.showInformationMessage : vscode.window.showWarningMessage)(`${prov.label} : ${r.message}`);
  return r;
}

// ───────────────────────── files ─────────────────────────
async function findProject() {
  const files = await vscode.workspace.findFiles('**/translations/*.xlf', '**/node_modules/**');
  if (!files.length) return null;
  const withLang = /\.([a-z]{2,3}-[A-Za-z]{2,4})\.xlf$/i;
  const source = files.find((f) => /\.g\.xlf$/i.test(f.fsPath) && !withLang.test(path.basename(f.fsPath).replace(/\.g\.xlf$/i, '.xlf')))
    || files.find((f) => !withLang.test(f.fsPath));
  if (!source) return null;
  const dir = path.dirname(source.fsPath);
  const base = path.basename(source.fsPath).replace(/\.g\.xlf$/i, '').replace(/\.xlf$/i, '');
  const targets = [];
  for (const f of files) {
    if (f.fsPath === source.fsPath || path.dirname(f.fsPath) !== dir) continue;
    const m = path.basename(f.fsPath).match(/^(.+?)(?:\.g)?\.([a-z]{2,3}-[A-Za-z]{2,4})\.xlf$/i);
    if (m && m[1] === base) targets.push({ path: f.fsPath, lang: m[2] });
  }
  return { sourcePath: source.fsPath, dir, base, targets, targetPath: (lang) => (targets.find((t) => t.lang.toLowerCase() === lang.toLowerCase()) || {}).path || path.join(dir, `${base}.${lang}.xlf`) };
}

const readText = (p) => fs.readFileSync(p, 'utf8').replace(/^﻿/, '');

async function pickLanguage(project, placeHolder, allowAll) {
  const def = cfg().get('defaultLanguage', '');
  if (def && !allowAll) return def;
  const existing = new Set(project.targets.map((t) => t.lang.toLowerCase()));
  const items = [];
  if (allowAll && project.targets.length) items.push({ label: '$(globe) Toutes les langues existantes', code: '*' });
  for (const t of project.targets) items.push({ label: `$(file) ${t.lang}`, description: path.basename(t.path), code: t.lang });
  for (const l of LANGUAGES) if (!existing.has(l.code.toLowerCase())) items.push({ label: `${l.flag} ${l.label}`, description: l.code, code: l.code });
  const p = await vscode.window.showQuickPick(items, { placeHolder, matchOnDescription: true });
  return p && p.code;
}

// ───────────────────────── memory / terminology ─────────────────────────
function glossaryFor(lang) {
  let json = null;
  const root = workspaceRoot();
  if (root) {
    const f = path.join(root, 'bcxlf-glossary.json');
    try { if (fs.existsSync(f)) json = JSON.parse(readText(f)); } catch (e) { log(`[glossary] invalid bcxlf-glossary.json: ${e.message}`); }
  }
  return new Glossary(lang, json);
}

function appFolders() {
  const extra = cfg().get('alpackagesFolders', []) || [];
  return [...(vscode.workspace.workspaceFolders || []).map((f) => f.uri.fsPath), ...extra];
}

/** Import official Microsoft translations for `lang` when new symbol packages appear. */
async function ensureOfficialMemory(lang, force = false, report) {
  const files = alpackages.findAppFiles(appFolders(), true);
  if (!files.length) return { total: 0, files: [] };
  const sig = files.map((f) => { try { return `${path.basename(f)}:${fs.statSync(f).size}`; } catch { return f; } }).sort().join('|');
  const stateKey = `msImported.${lang.toLowerCase()}`;
  if (!force && ctxRef.globalState.get(stateKey) === sig) return { total: 0, files: [], skipped: true };
  report && report(`Lecture des traductions officielles Microsoft (${files.length} .app)…`);
  const res = alpackages.extractOfficial(files, lang);
  const m = memory.get(lang);
  let total = 0;
  for (const r of res) total += m.bulkPut(r.pairs, 'ms');
  m.save();
  await ctxRef.globalState.update(stateKey, sig);
  log(`[ms-tm] ${lang}: +${total} pairs from ${res.map((r) => `${r.file}/${r.xlf}`).join(', ') || 'none'}`);
  return { total, files: res.map((r) => r.xlf) };
}

/** Store a project translation without promoting our own unchanged AI output. */
function rememberProject(m, source, target, origin = 'project') {
  const cur = m.exact(source);
  if (cur && cur.o === 'ai' && cur.t === target && origin !== 'user') return false;
  return m.put(source, target, origin);
}

/** Existing human/previous translations of the project become reusable memory. */
function learnFromTarget(lang, targetXml) {
  if (!cfg().get('learnFromExistingTranslations', true) || !targetXml) return 0;
  const m = memory.get(lang);
  let n = 0;
  for (const u of xliff.parse(targetXml).units) {
    if (!u.target || T.isPendingMarker(u.target) || /needs-translation|needs-review/i.test(u.state)) continue;
    if (rememberProject(m, u.source, u.target, /final|signed-off/i.test(u.state) ? 'user' : 'project')) n++;
  }
  return n;
}

function engineCfg() {
  const c = cfg();
  return {
    maxItems: c.get('batchSize', 35),
    fewShot: c.get('learning.fewShotExamples', 3),
    repair: c.get('autoRepair', true),
    myMemory: c.get('fallback.myMemory', true),
    myMemoryEmail: c.get('fallback.myMemoryEmail', ''),
    reuseAi: c.get('learning.reuseAiTranslations', true),
  };
}

async function runEngine(units, lang, srcLang, progress, token) {
  const router = await getRouter();
  const ctl = new AbortController();
  token && token.onCancellationRequested(() => ctl.abort());
  const t0 = Date.now();
  const res = await engine.translate(units, {
    srcLang, tgtLang: lang, memory: memory.get(lang), glossary: glossaryFor(lang), router,
    signal: ctl.signal, cfg: engineCfg(), log,
    onProgress: (p) => progress && progress(p),
  });
  memory.flush();
  for (const n of router.notices.splice(0)) vscode.window.showWarningMessage(`BC XLF Studio — ${n}`);
  const by = {};
  for (const r of res.values()) { const k = r.origin.split(':')[0].replace('+fix', ''); by[k] = (by[k] || 0) + 1; }
  log(`[run] ${lang}: ${res.size}/${units.length} in ${((Date.now() - t0) / 1000).toFixed(1)}s ${JSON.stringify(by)} lanes=${JSON.stringify(router.stats())}`);
  return { res, seconds: (Date.now() - t0) / 1000, by };
}

function summary(lang, total, r) {
  const review = [...r.res.values()].filter((x) => x.state !== 'translated').length;
  const parts = [];
  if (r.by.memory) parts.push(`${r.by.memory} mémoire`);
  if (r.by.glossary) parts.push(`${r.by.glossary} glossaire`);
  if (r.by.ai) parts.push(`${r.by.ai} IA`);
  if (r.by.mymemory) parts.push(`${r.by.mymemory} MyMemory`);
  const missing = total - r.res.size;
  return `✅ ${lang} : ${r.res.size}/${total} traduits en ${r.seconds.toFixed(0)} s (${parts.join(', ') || '—'})${review ? ` · ${review} à revoir` : ''}${missing > 0 ? ` · ${missing} non traduits` : ''}`;
}

// ───────────────────────── commands ─────────────────────────
async function cmdTranslate(forceLang) {
  const project = await findProject();
  if (!project) return vscode.window.showErrorMessage('BC XLF Studio : aucun fichier *.g.xlf dans un dossier translations/. Compile le projet AL (Ctrl+Shift+B) avec "features": ["TranslationFile"].');
  const lang = forceLang || await pickLanguage(project, '🌍 Langue cible…', false);
  if (!lang) return;
  const targetPath = project.targetPath(lang);
  if (fs.existsSync(targetPath) && !forceLang) {
    const c = await vscode.window.showWarningMessage(`BC XLF Studio : ${path.basename(targetPath)} existe déjà.`, 'Compléter (garder l\'existant)', 'Tout retraduire', 'Annuler');
    if (!c || c === 'Annuler') return;
    if (c.startsWith('Compléter')) return refreshOne(project, lang, targetPath);
  }
  if (!(await ensureProvider())) return;
  const srcXml = readText(project.sourcePath);
  const doc = xliff.parse(srcXml);
  await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: `BC XLF Studio — ${lang}`, cancellable: true }, async (progress, token) => {
    const imp = await ensureOfficialMemory(lang, false, (m) => progress.report({ message: m }));
    if (imp.total) progress.report({ message: `📚 ${imp.total} traductions officielles Microsoft apprises` });
    let last = 0;
    const r = await runEngine(doc.units, lang, doc.sourceLanguage, (p) => {
      const pct = Math.round((p.done / Math.max(1, p.total)) * 100);
      progress.report({ increment: pct - last, message: `${p.done}/${p.total}${p.lane ? ' — ' + p.lane : ''}${p.phase === 'repair' ? ' — correction ciblée' : ''}` });
      last = pct;
    }, token);
    const updates = new Map([...r.res].map(([id, v]) => [id, { target: v.target, state: v.state }]));
    fs.writeFileSync(targetPath, xliff.applyTranslations(xliff.skeletonFromSource(srcXml, lang), lang, updates), 'utf8');
    const msg = summary(lang, doc.units.filter((u) => u.translate !== false).length, r);
    vscode.window.showInformationMessage(msg, 'Ouvrir le Studio', 'Ouvrir le fichier').then((a) => {
      if (a === 'Ouvrir le Studio') openStudio(lang);
      if (a === 'Ouvrir le fichier') vscode.window.showTextDocument(vscode.Uri.file(targetPath));
    });
  });
}

async function refreshOne(project, lang, targetPath, silent) {
  const srcXml = readText(project.sourcePath);
  const oldTarget = fs.existsSync(targetPath) ? readText(targetPath) : '';
  learnFromTarget(lang, oldTarget);
  const synced = xliff.synchronize(srcXml, oldTarget, lang);
  const doc = xliff.parse(synced);
  const pending = doc.units.filter((u) => u.translate !== false && (T.isPendingMarker(u.target) || /needs-translation/i.test(u.state)));
  if (!pending.length) {
    fs.writeFileSync(targetPath, synced, 'utf8');
    if (!silent) vscode.window.showInformationMessage(`ℹ️ ${lang} est à jour (synchronisé avec la source).`);
    return 0;
  }
  if (!(await ensureProvider())) return -1;
  return vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: `BC XLF Studio — refresh ${lang}`, cancellable: true }, async (progress, token) => {
    await ensureOfficialMemory(lang, false, (m) => progress.report({ message: m }));
    const r = await runEngine(pending, lang, doc.sourceLanguage, (p) => progress.report({ message: `${p.done}/${p.total}${p.lane ? ' — ' + p.lane : ''}` }), token);
    const updates = new Map([...r.res].map(([id, v]) => [id, { target: v.target, state: v.state }]));
    fs.writeFileSync(targetPath, xliff.applyTranslations(synced, lang, updates), 'utf8');
    if (!silent) vscode.window.showInformationMessage(summary(lang, pending.length, r));
    return r.res.size;
  });
}

async function cmdRefresh() {
  const project = await findProject();
  if (!project) return vscode.window.showErrorMessage('BC XLF Studio : aucun fichier *.g.xlf trouvé.');
  if (!project.targets.length) return cmdTranslate();
  const lang = await pickLanguage(project, 'Langue à rafraîchir…', true);
  if (!lang) return;
  const langs = lang === '*' ? project.targets.map((t) => t.lang) : [lang];
  const done = [];
  for (const l of langs) { const n = await refreshOne(project, l, project.targetPath(l), langs.length > 1); if (n >= 0) done.push(`${l}: +${n}`); }
  if (langs.length > 1) vscode.window.showInformationMessage(`✅ Refresh : ${done.join(' | ')}`);
}

async function cmdImportMs() {
  const project = await findProject();
  const lang = cfg().get('defaultLanguage', '') || await vscode.window.showQuickPick(
    [...new Set([...(project ? project.targets.map((t) => t.lang) : []), ...LANGUAGES.map((l) => l.code)])], { placeHolder: 'Langue des traductions officielles à importer' });
  if (!lang) return;
  const r = await vscode.window.withProgress({ location: vscode.ProgressLocation.Notification, title: 'Import TM officielle Microsoft' }, (p) => ensureOfficialMemory(lang, true, (m) => p.report({ message: m })));
  if (!r.total && !r.files.length) {
    vscode.window.showWarningMessage(`Aucune traduction ${lang} trouvée dans .alpackages (télécharge les symboles : AL: Download symbols).`);
  } else vscode.window.showInformationMessage(`📚 ${r.total} paires officielles ${lang} apprises (${r.files.join(', ')}). Mémoire : ${memory.get(lang).size} paires.`);
}

async function cmdCreateGlossary() {
  const root = workspaceRoot();
  if (!root) return vscode.window.showErrorMessage('BC XLF Studio : ouvre un dossier de projet.');
  const f = path.join(root, 'bcxlf-glossary.json');
  if (!fs.existsSync(f)) {
    fs.writeFileSync(f, JSON.stringify({
      'fr-FR': { 'Truck Heating': 'Chauffage camion', Vendor: 'Fournisseur' },
      'de-DE': { Vendor: 'Kreditor' },
    }, null, 2), 'utf8');
  }
  vscode.window.showTextDocument(vscode.Uri.file(f));
}

async function cmdStatus() {
  const router = await getRouter();
  await router.init();
  out.show(true);
  log('──────── BC XLF Studio status ────────');
  for (const l of router.lanes) log(`lane ${l.name} rpm=${l.rpm} conc=${l.concurrency} ok=${l.ok} fail=${l.failures}${l.disabled ? ' DISABLED' : ''}`);
  for (const [k, m] of memory.langs) log(`memory ${k}: ${m.size} pairs ${JSON.stringify(m.countByOrigin())}`);
  if (!router.lanes.length) log('Aucun fournisseur configuré → BC XLF Studio: Manage API Keys');
}

// ───────────────────────── Studio (webview) ─────────────────────────
let panel = null;

async function openStudio(forceLang, tab) {
  if (panel) { panel.reveal(vscode.ViewColumn.One); if (tab) panel.webview.postMessage({ type: 'switchTab', tab }); return; }
  const project = await findProject();
  if (!project) return vscode.window.showErrorMessage('BC XLF Studio : aucun fichier *.g.xlf trouvé. Compile d\'abord le projet AL.');
  let lang = forceLang || cfg().get('defaultLanguage', '');
  if (!lang) {
    if (!project.targets.length) { lang = await pickLanguage(project, 'Langue à éditer…', false); if (!lang) return; }
    else if (project.targets.length === 1) lang = project.targets[0].lang;
    else { const p = await vscode.window.showQuickPick(project.targets.map((t) => ({ label: t.lang, description: path.basename(t.path) })), { placeHolder: 'Langue à éditer' }); if (!p) return; lang = p.label; }
  }
  const targetPath = project.targetPath(lang);
  const aiSuggestions = new Map(); // id -> target proposed by AI (to learn from user corrections)

  panel = vscode.window.createWebviewPanel('bcXlfStudio', `BC XLF Studio — ${lang}`, vscode.ViewColumn.One, {
    enableScripts: true, retainContextWhenHidden: true,
    localResourceRoots: [vscode.Uri.joinPath(ctxRef.extensionUri, 'dist', 'webview'), vscode.Uri.joinPath(ctxRef.extensionUri, 'images')],
  });
  panel.webview.html = fs.readFileSync(path.join(ctxRef.extensionPath, 'dist', 'webview', 'panel.html'), 'utf8');
  panel.onDidDispose(() => { panel = null; memory.flush(); });
  const post = (m) => panel && panel.webview.postMessage(m);
  const progress = (message) => post({ type: 'progress', message });

  const loadUnits = () => {
    const srcXml = readText(project.sourcePath);
    const src = xliff.parse(srcXml);
    const tgtXml = fs.existsSync(targetPath) ? readText(targetPath) : '';
    const tgt = tgtXml ? xliff.parse(tgtXml) : { units: [] };
    learnFromTarget(lang, tgtXml);
    const tmap = new Map(tgt.units.map((u) => [u.id, u]));
    const units = src.units.filter((u) => u.translate !== false).map((u) => {
      const t = tmap.get(u.id);
      const target = t && !T.isPendingMarker(t.target) ? t.target : '';
      const ctx = contextOf(u);
      return { id: u.id, source: u.source, target, state: (t && t.state) || (target ? 'translated' : 'needs-translation'), notes: u.notes, property: ctx.property || '', objectName: ctx.objectType ? `${ctx.objectType} ${ctx.objectName || ''}`.trim() : '', ctx, maxLength: u.maxLength };
    });
    return { units, srcLang: src.sourceLanguage, version: src.version };
  };

  const providersPayload = async () => {
    const keys = await readKeys();
    return PROVIDERS.map((p) => ({ id: p.id, label: p.label, freeNote: p.freeNote, signup: p.signup, needsKey: p.needsKey, keyHint: p.keyHint || '', keys: (keys[p.id] || []).map(mask), enabled: p.id === 'ollama' ? cfg().get('providers.ollama.enabled', false) : (keys[p.id] || []).length > 0 }));
  };

  const save = (units, learn) => {
    const updates = new Map(); const sourceEdits = new Map();
    let learned = 0;
    for (const u of units) {
      updates.set(u.id, { target: u.target || '', state: u.target ? (u.state && u.state !== 'needs-translation' ? u.state : 'translated') : 'needs-translation' });
      if (u.sourceModified) sourceEdits.set(u.id, u.source);
      if (!learn || !u.target || !u.target.trim()) continue;
      const ai = aiSuggestions.get(u.id);
      if (u.userEdited || (ai !== undefined && ai !== u.target)) { memory.learnCorrection(lang, u.source, u.target); learned++; aiSuggestions.set(u.id, u.target); }
      else if (ai === undefined) rememberProject(memory.get(lang), u.source, u.target);
    }
    const base = fs.existsSync(targetPath) ? readText(targetPath) : xliff.skeletonFromSource(readText(project.sourcePath), lang);
    const synced = xliff.synchronize(readText(project.sourcePath), base, lang);
    fs.writeFileSync(targetPath, xliff.applyTranslations(synced, lang, updates, sourceEdits.size ? sourceEdits : undefined), 'utf8');
    memory.scheduleSave();
    return learned;
  };

  panel.webview.onDidReceiveMessage(async (msg) => {
    try {
      switch (msg.type) {
        case 'ready':
        case 'openFile': {
          const { units } = loadUnits();
          const m = memory.get(lang);
          post({ type: 'load', units, langCode: lang, sourceFile: project.sourcePath, targetFile: targetPath, memory: { size: m.size, ...m.countByOrigin() } });
          post({ type: 'providers', list: await providersPayload() });
          if (!(await hasAnyProvider())) post({ type: 'switchTab', tab: 'apikeys' });
          ensureOfficialMemory(lang, false, progress).then((r) => { if (r.total) post({ type: 'tmImportDone', total: r.total, file: r.files.join(', '), size: memory.get(lang).size }); });
          break;
        }
        case 'save': { const n = save(msg.units, true); post({ type: 'savedOk', learned: n }); break; }
        case 'export': { const n = save(msg.units, true); post({ type: 'exportOk', learned: n }); vscode.window.showInformationMessage(`✅ ${lang} exporté${n ? ` — ${n} correction(s) apprise(s)` : ''}.`); break; }
        case 'translatePending': {
          const { units, srcLang } = loadUnits();
          const ids = new Set(msg.ids || []);
          const todo = units.filter((u) => ids.has(u.id)).map((u) => ({ ...u, source: (msg.sources && msg.sources[u.id]) || u.source }));
          if (!todo.length) { progress('Rien à traduire'); break; }
          if (!(await hasAnyProvider())) progress('Aucune clé IA : mémoire + glossaire + MyMemory uniquement');
          const r = await runEngine(todo, lang, srcLang, (p) => progress(`${p.done}/${p.total}${p.lane ? ' — ' + p.lane : ''}${p.phase === 'repair' ? ' — correction ciblée' : ''}`));
          const translations = {};
          for (const [id, v] of r.res) { translations[id] = v; if (v.origin.startsWith('ai') || v.origin === 'mymemory') aiSuggestions.set(id, v.target); }
          post({ type: 'translationsReady', translations, summary: summary(lang, todo.length, r) });
          break;
        }
        case 'tmSuggest': {
          const m = memory.get(lang);
          const ex = m.exact(msg.source);
          const sim = m.similar(msg.source, 6, 0.3);
          const items = [...(ex ? [{ s: ex.s, t: ex.t, o: ex.o, score: 1 }] : []), ...sim];
          const g = glossaryFor(lang).matches(msg.source, 8);
          const terms = m.termsFor([msg.source], 10);
          post({ type: 'tmSuggestions', id: msg.id, items, glossary: [...terms.map((t) => ({ term: t.en, translation: t.tl.join(' | '), origin: 'ms' })), ...g.map((x) => ({ term: x.en, translation: x.tl, origin: x.origin }))] });
          break;
        }
        case 'autoImportTm': {
          const r = await ensureOfficialMemory(lang, true, progress);
          if (!r.files.length) post({ type: 'tmAutoNone' });
          else post({ type: 'tmImportDone', total: r.total, file: r.files.join(', '), size: memory.get(lang).size });
          break;
        }
        case 'importTmXlf': {
          const pick = await vscode.window.showOpenDialog({ canSelectMany: true, filters: { XLIFF: ['xlf', 'xliff'] }, title: 'XLF officiel ou validé (ex. Base Application.fr-FR.xlf)' });
          if (!pick) break;
          let total = 0;
          for (const f of pick) total += memory.get(lang).bulkPut(alpackages.pairsFromXlf(readText(f.fsPath)).pairs, 'ms');
          memory.flush();
          post({ type: 'tmImportDone', total, file: pick.map((f) => path.basename(f.fsPath)).join(', '), size: memory.get(lang).size });
          break;
        }
        case 'addKey': {
          const prov = byId[msg.provider];
          if (!prov || !msg.key || !msg.key.trim()) break;
          const r = await testKey(prov.id, msg.key.trim(), false);
          const keys = await readKeys();
          keys[prov.id] = [...new Set([...(keys[prov.id] || []), msg.key.trim()])];
          await writeKeys(keys);
          post({ type: 'keyResult', provider: prov.id, ok: r.ok, message: r.message });
          post({ type: 'providers', list: await providersPayload() });
          break;
        }
        case 'deleteKey': {
          const keys = await readKeys();
          if (keys[msg.provider]) { keys[msg.provider].splice(msg.index, 1); await writeKeys(keys); }
          post({ type: 'providers', list: await providersPayload() });
          break;
        }
        case 'testKey': {
          const keys = await readKeys();
          const k = (keys[msg.provider] || [])[msg.index];
          const r = k ? await testKey(msg.provider, k, false) : { ok: false, message: 'clé introuvable' };
          post({ type: 'keyResult', provider: msg.provider, ok: r.ok, message: r.message });
          break;
        }
        case 'toggleOllama': {
          await cfg().update('providers.ollama.enabled', !!msg.enabled, vscode.ConfigurationTarget.Global);
          routerCache = null;
          post({ type: 'providers', list: await providersPayload() });
          break;
        }
        case 'openUrl': if (/^https?:\/\//.test(msg.url || '')) vscode.env.openExternal(vscode.Uri.parse(msg.url)); break;
        default: break;
      }
    } catch (e) {
      log(`[studio] ${msg.type}: ${e.stack || e}`);
      post({ type: 'error', message: e.message || String(e) });
    }
  }, undefined, ctxRef.subscriptions);
  if (tab) setTimeout(() => post({ type: 'switchTab', tab }), 800);
}

// ───────────────────────── activation ─────────────────────────
async function activate(context) {
  ctxRef = context;
  out = vscode.window.createOutputChannel('BC XLF Studio');
  memory = new MemoryStore(context.globalStorageUri.fsPath, workspaceRoot());
  try { await migrateFromV3(); } catch (e) { log(`[migrate] ${e.message}`); }

  const reg = (id, fn) => context.subscriptions.push(vscode.commands.registerCommand(id, fn));
  reg('bcxlf.translate', () => cmdTranslate());
  reg('bcxlf.refresh', () => cmdRefresh());
  reg('bcxlf.openStudio', () => openStudio());
  reg('bcxlf.createGlossary', () => cmdCreateGlossary());
  reg('bcxlf.manageApiKeys', () => manageKeys());
  reg('bcxlf.importMicrosoftTm', () => cmdImportMs());
  reg('bcxlf.showStatus', () => cmdStatus());

  context.subscriptions.push(vscode.workspace.onDidChangeConfiguration((e) => { if (e.affectsConfiguration('bcXlfStudio')) routerCache = null; }));
  context.subscriptions.push({ dispose: () => memory.flush() });

  const sb = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  sb.text = '$(globe) BC XLF';
  sb.tooltip = 'BC XLF Studio v4 — ouvrir le Studio';
  sb.command = 'bcxlf.openStudio';
  sb.show();
  context.subscriptions.push(sb);
  log('BC XLF Studio v4 activated');
}

function deactivate() { if (memory) memory.flush(); }

module.exports = { activate, deactivate };
