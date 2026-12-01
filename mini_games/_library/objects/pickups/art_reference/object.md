# Objeto: Itens do chão

- **id:** `pickups` (`renderPickup` e `drawCoinFrame` em `../pickups.js`; números em `../pickups_visual.js`)
- **Papel:** o que os monstros soltam no Last Torch e o jogador pega ao passar por cima: **carne** (cura vida), **óleo da tocha** (cura a tocha), **ímã** (puxa tudo da tela), **holy flare** (explosão), **baú** (pontos de skill; só de elites e chefes) e a **moeda de ouro**.
- **Origem:** desenhos procedurais que viviam em `last_torch/js/render/pickups.js` e `fx/sprites.js`; vieram para a biblioteca em 2026-12-01 para aparecerem no Ateliê (Objetos → Itens do chão).
- **Estilo:** formas simples e chapadas, sem contorno, um brilho colorido por baixo e sombra no chão; leves de propósito (aparecem muitos ao mesmo tempo).
- **O que fica no jogo:** o sorteio, o peso, o efeito, quando o item pisca e some, e o atlas da moeda (o jogo grava; a biblioteca só desenha um quadro).
- **Reliquias, altar e gema de XP:** ficaram de fora de propósito (decisão do dono).
