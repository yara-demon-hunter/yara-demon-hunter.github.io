import { markMapSeen } from './hints.js';
import { CAMPAIGN } from '../../data_model/campaign.js';
import { MAP_LAYOUT } from '../../data_model/map_layout.js';
import { HEROES } from '../../data_model/heroes.js';
import { save } from '../core/save.js';
import { audio, state } from '../core/state.js';
import { resetQuickPick } from './quick_pick.js';
import { startWaveReplay } from '../systems/night.js';
import { NIGHT } from '../../data_model/night.js';
import { CAMPAIGN as CAMP, screenIndexOf, startsNewScreen } from '../../data_model/campaign.js';
import { BOSS_MODELS, chooseBossType } from '../../data_model/bosses.js';
import { currentProfile } from '../render/scenery.js';

// --- O MAPA ENTRE AS TELAS ---
// Depois do chefe de uma tela, o mapa (images/map/map.webp) aparece e o retrato do herói anda pelo caminho pontilhado até a tela seguinte
// (data_model/campaign.js: node e leg de cada tela, em pixels da imagem). Quando chega, CONTINUE (ou toque, Enter, espaço) começa a próxima onda.
const ANIMATION_SECONDS = MAP_LAYOUT.walk?.seconds ?? 2.8;
const HERO_FALLBACK = 'images/characters/demon-hunter-small.webp';

const screen = () => document.getElementById('mapScreen');
let raf = 0;
let onDone = null;
let arrived = false;

const [MAP_W, MAP_H] = CAMPAIGN.map.size;
const pct = ([x, y]) => [`${(x / MAP_W) * 100}%`, `${(y / MAP_H) * 100}%`];
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2);

// Ponto a uma fração (0 a 1) do comprimento do caminho
function pointAlong(points, k) {
    const lengths = [];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        const d = Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
        lengths.push(d);
        total += d;
    }
    let want = k * total;
    for (let i = 0; i < lengths.length; i++) {
        if (want <= lengths[i] || i === lengths.length - 1) {
            const t = lengths[i] ? Math.min(1, want / lengths[i]) : 0;
            return [points[i][0] + (points[i + 1][0] - points[i][0]) * t, points[i][1] + (points[i + 1][1] - points[i][1]) * t];
        }
        want -= lengths[i];
    }
    return points[points.length - 1];
}

const fillText = (template, from, to) => template.replace('{to}', CAMPAIGN.screens[to].name).replace('{from}', CAMPAIGN.screens[from].name);

// Textos por cima do mapa (MAP_LAYOUT.labels): o tamanho é em pixels da imagem do mapa e acompanha a largura dela (unidades cqw do .map-frame)
export const FONTS = { cinzel: "'Cinzel', serif", inter: "'Inter', sans-serif" };
function buildLabels() {
    const host = document.getElementById('mapLabels');
    host.textContent = '';
    for (const l of MAP_LAYOUT.labels ?? []) {
        const el = document.createElement('div');
        el.className = 'map-label' + (l.shadow === false ? '' : ' has-shadow');
        el.textContent = l.text;
        [el.style.left, el.style.top] = pct([l.x, l.y]);
        el.style.setProperty('--s', l.size);
        el.style.setProperty('--rot', `${l.rot ?? 0}deg`);
        el.style.color = l.color;
        el.style.fontFamily = FONTS[l.font] ?? FONTS.cinzel;
        el.style.fontWeight = l.weight ?? 700;
        el.style.fontStyle = l.italic ? 'italic' : 'normal';
        el.style.opacity = l.opacity ?? 1;
        host.appendChild(el);
    }
}

function buildNodes(from, to) {
    const host = document.getElementById('mapNodes');
    host.textContent = '';
    CAMPAIGN.screens.forEach((s, i) => {
        const node = document.createElement('i');
        // já passou: dourada · a próxima (destino): vermelha pulsando · as que ainda faltam: vermelhas (mostram para onde vamos)
        node.className = 'map-node' + (i <= from ? ' is-done' : i === to ? ' is-next' : ' is-ahead');
        node.style.setProperty('--done', MAP_LAYOUT.nodes.done);
        node.style.setProperty('--idle', MAP_LAYOUT.nodes.idle);
        node.style.setProperty('--next', MAP_LAYOUT.nodes.next);
        node.style.width = `${MAP_LAYOUT.nodes.size}%`;
        [node.style.left, node.style.top] = pct(s.node);
        node.title = s.name;
        host.appendChild(node);
        // As ondas da tela, como no Ranks: cada onda mostra ★★★ (as que ganhou acesas, as que faltam apagadas); a última é a do chefe (caveira)
        const waves = document.createElement('div');
        waves.className = 'map-waves';
        [waves.style.left, waves.style.top] = pct(starsPos(i, s));
        let total = 0;
        for (let j = 1; j <= CAMP.wavesPerScreen; j++) {
            const wave = i * CAMP.wavesPerScreen + j;
            const won = wave < state.turn;
            const earned = won ? Math.min(3, state.run?.waveStars?.[wave] ?? 0) : 0;
            total += earned;
            const slot = document.createElement('span');
            const isBossWave = !!chooseBossType(wave, HEROES[save.hero]?.model ?? 'hunter');
            slot.className = 'mw-slot' + (isBossWave ? ' is-boss' : '') + (won ? ' is-won' : wave === state.turn ? ' is-now' : '');
            const replayable = replayEnabled && wave < state.turn;
            if (replayable) { slot.classList.add('is-replayable'); slot.dataset.wave = wave; }
            slot.title = `Wave ${wave}${isBossWave ? ' (boss)' : ''}${won ? `: ${earned} of 3 stars` : ''}${replayable ? ' · click to play it again (practice)' : ''}`;
            slot.innerHTML = [0, 1, 2].map(k => `<i class="mw-star${k < earned ? ' is-on' : ''}">★</i>`).join('');
            waves.appendChild(slot);
        }
        host.appendChild(waves);
        // Resumo para telas pequenas (no celular os 9 ★ não cabem): ★ ganhas / possíveis nesta tela
        const sum = document.createElement('div');
        sum.className = 'map-sum' + (total === CAMP.wavesPerScreen * 3 ? ' is-full' : '');
        if (replayEnabled && i * CAMP.wavesPerScreen + 1 < state.turn) { sum.classList.add('is-replayable'); sum.dataset.screen = i; }
        [sum.style.left, sum.style.top] = pct(starsPos(i, s));
        sum.textContent = `★ ${total}/${CAMP.wavesPerScreen * 3}`;
        host.appendChild(sum);
        host.appendChild(buildBossFaces(s.node, i, to >= 0));
    });
}

// Os chefes de cada tela, em silhueta escura (misteriosos) embaixo das ondas; quem já caiu aparece colorido com o nome no toque/passar do mouse.
// reveal: o mapa abriu logo depois do chefe cair (caminhada entre telas): a cara dele se acende ali, como troféu.
const bossPortrait = (type) => BOSS_MODELS[type].portraitImage ?? HEROES[BOSS_MODELS[type].heroKey]?.portraitImage ?? HERO_FALLBACK;
// Tamanho, espaço, escuro e bordas das caras (MAP_LAYOUT.bosses; o editor do mapa grava lá): viram variáveis de CSS (css/components/map.css)
// O retrato do herói: tamanho do aparelho (MAP_LAYOUT.profiles.<perfil>.marker, ou MAP_LAYOUT.marker no desktop). No celular a ponta é proporcional ao
// retrato e ele fica todo acima do ponto da tela (senão desce sobre as estrelas); no desktop continua como era.
function markerPlace(marker) {
    const prof = bossProfile();
    const size = prof?.marker ?? MAP_LAYOUT.marker.size;
    marker.style.width = `${size}%`;
    if (prof) {
        marker.style.setProperty('--mk-tip', `${(size * 0.07).toFixed(2)}cqw`);
        marker.style.setProperty('--mk-y', `calc(-100% - ${(size * 0.07 + 0.2).toFixed(2)}cqw)`);
    } else {
        marker.style.removeProperty('--mk-tip');
        marker.style.removeProperty('--mk-y');
    }
}
// Onde ficam as estrelas das ondas de cada tela (o CENTRO delas), por aparelho: profiles.<perfil>.stars[i], screens[i].stars no desktop; sem posição, logo abaixo do ponto
const starsPos = (i, s) => bossProfile()?.stars?.[i] ?? s.stars ?? [s.node[0], s.node[1] + 42];
// Deslocamento do retrato do herói em relação ao ponto da tela (em pixels do mapa), por aparelho: profiles.<perfil>.markerOffset ou marker.offset no desktop.
// O ponto e o caminho não mudam; só o retrato sobe/desce/anda de lado (a altura em relação às estrelas, por exemplo).
function withMarkerOffset(p) {
    const prof = bossProfile();
    const [dx, dy] = (prof ? prof.markerOffset : MAP_LAYOUT.marker.offset) ?? [0, 0];          // cada aparelho começa do zero (não herda o do desktop)
    return [p[0] + dx, p[1] + dy];
}
// Cada aparelho tem o seu: desktop usa MAP_LAYOUT.bosses e screens[i].boss; celular deitado e em pé usam MAP_LAYOUT.profiles.<perfil> (tamanho, espaço e posição próprios)
const bossProfile = () => MAP_LAYOUT.profiles?.[currentProfile()] ?? null;
function applyBossStyle(el, B = MAP_LAYOUT.bosses ?? {}) {
    const prof = bossProfile();
    el.style.setProperty('--mb-size', prof?.size ?? B.size ?? 3.8);
    el.style.setProperty('--mb-gap', prof?.gap ?? B.gap ?? 0.6);
    el.style.setProperty('--mb-dark', B.darkness ?? 1);
    el.style.setProperty('--mb-border', B.border ?? '#f87171');
    el.style.setProperty('--mb-border-won', B.beatenBorder ?? '#fbbf24');
}
function buildBossFaces(node, screenIndex, walking) {
    const box = document.createElement('div');
    box.className = 'map-bosses';
    [box.style.left, box.style.top] = pct(bossProfile()?.boss?.[screenIndex] ?? CAMPAIGN.screens[screenIndex].boss ?? [node[0], node[1] + 117]);       // o centro do grupo (editor do mapa); sem posição, embaixo do ponto
    applyBossStyle(box);
    const model = HEROES[save.hero]?.model ?? 'hunter';
    for (let j = 1; j <= CAMP.wavesPerScreen; j++) {
        const wave = screenIndex * CAMP.wavesPerScreen + j;
        const type = chooseBossType(wave, model);
        if (!type || !BOSS_MODELS[type]) continue;
        const beaten = wave < state.turn;
        const face = document.createElement('span');
        face.className = 'mb-face' + (beaten ? ' is-beaten' : '') + (beaten && walking && wave === state.turn - 1 ? ' is-reveal' : '');
        face.title = beaten ? BOSS_MODELS[type].name : `Boss on wave ${wave}: unknown`;
        const img = document.createElement('img');
        img.src = bossPortrait(type);
        img.alt = '';
        img.draggable = false;
        face.appendChild(img);
        box.appendChild(face);
    }
    return box;
}

// A moldura de jogo em volta do mapa: herói, estrelas e ouro no alto; a trilha das 6 telas, a legenda e o chefe que espera, embaixo
function fillHud(here, target) {
    const hero = HEROES[save.hero];
    document.getElementById('mapHeroCard').src = hero?.portraitImage ?? HERO_FALLBACK;
    document.getElementById('mapHeroName').textContent = (hero?.name ?? 'Hero').toUpperCase();
    document.getElementById('mapHeroLevel').textContent = `LV ${state.playerLevel}`;
    document.getElementById('mapStars').textContent = state.run?.stars ?? 0;
    document.getElementById('mapGold').textContent = state.coins ?? 0;
    // Trilha: uma casa por tela, com as ondas vencidas e as estrelas
    const rail = document.getElementById('mapRail');
    rail.textContent = '';
    CAMPAIGN.screens.forEach((s, i) => {
        let won = 0;
        let stars = 0;
        for (let j = 1; j <= CAMP.wavesPerScreen; j++) {
            const wave = i * CAMP.wavesPerScreen + j;
            if (wave < state.turn) { won++; stars += state.run?.waveStars?.[wave] ?? 0; }
        }
        const seg = document.createElement('div');
        seg.className = 'rail-seg' + (i === target ? ' is-target' : '') + (i === here ? ' is-here' : '') + (won === CAMP.wavesPerScreen ? ' is-done' : '');
        seg.innerHTML = `<b></b><span></span><i style="width:${(won / CAMP.wavesPerScreen) * 100}%"></i>`;
        seg.querySelector('b').textContent = s.name;
        seg.querySelector('span').textContent = won ? `${won}/${CAMP.wavesPerScreen} · ★${stars}` : `0/${CAMP.wavesPerScreen}`;
        rail.appendChild(seg);
    });
    // O chefe que fecha a tela onde o herói vai jogar
    const idx = target >= 0 ? target : here;
    // O próximo chefe da tela (o primeiro ainda não vencido; a tela do Castle tem três)
    const waves = Array.from({ length: CAMP.wavesPerScreen }, (_, k) => idx * CAMP.wavesPerScreen + k + 1);
    const hm = hero?.model ?? 'hunter';
    const bossWave = waves.find(w => chooseBossType(w, hm) && w >= state.turn) ?? [...waves].reverse().find(w => chooseBossType(w, hm)) ?? waves[waves.length - 1];
    const boss = chooseBossType(bossWave, hero?.model ?? 'hunter');
    const next = document.getElementById('mapNext');
    next.textContent = '';
    if (boss && BOSS_MODELS[boss]) {
        const beaten = bossWave < state.turn;
        next.textContent = beaten ? `✔ ${BOSS_MODELS[boss].name} defeated` : `☠ Boss on wave ${bossWave}: ???`;
        next.classList.toggle('is-beaten', beaten);
    }
}

// Jogar uma onda já vencida de novo (só no acampamento): clicar na onda no mapa abre este aviso. É treino: o aviso diz o que vale e o que não vale
let replayEnabled = false;
let replayDuringHunt = false;               // o mapa foi aberto no meio da batalha: treinar faz a onda em andamento recomeçar depois
const replayBox = () => document.getElementById('mapReplay');
function confirmReplay(wave) {
    const hm = HEROES[save.hero]?.model ?? 'hunter';
    const boss = chooseBossType(wave, hm);
    const stars = Math.min(3, save.waveBests?.[wave]?.stars ?? 0);
    const screenName = CAMPAIGN.screens[screenIndexOf(wave)].name;
    replayBox().innerHTML = `<div class="mr-card">
        <h3>PLAY WAVE ${wave} AGAIN?</h3>
        <p class="mr-where">${screenName}${boss && BOSS_MODELS[boss] ? ` · boss: ${BOSS_MODELS[boss].name}` : ''} · your best: <b class="mr-best">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</b></p>
        <div class="mr-rules">
            <div class="mr-rule is-no"><i>🚫</i><span><b>No gold and no XP</b> from this wave. Nothing you earn here is kept.</span></div>
            <div class="mr-rule is-yes"><i>★</i><span><b>Beat your best stars</b> and you win the extra gold and, with ★★★, a skill point.</span></div>
            <div class="mr-rule"><i>🛡️</i><span>Full health, and losing costs nothing. ${replayDuringHunt ? 'Then the wave you were fighting starts over.' : 'You come back to camp.'}</span></div>
            ${replayDuringHunt ? '<div class="mr-rule is-warn"><i>⚠️</i><span><b>The wave in progress restarts</b> when you come back (its kills and quota are lost).</span></div>' : ''}
        </div>
        <div class="mr-actions"><button class="start-btn mr-go" type="button" data-wave="${wave}">▶ PLAY</button><button class="start-btn start-btn-dark mr-back" type="button">CANCEL</button></div>
    </div>`;
    replayBox().classList.remove('hidden');
}
// Telas pequenas (as ondas não cabem no mapa): tocar no resumo da tela lista as ondas dela
function chooseReplay(screenIndex) {
    const hm = HEROES[save.hero]?.model ?? 'hunter';
    const waves = Array.from({ length: CAMP.wavesPerScreen }, (_, j) => screenIndex * CAMP.wavesPerScreen + j + 1).filter(w => w < state.turn);
    const buttons = waves.map((w) => {
        const stars = Math.min(3, save.waveBests?.[w]?.stars ?? 0);
        return `<button class="mr-wave${chooseBossType(w, hm) ? ' is-boss' : ''}${stars === 3 ? ' is-perfect' : ''}" type="button" data-wave="${w}">Wave ${w}<span class="mr-stars">${[0, 1, 2].map(k => `<i class="${k < stars ? 'is-on' : ''}">★</i>`).join('')}</span></button>`;
    }).join('');
    replayBox().innerHTML = `<div class="mr-card"><h3>${CAMPAIGN.screens[screenIndex].name}</h3><p>Pick a wave to play again (practice)</p><div class="mr-waves">${buttons}</div><button class="start-btn start-btn-dark mr-back" type="button">CANCEL</button></div>`;
    replayBox().classList.remove('hidden');
}

// O X de fechar só existe no mapa parado (o de ver onde você está); na caminhada entre telas o botão é o CONTINUE
function setCloseButton(visible) {
    document.getElementById('btnMapClose').hidden = !visible;
    document.querySelector('.map-head').classList.toggle('has-close', visible);
}

function finish() {
    if (!arrived) return;
    window.removeEventListener('keydown', onKey);
    screen().classList.add('hidden');
    markMap(false);
    const done = onDone;
    onDone = null;
    done?.();
}

function onKey(e) {
    if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (arrived) finish();                       // a caminhada depois do chefe NÃO se pula: só dá para continuar quando o herói chega
    }
}

let arriveNow = () => {};

// from, to: índices das telas (CAMPAIGN.screens). callback: roda quando o jogador continua.
// O mapa está na tela? (a caminhada entre telas ou o mapa aberto pelo ícone). Enquanto está, ninguém gasta pontos de skill: a escolha rápida, a tela de status e a compra
// de nós ficam bloqueadas (quick_pick.js, status.js, tree.js) e o HUD de pontos some (body.is-map-open em css/components/map.css)
export function isMapOpen() {
    const root = document.getElementById('mapScreen');
    return state.gameState === 'MAP' || (!!root && !root.classList.contains('hidden'));
}
function markMap(open) {
    document.body.classList.toggle('is-map-open', open);
    if (open) resetQuickPick();                       // uma escolha de skill que estava para abrir não abre por cima do mapa
}

export function showMapTransition(from, to, callback) {
    const root = screen();
    const leg = CAMPAIGN.screens[from].leg;
    if (!root || !leg) { callback(); return; }
    cancelAnimationFrame(raf);
    onDone = callback;
    arrived = false;
    setCloseButton(false);
    document.getElementById('mapImg').src = CAMPAIGN.map.src;
    document.getElementById('mapHero').src = HEROES[save.hero]?.portraitImage ?? HERO_FALLBACK;
    document.getElementById('mapTitle').textContent = fillText(MAP_LAYOUT.texts.title, from, to);
    document.getElementById('mapSub').textContent = fillText(MAP_LAYOUT.texts.sub, from, to);
    const btn = document.getElementById('btnMapContinue');
    btn.disabled = true;
    btn.textContent = MAP_LAYOUT.texts.button;
    replayEnabled = false;
    document.getElementById('mapReplay').classList.add('hidden');
    buildNodes(from, to);
    buildLabels();
    fillHud(from, to);
    const marker = document.getElementById('mapMarker');
    markerPlace(marker);
    marker.style.setProperty('--border', MAP_LAYOUT.marker.border);
    marker.style.setProperty('--border-w', `${MAP_LAYOUT.marker.borderWidth}px`);
    const place = (p) => { [marker.style.left, marker.style.top] = pct(withMarkerOffset(p)); };
    place(leg[0]);
    root.classList.remove('hidden');
    markMap(true);
    window.addEventListener('keydown', onKey);

    const arrive = () => {
        cancelAnimationFrame(raf);
        place(leg[leg.length - 1]);
        marker.classList.add('is-arrived');
        document.querySelector('.map-node.is-next')?.classList.add('is-done');
        arrived = true;
        btn.disabled = false;
        btn.focus?.();
    };
    arriveNow = arrive;
    marker.classList.remove('is-arrived');
    const start = performance.now() + 450;           // um respiro antes de andar
    const step = (now) => {
        const k = Math.max(0, Math.min(1, (now - start) / (ANIMATION_SECONDS * 1000)));
        place(pointAlong(leg, easeInOut(k)));
        if (k >= 1) arrive();
        else raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
}

// O mapa parado: o retrato do herói fica em cima da tela onde ele está agora (só olhar; o botão volta). subtitle: o texto de cima (ex.: "WAVE 8 OF 30")
export function showMapHere(index, subtitle, callback, { canReplay = false, duringHunt = false } = {}) {
    const root = screen();
    if (!root) { callback?.(); return; }
    cancelAnimationFrame(raf);
    onDone = callback;
    arrived = true;
    setCloseButton(true);
    document.getElementById('mapImg').src = CAMPAIGN.map.src;
    document.getElementById('mapHero').src = HEROES[save.hero]?.portraitImage ?? HERO_FALLBACK;
    document.getElementById('mapTitle').textContent = `YOU ARE IN THE ${CAMPAIGN.screens[index].name}`;
    document.getElementById('mapSub').textContent = subtitle ?? '';
    const btn = document.getElementById('btnMapContinue');
    btn.disabled = false;
    btn.textContent = 'BACK ◀';
    replayEnabled = canReplay;
    replayDuringHunt = duringHunt;
    document.getElementById('mapReplay').classList.add('hidden');
    buildNodes(index, -1);
    buildLabels();
    fillHud(index, -1);
    const marker = document.getElementById('mapMarker');
    markerPlace(marker);
    marker.style.setProperty('--border', MAP_LAYOUT.marker.border);
    marker.style.setProperty('--border-w', `${MAP_LAYOUT.marker.borderWidth}px`);
    [marker.style.left, marker.style.top] = pct(withMarkerOffset(CAMPAIGN.screens[index].node));
    marker.classList.add('is-arrived');
    arriveNow = () => {};
    root.classList.remove('hidden');
    markMap(true);
    window.addEventListener('keydown', onKey);
}

// Abre o mapa parado de dentro do jogo (ícone do mapa no HUD e no acampamento, tecla M): na caçada pausa o jogo enquanto o mapa está aberto
export function openMapView() {
    const from = state.gameState;
    if (from !== 'PLAYING' && from !== 'CAMP') return;
    if (!screen().classList.contains('hidden')) return;
    markMapSeen();                  // o jogador conhece o mapa: o ícone para de pulsar e o jogo não o abre sozinho no acampamento
    // No acampamento, o herói está na tela da onda que acabou; mas se essa foi a última da tela, ele já chegou na tela nova (o mapa andou até lá antes do acampamento)
    const wave = from === 'CAMP' ? (startsNewScreen(state.turn) ? state.turn : Math.max(1, state.turn - 1)) : state.turn;
    if (from === 'PLAYING') {
        state.gameState = 'MAP';
        audio.setPaused(true);
    }
    showMapHere(screenIndexOf(wave), `WAVE ${wave} OF ${NIGHT.hours}`, () => {
        if (from === 'PLAYING' && state.gameState === 'MAP') {
            state.knifeInput.stick.fire = false;
            state.gameState = 'PLAYING';
            audio.setPaused(false);
        }
    // TREINO DESLIGADO (nov/2026): jogar uma onda de novo deixava o herói forte demais tirar ★★★ nas ondas fáceis (troféu Constellation). Para voltar, troque
    // `canReplay: false` pela linha comentada e apague o `return false` do começo de startWaveReplay (js/systems/night.js).
    // }, { canReplay: state.turn > 1 && !state.replay && (from === 'CAMP' || state.phase === 'HUNT'), duringHunt: from === 'PLAYING' });
    }, { canReplay: false, duringHunt: from === 'PLAYING' });
}

// No portal a rede é mais lenta: o mapa (440 KB) e os retratos só começavam a baixar quando o mapa abria, e as estrelas, o herói e o resto
// apareciam antes da imagem. Aqui tudo baixa em segundo plano, logo depois que a caçada já está rodando.
const preloaded = [];
function preloadMapImages() {
    const model = HEROES[save.hero]?.model ?? 'hunter';
    const urls = new Set([CAMPAIGN.map.src, HEROES[save.hero]?.portraitImage ?? HERO_FALLBACK]);
    for (let wave = 1; wave <= CAMP.wavesPerScreen * CAMPAIGN.screens.length; wave++) {
        const type = chooseBossType(wave, model);
        if (type && BOSS_MODELS[type]) urls.add(bossPortrait(type));
    }
    urls.forEach((src) => {
        const img = new Image();
        img.src = src;
        img.decode?.().catch(() => {});
        preloaded.push(img);                         // guarda a referência: o navegador não solta a imagem do cache
    });
}

export function setupMapScreen() {
    setTimeout(preloadMapImages, 5000);
    document.getElementById('btnMap').addEventListener('click', openMapView);
    document.getElementById('btnCampMap').addEventListener('click', openMapView);
    window.addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !e.ctrlKey && !e.metaKey && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) openMapView(); });
    document.getElementById('btnMapContinue').addEventListener('click', () => { if (arrived) finish(); });
    // Clicar numa onda já vencida no mapa (no acampamento) abre o aviso do treino
    document.getElementById('mapNodes').addEventListener('click', (e) => {
        const slot = e.target.closest('.mw-slot.is-replayable');
        const sum = e.target.closest('.map-sum.is-replayable');
        if (slot) confirmReplay(Number(slot.dataset.wave));
        else if (sum) chooseReplay(Number(sum.dataset.screen));
    });
    replayBox().addEventListener('click', (e) => {
        e.stopPropagation();
        if (e.target.closest('.mr-back') || e.target === replayBox()) { replayBox().classList.add('hidden'); return; }
        const wave = e.target.closest('.mr-wave');
        if (wave) { confirmReplay(Number(wave.dataset.wave)); return; }
        const go = e.target.closest('.mr-go');
        if (!go || !arrived) return;
        replayBox().classList.add('hidden');
        finish();                                                    // fecha o mapa (volta ao acampamento) e começa o treino
        startWaveReplay(Number(go.dataset.wave));
    });
    document.getElementById('btnMapClose').addEventListener('click', () => { if (arrived) finish(); });
    // (Tocar no mapa não pula mais a caminhada: ela toca inteira antes de o botão de continuar acender)
}
