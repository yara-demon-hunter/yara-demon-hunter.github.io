// GameDistribution (SDK HTML5, mesmo desenho do GameMonetize). O <script> do SDK e o GD_OPTIONS entram no index.html pelo build
// (platforms.yml); o onEvent de lá repete cada evento como o evento da janela "platform:event", que este adaptador escuta.
//   SDK_GAME_PAUSE  o anúncio vai abrir: pausar e calar o jogo      SDK_GAME_START  o anúncio acabou: pode voltar
// Anúncio: gdsdk.showAd() devolve uma Promise. Ainda NÃO testado no portal (precisa do Game ID real deles).
export default {
    init({ pause, resume }) {
        window.addEventListener('platform:event', (e) => {
            if (e.detail === 'SDK_GAME_PAUSE') pause();
            else if (e.detail === 'SDK_GAME_START') resume();
        });
    },
    loadingDone() {},
    gameplayStart() {},
    gameplayStop() {},
    // Devolve true se um anúncio rodou: o SDK avisa com PAUSE quando abre; sem PAUSE considera que não havia anúncio
    showInterstitial() {
        const sdk = window.gdsdk;
        if (!sdk || typeof sdk.showAd !== 'function') return Promise.resolve(false);
        return new Promise((resolve) => {
            let opened = false;
            let tooLong;
            const onEvent = (e) => { if (e.detail === 'SDK_GAME_PAUSE') opened = true; };
            const finish = () => {
                window.removeEventListener('platform:event', onEvent);
                clearTimeout(tooLong);
                resolve(opened);
            };
            window.addEventListener('platform:event', onEvent);
            tooLong = setTimeout(finish, 90000);                                // trava de segurança
            try { Promise.resolve(sdk.showAd()).then(finish, finish); } catch { finish(); }
        });
    },
    // Anúncio com recompensa: true só se o jogador assistiu até o fim (evento SDK_REWARDED_WATCH_COMPLETE). preloadAd falha se não há anúncio
    supportsRewarded: true,
    showRewarded() {
        const sdk = window.gdsdk;
        if (!sdk || typeof sdk.showAd !== 'function') return Promise.resolve(false);
        return new Promise((resolve) => {
            let watched = false;
            let tooLong;
            const onEvent = (e) => { if (e.detail === 'SDK_REWARDED_WATCH_COMPLETE') watched = true; };
            const finish = () => {
                window.removeEventListener('platform:event', onEvent);
                clearTimeout(tooLong);
                resolve(watched);
            };
            window.addEventListener('platform:event', onEvent);
            tooLong = setTimeout(finish, 120000);                               // trava de segurança
            try {
                Promise.resolve(sdk.preloadAd?.('rewarded')).then(() => sdk.showAd('rewarded')).then(finish, finish);
            } catch { finish(); }
        });
    }
};
