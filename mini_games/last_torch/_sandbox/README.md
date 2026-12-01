# Last Torch Sandbox

Arena de testes: escolha o herói e o boss e a luta começa na hora. Não faz parte do jogo.

```bash
python3 mini_games/last_torch/_sandbox/serve.py        # http://localhost:8800/
```

- Usa o `last_torch.html` e os módulos reais do jogo (um balanceamento novo aparece ao recarregar a página).
- A pasta começa com `_`, então o Jekyll não a publica, e `build-standalone.rb` não a copia.
- Porta diferente da do jogo = `localStorage` separado: o save da arena nunca toca o do jogo.
- Lista **Screen format (all tabs)** (topo do painel): **Desktop** (padrão, janela inteira), **Phone · landscape 844×390** e **Phone · portrait 390×844**. Vale para o sandbox INTEIRO (Arena, Fast run, Screens, Boss moves): nos formatos de celular a página vira uma moldura com o sandbox completo dentro de um iframe do tamanho do aparelho (com toque ligado), então o mundo, o HUD e o layout são os do celular. A escolha fica num cookie (`sbx_format`); a moldura tem a mesma lista para voltar ao Desktop. A aba HUD tuner continua com seus próprios tamanhos.
- Botão **🧪 Sandbox** (canto inferior esquerdo): reabre o painel para trocar de herói ou boss.
- Caixa **Show contact areas**: desenha as áreas do cenário (as do editor de cenários): vermelho = contato (ninguém passa), azul = área de trás, verde = onde os monstros nascem e roxo = onde o chefe nasce.
- Lista **Scenery** (aba Arena, no topo): todos os cenários da biblioteca; clicar troca na hora, até no meio da luta, e vale também para a aba Fast run. O sandbox lembra a última escolha (o jogo real continua lendo só `WORLD.scenery`; a troca usa `setScenery()` em `js/render/scenery.js`, que o jogo não chama). Cenário novo: rode `ruby mini_games/_library/sync.rb` para ele aparecer aqui.
- Opções padrão: **modo deus** ligado para o herói, o boss e a tocha (vida cheia a cada quadro; dá para desligar na hora, mesmo no meio da luta) e **100 pontos de skill** para começar.
- Lista **Monsters**: clique em um ou mais monstros para pô-los na luta (quantos de cada: campo ao lado; nascem em círculo em volta do herói). Para lutar só com eles, clique de novo no boss escolhido para desmarcá-lo. O **modo deus dos monstros** também vem ligado (eles não morrem).
- Lista **Buddies**: clique em um ou mais (Phoenix Pact, Flaming Phoenix, Blue Torch, Shadow Raven, Grave Wisp, Shadow Wolf, White Wolf); cada um liga a skill que o faz existir, no nível máximo. **Druid tree**: a árvore do druida já nasce no estágio escolhido (muda, árvore jovem, Wicked Oak adulto ou Ancient Grove evoluída), perto do herói; a caixa **Keep the tree at that stage** impede que ela cresça (para ver cada fase com calma).
- **Preview: hero unlocked:** botões com cada herói mostram a tela de prêmio de personagem liberado (a mesma do jogo). A caixa "mid-run" mostra a versão do acampamento. Clique em LATER, PLAY AS ou Esc/Enter para fechar e voltar ao painel.

## Aba Screens: telas novas (27/11/2026)

Além do fim de noite, do entre ondas, do mapa e dos menus, a aba Screens agora abre:
- **Skills:** **⚡ Level-up pick** (as 3 cartas da escolha rápida, com 6 pontos) e **🌳 Skill tree** (a tela de status com 20 pontos).
- **Wave events:** **🧌 Catch the Goblin**, **🌊 Flank**, **🌑 The light fails**, **☄️ Starfall** (começam a onda escolhida e disparam o evento na hora, com o herói já abaixo da tocha) e **💰 Goblin treasure drop** (o goblin morre depois de 1,6 s: baú com 2 pontos e a chuva de moedas).
- **Mapa:** **📍 Map: you are here** (o mapa aberto pelo ícone, na tela da onda escolhida), ao lado das caminhadas entre telas.

Depois de abrir qualquer uma, aperte **🧪 Sandbox** (canto inferior esquerdo) para voltar. O número da onda, o herói e a Escuridão escolhidos no topo da aba valem para todas.

## Aba Levels (calculadora de níveis e pontos de skill)

Aba **📈 Levels**: ajuste a curva de XP e os pontos por nível e veja, **da onda 1 à 18**, o nível do herói, quantos níveis ganhou na onda, o XP que falta e o **total de pontos de skill** (níveis + baús/Rush/estrelas + iniciais), com um gráfico e a curva antiga (antes de 27/11/2026) ao lado para comparar. Não joga nada: é uma conta rápida.

- **Campos:** XP do nível 1→2, crescimento por nível (1,37 = cada nível custa 37% mais), pontos por nível, outros pontos por onda (estimado em 3), pontos iniciais (Escuridão e Insight) e **Player pace** (% do XP do autopiloto; 100 = o que foi medido, 150 = quem joga bem).
- **O XP de cada onda** foi medido com o autopiloto da Fast run (herói imortal, ~1.900 abates na noite); não muda com a curva de níveis. Chefe aparece com 💀. "+Lv" mostra · quando a onda não rendeu nenhum nível.
- **Botões:** 💾 **Save to game files** (grava `xpCurve` em `data_model/character.js` e `perLevel` em `data_model/skill_tree/points.js`; só essas duas linhas mudam; precisa do `serve.py` rodando; recarregue o jogo depois), ↺ File values (volta aos números do jogo), ▶ Use in this sandbox (aplica na Arena e na Fast run daqui até recarregar, para conferir com o autopiloto), 📋 Copy lines for the game (as linhas para colar em `data_model/character.js` e `data_model/skill_tree/points.js`) e 📋 Copy table.

## Aba HUD tuner (ajustar a tela de jogo)

Segunda aba do painel (**📐 HUD tuner**). Mostra o jogo de verdade num iframe do tamanho de qualquer celular, tablet ou monitor.

- **Três perfis, três telas de referência:** *Portrait · phone 390×844*, *Landscape · phone 844×390* e *Desktop 1920×1080*. Você ajusta uma tela de cada perfil e o jogo usa os valores **proporcionalmente** em todas as outras telas (layout fluido, `js/ui/fluid_layout.js`). Para ver como ficou em outro tamanho, use **Custom size** (largura × altura) e **⟳** para girar. A caixa **touch** liga os controles de toque: o servidor entrega o jogo sob `/__touch/` (o CSS ganha `(pointer: coarse)` sempre verdadeiro) ou `/__desk/` (como no computador).
- **Cena:** barra do boss, sequência de mortes, selo de pontos de skill e o botão **▶ Play / ⏸ Pause** sobre o palco (o jogo começa pausado; a barra de espaço também alterna). O modo deus fica ligado: nada mata o herói nem a tocha.
- **Peças:** cada elemento do HUD e dos controles ganha uma alça tracejada. **Arraste** na tela, use as **setas** (1 px; Shift = 10 px) ou os campos X, Y e Tamanho (%). Também dá para esconder a peça.
- **Os ajustes** são só as propriedades `translate` e `scale` dentro do iframe: não mudam nenhum arquivo do jogo. Ficam guardados no `localStorage` do sandbox, por resolução.
- **📋 COPY ALL CHANGES** copia **só o que foi alterado**, por resolução (movimento em px, tamanho em %, e onde o jogo tem a peça hoje), mais um JSON. Cole na conversa com a IA para ela aplicar no CSS. **Copy this screen only** copia só a resolução atual; **Reset piece** e **Reset this screen** desfazem.

**Ajustes que já foram aplicados não contam duas vezes.** O tuner guarda, junto com os ajustes, uma impressão digital do CSS do jogo e da tabela do layout fluido. Se ao abrir o CSS mudou (a IA aplicou os ajustes), os ajustes antigos deixam de ser somados por cima, aparece um aviso e eles ficam numa cópia (**Restore them anyway** traz de volta, se a mudança no CSS foi outra). **Reset ALL screens** continua disponível para zerar à mão. No texto copiado, a posição "game has it at" da tela aberta é medida na hora.

Os ajustes do tuner **somam** ao layout fluido do jogo (deslocamentos se somam, tamanhos se multiplicam). Para aplicar um envio novo na tabela, veja `atelie/README.md`.

## Aba Fast run (partida acelerada)

Terceira aba do painel (**⏩ Fast run**): escolha o **herói**, deixe ligada (ou desligue) a caixa **Never die (hero and torch)** e clique em **Start run**. Começa uma partida normal (sem boss isolado, sem pontos de skill extras) e uma barra sobre o jogo, no canto inferior esquerdo, troca a velocidade a qualquer momento: **×1, ×2, ×4, ×10 e ×20**.

- Acelerar = rodar a lógica do jogo (`update`) mais vezes por quadro; o desenho continua uma vez por quadro. Em ×10 e ×20 a máquina precisa dar conta de ~10 e ~20 atualizações por quadro (num PC fraco pode ficar abaixo disso).
- A barra mostra a onda, o tempo da onda em andamento (m:ss de **tempo de jogo**, não de relógio), uma linha com o tempo de cada onda terminada (`W1 3:05 · W2 3:12 … total`), as mortes e o nível, e tem a caixa **autopilot**: o herói anda perto da tocha, ataca quem chega, gasta os pontos de skill, passa as conversas sozinho. **O acampamento (relíquias, loja) fica por sua conta**: o jogo espera você escolher e sair; a caixa **auto camp** da barra faz o piloto sair dele sozinho. Desligue para jogar você mesmo (vale em qualquer velocidade). Se o herói morrer (sem Never die), a barra mostra onde parou.
- Caixa **Demo version**: joga a demo do itch.io (marca DEMO; depois do chefe da onda 3 e da caminhada no mapa, aparece o aviso de fim). Com piloto, auto camp e ×20 chega lá em menos de um minuto.
- O som é suspenso fora do ×1 (viraria chiado) e volta no ×1. O **✕** esconde a barra.
- As travas do modo deus da aba Arena (monstros que não morrem, etc.) só valem numa luta da Arena; a Fast run é uma partida normal.

## Aba Screens (abrir as telas sem jogar até lá)

Quarta aba do painel (**🖼️ Screens**): abre uma tela do jogo na hora, com os números que você escolher, para ver o que acontece quando o jogador morre, passa uma onda ou zera o jogo, sem jogar uma noite inteira. Usa as funções reais do jogo (`triggerGameOver`, `openCamp`, `returnToMenu`...), então a tela é exatamente a do jogador.

- **Escolhas:** herói, onda, pontuação, monstros abatidos, bosses vencidos, estrelas da onda (0 a 5) e nível de Escuridão. A caixa **Hide the "new hero unlocked" popup** (ligada) marca os troféus que liberam heróis como já ganhos, porque passar da onda 1 liberaria o Rowan e o prêmio cobriria a tela; desmarque para ver o prêmio de verdade.
- **End of the night:** 💀 o herói caiu, 🔥 a tocha apagou, 🌅 o amanhecer (tela de vitória). Dá para clicar nos botões dessas telas (HUNT AGAIN, ALTAR, MENU...) e ver o que vem depois.
- **Between waves:** ⭐ onda concluída (cartão de resultado com as estrelas escolhidas e depois o acampamento) e 🏕️ só o acampamento.
- **Menus:** início, presente diário, Ranks e o Altar aberto logo depois de uma queda ("try again, but stronger").
- **Save do sandbox:** +500 Brasas, liberar todos os heróis e **🆕 Brand new player** (apaga o save deste sandbox e recarrega, para ver a experiência de quem nunca jogou).
- Depois de abrir uma tela, **🧪 Sandbox** (canto inferior esquerdo) volta ao painel. O save do sandbox é separado do do jogo (outra porta = outro `localStorage`).

## Aba Dialogues (as conversas do jogo)

Última aba do painel (**💬 Dialogues**): escolha o **herói** e veja todas as conversas dele na ordem da partida: a **abertura da noite** (onda 1: o Azael solta os monstros e o herói responde), o duelo com o rival (aparece e cai, na onda 3), a apresentação **e a queda** de cada guardião (ondas 6, 9, 12, 15, 16 e 17: ele se apresenta, pergunta o que move o herói e, vencido, aponta para o próximo) e a revanche da onda 18 (antes e depois). Em 29/11/2026 todas ficaram mais longas e emocionais; as respostas mudam com o herói escolhido. Cada botão abre a cena na tela real do jogo (faixas de cinema, retratos, fala letra a letra; Espaço, Enter ou clique passa a fala). **▶ Play all** toca tudo em sequência, com uma pausa curta entre as cenas; **⏹ Stop dialogues** (canto superior direito) interrompe. **A música do jogo real toca junto:** a abertura da noite na música da caçada, a chegada de cada chefe em silêncio e a queda dele com a **elegia** (cordas e uma voz solo, em ré menor). A música continua depois da cena, como no jogo (onde dura até o mapa ou o acampamento); **🔇 Stop music** a apaga. Heróis com falas próprias (Rowan, Avgustino) mostram as deles, e o Azael mostra a conversa com o Demon Hunter. As falas ficam em `data_model/dialogues.js`.

### 💾 SAVE TO THE GAME FILE (HUD tuner)

O botão **💾 SAVE TO THE GAME FILE** grava os ajustes direto em `data_model/fluid_layout.js` (precisa abrir o sandbox por `serve.py`): cada tela ajustada vira (ou atualiza) um ponto de referência da tabela, e os ajustes saem do tuner, porque agora fazem parte do jogo. Só as peças que você mexeu mudam; o resto da tabela fica igual. Não grava: peça escondida ("Hide it") e a dica do mouse (não existem na tabela). O botão **Map** e o botão **Controls (🎮)** são peças independentes. 📋 Copy continua existindo para colar na conversa.

## Aba Boss balance (balancear chefes com um bot)

Última aba do painel (**⚖️ Boss balance**): um bot sem inteligência (fica perto da tocha, ataca o mais próximo, nunca desvia) luta contra o chefe e a barra sobre o jogo mostra quanto da vida dele foi tirada. Regra de bolso: se o bot tira **metade** da vida no automático, um jogador que desvia passa (a marca amarela na barra e o campo "Passes if…" são esse limite; muda-se à vontade).

- Escolha **herói**, **chefe**, os **caminhos de skill** que o bot sorteia (marcados = só compra nesses ramos, ao acaso) e os **pontos de skill** (o padrão é a medição feita à mão, por onda do chefe: 30, 58, 84, 123, 167, 182, 194 e 208 nas ondas 3, 6, 9, 12, 15, 16, 17 e 18; mudou o número, ele fica guardado por chefe).
- **Boss numbers:** vida, dano, velocidade, defesa física e mágica. Valem só nesta página (o jogo não é alterado); campos mudados ficam com borda laranja, **↺ Back to file values** volta ao `bosses.js` e **📋 Copy BOSS_STATS line** copia a linha pronta para colar em `BOSS_STATS`.
- **BATTLE** começa a luta; a barra tem **×1, ×5 e ×10**, **↻ Fight again** e **☰ Panel**. Termina quando o chefe cai, o herói cai (se "can die" estiver ligado) ou acaba o tempo limite (em segundos de jogo); mostra ✅ PASS ou ❌ TOO HARD.
- A tocha fica imortal e o chefe é o único monstro. As caixas da aba Arena são trocadas só durante a luta e voltam ao abrir o painel.
- **💾 Save changes to bosses.js:** grava em `BOSS_STATS` (data_model/bosses.js) os cinco números de todo chefe que você editou na aba, e só eles: comentários, espaçamento e o resto do arquivo não mudam (pede confirmação). Depois de gravar, os valores do arquivo passam a ser os novos. Precisa do `serve.py` (rota `POST /__save_bosses`): reinicie o servidor se ele já estava aberto.
- **⟲ Reset everything to default:** zera a aba toda (números editados de todos os chefes, pontos de skill por onda, caminhos, limite de tempo, % de aprovação, velocidade). **↺ Back to file values** continua voltando só o chefe aberto.

## Aba Skill balance (testar uma build de skills, onda por onda)

Última aba do painel (**🎯 Skill balance**): a **árvore de skills do herói** (só os 3 caminhos que ele pode usar) para você montar a build que quer testar.

- **Montar a build:** clique esquerdo num nó = +1 nível; clique direito (ou Shift+clique) = −1. Um nó só entra se o anterior já estiver na build, e só dá para tirar um nó se nenhum outro da build depender dele. Só um Juramento. Não há pontos de skill a contar: a build inteira é aplicada no começo. A última build de cada herói fica guardada neste navegador.
- **De onda a onda:** "Start at wave" e "Play until wave" (por exemplo 1 a 18, ou 5 a 18). O herói joga sozinho, tela por tela, passando pelos chefes, o mapa e o acampamento, só com as skills da build (nenhum ponto novo é gasto durante a partida), até acabar a onda final ou até morrer.
- **Imortal ou mortal:** *Immortal* (herói e tocha nunca morrem) mostra até onde a build vai; *Mortal* mostra se ele aguenta as ondas de verdade.
- **PLAY** esconde o painel e usa a mesma barra de velocidade da Fast run (×1 até ×50; padrão ×10). A barra mostra o andamento e o resultado: **✅ SURVIVED waves X to Y** (com abates e tempo) ou **☠ DIED on wave N**, e o tempo de cada onda.
- Por baixo é a Fast run (`startBuild` em `fastrun.js`): piloto automático, acampamento automático (sem comprar nada) e prêmios de herói fechados sozinhos.

## Aba Screens: presságios, elites, minibosses e frenesi (29/11/2026)

Quatro blocos novos na aba Screens (o número da onda, o herói e a Escuridão do topo valem para todos; a caixa **God mode** mantém herói e tocha com vida cheia):
- **Omens:** um botão por presságio (Frenzy, Elite Invasion, Unstoppable, Treasure Night, Restless Dead e os antigos): começa a onda escolhida com ele ligado.
- **Elites:** um botão por afixo (Brute, Swift, Blazing, Vampiric, Shielded, Splitter, Thorned, Fortified, Summoner, Raging) e cinco combinações de 2 e 3 afixos. O elite nasce na hora, de um monstro da tela da onda escolhida.
- **Minibosses:** um monstro comum enorme, com 2 afixos, nome e barra grande; solta baú com pontos de skill.
- **Bosses:** um botão por chefe, já **enfurecido com 30% de vida** (veja o frenesi: quanto menos vida, mais rápido, até 1,6x). **🟢 Slizork clone now** faz o Slizork se partir na hora.
