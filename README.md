# O Subsolo

Clube de música eletrônica do [OASIS](https://oasis-darwimmusic.vercel.app/), com concepção e direção criativa de **Victor**. A sala abre pelo cofre de Eventos na estação. Este repositório também funciona sozinho.

São seis faixas em 30 min 30 s de show, 157 cenas de luz e 129 personagens, incluindo o DJ. A grade de 3.977 batidas conduz o telão, os refletores, os lasers, os 20 aros e o globo.

**Atenção às luzes intermitentes.** O botão acima do cofre permite desligar o estrobo antes de entrar.

## Abrir

Abra `index.html` no Chrome ou Edge com WebGL 2. Para ouvir com análise de frequências e som espacial, use HTTP na raiz deste clone.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Acesse [a entrada local](http://127.0.0.1:8000/). As músicas, o motor e a cena estão no clone. Ao abrir direto pelo disco, o navegador usa a saída de áudio nativa e as luzes seguem a partitura de cada faixa.

| Controle | Ação |
| --- | --- |
| E ou botão do cofre | Abrir a porta e atravessar o túnel |
| WASD ou controle de toque | Explorar a pista |
| Arraste ou setas laterais | Olhar ao redor |
| 1 a 6 ou botões laterais da mesa | Trocar a música |
| E ou botão central | Pausar e continuar |
| Barra de tempo | Buscar uma cena, inclusive em pausa |
| Esc ou botão de retorno | Voltar ao cofre |

## Repertório

1. Sinal de Fuga
2. Pulso de Sal
3. Concreto Azul
4. Hora Magnética
5. Área Restrita
6. Nitrogênio

## Desenvolvimento

A edição S01 preserva o show da P2.12. A página independente usa `src/base.js` e `src/visita.js`. O OASIS posiciona o mesmo cofre e a mesma pista na sua própria cena. O ponto de integração é `acessoShow`, com orientação, som, guia e retorno.

- `src/cofre.js`, `src/metal.js` e `src/subsolo.js` cuidam da entrada, do áudio e da travessia.
- `src/club.js` e `src/publico.js` montam o palco e a plateia.
- `faixas.js`, `musica/`, `src/partitura.js`, `src/grades.js`, `src/festival.js` e `src/regencia.js` sincronizam o repertório.
- `src/cues-luz.js`, `src/luz.js`, `src/cinetica.js`, `src/paineis.js` e `src/efeitos.js` executam as cenas.

Execute `node scripts/verificar-festival.mjs` com Node.js 22 ou posterior para verificar o repertório, a luz, a retomada do áudio e o elenco. O teste percorre a partitura a 60 amostras por segundo. A execução 3D requer um navegador.

[Créditos e licenças](CREDITOS.md)
