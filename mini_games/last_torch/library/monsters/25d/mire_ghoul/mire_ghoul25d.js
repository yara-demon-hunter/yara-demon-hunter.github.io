// GERADO por mini_games/_library/sync.rb. NÃO EDITE: altere mini_games/_library/monsters/25d/mire_ghoul/mire_ghoul25d.js e rode o sync.
import { MIRE_GHOUL_25D_VISUALS as S } from './mire_ghoul25d_visual.js';
import { registerCreature, facesCamera, glowAt, poly } from '../creature25d.js';
import { renderMonster25D } from '../monster25d.js';

const TAU = Math.PI * 2;

// --- CARNIÇAL DO BREJO 2.5D ---
// Corcunda que anda curvado, apoiado nos nós dos dedos: pernas curtas dobradas, barriga mole, corcunda cheia de furúnculos, braços compridos com garras que quase
// arrastam, cabeça baixa na frente com a mandíbula aberta e dentes, e fios de lodo pingando. Trapos podres na cintura. Os olhos brilham.
// A passada (rig.anim.stride) balança braços e pernas em lados opostos; sem andar ele respira e pinga.
// Medidas e cores: mire_ghoul25d_visual.js. Uso: renderMireGhoul25D(e), ou o modelo 'mire_ghoul' em renderHero25D.
function parts(pose, rig) {
    const { C, project, ball, limb } = rig;
    const t = pose.t;
    const run = Math.min(1, pose.run * 2.5);
    const stride = rig.anim.stride;
    const breath = Math.sin(t * S.breathHz * TAU);
    const bob = Math.abs(Math.sin(stride)) * 0.45 * run + breath * 0.12;
    const items = [];
    const add = (center, draw) => items.push({ depth: project(...center).depth, draw });
    const R = S.torsoR;

    // Pernas curtas e dobradas (uma de cada vez à frente)
    for (const sd of [-1, 1]) {
        const swing = Math.sin(stride + (sd > 0 ? 0 : Math.PI)) * run;
        const lift = Math.max(0, Math.cos(stride + (sd > 0 ? 0 : Math.PI))) * run;
        const hip = [-1.4, sd * 1.7, 2.7 + bob];
        const knee = [-0.2 + swing * 0.9, sd * 2.3, 1.9 + lift * 0.9];
        const foot = [0.2 + swing * 1.5, sd * 2.1, 0.45 + lift * 0.8];
        add(knee, () => {
            limb([hip, knee], 1.9 + 0.6, C.outline);
            limb([hip, knee], 1.9, C.bodyDark);
            limb([knee, foot], 1.5 + 0.6, C.outline);
            limb([knee, foot], 1.5, C.body);
            // Pé largo com três dedos
            for (const k of [-0.55, 0, 0.55]) limb([[foot[0], foot[1] + k * 0.5, foot[2]], [foot[0] + 1.5, foot[1] + k, foot[2] - 0.05]], 0.5, C.bodyLight);
            limb([foot, [foot[0] + 0.8, foot[1], foot[2]]], 1.1, C.body);
        });
    }

    // Trapos podres na cintura (atrás do corpo)
    add([-1.8, 0, 2.2 + bob], () => {
        for (let i = 0; i < 5; i++) {
            const k = (i - 2) * 0.9;
            const sway = Math.sin(t * TAU + i * 1.3) * 0.25;
            poly(rig, [[-0.6, k - 0.45, 2.7 + bob], [-0.6, k + 0.45, 2.7 + bob], [-1.3 + sway, k + 0.25, 1.1], [-1.5 + sway, k - 0.1, 0.8]], i % 2 ? C.rag : C.ragDark, C.outline, 0.3);
        }
    });

    // Tronco curvado: quadril, barriga, peito e a corcunda por cima
    add([0, 0, 3.6 + bob], () => {
        ball([-1.6, 0, 3 + bob], R * 0.9 + 0.4, C.outline);
        ball([-1.6, 0, 3 + bob], R * 0.9, C.bodyDark);
        ball([0.1, 0, 3.4 + bob], R + 0.4, C.outline);
        ball([0.1, 0, 3.4 + bob], R, C.body);
        ball([0.9, 0, 3 + bob], R * 0.72, C.belly);                       // barriga mole e pálida
        ball([1.5, 0, 4.4 + bob], R * 0.85 + 0.4, C.outline);
        ball([1.5, 0, 4.4 + bob], R * 0.85, C.body);
        ball([1.9, 0, 4.7 + bob], R * 0.5, C.bodyLight);
        // Costelas marcadas na lateral
        for (const sd of [-1, 1]) for (const k of [0, 1, 2]) limb([[0.6 + k * 0.45, sd * R * 0.9, 3.9 + bob - k * 0.1], [1 + k * 0.45, sd * R * 0.96, 3 + bob - k * 0.1]], 0.3, C.bodyDark);
    });
    // A corcunda
    add([-1.3, 0, 5.4 + bob], () => {
        const h = [-1.3, 0, 5.3 + bob + breath * 0.1];
        ball(h, S.humpR + 0.4, C.outline);
        ball(h, S.humpR, C.body);
        ball([h[0] - 0.4, 0, h[2] + 0.5], S.humpR * 0.7, C.bodyLight);
        // Furúnculos
        for (let i = 0; i < S.boils; i++) {
            const a = (i / S.boils) * TAU * 1.9;
            const d = 0.3 + (i % 3) * 0.22;
            const b = [h[0] - 0.2 + Math.cos(a) * S.humpR * d, Math.sin(a) * S.humpR * d * 1.1, h[2] + S.humpR * (0.8 - d * 0.4)];
            ball(b, 0.5 + (i % 2) * 0.22, C.boil);
            ball([b[0], b[1], b[2] + 0.18], 0.18, C.slimeShine);
        }
        // Lodo escorrendo da corcunda
        for (const sd of [-1, 1]) {
            const len = 1.4 + 0.5 * Math.sin(t * TAU * S.dripHz + sd);
            limb([[h[0] - 0.5, sd * 1.4, h[2] - 0.6], [h[0] - 0.8, sd * 1.8, h[2] - 0.6 - len]], 0.55, C.slime);
        }
    });

    // Braços compridos: ombro, cotovelo para fora e a mão com garras perto do chão (balançam em lados opostos)
    for (const sd of [-1, 1]) {
        const swing = Math.sin(stride + (sd > 0 ? Math.PI : 0)) * run;
        const lift = Math.max(0, Math.cos(stride + (sd > 0 ? Math.PI : 0))) * run;
        const shoulder = [1.6, sd * 2.7, 4.5 + bob];
        const elbow = [2.2 + swing * 0.9, sd * 3.7, 2.6 + bob * 0.4];
        const hand = [3.6 + swing * 1.9, sd * 3.5, 0.7 + lift * 0.9];
        add(hand, () => {
            limb([shoulder, elbow], S.armW + 0.6, C.outline);
            limb([shoulder, elbow], S.armW, C.body);
            limb([elbow, hand], S.armW * 0.85 + 0.6, C.outline);
            limb([elbow, hand], S.armW * 0.85, C.bodyDark);
            ball(hand, 0.95 + 0.4, C.outline);
            ball(hand, 0.95, C.bodyLight);
            // Garras: três, bem afiadas
            for (const k of [-0.7, 0, 0.7]) {
                const tip = [hand[0] + S.clawLen, hand[1] + k * 0.9, hand[2] - 0.15 + lift * 0.4];
                limb([[hand[0] + 0.3, hand[1] + k * 0.5, hand[2]], tip], 0.55 + 0.4, C.outline);
                limb([[hand[0] + 0.3, hand[1] + k * 0.5, hand[2]], tip], 0.55, C.claw);
            }
        });
    }

    // Cabeça baixa na frente: pescoço, crânio, mandíbula aberta com dentes, olhos que brilham e lodo pingando do queixo
    const hc = [3.7, 0, 3.7 + bob];
    const Hr = S.headR;
    const open = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * TAU));
    add([hc[0] + 1, 0, hc[2]], () => {
        ball([2.5, 0, 4.1 + bob], 1.7, C.outline);
        ball([2.5, 0, 4.1 + bob], 1.5, C.bodyDark);
        // Mandíbula (atrás da cabeça, abaixo)
        const jaw = [hc[0] + 0.7, 0, hc[2] - Hr * (0.55 + open * 0.25)];
        ball(jaw, Hr * 0.78 + 0.35, C.outline);
        ball(jaw, Hr * 0.78, C.bodyDark);
        // Cabeça
        ball(hc, Hr + 0.4, C.outline);
        ball(hc, Hr, C.body);
        ball([hc[0] + 0.5, 0, hc[2] + 0.6], Hr * 0.62, C.bodyLight);
        // Sobrancelha pesada e nariz achatado
        for (const sd of [-1, 1]) limb([[hc[0] + Hr * 0.55, sd * Hr * 0.2, hc[2] + Hr * 0.62], [hc[0] + Hr * 0.5, sd * Hr * 0.85, hc[2] + Hr * 0.4]], 0.5, C.bodyDark);
        // Boca aberta e dentes (só do lado da câmera)
        const mouthFront = hc[0] + Hr * 0.88;
        if (facesCamera(rig, [mouthFront, 0, hc[2]], hc)) {
            ball([mouthFront - 0.4, 0, hc[2] - Hr * 0.5], Hr * (0.42 + open * 0.12), C.mouth);
            ball([mouthFront - 0.6, 0, hc[2] - Hr * 0.78], Hr * 0.3, C.tongue);
            for (const k of [-2, -1, 0, 1, 2]) {
                const y = k * Hr * 0.2;
                const len = 0.5 + (Math.abs(k) % 2) * 0.35;
                limb([[mouthFront, y, hc[2] - Hr * 0.28], [mouthFront + 0.1, y * 1.05, hc[2] - Hr * 0.28 - len]], 0.38, C.tooth);
                limb([[mouthFront - 0.1, y * 0.95, jaw[2] + Hr * 0.45], [mouthFront, y, jaw[2] + Hr * 0.45 + len * 0.9]], 0.36, C.tooth);
            }
        }
        // Olhos amarelo-doentio que brilham
        for (const sd of [-1, 1]) {
            const eye = [hc[0] + Hr * 0.78, sd * Hr * 0.5, hc[2] + Hr * 0.3];
            ball(eye, S.eyeR + 0.28, C.outline);
            ball(eye, S.eyeR, C.eye);
            if (facesCamera(rig, eye, hc)) {
                glowAt(rig, eye, C.eyeGlow, S.eyeGlow, 0.55);
                limb([[eye[0] + S.eyeR * 0.6, eye[1], eye[2] - S.eyeR * 0.5], [eye[0] + S.eyeR * 0.6, eye[1], eye[2] + S.eyeR * 0.5]], 0.28, C.pupil);
            }
        }
        // Lodo pingando do queixo
        for (const k of [-0.6, 0.5]) {
            const len = 0.9 + 0.7 * (0.5 + 0.5 * Math.sin(t * TAU * S.dripHz + k * 4));
            limb([[mouthFront - 0.3, k, jaw[2] - Hr * 0.3], [mouthFront - 0.3, k, jaw[2] - Hr * 0.3 - len]], 0.4, C.slime);
        }
    });
    return items;
}

registerCreature('mire_ghoul', S, parts);

export function renderMireGhoul25D(e) {
    renderMonster25D(e, 'mire_ghoul', S);
}
