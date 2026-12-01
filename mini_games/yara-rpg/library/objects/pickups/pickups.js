// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/objects/pickups/pickups.js e rode o sync.
import { drawGlow, getGlowSprite } from '../../core/glow.js';
import { PICKUPS_VISUALS as V } from './pickups_visual.js';

// --- ITENS NO CHÃO ---
// O desenho de cada item que os monstros soltam (carne, óleo da tocha, ímã, flare, baú) e a moeda de ouro.
// Tudo procedural, em canvas 2D, com a origem no centro do item e ~1 unidade do mundo por pixel (multiplicado por V.scale).
//
//   renderPickup(ctx, type, x, y, { time, phase, glowAlpha })   // sombra + brilho + item; type = MEAT | OIL | MAGNET | NOVA | CHEST
//   drawCoinFrame(g, cx, cy, spin, glow)                         // um quadro do giro da moeda no atlas (o jogo grava o atlas)
//
// O jogo decide quando o item aparece, some ou pisca; a arte não conhece o jogo.
// Ficha: art_reference/object.md.
const C = V.colors;
const TAU = Math.PI * 2;

function drawMeat(ctx) {
    ctx.fillStyle = C.bone;
    ctx.fillRect(4, -1.5, 8, 3);
    ctx.beginPath();
    ctx.arc(12, -2, 2, 0, TAU);
    ctx.arc(12, 2, 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C.meat;
    ctx.beginPath();
    ctx.ellipse(-2, 0, 9, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C.meatLight;
    ctx.beginPath();
    ctx.ellipse(-4, -2, 4.5, 2.8, 0.4, 0, TAU);
    ctx.fill();
}

function drawOil(ctx) {
    ctx.fillStyle = C.oil;
    ctx.beginPath();
    ctx.moveTo(-3, -9);
    ctx.lineTo(3, -9);
    ctx.lineTo(3.5, -5);
    ctx.quadraticCurveTo(10, 1, 6, 9);
    ctx.lineTo(-6, 9);
    ctx.quadraticCurveTo(-10, 1, -3.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.oilLight;
    ctx.beginPath();
    ctx.ellipse(0, 3, 6, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = C.oilGlass;
    ctx.fillRect(-3, -11, 6, 2.6);
}

function drawMagnet(ctx) {
    ctx.lineWidth = 5;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = C.magnet;
    ctx.beginPath();
    ctx.arc(0, -1, 7, Math.PI, 0);
    ctx.lineTo(7, 5);
    ctx.moveTo(-7, -1);
    ctx.lineTo(-7, 5);
    ctx.stroke();
    ctx.strokeStyle = C.magnetTip;
    ctx.beginPath();
    ctx.moveTo(7, 5);
    ctx.lineTo(7, 9);
    ctx.moveTo(-7, 5);
    ctx.lineTo(-7, 9);
    ctx.stroke();
}

function drawNova(ctx, t) {
    ctx.fillStyle = C.nova;
    ctx.save();
    ctx.rotate(t * 1.4);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 11 : 4.5;
        const a = (i / 10) * TAU;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = C.novaCore;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, TAU);
    ctx.fill();
}

function drawChest(ctx) {
    ctx.fillStyle = C.chest;
    ctx.fillRect(-13, -4, 26, 14);
    ctx.fillStyle = C.chestLight;
    ctx.beginPath();
    ctx.moveTo(-13, -4);
    ctx.quadraticCurveTo(0, -15, 13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = C.chestBand;
    ctx.fillRect(-13, -5, 26, 2.4);
    ctx.fillRect(-9, -9, 2.4, 19);
    ctx.fillRect(6.6, -9, 2.4, 19);
    ctx.fillStyle = C.chestLock;
    ctx.fillRect(-2.6, -3, 5.2, 6);
}

const DRAW = { MEAT: drawMeat, OIL: drawOil, MAGNET: drawMagnet, NOVA: drawNova, CHEST: drawChest };
export const PICKUP_TYPES = Object.keys(DRAW);

// (x, y) = o centro do item já com a oscilação; o chão fica 11 unidades abaixo
export function renderPickup(ctx, type, x, y, { time = 0, phase = 0, glowAlpha = 0.5 } = {}) {
    const chest = type === 'CHEST';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(x, y + 11, chest ? 15 : 9, chest ? 5 : 3.2, 0, 0, TAU);
    ctx.fill();
    drawGlow(ctx, V.glow[type], x, y, V.glowRadius * (chest ? 1.8 : 1), glowAlpha);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(V.scale, V.scale);
    DRAW[type](ctx, time);
    ctx.restore();
}

// Tamanho do quadro da moeda no mundo (o jogo usa para carimbar o atlas)
export const coinSize = () => V.coin.radius * 5.6;

// Um quadro do giro: `spin` vai de 1 (de frente) a 0 (de lado); (cx, cy) = centro do quadro; `cell` = lado do quadro em pixels
export function drawCoinFrame(g, cx, cy, cell, spin) {
    const K = V.coin;
    const r = K.radius * K.pixels;
    g.globalAlpha = 0.55;
    g.drawImage(getGlowSprite(K.glowColor), cx - cell / 2, cy - cell / 2, cell, cell);
    g.globalAlpha = 1;
    g.fillStyle = K.edgeColor;
    g.beginPath();
    g.ellipse(cx, cy, Math.max(K.pixels, r * spin), r, 0, 0, TAU);
    g.fill();
    g.fillStyle = K.faceColor;
    g.beginPath();
    g.ellipse(cx, cy, Math.max(K.pixels * 0.6, r * spin * 0.7), r * 0.7, 0, 0, TAU);
    g.fill();
}
