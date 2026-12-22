'use strict'
const faixasSubsolo=[
 {nome:'Sinal de Fuga',src:'musica/sinal-de-fuga.mp3'},
 {nome:'Pulso de Sal',src:'musica/pulso-de-sal.mp3'},
 {nome:'Concreto Azul',src:'musica/concreto-azul.mp3'},
 {nome:'Hora Magnética',src:'musica/hora-magnetica.mp3'},
 {nome:'Área Restrita',src:'musica/area-restrita.mp3'},
 {nome:'Nitrogênio',src:'musica/nitrogenio.mp3'},
]

// No OASIS montado, as URLs já são relativas ao pacote ou incorporadas.
// Ao carregar o JS externo, o repertório acompanha a pasta do módulo.
if(typeof document!=='undefined' && document.currentScript?.src){
 for(const f of faixasSubsolo)f.src=new URL(f.src,document.currentScript.src).href
}
