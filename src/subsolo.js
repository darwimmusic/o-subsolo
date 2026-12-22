'use strict'
// Cofre e túnel continuam no mesmo espaço 3D do salão.
vestirCofre()
const pista=grupo(subsolo,'Subsolo • clube')
const noite=aceso(0x090916,.88),luzPista=[]
const show={fase:'atrio',pausa:false,arrastando:false,t:0,origem:null,batida:0,trilha:null,ganho:null,faixa:0,versao:0,alto:0,strobo:true,relogio:0,amostra:-1,parado:0,virtual:false}
for(let j=0;j<10;j++){
 const z=-.49*j-.28
 const m=aceso(j%3?0xff2847:0xff743a,2.1)
 luzPista.push(m)
 aro(club,escovado,1.72,.131,z)
 aro(club,m,1.581,.027,z)
}
for(const l of [-1,1])caixa(club,rubi,l*.83,-1.56,-2.65,.04,.026,5.21)
const camisa=superficie(club,noite,96,2,(u,v)=>vec(1.799*sin(tau*u),1.799*cos(tau*u),-v*5.04))
caixa(club,escovado,0,-1.639,-2.62,1.99,.116,5.43)

pista.visible=false
const salaSub=montarClube()
const aplicarFX=efeitosDaPista()
const buscaShow=$('buscaShow')
function tempoFaixa(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
function mostrarTempo(forcar=false){
 const s=show.relogio,total=partituraAtiva.duracao
 const tick=Math.floor(s*10)
 if(!forcar&&(tick===show.tick||show.fase!=='pista'))return
 show.tick=tick
 if(!show.arrastando)buscaShow.value=s
 buscaShow.style.setProperty('--pct',clamp(s/total*100,0,100)+'%')
 const texto=tempoFaixa(s)+' / '+tempoFaixa(total)
 if(texto!==$('tempoShow').textContent){
  $('tempoShow').textContent=texto
  buscaShow.setAttribute('aria-valuetext',texto)
 }
}
function painelSet(){
 const naPista=show.fase!=='atrio'
 for(const id of ['som','voz'])if($(id))$(id).hidden=naPista
 $('retornoShow').hidden=!naPista||(!mobile&&!acessoShow.independente)
 comandoStrobo()
 $('mesaShow').hidden=show.fase!=='pista'
 const btn=$('controleShow')
 btn.textContent=show.pausa?'Continuar show':'Parar show'
 btn.dataset.pausa=show.pausa?'1':'0'
 btn.title=btn.textContent+' · E'
 $('nomeFaixa').textContent=faixasSubsolo[show.faixa].nome
 buscaShow.max=partituraAtiva.duracao
 mostrarTempo(true)
 $('mesaShow').style.setProperty('--tom',['#ff739b','#ffbb58','#60c6ff','#f7a4ff','#ff6c57','#8befab'][show.faixa])
}
function alternarShow(){
 if(show.fase!=='pista')return
 show.pausa=!show.pausa
 if(show.pausa)show.trilha?.pause()
 else if(show.trilha?.error)iniciarGravacao()
 else {limparAviso();ligarSomShow()}
 painelSet()
}
$('controleShow').onclick=alternarShow
$('antFaixa').onclick=()=>selecionarFaixa(show.faixa-1)
$('proxFaixa').onclick=()=>selecionarFaixa(show.faixa+1)
// O arraste escolhe a cena sem deixar o relógio da música mover o cursor.
function buscarTrecho(pos){
 const fim=partituraAtiva.duracao-.04
 posicionarShow(clamp(pos,0,fim))
 if(!show.arrastando&&show.trilha?.readyState>=1)show.trilha.currentTime=show.relogio
 mostrarTempo(true)
 if(show.pausa||show.arrastando)desenharPartitura(0)
}
buscaShow.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 show.arrastando=true
 show.trilha?.pause()
 buscaShow.setPointerCapture(e.pointerId)
}
buscaShow.oninput=()=>buscarTrecho(buscaShow.valueAsNumber)
function concluirBusca(){
 if(!show.arrastando)return
 show.arrastando=false
 buscarTrecho(show.relogio)
 if(!show.pausa)ligarSomShow()
}
buscaShow.onlostpointercapture=buscaShow.onpointercancel=buscaShow.onpointerup=concluirBusca
window.addEventListener('blur',concluirBusca)
buscaShow.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.code))return
 e.stopPropagation();e.preventDefault()
 const delta=e.code==='ArrowLeft'||e.code==='ArrowDown'?-5:5
 buscarTrecho(e.code==='Home'?0:e.code==='End'?partituraAtiva.duracao:show.relogio+delta)
}
function limparAviso(){
 $('erroFaixa').hidden=true
}
function falhaFaixa(p){
 if(show.trilha!==p)return
 $('erroFaixa').hidden=false
 $('erroFaixa').textContent='Áudio indisponível. Pare e continue o show para tentar de novo.'
}
function proximaGravacao(){
 // O modo de ensaio permite testar uma mesa antes de anexar o respectivo master.
 // Pular ensaios na reprodução contínua para que o som não desapareça.
 for(let j=1;j<=faixasSubsolo.length;j++){
  const alvo=(show.faixa+j)%faixasSubsolo.length
  if(faixasSubsolo[alvo].src){selecionarFaixa(alvo);return}
 }
}
function posicionarShow(seg){
 show.relogio=seg;show.amostra=-1;show.parado=0;show.virtual=false
}
function reencontrarTempo(p){
 // Sem suporte a requisições parciais o navegador pode voltar ao início ao buscar.
 const alvo=min(show.relogio,partituraAtiva.duracao-.015)
 for(let k=0;k<p.seekable.length;k++){
  if(p.seekable.start(k)<=alvo&&p.seekable.end(k)>=alvo){p.currentTime=alvo;return}
 }
}
function iniciarGravacao(){
 const p=show.trilha
 limparAviso()
 const f=faixasSubsolo[show.faixa]
 if(!p)return
 const token=++show.versao
 p.onended=()=>{if(p===show.trilha&&token===show.versao&&clube.abre)proximaGravacao()}
 p.onloadedmetadata=()=>{
  if(p===show.trilha&&token===show.versao&&show.relogio>.02)reencontrarTempo(p)
 }
 p.onerror=()=>falhaFaixa(p)
 p.src=f.src
 if(show.pausa)return
 p.play().catch(e=>{if(e.name!=='AbortError'&&token===show.versao)falhaFaixa(p)})
}
function selecionarFaixa(i){
 if(!clube.abre)return
 show.arrastando=false
 show.faixa=(i+faixasSubsolo.length)%faixasSubsolo.length
 partituraAtiva=partituras[show.faixa]
 posicionarShow(0);show.batida=show.alto=0
 if(show.ganho&&show.trilha)show.ganho.gain.value=0
 painelSet()
 if(show.pausa)desenharPartitura(0)
 if(!faixasSubsolo[show.faixa].src){fimSomShow();limparAviso();return}
 if(show.trilha)iniciarGravacao()
 else ligarSomShow()
}
function ligarSomShow(){
 if(show.pausa||show.arrastando||!faixasSubsolo[show.faixa].src||!acessoShow.ativo||!(window.AudioContext||window.webkitAudioContext))return
 const ctx=clube.sons??=new (window.AudioContext||window.webkitAudioContext)()
 ctx.resume().catch(()=>{})
 if(show.trilha){
  const atual=show.trilha
  if(atual.paused&&!atual.error)atual.play().catch(()=>falhaFaixa(atual))
  return
 }
 const player=show.trilha=new Audio()
 player.preload='auto'
 // Em file:// o Chrome silencia o analisador de MP3 externos por origem.
 // Nesse caso a saída nativa acompanha o mesmo relógio das luzes.
 show.local=location.protocol==='file:'&&faixasSubsolo[show.faixa].src.startsWith('file:')
 if(show.local){player.volume=0;iniciarGravacao();return}
 const fonte=ctx.createMediaElementSource(player)
 const filtro=show.filtro=ctx.createBiquadFilter(),pan=show.pan=ctx.createStereoPanner()
 const fft=show.fft=ctx.createAnalyser(),saida=show.ganho=ctx.createGain()
 fft.fftSize=1024;fft.smoothingTimeConstant=.54
 show.dados=new Uint8Array(fft.frequencyBinCount)
 filtro.type='lowpass';filtro.frequency.value=320;saida.gain.value=0
 fonte.connect(fft).connect(filtro).connect(pan).connect(saida).connect(ctx.destination)
 const eco=ctx.createDelay(),reflexo=ctx.createGain()
 eco.delayTime.value=.081;reflexo.gain.value=.098
 filtro.connect(eco).connect(reflexo).connect(saida)
 iniciarGravacao()
}
function fimSomShow(){
 if(!show.trilha)return
 const ctx=clube.sons,origem=show.trilha,dest=show.ganho
 if(show.local)origem.volume=0
 else dest.gain.setTargetAtTime(0,ctx.currentTime,.035)
 origem.onended=origem.onloadedmetadata=origem.onerror=null
 show.trilha=null
 setTimeout(()=>{origem.pause();origem.removeAttribute('src');origem.load();dest?.disconnect()},220)
}
function atualizarSom(q,t,dt){
 const p=show.trilha
 const seg=p?.currentTime??0
 const tocando=!!(p&&p.readyState>=2&&!p.paused&&!p.seeking&&!p.error&&clube.sons.state==='running')
 const alinhar=relogioDaPista(show,dt,seg,tocando)
 if(alinhar&&p)reencontrarTempo(p)
 // O evento ended governa o áudio normal. No relógio local o set também segue adiante.
 if(show.virtual&&show.relogio>=partituraAtiva.duracao)selecionarFaixa(show.faixa+1)
 mostrarTempo()
 let grave=.45,alto=.18
 if(show.trilha){
  const ctx=clube.sons,g=clamp((4.9-q.z)/12.4,0,1),dist=Math.hypot(q.x,q.z+18.2)
  const volume=clube.t*(.054+.411*g)*(1.13-min(dist,19)*.014)*(!acessoShow.locutor?1:.4)
  if(show.local){
   p.volume=volume
   desenharPartitura(dt,grave,alto)
   return
  }
  show.ganho.gain.setTargetAtTime(volume,ctx.currentTime,.119)
  show.filtro.frequency.setTargetAtTime(367+g**2*15700,ctx.currentTime,.14)
  const dir=yaw+acessoShow.angulo
  show.pan.pan.setTargetAtTime(.4*(sin(dir)*(q.z+18.2)-cos(dir)*q.x)/max(1,dist),ctx.currentTime,.127)
  const d=show.dados
  show.fft.getByteFrequencyData(d)
  grave=0;alto=0
  for(let i=1;i<=4;i++)grave+=d[i]/1020
  for(let i=40;i<181;i++)alto+=d[i]/35955
  grave=clamp((grave-.36)*1.94,0,1);alto=clamp((alto-.19)*2.42,0,1)
 }
 desenharPartitura(dt,grave,alto)
}
function desenharPartitura(dt,grave=0,alto=0){
 const cue=show.cue=lerShow(show.relogio,partituraAtiva)
 const beats=cue.b
 if(show.virtual){
  grave=.24+.53*cue.ataque;alto=.19+.21*(.5+.5*cos(beats*pi))
 }
 const ataque=exp(-(beats-Math.floor(beats))*5.2)
 show.batida+=(.57*grave+.53*ataque-show.batida)*min(1,dt*24)
 show.alto+=(alto-show.alto)*min(1,dt*17)
 for(let [i,m] of luzPista.entries())m.color.setHex(i%3?0xff1541:0xff8334).multiplyScalar(.53+2.41*(quiet?.5:.5+.5*cos(beats*1.57-i*.65)))
 aplicarFX(show.relogio,cue)
 salaSub.atualizar(beats,show.batida,show.alto,cue)
}
function posicaoCofre(){return subsolo.worldToLocal(cam.position.clone())}
function alturaPista(z){return .31*clamp((z+8.47)/1.13,0,1)*clamp((-z-4.72)/.7,0,1)}
function areaShow(x,z,margem){
 if(!clube.abre||clube.t<.97)return false
 let q=subsolo.worldToLocal(vec(x,1.6,z)),l=abs(q.x)
 if(q.z<-5.65&&q.z>-16.69&&l<7.38){
  if(q.z> -7.57&&q.z< -6.87&&l>1.34&&l<6.21)return false
  if(l>6.03&&l<7.01)for(let i=0;i<5;i++)if(abs(q.z+6.13+i*2.5)<.39)return false
  for(let p of salaSub.publico)if(p.piso<1&&(q.x-p.x)**2+(q.z-p.z)**2<(.191+margem)**2)return false
  return true
 }
 return q.z>=-6.17&&q.z<5.24&&l<(q.z>1?.92:.76)
}
function sairDoShow(){
 show.fase='atrio';show.pausa=false;show.arrastando=false;clube.abre=false;acessoShow.ambiencia?.();clube.t=0;clube.automatico=false
 cofre.rotation.y=0;pista.visible=false
 cam.position.copy(subsolo.localToWorld(vec(0,1.6,5.13)))
 yaw=-acessoShow.angulo;pitch=.058;cam.zoom=1;cam.updateProjectionMatrix()
 zerar();acessoShow.fechar?.();fimSomShow();atualizarAcao();$('retornoShow').hidden=true;painelSet()
 acessoShow.falar?.('volta')
}
function abrirCofre(){
 if(show.fase==='pista'){alternarShow();return}
 if(show.fase==='travessia')return
 if(!clube.abre){
  clube.abre=true;clube.automatico=true;acessoShow.ambiencia?.();posicionarShow(0);ligarSomShow();ouvirCofre()
  acessoShow.silenciar?.();atualizarAcao()
 }else if(clube.t<.99)clube.automatico=true
 else entrarNaPista()
}
function entrarNaPista(){
 if(show.fase!=='atrio')return
 acessoShow.silenciar?.();show.fase='travessia';show.t=0
 $('hint').hidden=true;show.origem=posicaoCofre();show.angulo=yaw;show.inclinacao=pitch
 painelSet();zerar();atualizarAcao()
}
function atualizarShow(dt,t){
 pista.visible=clube.t>.035
 if(!pista.visible){if(show.trilha&&!clube.abre)fimSomShow();return}
 let q=posicaoCofre()
 if(clube.t>.995&&show.fase==='atrio'&&(clube.automatico||q.z<.64&&abs(q.x)<.94))entrarNaPista()
 if(show.fase==='travessia'){
  show.t=(quiet||acessoShow.corte)?1:min(1,show.t+dt/2.62)
  let v=show.t*show.t*(3-2*show.t),a=show.origem,virar=clamp(v*3.29,0,1)
  q=vec(a.x*(1-virar),1.6+.016*sin(v*pi*10),a.z+(-7.21-a.z)*v)
  cam.position.copy(subsolo.localToWorld(q.clone()))
  yaw=show.angulo+arcoCurto(-acessoShow.angulo-show.angulo)*virar;pitch=show.inclinacao*(1-virar)+.057*v
  if(show.t>=1){show.fase='pista';painelSet();zerar();atualizarAcao()}
 }else if(show.fase==='pista'&&q.z>.96){
  sairDoShow();return
 }
 if(show.fase!=='atrio')cam.position.y=1.6+alturaPista(q.z)
 if(!show.pausa&&!show.arrastando)atualizarSom(q,t,dt)
}
$('retornoShow').onclick=sairDoShow
