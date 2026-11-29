import { getHero, mod } from '../systems/modifiers.js';
import { NIGHT, getHourName } from '../../data_model/night.js';
import { STREAK, rushTier } from '../../data_model/streak.js';
import { isBossTurn } from '../../data_model/bosses.js';
import { waveProgress } from '../../data_model/difficulty.js';
import { CORE_MODEL } from '../../data_model/core.js';
import { player, state } from '../core/state.js';
import { getAxeQuake, getRootSnare, getDashCharges, getDashCooldown, getKnifeCooldown } from '../systems/stats.js';
import { hasBuyableNode } from '../systems/tree.js';
import { updateTreeHand } from './hints.js';

// --- HUD ---
// Escrever no DOM é caro: força o navegador a recalcular estilo e layout. Por isso os sistemas só
// marcam o HUD como sujo (updateHUD) e flushHud escreve no máximo ~10 vezes por segundo, e só o que
// mudou. As barras usam transform, que não refaz o layout.
const HUD_INTERVAL_MS = 100;
const el = (id) => document.getElementById(id);
const ui = {
    level: el('levelText'), xpText: el('xpText'), xpBar: el('xpBar'),
    kills: el('killsHud'), coins: el('coinsText'), score: el('hudScore'),
    turn: el('turnLabel'), hourName: el('hourName'), scoreBar: el('scoreBar'), pips: el('nightPips'),
    bossBox: el('bossHpContainer'), bossName: el('bossNameText'), bossHp: el('bossHpText'), bossBar: el('bossHpBar'),
    heroCard: el('heroCard'), screenFx: el('screenFx'), statusButton: el('btnPause'), statusBadge: el('statusBadge'),
    streakBox: el('hudStreak'), streakCount: el('streakCount'), streakBar: el('streakBar'), streakLabel: el('streakLabel'),
    knifeButton: el('knifeButton'), dashButton: el('dashButton'), dashCharges: el('dashCharges')
};
const hasTouchButtons = window.matchMedia('(pointer: coarse)').matches;

let dirty = true;
let lastFlush = 0;
let pipsHour = -1;

function setText(node, value) {
    if (node.$text === value) return;
    node.$text = value;
    node.textContent = value;
}

function setBar(node, ratio) {
    const rounded = Math.round(Math.max(0, Math.min(1, ratio)) * 200) / 200;
    if (node.$bar === rounded) return;
    node.$bar = rounded;
    node.style.transform = `scaleX(${rounded})`;
}

function setFlag(node, name, on) {
    const key = `$${name}`;
    if (node[key] === on) return;
    node[key] = on;
    node.classList.toggle(name, on);
}

// --- FÚRIA NO CARTÃO DO HERÓI ---
// A carga fica no filete embaixo da vida do herói (js/render/arena.js); aqui só o cartão muda enquanto ela dura.
export function updateFuryCard() {
    const active = state.frenzyActiveTimer > 0;
    setFlag(ui.heroCard, 'fury-active', active);
    setFlag(ui.screenFx, 'fx-fury', active);
}

// --- BOTÕES DE TOQUE ---
// Anel de recarga (--cd: 1 logo após o uso, 0 = pronto) em poucos degraus: cada mudança repinta o botão.
const CD_STEPS = 12;
const knifeShown = { cd: -1, ready: null, sealed: null, quake: null };

export function updateKnifeButton() {
    if (!hasTouchButtons) return;
    // Captain Brutos: o botão da adaga vira o Axe Quake (o anel é a recarga do golpe)
    // Rowan: o botão vira o Root Snare. Os dois usam o mesmo relógio (state.quake.timer)
    const snareHero = mod('rootSnare') > 0;
    const quakeHero = mod('axeQuake') > 0 || snareHero;
    const roseHero = !quakeHero && getHero().thrown === 'rose';       // Rowan: lança rosas no lugar da adaga
    const kind = snareHero ? 'snare' : quakeHero ? 'quake' : roseHero ? 'rose' : 'knife';
    if (knifeShown.quake !== kind) {
        knifeShown.quake = kind;
        const thrown = getHero().thrown;
        const label = snareHero ? 'Root Snare' : quakeHero ? 'Axe Quake' : roseHero ? 'Throw rose' : thrown === 'arcane' ? 'Hurl energy' : thrown === 'shuriken' ? 'Throw shuriken' : thrown === 'cross' ? 'Throw cross' : 'Throw dagger';
        ui.knifeButton.setAttribute('aria-label', label);
        const hint = document.querySelector('.mouse-left-text');       // a dica do mouse acompanha o herói
        if (hint) hint.textContent = label;
        document.getElementById('knifeButtonKnob').textContent = snareHero ? '🌿' : quakeHero ? '🪓' : roseHero ? '🌹' : thrown === 'arcane' ? '🔷' : thrown === 'shuriken' ? '✴️' : thrown === 'cross' ? '✝️' : '🗡️';
    }
    const abilitySeconds = snareHero ? getRootSnare().cooldownSeconds : getAxeQuake()?.cooldownSeconds ?? 1;
    const ratio = quakeHero ? Math.min(1, state.quake.timer / abilitySeconds) : Math.min(1, state.knifeTimer / getKnifeCooldown());
    const cd = Math.ceil(ratio * CD_STEPS) / CD_STEPS;
    if (knifeShown.cd !== cd) {
        knifeShown.cd = cd;
        ui.knifeButton.style.setProperty('--cd', cd);
    }
    const sealed = mod('noKnives') > 0 && !quakeHero;
    if (knifeShown.sealed !== sealed) {
        knifeShown.sealed = sealed;
        ui.knifeButton.classList.toggle('is-sealed', sealed);
    }
    const ready = ratio <= 0 && !sealed;
    if (knifeShown.ready !== ready) {
        knifeShown.ready = ready;
        ui.knifeButton.classList.toggle('is-ready', ready);
    }
}

const dashShown = { cd: -1, charges: -1, off: false };

export function updateDashButton() {
    if (!hasTouchButtons) return;
    // Sem dash (Oath of Faith): o botão some
    const noDash = getDashCharges() <= 0;
    if (dashShown.off !== noDash) {
        dashShown.off = noDash;
        ui.dashButton.style.display = noDash ? 'none' : '';
    }
    if (noDash) return;
    const ratio = player.dashCharges > 0 ? 0 : Math.min(1, Math.max(0, player.dashRecharge) / getDashCooldown());
    const cd = Math.ceil(ratio * CD_STEPS) / CD_STEPS;
    if (dashShown.cd !== cd) {
        dashShown.cd = cd;
        ui.dashButton.style.setProperty('--cd', cd);
    }
    if (dashShown.charges !== player.dashCharges) {
        dashShown.charges = player.dashCharges;
        ui.dashButton.classList.toggle('is-ready', player.dashCharges > 0);
        ui.dashCharges.textContent = player.dashCharges > 1 ? player.dashCharges : '';
    }
}

// Pulso curto feito pelo próprio navegador, sem forçar layout
function pulse(node, scale, ms) {
    node.animate?.([{ transform: `scale(${scale})` }, { transform: 'scale(1)' }], { duration: ms, easing: 'ease-out' });
}

// Level up: o nível no cartão do herói pulsa
export function pulseLevel() {
    pulse(ui.level, 1.35, 450);
}

// --- SEQUÊNCIA DE MORTES ---
const streakShown = { count: -1, visible: false };

function updateStreakHud() {
    const visible = state.streak >= STREAK.showFrom;
    if (streakShown.visible !== visible) {
        streakShown.visible = visible;
        ui.streakBox.classList.toggle('is-visible', visible);
    }
    if (!visible) {
        streakShown.count = -1;
        return;
    }
    if (streakShown.count !== state.streak) {
        streakShown.count = state.streak;
        setText(ui.streakCount, state.streak);
        pulse(ui.streakCount, 1.3, 160);
        const tier = [...STREAK.tiers].reverse().find(t => state.streak >= t.at);
        ui.streakBox.style.setProperty('--tone', tier ? tier.color : '#e2e8f0');
        // Rush: o nível do combo (bônus de ataque e de passo enquanto a sequência durar)
        const rush = rushTier(state.streak);
        setText(ui.streakLabel, rush > 0 ? `RUSH ${['I', 'II', 'III', 'IV', 'V', 'VI'][rush - 1]}` : 'STREAK');
    }
    setBar(ui.streakBar, state.streakTimer / STREAK.windowSeconds);
}

// --- VIDA BAIXA ---
function updateDangerFx() {
    setFlag(ui.screenFx, 'fx-danger', player.hp > 0 && player.hp < player.maxHp * 0.3);
    setFlag(ui.screenFx, 'fx-torch', state.coreHp > 0 && state.coreHp < state.coreHpMax * CORE_MODEL.lowHpRatio);
}

// --- PROGRESSO DA NOITE ---
// Uma marca por hora: passadas, a atual e as com boss. Só muda quando a hora vira.
function updateNightPips() {
    if (pipsHour === state.turn) return;
    pipsHour = state.turn;
    const total = NIGHT.hours;
    if (ui.pips.childElementCount !== total) {
        ui.pips.textContent = '';
        for (let h = 1; h <= total; h++) {
            const pip = document.createElement('i');
            if (isBossTurn(h, getHero().model)) pip.className = 'is-boss';
            ui.pips.appendChild(pip);
        }
    }
    // Onda terminada: as estrelas que tirou nela (resultado da onda, js/ui/camp.js) em cima da marca, e a cor diz como foi
    const waveStars = state.run?.waveStars ?? {};
    [...ui.pips.children].forEach((pip, i) => {
        const hour = i + 1;
        const stars = hour < state.turn ? waveStars[hour] : undefined;
        pip.classList.toggle('is-done', hour < state.turn);
        pip.classList.toggle('is-now', hour === state.turn);
        pip.dataset.stars = stars ?? '';
        pip.className = pip.className.replace(/\bstars-\d\b/g, '').trim();
        if (stars !== undefined) pip.classList.add(`stars-${stars}`);
    });
}

// Barra de vida do boss: acompanha cada golpe (js/systems/damage.js), no ritmo do HUD
export function syncBossBar() {
    dirty = true;
}

export function updateHUD() {
    dirty = true;
}

function writeHud() {
    const { playerLevel, playerXp, playerMaxXp, currentBoss } = state;

    setText(ui.level, `LV ${playerLevel}`);
    setText(ui.xpText, `${Math.floor(playerXp)}/${playerMaxXp} XP`);
    setBar(ui.xpBar, playerXp / playerMaxXp);

    updateDangerFx();
    // Medalhão: pulsa em vermelho e mostra os pontos quando há algo para aprender na árvore
    const canSpend = hasBuyableNode();
    setFlag(ui.statusButton, 'can-upgrade', canSpend);
    setText(ui.statusBadge, canSpend ? `+${state.skillPoints}` : '');
    updateTreeHand(canSpend);
    setText(ui.kills, state.run.kills);
    setText(ui.coins, state.coins);
    setText(ui.score, state.totalScore.toLocaleString('en-US'));

    const hour = state.turn;
    setText(ui.turn, hour <= NIGHT.hours ? `WAVE ${hour}/${NIGHT.hours}` : `WAVE ${hour}`);
    setText(ui.hourName, state.lastStand ? `${state.enemies.length} LEFT` : getHourName(hour));
    setBar(ui.scoreBar, state.hourPlan?.bossCalled ? 1 : waveProgress(state.scoreTurn, state.targetScore, state.waveTime));
    updateNightPips();

    // Boss HUD
    // O miniboss usa a mesma barra do topo (só quando não há chefe: o chefe tem prioridade e os dois nunca aparecem juntos)
    const mini = !currentBoss && state.miniboss && state.miniboss.hp > 0 ? state.miniboss : null;
    const shown = currentBoss ?? mini;
    setFlag(ui.bossBox, 'hidden', !shown);
    if (shown) {
        setText(ui.bossName, mini ? mini.minibossName.toUpperCase() : `☠️ ${currentBoss.name.toUpperCase()}`);
        setText(ui.bossHp, `${Math.max(0, Math.ceil(shown.hp))}`);
        setBar(ui.bossBar, shown.hp / shown.maxHp);
    }
}

// Chamado a cada quadro pelo loop do jogo
export function flushHud(now) {
    if (now - lastFlush < HUD_INTERVAL_MS) return;
    lastFlush = now;
    updateStreakHud();
    updateFuryCard();
    if (!dirty) return;
    dirty = false;
    writeHud();
}
