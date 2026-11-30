// --- ELITES ---
// Qualquer monstro comum pode vir como elite: maior, mais duro, com aura colorida. Morto, solta um baú.
// 29/11/2026: o elite tem AFIXOS (ELITE_AFFIXES) e pode vir com 2 (ou 3, nas últimas telas) ao mesmo tempo: Swift + Vampiric, Shielded + Raging...
// Cada afixo tem os números base (hp, speed, radiusScale, damage, knockbackResist: multiplicam o monstro) e, quando tem, um comportamento:
//   flameTrail: deixa fogo pelo caminho · vampiric: cura essa fração da vida máxima a cada golpe que acerta o herói · shield: escudo (fração da vida) que o dano gasta primeiro;
//   shieldRegenSeconds: ele volta sozinho depois desse tempo sem ser ferido · splits: ao morrer solta esse tanto de cópias pequenas · thorns: devolve essa fração do dano
//   (só golpes do herói de perto, uma vez a cada 0,5 s) · armor: reduz o dano recebido · summons: chama {count} monstros a cada {every} s (no máximo {max} vivos)
//   · rage: abaixo de {below} da vida fica {speed}x mais rápido e {damage}x mais forte
export const ELITE_AFFIXES = {
    // 28/11/2026: vida ~1,8x e dano ~1,3x (estavam fracos: morriam em segundos), e ELITE_WAVE_SCALE sobe a vida a cada onda
    BRUTE: { label: 'Brute', color: '#ef4444', hp: 14, speed: 0.85, radiusScale: 1.55, damage: 2.0, knockbackResist: 0.85 },
    SWIFT: { label: 'Swift', color: '#38bdf8', hp: 9, speed: 1.65, radiusScale: 1.3, damage: 1.6, knockbackResist: 0.65 },
    BLAZING: { label: 'Blazing', color: '#f97316', hp: 11, speed: 1.05, radiusScale: 1.4, damage: 1.7, knockbackResist: 0.75, flameTrail: true },
    VAMPIRIC: { label: 'Vampiric', color: '#e11d48', hp: 10, speed: 1.1, radiusScale: 1.35, damage: 1.6, knockbackResist: 0.7, vampiric: 0.08 },
    SHIELDED: { label: 'Shielded', color: '#93c5fd', hp: 9, speed: 1, radiusScale: 1.35, damage: 1.5, knockbackResist: 0.7, shield: 0.5, shieldRegenSeconds: 7 },
    SPLITTER: { label: 'Splitter', color: '#a3e635', hp: 9, speed: 0.95, radiusScale: 1.4, damage: 1.5, knockbackResist: 0.7, splits: 3 },
    THORNED: { label: 'Thorned', color: '#d946ef', hp: 10, speed: 0.95, radiusScale: 1.4, damage: 1.6, knockbackResist: 0.8, thorns: 0.25 },
    FORTIFIED: { label: 'Fortified', color: '#94a3b8', hp: 12, speed: 0.9, radiusScale: 1.45, damage: 1.7, knockbackResist: 0.85, armor: 0.3 },
    SUMMONER: { label: 'Summoner', color: '#c084fc', hp: 9, speed: 0.9, radiusScale: 1.35, damage: 1.4, knockbackResist: 0.7, summons: { count: 2, every: 7, max: 6 } },
    RAGING: { label: 'Raging', color: '#fb7185', hp: 10, speed: 1, radiusScale: 1.4, damage: 1.7, knockbackResist: 0.75, rage: { below: 0.4, speed: 1.5, damage: 1.4 } }
};
export const ELITE_MODIFIERS = ELITE_AFFIXES;       // nome antigo

// Vida extra do elite por onda da campanha (0,04 = +4% por onda): o elite acompanha o herói, que fica bem mais forte a cada onda
export const ELITE_WAVE_SCALE = 0.01;

// Quantos afixos: 1 até a onda 3; depois sobe a chance de 2 (15% por onda acima da 3, no máximo 75%); da onda 13 em diante pode vir um 3º (30%)
export const ELITE_COMBO = { twoFromWave: 4, twoChancePerWave: 0.15, twoMaxChance: 0.75, threeFromWave: 13, threeChance: 0.3, mixPower: 0.75, speedCap: 1.8, extraHp: 0.25, extraDamage: 0.15 };

// Quais monstros viram elite em cada tela: lista `elites` de data_model/screens/<tela>.js

// Junta os afixos num elite só. Com 2 ou 3: vida e dano = o maior dos afixos + extraHp/extraDamage por afixo extra; a velocidade multiplica suavizada (mixPower) até speedCap. Assim ele não vira um chefe
export function buildElite(keys) {
    const parts = keys.map(k => ELITE_AFFIXES[k]);
    const n = parts.length;
    // Vida e dano: o MAIOR dos afixos mais um acréscimo por afixo extra (não multiplicam: dois afixos não podem virar um chefe). Velocidade: produto suavizado, no máximo speedCap
    const top = (field) => Math.max(...parts.map(p => p[field]));
    const speed = Math.min(ELITE_COMBO.speedCap, parts.reduce((a, p) => a * p.speed, 1) ** (n > 1 ? ELITE_COMBO.mixPower : 1));
    const pick = (field) => parts.find(p => p[field] !== undefined)?.[field];
    return {
        keys,
        label: parts.map(p => p.label).join(' '),
        color: parts[0].color,
        colors: parts.map(p => p.color),
        hp: top('hp') * (1 + ELITE_COMBO.extraHp * (n - 1)), speed, damage: top('damage') * (1 + ELITE_COMBO.extraDamage * (n - 1)),
        radiusScale: Math.max(...parts.map(p => p.radiusScale)),
        knockbackResist: Math.max(...parts.map(p => p.knockbackResist)),
        flameTrail: parts.some(p => p.flameTrail),
        vampiric: pick('vampiric'), shield: pick('shield'), shieldRegenSeconds: pick('shieldRegenSeconds'), splits: pick('splits'),
        thorns: pick('thorns'), armor: pick('armor'), summons: pick('summons'), rage: pick('rage')
    };
}

export function affixCountFor(turn, random = Math.random) {
    const C = ELITE_COMBO;
    let n = 1;
    if (turn >= C.twoFromWave && random() < Math.min(C.twoMaxChance, C.twoChancePerWave * (turn - C.twoFromWave + 1))) n = 2;
    if (n === 2 && turn >= C.threeFromWave && random() < C.threeChance) n = 3;
    return n;
}

// Sorteia o elite da onda (count afixos diferentes, ou os `keys` pedidos: o sandbox)
export function rollElite(random = Math.random, count = 1, keys = null) {
    if (keys?.length) return buildElite(keys);
    const pool = Object.keys(ELITE_AFFIXES);
    const chosen = [];
    while (chosen.length < Math.min(count, pool.length)) {
        const k = pool[Math.floor(random() * pool.length)];
        if (!chosen.includes(k)) chosen.push(k);
    }
    return buildElite(chosen);
}

// --- MINIBOSSES ---
// Um monstro comum da tela, bem maior, com 2 afixos e uma barra de vida grande em cima dele. Não é chefe (sem barra no topo e nada de golpes de chefe); como qualquer monstro, precisa cair para a onda fechar. Morto, solta um baú com pontos de skill e uma chuva de ouro. Quem pode ser: lista `minibosses` de data_model/screens/<tela>.js
//   waves: a 1ª onda de cada tela depois da primeira (4, 7, 10, 13); onda de chefe e a onda do Goblin ficam de fora · at: fração da onda em que ele chega
//   hpOfNextBoss: a vida dele é essa fração da vida do PRÓXIMO chefe da campanha (29/11/2026: antes era 30x a do monstro e passava de 35 mil, mais que o Slizork; os heróis fracos não o matavam em 400 s; com 0,15 ficam em 1,5 mil, 2,6 mil, 5,3 mil e 9 mil nas ondas 4, 7, 10 e 13);
//   sem chefe pela frente, vale hpMultiplier x a do monstro (mínimo minHp) · radiusScale: tamanho (monstro já grande cresce menos: bigRadius)
//   affixes: quantos afixos ele traz · skillPoints: pontos de skill no baú · goldMultiplier e xpMultiplier: recompensa em cima da do monstro
export const MINIBOSS = {
    waves: [4, 7, 10, 13],
    at: 0.5,
    hpOfNextBoss: 0.15, hpMultiplier: 10, minHp: 1500,
    radiusScale: 1.5, bigRadius: 30, bigRadiusScale: 1.2,
    damage: 1.6, speed: 0.95,
    affixes: 2,
    skillPoints: 2, goldMultiplier: 25, xpMultiplier: 14
};
