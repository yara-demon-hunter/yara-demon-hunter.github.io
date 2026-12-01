// CrazyGames (SDK v3, docs.crazygames.com/sdk/html5). Ainda NÃO testado no portal: use o QA Tool deles antes de enviar.
// O SDK exige: init antes de tudo, loadingStart/Stop, gameplayStart/Stop, anúncios só por ação do jogador, e SUPORTE A MUDO
// (settings.muteAudio + addSettingsChangeListener: o portal pede para calar o jogo e o jogo obedece).
const sdk = () => window.CrazyGames?.SDK;
// O init começa assim que o módulo carrega (o loading precisa ser avisado o quanto antes); o resto espera por ele
const ready = (async () => { try { await sdk()?.init(); return true; } catch { return false; } })();
const usable = async () => (await ready) && sdk();

export default {
    supportsRewarded: true,
    async init({ mute }) {
        const s = await usable();
        if (!s) return;                                          // fora do portal: o jogo segue sem SDK
        try { mute(Boolean(s.game.settings?.muteAudio)); } catch { }
        try { s.game.addSettingsChangeListener?.((settings) => mute(Boolean(settings?.muteAudio))); } catch { }
    },
    loadingStart() { usable().then(s => { try { s?.game.loadingStart(); } catch { } }); },
    loadingDone() { usable().then(s => { try { s?.game.loadingStop(); } catch { } }); },
    gameplayStart() { usable().then(s => { try { s?.game.gameplayStart(); } catch { } }); },
    gameplayStop() { usable().then(s => { try { s?.game.gameplayStop(); } catch { } }); },
    // Vitória: o "momento feliz" do portal
    gameResult({ victory }) { if (victory) usable().then(s => { try { s?.game.happytime(); } catch { } }); },
    showInterstitial() { return requestAd('midgame'); },
    showRewarded() { return requestAd('rewarded'); }
};

// true se o anúncio rodou até o fim (no rewarded, é o que libera o prêmio); sem SDK, bloqueador ou erro: false
async function requestAd(type) {
    const s = await usable();
    if (!s?.ad) return false;
    return new Promise((resolve) => {
        let started = false;
        try {
            s.ad.requestAd(type, {
                adStarted: () => { started = true; },
                adFinished: () => resolve(true),
                adError: () => resolve(false)
            });
        } catch { resolve(false); }
        setTimeout(() => resolve(started), 120000);              // trava de segurança
    });
}
