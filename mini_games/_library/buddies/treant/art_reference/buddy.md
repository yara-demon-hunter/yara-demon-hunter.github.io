# Treant, a árvore andante

**Origem:** criado em 2026-11-13 a pedido do dono do projeto: "uma terceira transformação, uma árvore ambulante, como um monstro árvore que saísse atacando os monstros, com pernas e braços, usando a árvore". Sem imagem de referência; o desenho parte da árvore do Wicked Oak (casca marrom, copa de folhas verdes).

**No jogo:** o carvalho andante foi removido em 14/11 (as árvores se sobrepunham). Histórico:  o Last Torch desenha o carvalho andante com a própria árvore 2D (tronco com rosto assombrado e bracinhos de galho, mais dois pezinhos de raiz que andam), para manter a cara do carvalho. Este boneco 2.5D fica na biblioteca e no Ateliê, e `BUDDY_TREANT` continua montável sob demanda.

**Ideia original:** é o Wicked Oak depois da Ancient Grove (terceira forma: muda → árvore → treant). A árvore adulta evoluída arranca as raízes, anda atrás do monstro mais próximo, chicoteia e protege o herói. Não morre pelo tempo: só cai se os monstros acabarem com a vida dela.

| Peça | Descrição |
|---|---|
| Pernas | duas raízes grossas, com passos lentos e pesados e três dedos de raiz em cada pé |
| Tronco | casca com veios, musgo no ombro; cara entalhada (desde 17/11/2026): oco escuro, sobrancelhas pesadas e franzidas, olhos âmbar com pupila em fenda, nó de madeira no lugar do nariz, boca em fenda com dentes de lasca, barba de musgo e um broto na testa; fica mais baixa no tronco (`faceDrop`) porque, vista de cima, a copa cobre o alto |
| Braços | galhos que balançam no passo (e erguem, `e.swing`), mão de dedos finos com folhas na ponta |
| Copa | monte de bolas de folhas, escuras por baixo e claras em cima, sustentada por dois galhos |

Medidas e cores: `treant25d_visual.js`; desenho: `treant25d.js`. Ajustes em `atelie/tuner.html?model=buddy_treant`. Imagens de referência: `images/` (vazia por ora).

## Buddy Treant = Árvore Ancestral 3D (18/11/2026)
A pedido do dono, o **buddy** Treant (`BUDDIES_25D.treant`, `tuner.html?model=buddy_treant`) agora é a Árvore Ancestral 3D da forma Ancient Grove (`buddies/oak/ancient_tree25d.js`, atlas `oak/ancient_tree_atlas.webp`). O boneco robusto de casca deste diretório passou a ser só o **monstro** Treant (`treant_sprite` no tuner).
