'use strict'
// Na edição independente o visitante chega diante do cofre. O restante do
// percurso, as colisões e o relógio são os mesmos da sala de Eventos.
const tecla=new Set(),joy=[0,0],qInv=new T.Quaternion(),telaJogo=$('vista')
let drag=null,idPad=null,ultimo=0,relogio=0
acessoShow.corte=movimentoSistema
if(movimentoSistema)show.strobo=false
function ajustar(){
 const w=innerWidth,h=innerHeight,a=w/h
 cam.aspect=a;cam.fov=clamp(360/pi*Math.atan(1.073/a),52,84)
 cam.updateProjectionMatrix()
 film.setPixelRatio(min(devicePixelRatio,mobile?1.32:1.55,1920/w,1280/h))
 film.setSize(w,h,false);film.getDrawingBufferSize(res)
}
function atualizarAcao(){
 document.body.dataset.fase=show.fase
 $('entrada').hidden=show.fase!=='atrio'
 $('acao').disabled=clube.abre
 $('acao').textContent=clube.abre?'Abrindo o cofre…':'Destravar o cofre'+(mobile?'':'   ·   E')
 $('aviso').textContent=show.strobo?'Show com luzes intermitentes. Desligue o estrobo acima se preferir.':'Estrobo desligado. O show continua com luzes em movimento.'
}
function zerar(){
 tecla.clear();drag=null;idPad=null;joy.fill(0);pad.firstChild.style.transform=''
}
$('acao').onclick=abrirCofre
$('som').onclick=()=>{
 acessoShow.ativo=!acessoShow.ativo
 $('som').textContent=acessoShow.ativo?'Som ligado':'Som desligado'
 $('som').setAttribute('aria-pressed',String(acessoShow.ativo))
 if(!acessoShow.ativo)fimSomShow()
 else if(clube.abre)ligarSomShow()
}
if(mobile)$('hint').textContent='Ande com o círculo e arraste a cena para olhar.'
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Escape'&&clube.abre){sairDoShow();return}
 if(e.code==='KeyE'){abrirCofre();return}
 if(show.fase!=='pista')return
 if(/^Digit[1-6]$/.test(e.code)){selecionarFaixa(Number(e.code.slice(5))-1);return}
 tecla.add(e.code)
})
addEventListener('keyup',e=>tecla.delete(e.code))
addEventListener('blur',zerar)
telaJogo.onpointerdown=e=>{
 if(!drag&&show.fase==='pista'){
  drag=[e.pointerId,e.clientX,e.clientY]
  telaJogo.setPointerCapture(e.pointerId)
 }
}
telaJogo.onpointermove=e=>{
 if(!drag||drag[0]!==e.pointerId)return
 yaw-=(e.clientX-drag[1])*2.54/max(499,innerWidth)
 pitch=clamp(pitch-(e.clientY-drag[2])*1.78/max(innerHeight,400),-1.32,1.29)
 drag[1]=e.clientX;drag[2]=e.clientY
}
telaJogo.onpointercancel=telaJogo.onpointerup=e=>{if(drag?.[0]===e.pointerId)drag=null}
const pad=$('pad')
function moverPad(e){
 if(idPad!==e.pointerId)return
 let box=pad.getBoundingClientRect(),x=(e.clientX-box.left-box.width/2)/38,y=(e.clientY-box.top-box.height/2)/38,r=max(1,Math.hypot(x,y))
 joy[0]=x/r;joy[1]=-y/r
 pad.firstChild.style.transform='translate('+(30*joy[0])+'px,'+(-30*joy[1])+'px)'
}
pad.onpointerdown=e=>{idPad=e.pointerId;pad.setPointerCapture(idPad);moverPad(e)}
pad.onpointermove=moverPad
pad.onpointerup=pad.onpointercancel=e=>{if(idPad===e.pointerId){joy.fill(0);pad.firstChild.style.transform='';idPad=null}}
function mover(dt){
 let X=joy[0]+tecla.has('KeyD')-tecla.has('KeyA'),Z=joy[1]+tecla.has('KeyW')-tecla.has('KeyS')+tecla.has('ArrowUp')-tecla.has('ArrowDown')
 const p=cam.position
 yaw+=dt*(tecla.has('ArrowLeft')-tecla.has('ArrowRight'))*1.35
 const v=dt*(tecla.has('ShiftLeft')?4.8:3.39)/max(1,Math.hypot(X,Z))
 const x=p.x+(X*cos(yaw)-Z*sin(yaw))*v,z=p.z-(X*sin(yaw)+Z*cos(yaw))*v
 if(areaShow(x,p.z,.27))p.x=x
 if(areaShow(p.x,z,.27))p.z=z
}
function animar(ms){
 const dt=ultimo?min(.085,(ms-ultimo)/1000):0
 ultimo=ms;relogio+=dt
 if(show.fase==='pista')mover(dt)
 animarCofre(dt,relogio);atualizarShow(dt,relogio)
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld()
 for(let k of brilhos){
  k.parent.getWorldQuaternion(qInv)
  k.quaternion.copy(qInv.invert()).multiply(cam.quaternion)
 }
 if(show.fase!=='atrio'&&posicaoCofre().z< -3.98)renderClube()
 else film.render(mundo,cam)
 $('load').hidden=true
 document.body.dataset.pronto='sim'
 requestAnimationFrame(animar)
}
ajustar();addEventListener('resize',ajustar)
painelSet();atualizarAcao()
requestAnimationFrame(animar)
