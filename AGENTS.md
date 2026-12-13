# Organização do Breakaway

Mantenha o repositório organizado a cada alteração. Siga a estrutura existente e crie novas pastas quando houver uma responsabilidade distinta.

- Reserve a raiz para a entrada do jogo, a documentação principal e as configurações do projeto.
- Separe em `src/` as regras do jogo, a renderização, os controles e os estilos. Mantenha a simulação independente do navegador para facilitar os testes.
- Guarde recursos usados pelo projeto em `assets/`, com as respectivas licenças. Evite carregar no jogo imagens destinadas ao README.
- Coloque testes em `tests/` e ferramentas de desenvolvimento em `scripts/`. Gere o HTML portátil em `dist/`.
- Use nomes descritivos e o histórico do Git para acompanhar versões. Deixe fora dos commits as cópias de trabalho, gravações de teste, dependências instaladas e arquivos gerados.

## Antes de entregar

1. Atualize o README em português quando mudarem as regras, os controles, a estrutura ou os comandos.
2. Para mudanças no jogo, execute `node --test tests/game.test.cjs` e `node scripts/standalone.mjs`. Se alterar a interface ou os controles, confira a experiência no navegador com teclado e toque.
3. Revise `git status --short` e o conteúdo de cada commit. Inclua apenas arquivos da tarefa e preserve alterações de outras pessoas.
