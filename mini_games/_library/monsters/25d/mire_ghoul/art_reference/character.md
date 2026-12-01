# Monstro 2.5D: Carniçal do Brejo

- **id do boneco:** `mire_ghoul` (em `../mire_ghoul25d.js`; medidas e cores em `../mire_ghoul25d_visual.js`). Tipo no jogo: `MIRE_GHOUL`.
- **Papel:** criatura corcunda do **pântano (swamp)**: úmida, limosa e em decomposição, com garras, dentes afiados e olhos que brilham no escuro. Lenta, aguenta bastante e bate forte de perto.
- **Feito a partir de:** criatura (`registerCreature`), sem imagem de referência (desenhado por código, no estilo dos monstros 2.5D que já existem).
- **Pedido do usuário (2026-11-29):** "criaturas grotescas / monstros do pântano ou putrefatos: corcundas, de aspecto úmido, limoso ou em decomposição, com garras, dentição afiada e olhos brilhantes".

## Como foi criado

Montado no boneco 2.5D (`characters/hunter/hero25d.js`): o motor cuida da câmera, da passada e da ordem de desenho; aqui ficam só as peças próprias.

| Peça | Como ficou em 2.5D |
|---|---|
| Tronco | curvado: quadril, barriga mole e pálida, peito e uma **corcunda** grande nas costas com furúnculos e lodo escorrendo; costelas marcadas |
| Cabeça | baixa na frente, sobrancelha pesada, **mandíbula aberta** (abre e fecha) com dentes em cima e embaixo, língua, dois olhos amarelo-doentio com brilho |
| Braços | compridos, mãos com três garras claras perto do chão; balançam em lados opostos (anda apoiado nos nós dos dedos) |
| Pernas | curtas e dobradas, pé largo de três dedos; uma de cada vez à frente |
| Extras | trapos podres na cintura, fios de lodo que pingam do queixo e da corcunda (o ciclo tem 1 s) |

Cores: oliva podre (`#4f6038`), barriga pálida (`#97966a`), lodo verde-limão translúcido, olhos `#e8ff3a`, garras e dentes cor de osso.

## Decisões e o que foi rejeitado

- 1ª versão feita em 2026-11-29. Na primeira conferência no Ateliê o brilho dos olhos era uma mancha grande: o raio caiu de 3,4 para 2 e a opacidade para 0,55.
- Ligado ao Last Torch no mesmo dia: `MONSTER_MODELS.MIRE_GHOUL` (primeiro palpite de números, sem balancear), nasce nas zonas do pântano a partir da onda 2 da tela, morte e nascimento próprios (`death.js`, `spawn.js`: sai da lama).
- Tamanho no jogo: `scalePerRadius` e `center` no arquivo de medidas.

## Ajuste

`atelie/tuner.html?model=mire_ghoul`; grave com **Copiar alterados**, cole em `mire_ghoul25d_visual.js` e rode `ruby mini_games/_library/sync.rb`.
