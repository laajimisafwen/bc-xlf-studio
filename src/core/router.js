'use strict';
/**
 * Router: turns (provider × key × model) into "lanes", each with its own
 * requests-per-minute window, concurrency and cooldown, and runs jobs on the
 * best free lane available — IN PARALLEL across providers. A failing model is
 * disabled for the session, a rejected key is reported once, 429s respect
 * Retry-After. No more sequential 16-attempt loops.
 */
const { PROVIDERS, byId, discoverModels, chat, ProviderError } = require('./providers');

const sleep = (ms, signal) => new Promise((res) => {
  const t = setTimeout(res, ms);
  if (signal) signal.addEventListener('abort', () => { clearTimeout(t); res(); }, { once: true });
});

class Lane {
  constructor(provider, key, model, priority, baseUrl) {
    this.provider = provider;
    this.key = key;
    this.model = model;
    this.priority = priority;
    this.baseUrl = baseUrl;
    this.rpm = provider.rpm;
    this.concurrency = provider.concurrency;
    this.inflight = 0;
    this.stamps = [];
    this.cooldownUntil = 0;
    this.disabled = false;
    this.failures = 0;
    this.ok = 0;
    this.json = true;
    this.extra = true;
    this.ms = 0; // avg latency
  }

  get name() { return `${this.provider.label} · ${this.model}`; }

  /** ms until this lane may start a request (0 = now, Infinity = never). */
  waitMs(now) {
    if (this.disabled) return Infinity;
    if (this.inflight >= this.concurrency) return 250;
    this.stamps = this.stamps.filter((t) => now - t < 60000);
    const rate = this.stamps.length >= this.rpm ? 60000 - (now - this.stamps[0]) + 50 : 0;
    return Math.max(0, this.cooldownUntil - now, rate);
  }
}

class Router {
  /**
   * @param {{keys:Record<string,string[]>, order:string[], modelOverrides?:Record<string,string>,
   *          ollama?:{enabled:boolean, baseUrl:string}, cache?:{get:Function,set:Function},
   *          log?:Function, fetchImpl?:Function, maxParallel?:number}} cfg
   */
  constructor(cfg) {
    this.cfg = cfg;
    this.lanes = [];
    this.log = cfg.log || (() => {});
    this.notices = [];
    this.ready = null;
  }

  async init() {
    if (!this.ready) this.ready = this._init();
    return this.ready;
  }

  async _init() {
    const order = (this.cfg.order && this.cfg.order.length ? this.cfg.order : PROVIDERS.map((p) => p.id)).filter((id) => byId[id]);
    let prio = 0;
    const jobs = [];
    for (const id of order) {
      const p = byId[id];
      const baseUrl = id === 'ollama' ? (this.cfg.ollama && this.cfg.ollama.baseUrl) || p.baseUrl : p.baseUrl;
      if (id === 'ollama' && !(this.cfg.ollama && this.cfg.ollama.enabled)) continue;
      const keys = p.needsKey ? (this.cfg.keys[id] || []).filter((k) => k && k.trim()) : [''];
      const providerPrio = prio++;
      for (const key of keys) jobs.push(this._lanesFor(p, key.trim(), providerPrio, baseUrl));
    }
    const groups = await Promise.all(jobs);
    this.lanes = groups.flat();
    this.log(`[router] ${this.lanes.length} lanes: ${this.lanes.map((l) => l.name).join(', ')}`);
    return this.lanes;
  }

  async _lanesFor(p, key, providerPrio, baseUrl) {
    const override = this.cfg.modelOverrides && this.cfg.modelOverrides[p.id];
    let models;
    if (override) models = String(override).split(',').map((s) => s.trim()).filter(Boolean);
    else {
      const cacheKey = `models.${p.id}.${key.slice(-6)}`;
      const cached = this.cfg.cache && this.cfg.cache.get(cacheKey);
      if (cached && cached.at > Date.now() - 12 * 3600e3 && cached.models.length) models = cached.models;
      else {
        try {
          models = await discoverModels(p, key, { baseUrl, fetchImpl: this.cfg.fetchImpl });
          if (this.cfg.cache && models.length) this.cfg.cache.set(cacheKey, { at: Date.now(), models });
        } catch (e) {
          if (e instanceof ProviderError && e.kind === 'auth') { this.notices.push(`${p.label}: clé invalide ou expirée`); return []; }
          models = p.defaults.slice();
          this.log(`[router] ${p.id} discovery failed (${e.message}) → defaults`);
        }
      }
    }
    return models.slice(0, p.modelsPerKey).map((m, i) => new Lane(p, key, m, providerPrio * 10 + i, baseUrl));
  }

  get available() { return this.lanes.some((l) => !l.disabled); }

  pick(exclude) {
    const now = Date.now();
    let best = null; let bestWait = Infinity;
    for (const l of this.lanes) {
      if (exclude && exclude.has(l)) continue;
      const w = l.waitMs(now);
      if (w === Infinity) continue;
      // Prefer immediately-available lanes, then priority, then health.
      const cmp = best === null ? -1 : (w === 0) !== (bestWait === 0) ? (w === 0 ? -1 : 1)
        : w === 0 ? (l.priority - best.priority) || (l.failures - best.failures) : w - bestWait;
      if (cmp < 0) { best = l; bestWait = w; }
    }
    return best ? { lane: best, wait: bestWait } : null;
  }

  /**
   * Run one completion on the best lane, with automatic failover.
   * @returns {Promise<{text:string, lane:Lane}>}
   */
  async complete(messages, { maxTokens, signal, attempts = 6 } = {}) {
    await this.init();
    const tried = new Set();
    let lastErr;
    for (let a = 0; a < attempts; a++) {
      if (signal && signal.aborted) throw new ProviderError('aborted', 'Cancelled');
      let pick = this.pick(tried.size < this.lanes.length ? tried : null);
      if (!pick) pick = this.pick(null);
      if (!pick) throw lastErr || new ProviderError('none', 'Aucun fournisseur IA disponible — ajoute une clé gratuite (BC XLF Studio: Manage API Keys).');
      if (pick.wait > 0) {
        if (pick.wait > 90000) throw lastErr || new ProviderError('rate', 'Toutes les limites gratuites sont atteintes pour le moment.');
        await sleep(pick.wait, signal);
        a--; // waiting is not an attempt
        if (signal && signal.aborted) throw new ProviderError('aborted', 'Cancelled');
        continue;
      }
      const lane = pick.lane;
      lane.inflight++;
      lane.stamps.push(Date.now());
      const t0 = Date.now();
      try {
        const text = await chat(lane, messages, { maxTokens, signal, fetchImpl: this.cfg.fetchImpl });
        lane.ok++; lane.failures = 0;
        lane.ms = lane.ms ? lane.ms * 0.7 + (Date.now() - t0) * 0.3 : Date.now() - t0;
        return { text, lane };
      } catch (e) {
        lastErr = e;
        const kind = e.kind || 'transient';
        if (kind === 'aborted') throw e;
        if (kind === 'json' && lane.json) { lane.json = false; a--; continue; }
        if (kind === 'extra' && lane.extra) { lane.extra = false; a--; continue; }
        lane.failures++;
        tried.add(lane);
        if (kind === 'rate') lane.cooldownUntil = Date.now() + (e.retryAfterMs || Math.min(60000, 4000 * 2 ** (lane.failures - 1)));
        else if (kind === 'auth') {
          for (const l of this.lanes) if (l.provider === lane.provider && l.key === lane.key) l.disabled = true;
          this.notices.push(`${lane.provider.label}: clé refusée (${e.status}) — vérifie-la dans Manage API Keys`);
        } else if (kind === 'model' || kind === 'bad') { lane.disabled = true; this.log(`[router] disabled ${lane.name}: ${e.message}`); }
        else if (kind === 'toolarge') throw e;
        else lane.cooldownUntil = Date.now() + Math.min(30000, 2000 * 2 ** (lane.failures - 1));
        this.log(`[router] ${lane.name} → ${kind}: ${String(e.message).slice(0, 160)}`);
      } finally {
        lane.inflight--;
      }
    }
    throw lastErr || new ProviderError('none', 'Échec de toutes les tentatives');
  }

  /** Effective parallelism = sum of lane concurrencies, capped. */
  parallelism() {
    const sum = this.lanes.filter((l) => !l.disabled).reduce((a, l) => a + l.concurrency, 0);
    return Math.max(1, Math.min(this.cfg.maxParallel || 8, sum));
  }

  stats() {
    return this.lanes.map((l) => ({ lane: l.name, ok: l.ok, failures: l.failures, disabled: l.disabled, avgMs: Math.round(l.ms) }));
  }
}

module.exports = { Router, Lane, sleep };
