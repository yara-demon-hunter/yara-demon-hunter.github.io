// --- DADOS VISUAIS: Skills dos quatro ramos. ---
// Lidos por js/render/skills.js. Só afeta o desenho.
export const SKILLS_VISUALS = {
    // Blade
    bloodlust: { aura: 'rgba(220, 38, 38, 0.6)', arc: '#ef4444', arcRadius: 21, blade: 'rgba(239, 68, 68, 0.9)' },
    warCry: { aura: 'rgba(248, 113, 113, 0.55)', radius: 34 },
    crack: { color: 'rgba(10, 8, 6, 0.85)', edge: 'rgba(168, 162, 158, 0.3)', molten: '#fb923c', moltenCore: '#fef08a', width: 3.2 },
    crescent: { color: '#dc2626', core: '#fecaca', glow: 'rgba(239, 68, 68, 0.75)', radius: 30 },
    fireCrescent: { color: '#ea580c', core: '#fef3c7', glow: 'rgba(251, 146, 60, 0.85)' },       // os cortes de fogo da Flaming Sword (mesma forma da meia-lua da Crimson Tide)
    execution: { color: '#ef4444', core: '#fff1f2', glow: 'rgba(220, 38, 38, 0.85)', length: 34 },
    stun: { color: '#fde047', orbit: 11, dots: 3 },

    // Fogo: Flaming Sword, Fireballs e monstros em chamas (js/render/fire.js)
    fire: {
        outer: '#ea580c', mid: '#fb923c', core: '#fef3c7',
        hotOuter: '#f59e0b', hotMid: '#fde047',
        glow: 'rgba(249, 115, 22, 0.55)',
        slash: ['#f97316', '#fb923c', '#fbbf24'],
        orbRadius: 6.5, orbTail: 6,
        swordTongues: 7, swordSize: 2.2, swordOathScale: 1.45
    },

    // Shadow
    mark: { color: '#c4b5fd', core: '#f5f3ff', glow: 'rgba(139, 92, 246, 0.5)', gap: 8 },
    ravenMark: { color: '#f87171', core: '#fee2e2', glow: 'rgba(220, 38, 38, 0.55)', gap: 6 },
    markBurst: { color: '#a78bfa', core: '#ffffff', length: 26 },
    smoke: { color: 'rgba(203, 213, 225, 0.5)', dark: 'rgba(100, 116, 139, 0.62)', puffs: 4 },
    echo: { color: 'rgba(124, 58, 237, 0.55)', core: 'rgba(233, 213, 255, 0.5)' },

    // Flame
    fireRing: {
        tongues: [34, 22, 12],      // por nível de detalhe
        colors: ['rgba(234, 88, 12, 0.75)', 'rgba(251, 146, 60, 0.8)', 'rgba(253, 224, 71, 0.8)'],
        evolvedColors: ['rgba(254, 240, 138, 0.8)', 'rgba(255, 255, 255, 0.8)', 'rgba(253, 186, 116, 0.8)'],
        glow: 'rgba(249, 115, 22, 0.45)',
        evolvedGlow: 'rgba(254, 240, 138, 0.55)',
        line: 'rgba(253, 186, 116, 0.55)'
    },
    blueFireRing: {
        colors: ['rgba(29, 78, 216, 0.75)', 'rgba(59, 130, 246, 0.8)', 'rgba(125, 211, 252, 0.8)'],
        evolvedColors: ['rgba(224, 242, 254, 0.8)', 'rgba(255, 255, 255, 0.8)', 'rgba(147, 197, 253, 0.8)'],
        glow: 'rgba(37, 99, 235, 0.45)', evolvedGlow: 'rgba(147, 197, 253, 0.55)', line: 'rgba(147, 197, 253, 0.55)'
    },
    ward: { fill: 'rgba(251, 191, 36, 0.08)', ring: 'rgba(253, 230, 138, 0.85)', glow: 'rgba(245, 158, 11, 0.4)', spark: 'rgba(251, 146, 60, 0.75)', radius: 40, lift: 30 },
    blueWard: { fill: 'rgba(59, 130, 246, 0.09)', ring: 'rgba(191, 219, 254, 0.9)', glow: 'rgba(37, 99, 235, 0.45)', spark: 'rgba(125, 211, 252, 0.8)' },
    shield: { fill: 'rgba(251, 191, 36, 0.07)', ring: 'rgba(253, 230, 138, 0.8)', glow: 'rgba(245, 158, 11, 0.4)', tongue: 'rgba(251, 146, 60, 0.75)', radius: 32 },
    phoenix: { colors: ['rgba(249, 115, 22, 0.8)', 'rgba(253, 224, 71, 0.85)', 'rgba(220, 38, 38, 0.75)'], feathers: 8, span: 150, dive: 0.2 },

    // Curse
    rift: {
        core: 'rgba(3, 0, 10, 0.96)',
        rim: '#a855f7',
        rimLight: '#f0abfc',
        evolvedRim: '#6366f1',
        evolvedLight: '#c7d2fe',
        glow: 'rgba(124, 58, 237, 0.55)',
        spirals: 4,
        motes: 12
    },
    hex: { glow: 'rgba(168, 85, 247, 0.7)', spark: '#e9d5ff', beam: { color: '#d8b4fe', core: '#ffffff', glow: 'rgba(168, 85, 247, 0.4)' } },
    soulBolt: { glow: 'rgba(168, 85, 247, 0.9)', mid: '#c084fc', core: '#faf5ff' }
};
