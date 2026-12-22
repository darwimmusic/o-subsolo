'use strict'
const aco=metal(0x333443,.67,.32),flanco=metal(0x100e18,.4,.54),bordaAco=metal(0x8c8796,.79,.23)
const rubi=aceso(0xff3017,3.15),ambar=aceso(0xff9a40,2.74)
const cofre=grupo(subsolo,'Eixo de abertura',1.749,1.864,.22)
const porta=grupo(cofre,'Blindagem',-1.749,0,0)
const volante=grupo(porta,'Volante',0,0,.47)
function aro(g,m,r,k,z){return malha(g,new T.TorusGeometry(r,k,9,88),m,0,0,z)}
function disco(g,m,r,z,e){return haste(g,m,vec(0,0,z-e),vec(0,0,z),r,r,72)}
const parede=grupo(subsolo,'Contramarco',0,1.864,0)
for(let l of [-1,1]){
 caixa(subsolo,flanco,l*2.92,2.17,-.12,2.01,4.6,.39)
 for(let i=0;i<8;i++)caixa(subsolo,aco,l*(2.18+i*.23),2.14,.127,.121,4.4,.18)
 for(let i=0;i<2;i++)caixa(subsolo,rubi,l*(2.41+.23*i),1.98,.231,.027,3.44,.038)
 for(let j=0;j<5;j++)caixa(subsolo,latão,l*2.74,.33+j*.69,.26,1.67,.085,.05)
}
superficie(parede,flanco,120,5,(u,v)=>{
 let x=cos(tau*u),y=sin(tau*u),r=1.76+(2.04/max(abs(x),abs(y))-1.76)*v
 return vec(x*r,y*r,.026)
})
aro(parede,bordaAco,1.785,.154,.03);aro(parede,rubi,1.795,.023,.193)
aro(parede,aco,1.933,.054,0)
disco(porta,aco,1.695,.13,.395)
disco(porta,flanco,1.421,.146,.026)
disco(porta,aco,1.28,.213,.09)
aro(porta,bordaAco,1.564,.037,.131);aro(porta,ambar,1.467,.012,.141)
aro(porta,latão,1.221,.051,.23);aro(porta,bordaAco,.631,.049,.249)
disco(porta,latão,.383,.31,.14);disco(volante,aco,.24,.037,.23)
aro(volante,bordaAco,.535,.045,0);aro(volante,ambar,.22,.012,.048)
const ferrolhos=[]
for(let k=0;k<36;k++){
 let a=k*tau/36,x=cos(a),y=sin(a)
 haste(porta,bordaAco,vec(x*1.635,y*1.635,.12),vec(x*1.635,y*1.635,.187),.044,.044,6)
 if(k%3===0){
  let guia=grupo(porta,'Ferrolho',0,0,.234);guia.rotation.z=a
  caixa(guia,flanco,.97,0,0,.593,.196,.12)
  ferrolhos.push(caixa(guia,bordaAco,1.33,0,.068,.534,.12,.12))
  caixa(guia,k%2?rubi:ambar,.926,0,.068,.211,.02,.016)
 }
 if(k%6===0)haste(volante,bordaAco,vec(x*.19,y*.19,0),vec(x*.531,y*.531,0),.026,.041)
}
for(let y of [-.83,.83])haste(cofre,bordaAco,vec(0,y-.231,0),vec(0,y+.231,0),.113)
const club=grupo(subsolo,'Prévia • túnel',0,1.864,-.18)
const luzCofre=luz(subsolo,0xff472a,5.1,-1.63,1.99,1.21,5)
const clube={abre:false,t:0,sons:null}
function ouvirCofre(){
 if(!acessoShow.ativo||!(window.AudioContext||window.webkitAudioContext))return
 const ctx=clube.sons??=new (window.AudioContext||window.webkitAudioContext)()
 ctx.resume().catch(()=>{})
 const nota=(at,f,g,d)=>{
  const o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+at
  o.type='triangle';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.45,t+d)
  v.gain.setValueAtTime(.001,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.001,t+d)
  o.connect(v);v.connect(ctx.destination);o.start(t);o.stop(t+d+.01)
 }
 for(let i=0;i<6;i++)nota(.081*i,434-i*29,.034,.079)
 nota(.64,158,.14,.249);nota(.75,88,.146,.394)
 nota(2.53,93,.153,.361)
}
function animarCofre(dt,t){
 const meta=clube.abre?1:0,antes=clube.t
 clube.t+=clamp(meta-clube.t,-dt*.65,dt*(quiet?1.5:.37))
 const x=clube.t,g=clamp((x-.299)/.701,0,1)
 const p=clamp(x/.213,0,1)
 volante.rotation.z=p*p*(3-2*p)*pi*1.52
 cofre.rotation.y=1.83*g*g*(3-2*g)
 for(let [i,f] of ferrolhos.entries()){
  let trava=clamp((x-.184-i*.0044)*14,0,1)
  f.position.x=1.431-.39*trava*trava*(3-2*trava)
 }
 luzCofre.intensity=4.2+g*(quiet?5:4+5*show.batida)
 if(antes<.996&&clube.t>=.996){
  if(!clube.automatico)acessoShow.falar?.('aberto')
  atualizarAcao()
 }
}
