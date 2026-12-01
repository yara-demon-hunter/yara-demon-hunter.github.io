import { PICKUP_DROP } from '../../data_model/pickups.js';
import { ctx, state } from '../core/state.js';
import { renderPickup } from '../../library/objects/pickups/pickups.js';

// --- ITENS NO CHÃO ---
// O desenho de cada item (carne, óleo, ímã, flare, baú) vem da biblioteca (library/objects/pickups); aqui ficam só o balanço,
// o brilho pulsando e o piscar nos últimos segundos.
export function renderPickups() {
    const t = performance.now() / 1000;
    state.pickups.forEach(p => {
        const left = PICKUP_DROP.lifeSeconds - p.age;
        // Pisca nos últimos segundos
        if (p.type !== 'CHEST' && left < PICKUP_DROP.blinkSeconds && Math.floor(t * 8) % 2 === 0) return;
        const bob = Math.sin(t * 3 + p.phase) * PICKUP_DROP.bobHeight;
        const pulse = 0.5 + 0.5 * Math.sin(t * 4 + p.phase);
        renderPickup(ctx, p.type, p.x, p.y + bob, { time: t, phase: p.phase, glowAlpha: 0.3 + pulse * 0.3 });
    });
}
