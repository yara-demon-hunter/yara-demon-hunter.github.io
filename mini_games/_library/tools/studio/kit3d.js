// Kit semi 3D do Estúdio ao vivo: peças simples (caixa, elipsoide, membro) projetadas com câmera de cima (2.5D) e luz fixa.
// O modelo fica em coordenadas do mundo: x para a direita, y para cima, z para a câmera. Tudo é ordenado por profundidade e desenhado de uma vez
// (algoritmo do pintor), então não precisa de WebGL. Quem desenha o personagem é studio/current.js.

const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
// luz fria de ambiente (azul-petróleo) somada à cor: o escuro nunca vira preto chapado, como na arte de referência
const TINT = [10, 20, 28];
const shade = (rgb, k) => `rgb(${rgb.map((v, i) => Math.max(0, Math.min(255, Math.round(v * k + TINT[i] * (1.2 - Math.min(k, 1.1)))))).join(',')})`;
const LIGHT = (() => { const v = [-0.45, 0.8, 0.55]; const l = Math.hypot(...v); return v.map(x => x / l); })();

export class Scene {
    // yaw: giro do personagem (rad); pitch: inclinação da câmera (0 = de frente, 0.5 ≈ 30° de cima); scale: pixels por unidade
    constructor(ctx, { yaw = 0, pitch = 0.5, scale = 100, cx = 0, cy = 0 } = {}) {
        Object.assign(this, { ctx, yaw, pitch, scale, cx, cy, items: [] });
        this.cy_ = Math.cos(yaw); this.sy_ = Math.sin(yaw);
        this.cp = Math.cos(pitch); this.sp = Math.sin(pitch);
    }
    rot(p) { return [p[0] * this.cy_ + p[2] * this.sy_, p[1], -p[0] * this.sy_ + p[2] * this.cy_]; }
    proj(p) {            // p já girado: devolve [x, y, profundidade] na tela
        return [this.cx + p[0] * this.scale, this.cy + (-p[1] * this.cp + p[2] * this.sp) * this.scale, p[2] * this.cp + p[1] * this.sp];
    }
    // Caixa: center [x,y,z], size [w,h,d], ry = giro próprio (rad). Só as faces viradas para a câmera entram, cada uma com a sua luz.
    box(center, size, color, ry = 0) {
        const rgb = hex(color), [w, h, d] = size.map(v => v / 2), c = Math.cos(ry), s = Math.sin(ry);
        const local = (x, y, z) => [center[0] + x * c + z * s, center[1] + y, center[2] - x * s + z * c];
        const corner = (sx, sy, sz) => local(sx * w, sy * h, sz * d);
        const faces = [
            { n: [0, 0, 1], q: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
            { n: [0, 0, -1], q: [[1, -1, -1], [-1, -1, -1], [-1, 1, -1], [1, 1, -1]] },
            { n: [1, 0, 0], q: [[1, -1, 1], [1, -1, -1], [1, 1, -1], [1, 1, 1]] },
            { n: [-1, 0, 0], q: [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]] },
            { n: [0, 1, 0], q: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
            { n: [0, -1, 0], q: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] }
        ];
        faces.forEach(f => {
            const n = this.rot([f.n[0] * c + f.n[2] * s, f.n[1], -f.n[0] * s + f.n[2] * c]);
            if (n[1] * this.sp + n[2] * this.cp <= 0) return;                      // virada para trás
            const pts = f.q.map(([a, b, e]) => this.proj(this.rot(corner(a, b, e))));
            const k = 0.55 + 0.6 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
            const depth = pts.reduce((a, p) => a + p[2], 0) / 4;
            this.items.push({ depth, draw: (g) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = shade(rgb, k); g.fill(); } });
        });
    }
    // Elipsoide (cabeça, ombros, capuz): radii [rx, ry, rz]; desenhado como uma esfera com luz
    ellipsoid(center, radii, color) {
        const rgb = hex(color), p = this.proj(this.rot(center));
        const rx = Math.max(radii[0], radii[2]) * this.scale, ry = radii[1] * this.scale * (0.55 + 0.45 * this.cp) + radii[2] * this.scale * this.sp * 0.5;
        this.items.push({ depth: p[2], draw: (g) => {
            const grad = g.createRadialGradient(p[0] - rx * 0.35, p[1] - ry * 0.4, Math.min(rx, ry) * 0.1, p[0], p[1], Math.max(rx, ry));
            grad.addColorStop(0, shade(rgb, 1.25)); grad.addColorStop(0.6, shade(rgb, 0.9)); grad.addColorStop(1, shade(rgb, 0.5));
            g.beginPath(); g.ellipse(p[0], p[1], rx, ry, 0, 0, Math.PI * 2); g.fillStyle = grad; g.fill();
        } });
    }
    // Membro: do ponto a ao b, com raio r0 → r1 (braço, perna, cabo da arma)
    limb(a, b, r0, r1, color, glow = null) {
        const rgb = hex(color), pa = this.proj(this.rot(a)), pb = this.proj(this.rot(b));
        this.items.push({ depth: (pa[2] + pb[2]) / 2, draw: (g) => {
            const steps = 6;
            if (glow) { g.save(); g.shadowColor = glow; g.shadowBlur = 22; g.lineCap = 'round'; g.strokeStyle = glow; g.lineWidth = Math.max(2, r1 * 2.6 * this.scale); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pb[0], pb[1]); g.stroke(); g.restore(); }
            for (let i = 0; i < steps; i++) {              // varia a cor ao longo da espessura: lado claro e lado escuro
                const k = 1.0 - (i / (steps - 1)) * 0.55, f = 1 - i / steps;
                g.lineCap = 'round'; g.strokeStyle = shade(rgb, k);
                g.lineWidth = Math.max(1, (r0 + (r1 - r0) * 0.5) * 2 * this.scale * f);
                g.beginPath(); g.moveTo(pa[0] + i * 0.4, pa[1]); g.lineTo(pb[0] + i * 0.4, pb[1]); g.stroke();
            }
        } });
    }
    // Painel: polígono livre de pontos 3D, visível dos dois lados (capa, pano rasgado, tiras). Cada lado recebe a luz do seu lado.
    panel(points, color, alpha = 1) {
        const rgb = hex(color), r = points.map(p => this.rot(p)), pts = r.map(p => this.proj(p));
        const u = [r[1][0] - r[0][0], r[1][1] - r[0][1], r[1][2] - r[0][2]], v = [r[2][0] - r[0][0], r[2][1] - r[0][1], r[2][2] - r[0][2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...n) || 1; n = n.map(x => x / l);
        if (n[1] * this.sp + n[2] * this.cp < 0) n = n.map(x => -x);                  // vira a normal para a câmera
        const k = 0.5 + 0.6 * Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]);
        const depth = pts.reduce((a, p) => a + p[2], 0) / pts.length;
        this.items.push({ depth, draw: (g) => { g.globalAlpha = alpha; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fillStyle = shade(rgb, k); g.fill(); g.globalAlpha = 1; } });
    }
    // Sombra no chão (y = 0)
    shadow(radius) {
        const p = this.proj(this.rot([0, 0, 0]));
        this.items.push({ depth: -1e6, draw: (g) => { g.beginPath(); g.ellipse(p[0], p[1], radius * this.scale, radius * this.scale * this.sp * 0.9 + 2, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill(); } });
    }
    flush() {
        this.items.sort((a, b) => a.depth - b.depth).forEach(i => i.draw(this.ctx));
        this.items = [];
    }
}
