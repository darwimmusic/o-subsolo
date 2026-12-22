'use strict'
// Paletas de luz do Subsolo. As duas primeiras cores modelam o público, a terceira desenha o laser.
for(const rgb of [
 [0xffab3f,0x009a9f,0xffefb5],[0xfc512e,0x065f9a,0xf2ba51], // sal
 [0x4673ff,0x2431cf,0x81ffff],[0x14acff,0x5722cc,0xe6feff], // concreto
 [0xff4eb4,0x4328c8,0xffb370],[0xffc487,0x50209a,0xffdd9c], // campo
 [0xfa2142,0x2e1955,0xfc3f51],[0xff4b16,0x3f566b,0xf3feff], // área
 [0x80ee1b,0x054f84,0xc5ff4a],[0x05e6a2,0x270087,0x8fffce]  // ácido
])coresShow.push(rgb.map(hex=>new T.Color(hex)))
// LED, néon, feixes, laterais, laser, estrobo opcional, dança, fade, altura aparente da névoa.
const estadosDeLuz={
 entrada:[.78,.69,.75,.58,.54,.36,.89,.18,.42],
 espera:[.17,.12,.03,.11,0,0,.38,2.1,.89],
 linha:[.41,.29,.14,.27,0,0,.58,1.6,.68],
 acende:[.63,.53,.39,.56,.08,0,.77,.8,.41],
 chamada:[.86,.68,.85,.28,.28,.26,.82,.21,.36],
 resposta:[.86,.74,.28,.88,.51,.17,.83,.17,.31],
 cresce:[.89,.84,.78,.74,.67,.34,.92,.8,.53],
 dobra:[1.07,.98,.93,.86,.92,.52,1.08,.24,.48],
 queda:[.19,.097,.09,.16,0,0,.37,.09,.94],
 respiro:[.28,.19,.04,.31,.04,0,.41,2.4,1],
 varre:[.79,.57,.62,.67,.42,0,.76,.44,.47],
 rompe:[1.26,1.09,1.05,1.02,1.08,.86,1.16,0,.59],
 pico:[1.06,.95,.87,.67,.74,.46,1.08,.28,.33],
 final:[1.34,1.09,1.17,.99,1.18,.92,1.19,0,.61],
 eco:[.46,.37,.36,.23,.16,0,.61,1.7,.72],
 apaga:[.13,.12,.01,.08,0,0,.34,2,.76]
}
// Segundos de referência, nome do gesto, estado, paleta, geometria, disparo (V vapor, F faíscas).
// As entradas são ancoradas no tempo musical mais próximo de cada gravação.
const cadernos=[
 [
 [0,'Baixa-mar','entrada',7,0],[15,'Tambores','acende',7,1],[29,'Primeira onda','chamada',8,1],
 [45,'Resposta das congas','resposta',7,5],[62.48,'Quebra-mar','pico',8,2,'V'],[84.56,'Areia','linha',7,0],
 [93.4,'Sol de cobre','chamada',8,5],[109,'Reflexo','resposta',7,1],[124.36,'Vazante','queda',1,4],
 [139,'Névoa salgada','respiro',7,0],[155.36,'Maré crescente','cresce',7,1],[170.84,'Ressaca','dobra',8,3],
 [186.32,'Onda cheia','rompe',7,2,'VF'],[201.8,'Estilhaços','pico',8,5],[216,'Tamborim','resposta',7,1],
 [228.52,'Coral','chamada',8,0,'V'],[247,'Farol','cresce',8,3],[263.76,'Pôr do sol','final',7,2,'F'],
 [280,'Espuma','varre',8,0],[294,'Retorno à costa','eco',7,0],[302.4,'Sal','apaga',1,4]
 ],[
 [0,'Acesso','entrada',9,4],[15,'Primeira laje','acende',9,5],[30.32,'Galeria','varre',10,5],
 [52.72,'Portas','cresce',10,3],[61,'Parede de som','rompe',9,2,'V'],[76.76,'Nicho','resposta',10,1],
 [90.56,'Parede cega','queda',0,4],[100.76,'Reverberação','respiro',9,0],[120.88,'Vãos de luz','acende',10,5],
 [136,'Pórtico','dobra',9,3],[150.76,'Pressão','rompe',10,2,'VF'],[165.48,'Subnível','pico',9,1],
 [180.84,'Poço de luz','queda',9,4],[195,'Refração','linha',10,0],[207.04,'Fissura','dobra',10,3],
 [210.92,'Deslocamento','rompe',9,5,'V'],[232.68,'Atrito','chamada',10,1],[241,'Câmara','cresce',10,3],
 [256.08,'Céu aberto','final',9,2,'F'],[271.08,'Reflexo azul','varre',10,5],[286.16,'Vazio','apaga',9,4]
 ],[
 [0,'Partícula','entrada',11,4],[8.76,'Polarização','linha',11,0],[29.6,'Polo sul','acende',12,1],
 [44.36,'Polo norte','resposta',11,5],[58.32,'Ressonância','varre',11,2],[73.76,'Arpejo','cresce',12,3],
 [88,'Colisão','rompe',11,2,'V'],[103.08,'Órbitas','pico',12,5],[117.68,'Tração','chamada',11,1],
 [132.28,'Recuo','varre',12,0],[146.64,'Suspender','queda',4,4],[161.2,'Silêncio dourado','respiro',12,0],
 [176.12,'Ímãs','cresce',11,1],[190.64,'Campo crítico','dobra',12,3],[205.16,'Inversão','final',12,2,'VF'],
 [219.76,'Espectro','pico',11,5],[234,'Pulsar','resposta',12,1],[248.8,'Fusão','rompe',11,2,'F'],
 [263.24,'Decomposição','varre',12,0],[277.8,'Atração','dobra',11,3],[292.4,'Aurora','final',12,5,'VF'],
 [302.8,'Anéis','pico',11,2],[318,'Luz distante','varre',12,4],[328.68,'Decaimento','eco',11,0],
 [334.04,'Retirada','linha',12,0],[350.48,'Desligamento','apaga',4,4]
 ],[
 [0,'Credencial','entrada',13,1],[12.4,'Dupla trava','chamada',14,5],[28.48,'Permissão','resposta',13,1],
 [42.8,'Fechamento','cresce',14,3],[51.64,'Disparo','rompe',13,5,'F'],[56.92,'Perímetro','pico',14,1],
 [78.4,'Alarme','varre',13,0],[85.76,'Corte de energia','queda',14,4],[96,'Câmera lenta','respiro',13,4],
 [107.32,'Sobrecarga','dobra',14,3],[113.96,'Porta rompida','final',13,5,'VF'],[127.4,'Curto','chamada',14,1],
 [135.8,'Rede','resposta',13,5],[142.96,'Contrabando','pico',14,1,'V'],[157.04,'Cerco','cresce',13,3],
 [171.84,'Saída de emergência','rompe',14,5,'F'],[185.56,'Fronteira','varre',13,1],
 [207.36,'Retorno','eco',14,0],[214.36,'Trancado','apaga',13,4]
 ],[
 [0,'Válvula','entrada',16,4],[12.64,'Primeira bolha','acende',15,1],[28.32,'Pressurizar','chamada',16,5],
 [41.88,'Tubulação','resposta',15,1],[54.28,'Fuga de gás','varre',16,0,'V'],[62.36,'Condensação','queda',16,4],
 [76.1,'Aquecimento','dobra',15,3],[85.1,'Ebulir','rompe',15,2,'VF'],[98.2,'Reação','pico',16,5],
 [119.2,'Combustão','chamada',15,1],[140.88,'Propagação','resposta',16,5,'V'],[154.2,'Circuito','pico',15,2],
 [168.2,'Íons','cresce',16,3],[182.28,'Desvio','rompe',15,1,'F'],[192.76,'Congelar','queda',16,4],
 [203.2,'Respirar','respiro',16,0],[210.1,'Ponto crítico','dobra',15,3],[215.2,'Evaporação','final',15,2,'VF'],
 [224.28,'Plasma','pico',16,5],[238.32,'Faísca','chamada',15,1],[248.8,'Contagem','dobra',16,3],
 [262.84,'Ignição final','final',15,2,'VF'],[280.52,'Chuva fria','varre',16,0,'V'],
 [294.48,'Ventilação','eco',16,0],[301.52,'Fim do ciclo','apaga',0,4]
 ]
]

function montarPartitura(dados,i){
 const {beats:batidas,duration:duracao}=dados
 const entradas=[],cenas=[],acentos=[],efeitos=[],gelo=[]
 for(const [ref,nome,estado,paleta,modo,fx=''] of cadernos[i]){
  let k=posicaoNaGrade(batidas,ref)
  if(k+1<batidas.length&&batidas[k+1]-ref<ref-batidas[k])k++
  const linha=estadosDeLuz[estado]
  entradas.push(ref?batidas[k]:0)
  cenas.push([nome,paleta,modo,...linha.slice(0,8)])
  gelo.push(linha[8])
  if(fx)efeitos.push([batidas[k],fx])
  if(linha[5]>0){
   for(let n of estado==='entrada'?[0,4,8,12,16,20,24,28]:linha[5]>.7?[0,2,4,8,10,12]:[0,4,8])
    if(k+n<batidas.length)acentos.push(batidas[k+n])
  }
 }
 return {batidas,duracao,entradas,cenas,acentos:[...new Set(acentos)].sort((a,b)=>a-b),efeitos,gelo,tema:i+1}
}
sinalDeFuga.tema=0
sinalDeFuga.gelo=roteiroFuga.map(r=>r[3]===4?.96:r[3]===3?.57:.32)
sinalDeFuga.efeitos=[[3,'V'],[16,'V'],[32,'VF'],[48,'V'],[80,'V'],[96,'VF'],[120,'F'],[136,'VF'],[164,'V']].map(([c,grupo])=>[batidasFuga[4*c],grupo])
const partituras=[sinalDeFuga,...gradesFestival.map(montarPartitura)]
let partituraAtiva=partituras[0]
