import { createPlayerState } from '../../data_model/character.js';
import { CORE_MODEL } from '../../data_model/core.js';
import { createPassives, levelSource } from '../../data_model/passives.js';
import { createPowers } from '../../data_model/powers.js';
import { FURY_BAR, createAttributes } from '../../data_model/skills.js';
import { SoundEngine } from '../audio/sound-engine.js';
import { setCtx } from '../../library/core/canvas.js';
import { setHost } from '../../library/core/host.js';

// --- OBJETOS COMPARTILHADOS ---
export const canvas = document.getElementById('gameCanvas');
// O ctx é o da biblioteca de personagens (library/core/canvas.js): o jogo e os monstros e heróis de lá desenham no
// mesmo destino. alpha: false — o fundo é sempre pintado por inteiro, então o navegador não precisa misturar o canvas com a página
setCtx(canvas.getContext('2d', { alpha: false }));
export { ctx } from '../../library/core/canvas.js';

// Desenha em outro canvas (geração de sprites). Quem importa ctx passa a ver o novo destino. Devolve o anterior.
export function setDrawTarget(target) {
    return setCtx(target);
}

export const audio = new SoundEngine();
export const attributes = createAttributes();
export const passives = createPassives();
levelSource.of = (key) => passives[key]?.lvl;          // as constantes das passivas com níveis (LEVELS) leem o nível daqui
export const powers = createPowers();

// Heroi & Light Trail
export const player = createPlayerState();

// Shadow Clone (passiva): as sombras que guardam a tocha, uma por posto. Só existem com a passiva aprendida
// (js/systems/shadow_clone.js). Cada uma: { x, y, postX, postY, hp, maxHp, active, respawnTimer, comboStep, anim, ... }
export const shadowClones = [];

// Teclas pressionadas
export const keys = {};

// Direção do joystick virtual (-1..1 em cada eixo; 0,0 = solto); lastX, lastY = última direção usada
export const joystick = { x: 0, y: 0, lastX: 0, lastY: 0 };

export const maxUltEnergy = FURY_BAR.maximumEnergy;

// --- VARIÁVEIS DE ESTADO ---
// Tudo que muda durante a partida fica neste objeto para ser compartilhado entre os módulos.
export const state = {
    // START, PLAYING, PAUSED (status e árvore), CAMP (acampamento), GAMEOVER
    gameState: 'START',
    // Fase dentro de PLAYING: HUNT (caçada), CLEAR (onda de fogo no fim da hora), DYING (morte), DAWN (amanhecer)
    phase: 'HUNT',
    phaseTimer: 0,
    gameOverReason: '',
    // Tamanho do MUNDO (unidades do jogo), não da janela. Veja data_model/world.js
    width: 0,
    height: 0,
    // Como o mundo é mostrado na tela (escala e deslocamento em px do navegador)
    view: { scale: 1, offsetX: 0, offsetY: 0, cssWidth: 0, cssHeight: 0, pixelRatio: 1, mobile: false },

    // Nível de detalhe: 0 = cheio, 1 = reduzido (celular começa aqui), 2 = mínimo.
    // js/game.js desce sozinho se o aparelho não acompanhar (data_model/world.js)
    quality: 0,
    redraw: true,               // fora da partida o canvas fica parado; true pede um quadro novo

    // Screen Shake, soco de zoom e clarão de tela
    shakeIntensity: 0,
    zoomPunch: 0,
    flash: { color: '#ffffff', alpha: 0 },

    // Hit stop (segundos congelado), câmera lenta (segundos e escala) e relógio da partida
    hitStop: 0,
    slowMoTimer: 0,
    slowMoScale: 1,
    runTime: 0,

    // Dados de Progresso (turn = hora da noite; targetScore fecha a hora)
    turn: 1,
    waveTime: 0,                // segundos da caçada desde que a onda começou
    waveEta: -1,                // segundos estimados até a cota da onda fechar (boss ou fim); -1 = ainda sem estimativa
    scoreTurn: 0,
    targetScore: 0,
    totalScore: 0,
    coins: 0,
    hourPlan: null,
    omen: null,
    nextOmen: null,
    miniboss: null,           // o miniboss vivo da onda (barra de vida no topo, como a do chefe; nunca é state.currentBoss, que segura a onda)
    bossPending: 0,             // segundos até o boss surgir (0 = nenhum a caminho)
    bossSpawnAt: null,          // onde o boss vai surgir (o círculo de invocação já está lá)
    dawn: 0,                    // 0 a 1: a noite clareando

    // Números da partida (tela final, conquistas)
    xpLocked: false,            // a onda refeita depois de F5/morte, com o nível e as skills do meio dela já guardados: sem XP (senão dava para farmar nível; js/core/run_save.js)
    replay: null,               // "jogar a onda de novo" (treino do mapa, sem ouro nem XP): { wave, back } com o que volta ao fim (js/systems/night.js)
    run: { kills: 0, damage: 0, bestStreak: 0, bosses: 0, elites: 0, goldEarned: 0, evolutions: 0, victory: false, revivesUsed: 0 },
    streak: 0,
    streakTimer: 0,
    streakTierShown: 0,
    revives: 0,
    secondWind: false,          // a segunda chance da tocha ainda está disponível nesta noite (js/systems/player.js)
    skillPoints: 0,             // pontos para gastar na árvore (medalhão de status)
    levelPointsCarry: 0,        // fração de ponto acumulada (relíquias que dão pontos extras)
    tree: {},                   // níveis dos nós de efeito simples (data_model/skill_tree, kind 'mod')
    pickupPity: 0,

    // Level & XP
    playerLevel: 1,
    playerXp: 0,
    playerMaxXp: 0,

    // Carga da Skill Ult (Frenzy Nova)
    ultEnergy: 0,
    frenzyActiveTimer: 0,
    frenzyDuration: 0,

    // Vida Núcleo
    coreHpMax: CORE_MODEL.initialHp,
    coreHp: CORE_MODEL.initialHp,
    coreX: 0,
    coreY: 0,

    // Entidades
    enemies: [],
    particles: [],
    bladeSlashes: [],
    knives: [],
    enemyProjectiles: [],
    goldDrops: [],
    pickups: [],
    currentBoss: null,
    multiKill: 0,               // mortes dentro da janela atual (matar vários de uma vez)
    multiTimer: 0,
    waveStats: { kills0: 0, gold0: 0, rush: 0, torchDamage: 0, heroDamage: 0, consumed: 0 },   // resultado da onda: mortes e ouro no começo dela, maior sequência e dano sofrido nela
    hourHit: false,             // o herói levou dano nesta hora
    goldVacuum: false,          // fim da hora: todas as moedas voam até o herói
    lastStand: false,           // cota da hora fechada: não nasce mais nada, falta matar o que sobrou
    magnetTimer: 0,             // ímã pego no chão: o mesmo, por alguns segundos

    // Efeitos (js/systems/effects.js, desenhados em js/render/effects.js)
    gibs: [],
    arcaneBolts: [],
    runeShield: { count: 0, angle: 0, age: 0 },   // Escudo de Runas do Gudran: tempo restante, giro e idade (para o desenho)           // raios de energia do cajado do Gudran (js/systems/arcane.js)
    converts: [],              // monstros convertidos pelo Avgustino (Conversion): lutam do lado do herói (js/systems/conversion.js)
    conversion: { timer: 0, fx: [] },   // tempo até a próxima reza e os clarões das rezas
    corpses: [],               // corpos que tombam ao morrer (Treant)
    stains: [],
    shockwaves: [],
    floaters: [],
    telegraphs: [],             // avisos no chão: círculos (slam) e linhas (espectro)
    dashGhosts: [],
    clearWaveRadius: 0,

    // Poderes (js/systems/powers.js, desenhados em js/render/powers.js)
    spectralBlade: { left: 0, angle: 0, age: 0 },      // Spectral Blade (Blade Path): tempo restante, giro e idade das lâminas
    icePatches: [],                                    // Permafrost: camadas de gelo no chão { x, y, angle, range, half, life, maxLife }
    trailDistance: 0,
    groundFires: [],
    lightning: [],
    skulls: [],                 // Laughing Skull: as caveiras em voo { x, y, angle, target, age, damage, radius, burst }
    bolts: [],
    stars: [],
    fireBreaths: [],            // Chili Breath: os sopros de fogo na tela { x, y, angle, range, half, age }
    frostBreaths: [],           // Freezing Breath: os sopros gelados na tela { x, y, angle, range, half, age }
    powerTimers: {},
    blastBudget: 0,

    // Skills dos ramos (js/systems/skills*.js, desenhadas em js/render/skills.js)
    oath: null,                 // Juramento da noite: chave em data_model/passives.js (ou null)
    oathCeremony: null,         // Juramento recém-feito, esperando a volta à partida para acontecer
    whisperKills: 0,            // mortes sob o Oath of Whispers nesta noite (uma sombra nova a cada 5)
    oathAnnounced: false,       // o aviso de Juramento disponível já apareceu nesta noite
    bloodlust: { stacks: 0, timer: 0 },
    warCryTimer: 0,             // bônus de dano depois do rugido
    hearthBird: { x: 0, y: 0, placed: false, facing: 1, look: 0, tilt: 0, flash: 0, rise: 1, dirX: 1, dirY: 0, view: 0, breath: 0, hold: 0, beakX: undefined, beakY: undefined, breathAng: 0, breathCd: 4, breathTick: 0 },
    fireTornado: { wait: null, left: 0, age: 0, tick: 0 },   // Fire Tornado: espera até o próximo, tempo restante do furacão, idade (para o visual) e tempo até o próximo pulso
    torchWard: { charges: 0, timer: 0, flash: 0 },   // Torch Ward: escudos guardados, tempo para o próximo e clarão da última defesa
    dmgSource: null,            // quem está causando dano agora ('nature' durante js/systems/skills_nature.js, 'light' durante js/systems/skills_light.js): o monstro guarda o do último golpe (e.lastHitNature)
    phoenixSpent: false,        // a fênix já morreu nesta hora
    phoenixFx: null,
    // Fênix em campo. side: de que lado do herói ela voa; look: tempo olhando para o alvo; rise: 0 a 1 ao renascer
    phoenix: { x: 0, y: 0, placed: false, side: 1, facing: -1, look: 0, tilt: 0, flash: 0, rise: 1 },
    // Corvo em campo. mode: 'home' (em volta do herói) ou 'dive' (indo bicar); dive: 0 a 1, para o desenho; rise: 0 a 1 ao surgir
    raven: { x: 0, y: 0, placed: false, side: 1, facing: -1, tilt: 0, mode: 'home', target: null, timer: 1, diveTime: 0, dive: 0, rise: 1 },
    // Corrente do Shadow Shackle: recarga e a corrente em campo { target, reach, held, age }. Só existe uma: a recarga é maior que o tempo preso
    shackleTimer: 0,
    featherDodge: null,         // o Feather Dodge em andamento: { age, seconds } (js/systems/skills_shadow.js; desenho em js/render/feathers.js)
    quills: [],                 // penas do Raven Quills em queda: { x, y, delay, age, fall, hit } (js/systems/skills_shadow.js)
    decoy: null,                // a isca do Raven Decoy: { x, y, age, seconds, lures } (js/systems/skills_shadow.js; os monstros a perseguem em enemies.js)
    feathers: [],               // as penas de corvo no ar
    shackle: null,
    bossFx: null,                 // névoa/escuridão de um boss: { kind: 'fog' | 'dark', boss, age, seconds }
    bossZone: null,               // chão sagrado do Demon Hunter: { boss, x, y, radius, age, seconds }
    bossShackle: null,            // corrente do Demon Hunter no herói: { boss, reach, held, age }
    crescents: [],
    cracks: [],
    aftershocks: [],
    executions: [],
    markBursts: [],
    smokes: [],
    echoes: [],
    rifts: [],
    wisp: { x: 0, y: 0, placed: false, flash: 0 },
    // Natureza (js/systems/skills_nature.js): carvalhos, cogumelos, nuvens de esporos, monstros na videira e o lobo
    // lure: o carvalho acordado que os monstros próximos vão atacar; claws: marcas de garra das mordidas
    // Luz (js/systems/skills_light.js): círculos sagrados, frascos de água benta, raios e explosões de luz
    light: { grounds: [], flasks: [], bolts: [], bursts: [], puddles: [], drops: [], bell: { swing: 0, flash: 0, queue: 0, gap: 0, index: 0, level: null }, bellRings: [], pendant: { flash: 0 }, pendantRings: [], angel: { on: false, placed: false, x: 0, y: 0, hp: 0, maxHp: 0, lastHp: 0, ghost: 0, hurtFx: 0, radius: 12, hitFlash: 0, respawn: 0, angle: 0, anim: null, move: null, comboStep: 1, dashTimer: 0, vigilStance: false, castAge: -1, iFrames: 0, hitTime: -100000, hitDirX: 0, hitDirY: 0 }, angelShots: [], angelBeams: [], rain: 0, rainDrop: 0, rainTick: 0, rainTimer: 12 },
    nature: { oaks: [], seeds: [], pods: [], clouds: [], thorns: [], wolves: [], claws: [], lure: null, whips: [], cacti: [], needles: [], storm: null },

    // Animação de level up em andamento: { age, label } ou null
    levelUpFx: null,

    // Adaga de arremesso: mira em coordenadas do mundo, se o botão/dedo está pressionado, recarga,
    // instante e direção do último arremesso (animação) e segundos até a adaga sair da mão (null = nenhuma)
    // stick: botão da adaga em telas de toque (x, y de -1 a 1; 0,0 = mira automática; aimAngle = mira atual;
    // fire = dedo acabou de soltar, arremessar no próximo quadro)
    knifeInput: { held: false, x: 0, y: 0, stick: { active: false, x: 0, y: 0, aimAngle: 0, fire: false } },
    knifeTimer: 0,
    // Axe Quake (Captain Brutos): recarga em segundos e o botão de toque segurado
    quake: { timer: 0, touch: false },
    // Druida (js/systems/druid.js): círculos de raízes do Root Snare e da Fúria em campo
    druid: { snares: [] },
    knifeThrowTime: -100000,
    knifeThrowAngle: 0,
    knifePending: null,
    knifeCharge: 0,             // segundos segurando a adaga (Fireballs)
    knifeThrowPower: 0,         // carga do arremesso em andamento (0 a 1)

    spawnTimer: 0
};

// O que a arte da biblioteca pergunta ao jogo (library/core/host.js): as animações só andam durante a caçada, e os
// monstros reagem ao herói
setHost({
    animating: () => state.gameState === 'PLAYING',
    target: () => player
});
