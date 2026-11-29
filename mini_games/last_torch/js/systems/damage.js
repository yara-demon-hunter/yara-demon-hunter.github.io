import { BLUE_TORCH, SHADOW_RAVEN, SMOKE_BOMB } from '../../data_model/passives.js';
import { EVOLUTIONS, POWER_MODELS } from '../../data_model/powers.js';
import { JUICE_VISUALS as J } from '../../data_model/visuals/effects/juice_visual.js';
import { BOSS_KNOCKBACK } from '../../data_model/bosses.js';
import { audio, player, powers, state } from '../core/state.js';
import { syncBossBar } from '../ui/hud.js';
import { addDamageNumber, addShockwave, createExplosion, hitStop, shakeScreen } from './effects.js';
import { onCritical } from './powers.js';
import { mod } from './modifiers.js';
import { getCritChance, getCritMultiplier } from './stats.js';

// --- DANO NOS MONSTROS ---
// Todo golpe do herói passa por aqui: crítico, clarão, número na tela, recuo e estatísticas.
// A morte em si é tratada em js/systems/enemies.js, no mesmo quadro ou no próximo.
// o: { kbX, kbY } empurrão; torchFire = golpe de fogo da tocha (Blue Torch); noCrit; crit = crítico certo; quiet = sem número (dano contínuo);
// style = cor do número pelo tipo de dano (spell, torch, shadow; sem style = lâmina e adaga, branco)
// Smoke Bomb: quem está dentro de uma nuvem leva cada golpe com uma chance extra de ser crítico
// (sorteada à parte da chance normal do herói)
// Strangling Grove: o monstro preso por raízes leva mais de tudo
function rootedBonus() {
    return (powers.graspingRoots.evolved ? EVOLUTIONS.graspingRoots.rootedDamage : 0) + mod('rootedDamage');
}

function inSmoke(e) {
    for (const s of state.smokes) {
        if (Math.hypot(e.x - s.x, e.y - s.y) < s.radius + e.radius) return true;
    }
    return false;
}

// Empurrão de um golpe (o.kbX, o.kbY): o monstro perde a fração knockbackResist dele. O chefe tem ainda um teto para o empurrão acumulado
// (BOSS_KNOCKBACK.maxSpeedRatio, em bosses.js): vários golpes seguidos não o fazem andar para trás mais rápido do que ele anda para a frente
function pushMonster(e, o) {
    const resist = 1 - (e.knockbackResist ?? 0);
    e.vx += (o.kbX ?? 0) * resist;
    e.vy += (o.kbY ?? 0) * resist;
    if (e.isBoss) {
        const cap = (e.speed ?? 0) * BOSS_KNOCKBACK.maxSpeedRatio, v = Math.hypot(e.vx, e.vy);
        if (v > cap) { e.vx *= cap / v; e.vy *= cap / v; }
    }
}

export function dealDamage(e, amount, o = {}) {
    // Imune enquanto investe (lungeState 2 = o dash do Wraith e do Zombie Wolf): a resposta ao golpe é desviar, não trocar tiro
    if (e.hp <= 0 || e.invulnerable || e.lungeState === 2) return 0;
    // Golpe sem dano (a Fúria sob o Oath of the Wild): só empurra, sem piscar nem número
    if (amount <= 0) {
        pushMonster(e, o);
        return 0;
    }
    const crit = o.crit || (!o.noCrit && (Math.random() < getCritChance() || (inSmoke(e) && Math.random() < SMOKE_BOMB.critChance)));
    const dmgRaw = amount * (crit ? getCritMultiplier() : 1) * (e.ravenMark > 0 ? 1 + SHADOW_RAVEN.markDamage : 1)
        * (e.rooted > 0 ? 1 + rootedBonus() : 1)
        * (e.openTimer > 0 ? 1.3 : 1)                                           // boss aberto depois de um golpe pesado: +30%
        * (e.blessed > 0 ? 1 + POWER_MODELS.holyWater.blessBonus : 1)       // Holy Water: abençoado leva mais de tudo
        * (state.dmgSource === 'nature' ? 1 + mod('natureDamage') : 1)                  // Dark Roses (Rowan): +20% em todas as skills do Nature Path
        * ((e.elite || e.isBoss) && state.dmgSource === 'light' ? 1 + mod('demonDamage') : 1)   // Judgment (Light): elites e chefes levam mais SÓ do dano das skills do Light Path
        * (e.chilled > 0 && o.torchFire ? 1 + BLUE_TORCH.brittle : 1);       // Blue Torch: gelado leva mais só dos golpes de fogo da tocha

    // Defesa do chefe (BOSS_STATS em data_model/bosses.js): magia (número azul e fogo da tocha) usa a defesa mágica; o resto (lâmina, adaga, sombras) a física
    const defense = e.isBoss ? ((o.style === 'spell' || o.torchFire) ? e.magicDefense : e.physicalDefense) ?? 0 : 0;
    let dmg = dmgRaw * (1 - Math.min(0.9, defense)) * (e.elite?.armor ? 1 - e.elite.armor : 1);       // Fortified: reduz o dano

    // Shielded: o escudo gasta o dano primeiro; sobra passa para a vida
    if (e.shieldHp > 0) {
        e.shieldIdle = 0;
        const absorbed = Math.min(e.shieldHp, dmg);
        e.shieldHp -= absorbed;
        dmg -= absorbed;
        if (e.shieldHp <= 0) createExplosion(e.x, e.y, '#93c5fd', 10);
    }
    // Thorned: parte do golpe de perto volta contra o herói (js/systems/enemies.js aplica)
    if (e.elite?.thorns && !o.quiet && Math.hypot(player.x - e.x, player.y - e.y) < 130) e.thornsPending = (e.thornsPending ?? 0) + dmgRaw * e.elite.thorns;

    e.hp -= dmg;
    e.lastHitNature = state.dmgSource === 'nature';           // o último golpe veio de uma skill do Nature Path? (Thorn Burst: quem morre assim vira Caquito)
    // Dano contínuo (quiet: veneno, videira, espinhos, queimadura...) não pisca nem faz o monstro "levar um golpe": a cada tique
    // isso reiniciaria o tranco sem parar (o rival, com corpo de herói, ficava se contorcendo)
    if (!o.quiet) e.hitFlash = J.hitFlashSeconds;
    state.run.damage += dmg;
    // Vampirismo do herói (Azael): parte do dano causado volta como vida. Dano contínuo (quiet) não conta
    if (!o.quiet && player.hp > 0 && mod('lifeSteal') > 0) player.hp = Math.min(player.maxHp, player.hp + dmg * mod('lifeSteal'));

    if (o.kbX || o.kbY) {
        pushMonster(e, o);
        e.recoilX = Math.sign(o.kbX ?? 0);
        e.recoilY = Math.sign(o.kbY ?? 0);
    }
    // number: dano contínuo que mesmo assim mostra o número (os pulsos das Fúrias de magia), sem piscar o monstro
    if (!o.quiet || o.number) addDamageNumber(e.x, e.y - e.radius - 4, dmg, crit, crit ? null : o.style);
    if (crit) {
        audio.playCrit();
        createExplosion(e.x, e.y, '#fde047', 4);
        // Peso do crítico: pausa e tremor curtos, mais fortes no boss (o hit stop tem recarga própria, então não vira soluço)
        const boss = e === state.currentBoss;
        hitStop(boss ? 0.1 : 0.07);
        shakeScreen(boss ? 6 : 3);
        onCritical(e);
    }
    if (e === state.currentBoss || e === state.miniboss) syncBossBar();
    return dmg;
}

// Queimadura: dano por segundo até o tempo acabar. Vale a mais forte, sem somar (js/systems/skills_flame.js)
export function ignite(e, dps, seconds) {
    e.burnDps = e.burnTimer > 0 ? Math.max(e.burnDps, dps) : dps;
    e.burnTimer = Math.max(e.burnTimer ?? 0, seconds);
}

// Explosão a favor do herói: fere e empurra todos os monstros no raio. Tem um limite por quadro para
// reações em cadeia não travarem o jogo.
export function blast(x, y, radius, damage, knockback, color = '#fb923c', style = null) {
    if (state.blastBudget <= 0) return;
    state.blastBudget--;

    state.enemies.forEach(e => {
        const d = Math.hypot(e.x - x, e.y - y);
        if (d > radius + e.radius) return;
        const a = Math.atan2(e.y - y, e.x - x);
        dealDamage(e, damage, { kbX: Math.cos(a) * knockback, kbY: Math.sin(a) * knockback, noCrit: true, style });
    });
    addShockwave(x, y, { radius, color, width: 5, seconds: 0.3 });
    createExplosion(x, y, color, 10);
    shakeScreen(3);
    audio.playBlast();
}
