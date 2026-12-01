import { PICKUPS_VISUALS } from '../../../library/objects/pickups/pickups_visual.js';
import { coinSize, drawCoinFrame } from '../../../library/objects/pickups/pickups.js';
import { KNIFE_VISUALS as K } from '../../../data_model/visuals/effects/knife_visual.js';
import { getThrownWeapon } from '../../../library/weapons/thrown.js';

// --- SPRITES PEQUENOS ---
// Tudo que aparece muitas vezes é desenhado uma vez e depois carimbado: moeda e adaga.
export function makeCanvas(width, height, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width));
    canvas.height = Math.max(1, Math.ceil(height));
    if (draw) draw(canvas.getContext('2d'));
    return canvas;
}

// Moeda girando: os quadros vão da moeda de frente até de lado (o desenho de cada quadro é da biblioteca: objects/pickups)
const COIN = PICKUPS_VISUALS.coin;
export const COIN_SIZE = coinSize();
let coins = null;

export function getCoinAtlas() {
    if (coins) return coins;
    const frames = COIN.frames;
    const cell = Math.ceil(COIN_SIZE * COIN.pixels);
    const canvas = makeCanvas(cell * frames, cell, (g) => {
        for (let f = 0; f < frames; f++) {
            const spin = Math.abs(Math.cos((f / frames) * Math.PI));
            drawCoinFrame(g, (f + 0.5) * cell, cell / 2, cell, spin);
        }
    });
    coins = { canvas, cell, frames };
    return coins;
}

// Arma de arremesso parada (adaga ou rosa), apontando para +x, com a origem no centro do sprite; um sprite por estilo
const DAGGER_PIXELS = 2;
export const DAGGER_LENGTH = 30;    // unidades da arma
export const DAGGER_WIDTH = 12;
const thrown = {};

export function getDaggerSprite(style = 'dagger') {
    if (thrown[style]) return thrown[style];
    const weapon = getThrownWeapon(style);
    thrown[style] = makeCanvas(DAGGER_LENGTH * DAGGER_PIXELS, DAGGER_WIDTH * DAGGER_PIXELS, (g) => {
        g.scale(DAGGER_PIXELS, DAGGER_PIXELS);
        g.translate(DAGGER_LENGTH / 2 - weapon.centerX, DAGGER_WIDTH / 2);
        weapon.draw(g, 0);
    });
    return thrown[style];
}
