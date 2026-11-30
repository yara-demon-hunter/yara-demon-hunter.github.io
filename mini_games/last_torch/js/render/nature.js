import { THORN_BURST, THORN_ROSES } from '../../data_model/passives.js';
import { POWER_MODELS } from '../../data_model/powers.js';
import { ctx, player, powers, state } from '../core/state.js';
import { drawGlow } from '../../library/core/glow.js';
import { makeCanvas } from './fx/sprites.js';
import { ANCIENT_CROWN_H, ANCIENT_CROWN_W, ANCIENT_TRUNK_H, ANCIENT_TRUNK_W, CROWN_H, CROWN_W, TRUNK_H, TRUNK_W, drawAncientMist, drawAncientRoots, getAncientCrown, getAncientTrunk, drawAncientTree, getCrown, getEvilCrown, getEvilTrunk, getTrunk } from '../../library/buddies/oak/oak.js';
import { resetWorldView, stamp } from './fx/stamp.js';
import { drawRoseMark, drawThornPatch } from '../../library/weapons/thrown.js';
import { getMonsterSprite, spriteFrame } from './monster_sprites.js';


// --- DESENHO DAS SKILLS DA NATUREZA (js/systems/skills_nature.js) ---
// Raízes, carvalho e cogumelo são sprites montados uma vez (na primeira vez que aparecem) e depois só copiados:
// em campo cada um custa um drawImage. Nuvens são poucos brilhos prontos; as videiras, uma curva por alvo (no máximo 4).
// Nada disto esconde a ação: a copa do carvalho fica translúcida quando o herói está debaixo dela.
const PX = 2;                       // pixels do sprite por unidade do mundo
const N = state.nature;
const TAU = Math.PI * 2;
const OAK_TRANSITION_SECONDS = 0.45;

function oakScale(oak) {
    const grown = oak.stage === 'adult' || oak.stage === 'elder';
    // Quarto estágio (furioso): um pouco maior, crescendo junto com a cara furiosa (oak.awake, 0 a 1)
    const base = grown
        ? Math.min(1, oak.age / POWER_MODELS.shelterOak.growSeconds) * (1 + (POWER_MODELS.shelterOak.elder.scale - 1) * oak.awake)
        : oak.stage === 'young' ? 0.48 : 0.2;
    const pop = oak.transition > 0 ? 0.8 + 0.35 * (1 - oak.transition / OAK_TRANSITION_SECONDS) : 1;
    return base * pop;
}

// A copa passa à frente de quem está atrás dela; quando há sobreposição, fica translúcida para manter a leitura.
function oakCanopyAlpha(oak, width, height, k) {
    const cx = oak.x;
    const cy = oak.y - 72 * k;
    const rx = width * 0.43;
    const ry = height * 0.4;
    const overlapsBehind = (actor) => {
        if (!actor || actor.hidden || actor.hp <= 0 || actor.y >= oak.y + actor.radius * 0.25) return false;
        const dx = (actor.x - cx) / (rx + (actor.radius ?? 0));
        const dy = (actor.y - cy) / (ry + (actor.radius ?? 0));
        return dx * dx + dy * dy < 1;
    };
    if (overlapsBehind(player)) return 0.72;
    if (overlapsBehind({ x: state.coreX, y: state.coreY, radius: 16, hp: 1 })) return 0.72;
    for (const enemy of state.enemies) if (overlapsBehind(enemy)) return 0.72;
    return 0.9;
}

function renderHealingRing(oak, t) {
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 1.8;
    const segments = 32;
    for (let i = 0; i < segments; i += 2) {
        const start = (i / segments) * TAU + t * 0.04;
        const end = ((i + 1) / segments) * TAU + t * 0.04;
        ctx.beginPath();
        ctx.arc(oak.x, oak.y, oak.healRadius, start, end);
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}

// --- SPRITES ---
let rootSprite = null;
const ROOT_W = 44;
const ROOT_H = 30;
function getRoots() {
    if (rootSprite) return rootSprite;
    rootSprite = makeCanvas(ROOT_W * PX, ROOT_H * PX, (g) => {
        g.scale(PX, PX);
        g.translate(ROOT_W / 2, ROOT_H * 0.62);
        g.lineCap = 'round';
        // Laços de raiz subindo do chão e fechando em volta dos pés
        const tendrils = [[-17, 0.9, 13], [-9, 1.25, 17], [0, 1.57, 14], [9, 1.9, 17], [17, 2.25, 13], [-13, 1.1, 9], [13, 2.05, 9]];
        for (const [x, lean, h] of tendrils) {
            const tx = x - Math.cos(lean) * h * 0.55;
            const ty = -Math.sin(lean) * h;
            for (const [color, width] of [['#1c1208', 4.2], ['#5b3a1a', 2.8], ['#8a5a2b', 1.1]]) {
                g.strokeStyle = color;
                g.lineWidth = width;
                g.beginPath();
                g.moveTo(x, 4);
                g.quadraticCurveTo(x * 1.25, ty * 0.5, tx * 0.45, ty);
                g.stroke();
            }
            // Folha na ponta
            g.fillStyle = '#4ade80';
            g.beginPath();
            g.ellipse(tx * 0.45, ty - 1, 2.1, 1.2, lean, 0, TAU);
            g.fill();
        }
        g.fillStyle = 'rgba(8, 20, 10, 0.5)';
        g.beginPath();
        g.ellipse(0, 5, 19, 5, 0, 0, TAU);
        g.fill();
    });
    return rootSprite;
}

// Cogumelo de esporos: chapéu verde-limão com pintas
const POD = 22;
let podSprite = null;
function getPod() {
    if (podSprite) return podSprite;
    podSprite = makeCanvas(POD * PX, POD * PX, (g) => {
        g.scale(PX, PX);
        g.translate(POD / 2, POD * 0.78);
        g.fillStyle = 'rgba(8, 20, 10, 0.45)';
        g.beginPath();
        g.ellipse(0, 1.5, 7, 2.4, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#e7e5c4';
        g.beginPath();
        g.moveTo(-2.4, 1);
        g.quadraticCurveTo(-1.6, -5, -2, -8);
        g.lineTo(2, -8);
        g.quadraticCurveTo(1.6, -5, 2.4, 1);
        g.closePath();
        g.fill();
        g.fillStyle = '#4d7c0f';
        g.beginPath();
        g.ellipse(0, -8, 8.2, 3, 0, 0, TAU);
        g.fill();
        g.fillStyle = '#84cc16';
        g.beginPath();
        g.moveTo(-8.2, -8);
        g.quadraticCurveTo(-7, -17, 0, -17.5);
        g.quadraticCurveTo(7, -17, 8.2, -8);
        g.closePath();
        g.fill();
        g.fillStyle = '#ecfccb';
        for (const [x, y, r] of [[-3.5, -12, 1.5], [2.6, -13.6, 1.2], [4.4, -10, 0.9], [-0.4, -15.4, 0.8]]) {
            g.beginPath();
            g.arc(x, y, r, 0, TAU);
            g.fill();
        }
    });
    return podSprite;
}

// --- CHÃO: sombra do carvalho, cogumelos e nuvens (antes dos monstros) ---
// Dark Roses: a marca (um sprite) e as rosas de espinho no chão (3 sprites), montados uma vez
const MARK_SIZE = 24;
let markSprite = null;
function getRoseMark() {
    return markSprite ??= makeCanvas(MARK_SIZE * PX, MARK_SIZE * PX, (g) => {
        g.scale(PX, PX);
        g.translate(MARK_SIZE / 2, MARK_SIZE / 2);
        drawRoseMark(g, 0);
    });
}
const PATCH_W = 72;
const PATCH_H = 58;
const patchSprites = [];
function getThornPatch(variant) {
    return patchSprites[variant] ??= makeCanvas(PATCH_W * PX, PATCH_H * PX, (g) => {
        g.scale(PX, PX);
        g.translate(PATCH_W / 2, PATCH_H / 2);
        drawThornPatch(g, variant);
    });
}

function renderThornPatches() {
    for (const p of N.thorns) {
        const grow = Math.min(1, p.age / THORN_ROSES.growSeconds);
        const fade = Math.min(1, (THORN_ROSES.patchSeconds - p.age) / 0.8);
        const k = (0.5 + 0.5 * grow) * (2 - grow) * (THORN_ROSES.radius / 34);
        ctx.globalAlpha = fade * grow;
        ctx.drawImage(getThornPatch(p.variant), p.x - PATCH_W * k / 2, p.y - PATCH_H * k / 2, PATCH_W * k, PATCH_H * k);
    }
    ctx.globalAlpha = 1;
}

// A marca da Dark Roses fica flutuando sobre o monstro, piscando nos últimos segundos
function renderRoseMarks() {
    const t = performance.now() / 1000;
    const sprite = getRoseMark();
    for (const e of state.enemies) {
        if (!(e.roseMark > 0) || e.hp <= 0) continue;
        const dying = e.roseMark < 2 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 8)) : 1;
        const size = MARK_SIZE * (e.isBoss ? 1.4 : 1);
        ctx.globalAlpha = dying;
        // Acima da barra de vida, flutuando um pouco
        ctx.drawImage(sprite, e.x - size / 2, e.y - e.radius - size * 1.25 + Math.sin(t * 3 + e.x) * 1.5, size, size);
    }
    ctx.globalAlpha = 1;
}

// --- THORN BURST: o Caquito e os espinhos (js/systems/skills_nature.js) ---
// Um cacto pequeno com braços, estrias, espinhos claros e uma florzinha rosa no topo. Brota do chão (cresce em growSeconds), balança de leve e,
// armado, pisca um brilho verde-limão avisando que explode ao toque. Murcha (some) nos últimos segundos. Só traços e elipses.
function drawCactus(x, y, grow, t, fade, armed) {
    const s = (0.4 + 0.6 * grow) * (2 - grow);         // sobe com um leve estouro
    const sway = Math.sin(t * 2.2 + x * 0.3) * 0.04;
    ctx.save();
    ctx.globalAlpha = fade;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(x, y + 1, 9 * s, 3.2 * s, 0, 0, TAU);
    ctx.fill();
    if (armed) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawGlow(ctx, 'rgba(190, 242, 100, 0.9)', x, y - 8, 15 + 3 * Math.sin(t * 7), 0.22 + 0.12 * Math.sin(t * 7));
        ctx.restore();
    }
    ctx.translate(x, y);
    ctx.rotate(sway);
    ctx.scale(s, s);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const body = (w, color) => {
        ctx.fillStyle = color;
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-w / 2, -19, w, 19, w / 2);
        ctx.fill();
        ctx.stroke();
    };
    // Braços (dois, um de cada lado, subindo)
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = 5.2;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 3, -7 - (side > 0 ? 0 : 2));
        ctx.lineTo(side * 7.6, -8 - (side > 0 ? 0 : 2));
        ctx.lineTo(side * 7.6, -14 - (side > 0 ? 0 : 3));
        ctx.stroke();
    }
    ctx.strokeStyle = '#4d9d3f';
    ctx.lineWidth = 3.6;
    for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(side * 3, -7 - (side > 0 ? 0 : 2));
        ctx.lineTo(side * 7.6, -8 - (side > 0 ? 0 : 2));
        ctx.lineTo(side * 7.6, -14 - (side > 0 ? 0 : 3));
        ctx.stroke();
    }
    body(8.4, '#4d9d3f');
    // Estrias e brilho do corpo
    ctx.strokeStyle = '#2f7a2f';
    ctx.lineWidth = 0.8;
    for (const dx of [-1.8, 1.8]) {
        ctx.beginPath();
        ctx.moveTo(dx, -17);
        ctx.lineTo(dx, -2);
        ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190, 242, 100, 0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-2.9, -16);
    ctx.lineTo(-2.9, -4);
    ctx.stroke();
    // Espinhos claros
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 0.9;
    for (const [px, py, dx] of [[-4, -15, -1.8], [4, -12, 1.8], [-4, -8, -1.8], [4, -5, 1.8], [0, -18, 0], [-7.6, -13, -1.6], [7.6, -13, 1.6], [7.6, -10, 1.6], [-7.6, -10, -1.6]]) {
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + dx, py - 1.6);
        ctx.stroke();
    }
    // A florzinha no topo
    ctx.fillStyle = '#fb7185';
    ctx.strokeStyle = '#9f1239';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(0, -20.2, 2.3, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -20.2, 0.8, 0, TAU);
    ctx.fill();
    ctx.restore();
}

function renderCacti() {
    if (!N.cacti.length && !N.needles.length) return;
    const t = performance.now() / 1000;
    const B = THORN_BURST;
    for (const c of N.cacti) {
        const grow = Math.min(1, c.age / B.growSeconds);
        const fade = Math.min(1, (B.lifeSeconds - c.age) / 1.5);
        drawCactus(c.x, c.y, grow, t, fade, c.age >= B.armSeconds);
    }
    // Espinhos em voo: um traço claro com a ponta escura e um rastro curto
    ctx.save();
    ctx.lineCap = 'round';
    for (const n of N.needles) {
        const len = 9;
        const ux = Math.cos(n.ang);
        const uy = Math.sin(n.ang);
        ctx.globalAlpha = Math.min(1, n.life / 0.15);
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.5)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(n.x - ux * len * 1.8, n.y - uy * len * 1.8);
        ctx.lineTo(n.x - ux * len * 0.2, n.y - uy * len * 0.2);
        ctx.stroke();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(n.x - ux * len, n.y - uy * len);
        ctx.lineTo(n.x, n.y);
        ctx.stroke();
        ctx.strokeStyle = '#4d7c0f';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(n.x - ux * 1.5, n.y - uy * 1.5);
        ctx.lineTo(n.x + ux * 1.5, n.y + uy * 1.5);
        ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
}

export function renderNatureGround() {
    renderThornPatches();
    renderCacti();
    if (N.oaks.length === 0 && N.pods.length === 0 && N.clouds.length === 0) return;
    const t = performance.now() / 1000;
    for (const oak of N.oaks) {
        renderHealingRing(oak, t);
    }
    ctx.globalAlpha = 1;
    if (N.pods.length > 0) {
        const pod = getPod();
        const arm = POWER_MODELS.sporePods.armSeconds;
        for (const p of N.pods) {
            const k = Math.min(1, p.age / arm);
            const size = POD * (0.35 + 0.65 * k) * (1 + 0.05 * Math.sin(t * 3 + p.seed));
            if (k >= 1) drawGlow(ctx, 'rgba(163, 230, 53, 0.55)', p.x, p.y - 8, 15, 0.4 + 0.2 * Math.sin(t * 2.4 + p.seed));
            ctx.drawImage(pod, p.x - size / 2, p.y - size * 0.78, size, size);
        }
    }
    for (const c of N.clouds) {
        const p = c.age / c.seconds;
        const fade = Math.min(1, c.age / 0.2) * (1 - p * p) * 0.55;
        for (let i = 0; i < 4; i++) {
            const a = (i / 4) * TAU + c.seed + t * 0.3;
            const d = c.radius * 0.38;
            drawGlow(ctx, i % 2 ? 'rgba(132, 204, 22, 0.8)' : 'rgba(54, 83, 20, 0.85)', c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.8, c.radius * (0.7 + 0.1 * Math.sin(t * 1.3 + i)), fade);
        }
    }
}

// --- RAÍZES NOS PÉS DOS MONSTROS PRESOS (depois dos monstros) ---
export function renderRoots() {
    let sprite = null;
    for (const e of state.enemies) {
        if (!(e.rooted > 0)) continue;
        sprite ??= getRoots();
        const grow = Math.min(1, ((e.rootMax ?? e.rooted) - e.rooted) / 0.15 + 0.35) * Math.min(1, e.rooted / 0.2);
        const w = Math.max(26, e.radius * 2.7) * grow;
        const h = w * (ROOT_H / ROOT_W);
        ctx.drawImage(sprite, e.x - w / 2, e.y + e.radius * 0.55 - h * 0.62, w, h);
    }
    // Raízes do Treant: o aviso no chão (círculo + raízes que vão brotando no ponto marcado) e, depois, as raízes que prendem o herói
    for (const e of state.enemies) {
        if (!e.rootWarn || e.punchState !== 1) continue;
        const p = Math.max(0, Math.min(1, 1 - e.punchTimer / (e.rootWindup ?? 1)));
        sprite ??= getRoots();
        const R = e.rootR ?? 42;
        const w = 40 * (0.25 + p * 0.75);
        const h = w * (ROOT_H / ROOT_W);
        ctx.save();
        ctx.globalAlpha = 0.25 + p * 0.55;
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.ellipse(e.rootX, e.rootY + 8, R, R * 0.92, 0, 0, TAU); ctx.stroke();      // 0,92 como os outros avisos no chão: o que se vê é a área que prende (era 0,4: a área real era bem mais alta que o desenho)
        ctx.setLineDash([]);
        ctx.drawImage(sprite, e.rootX - w / 2, e.rootY + 10 - h * 0.62, w, h);
        // Área grande: raízes brotando por todo o círculo (posições fixas por treant, nascem em ondas)
        const n = Math.round(R / 14);
        for (let i = 0; i < n; i++) {
            const a = i * 2.399 + (e.phase ?? 0), d = Math.sqrt((i + 0.5) / n) * R * 0.92;
            const k = Math.max(0, Math.min(1, p * 1.6 - (i / n) * 0.6));
            if (k <= 0) continue;
            const rw = 34 * (0.25 + k * 0.75), rh = rw * (ROOT_H / ROOT_W);
            ctx.drawImage(sprite, e.rootX + Math.cos(a) * d - rw / 2, e.rootY + 10 + Math.sin(a) * d * 0.92 - rh * 0.62, rw, rh);
        }
        ctx.restore();
    }
    if (player.rootedTimer > 0 && player.rootGoo) {
        // Gosma do Slizork: uma poça verde grossa presa aos pés, com tentáculos de gosma subindo pelas pernas, bolhas e respingos. Treme quando o herói tenta se soltar; no fim, escorre
        const max = player.rootedMax ?? player.rootedTimer;
        const grow = Math.min(1, (max - player.rootedTimer) / 0.2 + 0.3) * Math.min(1, player.rootedTimer / 0.5);
        const t = state.runTime;
        const px = player.x, py = player.y + 12;
        ctx.save();
        // poça larga com borda mais escura e brilho
        ctx.fillStyle = `rgba(34, 120, 52, ${0.7 * grow})`;
        ctx.beginPath(); ctx.ellipse(px, py + 2, 40 * grow, 17 * grow, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = `rgba(74, 222, 128, ${0.62 * grow})`;
        ctx.strokeStyle = `rgba(220, 255, 230, ${0.85 * grow})`;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(px, py, 32 * grow, 13 * grow, 0, 0, TAU); ctx.fill(); ctx.stroke();
        // tentáculos de gosma: sobem da poça até o tornozelo, ondulando
        ctx.lineCap = 'round';
        for (let s = 0; s < 6; s++) {
            const a = s * (TAU / 6) + 0.4, wob = Math.sin(t * 6 + s * 1.7);
            const bx = px + Math.cos(a) * 30 * grow, by = py + Math.sin(a) * 11 * grow;
            const tx = px + Math.cos(a) * 7 + wob * 2, ty = py - 7 - (s % 2) * 5;
            ctx.strokeStyle = `rgba(52, 190, 96, ${0.85 * grow})`;
            ctx.lineWidth = 6 * grow;
            ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + tx) / 2 + wob * 4, Math.min(by, ty) - 9 * grow, tx, ty); ctx.stroke();
            ctx.strokeStyle = `rgba(190, 255, 205, ${0.55 * grow})`;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(bx, by - 1); ctx.quadraticCurveTo((bx + tx) / 2 + wob * 4, Math.min(by, ty) - 10 * grow, tx, ty - 1); ctx.stroke();
        }
        // bolhas que sobem e estouram
        ctx.fillStyle = `rgba(200, 255, 180, ${0.75 * grow})`;
        for (let b = 0; b < 6; b++) {
            const a = t * 2 + b * 1.1, rise = (t * 12 + b * 5) % 14;
            ctx.beginPath(); ctx.arc(px + Math.cos(a) * 20 * grow, py + Math.sin(a) * 7 * grow - rise, (3 - rise * 0.12) * grow, 0, TAU); ctx.fill();
        }
        // gotas escorrendo no fim (o último segundo)
        if (player.rootedTimer < 0.8) {
            ctx.fillStyle = `rgba(74, 222, 128, ${player.rootedTimer})`;
            for (let d = 0; d < 4; d++) { ctx.beginPath(); ctx.arc(px - 14 + d * 9, py - 4 + (0.8 - player.rootedTimer) * 22, 2.2, 0, TAU); ctx.fill(); }
        }
        ctx.restore();
    } else if (player.rootedTimer > 0) {
        sprite ??= getRoots();
        const max = player.rootedMax ?? player.rootedTimer;
        const grow = Math.min(1, (max - player.rootedTimer) / 0.15 + 0.35) * Math.min(1, player.rootedTimer / 0.2);
        const w = 46 * grow;
        const h = w * (ROOT_H / ROOT_W);
        ctx.drawImage(sprite, player.x - w / 2, player.y + 11 - h * 0.62, w, h);
    }
}

// --- LOBOS ESPIRITUAIS ---
// O mesmo sprite do Shadow Wolf (já montado para a partida), com brilho verde de aliado. Na corrida ele alonga, sobe um
// pouco e deixa um rastro; na mordida dá um tranco para a frente; ferido, pisca em vermelho e mostra a barra de vida.
const WOLF_RADIUS = 12;
const CLAW_SECONDS = 0.55;          // o mesmo de CLAW_SECONDS em js/systems/skills_nature.js (tempo da marca de garra)
export function renderSpiritWolves() {
    if (N.wolves.length === 0) return;
    // Dois lobos: o Shadow Wolf e o The White Wolf (arte própria, _library/buddies/white_wolf; montada só quando alguém a pede)
    const sprites = {
        shadow: getMonsterSprite('BUDDY_SHADOW_WOLF'),
        white: N.wolves.some(w => w.kind === 'white') ? getMonsterSprite('BUDDY_WHITE_WOLF') : null
    };
    const t = performance.now() / 1000;
    const baseOf = (sprite) => sprite.worldSize * (WOLF_RADIUS / sprite.radius);
    const live = N.wolves.filter(w => !w.dead && sprites[w.kind]?.atlas);
    // Sombras no chão e brilhos
    for (const w of live) {
        ctx.fillStyle = 'rgba(2, 10, 6, 0.35)';
        ctx.beginPath();
        ctx.ellipse(w.x, w.y + 6, 9 - w.lift * 0.3, 3.4, 0, 0, TAU);
        ctx.fill();
        drawGlow(ctx, w.kind === 'white' ? 'rgba(220, 238, 255, 0.9)' : 'rgba(74, 222, 128, 0.85)', w.x, w.y - w.lift, w.mode === 'hunt' ? 28 : 22, (w.mode === 'hunt' ? 0.6 : 0.4) * Math.min(1, w.age * 2));
    }
    // Rastro da corrida: imagens que vão sumindo
    for (const w of live) {
        if (w.mode !== 'hunt' || !w.moving || w.lift <= 0) continue;
        const sprite = sprites[w.kind], atlas = sprite.atlas, base = baseOf(sprite);
        const f = spriteFrame(sprite, w.angle, 0.3);
        for (let k = w.trail.length - 1; k >= 1; k--) {
            const p = w.trail[k];
            ctx.globalAlpha = 0.3 * (1 - k / w.trail.length);
            stamp(atlas, f.sx, f.sy, sprite.cell, sprite.cell, p.x, p.y - w.lift * 0.6, f.rotation, base, base);
        }
    }
    for (const w of live) {
        const sprite = sprites[w.kind], atlas = sprite.atlas, base = baseOf(sprite);
        const running = w.mode === 'hunt' && w.moving && w.lift > 0;
        const cycle = w.moving ? (t / (sprite.spec.playSeconds ?? 0.4) / (w.mode === 'hunt' ? 0.7 : 1) + w.seed) % 1 : 0;
        const f = spriteFrame(sprite, w.angle, cycle);
        // Pequeno bote de corpo no impacto, com avanço e recolhimento suaves; sem pernas correndo no lugar.
        const bitePhase = w.bit > 0 ? 1 - w.bit / 0.2 : 0;
        const bump = w.bit > 0 ? Math.sin(bitePhase * Math.PI) * 9 : 0;
        // O tamanho nunca muda: sem esticar na corrida nem pulsar (o lobo é sempre do mesmo tamanho)
        const size = base;
        ctx.globalAlpha = 0.92;
        stamp(atlas, f.sx, f.sy, sprite.cell, sprite.cell, w.x + Math.cos(w.angle) * bump, w.y - w.lift + Math.sin(w.angle) * bump, f.rotation, size, size);
        // Ferido: um clarão vermelho por cima
        if (w.hurt > 0) {
            ctx.globalAlpha = Math.min(0.6, w.hurt * 3);
            drawGlow(ctx, 'rgba(248, 113, 113, 0.9)', w.x, w.y, 18, 1);
        }
    }
    resetWorldView();
    ctx.globalAlpha = 1;
    // Barra de vida (só do lobo machucado)
    for (const w of live) {
        if (w.hp >= w.maxHp - 0.5) continue;
        const ratio = Math.max(0, w.hp / w.maxHp);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(w.x - 11, w.y - 17, 22, 3);
        ctx.fillStyle = ratio > 0.35 ? '#4ade80' : '#f87171';
        ctx.fillRect(w.x - 11, w.y - 17, 22 * ratio, 3);
    }
    // Marcas de garra das mordidas: três riscos de rasgo de pata, grandes, que aparecem um depois do outro e somem devagar (verde: Shadow Wolf; branco-azulado: Lobo Branco)
    if (N.claws.length > 0) {
        ctx.lineCap = 'round';
        for (const c of N.claws) {
            const k = 1 - c.age / CLAW_SECONDS;
            const white = c.kind === 'white';
            const dirX = Math.cos(c.angle - 0.9), dirY = Math.sin(c.angle - 0.9);
            [-9, 0, 9].forEach((off, idx) => {
                const grow = Math.min(1, Math.max(0, (c.age - idx * 0.035) / 0.09));          // cada risco "corta" um instante depois do outro
                if (grow <= 0) return;
                const px = c.x - Math.sin(c.angle) * off;
                const py = c.y + Math.cos(c.angle) * off;
                const len = 17;
                const x0 = px - dirX * len, y0 = py - dirY * len;
                const x1 = x0 + dirX * len * 2 * grow, y1 = y0 + dirY * len * 2 * grow;
                ctx.beginPath();
                ctx.moveTo(x0, y0);
                ctx.lineTo(x1, y1);
                ctx.strokeStyle = white ? 'rgba(147, 197, 253, 0.8)' : 'rgba(74, 222, 128, 0.75)';
                ctx.lineWidth = 7;
                ctx.globalAlpha = k * 0.4;
                ctx.stroke();
                ctx.strokeStyle = white ? '#ffffff' : '#f0fdf4';
                ctx.lineWidth = 2.8;
                ctx.globalAlpha = Math.min(1, k * 1.4);
                ctx.stroke();
            });
        }
        ctx.globalAlpha = 1;
    }
}

// Leech Vine: uma trepadeira com espinhos do CARVALHO até cada monstro que ele drena. O caule balança, os espinhos (curvos
// para trás, como farpas) se alternam dos dois lados, um pulso de seiva sobe do monstro para a árvore e na ponta ficam
// garras de espinho.
const THORN_FILL = '#d9f99d';
const THORN_EDGE = '#14532d';
// Bloodbud Vine: o botão de sangue que cresce no cipó (um bulbo vermelho brilhante que pinga e pulsa quando está quase maduro)
function renderBloodBuds(curves, t) {
    for (const c of curves) {
        if (!(c.bud > 0)) continue;
        const u = 0.55;
        const v = 1 - u;
        const px = v * v * c.x0 + 2 * v * u * c.mx + u * u * c.x1;
        const py = v * v * c.y0 + 2 * v * u * c.my + u * u * c.y1 - 2;
        const ripe = c.bud > 0.8 ? 0.5 + 0.5 * Math.sin(t * 16) : 0;
        const r = 2 + 4.5 * c.bud + ripe * 1.2;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawGlow(ctx, 'rgba(239, 68, 68, 0.9)', px, py, r * 2.6, 0.3 + 0.4 * c.bud);
        ctx.restore();
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px, py, r * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fecaca';
        ctx.beginPath();
        ctx.arc(px - r * 0.25, py - r * 0.25, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        if (c.bud > 0.5) {                                  // pinga
            ctx.strokeStyle = '#b91c1c';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(px, py + r);
            ctx.lineTo(px, py + r + 2 + 3 * ((t * 1.5) % 1));
            ctx.stroke();
        }
    }
}

function renderLeechVines(t) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const curves = [];
    for (const oak of N.oaks) {
        // Só o cipó do Leech Vine é desenhado aqui. O agarrão do carvalho tem desenho próprio (renderOakGrip: a raiz que enrola o monstro)
        const linked = oak.vines ?? [];
        if (!linked.length) continue;
        const sy = oak.y - 20;         // da base da copa
        linked.forEach((e, i) => curves.push({
            e,
            drain: !!oak.vines?.length,
            bud: i < (oak.vines?.length ?? 0) ? oak.budRatio ?? 0 : 0,       // Bloodbud Vine: quanto o botão de sangue já cresceu (0 a 1)
            x0: oak.x,
            y0: sy,
            mx: (oak.x + e.x) / 2 + Math.sin(t * 3 + i * 2.1 + oak.x) * 12,
            my: (sy + e.y) / 2 - 14 + Math.cos(t * 2.3 + i) * 6,
            x1: e.x,
            y1: e.y
        }));
    }
    if (curves.length === 0) return;
    // Com mais de um carvalho, ainda só um cipó: o do Leech Vine (bud > 0 ou drenando) antes do das raízes
    if (curves.length > 1) {
        curves.sort((p, q) => (q.drain ? 1 : 0) - (p.drain ? 1 : 0));
        curves.length = 1;
    }
    // O caule: três traços (sombra, folha, brilho) para todas as videiras de uma vez
    for (const [color, width] of VINE_STROKES) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (const c of curves) {
            ctx.moveTo(c.x0, c.y0);
            ctx.quadraticCurveTo(c.mx, c.my, c.x1, c.y1);
        }
        ctx.stroke();
    }
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = THORN_EDGE;
    ctx.fillStyle = THORN_FILL;
    curves.forEach((c, i) => {
        const length = Math.hypot(c.x1 - c.x0, c.y1 - c.y0);
        const count = Math.max(4, Math.min(18, Math.round(length / 10)));
        for (let k = 1; k < count; k++) {
            const u = k / count;
            const v = 1 - u;
            const px = v * v * c.x0 + 2 * v * u * c.mx + u * u * c.x1;
            const py = v * v * c.y0 + 2 * v * u * c.my + u * u * c.y1;
            let tx = 2 * v * (c.mx - c.x0) + 2 * u * (c.x1 - c.mx);
            let ty = 2 * v * (c.my - c.y0) + 2 * u * (c.y1 - c.my);
            const n = Math.hypot(tx, ty) || 1;
            tx /= n;
            ty /= n;
            const side = k % 2 ? 1 : -1;
            const nx = -ty * side;
            const ny = tx * side;
            const size = 6 + 2 * Math.sin(k * 2.7 + i);
            // Farpa: a base no caule e a ponta para fora, inclinada para o herói
            ctx.beginPath();
            ctx.moveTo(px - tx * 2.2, py - ty * 2.2);
            ctx.lineTo(px + nx * size - tx * 3, py + ny * size - ty * 3);
            ctx.lineTo(px + tx * 2.2, py + ty * 2.2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        // Pulso de seiva do monstro para a árvore
        for (let k = 0; k < 2; k++) {
            const u = 1 - ((t * 1.3 + i * 0.37 + k * 0.5) % 1);
            const v = 1 - u;
            const px = v * v * c.x0 + 2 * v * u * c.mx + u * u * c.x1;
            const py = v * v * c.y0 + 2 * v * u * c.my + u * u * c.y1;
            drawGlow(ctx, 'rgba(190, 242, 100, 0.9)', px, py, 5, 0.7);
        }
        // Garras de espinho onde a videira agarra o monstro
        const spin = t * 1.5 + i;
        for (let k = 0; k < 5; k++) {
            const a = spin + (k / 5) * TAU;
            const cx = c.x1;
            const cy = c.y1 - 2;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a - 0.3) * 4.5, cy + Math.sin(a - 0.3) * 4.5);
            ctx.lineTo(cx + Math.cos(a) * 13, cy + Math.sin(a) * 13);
            ctx.lineTo(cx + Math.cos(a + 0.3) * 4.5, cy + Math.sin(a + 0.3) * 4.5);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        drawGlow(ctx, 'rgba(74, 222, 128, 0.7)', c.x1, c.y1, 10, 0.55);
    });
    renderBloodBuds(curves, t);
}


// --- O CHICOTE DE RAIZ DO CARVALHO ---
// A árvore adulta estala uma raiz como chicote no monstro mais forte perto dela (whip em powers.js, shelterOak). Um golpe rápido, sem prender: a raiz de casca
// marrom (com espinhos) sai do pé da árvore e vai até o monstro quase de uma vez, estala e some. oak.gripAge (segundos desde o estalo) é contado em js/systems/skills_nature.js.
const GRIP_STROKES = [['rgba(24, 14, 5, 0.92)', 6.2], ['#6b4a24', 3.8], ['#b88a4a', 1.3]];
const GRIP_THORN = '#d9bd84';
function renderOakGrip(t) {
    const W = POWER_MODELS.shelterOak.whip;
    for (const oak of N.oaks) {
        const e = oak.gripTarget;
        if (!e || e.hp <= 0 || !state.enemies.includes(e)) continue;
        const age = oak.gripAge ?? 0;
        const reach = Math.min(1, age / W.hitAt);                                   // a raiz voa até o monstro
        const fade = 1 - Math.min(1, Math.max(0, (age - W.hitAt) / Math.max(0.05, W.seconds - W.hitAt)));      // depois do estalo, some
        if (fade <= 0) continue;
        const x0 = oak.x, y0 = oak.y + 6, x1 = e.x, y1 = e.y + e.radius * 0.45;
        const dx = x1 - x0, dy = y1 - y0, n = Math.hypot(dx, dy) || 1;
        const path = [];
        const steps = 16;
        for (let k = 0; k <= steps * reach; k++) {
            const u = k / steps;
            const bend = Math.sin(u * Math.PI) * 14 * fade + Math.sin(u * 10 + t * 18) * 3 * Math.sin(u * Math.PI);
            path.push([x0 + dx * u - (dy / n) * bend, y0 + dy * u + (dx / n) * bend]);
        }
        if (path.length < 2) continue;
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = fade;
        for (const [color, width] of GRIP_STROKES) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width;
            ctx.beginPath();
            ctx.moveTo(path[0][0], path[0][1]);
            for (let k = 1; k < path.length; k++) ctx.lineTo(path[k][0], path[k][1]);
            ctx.stroke();
        }
        ctx.fillStyle = GRIP_THORN;
        ctx.strokeStyle = 'rgba(24, 14, 5, 0.9)';
        ctx.lineWidth = 0.6;
        for (let k = 2; k < path.length - 1; k += 3) {
            const [px, py] = path[k], [qx, qy] = path[k + 1];
            const tx = qx - px, ty = qy - py, tn = Math.hypot(tx, ty) || 1;
            const nx = -ty / tn, ny = tx / tn, side = (k / 3) % 2 ? 1 : -1;
            ctx.beginPath();
            ctx.moveTo(px - tx / tn * 1.6, py - ty / tn * 1.6);
            ctx.lineTo(px + nx * side * 4.5, py + ny * side * 4.5);
            ctx.lineTo(px + tx / tn * 1.6, py + ty / tn * 1.6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        ctx.restore();
        if (reach >= 1) drawGlow(ctx, 'rgba(217, 189, 132, 0.8)', e.x, e.y - e.radius * 0.2, e.radius * 1.5, 0.35 * fade);       // o estalo
    }
}

// --- VIDEIRAS E CARVALHO (depois do herói) ---
export function renderNatureFront() {
    renderRoseMarks();
    renderLeechVines(performance.now() / 1000);
    renderOakGrip(performance.now() / 1000);
    for (const seed of N.seeds) {
        const target = seed.target;
        if (!(target.hp > 0)) continue;
        let x;
        let y;
        if (seed.attached) {
            x = target.x;
            y = target.y - target.radius - 6 + Math.sin(performance.now() / 170) * 2;
        } else {
            const progress = seed.flightAge / seed.flightSeconds;
            const targetX = target.x;
            const targetY = target.y - target.radius - 6;
            x = seed.startX + (targetX - seed.startX) * progress;
            y = seed.startY + (targetY - seed.startY) * progress - Math.sin(Math.PI * progress) * 18;
            const angle = Math.atan2(targetY - seed.startY, targetX - seed.startX);
            ctx.strokeStyle = 'rgba(134, 239, 172, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x - Math.cos(angle) * 9, y - Math.sin(angle) * 9);
            ctx.lineTo(x, y);
            ctx.stroke();
        }
        drawGlow(ctx, 'rgba(74, 222, 128, 0.8)', x, y, seed.attached ? 10 : 8, 0.55);
        ctx.save();
        ctx.translate(x, y);
        if (!seed.attached) ctx.rotate(Math.atan2(target.y - seed.startY, target.x - seed.startX));
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.2, 5, -0.5, 0, TAU);
        ctx.fill();
        ctx.restore();
    }
    for (const oak of N.oaks) if (oak.y >= state.coreY) drawOak(oak);
}

// Carvalhos ATRÁS da tocha (pés mais acima na tela que a tocha): desenhados antes dela, para a tocha nunca ficar escondida por uma árvore que está atrás
export function renderNatureBehindCore() {
    for (const oak of N.oaks) if (oak.y < state.coreY) drawOak(oak);
}

function drawOak(oak) {
        const grow = oakScale(oak);
        const fade = 1;              // a árvore não some mais com o tempo
        const t = performance.now() / 1000;
        const ancient = oak.stage === 'elder';
        // Levando pancada, treme; andando, balança de leve a cada passo
        const sway = (oak.shake > 0 ? Math.sin(oak.shake * 70) * 1.6 : 0)
            + (ancient ? Math.sin(t * 0.55) * (0.55 + (oak.walkK ?? 0) * 0.9) : oak.walking ? Math.sin(t * 3) * 0.8 : 0);
        const k = grow * (2 - grow);
        const tw = (ancient ? ANCIENT_TRUNK_W : TRUNK_W) * k;
        const th = (ancient ? ANCIENT_TRUNK_H : TRUNK_H) * k;
        const cw = (ancient ? ANCIENT_CROWN_W : CROWN_W) * k;
        const ch = (ancient ? ANCIENT_CROWN_H : CROWN_H) * k;
        ctx.globalAlpha = fade;
        if (oak.walkK > 0.02 && !ancient) renderWalkingRoots(oak, k, t);
        // Forma final: a árvore 3D do Laboratório (atlas por ângulo). Enquanto o atlas carrega, cai no desenho 2D antigo
        let drew3d = false;
        if (ancient) {
            drawAncientMist(ctx, oak.x + sway, oak.y, k, t);
            drew3d = drawAncientTree(ctx, oak.x + sway, oak.y + 2 * k, k, { x: oak.faceX, y: oak.faceY }, oak.walkPhase, oak.atkAge, oakCanopyAlpha(oak, 120, 70, k) / 0.9);
            if (!drew3d) drawAncientRoots(ctx, oak.x + sway, oak.y + 2 * k, k, t, oak.walkK ?? 0);
        }
        if (oak.stage === 'sapling') {
            ctx.fillStyle = '#78350f';
            ctx.fillRect(oak.x - 1.2, oak.y - 8 * k, 2.4, 9 * k);
            ctx.fillStyle = '#4ade80';
            ctx.beginPath();
            ctx.ellipse(oak.x - 3 * k, oak.y - 8 * k, 4 * k, 2 * k, -0.5, 0, TAU);
            ctx.ellipse(oak.x + 3 * k, oak.y - 10 * k, 4 * k, 2 * k, 0.5, 0, TAU);
            ctx.fill();
        } else if (!drew3d) {
            ctx.drawImage(ancient ? getAncientTrunk() : getTrunk(), oak.x - tw / 2 + sway, oak.y - th + 5 * k, tw, th);
        }
        if (oak.awake > 0.02 && !ancient) {
            ctx.globalAlpha = fade * oak.awake;
            ctx.drawImage(getEvilTrunk(), oak.x - tw / 2 + sway, oak.y - th + 5 * k, tw, th);
        }
        if (oak.stage !== 'sapling' && !drew3d) {
            ctx.globalAlpha = fade * oakCanopyAlpha(oak, cw, ch, k);
            ctx.drawImage(ancient ? getAncientCrown() : getCrown(), oak.x - cw / 2 + sway * 1.6, oak.y - (ancient ? 72 : 66) * k - ch / 2, cw, ch);
        }
        if (oak.awake > 0.02 && !ancient) {
            ctx.globalAlpha = fade * 0.9 * oak.awake;
            ctx.drawImage(getEvilCrown(), oak.x - cw / 2 + sway * 1.6, oak.y - 66 * k - ch / 2, cw, ch);
            drawGlow(ctx, 'rgba(239, 68, 68, 0.8)', oak.x, oak.y - 36 * k, 12, 0.35 * oak.awake);
        }
        if (ancient) {
            ctx.globalAlpha = fade;
            drawGlow(ctx, 'rgba(74, 222, 128, 0.75)', oak.x, oak.y - 35 * k, 22 * k, 0.18 + 0.18 * oak.awake);
        }
        ctx.globalAlpha = 1;
        // Chicotadas: um galho grosso que sai da copa e vai até cada monstro atingido
        if (oak.swipes.length > 0) {
            ctx.lineCap = 'round';
            for (const sw of oak.swipes) {
                if (sw.age > 0.22) continue;
                const p = Math.min(1, sw.age / 0.1);
                const fadeOut = 1 - Math.max(0, (sw.age - 0.1) / 0.12);
                const sx = oak.x + sway;
                const sy = oak.y - 30 * k;
                const ex = sx + (sw.x - sx) * p;
                const ey = sy + (sw.y - sy) * p;
                const mx = (sx + ex) / 2 + sw.side * 14;
                const my = (sy + ey) / 2 - 16;
                ctx.globalAlpha = fadeOut;
                for (const [color, width] of [['#1b0f26', 5.4], ['#5b3a1a', 3.4], ['#a16207', 1.2]]) {
                    ctx.strokeStyle = color;
                    ctx.lineWidth = width;
                    ctx.beginPath();
                    ctx.moveTo(sx, sy);
                    ctx.quadraticCurveTo(mx, my, ex, ey);
                    ctx.stroke();
                }
            }
            ctx.globalAlpha = 1;
        }
        // Vida da árvore
        const ratio = Math.max(0, oak.hp / oak.maxHp);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(oak.x - 16, oak.y + 9, 32, 3.5);
        ctx.fillStyle = oak.awake > 0.5 ? '#f87171' : '#4ade80';
        ctx.fillRect(oak.x - 16, oak.y + 9, 32 * ratio, 3.5);
}
// Raízes andando: dois pés principais alternam apoio e elevação; raízes menores acompanham o arrasto.
const ROOT_STROKES = [['#160e08', 4.2], ['#382314', 3], ['#76502b', 1.8], ['#a07842', 0.7]];
function renderWalkingRoots(oak, k, t) {
    const base = ctx.globalAlpha;
    const move = oak.walkK;
    ctx.globalAlpha = base * move;
    ctx.lineCap = 'round';
    // Sombra de contato dá peso e mantém a base legível no chão.
    ctx.fillStyle = 'rgba(4, 12, 7, 0.3)';
    ctx.beginPath();
    ctx.ellipse(oak.x, oak.y + 5 * k, 19 * k, 5 * k, 0, 0, TAU);
    ctx.fill();
    const drawRoot = (sx, sy, ex, ey, cx, cy, width, leaf = false) => {
        for (const [color, strokeWidth] of ROOT_STROKES) {
            ctx.strokeStyle = color;
            ctx.lineWidth = strokeWidth * width * Math.max(0.65, k);
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(cx, cy, ex, ey);
            ctx.stroke();
        }
        if (leaf) {
            ctx.fillStyle = '#8bea42';
            ctx.beginPath();
            ctx.ellipse(ex, ey - 0.6 * k, 1.9 * k, 1 * k, Math.atan2(ey - cy, ex - cx), 0, TAU);
            ctx.fill();
        }
    };
    // Dois pés robustos: enquanto um empurra o chão, o outro avança e levanta.
    for (const side of [-1, 1]) {
        const phase = t * 5.4 + (side > 0 ? Math.PI : 0);
        const stride = Math.sin(phase);
        const lift = Math.max(0, Math.cos(phase));
        const reach = stride * 8 * k;
        const rise = lift * 4.5 * k;
        const sx = oak.x + side * 4 * k;
        const sy = oak.y + 1;
        const ex = sx + side * 12 * k + reach;
        const ey = sy + 6 * k - rise;
        drawRoot(sx, sy, ex, ey, sx + side * 7 * k + reach * 0.45, sy + 2 * k - rise * 1.4, 1.25);
        // Dedos da raiz se abrem na ponta do pé e acompanham a fase do passo.
        for (const toe of [-1, 0, 1]) {
            const tx = ex + side * (3.5 + Math.max(0, stride) * 2) * k;
            const ty = ey + toe * 2.1 * k;
            drawRoot(ex, ey, tx, ty, ex + side * 2.5 * k, ey + toe * 1.1 * k - rise * 0.12, 0.52, toe === 0);
        }
        // Raízes menores arrastam-se atrás do pé, com atraso para não se moverem em bloco.
        for (const trail of [-1, 1]) {
            const tx = sx - side * (8 + trail * 2) * k + stride * 2.5 * k;
            const ty = sy + (4 + trail * 2) * k;
            drawRoot(sx, sy, tx, ty, sx - side * 5 * k, sy + 2 * k - rise * 0.25, 0.48, trail > 0 && lift > 0.35);
        }
    }
    ctx.globalAlpha = base;
}

const VINE_STROKES = [['rgba(5, 46, 22, 0.85)', 5], ['#16a34a', 2.8], ['#86efac', 1]];
