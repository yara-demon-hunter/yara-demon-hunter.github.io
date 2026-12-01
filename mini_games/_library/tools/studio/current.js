// Guerreiro encapuzado (referência: studio/reference.png): capuz e capa rasgada, máscara de osso, espada de gelo na mão direita, botas altas.
// Unidades: ~2,3 de altura (pernas ≈ metade). O boneco olha para a câmera (+z); a mão da espada fica no lado esquerdo da tela (x negativo).
export const meta = { name: 'Guerreiro encapuzado (v2)', note: 'v2: proporções esguias, manto sobre os ombros, capa longa em dentes, máscara com olhos em fenda, espada grossa de gelo.' };

const C = { skin: '#b79c86', suit: '#1b2c3a', suit2: '#24394a', cloak: '#1a2c38', cloak2: '#13212b', hood: '#142530', inner: '#05090d', mask: '#e4e8ea', boot: '#0f1b24', leather: '#33302f', steel: '#8fa3b3', ice: '#58d6ff', iceCore: '#eafcff' };

export function build(scene, pose) {
    const w = pose.walk, t = pose.t, bob = Math.abs(w) * 0.03, a = pose.attack;
    const step = w * 0.34;
    const sway = (i, k = 1) => Math.sin(t * 2.1 + i * 1.3) * 0.04 * k + w * 0.06 * (i % 2 ? 1 : -1);
    scene.shadow(0.65);

    // pernas longas e botas altas (a perna de trás sobe quando a da frente desce)
    for (const side of [-1, 1]) {
        const sw = side * step, lift = Math.max(0, -sw) * 0.3;
        const hip = [side * 0.13, 1.18 + bob, 0], knee = [side * 0.14, 0.78 + lift * 0.5, sw * 0.55 + 0.04], foot = [side * 0.15, 0.28 + lift, sw];
        scene.limb(hip, knee, 0.105, 0.09, C.suit);
        scene.limb(knee, foot, 0.09, 0.085, C.suit2);
        scene.limb([foot[0], foot[1] + 0.25, foot[2] + 0.02], [foot[0], foot[1] - 0.05, foot[2] + 0.04], 0.105, 0.115, C.boot);      // cano da bota
        scene.box([foot[0], 0.07 + lift, foot[2] + 0.1], [0.2, 0.14, 0.44], C.boot);                                               // pé
        scene.box([foot[0], 0.2 + lift, foot[2] + 0.2], [0.18, 0.06, 0.08], '#1a2a36');                                             // peito do pé
    }

    // tronco esguio, cinto e bolsa
    scene.box([0, 1.5 + bob, 0], [0.44, 0.62, 0.27], C.suit2);
    scene.box([0, 1.2 + bob, 0], [0.47, 0.09, 0.3], C.leather);
    scene.box([0.24, 1.16 + bob, 0.06], [0.1, 0.15, 0.1], C.leather);
    scene.box([-0.04, 1.2 + bob, 0.16], [0.07, 0.07, 0.03], C.steel);                                                               // fivela

    // braço de trás (colado ao corpo) e braço da espada
    scene.limb([0.28, 1.74 + bob, 0], [0.32, 1.22 + bob, -w * 0.1], 0.075, 0.065, C.suit);
    const sh = [-0.28, 1.74 + bob, 0], elbow = [-0.36, 1.45 + bob + a * 0.25, 0.06 + a * 0.18], hand = [-0.4 + a * 0.12, 1.15 + bob + a * 0.6, 0.15 + a * 0.35];
    scene.limb(sh, elbow, 0.075, 0.068, C.suit);
    scene.limb(elbow, hand, 0.068, 0.06, C.suit2);
    scene.ellipsoid(hand, [0.062, 0.062, 0.062], '#101a22');                                                                         // luva

    // espada de gelo (grossa): cabo, guarda, lâmina com brilho e miolo claro
    const dir = [-0.42 + a * 0.5, -0.85 + a * 1.9, 0.3 + a * 0.2], L = 1.15 / Math.hypot(...dir), at = (k) => [hand[0] + dir[0] * L * k, hand[1] + dir[1] * L * k, hand[2] + dir[2] * L * k];
    scene.limb(at(-0.1), at(0.05), 0.028, 0.028, C.leather);
    scene.limb([at(0.08)[0] - 0.1, at(0.08)[1] + 0.02, at(0.08)[2] - 0.03], [at(0.08)[0] + 0.1, at(0.08)[1] - 0.02, at(0.08)[2] + 0.03], 0.024, 0.024, C.steel);
    scene.limb(at(0.1), at(1), 0.07, 0.016, C.ice, C.ice);
    scene.limb(at(0.12), at(0.97), 0.026, 0.006, C.iceCore);

    // capa longa: dentes irregulares, mais larga embaixo, balança com o passo; três tiras soltas e um rabo que voa para o lado
    const top = 1.82 + bob, N = 12, teeth = [];
    for (let i = 0; i <= N; i++) {
        const x = -0.45 + 0.9 * i / N, flare = 1 + Math.abs(x) * 0.9;
        const bottom = 0.22 + (i % 3 === 1 ? 0 : i % 3 === 2 ? 0.26 : 0.12) + Math.abs(Math.sin(i * 2.9)) * 0.14;
        teeth.push([x * flare, bottom, -0.17 - (top - bottom) * 0.17 + sway(i)]);
    }
    scene.panel([[-0.42, top, -0.1], [0.42, top, -0.1], ...teeth.slice().reverse()], C.cloak);
    scene.panel([[-0.14, top - 0.1, -0.13], [0.14, top - 0.1, -0.13], [0.2, 0.5, -0.36 + sway(4)], [0.02, 0.32, -0.4 + sway(5)], [-0.18, 0.52, -0.36 + sway(3)]], C.cloak2, 0.85);
    scene.panel([[0.4, 1.78 + bob, -0.12], [0.5, 1.7 + bob, -0.14], [0.95, 0.85 + sway(1, 3), -0.5 + sway(2, 2)], [0.78, 0.45 + sway(3, 3), -0.45], [0.55, 0.95, -0.28]], C.cloak);
    scene.panel([[-0.42, 1.74 + bob, -0.1], [-0.5, 1.64 + bob, -0.1], [-0.72, 0.9 + sway(6, 2), -0.34], [-0.58, 0.55 + sway(7, 2), -0.3], [-0.4, 1.0, -0.2]], C.cloak2, 0.95);
    scene.panel([[-0.3, 1.2, -0.2], [-0.12, 1.2, -0.2], [-0.2, 0.5 + sway(8, 2), -0.4]], C.cloak2);

    // manto sobre os ombros (volume em volta do pescoço) e gola do capuz
    scene.ellipsoid([0, 1.8 + bob, -0.03], [0.4, 0.13, 0.24], C.cloak);
    scene.panel([[-0.22, 1.9 + bob, 0.08], [0.22, 1.9 + bob, 0.08], [0.4, 1.7 + bob, 0.12], [-0.4, 1.7 + bob, 0.12]], C.hood, 0.95);
    scene.panel([[-0.4, 1.7 + bob, 0.1], [-0.12, 1.66 + bob, 0.16], [-0.2, 1.3 + bob, 0.2 + sway(2)], [-0.38, 1.1 + bob, 0.16 + sway(6)], [-0.5, 1.35 + bob, 0.1]], C.cloak, 0.9);   // pano que cai pelo ombro da espada

    // capuz: massa única; dentro, sombra, a máscara de osso e as fendas dos olhos
    const hy = 2.02 + bob;
    scene.ellipsoid([0, hy, -0.06], [0.28, 0.32, 0.29], C.hood);
    scene.ellipsoid([0, hy + 0.14, -0.14], [0.22, 0.2, 0.22], C.cloak);                                                            // ponta do capuz
    scene.ellipsoid([0, hy - 0.03, 0.06], [0.19, 0.25, 0.14], C.inner);                                                           // interior sombreado
    scene.ellipsoid([0, hy - 0.04, 0.1], [0.115, 0.19, 0.09], C.mask);                                                             // máscara
    scene.panel([[-0.085, hy + 0.06, 0.2], [-0.025, hy + 0.035, 0.2], [-0.03, hy + 0.07, 0.2]], C.inner);
    scene.panel([[0.085, hy + 0.06, 0.2], [0.025, hy + 0.035, 0.2], [0.03, hy + 0.07, 0.2]], C.inner);
    scene.panel([[-0.015, hy - 0.02, 0.2], [0.015, hy - 0.02, 0.2], [0, hy - 0.1, 0.2]], '#aab2b6');                              // nariz da máscara
}
