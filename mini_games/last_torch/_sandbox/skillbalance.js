// Aba "Skill balance" do sandbox: monte uma build na ÁRVORE DE SKILLS do herói (só os caminhos que ele pode usar), escolha de que onda até que onda ele joga,
// imortal ou mortal, e clique em PLAY: o herói joga sozinho, tela por tela (passando pelos chefes, o mapa e o acampamento), só com as skills que você escolheu,
// até a onda final ou até morrer. A barra de velocidade da Fast run mostra o andamento e o resultado (✅ sobreviveu / ☠ morreu na onda N).
// Não há pontos de skill a contar: a build é aplicada inteira no começo, e nenhum ponto novo é gasto durante a partida (fastrun.js, startBuild).
// Clique esquerdo no nó = +1 nível; clique direito (ou Shift+clique) = -1. Nada é gravado no jogo (só a última build, por herói, neste navegador).
import { ACTIVE_HEROES, HEROES } from '/data_model/heroes.js';
import { TREE_BRANCHES, TREE_BY_ID, TREE_NODES } from '/data_model/skill_tree/index.js';
import { TREE_IMAGES, paintIcon } from '/data_model/tree_images.js';
import { save } from '/js/core/save.js';
import { getNodeInfo, getNodeMax, getNodeState } from '/js/systems/tree.js';

const KEY = 'sbSkillBuild';
const TILE = 66;                       // tamanho de cada casa da árvore, em px

export function mountSkillBalance(host, { start }) {
    const cfg = { hero: ACTIVE_HEROES[0], from: 1, to: 18, god: true, speed: 10, builds: {} };
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) Object.assign(cfg, s); } catch { /* sem armazenamento */ }
    if (!ACTIVE_HEROES.includes(cfg.hero)) cfg.hero = ACTIVE_HEROES[0];
    cfg.builds ??= {};
    const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch { /* ok */ } };
    const build = () => (cfg.builds[cfg.hero] ??= {});

    host.innerHTML = `
      <p class="note">Build a hero from his skill tree, pick where the run starts and ends, and press PLAY: he plays alone, screen by screen (bosses, map and camp included), with <b>only the skills you chose</b>,
      until the last wave or until he dies. <b>Left click</b> a skill = +1 level, <b>right click</b> (or Shift+click) = −1. No skill points to count: the whole build is set at the start.</p>
      <h3>Hero <small>(his tree shows only the paths he can use)</small></h3><div class="sb-row" id="sbSkHeroes"></div>
      <div class="sb-sk-params">
        <label class="sb-field">Start at wave <input id="sbSkFrom" type="number" min="1" max="18"></label>
        <label class="sb-field">Play until wave <input id="sbSkTo" type="number" min="1" max="18"></label>
      </div>
      <div class="sb-row" id="sbSkGod"></div>
      <div class="sb-fast-actions" style="grid-template-columns:1fr 1fr"><button id="sbSkGo">▶ PLAY<small id="sbSkSummary"></small></button><button id="sbSkClear">🗑 Clear build<small>this hero</small></button></div>
      <div id="sbSkTree" class="sb-sk-tree"></div>`;
    const q = (s) => host.querySelector(s);

    const levelOf = (id) => build()[id] ?? 0;
    // O que cada nó pede para entrar na build: os pais no nível pedido (um pai selado para o herói é "passe livre", como no jogo)
    const parentsMet = (node) => node.requires.every(({ id, lvl }) => levelOf(id) >= lvl || getNodeState(TREE_BY_ID[id]).restricted);
    // Alguém da build ainda precisa deste nó neste nível?
    const neededBy = (id, newLevel) => Object.keys(build()).some((other) => other !== id && levelOf(other) > 0 && TREE_BY_ID[other].requires.some((r) => r.id === id && r.lvl > newLevel));
    const oathTaken = (node) => !!node.oath && Object.keys(build()).some((other) => other !== node.id && levelOf(other) > 0 && TREE_BY_ID[other].oath);

    function change(node, delta) {
        const b = build();
        const now = levelOf(node.id);
        const next = now + delta;
        if (delta > 0) {
            if (now >= getNodeMax(node) || !parentsMet(node) || oathTaken(node)) return;
        } else if (now <= 0 || neededBy(node.id, next)) return;
        if (next <= 0) delete b[node.id]; else b[node.id] = next;
        persist();
        renderTree();
    }

    // Os nós que o herói pode usar (o selo do herói, em sealedBranches/sealedSkills/hero, já vem no estado do nó); relíquias ficam de fora (pagam-se com ouro)
    const usable = (n) => n.kind !== 'relic' && !getNodeState(n).restricted;

    function renderTree() {
        if (!save.unlockedHeroes.includes(cfg.hero)) save.unlockedHeroes.push(cfg.hero);
        save.hero = cfg.hero;
        const el = q('#sbSkTree');
        el.innerHTML = '';
        for (const [key, branch] of Object.entries(TREE_BRANCHES)) {
            const nodes = TREE_NODES.filter((n) => n.branch === key && usable(n));
            if (!nodes.length || (HEROES[cfg.hero].sealedBranches ?? []).includes(key)) continue;
            const maxX = Math.max(...nodes.map((n) => n.x)), maxY = Math.max(...nodes.map((n) => n.y));
            const box = document.createElement('div');
            box.className = 'sb-sk-branch';
            box.style.setProperty('--tone', branch.color);
            box.innerHTML = `<h4>${branch.icon} ${branch.path}</h4>`;
            const grid = document.createElement('div');
            grid.className = 'sb-sk-grid';
            grid.style.width = `${(maxX + 1) * TILE}px`;
            grid.style.height = `${(maxY + 1) * TILE}px`;
            // Linhas entre cada nó e os pais dele
            const NS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(NS, 'svg');
            svg.setAttribute('class', 'sb-sk-lines');
            svg.setAttribute('width', (maxX + 1) * TILE);
            svg.setAttribute('height', (maxY + 1) * TILE);
            for (const n of nodes) {
                for (const { id } of n.requires) {
                    const p = TREE_BY_ID[id];
                    if (!p || !nodes.includes(p)) continue;
                    const line = document.createElementNS(NS, 'line');
                    line.setAttribute('x1', p.x * TILE + TILE / 2); line.setAttribute('y1', p.y * TILE + TILE / 2);
                    line.setAttribute('x2', n.x * TILE + TILE / 2); line.setAttribute('y2', n.y * TILE + TILE / 2);
                    line.setAttribute('class', levelOf(n.id) > 0 && levelOf(id) > 0 ? 'on' : '');
                    svg.appendChild(line);
                }
            }
            grid.appendChild(svg);
            for (const n of nodes) {
                const info = getNodeInfo(n);
                const lvl = levelOf(n.id);
                const max = getNodeMax(n);
                const open = lvl > 0 || (parentsMet(n) && !oathTaken(n));
                const tile = document.createElement('button');
                tile.className = 'sb-sk-node' + (lvl > 0 ? ' on' : '') + (lvl >= max ? ' maxed' : '') + (open ? '' : ' locked') + (n.kind === 'evolve' ? ' evo' : '') + (n.oath ? ' oath' : '');
                tile.style.left = `${n.x * TILE + 4}px`;
                tile.style.top = `${n.y * TILE + 4}px`;
                tile.title = `${info.name}${n.kind === 'evolve' ? ' (evolution)' : n.oath ? ' (oath: only one)' : ''}\n${info.desc ?? ''}${open ? '' : '\n🔒 needs the skill before it'}`;
                tile.innerHTML = '<span class="ic"></span><em></em>';
                paintIcon(tile.querySelector('.ic'), TREE_IMAGES[n.id], info.icon);
                tile.querySelector('em').textContent = max > 1 ? `${lvl}/${max}` : lvl ? '✓' : '';
                tile.onclick = (e) => change(n, e.shiftKey ? -1 : 1);
                tile.oncontextmenu = (e) => { e.preventDefault(); change(n, -1); };
                grid.appendChild(tile);
            }
            box.appendChild(grid);
            el.appendChild(box);
        }
        const chosen = Object.values(build()).reduce((a, v) => a + v, 0);
        q('#sbSkSummary').textContent = `${chosen} skill level${chosen === 1 ? '' : 's'} · waves ${cfg.from}–${cfg.to} · ${cfg.god ? 'immortal' : 'mortal'}`;
    }

    function fill() {
        const heroes = q('#sbSkHeroes');
        heroes.innerHTML = '';
        ACTIVE_HEROES.forEach((key) => {
            const b = document.createElement('button');
            b.className = 'sb-opt' + (cfg.hero === key ? ' on' : '');
            b.textContent = HEROES[key].name;
            b.onclick = () => { cfg.hero = key; persist(); fill(); };
            heroes.appendChild(b);
        });
        const god = q('#sbSkGod');
        god.innerHTML = '';
        [[true, '🛡️ Immortal (hero and torch never die: see how far the build goes)'], [false, '☠ Mortal (can he survive the waves?)']].forEach(([value, label]) => {
            const b = document.createElement('button');
            b.className = 'sb-opt' + (cfg.god === value ? ' on' : '');
            b.textContent = label;
            b.onclick = () => { cfg.god = value; persist(); fill(); };
            god.appendChild(b);
        });
        q('#sbSkFrom').value = cfg.from;
        q('#sbSkTo').value = cfg.to;
        renderTree();
    }
    q('#sbSkFrom').onchange = (e) => { cfg.from = Math.min(18, Math.max(1, Math.round(+e.target.value) || 1)); if (cfg.to < cfg.from) cfg.to = cfg.from; persist(); fill(); };
    q('#sbSkTo').onchange = (e) => { cfg.to = Math.min(18, Math.max(1, Math.round(+e.target.value) || 18)); if (cfg.from > cfg.to) cfg.from = cfg.to; persist(); fill(); };
    q('#sbSkClear').onclick = () => { cfg.builds[cfg.hero] = {}; persist(); renderTree(); };
    q('#sbSkGo').onclick = () => start({ hero: cfg.hero, build: { ...build() }, god: cfg.god, from: cfg.from, to: cfg.to, speed: cfg.speed });
    fill();
    return {};
}
