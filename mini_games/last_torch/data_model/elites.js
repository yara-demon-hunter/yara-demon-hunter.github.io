// --- ELITES ---
// Qualquer monstro comum pode vir como elite: maior, mais duro, com aura colorida. Morto, solta um baú.
export const ELITE_MODIFIERS = {
    // 28/11/2026: vida ~1,8x e dano ~1,3x (estavam fracos: morriam em segundos), e ELITE_WAVE_SCALE sobe a vida a cada onda
    BRUTE: { label: 'Brute', color: '#ef4444', hp: 14, speed: 0.85, radiusScale: 1.55, damage: 2.0, knockbackResist: 0.85 },
    SWIFT: { label: 'Swift', color: '#38bdf8', hp: 9, speed: 1.65, radiusScale: 1.3, damage: 1.6, knockbackResist: 0.65 },
    BLAZING: { label: 'Blazing', color: '#f97316', hp: 11, speed: 1.05, radiusScale: 1.4, damage: 1.7, knockbackResist: 0.75, flameTrail: true }
};

// Vida extra do elite por onda da campanha (0,04 = +4% por onda): o elite acompanha o herói, que fica bem mais forte a cada onda
export const ELITE_WAVE_SCALE = 0.01;

// Quais monstros viram elite em cada tela: lista `elites` de data_model/screens/<tela>.js

export function rollElite(random = Math.random) {
    const keys = Object.keys(ELITE_MODIFIERS);
    return ELITE_MODIFIERS[keys[Math.floor(random() * keys.length)]];
}
