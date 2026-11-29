import { GOLD_DROP } from '../../data_model/gold.js';
import { DEMON_LORD_VISUALS } from '../../library/monsters/topdown/demon_lord/demon_lord_visual.js';
import { BOSS_PALETTES } from '../../data_model/visuals/bosses/palettes_visual.js';
import { JUICE_VISUALS as J } from '../../data_model/visuals/effects/juice_visual.js';
import { KNIFE_VISUALS as K } from '../../data_model/visuals/effects/knife_visual.js';
import { POWERS_VISUALS } from '../../data_model/visuals/effects/powers_visual.js';
import { SLASH_VISUALS } from '../../data_model/visuals/effects/slash_visual.js';
import { SHADOW_CLONE_VISUALS } from '../../data_model/visuals/characters/shadow_clone_visual.js';
import { BAT_VISUALS } from '../../library/monsters/topdown/bat/bat_visual.js';
import { BLOATER_VISUALS } from '../../library/monsters/topdown/bloater/bloater_visual.js';
import { MOTH_VISUALS } from '../../library/monsters/topdown/moth/moth_visual.js';
import { SKELETON_VISUALS } from '../../library/monsters/topdown/skeleton/skeleton_visual.js';
import { VAMPIRE_VISUALS } from '../../library/monsters/topdown/vampire/vampire_visual.js';
import { WITCH_VISUALS } from '../../library/monsters/topdown/witch/witch_visual.js';
import { SHADOW_WOLF_VISUALS } from '../../library/monsters/topdown/shadow_wolf/shadow_wolf_visual.js';
import { ZOMBIE_WOLF_VISUALS } from '../../library/monsters/topdown/zombie_wolf/zombie_wolf_visual.js';
import { BONE_COLOSSUS_VISUALS } from '../../library/monsters/topdown/bone_colossus/bone_colossus_visual.js';
import { HEADLESS_KNIGHT_VISUALS } from '../../library/monsters/topdown/headless_knight/headless_knight_visual.js';
import { WRAITH_VISUALS } from '../../library/monsters/topdown/wraith/wraith_visual.js';
import { USE_25D, knightHeadOf } from '../core/monster_art.js';
import { MONSTERS_25D } from '../../library/monsters/25d/index.js';
import { HERO_25D_VISUALS as BODY_25D } from '../../library/characters/hunter/hero25d_visual.js';
import { BOSS_MODELS } from '../../data_model/bosses.js';
import { FAN_OF_KNIVES } from '../../data_model/passives.js';
import { SKILLS_VISUALS } from '../../data_model/visuals/effects/skills_visual.js';
import { drawFireOrb, fireLook } from './fire.js';
import { ctx, passives, player, state } from '../core/state.js';
import { getKnifeChargeRatio, getKnifeRange } from '../systems/knives.js';
import { OATH_VISUALS } from '../../data_model/visuals/characters/oath_visual.js';
import { getHeroGear } from './hero_gear.js';
import { renderDemonLord } from '../../library/monsters/topdown/demon_lord/demon_lord.js';
import { easeOutCubic } from '../../library/core/easing.js';
import { drawGlow } from '../../library/core/glow.js';
import { getDashedRing } from './fx/rings.js';
import { getThrownWeapon } from '../../library/weapons/thrown.js';
import { COIN_SIZE, DAGGER_LENGTH, DAGGER_WIDTH, getCoinAtlas, getDaggerSprite } from './fx/sprites.js';
import { resetWorldView, stamp } from './fx/stamp.js';
import { drawSpawnFx, spawnPose } from '../../library/monsters/25d/spawn.js';
import { colossusCharge, renderBoneColossus } from '../../library/monsters/topdown/bone_colossus/bone_colossus.js';
import { getBoltSprite, getMonsterSprite, spriteFrame, withBossPalette25D, withColors } from './monster_sprites.js';
import { renderRival } from './rival.js';
import { renderVampire } from '../../library/monsters/topdown/vampire/vampire.js';

const TAU = Math.PI * 2;

// --- ENTIDADES: Ouro, Golpes, Projéteis, Inimigos e Partículas ---
// Moedas de ouro dropadas pelos monstros (girando, com brilho): quadros de um atlas
export function renderGoldDrops() {
    if (state.goldDrops.length === 0) return;
    const { canvas, cell, frames } = getCoinAtlas();
    const t = performance.now() / 1000;
    const half = COIN_SIZE / 2;
    const blinkOff = Math.floor(t * 8) % 2 === 0;
    for (const c of state.goldDrops) {
        // Pisca nos últimos segundos
        if (blinkOff && !c.attracted && GOLD_DROP.lifeSeconds - c.age < GOLD_DROP.blinkSeconds) continue;
        const frame = Math.floor(t * 12 + c.phase * 3) % frames;
        ctx.drawImage(canvas, frame * cell, 0, cell, cell, c.x - half, c.y - half, COIN_SIZE, COIN_SIZE);
    }
}

// Slashes de Espada: cada passo do combo tem um visual próprio (data_model/visuals/effects/slash_visual.js)
// 1: corte que varre da direita para a esquerda
// 2: corte de volta, duplo e mais largo
// 3: corte pesado roxo
// whirl (skill passiva Giro Sombrio): giro de 360° com onda de choque
function strokeSweep(radius, from, to, color, lineWidth) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(0, 0, radius, from, to, to < from);
    ctx.stroke();
}

// Onda de ar cortante: meia-lua afinando nas pontas, de startRatio até o raio de alcance
function fillAirWave(radius, half, thickness, color, alpha) {
    const W = SLASH_VISUALS.wave;
    const n = W.segments;
    const pointAt = (i, r) => {
        const a = -half + (2 * half * i) / n;
        return [Math.cos(a) * r, Math.sin(a) * r];
    };

    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
        const [x, y] = pointAt(i, radius);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    for (let i = n; i >= 0; i--) {
        const taper = Math.sin(Math.PI * i / n);
        const [x, y] = pointAt(i, Math.max(0, radius - thickness * taper));
        ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.globalAlpha = alpha * W.alpha;
    ctx.fillStyle = color;
    ctx.fill();

    // Fio brilhante na frente da onda
    ctx.globalAlpha = alpha * W.edgeAlpha;
    ctx.strokeStyle = SLASH_VISUALS.coreColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius, -half * 0.85, half * 0.85);
    ctx.stroke();
}

// Rastro de riscos entre a lâmina e a onda: um risco a cada trailSpacing px do caminho já
// percorrido, então alcances grandes ganham mais riscos e o corte parece contínuo
function strokeWaveTrail(startRadius, frontRadius, half, color, alpha) {
    const W = SLASH_VISUALS.wave;
    const count = Math.min(W.trailMaxLines, Math.floor((frontRadius - startRadius) / W.trailSpacing));
    ctx.strokeStyle = color;
    for (let i = 1; i <= count; i++) {
        const k = i / (count + 1);                 // 0 = colado na onda, 1 = perto da lâmina
        const r = frontRadius - (frontRadius - startRadius) * k;
        const span = half * (0.8 - k * 0.3);       // riscos mais curtos perto da lâmina
        ctx.globalAlpha = alpha * W.trailAlpha * (1 - k);
        ctx.lineWidth = Math.max(1, W.trailWidth * (1 - k * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, r, -span, span);
        ctx.stroke();
    }
}

// Whirlwind: um único corte afiado que gira 360° em volta do herói enquanto abre para fora (cabeça brilhante + rastro afinando)
function drawTornado(R, progress, fade, color, fire = false) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round';
    const open = 1 - Math.pow(1 - Math.min(1, progress * 1.6), 3);
    const r = R * (0.55 + 0.45 * open);                       // o círculo se expande enquanto gira
    const head = -Math.PI * 0.5 + progress * Math.PI * 2;      // ponta do corte
    const trail = Math.PI * 1.35;                              // comprimento do rastro
    const steps = 28;
    let px = 0, py = 0;
    for (let i = 0; i <= steps; i++) {
        const t = i / steps;                                   // 0 = cauda, 1 = cabeça
        const ang = head - trail * (1 - t);
        const x = Math.cos(ang) * r, y = Math.sin(ang) * r;
        if (i > 0) {
            const w = 1 + 9 * Math.pow(t, 1.6);                // fino na cauda, grosso perto da cabeça
            const a = fade * Math.pow(t, 1.2);
            ctx.globalAlpha = a * 0.3; ctx.strokeStyle = color; ctx.lineWidth = w * 2.4;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
            ctx.globalAlpha = a; ctx.lineWidth = w;
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
            ctx.strokeStyle = fire ? '#fef3c7' : '#f5e8ff'; ctx.lineWidth = Math.max(1, w * 0.3);
            ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y); ctx.stroke();
            // Whirlwind + Flaming Sword: línguas de fogo saindo do giro, tremendo (mais perto da cabeça, maiores)
            if (fire && i % 2 === 0 && t > 0.35) {
                const flick = 0.6 + 0.4 * Math.sin(state.runTime * 34 + i * 2.1);
                const len = (6 + 16 * t) * flick;
                const nx = Math.cos(ang), ny = Math.sin(ang);
                ctx.globalAlpha = a * 0.9;
                ctx.strokeStyle = '#ea580c'; ctx.lineWidth = Math.max(2, w * 0.55);
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * len, y + ny * len); ctx.stroke();
                ctx.strokeStyle = '#fde68a'; ctx.lineWidth = Math.max(1, w * 0.22);
                ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + nx * len * 0.6, y + ny * len * 0.6); ctx.stroke();
                ctx.globalAlpha = a;
            }
        }
        px = x; py = y;
    }
    // Anel fraco marcando a área atingida
    ctx.globalAlpha = fade * 0.25 * (1 - progress); ctx.strokeStyle = color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
}

export function renderBladeSlashes() {
    const frenzyActive = state.frenzyActiveTimer > 0;
    // Sob um Juramento o corte tem a cor dele
    const gear = getHeroGear();
    const oathSlash = gear ? OATH_VISUALS[gear].slash : null;
    const fireSlash = passives.flameBlade.lvl > 0 ? fireLook().slash : null;

    state.bladeSlashes.forEach(s => {
        if (s.arcane) return;          // golpe do cajado do Gudran: só a animação do boneco, o raio é desenhado em renderArcane
        const look = s.spin ? SLASH_VISUALS.whirl : (SLASH_VISUALS[s.comboStep] || SLASH_VISUALS[1]);
        const progress = easeOutCubic(1 - (s.life / s.maxLife));
        const fadeOut = Math.min(1, (s.life / s.maxLife) * 3);

        // Ângulo inicial/final do varrido
        const half = s.arcWidth / 2;
        const start = look.spin ? -Math.PI : look.from * half;
        const end = look.spin ? Math.PI : look.to * half;
        const head = start + (end - start) * progress;
        const tail = start + (end - start) * Math.max(0, progress - look.tail);

        const slashIndex = s.spin ? 2 : s.comboStep - 1;
        // Golpes do Shadow Clone em violeta escuro
        const color = s.shadow
            ? (frenzyActive ? SHADOW_CLONE_VISUALS.slashFrenzyColor : SHADOW_CLONE_VISUALS.slashColor)
            : (frenzyActive ? SLASH_VISUALS.frenzyColor : oathSlash?.[slashIndex] ?? fireSlash?.[slashIndex] ?? look.color);
        const width = look.lineWidth + (frenzyActive ? SLASH_VISUALS.frenzyExtraWidth : 0);

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.lineCap = 'round';

        // Onda de ar viajando da lâmina até o círculo (o giro já tem a onda de choque)
        if (!look.spin) {
            const W = SLASH_VISUALS.wave;
            const startRadius = s.radius * W.startRatio;
            const travel = startRadius + (s.radius - startRadius) * progress;
            const waveAlpha = Math.sqrt(1 - progress);
            strokeWaveTrail(startRadius, travel, half, color, waveAlpha);
            fillAirWave(travel, half, width * W.thicknessScale, color, waveAlpha);
        }

        if (look.spin) drawTornado(s.radius, progress, fadeOut, color, passives.flameBlade.lvl > 0 && !s.shadow);
        else for (let l = 0; l < look.lines; l++) {
            const r = s.radius * (0.88 + progress * 0.12) - l * SLASH_VISUALS.doubleLineGap;
            // Brilho: um traço largo e translúcido por baixo (bem mais barato que shadowBlur)
            ctx.globalAlpha = fadeOut * 0.26;
            strokeSweep(r, tail, head, color, width + look.glow * 0.6);
            ctx.globalAlpha = fadeOut;
            strokeSweep(r, tail, head, color, width - l * 2);
            // Rastro interno brilhante (Branco Neon)
            strokeSweep(r, tail, head, SLASH_VISUALS.coreColor, SLASH_VISUALS.coreWidth);
        }

        // Finalizador: onda de choque expandindo
        if (look.shockwave) {
            ctx.globalAlpha = fadeOut * (1 - progress) * 0.7;
            ctx.strokeStyle = color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, s.radius * (0.3 + progress * 0.9), 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();
    });
}

// A arma lançada pelo herói que o Brutos devolveu: EXATAMENTE o mesmo desenho do arremesso (renderKnives: mesma arma, cores, rastro e giro), só que voltando
function renderReturnedWeapon(p) {
    const weapon = getThrownWeapon(p.returnStyle);
    const dagger = getDaggerSprite(p.returnStyle);
    const angle = Math.atan2(p.vy, p.vx);
    const travelled = Math.hypot(p.x - p.returnFromX, p.y - p.returnFromY);
    const width = DAGGER_LENGTH * K.flightScale * p.returnScale * weapon.scale;
    const height = DAGGER_WIDTH * K.flightScale * p.returnScale * weapon.scale;
    const turn = angle + travelled * weapon.spin;
    const y = p.y - K.flightHeight;
    const trail = Math.min(1, travelled / 40);
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    ctx.fillStyle = weapon.colors.shadow;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, K.shadowLength, K.shadowWidth, angle, 0, TAU);
    ctx.fill();
    drawGlow(ctx, weapon.colors.glow, p.x, y, K.glowRadius, 0.55);
    ctx.strokeStyle = weapon.colors.trail;
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.35 * trail;
    ctx.beginPath();
    ctx.moveTo(p.x - dx * 6, y - dy * 6);
    ctx.lineTo(p.x - dx * (6 + K.trailLength * trail), y - dy * (6 + K.trailLength * trail));
    ctx.stroke();
    for (let g = K.ghostCount; g >= 1; g--) {
        ctx.globalAlpha = 0.28 * (1 - g / (K.ghostCount + 1)) * trail;
        const back = g * K.ghostGap * trail;
        stamp(dagger, 0, 0, dagger.width, dagger.height, p.x - dx * back, y - dy * back, turn - (g * K.ghostGap * trail) * weapon.spin, width, height);
    }
    ctx.globalAlpha = 1;
    stamp(dagger, 0, 0, dagger.width, dagger.height, p.x, y, turn, width, height);
    resetWorldView();
}

export function renderEnemyProjectiles() {
    if (state.enemyProjectiles.length === 0) return;
    for (const p of state.enemyProjectiles) {
        // Golpe devolvido pelo Brutos (knives.js, reflectKnife): a própria arma que o herói lançou (rosa, adaga...) voltando, igual ao arremesso (sem amarelo)
        if (p.returnStyle) {
            renderReturnedWeapon(p);
            continue;
        }
        // Meia-lua de sangue do Azael (Maré Carmesim): a mesma da skill do herói, vermelha, apontando para onde voa
        if (p.crescent) {
            resetWorldView();
            const a = Math.atan2(p.vy, p.vx), r = p.radius * 1.5;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, p.glow ?? 'rgba(239, 68, 68, 0.55)', p.x + Math.cos(a) * r * 0.4, p.y + Math.sin(a) * r * 0.4, r * 1.3, 0.5);
            ctx.translate(p.x, p.y);
            ctx.rotate(a);
            ctx.fillStyle = p.fill ?? 'rgba(220, 38, 38, 0.9)';
            ctx.beginPath();
            ctx.arc(-r * 0.3, 0, r, -1.15, 1.15);
            ctx.arc(-r * 0.95, 0, r * 1.35, 0.8, -0.8, true);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = p.core ?? '#fecaca';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-r * 0.3, 0, r, -1, 1);
            ctx.stroke();
            ctx.restore();
            continue;
        }
        // Caveira do Grave King: crânio de osso com olhos vermelhos e a MANDÍBULA batendo (rindo); nos últimos instantes os olhos piscam e ela incha
        if (p.skull) {
            resetWorldView();
            const left = p.life - p.age;
            const swell = 1 + (left < 0.9 ? (0.9 - left) * 0.35 : 0);
            const r = p.radius * swell;
            const jaw = Math.abs(Math.sin(p.age * 14)) * r * 0.35;            // abre e fecha depressa: a risada
            const face = Math.atan2(p.vy, p.vx) > -Math.PI / 2 && Math.atan2(p.vy, p.vx) < Math.PI / 2 ? 1 : -1;
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.scale(face, 1);
            drawGlow(ctx, 'rgba(239, 68, 68, 0.45)', 0, 0, r * 2.2, 0.5);
            ctx.fillStyle = '#e8e0c8';
            ctx.strokeStyle = '#3a3226';
            ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.ellipse(0, -r * 0.15, r, r * 0.9, 0, 0, TAU); ctx.fill(); ctx.stroke();          // crânio
            ctx.beginPath(); ctx.roundRect(-r * 0.55, r * 0.45 + jaw, r * 1.1, r * 0.45, r * 0.15); ctx.fill(); ctx.stroke();   // mandíbula
            ctx.fillStyle = '#1a1412';
            for (let k = -2; k <= 2; k++) ctx.fillRect(k * r * 0.2 - r * 0.05, r * 0.45 + jaw, r * 0.1, r * 0.16);              // dentes de baixo
            for (let k = -2; k <= 2; k++) ctx.fillRect(k * r * 0.2 - r * 0.05, r * 0.38, r * 0.1, r * 0.14);                    // dentes de cima
            const blink = left < 0.9 && Math.floor(p.age * 12) % 2 ? '#fde68a' : '#ef4444';
            for (const sx of [-0.38, 0.38]) {
                ctx.fillStyle = '#1a1412';
                ctx.beginPath(); ctx.ellipse(sx * r, -r * 0.12, r * 0.26, r * 0.3, 0, 0, TAU); ctx.fill();
                ctx.fillStyle = blink;
                ctx.beginPath(); ctx.arc(sx * r, -r * 0.1, r * 0.11, 0, TAU); ctx.fill();
            }
            ctx.fillStyle = '#1a1412';
            ctx.beginPath(); ctx.moveTo(0, r * 0.08); ctx.lineTo(-r * 0.1, r * 0.28); ctx.lineTo(r * 0.1, r * 0.28); ctx.closePath(); ctx.fill();    // nariz
            ctx.restore();
            continue;
        }
        // Bolha do Slizork: translúcida, pulsa e, nos últimos instantes, pisca em vermelho avisando que vai estourar
        if (p.bubble) {
            resetWorldView();
            const left = p.life - p.age;
            const pulse = 1 + 0.08 * Math.sin(p.age * 9) + (left < 0.9 ? (0.9 - left) * 0.25 : 0);
            const r = p.radius * pulse;
            ctx.save();
            ctx.fillStyle = 'rgba(134, 239, 172, 0.38)';
            ctx.strokeStyle = left < 0.9 && Math.floor(p.age * 12) % 2 ? 'rgba(248, 113, 113, 0.95)' : 'rgba(220, 255, 230, 0.9)';
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.beginPath(); ctx.arc(p.x - r * 0.35, p.y - r * 0.38, r * 0.2, 0, TAU); ctx.fill();
            ctx.restore();
            continue;
        }
        // Tiro rebatido pelo Return Fire (p.reflected): volta o MESMO tiro, desenhado como o original (sem a bola azul de antes); só o som e o clarão do herói avisam do rebate
        // Tiro de um convertido do Avgustino: o desenho do próprio monstro, com um halo dourado
        if (p.allyShot) {
            resetWorldView();
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, '#fde68a', p.x, p.y, p.radius * 2.6, 0.55);
            ctx.globalCompositeOperation = 'source-over';
        }
        const sprite = getBoltSprite(p.owner, p.color, p.radius);
        const k = p.radius / sprite.radius;
        // A pedra do Golem gira em voo; os outros tiros apontam para onde vão
        const rotation = p.owner === 'GOLEM' ? state.runTime * 9 : Math.atan2(p.vy, p.vx);
        // O miolo do tiro fica à frente do centro do sprite: compensa para ele cair em (p.x, p.y)
        const shift = sprite.centerShift * k;
        stamp(sprite.canvas, 0, 0, sprite.canvas.width, sprite.canvas.height,
            p.x - Math.cos(rotation) * shift, p.y - Math.sin(rotation) * shift,
            rotation, sprite.width * k, sprite.height * k);
    }
    resetWorldView();
}

// Corpo procedural: só bosses, que são poucos e têm animações de ataque próprias
function drawBoss(e) {
    // Névoa de Sangue: enquanto dura, o boss que a lançou fica quase invisível
    if (state.bossFx?.kind === 'fog' && state.bossFx.boss === e) {
        const k = Math.min(1, state.bossFx.age / 0.4, (state.bossFx.seconds - state.bossFx.age) / 0.4);
        ctx.save();
        ctx.globalAlpha = 1 - 0.75 * Math.max(0, k);
        drawBossArt(e);
        ctx.restore();
        return;
    }
    drawBossArt(e);
}

function drawBossArt(e) {
    const model = BOSS_MODELS[e.type];
    if (model.renderAs === 'RIVAL') renderRival(e);
    else if (USE_25D) withBossPalette25D(model.renderAs, model.palette, e);
    else if (model.renderAs === 'VAMPIRE') withColors(VAMPIRE_VISUALS, BOSS_PALETTES[model.palette], () => renderVampire(e));
    else withColors(DEMON_LORD_VISUALS, BOSS_PALETTES[model.palette], () => renderDemonLord(e));
}

// Aura e sombra no chão, sob todos os monstros
function renderUnderlays() {
    if (state.quality >= 2) return;
    for (const e of state.enemies) {
        if (!inPass(e)) continue;
        if (e.isBoss || e.shadowOwner) continue;
        const sprite = getMonsterSprite(e.type);
        if (sprite.spec.live) continue;     // ele desenha a própria sombra
        const size = sprite.underlaySize * (e.radius / sprite.radius);
        ctx.drawImage(sprite.underlay, e.x - size / 2, e.y - size / 2, size, size);
    }
}

// Corpo do monstro: um carimbo do atlas. Balanço, flutuação e investida são aplicados aqui
function stampMonster(e, t) {
    const sprite = getMonsterSprite(e.type);
    const { spec, cell, atlas } = sprite;
    const k = e.radius / sprite.radius;
    let rotation = e.facing ?? e.angle;
    let width = sprite.worldSize * k;
    let height = width;
    let x = e.x;
    let y = e.y;

    if (e.hitFlash > 0) {
        const flash = e.hitFlash / J.hitFlashSeconds;
        x += (e.recoilX ?? 0) * J.hitRecoil * flash;
        y += (e.recoilY ?? 0) * J.hitRecoil * flash;
        // Esticar no golpe: o corpo achata e alarga por um instante (só nos sem direção, que não giram)
        if (!sprite.directions) {
            width *= 1 + 0.35 * flash;
            height *= 1 - 0.25 * flash;
        }
    }
    // Peso: o passo acompanha a velocidade real. O grande pisa devagar e afunda mais; o pequeno é rápido e saltitante.
    // Voadores já têm o seu balanço (floatAmount) e ficam de fora
    // Saltitante (spec.hopAmount, o Sapo): sobe num pulinho a cada spec.hopHz por segundo, estica no ar e achata ao pousar; parado, fica agachado
    if (spec.hopAmount) {
        const moving = e.rooted > 0 || e.tongueState ? 0 : Math.min(1, (e.speed ?? 0) / 60);
        const h = Math.max(0, Math.sin(t * spec.hopHz * TAU + e.phase)) * moving;
        y -= h * e.radius * spec.hopAmount;
        height *= 1 + 0.12 * h - 0.06 * (moving - h);
        width *= 1 - 0.07 * h + 0.05 * (moving - h);
    }
    if (!spec.floatAmount && !spec.hopAmount) {
        const moving = e.rooted > 0 ? 0 : Math.min(1, (e.speed ?? 0) / 80);
        if (moving > 0.05) {
            const weight = Math.min(1.6, Math.max(0.6, e.radius / 14));
            const gait = t * (9 / weight) + e.phase;
            y -= Math.abs(Math.sin(gait)) * e.radius * 0.1 * weight * moving;
            rotation += Math.sin(gait) * 0.05 * weight * moving;
        }
    }
    if (spec.wobbleAmount) rotation += Math.sin(t * spec.wobbleHz * TAU + e.phase) * spec.wobbleAmount;
    if (spec.floatAmount) y -= Math.sin(t * spec.floatHz * TAU + e.phase) * e.radius * spec.floatAmount * 1.5;
    if (spec.swayAmount) {
        // 2.5D: o sprite não gira, então o zigue-zague dos voadores vira um desvio de lado
        const side = Math.sin(t * spec.swayHz * TAU + e.phase) * e.radius * spec.swayAmount;
        x -= Math.sin(rotation) * side;
        y += Math.cos(rotation) * side;
    }
    if (e.lungeState === 2) {
        rotation = Math.atan2(e.lungeY, e.lungeX);
        if (!sprite.directions) {
            width *= 1.4;
            height *= 0.85;
        }
    }

    const cycle = (t / spec.playSeconds + e.phase / TAU) % 1;
    const frame = spriteFrame(sprite, rotation, cycle);
    if (e.emerge) {
        // Nascendo: o corpo surge (opacidade, sobe do chão, cresce) enquanto o efeito do nascimento roda no chão (library/monsters/25d/spawn.js)
        const pose = spawnPose(e.emerge.def, e.emerge.age);
        ctx.globalAlpha = pose.alpha;
        stamp(atlas, frame.sx, frame.sy, cell, cell, x + Math.sin(e.emerge.age * 60) * pose.shake * e.radius, y + pose.dy * e.radius, frame.rotation, width * pose.scale, height * pose.scale);
        ctx.globalAlpha = 1;
        return;
    }
    if (e.shatterFly) {
        // Lançado pelo Shatter Strike: o corpo GIRA no ar (cambalhota), se estica no sentido do voo e deixa imagens para trás e um risco de velocidade
        const flown = state.runTime - (e.shatterStart ?? state.runTime);
        const speed = Math.hypot(e.vx, e.vy) || 1;
        const tumble = flown * 16 * (e.vx >= 0 ? 1 : -1);
        const dirX = e.vx / speed, dirY = e.vy / speed;
        const lift = Math.sin(Math.min(1, flown / 0.6) * Math.PI) * e.radius * 0.9;        // sobe no ar e volta
        ctx.globalAlpha = 0.28;
        for (let g = 3; g >= 1; g--) stamp(atlas, frame.sx, frame.sy, cell, cell, x - dirX * g * 11, y - dirY * g * 11 - lift * 0.7, frame.rotation + tumble - g * 0.35, width * 1.1, height * 1.1);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(253, 230, 138, 0.75)';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - dirX * (e.radius + 4), y - dirY * (e.radius + 4) - lift * 0.5);
        ctx.lineTo(x - dirX * (e.radius + 34), y - dirY * (e.radius + 34) - lift * 0.5);
        ctx.stroke();
        stamp(atlas, frame.sx, frame.sy, cell, cell, x, y - lift, frame.rotation + tumble, width * 1.25, height * 1.25);
        // sombra no chão fica onde ele está de verdade
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, y + e.radius * 0.6, e.radius * (1 - 0.3 * (lift / (e.radius * 0.9 + 0.01))), e.radius * 0.35, 0, 0, TAU);
        ctx.fill();
        return;
    }
    stamp(atlas, frame.sx, frame.sy, cell, cell, x, y, frame.rotation, width, height);
}

// Anel girando em volta do elite, para ser reconhecido de longe
function renderEliteMark(e) {
    const E = POWERS_VISUALS.elite;
    const r = e.radius * 1.5 + E.ringGap;
    drawGlow(ctx, e.elite.color, e.x, e.y, r * 1.5, 0.26);
    ctx.strokeStyle = e.elite.color;
    ctx.lineWidth = E.ringWidth;
    ctx.translate(e.x, e.y);
    ctx.stroke(getDashedRing(r, 8));
    ctx.translate(-e.x, -e.y);
    // Segundo afixo: um anel mais fino por fora, na cor dele
    if (e.elite.colors?.[1]) {
        ctx.strokeStyle = e.elite.colors[1];
        ctx.lineWidth = E.ringWidth * 0.7;
        ctx.beginPath();
        ctx.arc(e.x, e.y, r + 5, 0, Math.PI * 2);
        ctx.stroke();
    }
    // Escudo ativo (Shielded)
    if (e.shieldHp > 0) {
        ctx.strokeStyle = 'rgba(147, 197, 253, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius * 1.15, 0, Math.PI * 2);
        ctx.stroke();
    }
}

// Bruxa e necromante carregando: a mão brilha antes do tiro
function renderCastGlow(e, charge) {
    const f = e.facing ?? e.angle;
    let x;
    let y;
    if (USE_25D) {
        // 2.5D: a mão que conjura (ponto do boneco, em unidades) projetada pela câmera do jogo
        const P = MONSTERS_25D.witch.visuals;
        const k = e.radius * P.scalePerRadius;
        const { a, b, z } = P.castHand;
        x = e.x + (a * Math.cos(f) - b * Math.sin(f)) * k;
        y = e.y + ((a * Math.sin(f) + b * Math.cos(f)) * BODY_25D.groundSquash - (z - P.center) * BODY_25D.heightScale) * k;
    } else {
        const reach = e.radius * WITCH_VISUALS.scale * 0.95;
        const hand = e.radius * WITCH_VISUALS.scale * 0.26;
        x = e.x + Math.cos(f) * reach - Math.sin(f) * hand;
        y = e.y + Math.sin(f) * reach + Math.cos(f) * hand;
    }
    drawGlow(ctx, e.type === 'WITCH' ? WITCH_VISUALS.colors.orbGlow : 'rgba(34, 197, 94, 0.85)', x, y, e.radius * (0.4 + charge), 0.9);
}

// Altura da barra de vida acima do monstro
const HEALTH_BAR_OFFSETS = {
    BAT: BAT_VISUALS.healthBarOffset,
    WITCH: WITCH_VISUALS.healthBarOffset,
    NECROMANCER: WITCH_VISUALS.healthBarOffset,
    SKELETON: SKELETON_VISUALS.healthBarOffset,
    SKELETON_CRAWLER: SKELETON_VISUALS.healthBarOffset,
    VAMPIRE: VAMPIRE_VISUALS.healthBarOffset,
    MOTH: MOTH_VISUALS.healthBarOffset,
    BLOATER: BLOATER_VISUALS.healthBarOffset,
    WRAITH: WRAITH_VISUALS.healthBarOffset,
    SHADOW_WOLF: SHADOW_WOLF_VISUALS.healthBarOffset,
    ZOMBIE_WOLF: ZOMBIE_WOLF_VISUALS.healthBarOffset,
    HEADLESS_KNIGHT: HEADLESS_KNIGHT_VISUALS.healthBarOffset,
    BONE_COLOSSUS: BONE_COLOSSUS_VISUALS.healthBarOffset
};

// --- GELO (Soul Nova evoluída congela o monstro: e.frozen) ---
// Um bloco de gelo de verdade em vez de um círculo: ao congelar, cacos voam para fora e o bloco cresce com um pequeno repique; fica
// um poliedro irregular (cada monstro tem o seu, a partir de e.phase) com facetas, reflexo, cristais na base e brilhos piscando; perto
// de derreter, racha e pisca. Só polígonos e riscos, sem sprite, e só nos poucos monstros congelados.
const ICE_SIDES = 9;
function iceNoise(seed, i) {
    return 0.5 + 0.5 * Math.sin(seed * 12.9898 + i * 78.233 + i * i * 0.37);
}

function renderIce(e) {
    e.iceStart ??= state.runTime;
    const age = state.runTime - e.iceStart;
    const seed = e.phase ?? 0;
    const grow = Math.min(1, age / 0.22);
    const pop = grow < 1 ? 1 - Math.pow(1 - grow, 3) + Math.sin(grow * Math.PI) * 0.12 : 1;      // sobe e repica
    const melt = e.frozen < 0.5 ? e.frozen / 0.5 : 1;                                           // no último meio segundo derrete
    const r = e.radius * 1.25 * pop;
    const x = e.x;
    const y = e.y;
    ctx.save();

    // Névoa fria no chão
    ctx.globalAlpha = 0.35 * melt;
    ctx.fillStyle = '#bae6fd';
    ctx.beginPath();
    ctx.ellipse(x, y + e.radius * 0.55, r * 1.25, r * 0.45, 0, 0, TAU);
    ctx.fill();

    // O bloco: polígono irregular
    const pts = [];
    for (let i = 0; i < ICE_SIDES; i++) {
        const a = (i / ICE_SIDES) * TAU + iceNoise(seed, i) * 0.25;
        const rr = r * (0.78 + iceNoise(seed, i + 9) * 0.4);
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.92 - e.radius * 0.1]);
    }
    const path = () => {
        ctx.beginPath();
        pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
    };
    const grad = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
    grad.addColorStop(0, 'rgba(240, 249, 255, 0.78)');
    grad.addColorStop(0.5, 'rgba(147, 210, 245, 0.5)');
    grad.addColorStop(1, 'rgba(56, 140, 220, 0.62)');
    ctx.globalAlpha = 0.92 * melt;
    ctx.fillStyle = grad;
    path();
    ctx.fill();

    // Facetas (do centro às pontas) e reflexo em faixa, recortados no bloco
    ctx.save();
    path();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let i = 0; i < ICE_SIDES; i += 2) {
        ctx.moveTo(x - r * 0.1, y - e.radius * 0.1);
        ctx.lineTo(pts[i][0], pts[i][1]);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y - r * 0.15);
    ctx.lineTo(x - r * 0.35, y - r * 0.95);
    ctx.lineTo(x - r * 0.05, y - r * 0.95);
    ctx.lineTo(x - r * 0.6, y - r * 0.05);
    ctx.closePath();
    ctx.fill();
    // Rachaduras: aparecem quando está para derreter
    if (e.frozen < 0.9) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 + 0.4 * Math.sin(state.runTime * 40)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - r * 0.2, y - r * 0.8);
        ctx.lineTo(x + r * 0.05, y - r * 0.3);
        ctx.lineTo(x - r * 0.15, y + r * 0.05);
        ctx.lineTo(x + r * 0.25, y + r * 0.6);
        ctx.stroke();
    }
    ctx.restore();

    // Contorno claro
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
    ctx.lineWidth = 1.6;
    path();
    ctx.stroke();

    // Cristais na base e no alto: espetos de gelo
    ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + seed;
        const bx = x + Math.cos(a) * r * 0.82;
        const by = y + Math.sin(a) * r * 0.78 - e.radius * 0.1;
        const len = r * (0.28 + iceNoise(seed, i + 20) * 0.3);
        ctx.beginPath();
        ctx.moveTo(bx - Math.sin(a) * 2.2, by + Math.cos(a) * 2.2);
        ctx.lineTo(bx + Math.cos(a) * len, by + Math.sin(a) * len);
        ctx.lineTo(bx + Math.sin(a) * 2.2, by - Math.cos(a) * 2.2);
        ctx.closePath();
        ctx.fill();
    }

    // Cacos que voam para fora no instante do congelamento
    if (age < 0.45) {
        const k = age / 0.45;
        ctx.globalAlpha = (1 - k) * 0.95;
        ctx.fillStyle = '#e0f2fe';
        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * TAU + iceNoise(seed, i + 40);
            const d = r * (0.9 + k * 1.5);
            const sx = x + Math.cos(a) * d;
            const sy = y + Math.sin(a) * d * 0.9 - k * 6;
            ctx.beginPath();
            ctx.moveTo(sx + Math.cos(a) * 4, sy + Math.sin(a) * 4);
            ctx.lineTo(sx - Math.sin(a) * 2, sy + Math.cos(a) * 2);
            ctx.lineTo(sx + Math.sin(a) * 2, sy - Math.cos(a) * 2);
            ctx.closePath();
            ctx.fill();
        }
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 2.5 * (1 - k);
        ctx.beginPath();
        ctx.ellipse(x, y + e.radius * 0.4, r * (0.8 + k * 1.1), r * (0.8 + k * 1.1) * 0.45, 0, 0, TAU);
        ctx.stroke();
    }

    // Brilhos piscando (estrelas de quatro pontas)
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
        const tw = Math.max(0, Math.sin(state.runTime * 5 + seed * 3 + i * 2.1));
        if (tw < 0.2) continue;
        const sx = x + (iceNoise(seed, i + 60) - 0.5) * r * 1.3;
        const sy = y + (iceNoise(seed, i + 70) - 0.6) * r * 1.2;
        const sz = 2 + tw * 3.5;
        ctx.globalAlpha = tw * melt;
        ctx.beginPath();
        ctx.moveTo(sx - sz, sy);
        ctx.lineTo(sx + sz, sy);
        ctx.moveTo(sx, sy - sz);
        ctx.lineTo(sx, sy + sz);
        ctx.stroke();
    }
    ctx.restore();
}

// Tudo que vem por cima do corpo: clarão do golpe, gelo, mira, aviso de estouro e vida
function renderEnemyOverlays(t) {
    for (const e of state.enemies) {
        if (!inPass(e)) continue;
        if (e.hitFlash > 0) {
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, '#ffffff', e.x, e.y, e.radius * 1.5, (e.hitFlash / J.hitFlashSeconds) * 0.75);
            ctx.globalCompositeOperation = 'source-over';
        }
        if (e.frozen > 0) renderIce(e);
        else if (e.iceStart !== undefined) e.iceStart = undefined;
        if (e.isBoss && e.tellRatio > 0) {
            // O boss carrega o tiro: o brilho cresce e fica mais forte até disparar
            drawGlow(ctx, e.color, e.x, e.y, e.radius * (1.3 + e.tellRatio * 1.1), 0.25 + e.tellRatio * 0.6);
        }
        if (e.isBoss) {
            ctx.globalCompositeOperation = 'lighter';
            if (e.fireShield > 0) {
                // Escudo de Fogo: chamas pulsando em volta do boss
                const pulse = 0.75 + 0.25 * Math.sin(t * 14);
                drawGlow(ctx, '#f97316', e.x, e.y, e.radius * 2.1 * pulse, 0.9);
                drawGlow(ctx, '#fde047', e.x, e.y, e.radius * 1.3, 0.6);
            }
            if (e.reflectTimer > 0) drawGlow(ctx, '#fde68a', e.x, e.y, e.radius * 1.9, 0.55 + 0.25 * Math.sin(t * 10));
            if (e.tired > 0) drawGlow(ctx, '#fde047', e.x, e.y, e.radius * (1.2 + 0.25 * Math.sin(t * 5)), 0.3);
            ctx.globalCompositeOperation = 'source-over';
        }
        if (!e.isBoss) {
            if (e.type === 'WITCH' || e.type === 'NECROMANCER') {
                const charge = e.outOfRange ? 0 : 1 - e.shootTimer / WITCH_VISUALS.chargeSeconds;
                if (charge > 0) renderCastGlow(e, charge);
            } else if (e.type === 'WRAITH' && e.lungeState === 1) {
                drawGlow(ctx, WRAITH_VISUALS.colors.aimAura, e.x, e.y, e.radius * 2.6, 0.5);
            } else if (e.type === 'ZOMBIE_WOLF' && e.lungeState === 1) {
                drawGlow(ctx, ZOMBIE_WOLF_VISUALS.colors.aimAura, e.x, e.y, e.radius * 2.6, 0.55);
            } else if (e.type === 'HEADLESS_KNIGHT' && !e.outOfRange && e.shootTimer > 0 && e.shootTimer < HEADLESS_KNIGHT_VISUALS.chargeSeconds) {
                // A cabeça acende os olhos antes do tiro
                const head = knightHeadOf(e);
                const charge = 1 - e.shootTimer / HEADLESS_KNIGHT_VISUALS.chargeSeconds;
                drawGlow(ctx, HEADLESS_KNIGHT_VISUALS.colors.eyeGlow, head.x, head.y, e.radius * (0.7 + charge * 0.8), 0.9);
            } else if (e.type === 'BONE_COLOSSUS' && e.slamState) {
                // O golpe vem aí: a tocha ganha um brilho vermelho que cresce até a espada descer
                const charge = colossusCharge(e);
                drawGlow(ctx, '#ef4444', state.coreX, state.coreY, 50 + charge * 90, 0.35 + charge * 0.5);
                drawGlow(ctx, '#fb923c', e.x, e.y, e.radius * (1.2 + charge * 0.8), charge * 0.6);
            } else if (e.type === 'BLOATER' && e.hp < e.maxHp) {
                const hurt = 1 - e.hp / e.maxHp;
                const pulse = 0.5 + 0.5 * Math.sin(t * (2 + hurt * 7) * TAU);
                drawGlow(ctx, BLOATER_VISUALS.colors.sacGlow, e.x, e.y, e.radius * 1.5, hurt * pulse * 0.6);
            }
        }

        // Barra de vida simples acima do inimigo (o boss e o miniboss têm a deles no topo, no HUD). A cópia do Slizork mostra a barra sempre
        if ((e.hp < e.maxHp || e.cloneBar) && !e.isBoss && !e.miniboss && !(e.blinkAlpha < 1)) {
            const bw = e.cloneBar ? Math.max(44, e.radius * 2.4) : e.radius * 2;
            const bh = e.cloneBar ? 6 : 4;
            const barY = e.shadowOwner ? (e.cloneBar ? e.radius * 2.1 + 16 : 50) : e.radius + (HEALTH_BAR_OFFSETS[e.type] ?? 8);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.fillRect(e.x - bw / 2, e.y - barY, bw, bh);
            ctx.fillStyle = e.elite ? e.elite.color : e.color;
            ctx.fillRect(e.x - bw / 2, e.y - barY, bw * Math.max(0, e.hp / e.maxHp), bh);
            if (e.shieldHp > 0) {                                  // escudo do Shielded: faixa clara por cima da barra
                ctx.fillStyle = 'rgba(147, 197, 253, 0.9)';
                ctx.fillRect(e.x - bw / 2, e.y - barY - 3, bw * Math.max(0, e.shieldHp / e.shieldMax), 2.5);
            }
        }
    }
}

// Profundidade em relação à tocha: 'behind' desenha só quem está atrás da base dela (mais acima na tela), 'front' só quem está na
// frente; sem argumento, todos. O renderer chama as duas passadas com a tocha no meio, para ela cobrir quem passa por trás.
let depthPass = null;
let depthSplit = 0;
const inPass = (e) => depthPass === null || (depthPass === 'behind' ? e.y < depthSplit : e.y >= depthSplit);

// Desenhado ao vivo? Os `live` sempre; os `attackLive` só enquanto atacam ou miram (o resto do tempo é sprite: barato)
const liveNow = (e, spec) => spec.live || (spec.attackLive && (e.atk > 0 || e.aim > 0 || e.release > 0 || (e.ally && e.idle)));      // aliado parado também: o desenho ao vivo não mexe os pés

export function renderEnemies(pass = null, splitY = 0, renderActor = null, actorY = 0) {
    depthPass = pass;
    depthSplit = splitY;
    const t = performance.now() / 1000;
    // Desenha de trás para frente: o ator mais abaixo na tela deve cobrir o que está mais acima.
    // Os convertidos do Avgustino (Conversion) entram na mesma ordem de profundidade: são monstros, só que do lado do herói
    const ordered = (state.converts.length ? state.enemies.concat(state.converts) : state.enemies).filter(e => inPass(e) && e.blinkAlpha !== 0).sort((a, b) => a.y - b.y);
    renderUnderlays();
    renderConvertRings(t);
    for (const e of ordered) if (e.emerge) drawSpawnFx(ctx, e.emerge.def, e.emerge.age, e.x, e.y + e.radius * 0.5, e.radius);      // o efeito de nascer, no chão

    for (const e of ordered) {
        if (e.elite) renderEliteMark(e);
    }
    for (const e of ordered) {
        if (!e.isBoss && !e.shadowOwner && !liveNow(e, getMonsterSprite(e.type).spec)) {
            if (e.blinkAlpha < 1) ctx.globalAlpha = e.blinkAlpha;       // blink do Goblin do Baú: some e aparece
            stampMonster(e, t);
            ctx.globalAlpha = 1;
        }
    }
    resetWorldView();

    // Insere o herói na mesma ordem de profundidade dos inimigos, usando a posição no chão.
    let actorRendered = false;
    for (const e of ordered) {
        if (renderActor && !actorRendered && actorY < e.y) {
            renderActor();
            actorRendered = true;
        }
        // Sombras do rival: o mesmo boneco dele (js/render/rival.js)
        if (e.isBoss || e.shadowOwner) drawBoss(e);
        else if (liveNow(e, getMonsterSprite(e.type).spec)) {
            const art = USE_25D ? MONSTERS_25D[e.type.toLowerCase()] : null;
            if (art && e.type !== 'BONE_COLOSSUS') art.render(e);
            else (USE_25D ? MONSTERS_25D.bone_colossus.render : renderBoneColossus)(e);
        }
    }
    if (renderActor && !actorRendered) renderActor();
    renderTongues();
    renderEnemyOverlays(t);
    renderConvertMarks(t);
}

// Língua do Sapo do Pântano: durante a preparação, uma linha de aviso no chão; no golpe, a língua sai, estica até o alcance e recolhe
function renderTongues() {
    for (const e of state.enemies) {
        if (!e.tongueState) continue;
        const T = e.tongueDef;
        const a = e.tongueAngle;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        const mx = e.x + cx * e.radius * 0.9;
        const my = e.y + cy * e.radius * 0.9 - 2;
        ctx.save();
        if (e.tongueState === 1) {
            const p = 1 - Math.max(0, e.tongueTimer) / T.windupSeconds;
            ctx.strokeStyle = `rgba(244, 114, 182, ${0.25 + 0.4 * p})`;
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 5]);
            ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + cx * T.range, my + cy * T.range); ctx.stroke();
            ctx.setLineDash([]);
        } else {
            const out = e.tongueState === 2 ? 1 - Math.max(0, e.tongueTimer) / T.strikeSeconds : 1 - (1 - Math.max(0, e.tongueTimer) / T.recoverySeconds) * 1.6;
            const len = T.range * Math.max(0, Math.min(1, out));
            if (len > 2) {
                const tx = mx + cx * len;
                const ty = my + cy * len;
                ctx.lineCap = 'round';
                ctx.strokeStyle = '#7a1f3a';
                ctx.lineWidth = 6;
                ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
                ctx.strokeStyle = '#e8668a';
                ctx.lineWidth = 3.8;
                ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
                ctx.fillStyle = '#7a1f3a';
                ctx.beginPath(); ctx.arc(tx, ty, 5.6, 0, TAU); ctx.fill();
                ctx.fillStyle = '#f9a8c4';
                ctx.beginPath(); ctx.arc(tx, ty, 4.2, 0, TAU); ctx.fill();
            }
        }
        ctx.restore();
    }
}

// --- CONVERTIDOS (Conversion, js/systems/conversion.js) ---
// Embaixo: um anel dourado no chão. Em cima: auréola, barra de vida pequena e o clarão da reza (um feixe de luz que desce).
const CONVERT_GOLD = '#fde68a';
function renderConvertRings(t) {
    if (state.converts.length === 0) return;
    ctx.save();
    ctx.strokeStyle = CONVERT_GOLD;
    ctx.lineWidth = 2;
    for (const a of state.converts) {
        if (!inPass(a)) continue;
        ctx.strokeStyle = a.summoned ? '#7c3aed' : CONVERT_GOLD;                 // esqueletos invocados (Curse Path): anel roxo escuro; convertidos (Avgustino, Light Path): dourado
        ctx.globalAlpha = 0.45 + Math.sin(t * 3 + a.x * 0.01) * 0.15;
        ctx.beginPath();
        ctx.ellipse(a.x, a.y + a.radius * 0.35, a.radius * 1.15, a.radius * 0.5, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

function renderConvertMarks(t) {
    const fx = state.conversion.fx;
    if (state.converts.length === 0 && fx.length === 0) return;
    ctx.save();
    for (const a of state.converts) {
        if (!inPass(a)) continue;
        const top = a.y - a.radius * 1.9 + Math.sin(t * 2.4 + a.x * 0.02) * 2;
        if (a.summoned) {
            // Esqueleto invocado (Curse Path): ENERGIA NEGRA em volta dele (nada de auréola, que é do Light Path): uma névoa escura com brilho roxo e fiapos subindo
            const r = a.radius;
            ctx.globalAlpha = 1;
            drawGlow(ctx, 'rgba(8, 0, 22, 0.95)', a.x, a.y - r * 0.2, r * 2.1, 0.6);                       // a sombra negra (por cima do corpo, escurecendo-o)
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, 'rgba(124, 58, 237, 0.9)', a.x, a.y - r * 0.3, r * 1.7, 0.3);                    // o brilho roxo
            ctx.fillStyle = '#a78bfa';
            for (let i = 0; i < 4; i++) {
                const u = (t * 0.9 + i / 4 + (a.x % 7) * 0.05) % 1;
                ctx.globalAlpha = (1 - u) * 0.8;
                ctx.fillRect(a.x + Math.sin(t * 3.2 + i * 1.9 + a.y * 0.05) * r * 0.75 - 1.2, a.y + r * 0.5 - u * r * 2.3 - 1.2, 2.4, 3.4);
            }
            ctx.globalCompositeOperation = 'source-over';
            ctx.globalAlpha = 1;
        } else {
            ctx.globalAlpha = 0.9;
            ctx.strokeStyle = CONVERT_GOLD;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.ellipse(a.x, top, a.radius * 0.6, a.radius * 0.2, 0, 0, TAU);
            ctx.stroke();
        }
        if (a.hitFlash > 0) {
            ctx.globalCompositeOperation = 'lighter';
            drawGlow(ctx, '#ffffff', a.x, a.y, a.radius * 1.4, 0.6);
            ctx.globalCompositeOperation = 'source-over';
        }
        // Vida: só aparece depois de apanhar
        if (a.hp < a.maxHp) {
            const w = a.radius * 1.6;
            ctx.globalAlpha = 0.85;
            ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
            ctx.fillRect(a.x - w / 2, top + a.radius * 0.35, w, 3);
            ctx.fillStyle = a.summoned ? '#a78bfa' : CONVERT_GOLD;
            ctx.fillRect(a.x - w / 2, top + a.radius * 0.35, w * Math.max(0, a.hp / a.maxHp), 3);
        }
    }
    // Reza: feixe de luz descendo e anel abrindo; quando um convertido cai, só o anel se apagando
    ctx.globalCompositeOperation = 'lighter';
    for (const f of fx) {
        const k = f.age / 0.9;
        const fade = 1 - k;
        if (!f.fade) {
            const grad = ctx.createLinearGradient(f.x, f.y - 220, f.x, f.y);
            grad.addColorStop(0, 'rgba(253, 230, 138, 0)');
            grad.addColorStop(1, `rgba(253, 230, 138, ${0.55 * fade})`);
            ctx.fillStyle = grad;
            ctx.fillRect(f.x - 16 * fade - 4, f.y - 220, (16 * fade + 4) * 2, 220);
            drawGlow(ctx, CONVERT_GOLD, f.x, f.y, 60, 0.7 * fade);
        }
        ctx.globalAlpha = fade;
        ctx.strokeStyle = CONVERT_GOLD;
        ctx.lineWidth = 3 * fade + 0.5;
        ctx.beginPath();
        ctx.ellipse(f.x, f.y, 20 + 70 * k, (20 + 70 * k) * 0.45, 0, 0, TAU);
        ctx.stroke();
    }
    ctx.restore();
}

// Charged Dagger Throw: anel que se fecha em volta do herói enquanto a adaga carrega
function renderKnifeCharge() {
    const ratio = getKnifeChargeRatio();
    if (ratio <= 0 || state.gameState !== 'PLAYING') return;
    if (ratio >= 1) drawGlow(ctx, K.colors.glow, player.x, player.y, 46, 0.8);
    ctx.save();
    ctx.strokeStyle = K.colors.edge;
    ctx.lineWidth = ratio >= 1 ? 4 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(player.x, player.y, 30, -Math.PI / 2, -Math.PI / 2 + TAU * ratio);
    ctx.stroke();
    ctx.restore();
}

// Mira do botão da adaga (toque): linhas tracejadas saindo do herói, uma por adaga do leque.
// Mais apagada enquanto a adaga recarrega.
export function renderKnifeAim() {
    renderKnifeCharge();
    const { stick } = state.knifeInput;
    if (!stick.active || state.gameState !== 'PLAYING') return;
    const count = passives.fanOfKnives.lvl > 0 ? FAN_OF_KNIVES.count : 1;
    const spread = (FAN_OF_KNIVES.spreadDegrees * Math.PI) / 180;
    const length = getKnifeRange() * 0.45;

    ctx.save();
    ctx.strokeStyle = K.colors.trail;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.setLineDash([6, 8]);
    ctx.globalAlpha = state.knifeTimer > 0 ? 0.25 : 0.55;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
        const a = stick.aimAngle + (i - (count - 1) / 2) * spread;
        ctx.moveTo(player.x + Math.cos(a) * 18, player.y + Math.sin(a) * 18);
        ctx.lineTo(player.x + Math.cos(a) * length, player.y + Math.sin(a) * length);
    }
    ctx.stroke();
    ctx.restore();
}

// Adaga de arremesso: voa na altura da mão (sombra no chão marca a posição real), com brilho frio,
// um risco de velocidade e cópias apagadas atrás. É um carimbo: o desenho é da biblioteca: library/weapons/thrown.js
export function renderKnives() {
    if (state.knives.length === 0) return;
    const now = performance.now() / 1000;
    for (const k of state.knives) {
        const weapon = getThrownWeapon(k.style);
        const dagger = getDaggerSprite(k.style);
        if (k.fire) {
            drawFireOrb(k.x, k.y - K.flightHeight, SKILLS_VISUALS.fire.orbRadius * k.scale, now + k.x * 0.01, k.angle, Math.min(1, k.travelled / 40));
            continue;
        }
        const width = DAGGER_LENGTH * K.flightScale * k.scale * weapon.scale;
        const height = DAGGER_WIDTH * K.flightScale * k.scale * weapon.scale;
        // A rosa gira em voo (a adaga voa reta): o giro vem da distância andada
        const turn = k.angle + k.travelled * weapon.spin;
        const y = k.y - K.flightHeight;
        const trail = Math.min(1, k.travelled / 40);
        const dx = Math.cos(k.angle);
        const dy = Math.sin(k.angle);

        ctx.fillStyle = weapon.colors.shadow;
        ctx.beginPath();
        ctx.ellipse(k.x, k.y, K.shadowLength, K.shadowWidth, k.angle, 0, TAU);
        ctx.fill();
        drawGlow(ctx, weapon.colors.glow, k.x, y, K.glowRadius, 0.55);

        // Risco de velocidade
        ctx.strokeStyle = weapon.colors.trail;
        ctx.lineWidth = 0.8;
        ctx.globalAlpha = 0.35 * trail;
        ctx.beginPath();
        ctx.moveTo(k.x - dx * 6, y - dy * 6);
        ctx.lineTo(k.x - dx * (6 + K.trailLength * trail), y - dy * (6 + K.trailLength * trail));
        ctx.stroke();

        // Cópias apagadas da adaga (rastro)
        for (let g = K.ghostCount; g >= 1; g--) {
            ctx.globalAlpha = 0.28 * (1 - g / (K.ghostCount + 1)) * trail;
            const back = g * K.ghostGap * trail;
            stamp(dagger, 0, 0, dagger.width, dagger.height, k.x - dx * back, y - dy * back, turn - (g * K.ghostGap * trail) * weapon.spin, width, height);
        }
        ctx.globalAlpha = 1;
        stamp(dagger, 0, 0, dagger.width, dagger.height, k.x, y, turn, width, height);
        resetWorldView();
    }
}

// Quadradinhos em vez de círculos: mesma leitura em movimento, bem menos trabalho
export function renderParticles() {
    let color = '';
    for (const p of state.particles) {
        ctx.globalAlpha = p.life / p.maxLife;
        if (p.color !== color) {
            color = p.color;
            ctx.fillStyle = color;
        }
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
}
