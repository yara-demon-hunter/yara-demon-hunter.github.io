// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/monsters/25d/hooded_shade/hooded_shade25d_visual.js e rode o sync.
import { CREATURE_DEFAULTS, BASE_COLORS } from '../creature25d.js';

// --- DADOS VISUAIS: Vulto Encapuzado 2.5D (hooded_shade25d.js) ---
// Primo escuro do Demon Hunter, mas sem pernas e sem protagonismo: o mesmo capuz de ponta, a máscara pálida de olhos negros e a capa esfarrapada, só que roxo-escuro,
// com olhos vermelhos que brilham dentro da máscara, o corpo magro que termina em tiras de pano soltas e uma capa comprida que arrasta atrás quando ele desliza. Medidas em unidades do boneco.
export const HOODED_SHADE_25D_VISUALS = {
    ...CREATURE_DEFAULTS,
    colors: {
        ...BASE_COLORS,
        aura: 'rgba(168, 85, 247, 0.24)',
        outline: '#07050d', cloak: '#1c1728', cloakFold: '#2a2340', cloakEdge: '#4a3f6b', cloakInner: '#120e1d', hood: '#15111f', hoodFold: '#231d34', hoodInner: '#050309',
        mask: '#d9d2e6', maskShade: '#9d94b3', maskEyes: '#050309', eye: '#ff3b5c', eyeGlow: '#f43f5e', skin: '#8e86a8', mist: 'rgba(120, 100, 180, 0.14)'
    },
    strideSpeed: 3,
    shoulderW: 2.6,        // meia largura dos ombros
    torsoTop: 5.2,         // altura dos ombros (do chão, já com a flutuação)
    hoodR: 2.3,
    maskW: 1.5, maskH: 2.1,   // meia largura e meia altura da máscara
    eyeGlow: 1.5,          // raio do brilho dos olhos (na tela)
    armW: 0.95,
    floatHeight: 1.3,      // quanto flutua do chão
    bobHeight: 0.5,        // sobe e desce
    bobHz: 1,              // inteiro: o ciclo do sprite tem 1 s
    capeStrips: 9,         // pontas da capa
    capeLength: 5.5,       // comprimento da capa parado
    capeRunLength: 5,      // comprimento a mais ao andar
    skirtStrips: 6,        // tiras de pano que pendem do corpo no lugar das pernas
    auraRadius: 20, auraAlpha: 0.12, focusZ: 6, focusA: 1, scalePerRadius: 0.18, center: 4
};
