// --- VERSÃO DEMO (itch.io) ---
// O build `--demo` grava window.DEMO_BUILD = { lastScreen, url } no index.html (build-standalone.rb). Sem isso o jogo é o completo e nada aqui age.
// A demo vai até o fim da tela `lastScreen` (índice; 0 = Dark Forest, onda 3): depois do chefe e da caminhada no mapa, em vez de abrir a tela seguinte,
// aparece o aviso de fim da demo. Para testar no site: last_torch.html?demo
import { CAMPAIGN } from '../../data_model/campaign.js';

let config = window.DEMO_BUILD || (/[?&]demo\b/.test(location.search) ? { lastScreen: 0, url: '' } : null);

// O sandbox (aba Fast run) liga e desliga a demo à mão
export function setDemoMode(on) {
    config = on ? { lastScreen: 0, url: window.DEMO_BUILD?.url ?? '' } : null;
    document.getElementById('demoBadge')?.remove();
    document.getElementById('demoEnd')?.remove();
    if (on) mountDemoBadge();
}

// A onda `turn` já pertence a uma tela que a demo não inclui?
export const isBeyondDemo = (turn) => !!config && Math.floor((turn - 1) / CAMPAIGN.wavesPerScreen) > config.lastScreen;

function el(tag, className, html) {
    const node = document.createElement(tag);
    node.className = className;
    if (html) node.innerHTML = html;
    return node;
}

// A marca "DEMO" fica no canto de cima o tempo todo, por cima de menu, caçada e mapa
export function mountDemoBadge() {
    if (!config || document.getElementById('demoBadge')) return;
    document.body.appendChild(el('div', 'demo-badge', 'DEMO')).id = 'demoBadge';
}

// O aviso de fim da demo. Não tem como fechar: o jogador volta ao começo (recarrega) ou segue para o jogo completo.
export function showDemoEnd(onRestart) {
    if (document.getElementById('demoEnd')) return;
    const url = config.url ? String(config.url).replace(/["<>]/g, '') : '';
    const link = url ? `<a class="start-btn demo-end-full" href="${url}" target="_blank" rel="noopener">PLAY THE FULL GAME</a>` : '';
    const root = el('div', 'demo-end', `
        <div class="demo-end-card" role="dialog" aria-labelledby="demoEndTitle">
            <span class="demo-end-tag">DEMO</span>
            <h2 id="demoEndTitle">Thanks for playing!</h2>
            <p>You survived the Dark Forest and defeated its guardian — the River Crossing awaits.</p>
            <p>This is the demo version of <b>Demon Hunter: The Last Torch</b>. We hope you had fun! ${url ? 'If you want to continue this adventure, the full game is available, with all 6 regions, 18 waves and every boss.' : 'To continue this adventure you need to get the full game, with all 6 regions, 18 waves and every boss.'}</p>
            ${link}
            <button id="demoEndRestart" class="start-btn start-btn-dark" type="button">BACK TO MENU</button>
        </div>`);
    root.id = 'demoEnd';
    document.body.appendChild(root);
    document.getElementById('demoEndRestart').addEventListener('click', onRestart);
}
