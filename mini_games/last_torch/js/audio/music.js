// --- AS MÚSICAS DO LAST TORCH ---
// O motor (sequenciador) fica na biblioteca: library/sounds/core/music.js. Aqui só o tom do jogo: compassos e climas.
// Climas: menu, hunt, boss, camp, adventure (o mapa entre as telas), elegy (o chefe caiu), dawn, silent. Tudo em ré menor, tirando o boss (mi frígio).
// Baixo por compasso e notas do arpejo: Dm - Bb - Gm - A
const HUNT_BARS = [
    { bass: 38, chord: [62, 65, 69, 74] },
    { bass: 34, chord: [58, 62, 65, 70] },
    { bass: 31, chord: [55, 58, 62, 67] },
    { bass: 33, chord: [57, 61, 64, 69] }
];
// Frígio: a segunda menor deixa tudo mais ameaçador
const BOSS_BARS = [
    { bass: 28, chord: [64, 67, 71, 76] },
    { bass: 29, chord: [65, 68, 72, 77] },
    { bass: 28, chord: [64, 67, 71, 76] },
    { bass: 26, chord: [62, 65, 69, 74] }
];
const CAMP_BARS = [
    { bass: 38, chord: [62, 69, 74, 77] },
    { bass: 41, chord: [65, 72, 77, 81] },
    { bass: 34, chord: [62, 65, 70, 74] },
    { bass: 33, chord: [61, 64, 69, 73] }
];
const DAWN_BARS = [
    { bass: 38, chord: [62, 66, 69, 74] },
    { bass: 43, chord: [62, 67, 71, 74] },
    { bass: 40, chord: [64, 67, 71, 76] },
    { bass: 45, chord: [61, 64, 69, 73] }
];

// Aventura (a viagem pelo mapa depois de um chefe): maior e luminosa, em ré maior: D - A - Bm - G
const ADVENTURE_BARS = [
    { bass: 38, chord: [62, 66, 69, 74] },
    { bass: 33, chord: [61, 64, 69, 73] },
    { bass: 35, chord: [62, 66, 71, 74] },
    { bass: 31, chord: [62, 67, 71, 74] }
];

// Elegia (o chefe caiu): lenta, em ré menor, com uma voz solo de cordas que desce em lamento e sobe até o fim (melodia original, no clima de despedida de um herói que se sacrificou).
// Tapete de cordas e violoncelo sustentado; só um arpejo suave e nenhuma percussão. Dm - Bb - Gm - A, duas vezes (8 compassos)
const ELEGY_BARS = [
    { bass: 38, chord: [62, 65, 69, 74], melody: [[0, 81, 8], [8, 79, 4], [12, 77, 4]] },
    { bass: 34, chord: [58, 62, 65, 70], melody: [[0, 82, 6], [6, 81, 2], [8, 79, 8]] },
    { bass: 31, chord: [55, 58, 62, 67], melody: [[0, 79, 4], [4, 77, 4], [8, 74, 4], [12, 77, 4]] },
    { bass: 33, chord: [57, 61, 64, 69], melody: [[0, 76, 8], [8, 73, 4], [12, 76, 4]] },
    { bass: 38, chord: [62, 65, 69, 74], melody: [[0, 81, 6], [6, 84, 2], [8, 82, 4], [12, 81, 4]] },
    { bass: 34, chord: [58, 62, 65, 70], melody: [[0, 82, 6], [6, 84, 2], [8, 86, 8]] },
    { bass: 31, chord: [55, 58, 62, 67], melody: [[0, 84, 4], [4, 82, 4], [8, 81, 4], [12, 79, 4]] },
    { bass: 33, chord: [57, 61, 64, 69], melody: [[0, 77, 6], [6, 76, 2], [8, 73, 8]] }
];

export const MOODS = {
    silent: null,
    menu: { bpm: 54, bars: CAMP_BARS, pad: 0.05, bass: 0, kick: 0, snare: 0, hat: 0, arp: 0.05, arpEvery: 4, bell: 0.05 },
    hunt: { bpm: 104, bars: HUNT_BARS, pad: 0.035, bass: 0.16, kick: 0.5, snare: 0.1, hat: 0.03, arp: 0.045, arpEvery: 2, bell: 0 },
    boss: { boss: true, bpm: 142, bars: BOSS_BARS, pad: 0.05, bass: 0.2, kick: 0.62, snare: 0.18, hat: 0.05, arp: 0.055, arpEvery: 1, bell: 0 },
    camp: { bpm: 66, bars: CAMP_BARS, pad: 0.05, bass: 0.05, kick: 0, snare: 0, hat: 0, arp: 0.08, arpEvery: 2, bell: 0 },
    adventure: { bpm: 108, bars: ADVENTURE_BARS, pad: 0.05, bass: 0.1, kick: 0.2, snare: 0.05, hat: 0.03, arp: 0.075, arpEvery: 1, bell: 0.07 },
    elegy: { bpm: 56, bars: ELEGY_BARS, pad: 0.075, bass: 0, kick: 0, snare: 0, hat: 0, arp: 0.035, arpEvery: 4, bell: 0, melodyGain: 0.1, cello: 0.11 },
    dawn: { bpm: 72, bars: DAWN_BARS, pad: 0.08, bass: 0.06, kick: 0, snare: 0, hat: 0, arp: 0.08, arpEvery: 2, bell: 0.05 }
};
