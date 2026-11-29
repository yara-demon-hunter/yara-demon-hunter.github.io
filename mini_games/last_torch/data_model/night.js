import { CAMPAIGN, TOTAL_WAVES, screenOfTurn } from './campaign.js';
// --- A NOITE ---
// Uma partida é uma noite de `hours` horas. Cada hora fecha ao somar os pontos da hora (ou ao matar
// o boss dela) e termina no acampamento. Sobreviver à última hora traz o amanhecer (vitória).
// Resultado e prêmio do fim da onda (js/ui/camp.js mostra a contagem em js/ui/wave_results.js).
// ESTRELAS: no máximo 3, uma por regra (todas fáceis de entender e de fazer):
//   ★ NENHUM monstro foi consumido pela tocha (nenhum chegou na chama e se apagou nela)
//   ★ o herói levou no máximo `heroDamageGoal` da vida máxima em dano na onda (o dano sofrido conta; curar depois não apaga)
//   ★ sequência de mortes (Rush) de pelo menos rushGoalBase + rushGoalPerWave x onda (a onda pela curva de dificuldade, data_model/campaign.js)
// Ouro = (goldBase + goldPerWave x onda) x starGold[estrelas]; ★★★ também dá perfectSkillPoints.
// PONTUAÇÃO DA ONDA (recorde de cada onda em save.waveBests): kills x 10, maior Rush x 25, ouro pego x 1,
// (100 - % de dano da tocha) x 10, (100 - % de dano do herói) x 5.
export const WAVE_SPOILS = {
    heroDamageGoal: 0.5,        // estrela do herói: sofrer no máximo 50% da vida na onda
    rushGoalBase: 12,           // estrela do Rush, onda 1: 14 mortes seguidas; a última onda: ~36
    rushGoalPerWave: 2,
    score: { kills: 10, rush: 25, gold: 1, torch: 10, hero: 5 },
    goldBase: 60,
    goldPerWave: 30,
    starGold: [0.6, 1, 1.5, 2],  // 0, 1, 2 e 3 estrelas
    perfectSkillPoints: 1
};

export const NIGHT = {
    hours: TOTAL_WAVES,         // 6 telas x 5 ondas (data_model/campaign.js)
    clearSeconds: 4,            // tela limpa: tempo máximo para pegar os itens do chão antes do acampamento
    clearMinSeconds: 1.6,       // sem itens no chão, a transição acaba aqui (a onda e o título precisam desse tempo)
    clearWaveSpeed: 1250,       // velocidade da onda que sai da tocha (unidades por segundo)
    dawnSeconds: 5.5,           // animação do amanhecer antes da tela de vitória
    openingMonsters: 3,         // monstros que já nascem perto no início da hora (a ação começa na hora)
    openingRadius: 300,         // distância da tocha em que eles nascem
    bossDelaySeconds: 2.4       // tempo entre o aviso do boss e ele surgir
};

export const HOUR_NAMES = [
    'Dusk', 'First Dark', 'The Hush', 'Blood Moon',
    'Cold Mist', 'Deep Dark', 'The Witching', 'The Long Dark',
    'Dead Silence', 'Hollow Dark', 'Last Dark', 'Before Dawn'
];

// O nome da onda é o da TELA onde ela acontece (Dark Forest, River Crossing...). HOUR_NAMES ficou só de reserva.
export function getHourName(hour) {
    return screenOfTurn(hour).name;
}

// --- HORDAS ---
// Eventos dentro da hora, para quebrar o ritmo. kind: ring (círculo fechando em volta do herói),
// wall (parede vindo de um lado), swarm (bando apertado de um canto), grave (brotam do chão perto do herói).
export const HORDES = {
    boneWall: { kind: 'wall', type: 'SKELETON', minHour: 1, baseCount: 3, perHour: 0.6, banner: 'THE DEAD MARCH' },
    batRing: { kind: 'ring', type: 'BAT', minHour: 2, baseCount: 5, perHour: 0.7, banner: 'THE SKY IS MOVING' },
    mothSwarm: { kind: 'swarm', type: 'MOTH', minHour: 5, baseCount: 3, perHour: 0.4, banner: 'MOTHS TO THE FLAME' },
    graveRise: { kind: 'grave', type: 'SKELETON', minHour: 3, baseCount: 3, perHour: 0.45, banner: 'THE GROUND OPENS' },
    plague: { kind: 'wall', type: 'BLOATER', minHour: 7, baseCount: 2, perHour: 0.2, banner: 'PLAGUE ON THE WIND' },
    coven: { kind: 'ring', type: 'WITCH', minHour: 7, baseCount: 2, perHour: 0.2, banner: 'A COVEN GATHERS' },
    packHunt: { kind: 'swarm', type: 'ZOMBIE_WOLF', minHour: 5, baseCount: 3, perHour: 0.5, banner: 'THE PACK HUNTS' }
};

// Momentos da hora (fração dos pontos) em que entram as hordas e os elites
export const HOUR_EVENTS = {
    hordeMoments: [[0.5], [0.35, 0.75], [0.25, 0.55, 0.8]],     // 1 horda, 2 ou 3, conforme a hora avança
    twoHordesFromHour: 3,
    threeHordesFromHour: 8,
    eliteMoment: 0.6,
    firstEliteHour: 2,
    secondEliteHour: 7,
    secondEliteMoment: 0.3
};

// --- PRESSÁGIOS ---
// Mudam a hora seguinte (mostrados no acampamento): um risco com recompensa, para nenhuma noite ser igual.
// mods: mesmas chaves de js/systems/modifiers.js
// icon: chave de data_model/icon_images.js (a mesma biblioteca de ícones do Santuário e das relíquias), nunca emoji
export const OMENS = {
    bloodMoon: { name: 'Blood Moon', icon: 'bloodMoon', desc: 'Monsters move faster. More gold.', mods: { enemySpeed: 0.15, gold: 0.4 } },
    harvestMoon: { name: 'Harvest Moon', icon: 'autumnCharm', desc: 'Tougher monsters. More XP.', mods: { enemyHp: 0.2, xp: 0.5 } },
    theSwarm: { name: 'The Swarm', icon: 'beast_BAT', desc: 'More monsters, but frailer.', mods: { spawnRate: 0.4, enemyHp: -0.25 } },
    fallingEmbers: { name: 'Falling Embers', icon: 'emberLantern', desc: 'Pickups drop more often.', mods: { pickupRate: 1 } },
    sharpNight: { name: 'Sharp Night', icon: 'whetstone', desc: 'Everyone hits harder.', mods: { damage: 0.25, enemyDamage: 0.25 } },
    stillAir: { name: 'Still Air', icon: 'dewVial', desc: 'Monsters move slower.', mods: { enemySpeed: -0.12 } },
    // 29/11/2026: mais presságios
    frenzy: { name: 'Frenzy', icon: 'berserkDraught', desc: 'Wounded monsters grow faster. More XP.', mods: { enemyFrenzy: 0.7, xp: 0.4 } },
    eliteInvasion: { name: 'Elite Invasion', icon: 'elites10', desc: 'Many monsters arrive as elites.', mods: { eliteChance: 0.14 } },
    unstoppable: { name: 'Unstoppable', icon: 'stoneHeart', desc: 'Monsters cannot be slowed, stunned or pushed back. More gold.', mods: { enemyUnstoppable: 1, gold: 0.5 } },
    treasureNight: { name: 'Treasure Night', icon: 'greedyIdol', desc: 'More gold, but tougher monsters.', mods: { gold: 0.8, enemyHp: 0.15 } },
    restlessDead: { name: 'Restless Dead', icon: 'kills300', desc: 'More monsters. More XP.', mods: { spawnRate: 0.25, xp: 0.35 } }
};
// firstHour: a partir de qual onda há presságio · chance: chance de haver um na onda
export const OMEN_SPAWNING = { firstHour: 3, chance: 0.6 };

// --- NÍVEIS DE ESCURIDÃO ---
// Liberados ao vencer a noite: tudo fica mais duro.
export const DARKNESS = {
    maxLevel: 8,
    startPointsPerLevel: 2,       // pontos de skill para começar a noite, por nível de Escuridão (só no início)
    enemyHpPerLevel: 0.28,
    enemyDamagePerLevel: 0.12,
    enemySpeedPerLevel: 0.03
};

// Pontos de skill com que a noite começa: startPointsPerLevel por nível de Escuridão, arredondado para baixo se o valor
// for fracionado. Com 2 por nível: Escuridão 1 = 2, 2 = 4, 3 = 6, 4 = 8...
export function startingSkillPoints(darkness) {
    return Math.floor(darkness * DARKNESS.startPointsPerLevel);
}

// Sorteia as hordas da hora (uma de cada tipo, entre as já liberadas)
export function rollHourHordes(hour, random = Math.random) {
    const moments = HOUR_EVENTS.hordeMoments[hour >= HOUR_EVENTS.threeHordesFromHour ? 2 : hour >= HOUR_EVENTS.twoHordesFromHour ? 1 : 0];
    const available = Object.keys(HORDES).filter(key => HORDES[key].minHour <= hour);
    return moments.map(at => {
        const key = available.splice(Math.floor(random() * available.length), 1)[0] ?? 'boneWall';
        const horde = HORDES[key];
        return { at, key, ...horde, count: Math.round(horde.baseCount + (hour - horde.minHour) * horde.perHour), fired: false };
    });
}

export function rollOmen(hour, random = Math.random) {
    if (hour < OMEN_SPAWNING.firstHour || random() > OMEN_SPAWNING.chance) return null;
    const keys = Object.keys(OMENS);
    return OMENS[keys[Math.floor(random() * keys.length)]];
}
