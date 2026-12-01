// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/objects/pickups/pickups_visual.js e rode o sync.
// --- DADOS VISUAIS: itens no chão (carne, óleo, ímã, flare, baú) e a moeda de ouro ---
// Lidos por pickups.js. Só afeta o desenho: o que cada item faz (cura, peso do sorteio) fica no jogo.
// Ajuste ao vivo: Ateliê → Objetos → Itens do chão.
export const PICKUPS_VISUALS = {
    colors: {
        meat: '#b45309', meatLight: '#f59e0b', bone: '#f5f5f4',
        oil: '#92400e', oilLight: '#fb923c', oilGlass: '#fed7aa',
        magnet: '#dc2626', magnetTip: '#e2e8f0',
        nova: '#fef08a', novaCore: '#ffffff',
        chest: '#78350f', chestLight: '#b45309', chestBand: '#fbbf24', chestLock: '#fef3c7'
    },
    // Cor do brilho de cada item no chão
    glow: { MEAT: '#fca5a5', OIL: '#fdba74', MAGNET: '#7dd3fc', NOVA: '#fef08a', CHEST: '#fbbf24' },
    scale: 1.3,             // tamanho do desenho em unidades do mundo
    glowRadius: 26,         // raio do brilho (o do baú é 1,8x)
    coin: {
        radius: 4.5,
        faceColor: '#fde047',
        edgeColor: '#b45309',
        glowColor: 'rgba(250, 204, 21, 0.9)',
        frames: 6,          // quadros do giro, da moeda de frente até de lado
        pixels: 3           // pixels do atlas por unidade do mundo
    }
};
