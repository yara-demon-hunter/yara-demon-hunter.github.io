// Relogio virtual: o jogo so anda quando window.__step(ms) e chamado. rAF, setTimeout, setInterval, performance.now e Date.now
// seguem esse relogio; Math.random tem semente. Assim a gravacao quadro a quadro e exata, em qualquer velocidade da maquina.
(() => {
    let now = 1000, seq = 1, rafSeq = 1;
    const timers = new Map();
    let rafs = new Map();
    performance.now = () => now;
    Date.now = () => 1790000000000 + now;
    window.requestAnimationFrame = (cb) => { const id = rafSeq++; rafs.set(id, cb); return id; };
    window.cancelAnimationFrame = (id) => { rafs.delete(id); };
    window.setTimeout = (cb, ms = 0, ...args) => { const id = seq++; timers.set(id, { at: now + Math.max(0, +ms || 0), cb, args, every: 0, n: id }); return id; };
    window.setInterval = (cb, ms = 0, ...args) => { const id = seq++; const e = Math.max(1, +ms || 1); timers.set(id, { at: now + e, cb, args, every: e, n: id }); return id; };
    window.clearTimeout = window.clearInterval = (id) => { timers.delete(id); };
    // Math.random com semente (mulberry32)
    let s = 20261129;
    window.__seed = (v) => { s = v >>> 0; };
    Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.__now = () => now;
    // Avanca 1 quadro de 1/60 s: timers vencidos e depois os rAF pendentes
    window.__step = (ms = 1000 / 60) => {
        now += ms;
        for (let guard = 0; guard < 5000; guard++) {
            let next = null;
            for (const t of timers.values()) if (t.at <= now && (!next || t.at < next.at || (t.at === next.at && t.n < next.n))) next = t;
            if (!next) break;
            if (next.every) next.at += next.every; else timers.delete(next.n);
            try { next.cb(...next.args); } catch (e) { console.error(e); }
        }
        const run = rafs; rafs = new Map();
        for (const cb of run.values()) { try { cb(now); } catch (e) { console.error(e); } }
    };
    // Animacoes de CSS (faixas, banners, dialogos) tambem seguem o relogio virtual
    const born = new WeakMap();
    window.__syncAnims = () => {
        for (const a of document.getAnimations()) {
            if (!born.has(a)) born.set(a, now - (a.currentTime || 0));
            if (a.playState !== 'paused') a.pause();
            a.currentTime = now - born.get(a);
        }
    };
})();
