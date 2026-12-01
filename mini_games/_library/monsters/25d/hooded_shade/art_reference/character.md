# Monstro 2.5D: Vulto Encapuzado

- **id do boneco:** `hooded_shade` (em `../hooded_shade25d.js`; medidas e cores em `../hooded_shade25d_visual.js`). Tipo no jogo: `HOODED_SHADE`.
- **Papel:** figura sombria de capuz que flutua rente ao chão e surge da sombra para emboscar; rápida e frágil. Pensada para a **Floresta Sombria (dark_forest)**.
- **Feito a partir de:** criatura (`registerCreature`), sem imagem de referência (desenhado por código).
- **Pedido do usuário (2026-11-29):** "vultos encapuzados nas sombras: figuras sombrias com capuz e olhos brilhantes que reforçam o ambiente de emboscada".

## Como foi criado

Referência de estilo: o **Demon Hunter** (`characters/hunter/art_reference/hero-pose-idle.png`): capuz de ponta caída, máscara pálida de olhos negros e capa esfarrapada. O vulto é "o Demon Hunter, mas menos protagonista e mais flutuante".

| Peça | Como ficou em 2.5D |
|---|---|
| Capuz | bola escura com a **ponta caída para trás**, como a do Demon Hunter; por dentro um vazio escuro |
| Máscara | placa **pálida** (lavanda) de olhos negros, com um brilho **vermelho** dentro de cada buraco, nariz e fenda da boca; só aparece de frente |
| Capa | pano largo preso nos ombros, borda **rasgada em pontas** com fios claros; fica comprida e ondula quando ele desliza |
| Corpo | magro, só peito e cintura fina; **sem pernas**: tiras de pano soltas pendem da cintura e balançam |
| Braços | finos, para a frente, mãos pálidas de dedos longos |
| Movimento | flutua acima do chão e sobe e desce (o ciclo tem 1 s) |

Cores: roxo-escuro quase preto (`#1c1728`, capuz `#15111f`), máscara `#d9d2e6`, olhos `#ff3b5c`. A paleta é roxa (o Demon Hunter é azul-petróleo) e os olhos são vermelhos, para não se confundir com o herói nem com o Espectro (ciano).

## Decisões e o que foi rejeitado

- **1ª versão (2026-11-29), rejeitada pelo usuário ("ficou muito feio"):** manto em forma de sino feito de bolas empilhadas, barra de pontas girando em volta e capuz sem rosto. Lia-se como um sino escuro; sem a máscara e a capa, não tinha a cara do jogo.
- **2ª versão (a atual):** refeita a partir do Demon Hunter, como acima. Na conferência no Ateliê o brilho vermelho cobria a máscara (ela parecia rosa): o brilho caiu para raio 1,1 e opacidade 0,5, e a máscara cresceu.
- Ligado ao Last Torch em 2026-11-29: `MONSTER_MODELS.HOODED_SHADE` (primeiro palpite de números), nasce nas zonas da floresta que já listam o Lobo Sombrio, a partir da onda 2 da tela; nascimento em fumaça roxa e morte em trapos e fumaça.
- Tamanho no jogo: `scalePerRadius` e `center` no arquivo de medidas.

## Ajuste

`atelie/tuner.html?model=hooded_shade`; grave com **Copiar alterados**, cole em `hooded_shade25d_visual.js` e rode `ruby mini_games/_library/sync.rb`.
