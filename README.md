# Melbelle no Jardim

Um joguinho 3D de cubinhos que desenvolvi para as minhas sobrinhas.

![Duas meninas no jardim com um gatinho, um unicórnio, uma panda, uma ursinha bailarina e uma boneca](public/capa.png)

| Jardim | Desafio | Desenhos | Pintura |
|---|---|---|---|
| ![Menina com um buquê na mão, no meio das flores e das borboletas](docs/jardim.png) | ![Desafio de colher só rosas vermelhas, com três corações](docs/desafio.png) | ![Nove desenhos pra escolher, alguns já coloridos](docs/galeria.png) | ![Unicórnio pintado pela metade](docs/pintura.png) |

## O que o jogo faz

- **Passear:** escolhe uma das duas meninas e explora o jardim, com lago, patinhos, casinha, cogumelos e arco-íris. A outra vai junto.
- **Colher flores:** são 11 tipos, e cada flor colhida entra no buquê que ela leva na mão. Elas não acabam, então sempre dá pra bater o recorde.
- **Desafios:** pegar só as rosas vermelhas, juntar dois tipos de flor ou correr contra o relógio.
- **Trocar a roupa:** dá pra pintar os vestidos da cor que quiser.
- **Pintar por número:** são 9 desenhos grandes, com zoom, pra pintar quadradinho por quadradinho.
- **Dar vida aos desenhos:** o que ela termina de pintar aparece no jardim. O gatinho e o unicórnio vão atrás dela, a borboleta voa e os patins vão pro pé das meninas.

Tem um modo mais fácil pra menorzinha: sem números na pintura e sem perder nos desafios.

Funciona no celular, no tablet e no computador. Não tem anúncio, compra nem cadastro, e o progresso fica salvo só no aparelho.

## Rodar

```bash
pnpm install
pnpm dev
```

Abre em http://localhost:5198.

Os nomes nos botões são opcionais. Pra usar, crie um arquivo `.env.local`, com a menor primeiro:

```
VITE_GIRLS=Nome1,Nome2
```

## Como está organizado

| Pasta | O que tem |
|---|---|
| `src/game` | O jogo em si: câmera, controles, meninas, flores e placar |
| `src/world` | O mapa, as flores, as árvores e a casinha |
| `src/characters` | As bonecas e os patins, montados com cubinhos |
| `src/creatures` | Gatos, borboletas e amiguinhos que passeiam no jardim |
| `src/artworks` | Os desenhos pra pintar, cada um no seu arquivo |
| `src/paint` | A pintura por número |
| `src/challenge` | Os desafios |
| `src/ui` e `src/styles` | Ícones, cores e estilos |
| `src/core` | Cubinhos, som, cores e o que todo mundo usa |

Feito com TypeScript, Three.js e Vite.
