![Breakaway — o camisa 28 escapa da defesa sob as luzes do estádio](assets/banner.jpg)

# Breakaway

Futebol americano em pixel art para navegador. Desvie da defesa e marque o máximo de touchdowns antes do terceiro tackle.

## Jogar

[Baixe o projeto em ZIP](https://github.com/luciocw/breakaway/archive/refs/heads/main.zip), extraia a pasta e abra `index.html` no navegador. Você pode jogar offline, sem cadastro. No celular, use a tela na vertical.

O camisa 28 corre sozinho. Você controla os cortes. Observe os pés dos defensores azuis. Quando aparecerem as marcas vermelhas, eles já escolheram a direção e você pode escapar pelo outro lado.

| Ação | Teclado | Tela sensível ao toque |
| --- | --- | --- |
| Iniciar ou jogar de novo | Espaço ou Enter | Toque no botão amarelo |
| Corte curto | Toque em ← ou → | Toque em uma seta |
| Movimento contínuo | Segure ← ou →, A ou D | Arraste no campo ou segure uma seta |
| Pausar e continuar | P ou Esc | Use o botão de pausa e depois Continuar |

Cada touchdown soma um ponto. Você começa a 20 jardas da end zone. A partir do primeiro TD, são 30 jardas. A partir do quarto, são 40. O ritmo aumenta entre corridas e se mantém durante cada jogada, inclusive nos cortes. Um tackle custa uma vida. O placar continua até acabar a terceira vida.

O recorde fica no navegador quando o armazenamento local está disponível. O som começa desligado.

## Desenvolvimento

O jogo usa JavaScript, Canvas 2D e Web Audio. A simulação avança em passos de 1/60 de segundo. A tela de 288 × 400 pixels se ajusta à janela. O jogo desenha o campo e os jogadores localmente. O banner é exclusivo do README.

Com Node.js 20 ou mais recente, execute os testes e gere uma cópia portátil do jogo.

```sh
node --test tests/game.test.cjs
node scripts/standalone.mjs
```

O segundo comando cria `dist/Breakaway.html` com a fonte, os estilos e os scripts embutidos. Basta compartilhar esse arquivo. Nenhum pacote adicional é necessário.

| Arquivo | Função |
| --- | --- |
| [index.html](index.html) e [src/style.css](src/style.css) | Campo, placar e controles |
| [src/game.js](src/game.js) | Movimento, defesas, colisões e pontuação |
| [src/render.js](src/render.js) | Pixel art, câmera e animações |
| [src/main.js](src/main.js) | Entradas, som, pausa e recorde local |
| [tests/game.test.cjs](tests/game.test.cjs) | Regras, velocidade e caminhos para marcar TDs |
| [scripts/standalone.mjs](scripts/standalone.mjs) | Geração do HTML portátil |

A fonte Teko é distribuída sob a [SIL Open Font License 1.1](assets/OFL.txt).
