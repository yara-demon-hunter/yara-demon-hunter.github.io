import { FAN_OF_KNIVES, FIREBALLS, SHADOW_CLONE } from '../../data_model/passives.js';
import { KNIFE_SKILL, ROSE_SKILL } from '../../data_model/skills.js';
import { KNIFE_VISUALS as K } from '../../data_model/visuals/effects/knife_visual.js';
import { getThrownWeapon } from '../../library/weapons/thrown.js';
import { POWER_MODELS, getPowerLevel } from '../../data_model/powers.js';
import { audio, joystick, passives, player, powers, state } from '../core/state.js';
import { dealDamage } from './damage.js';
import { chargeUlt } from './combat.js';
import { BOSS_MODELS } from '../../data_model/bosses.js';
import { addShockwave, createExplosion } from './effects.js';
import { mod } from './modifiers.js';
import { burstFireball } from './skills_flame.js';
import { markEnemy } from './skills_shadow.js';
import { markWithRose } from './skills_nature.js';
import { characterStat, getKnifeFuryCharge, getKnifeBaseRange, isMagicKnife, getKnifeCooldown, getKnifeDamage, getKnockback } from './stats.js';
import { getHero } from './modifiers.js';
import { beamActive } from './fury.js';
import { save } from '../core/save.js';
import { startMove } from './moves.js';

// O que o herói lança: adaga, ou a rosa do Rowan (a Rosa Negra, com a skill Dark Roses). Só muda o desenho: dano, alcance e
// todas as skills de adaga valem igual para a rosa
export function getThrownStyle() {
    const thrown = getHero().thrown;
    if (thrown === 'rose') return passives.darkRoses.lvl > 0 ? 'darkRose' : 'rose';
    return thrown === 'cross' || thrown === 'arcane' || thrown === 'shuriken' || thrown === 'kunai' ? thrown : 'dagger';
}

const KNIFE_RELEASE_SECONDS = K.throwSeconds * K.letGoFraction;
// Toque no botão da adaga quase no fim da recarga: guarda o arremesso e solta assim que ficar pronta,
// em vez de ignorar o toque (parecia que o botão tinha travado)
const KNIFE_TAP_BUFFER_SECONDS = 0.35;

// --- ADAGA DE ARREMESSO (golpe separado da lâmina, com recarga própria) ---
// Começa o arremesso na direção da mira (mouse ou dedo): a mão esquerda recua e a adaga
// só sai no instante em que é solta (KNIFE_VISUALS.letGoFraction da animação).
export function throwKnife(aimX, aimY) {
    if (beamActive()) {         // Lord's Decree: durante o raio nada é lançado, só se mira
        state.knifeCharge = 0;
        return;
    }
    // Oath of Slaughter: a mão que lançava adagas só empunha a espada
    if (mod('noKnives') > 0) {
        state.knifeCharge = 0;
        return;
    }
    let angle = Math.atan2(aimY - player.y, aimX - player.x);
    if (Math.hypot(aimX - player.x, aimY - player.y) < 1) angle = player.angle;

    state.knifeTimer = getKnifeCooldown();
    // Gudran: a "adaga" é a bola de energia, e o arremesso é o gesto de erguer o cajado (staffCast): a bola sai no instante de impacto do gesto
    if (getHero().thrown === 'arcane') {
        state.knifeThrowAngle = angle;
        state.knifeThrowPower = 0;
        state.knifeCharge = 0;
        player.angle = angle;                                // o boneco vira para onde a bola vai (durante o staffCast ele segue player.angle), como em todo arremesso
        if (player.move) releaseKnife();                     // ocupado em outro movimento (a cajadada): solta direto
        else startMove('staffCast', () => releaseKnife());
        return;
    }
    // Fireballs: antes do arremesso a bola cresce na mão (getFireCastRatio); a animação só começa depois disso
    const hold = passives.fireballs.lvl > 0 ? getFireCastSeconds() : 0;
    state.knifeThrowTime = performance.now() + hold * 1000;
    state.knifeThrowAngle = angle;
    state.knifeThrowPower = getKnifeChargeRatio();
    state.knifeCharge = 0;
    state.knifePending = hold + KNIFE_RELEASE_SECONDS;
}

// Fireballs: o tempo de conjuração é fixo, nada o encurta
export function getFireCastSeconds() {
    return FIREBALLS.castSeconds;
}

// Fireballs: do começo da conjuração até a bola sair o herói não anda, não golpeia e não dá dash
export function isFireCasting() {
    return passives.fireballs.lvl > 0 && state.knifePending !== null;
}

// Quanto a bola já cresceu na mão (0 a 1); depois disso vem o movimento do arremesso
export function getFireCastRatio() {
    if (!isFireCasting()) return 0;
    const hold = state.knifePending - KNIFE_RELEASE_SECONDS;
    return hold > 0 ? 1 - hold / getFireCastSeconds() : 0;
}

// A adaga deixa a mão esquerda: nasce à frente e à esquerda do herói. Cada adaga para no primeiro inimigo atingido.
// Dagger Mastery dá dano, alcance e velocidade (mods knifeDamage, knifeRange, knifeSpeed); Fan of Knives lança várias adagas em leque.
function releaseKnife(thrower = player) {
    const aim = state.knifeThrowAngle;
    const cos = Math.cos(aim);
    const sin = Math.sin(aim);
    const x = thrower.x + cos * K.spawnForward - sin * K.spawnSide;
    const y = thrower.y + sin * K.spawnForward + cos * K.spawnSide;

    const speed = characterStat('knifeSpeed') * (1 + mod('knifeSpeed')) * getThrownWeapon(getThrownStyle()).speed;
    const maxRange = getKnifeRange();
    const count = passives.fanOfKnives.lvl > 0 ? FAN_OF_KNIVES.count : 1;
    const spread = (FAN_OF_KNIVES.spreadDegrees * Math.PI) / 180;
    const ricochet = getPowerLevel(powers.ricochet);
    const charge = getFireCharge();
    const power = charge && state.knifeThrowPower >= charge.minCharge ? state.knifeThrowPower : 0;
    // A carga da Fireballs se divide entre as bolas do leque
    const damage = getKnifeDamage() * (1 + power * (charge?.damage ?? 0) / count);
    const knockback = getKnockback() * characterStat('knifeKnockbackRatio');

    for (let i = 0; i < count; i++) {
        const angle = aim + (i - (count - 1) / 2) * spread;
        state.knives.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            angle, speed, maxRange, damage, knockback,
            travelled: 0,
            bounces: power > 0 ? 0 : ricochet?.bounces ?? 0,      // a bola carregada não ricocheteia
            pierces: 0,                                           // (a bola de energia não atravessa: explode com a Runa Soberana)
            scale: 1 + power * ((charge?.maxScale ?? 1) - 1),
            fire: passives.fireballs.lvl > 0,
            magic: isMagicKnife(),
            style: getThrownStyle(),
            struck: null                // monstros já atingidos por esta adaga (Ricochet)
        });
    }

    createExplosion(x, y - K.flightHeight, passives.fireballs.lvl > 0 ? '#fb923c' : getThrownWeapon(getThrownStyle()).colors.edge, 5 + count * 2);
    if (thrower === player) audio.playSwordSlash(1);
}

// A sombra que cai explode em adagas para todos os lados: valem Dagger Mastery, Ricochet e Fan of Knives
export function burstKnives(x, y) {
    if (mod('noKnives') > 0) return;
    const B = SHADOW_CLONE.burst;
    const count = B.knives + (passives.fanOfKnives.lvl > 0 ? B.fanBonus : 0);
    const speed = characterStat('knifeSpeed') * (1 + mod('knifeSpeed')) * getThrownWeapon(getThrownStyle()).speed;
    const maxRange = getKnifeRange();
    const ricochet = getPowerLevel(powers.ricochet);
    const damage = getKnifeDamage() * B.damageMultiplier;
    const knockback = getKnockback() * characterStat('knifeKnockbackRatio');
    const offset = Math.random() * Math.PI * 2;
    for (let i = 0; i < count; i++) {
        const angle = offset + (i / count) * Math.PI * 2;
        state.knives.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            angle, speed, maxRange, damage, knockback,
            travelled: 0,
            bounces: ricochet?.bounces ?? 0,
            pierces: 0,
            scale: 1,
            fire: passives.fireballs.lvl > 0,
            magic: isMagicKnife(),
            style: getThrownStyle(),
            struck: null
        });
    }
    createExplosion(x, y - K.flightHeight, passives.fireballs.lvl > 0 ? '#fb923c' : getThrownWeapon(getThrownStyle()).colors.edge, 10 + count);
}

// Alcance atual da adaga (com Dagger Mastery)
export function getKnifeRange() {
    return getKnifeBaseRange() * (1 + mod('knifeRange'));
}

// Fireballs: dados da carga (segurar o botão), ou null sem a skill
function getFireCharge() {
    return passives.fireballs.lvl > 0 ? FIREBALLS.charge : null;
}

// Fireballs: fração da carga atual (0 a 1)
export function getKnifeChargeRatio() {
    const charge = getFireCharge();
    return charge ? Math.min(1, state.knifeCharge / charge.seconds) : 0;
}

// --- MIRA AUTOMÁTICA (PC) ---
// Padrão no PC, igual ao botão da adaga do celular (core/input.js liga o mouse ao mesmo "stick"): clicar e soltar atira no monstro mais perto;
// segurar mostra o riscado tracejado e, se o mouse se afastar de onde clicou, mira na direção do cursor; o tiro sai ao soltar. Settings >
// autoShoot desliga e volta ao modo antigo (clicar atira no cursor, segurar repete). Heróis de habilidade segurada (machado, raízes, runas) não usam.
const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export function autoShootOn() {
    return save.settings.autoShoot && !COARSE && mod('noKnives') <= 0 && mod('axeQuake') <= 0 && mod('rootSnare') <= 0;
}

// Botão da adaga (toque): arrastando mira na direção do arraste. Num toque rápido a mira é automática:
// o monstro mais perto dentro do alcance; sem nenhum, a direção em que o herói anda; parado, o monstro
// mais perto em qualquer lugar; sem monstros, a última direção do joystick
function aimWithStick(stick) {
    let angle;
    if (stick.x || stick.y) {
        angle = Math.atan2(stick.y, stick.x);
    } else {
        const range = getKnifeRange();
        let nearest = null;
        let best = Infinity;
        state.enemies.forEach(e => {
            if (e.hp <= 0) return;
            const d = Math.hypot(e.x - player.x, e.y - player.y);
            if (d < best) {
                best = d;
                nearest = e;
            }
        });
        const moving = joystick.x || joystick.y;
        if (nearest && (best <= range || !moving)) angle = Math.atan2(nearest.y - player.y, nearest.x - player.x);
        else if (moving) angle = Math.atan2(joystick.y, joystick.x);
        else if (joystick.lastX || joystick.lastY) angle = Math.atan2(joystick.lastY, joystick.lastX);
        else angle = player.angle;
    }
    stick.aimAngle = angle;
    state.knifeInput.x = player.x + Math.cos(angle) * 100;
    state.knifeInput.y = player.y + Math.sin(angle) * 100;
}

// Ricochet: a adaga salta para o monstro mais perto que ainda não acertou
function bounceKnife(k, hit) {
    if (k.bounces <= 0) return false;
    (k.struck ??= new Set()).add(hit);

    let next = null;
    let best = POWER_MODELS.ricochet.bounceRange;
    state.enemies.forEach(e => {
        if (e.hp <= 0 || k.struck.has(e)) return;
        const d = Math.hypot(e.x - k.x, e.y - k.y);
        if (d < best) {
            best = d;
            next = e;
        }
    });
    if (!next) return false;

    k.bounces--;
    k.angle = Math.atan2(next.y - k.y, next.x - k.x);
    k.vx = Math.cos(k.angle) * k.speed;
    k.vy = Math.sin(k.angle) * k.speed;
    k.travelled = 0;
    return true;
}

// Boss com a passiva de devolver projétil (Brutos, model.reflect): a lâmina volta contra o herói, com recarga entre uma devolução e outra
function reflectKnife(k, boss) {
    // Passiva do modelo (Brutos) ou o golpe 'mirror' (Condessa, Demon Hunter): durante 2,5 s toda lâmina volta
    const R = boss.isBoss ? (BOSS_MODELS[boss.type]?.reflect ?? (boss.reflectTimer > 0 ? { cooldownSeconds: 0.3, damageMultiplier: 0.7, speedMultiplier: 0.9 } : null)) : null;
    if (!R || state.runTime - (boss.lastReflect ?? -99) < R.cooldownSeconds) return false;
    boss.lastReflect = state.runTime;
    const angle = Math.atan2(player.y - k.y, player.x - k.x);
    const speed = k.speed * R.speedMultiplier;
    state.enemyProjectiles.push({
        owner: boss.type, color: BOSS_MODELS[boss.type].color, range: 0, travelled: 0,
        x: k.x, y: k.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        radius: 7, damage: boss.damage * R.damageMultiplier, torchDamage: 0,
        // É O MESMO golpe voltando (a rosa do Rowan, a adaga...): desenhado exatamente como o arremesso do herói (js/render/entities.js, renderReturnedWeapon),
        // para não parecer um ataque novo do Brutos
        returnStyle: k.style ?? 'dagger', returnScale: k.scale ?? 1, returnFromX: k.x, returnFromY: k.y
    });
    boss.reflectFx = { time: performance.now(), angle: Math.atan2(k.y - boss.y, k.x - boss.x) };        // o escudo azul do Return Fire, no chefe (js/render/reflect.js)
    addShockwave(boss.x, boss.y, { radius: boss.radius * 1.8, color: '#7dd3fc', width: 5, seconds: 0.3 });
    createExplosion(k.x, k.y, '#7dd3fc', 8);
    audio.playReflect?.();          // o mesmo som do rebate do Return Fire: avisa que o golpe está voltando
    return true;
}

export function updateKnives(dt) {
    state.knifeTimer = Math.max(0, state.knifeTimer - dt);

    // Botão da adaga (toque): segurando só mira (linha tracejada); ao soltar arremessa uma vez na
    // direção mirada, se a recarga já terminou
    const { stick, held, x, y } = state.knifeInput;
    const charge = getFireCharge();
    const ready = state.knifeTimer <= 0 && state.knifePending === null;
    // Fireballs: segurar carrega (só com a adaga pronta) em vez de repetir o arremesso
    if (charge && ready && (held || stick.active) && mod('noKnives') <= 0) state.knifeCharge = Math.min(charge.seconds, state.knifeCharge + dt);

    if (stick.active || stick.fire) aimWithStick(stick);
    if (stick.fire) {
        const almostReady = state.knifeTimer <= KNIFE_TAP_BUFFER_SECONDS;
        if (ready) throwKnife(state.knifeInput.x, state.knifeInput.y);
        if (ready || !almostReady) {
            stick.fire = false;
            stick.x = 0;
            stick.y = 0;
        }
    }

    if (state.knifePending !== null) {
        state.knifePending -= dt;
        if (state.knifePending <= 0) {
            state.knifePending = null;
            releaseKnife();
        }
    }

    if (charge) {
        if (!held && !stick.active && state.knifeCharge > 0) throwKnife(x, y);
    } else if (held && state.knifeTimer <= 0 && state.knifePending === null) {
        throwKnife(x, y);
    }

    const { knives, enemies } = state;
    for (let i = knives.length - 1; i >= 0; i--) {
        const k = knives[i];
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.travelled += k.speed * dt;

        const hit = enemies.find(e => e.hp > 0 && !k.struck?.has(e)
            && Math.hypot(e.x - k.x, e.y - k.y) < e.radius + KNIFE_SKILL.radius * k.scale);
        if (hit && reflectKnife(k, hit)) {
            knives.splice(i, 1);
            continue;
        }
        if (hit) {
            dealDamage(hit, k.damage, { style: k.fire || k.magic ? 'spell' : null, kbX: Math.cos(k.angle) * k.knockback, kbY: Math.sin(k.angle) * k.knockback });
            if (!k.noFury && getKnifeFuryCharge() > 0) chargeUlt(getKnifeFuryCharge());       // Gudran e Rowan: a adaga também carrega a Fúria (knifeChargePerHit no fury do personagem)
            markEnemy(hit);
            if (k.style === 'rose' || k.style === 'darkRose') hit.roseSlowTimer = ROSE_SKILL.slowSeconds;       // a rosa do druida deixa o monstro lento
            if (k.style === 'darkRose') markWithRose(hit);
            if (k.fire) burstFireball(k, hit);
            createExplosion(k.x, k.y, hit.color, 6);
            audio.playHit(1);
            if (k.pierces > 0) {
                k.pierces--;
                (k.struck ??= new Set()).add(hit);
            } else if (!bounceKnife(k, hit)) {
                knives.splice(i, 1);
            }
            continue;
        }

        const outside = k.x < 0 || k.x > state.width || k.y < 0 || k.y > state.height;
        if (outside || k.travelled >= k.maxRange) knives.splice(i, 1);
    }
}
