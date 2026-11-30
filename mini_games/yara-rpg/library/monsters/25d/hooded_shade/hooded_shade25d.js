// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/monsters/25d/hooded_shade/hooded_shade25d.js e rode o sync.
import { HOODED_SHADE_25D_VISUALS as S } from './hooded_shade25d_visual.js';
import { registerCreature, facesCamera, glowAt, poly, taper } from '../creature25d.js';
import { renderMonster25D } from '../monster25d.js';

const TAU = Math.PI * 2;

// --- VULTO ENCAPUZADO 2.5D ---
// Parente escuro do Demon Hunter (hero25d.js): capuz de ponta caída para trás, máscara pálida de olhos negros e capa esfarrapada. Diferenças: não tem pernas (o corpo magro
// termina em tiras de pano soltas), flutua e desliza, a capa é mais comprida e arrasta atrás, as mãos são finas e pálidas, e dentro dos buracos da máscara brilham dois olhos vermelhos.
// Ao andar a capa estica para trás e ondula; parado, ele paira e a capa balança de leve.
// Medidas e cores: hooded_shade25d_visual.js. Uso: renderHoodedShade25D(e), ou o modelo 'hooded_shade' em renderHero25D.
function parts(pose, rig) {
    const { C, project, ball, limb } = rig;
    const t = pose.t;
    const run = Math.min(1, pose.run * 2.5);
    const stride = rig.anim.stride;
    const bob = S.floatHeight + Math.sin(t * S.bobHz * TAU) * S.bobHeight * 0.5 + Math.abs(Math.sin(stride)) * 0.2 * run;
    const wave = (k, amp) => Math.sin(t * TAU + k * 1.6) * amp;
    const top = S.torsoTop + bob;
    const W = S.shoulderW;
    const items = [];
    const add = (center, draw) => items.push({ depth: project(...center).depth, draw });

    // Capa: um pano largo preso nos ombros que cai para trás, com a borda rasgada em pontas (mais comprida ao andar)
    add([-1.6 - run * 2, 0, top - 1.8], () => {
        const n = S.capeStrips;
        const len = S.capeLength + S.capeRunLength * run;
        const lowTip = (i) => bob + 0.6 + (i % 2) * 0.9 + (i % 3) * 0.3;
        const edge = [];
        for (let i = 0; i <= n; i++) {
            const b = -W * 1.25 + (i / n) * W * 2.5;
            const k = 1 - Math.abs(b) / (W * 1.7);                       // o meio é mais comprido que as pontas
            const cut = i % 2 ? 0.65 : 1;                                  // ponta sim, vão não
            edge.push([-0.8 - len * k * cut - wave(i, 0.5 + run), b * (1 + 0.25 * k * cut), lowTip(i) + (1 - k) * 1.2]);
        }
        const shoulders = [[-0.2, W, top - 0.2], [-0.2, -W, top - 0.2]];
        // camada de dentro (mais escura e larga) e a de fora
        poly(rig, [shoulders[0], ...edge.slice().reverse().map(p => [p[0] - 0.4, p[1] * 1.04, p[2] - 0.3]), shoulders[1]], C.cloakInner, C.outline, 0.4);
        poly(rig, [shoulders[0], ...edge.slice().reverse(), shoulders[1]], C.cloak, C.outline, 0.4);
        // dobras e fios claros na borda
        for (let i = 1; i < n; i += 2) limb([[-0.6, edge[i][1] * 0.35, top - 1], edge[i]], 0.38, C.cloakFold);
        for (let i = 0; i < n; i++) limb([edge[i], edge[i + 1]], 0.22, C.cloakEdge);
    });

    // Tiras de pano no lugar das pernas: pendem da cintura em círculo e balançam
    add([0, 0, bob + 2], () => {
        const n = S.skirtStrips;
        for (let i = 0; i < n; i++) {
            const a = (i / n) * TAU;
            const r = 1.15;
            const base = [Math.cos(a) * r - run * 0.4, Math.sin(a) * r, top - 2.4];
            const mid = [base[0] - run * 0.9 + wave(i, 0.35), base[1] * 1.15 + wave(i + 2, 0.3), bob + 2.1 - (i % 2) * 0.4];
            const tip = [mid[0] - run * 0.8 + wave(i + 1, 0.45), mid[1] * 1.1, bob + 0.35 + (i % 3) * 0.3];
            taper(rig, [base, mid, tip], 0.95, 0.18, i % 2 ? C.cloakFold : C.cloak, C.outline);
        }
    });

    // Tronco magro: peito e uma cintura fina, dentro da capa
    add([0, 0, top - 1.2], () => {
        ball([-0.1, 0, top - 2.2], 1.35 + 0.4, C.outline);
        ball([-0.1, 0, top - 2.2], 1.35, C.cloak);
        ball([0.1, 0, top - 0.9], 2 + 0.4, C.outline);
        ball([0.1, 0, top - 0.9], 2, C.cloak);
        limb([[1.1, -W * 0.5, top - 0.2], [1.5, 0, top - 2.3], [1.1, W * 0.5, top - 0.2]], 0.5, C.cloakFold);      // dobra do manto na frente
        // Ombros em capuz de capa
        for (const sd of [-1, 1]) {
            ball([0, sd * W * 0.8, top - 0.1], 1.1 + 0.4, C.outline);
            ball([0, sd * W * 0.8, top - 0.1], 1.1, C.cloakFold);
        }
    });

    // Braços finos para a frente, mãos pálidas com dedos longos (balançam)
    for (const sd of [-1, 1]) {
        const reach = 0.55 * Math.sin(t * TAU * S.bobHz + (sd > 0 ? 0 : 1.6)) + run * 0.5;
        const shoulder = [0.2, sd * (W * 0.85), top - 0.3];
        const elbow = [1.5, sd * (W + 0.5), top - 1.9];
        const hand = [3 + reach, sd * (W - 0.1), top - 2.7 + 0.25 * Math.sin(t * TAU + sd)];
        add(hand, () => {
            limb([shoulder, elbow], S.armW * 1.5 + 0.6, C.outline);
            limb([shoulder, elbow], S.armW * 1.5, C.cloak);
            limb([elbow, hand], S.armW * 1.2 + 0.6, C.outline);
            limb([elbow, hand], S.armW * 1.2, C.cloakInner);
            ball(hand, 0.5 + 0.3, C.outline);
            ball(hand, 0.5, C.skin);
            for (const k of [-0.55, -0.15, 0.25, 0.65]) {
                const tip = [hand[0] + 1.7, hand[1] + k * 0.9, hand[2] - 0.4 - Math.abs(k) * 0.25];
                taper(rig, [[hand[0] + 0.2, hand[1] + k * 0.3, hand[2]], [hand[0] + 0.9, hand[1] + k * 0.6, hand[2] - 0.15], tip], 0.3, 0.09, C.skin, C.outline);
            }
        });
    }

    // Capuz com ponta caída, o vazio de dentro, a máscara pálida e os olhos vermelhos
    const R = S.hoodR;
    const hc = [0.5, 0, top + 1.6];
    add([hc[0] + 1, 0, hc[2]], () => {
        // Ponta do capuz: sobe e cai para trás, como a do Demon Hunter
        taper(rig, [[hc[0] - R * 0.5, 0, hc[2] + R * 0.6], [hc[0] - R * 1.2, 0, hc[2] + R * 0.9], [hc[0] - R * 2 + wave(3, 0.5), 0, hc[2] + R * 0.1 - run * 0.4]], 1.45, 0.2, C.hood, C.outline);
        ball(hc, R + 0.4, C.outline);
        ball(hc, R, C.hood);
        ball([hc[0] - 0.5, 0, hc[2] + 0.6], R * 0.78, C.hoodFold);
        // Abertura do capuz (escura) e a máscara pálida dentro dela: só do lado da câmera
        const front = [hc[0] + R * 0.82, 0, hc[2] - 0.15];
        if (facesCamera(rig, [front[0] + 0.5, 0, front[2]], hc)) {
            ball([front[0] - 0.35, 0, front[2]], R * 0.8, C.hoodInner);
            const mask = (dy, dz, k = 1) => [front[0] + 0.25, dy * S.maskW * k, front[2] + dz * S.maskH * k];
            const ring = [];
            for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ring.push(mask(Math.cos(a), Math.sin(a) * (Math.sin(a) < 0 ? 1.15 : 0.95))); }
            poly(rig, ring, C.mask, C.outline, 0.35);
            const shade = [];
            for (let i = 0; i < 8; i++) { const a = Math.PI + (i / 7) * Math.PI; shade.push(mask(Math.cos(a) * 0.95, Math.sin(a) * 0.95)); }
            shade.push(mask(0, 0.1));
            poly(rig, shade, C.maskShade, null);
            // Buracos dos olhos, com o brilho vermelho dentro
            for (const sd of [-1, 1]) {
                const eye = mask(sd * 0.48, 0.28);
                const hole = [];
                for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; hole.push([eye[0] + 0.05, eye[1] + Math.cos(a) * 0.38, eye[2] + Math.sin(a) * 0.5]); }
                poly(rig, hole, C.maskEyes, null);
                glowAt(rig, [eye[0] + 0.08, eye[1], eye[2]], C.eyeGlow, S.eyeGlow, 0.65);
                ball([eye[0] + 0.1, eye[1], eye[2]], 0.28, C.eye);
            }
            limb([mask(0, -0.1), mask(0, -0.75)], 0.18, C.maskShade);                           // nariz da máscara
            limb([mask(-0.4, -0.78), mask(0.4, -0.78)], 0.16, C.maskEyes);                      // fenda da boca
        }
    });
    return items;
}

registerCreature('hooded_shade', S, parts);

export function renderHoodedShade25D(e) {
    renderMonster25D(e, 'hooded_shade', S);
}
