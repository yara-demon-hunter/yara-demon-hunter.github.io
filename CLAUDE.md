# Demon Hunter (site público) — regras do repositório

## Regra principal: aqui só entram builds prontos dos jogos

- **O desenvolvimento dos jogos e dos livros é feito em `~/Dev/hunter-play-read` (repositório privado).**
- Neste repositório (público) ficam apenas as **versões build completas** dos jogos (Last Torch, Yara RPG, Wild Push & Smash…),
  prontas para rodar. Nada de `_library`, `marketing`, `_sandbox`, `_tests`, `art_reference`, `blender`, docs internos,
  scripts de build ou ferramentas de desenvolvimento.
- Os builds chegam por `ruby script/publish_to_yara.rb` (no hunter-play-read); cada pasta publicada tem o arquivo `.published-from-hunter-play-read`.
- O yara só mostra jogos do mundo Yara (Last Torch, com build próprio desde 08/12/2026 — antes pelo GamePix —, e yara-rpg). Outros jogos ficam na Hunter Play & Read; o hub de mini games tem um aviso levando para lá.
- Nunca editar o código de um jogo aqui. A correção é feita no hunter-play-read, que gera o build e o build é copiado para cá.
- Este site é o universo da história (livro, personagens, mundo) e divulga a Hunter Play & Read
  (`_includes/hpr-banner.html`, `_includes/hpr-moving.html`).

- **A leitura dos capítulos também acontece só no HPR** (`hunterplayread.com/stories/yara-book-1/`). As páginas de capítulo daqui (`en|pt/books/book-1/chapters/*`) são só redirecionamentos; o texto vive em `hunter-play-read/_chapters/`. Capítulo novo: criar lá, nunca aqui.

Não fazer commit nem criar branch sem pedido explícito.
