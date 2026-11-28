// --- VERSÃO DEMO (itch.io) ---
// O build `--demo` grava window.DEMO_BUILD = { lastScreen, url } no index.html (build-standalone.rb). Sem isso o jogo é o completo e nada aqui age.
// A demo vai até o fim da tela `lastScreen` (índice; 2 = Swamp): depois do chefe e da caminhada no mapa, em vez de abrir a tela seguinte,
// aparece o aviso de fim da demo. Para testar no site: last_torch.html?demo
import { CAMPAIGN } from '../../data_model/campaign.js';

const config = window.DEMO_BUILD || (/[?&]demo\b/.test(location.search) ? { lastScreen: 2, url: '' } : null);

export const isDemo = !!config;

// A onda `turn` já pertence a uma tela que a demo não inclui?
export const isBeyondDemo = (turn) => isDemo && Math.floor((turn - 1) / CAMPAIGN.wavesPerScreen) > config.lastScreen;

function el(tag, className, html) {
    const node = document.createElement(tag);
    node.className = className;
    if (html) node.innerHTML = html;
    return node;
}

// A marca "DEMO" fica no canto de cima o tempo todo, por cima de menu, caçada e mapa
export function mountDemoBadge() {
    if (!isDemo || document.getElementById('demoBadge')) return;
    document.body.appendChild(el('div', 'demo-badge', 'DEMO')).id = 'demoBadge';
}

// O aviso de fim da demo. Não tem como fechar: o jogador volta ao começo (recarrega) ou segue para o jogo completo.
export function showDemoEnd(onRestart) {
    if (document.getElementById('demoEnd')) return;
    const link = config.url ? `<a class="start-btn demo-end-full" href="${config.url}" target="_blank" rel="noopener">PLAY THE FULL GAME</a>` : '';
    const root = el('div', 'demo-end', `
        <div class="demo-end-card" role="dialog" aria-labelledby="demoEndTitle">
            <span class="demo-end-tag">DEMO</span>
            <h2 id="demoEndTitle">Thanks for playing!</h2>
            <p>You crossed the Dark Forest, the River and the Swamp — and the Graveyard awaits.</p>
            <p>This is the demo version of <b>Demon Hunter: Last Torch</b>. We hope you had fun! If you want to continue this adventure, the full game is available, with all 6 regions, 18 waves and every boss.</p>
            ${link}
            <button id="demoEndRestart" class="start-btn start-btn-dark" type="button">BACK TO MENU</button>
        </div>`);
    root.id = 'demoEnd';
    document.body.appendChild(root);
    document.getElementById('demoEndRestart').addEventListener('click', onRestart);
}
