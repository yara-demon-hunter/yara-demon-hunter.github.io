// --- EVENTOS DE ONDA ---
// A 2ª onda de cada tela (a do meio, entre a de aquecimento e a do chefe) traz UM evento que muda a regra da caçada, para a noite não ser
// sempre "mate até bater a cota". Quem sorteia e dispara é js/systems/wave_events.js; os valores abaixo são todos ajustáveis aqui.
// A 1ª tela (Dark Forest) sempre abre com o Goblin do Baú (o evento mais amigável: perseguir vale baú). Depois o sorteio nunca repete o evento anterior.
//   at: fração da onda (waveProgress: 0 a 1) em que o evento começa
export const WAVE_EVENTS = {
    goblin: {
        name: 'CATCH THE GOBLIN', sub: 'He carries a treasure chest. Catch him before he vanishes!', banner: 'goblin', at: 0.3,
        staySeconds: 20,          // quanto tempo ele fica na tela; depois dá a última risada e some (com o baú)
        hpMultiplier: 1,          // vida extra em cima da do modelo CHEST_GOBLIN (data_model/monsters.js): ele tem bastante vida de propósito
        orbitX: 360, orbitY: 260, // elipse em volta da tocha em que ele roda (maior = mais longe da tocha; o jogo limita ao tamanho da tela)
        orbitSpeed: 0.5,          // radianos por segundo
        visibleSeconds: [2.9, 4.1],   // quanto tempo fica à vista antes de dar blink (20% a mais que antes: 2,4 a 3,4)
        // Se a órbita bate numa área que bloqueia (rio, parede, prédio: áreas de contato do cenário), ele dá blink na hora para um ponto livre
        fadeSeconds: 0.3,         // some (blink out)
        goneSeconds: [0.6, 1.0],  // invisível e sem poder ser atingido; depois reaparece em outro ponto da órbita
        jumpAngle: [1.0, 2.4],    // quanto da órbita ele salta a cada blink (radianos)
        // O tesouro (se for morto): o baú dá skillPoints garantidos e uma CHUVA de moedas (coins moedas visuais dividindo o ouro). Cada moeda
        // coletada toca o som de moeda, que sobe de tom em sequência: o barulho de "ganhei muito"
        treasure: { skillPoints: 2, coins: 28, goldBase: 150, goldPerCurveTurn: 40, scatterSpeed: [120, 330] }
    },
    flank: {
        name: 'THEY COME FOR THE FLAME', sub: 'A wave from the {side}: protect the torch!', at: 0.45,
        baseCount: 7, perCurveTurn: 0.6
    },
    dark: {
        name: 'THE LIGHT FAILS', sub: 'Stay in the torchlight', at: 0.4,
        seconds: 14, strength: 1,   /* 1 = opacidade 0.88 (a mesma dos chefes) */ innerRadius: 90, outerRadius: 260
    }
};

// QUANDO CADA EVENTO ACONTECE (js/systems/wave_events.js)
//   O Goblin do Baú: sempre na 2ª onda de TODA tela (ondas 2, 5, 8, 11, 14...), no `at` dele.
//   Os outros dois valem para TODA onda e sorteiam o momento: `windows` = faixas da onda (fração 0 a 1) e uma ocorrência cai em cada faixa.
//   Flank: 1 por onda. The light fails: 2 por onda (uma em cada metade, para nunca se sobreporem: ela dura `seconds`).
export const GOBLIN_WAVE_IN_SCREEN = 2;
export const RECURRING_EVENTS = {
    flank: { windows: [[0.15, 0.85]] },
    dark: { windows: [[0.1, 0.45], [0.55, 0.9]] }
};
