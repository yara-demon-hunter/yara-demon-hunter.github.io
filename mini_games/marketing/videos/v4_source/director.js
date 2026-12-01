// Diretor do trailer v4: roda DENTRO da pagina do jogo (mesmos modulos reais) e e chamado quadro a quadro por record.py.
// window.__frame(f): f = numero do quadro de video (60 fps). Cada quadro de video roda 1 passo de jogo (1x) ou 2 (2x, o maximo).
(() => {
const FPS = 60;
const sec = (s) => Math.round(s * FPS);
let M = null;                    // modulos do jogo
let cur = null;                  // cena em andamento
const log = [];
window.__log = log;

// ---------- Linha do tempo (segundos de VIDEO). speed = passos de jogo por quadro de video: 1 ou 2 ----------
let SCENES = [
    { id: 'intro',   from: 0.0,  to: 5.8,  speed: (t) => (t < 2.4 ? 1 : 2), hero: 'hunter', wave: 2, build: 'fire', horde: 1.9, crowd: 12, title: true, captions: [[3.1, 5.5, 'FIRE RING \u00b7 CHILI BREATH']] },
    { id: 'azael',   from: 5.8,  to: 8.8,  speed: () => 2, hero: 'azael', wave: 5, build: 'azael', horde: 1.6, crowd: 16, fury: 1.0, captions: [[0.15, 1.0, 'COLD MOON \u00b7 FREEZING BREATH'], [1.2, 2.9, 'AZAEL \u00b7 BLOOD WALTZ']] },
    { id: 'gudran',  from: 8.8,  to: 11.8, speed: () => 2, hero: 'gudran', wave: 16, build: 'gudran', horde: 1.6, crowd: 16, fury: 1.0, captions: [[0.15, 1.0, 'COLD MOON \u00b7 FREEZING BREATH'], [1.2, 2.9, 'GUDRAN \u00b7 LORD\u2019S DECREE']] },
    { id: 'phoenix', from: 11.8, to: 14.4, speed: () => 2, hero: 'hunter', wave: 13, build: 'phoenix', horde: 1.8, crowd: 14, captions: [[0.2, 2.5, 'PHOENIX \u00b7 FLAMES OF THE TORCH']] },
    { id: 'duel',    from: 14.4, to: 18.4, speed: (t, c) => (c && c.dlgOn ? 1 : 2), hero: 'hunter', wave: 9, build: 'fire', horde: 0, crowd: 0, warm: 0.2, duel: 'SLIZORK', dlgSec: 2.5 },
    { id: 'outro',   from: 18.4, to: 20.0, speed: () => 1, outro: true }
];
window.__setScenes = (arr) => { SCENES = arr; cur = null; };
window.__scenes = SCENES;
window.__total = sec(20);

// ---------- Builds (ordem de compra na arvore; [id, niveis]) ----------
const BUILDS = {
    // Demon Hunter: Caminho da Chama (fogo) + lamina
    fire: [['torchKeeper', 1], ['chiliBreath', 5], ['torchBolts', 3], ['fireRing', 5], ['emberTrail', 5], ['emberEvolve', 1], ['flameBlade', 1], ['fireballs', 3]],
    // Fenix: Phoenix Pact, fenix que gira na tocha e Blue Torch
    phoenix: [['torchKeeper', 1], ['warmHearth', 2], ['undyingFlame', 2], ['phoenixPact', 1], ['torchWard', 3], ['fireTornado', 1], ['hearthPhoenix', 1], ['blueTorch', 1], ['chiliBreath', 5], ['torchBolts', 2], ['fireRing', 4]],
    // Azael: Caminho da Maldicao (gelo)
    azael: [['arcaneStudy', 3], ['chillAura', 5], ['absoluteZero', 5], ['permafrost', 1], ['creepingHex', 2]],
    // Gudran: gelo + chama
    gudran: [['torchKeeper', 1], ['arcaneStudy', 3], ['chillAura', 5], ['absoluteZero', 5], ['runeShield', 2]]
};

async function load() {
    const imp = (p) => import(location.origin + p);
    const [st, scr, night, spawner, tree, dash, save, heroes, dlg, mods, combat, boss, treeData, monsters, scenery] = await Promise.all([
        imp('/js/core/state.js'), imp('/js/ui/screens.js'), imp('/js/systems/night.js'), imp('/js/systems/spawner.js'), imp('/js/systems/tree.js'),
        imp('/js/systems/dash.js'), imp('/js/core/save.js'), imp('/data_model/heroes.js'), imp('/js/ui/dialogue.js'), imp('/js/systems/modifiers.js'),
        imp('/js/systems/combat.js'), imp('/data_model/bosses.js'), imp('/data_model/skill_tree/index.js'), imp('/data_model/monsters.js'), imp('/js/render/scenery.js')
    ]);
    M = { st, scr, night, spawner, tree, dash, save, heroes, dlg, mods, combat, boss, TREE: treeData.TREE_BY_ID, monsters, scenery };
    window.M = M;
}

// ---------- Interface do video: vinheta, titulos, legendas, fade ----------
let ui = null;
function buildUi() {
    const css = document.createElement('style');
    css.textContent = `
      #toasts, #torchHint, #mouseHint, .mouse-hint, .hud-hint, #hintBox { display:none !important; }
      #v4 { position:fixed; inset:0; z-index:99999; pointer-events:none; font-family:'Cinzel',Georgia,serif; }
      #v4 .shade { position:absolute; inset:0; background:radial-gradient(ellipse at 50% 50%, rgba(2,4,8,.35), rgba(2,4,8,.82)); opacity:0; }
      #v4 .fade { position:absolute; inset:0; background:#000; opacity:0; }
      #v4 .title { position:absolute; left:50%; top:38%; transform:translate(-50%,-50%); text-align:center; width:96%; opacity:0; }
      #v4 .start-title { font-size: min(6vw, 12vh); margin:0; }
      @media (min-aspect-ratio: 1/1) { .dlg-box { zoom: 1.55; } .dlg-portrait { zoom: 1.3; } }
      @media (max-aspect-ratio: 1/1) { #v4 .start-title { font-size: 7.2vw; } }
      #v4 .tag { margin-top:.6em; font-family:Inter,system-ui,sans-serif; font-style:italic; color:#cbd5e1; font-size:min(3.6vw,2.6vh); letter-spacing:.04em; text-shadow:0 2px 12px #000; }
      #v4 .cap { position:absolute; left:50%; bottom:11%; transform:translateX(-50%); white-space:nowrap; font-weight:800; letter-spacing:.2em; color:#fde4c8;
                 font-size:min(3.4vw,3vh); text-shadow:0 0 18px rgba(251,146,60,.7),0 2px 0 #1a0f08; opacity:0; padding:.35em 1em; }
    `;
    document.head.appendChild(css);
    const root = document.createElement('div');
    root.id = 'v4';
    root.innerHTML = `<div class="shade"></div>
      <div class="title"><h1 class="start-title"><span class="start-title-kicker">DEMON HUNTER:</span>THE LAST TORCH</h1><div class="tag">Protect the torch until dawn.</div></div>
      <div class="cap"></div><div class="fade"></div>`;
    document.body.appendChild(root);
    ui = { root, shade: root.querySelector('.shade'), fade: root.querySelector('.fade'), title: root.querySelector('.title'), tag: root.querySelector('.tag'), cap: root.querySelector('.cap') };
}
const clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => v * v * (3 - 2 * v);

// ---------- Cena ----------
function buy(list) {
    const { st, tree, TREE } = M;
    st.state.skillPoints = 9999;
    for (let pass = 0; pass < 12; pass++) {
        let any = false;
        for (const [id, n] of list) {
            const node = TREE[id];
            if (!node) { log.push('sem no ' + id); continue; }
            while (tree.getNodeLevel(node) < n && tree.buyNode(id)) any = true;
        }
        if (!any) break;
    }
    st.state.skillPoints = 0;
    log.push('build: ' + list.map(([id]) => id + '=' + tree.getNodeLevel(TREE[id])).join(' '));
}

async function setupScene(sc) {
    const { st, scr, night, save, heroes, mods } = M;
    const { state, player } = st;
    try { M.dlg.stopScene(); } catch (e) { /* sem conversa */ }
    // Heroi
    if (!save.save.unlockedHeroes.includes(sc.hero)) save.save.unlockedHeroes.push(sc.hero);
    save.save.hero = sc.hero;
    for (const k of Object.keys(heroes.HEROES)) if (heroes.HEROES[k]._v4mods) { heroes.HEROES[k].mods = heroes.HEROES[k]._v4mods; delete heroes.HEROES[k]._v4mods; }
    const h = heroes.HEROES[sc.hero];
    h._v4mods = h.mods; h.mods = { ...h.mods, damageTaken: -0.92 };       // o heroi aguenta a cena: o trailer nao morre
    scr.startGame();
    state.turn = sc.wave;
    night.startHour();
    state.run.startBests = { hour: 99, kills: 99999, stars: 9, embers: 99999, streak: 999 };   // sem selo NEW BEST
    if (sc.build) buy(BUILDS[sc.build]);
    mods.refreshModifiers();
    state.playerLevel = 9;
    player.hp = player.maxHp;
    cur = { sc, spawnAcc: 0, furyDone: false, dashT: 0, bossOn: false, dlgOn: false, duelStage: 0 };
    if (sc.crowd) ring(sc.crowd);
    // aquece: monstros ja em campo quando o corte abre
    for (let i = 0; i < sec(sc.warm ?? 1.5); i++) tick(sc, 0);
}

// ---------- Piloto: o heroi joga sozinho (anda, atira a adaga, da dash) ----------
function pilot() {
    const { st, dash } = M;
    const { state, player, joystick } = st;
    if (state.gameState !== 'PLAYING') { joystick.x = 0; joystick.y = 0; return; }
    state.skillPoints = 0;
    let best = null, bd = 1e9, near = null, nd = 1e9;
    for (const e of state.enemies) {
        if (e.hp <= 0) continue;
        const dc = Math.hypot(e.x - state.coreX, e.y - state.coreY);
        if (dc < bd) { bd = dc; best = e; }
        const dp = Math.hypot(e.x - player.x, e.y - player.y);
        if (dp < nd) { nd = dp; near = e; }
    }
    if (state.enemies.length > 0) state.knifeInput.stick.fire = true;
    if (near && nd < 150 && player.dashCharges > 0 && player.dashTimer <= 0 && (state.runTime * 10 | 0) % 7 === 0) {
        joystick.x = (near.x - player.x) / (nd || 1); joystick.y = (near.y - player.y) / (nd || 1);
        dash.tryDash();
    }
    if (best && bd < 300) {
        const dx = best.x - player.x, dy = best.y - player.y, d = Math.hypot(dx, dy) || 1;
        joystick.x = d > 60 ? dx / d : 0; joystick.y = d > 60 ? dy / d : 0;
    } else {
        const dx = state.coreX - player.x, dy = state.coreY - player.y, d = Math.hypot(dx, dy) || 1;
        joystick.x = d > 50 ? dx / d : 0; joystick.y = d > 50 ? dy / d : 0;
    }
}

// Multidao: monstros do cenario em anel em volta do heroi (a onda ja cheia quando o corte abre)
function ring(n, rMin = 150, rMax = 300) {
    const { st, spawner, monsters, scenery } = M;
    const { state, player } = st;
    for (let i = 0; i < n; i++) {
        const type = monsters.chooseMonsterType(state.turn, Math.random, scenery.getSceneryId());
        const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, r = rMin + Math.random() * (rMax - rMin);
        const e = spawner.addMonster(type, player.x + Math.cos(a) * r, player.y + Math.sin(a) * r);
        if (e) e.invuln = 0;
    }
}
// Mantem a onda cheia de monstros (mais vezes que o jogo normal) para o clipe mostrar varias ondas sendo destruidas
function feed(sc, dt) {
    const { st, spawner, monsters, scenery } = M;
    const { state } = st;
    if (!sc.horde || state.phase !== 'HUNT' || state.gameState !== 'PLAYING') return;
    cur.spawnAcc += dt * sc.horde;
    while (cur.spawnAcc > 0.3) {
        cur.spawnAcc -= 0.3;
        if (state.enemies.filter(e => !e.isBoss).length > 30) continue;
        const type = monsters.chooseMonsterType(state.turn, Math.random, scenery.getSceneryId());
        try {
            const spot = spawner.spawnSpotFor(type);
            if (spot) spawner.addMonster(type, spot.x, spot.y, { emerge: spot.emerge });
            else ring(1, 330, 420);
        } catch (e) { log.push('feed ' + e.message); }
    }
}

let furyAt = -1;
function tick(sc, tSceneSec) {
    const { st, combat } = M;
    const { state } = st;
    pilot();
    feed(sc, 1 / 60);
    // Fúria: enche a barra no instante marcado (o jogo anuncia com a faixa e solta o especial)
    if (sc.fury !== undefined && !cur.furyDone && tSceneSec >= sc.fury && state.phase === 'HUNT') {
        cur.furyDone = true;
        combat.triggerFrenzyUlt();
    }
    if (state.phase === 'HUNT' && state.hourPlan && sc.horde) { state.goldVacuum = false; }
    window.__step();
}

window.__frame = async (f) => {
    if (!M) { await load(); buildUi(); }
    const t = f / FPS;
    const sc = SCENES.find(s => t >= s.from && t < s.to) ?? SCENES[SCENES.length - 1];
    const ts = t - sc.from;
    if (!cur || cur.sc !== sc) {
        if (sc.outro) { try { M.dlg.stopScene(); } catch (e) { /* ok */ } cur = { sc }; }
        else {
            await setupScene(sc);
            if (sc.duel) startDuel(sc);
        }
    }
    const speed = sc.speed ? sc.speed(ts, cur) : 1;
    for (let i = 0; i < (sc.outro ? 1 : speed); i++) {
        if (sc.outro) window.__step();
        else if (cur.dlgOn) { dialogueTick(); window.__step(); }
        else tick(sc, ts);
    }
    drawUi(sc, ts, t);
    window.__syncAnims();
};

// ---------- Duelo: o chefe chega, os dois conversam, a luta comeca ----------
function startDuel(sc) {
    const { st, spawner, dlg } = M;
    const { state, player } = st;
    state.hourPlan.hordes = []; state.hourPlan.elites = [];
    state.hourPlan.boss = sc.duel; state.hourPlan.bossCalled = true;
    state.enemies.length = 0;
    state.bossSpawnAt = null;
    try { spawner.spawnBoss(); } catch (e) { log.push('boss ' + e.message); }
    const boss = state.enemies.find(e => e.isBoss);
    if (boss) { boss.x = player.x + 120; boss.y = player.y - 90; }
    cur.dlgOn = true; cur.dlgStart = window.__now(); cur.dlgK = -1;
    dlg.playBossIntro(sc.duel, () => { cur.dlgOn = false; });
}
function dialogueTick() {
    // cada fala: aos 0.45 s completa a linha; aos 0.8 s passa para a proxima
    const el = window.__now() - cur.dlgStart;
    const k = Math.floor((el - 450) / 400);
    if (k > cur.dlgK && el >= 450) { cur.dlgK = k; document.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', bubbles: true, cancelable: true })); }
}

// ---------- Interface por quadro ----------
function drawUi(sc, ts, t) {
    // fade nos cortes (4 quadros pretos de cada lado) e na abertura/fechamento
    const dur = sc.to - sc.from;
    const edge = 5 / FPS;
    let fade = 0;
    if (sc.from > 0) fade = Math.max(fade, 1 - clamp(ts / edge));
    if (sc.to < 20) fade = Math.max(fade, 1 - clamp((dur - ts) / edge));
    if (t < 0.25) fade = Math.max(fade, 1 - t / 0.25);
    if (t > 19.7) fade = Math.max(fade, (t - 19.7) / 0.3);
    ui.fade.style.opacity = String(fade);
    // titulo de abertura (aparece, segura, sobe e some)
    let ti = 0, shade = 0, tag = 1;
    if (sc.title) {
        const a = ease(clamp((t - 0.35) / 0.9)), b = 1 - ease(clamp((t - 2.5) / 0.7));
        ti = a * b; shade = b * 0.9;
        ui.title.style.transform = `translate(-50%,-50%) scale(${1 + 0.06 * (1 - a) + 0.03 * (1 - b)})`;
        ui.tag.style.opacity = String(ease(clamp((t - 1.0) / 0.7)));
    }
    if (sc.outro) {
        const a = ease(clamp((t - 18.75) / 0.55));
        ti = a; shade = a * 0.92;
        ui.title.style.transform = `translate(-50%,-50%) scale(${1.04 - 0.04 * a})`;
        ui.tag.style.opacity = String(ease(clamp((t - 19.2) / 0.4)));
    }
    ui.title.style.opacity = String(ti);
    ui.shade.style.opacity = String(shade);
    // legendas: [inicio, fim, texto] em segundos da cena
    const cap = (sc.captions ?? []).find(([a0, a1]) => ts >= a0 && ts < a1);
    if (cap) {
        ui.cap.textContent = cap[2];
        ui.cap.style.opacity = String(ease(clamp((ts - cap[0]) / 0.2)) * (1 - ease(clamp((ts - (cap[1] - 0.2)) / 0.2))));
    } else ui.cap.style.opacity = '0';
}
})();
