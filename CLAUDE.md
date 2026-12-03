# Yara, Demon Hunter (site público) — regras do repositório

## Regra principal: aqui só entram builds prontos dos jogos

- **O desenvolvimento dos jogos e dos livros é feito em `~/Dev/hunter-play-read` (repositório privado).**
- Neste repositório (público) ficam apenas as **versões build completas** dos jogos (Last Torch, Yara RPG, Wild Push & Smash…),
  prontas para rodar. Nada de `_library`, `marketing`, `_sandbox`, `_tests`, `art_reference`, `blender`, docs internos,
  scripts de build ou ferramentas de desenvolvimento.
- Os builds chegam por `ruby script/publish_to_yara.rb` (no hunter-play-read); cada pasta publicada tem o arquivo `.published-from-hunter-play-read`.
- Exceção: `mini_games/yara-arena` (Dark Forest Arena) está em standby e ficou como estava.
- Nunca editar o código de um jogo aqui. A correção é feita no hunter-play-read, que gera o build e o build é copiado para cá.
- Este site é o universo da história (livro, personagens, mundo) e divulga a Hunter Play & Read
  (`_includes/hpr-banner.html`, `_includes/hpr-moving.html`).

Não fazer commit nem criar branch sem pedido explícito.
