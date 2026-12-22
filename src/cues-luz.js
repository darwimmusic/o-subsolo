'use strict'
// Camada de direção de luz sobre as seis partituras da estação.
// Um registro por cena, na ordem de partituras[tema].cenas. A grade original segue como relógio.
// Período = batidas por volta. Respiro = batidas de fade para o escuro antes da próxima entrada.
// Dimmers e prisma de 0 a 1. Zoom de fechado a aberto. O pixel aqui programa o nível, sem disparar estrobo.
// O áudio foi examinado nos graves, médios e agudos em quatro janelas por cena para distribuir os grupos.
const roteiroLuz=(()=>{
 function cena(nome,desenho,ritmo,periodo,wash,ribalta,pixel,prisma,laser,zoom,respiro,recorte){
  return Object.freeze({nome,desenho,ritmo,periodo,wash,ribalta,pixel,prisma,laser,zoom,respiro,recorte})
 }
 const quadros=[
  [
   // Sinal de Fuga · Os pares destravam o cofre do centro às pontas.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Fechadura',              'tesoura',   'espelho',     8, .56, .64, .72, .43, .68, .29,    0, 'iris'),
   cena('Pulso azul',             'leque',     'dupla',       8, .48, .45, .57, .25, .63, .48,    0, 'traco'),
   cena('Contraluz',              'cortina',   'centro',      8, .32, .23, .36, .11, .25, .27,    0, 'traco'),
   cena('Aço',                    'tesoura',   'par',         4, .35, .38, .57, .15, .36, .18,    0, 'facas'),
   cena('Viga a viga',            'tunel',     'degrau',      8, .34, .39, .42, .21, .23, .21,    0, 'traco'),
   cena('Abrir laterais',         'asa',       'espelho',      8, .46, .29, .21, .08, .20, .38,    0, 'aberto'),
   cena('Aceleração',             'coroa',     'dupla',        4, .32, .46, .59, .21, .32, .20,    0, 'facas'),
   cena('Convergência',           'centro',    'centro',       2, .11, .36, .81, .38, .60, .04,  1.5, 'iris'),
   cena('Primeiro impacto',       'leque',     'pulso',        8, .78, .91, .54, .82, .70, .87,    0, 'aberto'),
   cena('Chamada',                'asa',       'dupla',        4, .24, .83, .31,   0, .14, .23,    0, 'traco'),
   cena('Resposta',               'tesoura',   'contratempo',  4, .61, .14, .76, .33, .80, .65,    0, 'facas'),
   cena('Espelho',                'arco',      'espelho',      8, .19, .08, .62,   0, .46, .44,   .5, 'iris'),
   cena('Vórtice',                'coroa',     'onda',         4, .37, .66, .51, .81, .39, .36,    0, 'flor'),
   cena('Descompressão',          'varredura', 'onda',        16, .58, .14, .27,   0, .17, .76,   .5, 'aberto'),
   // A suspensão tira os feixes. O agudo mantém o movimento até o grave de Grade.
   cena('Suspensão',              'cortina',   'sustenta',    16, .11,   0, .05,   0,   0, .59,    0, 'traco'),
   cena('Gravidade zero',         'centro',    'sustenta',    32,   0,   0,   0,   0,   0, .01,    0, 'iris'),
   cena('Voz distante',           'arco',      'centro',      16, .14,   0, .08,   0,   0, .24,    0, 'flor'),
   cena('Respiração',             'asa',       'onda',        16, .26, .09, .04,   0,   0, .69,    0, 'aberto'),
   cena('Retorno do grave',       'coluna',    'par',          8, .17, .32, .43,   0, .15, .19,    0, 'traco'),
   cena('Horizonte',              'leque',     'espelho',      8, .32, .09, .56, .09, .60, .36,   .5, 'facas'),
   cena('Grade',                  'tunel',     'degrau',       4, .18, .72, .38,   0, .92, .13,    0, 'traco'),
   cena('Tensão',                 'tesoura',   'dupla',        4, .35, .43, .67, .18, .58, .25,    0, 'facas'),
   cena('Espiral',                'coroa',     'onda',         4, .26, .32, .73, .56, .53, .39,    0, 'flor'),
   cena('Fechar o íris',          'centro',    'centro',       2, .06, .18, .83,   0, .90, .01,    2, 'iris'),
   // Abertura total devolve o piso e o teto juntos. A faísca fica livre no contraluz.
   cena('Abertura total',         'asa',       'pulso',        8, .92, .95, .45, .88, .61,   1,    0, 'aberto'),
   cena('Maré',                   'arco',      'onda',         8, .59, .18, .32, .11, .46, .83,    0, 'flor'),
   cena('Cruzamento',             'tesoura',   'par',          4, .32, .44, .58, .56, .86, .27,    0, 'facas'),
   cena('Atravessar',             'varredura', 'degrau',       8, .24, .33, .65,   0, .74, .21,   .5, 'traco'),
   cena('Eclipse',                'centro',    'sustenta',    16, .07,   0, .04,   0, .24, .02,    0, 'iris'),
   cena('Retomada',               'leque',     'centro',       4, .26, .19, .47, .14, .57, .30,    1, 'facas'),
   cena('Chuva de fogo',          'cortina',   'onda',         8, .19, .36, .22, .61, .29, .16,    0, 'traco'),
   cena('Passarela',              'tunel',     'dupla',        4, .44, .78, .29,   0, .17, .22,    0, 'facas'),
   cena('Coroa',                  'coroa',     'espelho',      8, .57, .16, .31, .66, .24, .65,    0, 'flor'),
   cena('Ruptura',                'centro',    'degrau',       4, .13, .07, .67,   0, .69, .06,    1, 'iris'),
   cena('Fuga',                   'tesoura',   'pulso',        4, .69, .87, .74, .57, .84, .64,    0, 'facas'),
   cena('Órbita',                 'coroa',     'onda',         8, .42, .28, .53, .46, .61, .37,    0, 'flor'),
   cena('Última volta',           'leque',     'espelho',      4, .62, .79, .39, .66, .59, .85,    0, 'aberto'),
   // O corte é seco, sem antecipar o apagão com fade.
   cena('Corte seco',             'centro',    'sustenta',    16,   0,   0,   0,   0,   0,   0,    0, 'iris'),
   cena('Poeira de luz',          'coluna',    'onda',        16, .07,   0, .14,   0,   0, .11,    0, 'traco'),
   cena('Eco',                    'arco',      'espelho',      8, .19, .11, .24,   0,   0, .33,    0, 'flor'),
   cena('Última subida',          'asa',       'degrau',       4, .29, .35, .53,   0, .46, .19,    1, 'iris'),
   cena('Reentrada',              'leque',     'onda',         8, .49, .28, .65, .47, .72, .84,    0, 'aberto'),
   cena('Saída do DJ',            'varredura', 'par',          8, .35, .38, .27,   0, .17, .45,    0, 'facas'),
   cena('Baixar cortina',         'cortina',   'espelho',     16, .18, .06, .09,   0,   0, .36,    0, 'traco'),
   cena('Luz piloto',             'centro',    'sustenta',    32, .04,   0,   0,   0,   0, .03,    0, 'iris'),
  ],
  [
   // Pulso de Sal · Onda larga em cima, contratempos de conga na ribalta.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Baixa-mar',              'arco',      'onda',        8, .53, .44, .52, .32, .39, .78,    0, 'aberto'),
   cena('Tambores',               'coluna',    'dupla',        8, .21, .47, .29,   0,   0, .29,    0, 'traco'),
   cena('Primeira onda',          'leque',     'onda',         8, .52, .67, .26, .11, .13, .81,    0, 'aberto'),
   cena('Resposta das congas',    'asa',       'contratempo',  4, .32, .29, .68,   0, .51, .38,  .75, 'facas'),
   cena('Quebra-mar',             'arco',      'centro',       8, .68, .79, .38, .42, .31, .96,    0, 'flor'),
   cena('Areia',                  'cortina',   'onda',        16, .23,   0, .38,   0,   0, .54,    0, 'traco'),
   cena('Sol de cobre',           'coroa',     'dupla',        8, .57, .77, .32, .39, .17, .72,    0, 'flor'),
   cena('Reflexo',                'varredura', 'contratempo',  4, .43, .09, .76,   0, .57, .42,   .5, 'traco'),
   // A maré recua, o centro afunila e Onda cheia reabre a pista.
   cena('Vazante',                'centro',    'sustenta',    16, .08,   0,   0,   0,   0, .08,    0, 'iris'),
   cena('Névoa salgada',          'arco',      'espelho',     32, .34, .05, .09,   0,   0, .87,    0, 'aberto'),
   cena('Maré crescente',         'leque',     'onda',        16, .49, .16, .38,   0, .31, .58,    0, 'traco'),
   cena('Ressaca',                'centro',    'dupla',        4, .19, .36, .72, .12, .74, .04,  1.5, 'iris'),
   cena('Onda cheia',             'asa',       'pulso',        8, .79, .84, .48, .63, .54, .99,    0, 'aberto'),
   cena('Estilhaços',             'coroa',     'par',          4, .39, .32, .69, .77, .43, .34,    0, 'flor'),
   cena('Tamborim',               'tesoura',   'contratempo',  4, .28, .53, .86,   0, .74, .18,    0, 'facas'),
   cena('Coral',                  'cortina',   'dupla',        8, .52, .66, .23, .28,   0, .58,    0, 'traco'),
   cena('Farol',                  'varredura', 'centro',       8, .34, .19, .51, .18, .67, .11,    1, 'iris'),
   // O último leque aquece o wash e retrai o laser para mostrar as faíscas.
   cena('Pôr do sol',             'leque',     'espelho',      8, .91, .48, .31, .60, .38,   1,    0, 'aberto'),
   cena('Espuma',                 'arco',      'onda',        16, .57, .29, .34, .27, .24, .82,    0, 'flor'),
   cena('Retorno à costa',        'cortina',   'onda',        16, .24, .13, .07,   0,   0, .64,    0, 'traco'),
   cena('Sal',                    'centro',    'sustenta',    16, .03,   0,   0,   0,   0, .09,  .75, 'iris'),
  ],
  [
   // Concreto Azul · Linhas de profundidade e planos ortogonais, como o túnel de LED.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Acesso',                 'tunel',     'degrau',      8, .39, .33, .61, .26, .61, .19,    0, 'traco'),
   cena('Primeira laje',          'coluna',    'degrau',      16, .18, .19, .37,   0, .17, .14,    0, 'facas'),
   cena('Galeria',                'tunel',     'espelho',     16, .39, .28, .41, .09, .46, .26,    0, 'traco'),
   cena('Portas',                 'centro',    'par',          4, .13, .19, .77,   0, .63, .04,    1, 'iris'),
   cena('Parede de som',          'cortina',   'degrau',       8, .38, .72, .58, .68, .73, .59,    0, 'facas'),
   cena('Nicho',                  'tesoura',   'contratempo',  4, .18, .29, .79,   0, .59, .13,   .5, 'traco'),
   cena('Parede cega',            'coluna',    'sustenta',    16, .04,   0, .09,   0,   0, .07,    0, 'facas'),
   cena('Reverberação',           'arco',      'onda',        16, .19,   0, .32,   0,   0, .39,    0, 'iris'),
   cena('Vãos de luz',            'tunel',     'dupla',        8, .23, .34, .64,   0, .29, .26,    0, 'traco'),
   // Pórtico concentra os agudos nos pixels. Pressão passa o peso à base do palco.
   cena('Pórtico',                'centro',    'degrau',       4, .16, .26, .86, .08, .83, .03,  1.5, 'facas'),
   cena('Pressão',                'coluna',    'pulso',        8, .73, .88, .11, .26, .48, .80,    0, 'aberto'),
   cena('Subnível',               'tunel',     'centro',      16, .28, .19, .47,   0, .79, .11,    0, 'traco'),
   cena('Poço de luz',            'centro',    'sustenta',    32, .08,   0, .03,   0,   0, .05,    0, 'iris'),
   cena('Refração',               'tesoura',   'espelho',     16, .28, .12, .28, .43,   0, .21,    0, 'facas'),
   // Fissura tem só oito batidas. Quatro passadas curtas até o vapor de Deslocamento.
   cena('Fissura',                'cortina',   'par',          2, .07, .39, .79,   0, .88, .06,   .5, 'traco'),
   cena('Deslocamento',           'tunel',     'degrau',       8, .38, .61, .53, .48, .82, .34,    0, 'facas'),
   cena('Atrito',                 'coluna',    'dupla',        4, .17, .27, .81, .07, .44, .12,   .5, 'traco'),
   cena('Câmara',                 'centro',    'pulso',        8, .36, .63, .21,   0, .50, .05,    1, 'iris'),
   cena('Céu aberto',             'leque',     'centro',      16, .86, .72, .46, .78, .67, .97,    0, 'aberto'),
   cena('Reflexo azul',           'tunel',     'espelho',      8, .31, .19, .51, .17, .39, .18,    0, 'facas'),
   cena('Vazio',                  'cortina',   'sustenta',    32, .06,   0, .03,   0,   0, .06,    1, 'traco'),
  ],
  [
   // Hora Magnética · Polos espelhados, órbitas e abertura de zoom em arcos.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Partícula',              'coroa',     'espelho',     8, .41, .34, .56, .38, .57, .39,    0, 'iris'),
   cena('Polarização',            'coroa',     'onda',        32, .17, .05, .24,   0,   0, .27,    0, 'flor'),
   cena('Polo sul',               'arco',      'espelho',     16, .28, .08, .53,   0, .18, .48,    0, 'traco'),
   cena('Polo norte',             'asa',       'dupla',        8, .43, .55, .26, .09, .38, .63,    0, 'facas'),
   cena('Ressonância',            'coroa',     'centro',       8, .53, .27, .49, .41, .43, .78,    0, 'flor'),
   cena('Arpejo',                 'leque',     'degrau',       4, .34, .19, .76, .15, .69, .26,    1, 'iris'),
   cena('Colisão',                'tesoura',   'pulso',        8, .66, .84, .48, .86, .64, .68,    0, 'aberto'),
   cena('Órbitas',                'coroa',     'onda',        16, .48, .11, .68, .45, .73, .33,    0, 'flor'),
   cena('Tração',                 'centro',    'espelho',      8, .22, .32, .54, .18, .35, .12,    0, 'iris'),
   cena('Recuo',                  'arco',      'onda',        16, .55, .17, .21, .11, .37, .88,   .5, 'aberto'),
   // Uma pausa no movimento antes de inverter o campo e combinar os efeitos.
   cena('Suspender',              'coluna',    'sustenta',    32, .05,   0, .07,   0,   0, .12,    0, 'traco'),
   cena('Silêncio dourado',       'coroa',     'sustenta',    32, .24,   0,   0,   0,   0, .92,    0, 'flor'),
   cena('Ímãs',                   'asa',       'espelho',      8, .39, .17, .52, .08, .58, .31,    0, 'facas'),
   cena('Campo crítico',          'centro',    'dupla',        4, .18, .33, .74, .11, .82, .05,    2, 'iris'),
   cena('Inversão',               'coroa',     'pulso',        8, .85, .81, .43, .94, .58, .88,    0, 'flor'),
   cena('Espectro',               'varredura', 'par',          8, .46, .29, .59, .37, .69, .41,    0, 'traco'),
   cena('Pulsar',                 'arco',      'contratempo',  4, .37, .54, .67,   0, .36, .54,   .5, 'iris'),
   cena('Fusão',                  'tesoura',   'centro',       8, .54, .43, .26, .76, .61, .38,    0, 'facas'),
   cena('Decomposição',           'cortina',   'degrau',      16, .26, .11, .46, .14, .24, .35,    0, 'traco'),
   cena('Atração',                'centro',    'espelho',      4, .29, .64, .44,   0, .75, .05,    1, 'iris'),
   // Aurora projeta a maior abertura. Os anéis voltam em pares na cena seguinte.
   cena('Aurora',                 'asa',       'onda',        16, .94, .65, .47, .58, .72,   1,    0, 'aberto'),
   cena('Anéis',                  'coroa',     'par',          8, .55, .67, .48, .46, .44, .67,    0, 'flor'),
   cena('Luz distante',           'arco',      'onda',        16, .37, .08, .23,   0, .11, .81,    0, 'aberto'),
   cena('Decaimento',             'centro',    'sustenta',    16, .11,   0,   0,   0,   0, .11,    0, 'iris'),
   cena('Retirada',               'coluna',    'espelho',     16, .22, .28, .16,   0,   0, .32,    0, 'traco'),
   cena('Desligamento',           'coroa',     'sustenta',    32, .05,   0,   0,   0,   0, .17,  1.5, 'iris'),
  ],
  [
   // Área Restrita · Duas metades em oposição. Ataques secos no grave e resposta deslocada.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Credencial',             'coluna',    'par',         4, .44, .54, .71, .22, .68, .17,    0, 'traco'),
   cena('Dupla trava',            'tesoura',   'dupla',        4, .27, .31, .66,   0, .28, .17,   .5, 'facas'),
   cena('Permissão',              'asa',       'contratempo',  4, .34, .78, .33,   0, .53, .39,    0, 'traco'),
   cena('Fechamento',             'centro',    'espelho',      4, .19, .46, .56,   0, .71, .02,  .75, 'iris'),
   cena('Disparo',                'tesoura',   'par',          2, .27, .42, .82, .64, .58, .21,    0, 'facas'),
   cena('Perímetro',              'tunel',     'dupla',        8, .41, .74, .49, .13, .54, .31,    0, 'traco'),
   cena('Alarme',                 'varredura', 'contratempo',  4, .19, .37, .81,   0, .47, .21,   .5, 'facas'),
   // O corte deixa o painel isolado. Sobrecarga devolve a leitura de cada célula.
   cena('Corte de energia',       'coluna',    'sustenta',    16,   0,   0,   0,   0,   0, .03,    0, 'traco'),
   cena('Câmera lenta',           'centro',    'sustenta',    32, .09, .05, .03,   0,   0, .12,    0, 'iris'),
   cena('Sobrecarga',             'cortina',   'degrau',       2, .13, .21, .86,   0, .72, .05,    1, 'facas'),
   cena('Porta rompida',          'asa',       'pulso',        4, .67, .89, .61, .76, .83, .72,    0, 'aberto'),
   cena('Curto',                  'coluna',    'par',          4, .24, .63, .33,   0, .28, .11,    0, 'traco'),
   cena('Rede',                   'tesoura',   'contratempo',  4, .19, .18, .78,   0, .79, .19,   .5, 'facas'),
   cena('Contrabando',            'tunel',     'dupla',        8, .52, .77, .36, .29, .54, .48,    0, 'traco'),
   // Em Cerco a trama aguda dá lugar ao corpo do som e à frente de palco.
   cena('Cerco',                  'centro',    'centro',       8, .27, .49, .12,   0, .42, .04,    1, 'iris'),
   cena('Saída de emergência',    'leque',     'espelho',      8, .55, .31, .44, .64, .48, .81,    0, 'aberto'),
   cena('Fronteira',              'coluna',    'par',          4, .18, .72, .37,   0, .49, .23,    0, 'facas'),
   cena('Retorno',                'tesoura',   'espelho',     16, .13, .11, .42,   0, .18, .10,    0, 'traco'),
   cena('Trancado',               'centro',    'sustenta',    32, .06, .05,   0,   0,   0, .02,    1, 'iris'),
  ],
  [
   // Nitrogênio · Tubos, bolhas e pulsos de pressão entre os jatos de vapor.
   //   Cena                      Desenho      Ritmo          B  Wash Riba  Pix Pris  Las Zoom  Resp  Recorte
   cena('Válvula',                'asa',       'onda',        8, .58, .36, .54, .41, .52, .27,    0, 'traco'),
   cena('Primeira bolha',         'coroa',     'onda',         8, .21, .11, .49, .13, .22, .36,    0, 'flor'),
   cena('Pressurizar',            'centro',    'dupla',        4, .17, .19, .65,   0, .47, .11,   .5, 'iris'),
   cena('Tubulação',              'tunel',     'degrau',       8, .27, .76, .23,   0, .41, .26,    0, 'traco'),
   cena('Fuga de gás',            'varredura', 'par',          8, .41, .39, .52, .17, .24, .53,    0, 'facas'),
   cena('Condensação',            'cortina',   'sustenta',    16, .09, .07, .04,   0,   0, .48,    0, 'traco'),
   cena('Aquecimento',            'centro',    'pulso',        4, .24, .67, .31,   0, .71, .06, 1.25, 'iris'),
   cena('Ebulir',                 'coroa',     'centro',       4, .67, .72, .59, .81, .61, .78,    0, 'flor'),
   cena('Reação',                 'tesoura',   'onda',         8, .29, .15, .62, .26, .79, .27,    0, 'facas'),
   cena('Combustão',              'coluna',    'dupla',        4, .33, .68, .39, .14, .36, .19,    0, 'traco'),
   cena('Propagação',             'varredura', 'contratempo',  4, .19, .29, .72,   0, .68, .39,    0, 'facas'),
   // Circuito alivia a base. Íons faz a troca dos agudos pela ribalta.
   cena('Circuito',               'coroa',     'onda',         8, .43, .16, .61, .39, .72, .74,   .5, 'flor'),
   cena('Íons',                   'centro',    'degrau',       4, .29, .61, .43,   0, .77, .09,    1, 'iris'),
   cena('Desvio',                 'asa',       'par',          4, .58, .49, .32, .52, .64, .61,    0, 'traco'),
   // Depois de congelar a cena, o centro comprime até o segundo jato duplo.
   cena('Congelar',               'cortina',   'sustenta',    16, .09,   0,   0,   0,   0, .18,    0, 'facas'),
   cena('Respirar',               'arco',      'espelho',     16, .24,   0, .22,   0,   0, .69,    0, 'flor'),
   cena('Ponto crítico',          'centro',    'dupla',        2, .12, .67, .61,   0, .86, .02,    1, 'iris'),
   cena('Evaporação',             'leque',     'centro',       8, .77, .83, .43, .73, .59, .92,    0, 'aberto'),
   cena('Plasma',                 'coroa',     'onda',         8, .56, .62, .47, .42, .64, .49,    0, 'flor'),
   cena('Faísca',                 'tesoura',   'contratempo',  4, .23, .33, .72,   0, .41, .15,    0, 'facas'),
   cena('Contagem',               'centro',    'degrau',       4, .17, .54, .79,   0, .76, .04,  1.5, 'iris'),
   // O último impacto abre as asas, a chuva desce e a válvula fecha.
   cena('Ignição final',          'asa',       'pulso',        4, .89, .78, .62, .91, .73, .97,    0, 'aberto'),
   cena('Chuva fria',             'cortina',   'onda',         8, .43, .59, .31, .13, .24, .64,    0, 'traco'),
   cena('Ventilação',             'tunel',     'espelho',     16, .18, .28, .08,   0,   0, .27,    0, 'facas'),
   cena('Fim do ciclo',           'centro',    'sustenta',    16,   0,   0,   0,   0,   0, .01,    0, 'iris'),
  ],
 ]
 // A consulta só indexa registros congelados. Nenhum relógio, sorteio ou objeto novo por quadro.
 return (tema,i)=>quadros[tema][i]
})()
