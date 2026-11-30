// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/monsters/25d/mire_ghoul/mire_ghoul25d_visual.js e rode o sync.
import { CREATURE_DEFAULTS, BASE_COLORS } from '../creature25d.js';

// --- DADOS VISUAIS: Carniçal do Brejo 2.5D (mire_ghoul25d.js) ---
// Criatura corcunda, úmida e em decomposição: pele cor de oliva podre cheia de lodo, corcunda nas costas com furúnculos, braços compridos que arrastam as garras
// no chão, cabeça baixa com a boca cheia de dentes e olhos amarelo-doentio que brilham no escuro. Medidas em unidades do boneco.
export const MIRE_GHOUL_25D_VISUALS = {
    ...CREATURE_DEFAULTS,
    colors: {
        ...BASE_COLORS,
        aura: 'rgba(190, 242, 100, 0.32)',
        outline: '#10150a', body: '#4f6038', bodyDark: '#2d3a22', bodyLight: '#86995c', belly: '#97966a', boil: '#a6b26a',
        slime: 'rgba(176, 232, 72, 0.62)', slimeShine: 'rgba(236, 255, 170, 0.8)', rag: '#4b3b29', ragDark: '#2f2418',
        claw: '#ddd5b8', tooth: '#f0ead2', mouth: '#2a0c12', tongue: '#7b2a3a', eye: '#e8ff3a', eyeRim: '#566611', pupil: '#14180a', eyeGlow: '#d4ff3d'
    },
    strideSpeed: 3.6,
    torsoR: 3.0,           // raio da barriga
    humpR: 2.7,            // a corcunda
    headR: 2.2,
    eyeR: 0.62,
    eyeGlow: 2,            // raio do brilho dos olhos (na tela)
    armW: 1.5,             // grossura do braço
    clawLen: 1.5,
    boils: 6,              // furúnculos na corcunda
    breathHz: 1,           // inteiro: o ciclo do sprite tem 1 s
    dripHz: 1,
    auraRadius: 20, auraAlpha: 0.14, focusZ: 5, focusA: 1, scalePerRadius: 0.16, center: 4
};
