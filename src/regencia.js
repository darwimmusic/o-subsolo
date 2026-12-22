'use strict'
// Leitura absoluta. Saltar de trecho ou voltar ao primeiro compasso não desloca os cues.
const coresShow=[
 [0x136dff,0x531bd5,0x8ce7ff], [0x02e5db,0x2260ff,0x8fffed],
 [0xf9275e,0x2855ff,0xff9132], [0xff5924,0xba0a20,0xffb95c],
 [0x9638ff,0x268fff,0xfa74da], [0xf4e8bc,0xfb3c2f,0x64cfff],
 [0x51fa83,0x0dacc9,0xdef15b]
].map(l=>l.map(v=>new T.Color(v)))
function posicaoNaGrade(lista,v){
 let a=0,b=lista.length
 while(a<b){const k=(a+b)>>1;if(lista[k]<=v)a=k+1;else b=k}
 return max(0,a-1)
}
// Normalmente a trilha é o relógio. Se a mídia parar, os motores continuam na grade.
// Quando o áudio volta atrasado, pede uma única busca para reencontrar o ponto atual.
function relogioDaPista(s,dt,seg,tocando){
 const avancou=tocando&&seg>s.amostra
 s.amostra=seg
 s.parado=avancou?0:s.parado+dt
 if(avancou){
  const alinhar=s.virtual&&s.relogio-seg>.16
  s.virtual=false
  if(!alinhar)s.relogio=seg
  return alinhar
 }
 if(!tocando||s.parado>.18)s.virtual=true
 if(s.virtual)s.relogio+=dt
 return false
}
function lerShow(seg,partitura){
 const {batidas,cenas,entradas,acentos}=partitura
 const k=posicaoNaGrade(batidas,seg)
 const b=k+clamp((seg-batidas[k])/((batidas[k+1]??(batidas[k]+.466))-batidas[k]),0,1)
 const i=posicaoNaGrade(entradas,seg)
 const [nome,cor,modo,painel,neon,beam,spot,laser,strobo,danca,fade]=cenas[i]
 const passado=seg-entradas[i],duracao=(entradas[i+1]??partitura.duracao)-entradas[i]
 const u=clamp(passado/max(.06,duracao),0,1),inicio=clamp(passado/max(.012,fade),0,1)
 const anterior=cenas[max(0,i-1)],f=inicio*inicio*(3-2*inicio)
 const v=(a,j)=>anterior[j]+(a-anterior[j])*f
 const acento=seg-acentos[posicaoNaGrade(acentos,seg)]
 const estalo=show.strobo&&!quiet&&strobo&&acento>=0&&acento<.176?strobo*exp(-acento*18):0
 const ataque=exp(-(b%1)*5.5)
 // O modo 3 fecha o leque antes de um drop. O modo 4 deixa só o contraluz.
 const rampa=modo===3?.32+u*.92:1
 const corte=modo===3&&!quiet?clamp((duracao-passado-.12)/.21,0,1):1
 const corAtual=coresShow[cor].map((c,j)=>coresShow[anterior[1]][j].clone().lerp(c,f))
 const mistura=quiet?.19:1
 const gelo=partitura.gelo[max(0,i-1)]+(partitura.gelo[i]-partitura.gelo[max(0,i-1)])*clamp(passado/1.73,0,1)
 const [disparo,grupo]=partitura.efeitos[posicaoNaGrade(partitura.temposFX??=partitura.efeitos.map(e=>e[0]),seg)]
 const idade=seg>=disparo?seg-disparo:99
 const vapor=grupo.includes('V')?1:0,fogo=grupo.includes('F')?1:0
 const brilhoFogo=fogo*clamp(idade*12,0,1)*clamp((1.38-idade)*1.55,0,1)
 return {b,i,nome,cores:corAtual,modo,u,estalo,ataque,pausa:corte,tema:partitura.tema,gelo,idade,vapor,fogo,brilhoFogo,
  parede:v(painel,3)*corte,neon:v(neon,4)*corte,canhao:v(beam,5)*rampa*corte,
  lateral:v(spot,6)*corte,raio:v(laser,7)*rampa*corte,corpo:v(danca,9)*mistura}
}
function comandoStrobo(){
 $('strobo').hidden=quiet||!acessoShow.perto||show.fase!=='atrio'
 $('strobo').textContent=show.strobo?'Desligar estrobo':'Ativar estrobo'
 $('strobo').setAttribute('aria-pressed',String(show.strobo))
}
$('strobo').onclick=()=>{show.strobo=!show.strobo;comandoStrobo();atualizarAcao()}
