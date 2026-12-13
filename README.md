![Breakaway — o camisa 28 escapa da defesa sob as luzes do estádio](assets/banner.jpg)

# Breakaway

Futebol americano em pixel art para navegador. Converta as descidas e marque o máximo de touchdowns antes de perder a posse.

## Jogar

**[Jogar Breakaway no GitHub Pages](https://luciocw.github.io/breakaway/)**

[Baixe o projeto em ZIP](https://github.com/luciocw/breakaway/archive/refs/heads/main.zip), extraia a pasta e abra `index.html` no navegador. No celular, use a tela na vertical.

O camisa 28 avança sozinho. Você controla os cortes. Quando aparecerem as marcas vermelhas nos pés dos defensores, eles já escolheram uma direção. Aproveite para escapar pelo espaço livre.

| Ação | Teclado | Tela sensível ao toque |
| --- | --- | --- |
| Iniciar ou jogar de novo | Espaço ou Enter | Toque no botão amarelo |
| Corte curto | Toque em ← ou → | Toque em uma seta |
| Movimento contínuo | Segure ← ou →, A ou D | Arraste no campo ou segure uma seta |
| Giro (spin) | Espaço durante a corrida | Toque no campo ou em Giro |
| Salto (hurdle) | ↑ ou W | Deslize para cima ou toque em Salto |
| Braço (stiff arm) | ↓ ou S | Deslize para baixo ou toque em Braço |
| Pausar e continuar | P ou Esc | Use o botão de pausa e depois Continuar |
| Personalizar antes ou depois da partida | Tab até Estilo e Enter | Toque em Estilo |

### Campanhas e descidas

Você começa na própria linha de 25 em **1st & 10**. A linha azul marca a posição da bola no início da jogada. Alcance a amarela em até quatro descidas. Continue correndo depois de cruzá-la. A próxima série começa onde o tackle acontecer.

- Um tackle atrás da linha azul aumenta a distância que falta. A posição da bola é contabilizada em jardas inteiras.
- Uma nova série a dez jardas ou menos da end zone é **Goal to Go**. Nesse caso, só o touchdown renova a posse, mesmo após uma perda de jardas.
- Se não alcançar a meta na quarta descida, a partida termina.
- Cada touchdown vale **7 pontos** e inicia outra campanha na própria linha de 25. O recorde conta touchdowns.

O placar mostra a posição da bola no início da descida. A sigla do time ou **ATA** indica o próprio campo. **ADV** indica o campo adversário. Por exemplo, **ADV 12** significa que faltam 12 jardas para o touchdown.

Para jogar com uma mão, arraste o dedo sobre o gramado para os dois lados. Um toque curto no campo aciona o giro. Para pausar, use o botão ⏸ no alto da tela. O jogo também pausa quando a página fica oculta.

### Dribles

- **Salto** — A seta azul avisa que o defensor vai mergulhar. Salte pouco antes do contato. Recarga de 1,5 s.
- **Giro** — Use contra um bote em diagonal ou de lado. Um tackle frontal ainda pode derrubar o corredor. Recarga de 3 s.
- **Braço** — Estenda o braço para o lado do adversário mais próximo quando ele chegar ao seu ombro. Recarga de 1,75 s.

Cada drible pode vencer um único contato. A recarga aparece no botão e é zerada na próxima corrida. Um defensor ultrapassado que permaneceu de pé pode perseguir o RB e alcançá-lo durante um drible. O corredor mantém a velocidade de avanço.

### Formação e bloqueios

Cada jogada tem **11 contra 11**. Você controla o running back #28 a partir da entrega da bola, cinco jardas atrás da linha ofensiva. A faixa azul marca a linha de scrimmage. O ataque usa um quarterback, um running back, cinco jogadores de linha, um tight end e três recebedores.

A linha ofensiva abre espaços por dentro. Se tentar contornar o bloqueio muito por fora, o defensive end pode se soltar e derrubar o corredor.

A formação aparece no alto do campo. A defesa alterna 4–3 e 3–4 nas aberturas de campanha, recua em Dime nas descidas longas e pressiona em descidas curtas. Em Goal to Go ou 4ª para até duas jardas, ela fecha a linha com Goal Line. Nenhum defensor novo entra durante a corrida.

| Defesa | Linha | Linebackers | Secundária |
| --- | ---: | ---: | ---: |
| 4–3 | 4 | 3 | 4 |
| 3–4 | 3 | 4 | 4 |
| Nickel | 4 | 2 | 5 |
| Dime | 4 | 1 | 6 |
| Goal Line | 5 | 3 | 3 |

Conforme você pontua, a linha cede menos terreno, os linebackers fecham os espaços preferidos e os defensores esperam mais para escolher o lado do bote. A pressão aumenta até o oitavo TD.

Depois do primeiro TD, um defensor de cada grupo em cobertura tenta antecipar o corte. Ele observa o deslocamento lateral e os lados por onde você escapou nessa partida. Os outros fecham espaços. O triângulo nos pés identifica quem está na perseguição. Essa memória é zerada quando você joga de novo.

## Personalizar

Em **Estilo**, escolha o uniforme, o estádio inicial e o clima. Use **Salvar** para confirmar. O navegador guarda as escolhas e o recorde local quando o armazenamento está disponível.

- **Uniforme** — Selecione um dos 32 times de torcida ou escolha **Cores do jogo** para usar Aço, Fogo, Rubi ou Violeta. Todo o ataque usa o uniforme escolhido. A defesa pode vestir vermelho para contrastar com o ataque.
- **Estádio** — A cada touchdown o jogo troca de estádio. Desmarque essa opção para permanecer no mesmo campo.
- **Clima** — Em Auto, Ponte de Aço tem céu limpo, Porto Neon tem chuva e Pico Norte tem neve. Escolha um clima fixo para usá-lo em qualquer estádio. O clima muda apenas o visual.

### Abrir com as cores de um time

Um link como `index.html?team=PIT` inicia o jogo em preto e amarelo. O parâmetro `favorite_franchise` também é aceito. O jogo reconhece siglas de duas ou três letras, como `GB`, `BUF` e `SF`. A primeira sigla válida tem prioridade, começando por `team`. Sem uma sigla válida, o jogo usa a escolha local ou o uniforme Aço.

A seleção do link só substitui a preferência salva se você confirmar em **Estilo**. O Breakaway não consulta perfis ou sessões. O site de origem pode montar o link com a sigla, sem incluir identificadores de usuário ou credenciais.

## Desenvolvimento

O jogo usa JavaScript, Canvas 2D e Web Audio. A simulação avança em passos de 1/60 de segundo. A tela de 288 × 432 pixels se ajusta à janela. O navegador desenha os jogadores e os cenários localmente. O banner é exclusivo do README.

Com Node.js 20 ou mais recente, execute os testes e gere uma cópia portátil.

```sh
node --test tests/*.test.cjs
node scripts/standalone.mjs
```

O segundo comando cria `dist/Breakaway.html` com a fonte, os estilos e os scripts embutidos. A geração falha se o arquivo atingir 1.000.000 de bytes antes da compressão. Nenhum pacote adicional é necessário.

| Arquivo | Função |
| --- | --- |
| [index.html](index.html) e [src/style.css](src/style.css) | Campo, placar, menus e controles |
| [src/game.js](src/game.js) | Movimento, defesa, colisões e pontuação |
| [src/render.js](src/render.js) | Campo, torcida, clima e animações |
| [src/stadiums.js](src/stadiums.js) | Panoramas e paletas dos estádios |
| [src/kits.js](src/kits.js) | Cores dos uniformes e siglas de times |
| [src/customize.js](src/customize.js) | Escolhas visuais e armazenamento local |
| [src/main.js](src/main.js) | Entradas, som, pausa e recorde local |
| [tests/](tests/) | Regras da partida, defesa, uniformes e links |
| [scripts/standalone.mjs](scripts/standalone.mjs) | Geração do HTML portátil |

A fonte Teko é distribuída sob a [SIL Open Font License 1.1](assets/OFL.txt).

## Publicação

A cada envio para a `main`, o [fluxo do GitHub Pages](.github/workflows/pages.yml) executa os testes e gera o HTML portátil. Se as verificações passarem, publica apenas esse arquivo como `index.html`. O repositório usa GitHub Actions como fonte do Pages.
