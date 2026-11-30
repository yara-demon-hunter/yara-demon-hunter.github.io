// --- SAVE (localStorage) ---
// Tudo que sobrevive entre partidas. Se o navegador bloquear o localStorage o jogo roda normalmente,
// só não guarda o progresso.
import { START } from '../../data_model/start.js';

const SAVE_KEY = 'last_torch_save_v1';

function createSave() {
    return {
        unlockedHeroes: ['hunter'],
        achievements: {},           // id da conquista -> true
        achievementPaid: {},
        topRuns: [],                // as 10 melhores noites: { score, wave, hero, kills, victory, darkness, date } (aba Ranks do Santuário)
        heroBests: {},              // recorde de cada herói: id -> { score, wave, nights }        // id da conquista -> true quando as Brasas dela já foram pagas (data_model/sanctuary.js > ACHIEVEMENT_EMBERS)
        bestiary: {},               // tipo de monstro -> { kills }
        hero: 'hunter',
        darkness: 1,                // nível de Escuridão escolhido
        maxDarkness: 1,
        stats: {
            runs: 0, kills: 0, bestHour: 0, bestScore: 0, bestStreak: 0, victories: 0,
            elites: 0, evolutions: 0, bestDarknessWon: 0, bosses: 0, chests: 0, speedWins: 0,
            bestMultiKill: 0, perfectDodges: 0, flawlessHours: 0,
            threeStarWaves: 0,          // ondas diferentes com ★★★ no resultado (conquistas)
            bestNightKills: 0, bestNightStars: 0, bestNightEmbers: 0   // recordes de uma noite (tela final)
        },
        // quickPickChosen: o jogador já ligou ou desligou a escolha ao subir de nível em Settings; sem isso vale o padrão (data_model/start.js)
        settings: { muted: false, music: true, sfx: true, shake: true, numbers: true, moveKeys: false, autoShoot: true, quickPick: START.quickPickDefault, quickPickChosen: false, touch: { scale: 1, positions: {} } },
        seenTutorial: false,
        seenMapIntro: false,        // o jogador já viu o mapa (abriu por conta própria ou o jogo o abriu no 1º acampamento)
        seenTreeHint: false,
        embers: 0,                  // Brasas: a moeda que fica entre as noites (data_model/embers.js)
        altar: {},                  // melhorias permanentes compradas no Altar: chave -> nível
        freeEmbers: null,           // anúncio com recompensa no Altar: { day, count } (js/ui/altar.js)
        daily: null,                // baú diário: { lastDay, streak } (data_model/daily.js)
        waveBests: {}               // recorde de cada onda (número da onda -> { score, stars, kills, rush, gold }), no resultado da onda
    };
}

function load() {
    const fresh = createSave();
    try {
        const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
        if (!saved) return fresh;
        // Saves antigos: as melhorias do Hearth (`upgrades`) não existem mais. As Brasas voltaram em nov/2026 como `embers`,
        // com o Altar (`altar`); um `embers` que não seja número vem de outra época e é descartado.
        delete saved.upgrades;
        if (typeof saved.embers !== 'number') delete saved.embers;
        if (saved.settings) delete saved.settings.keyboard;
        // Campos novos em versões futuras entram com o valor padrão
        return {
            ...fresh, ...saved,
            stats: { ...fresh.stats, ...saved.stats },
            bestiary: { ...saved.bestiary },
            // moveKeys substituiu keyboard, que vinha ligado: quem já jogou também começa só com o mouse
            // Escolha ao subir de nível: vale o que o jogador escolheu em Settings; quem nunca mexeu fica com o padrão
            settings: {
                ...fresh.settings, ...saved.settings,
                quickPick: saved.settings?.quickPickChosen ? Boolean(saved.settings.quickPick) : START.quickPickDefault
            }
        };
    } catch {
        return fresh;
    }
}

export const save = load();

export function persist() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {
        // Sem espaço ou bloqueado: segue sem salvar
    }
}
