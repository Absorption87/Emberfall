/* Golden-master harness: makes the game fully deterministic.
   Seeded Math.random, a virtual clock, virtual timers and manually stepped animation frames. */
(() => {
  let s = 1234567;
  Math.random = function () { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let now = 1000;
  performance.now = () => now;
  Date.now = () => 1700000000000 + now;
  const tm = []; let tid = 1;
  window.setTimeout = (f, d = 0, ...a) => { const id = tid++; tm.push({ id, at: now + Math.max(0, +d || 0), f, a, rep: 0 }); return id; };
  window.setInterval = (f, d = 0, ...a) => { const id = tid++; const r = Math.max(1, +d || 0); tm.push({ id, at: now + r, f, a, rep: r }); return id; };
  window.clearTimeout = window.clearInterval = id => { const i = tm.findIndex(t => t.id === id); if (i >= 0) tm.splice(i, 1); };
  let rafs = [];
  window.requestAnimationFrame = f => { rafs.push(f); return rafs.length; };
  window.cancelAnimationFrame = () => {};
  window.requestIdleCallback = f => setTimeout(() => f({ timeRemaining: () => 50, didTimeout: false }), 1);
  window.__step = (n = 1, ms = 1000 / 60) => {
    for (let i = 0; i < n; i++) {
      now += ms;
      for (let guard = 0; guard < 1000; guard++) {
        tm.sort((a, b) => a.at - b.at || a.id - b.id);
        const t = tm[0]; if (!t || t.at > now) break;
        if (t.rep) t.at += t.rep; else tm.shift();
        try { t.f(...t.a); } catch (e) { console.error('timer', e && e.message); }
      }
      const r = rafs; rafs = [];
      for (const f of r) { try { f(now); } catch (e) { console.error('raf', e && e.message); } }
    }
  };
  /* stable serializer for digests */
  const hashTA = a => { let h = 2166136261; for (let i = 0; i < a.length; i++) { h ^= a[i] & 255; h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
  window.__ser = (o, depth = 0, seen = new WeakSet(), skip = window.__skipKeys || {}) => {
    if (o === null || o === undefined) return o === null ? null : '∅';
    const t = typeof o;
    if (t === 'number') return Number.isFinite(o) ? Math.round(o * 1000) / 1000 : String(o);
    if (t === 'string' || t === 'boolean') return o;
    if (t === 'function') return 'ƒ';
    if (t !== 'object') return String(o);
    if (typeof Element !== 'undefined' && o instanceof Element) return '<' + o.tagName + '>';
    if (o instanceof CanvasRenderingContext2D || o instanceof CanvasGradient || (typeof Image !== 'undefined' && o instanceof Image)) return '<ctx>';
    if (ArrayBuffer.isView(o)) return 'ta' + o.length + ':' + hashTA(o);
    if (depth > 9) return '…';
    if (seen.has(o)) return '↺';
    seen.add(o);
    let r;
    if (Array.isArray(o)) r = o.map(v => __ser(v, depth + 1, seen, skip));
    else if (o instanceof Map) r = { '<Map>': [...o.entries()].map(([k, v]) => [String(k), __ser(v, depth + 1, seen, skip)]) };
    else if (o instanceof Set) r = { '<Set>': [...o].map(v => __ser(v, depth + 1, seen, skip)) };
    else { r = {}; for (const k of Object.keys(o).sort()) { if (skip[k]) continue; r[k] = __ser(o[k], depth + 1, seen, skip); } }
    seen.delete(o);
    return r;
  };
})();
