'use strict'
// Chapas torneadas e oxidadas, sem imagens externas. O próprio mapa dirige a rugosidade.
function chapa(radial,matiz){
 let rndMetal=6371
 function gr(){rndMetal=(1664525*rndMetal+1013904223)>>>0;return rndMetal/4294967296}
 const textura=mapa(1024,1024,(c,w,h)=>{
  c.fillStyle=matiz;c.fillRect(0,0,w,h)
  for(let i=0;i<2700;i++){
   const x=gr()*w,y=gr()*h,r=1+gr()**4*76
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,i%5===0?'#c084554a':'#07061037');g.addColorStop(1,'#0a0f1a00')
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
  }
  c.save();c.translate(512,512)
  for(let j=0;j<7400;j++){
   const x=gr()*w-512,y=gr()*h-512,a=gr()*tau
   c.lineWidth=.35+gr()*.88;c.strokeStyle=gr()<.51?'rgba(4,8,22,.108)':'rgba(248,243,220,.109)'
   c.beginPath()
   if(radial)c.arc(0,0,gr()*730,a,a+gr()*1.17)
   else{c.moveTo(x,y);c.lineTo(x+gr()*430-215,y)}
   c.stroke()
  }
  for(let i=0;i<1450;i++){
   const x=gr()*w-512,y=gr()*h-512,d=gr()**6*92,a=gr()*tau
   c.lineWidth=.86;c.beginPath();c.moveTo(x,y);c.lineTo(x+d*cos(a),y+d*sin(a))
   c.strokeStyle=gr()<.45?'#fff2d966':'#00030f85';c.stroke()
  }
  if(radial){
   for(let r of [94,127,174,207,259,280,388,403,449,479,507]){
    for(let [cor,d] of [['#000416bf',0],['#ceac777a',2]]){
     c.beginPath();c.arc(0,0,r+d,0,tau);c.lineWidth=2;c.strokeStyle=cor;c.stroke()
    }
   }
   for(let i=0;i<120;i++){
    c.rotate(tau/120);c.fillStyle=i%5===0?'#f2ca8fbf':'#e7d6bc85'
    c.fillRect(0,406,i%5===0?4:2,i%5===0?26:12)
   }
   c.textAlign='center';c.font='bold 23px Consolas';c.fillStyle='#dfc399'
   c.fillText('O A S I S',0,-347);c.fillText('S U B   /   0 1',0,367)
  }
  c.restore()
  const p=c.getImageData(0,0,w,h)
  for(let j=0;j<p.data.length;j+=4){const v=gr()*21-10;for(let k=0;k<3;k++)p.data[j+k]+=v}
  c.putImageData(p,0,0)
 })
 const detalhe=textura.clone()
 detalhe.colorSpace='';detalhe.needsUpdate=true
 return metal(0xffffff,.64,.78,{map:textura,roughnessMap:detalhe,bumpMap:detalhe,bumpScale:.006,envMapIntensity:.99})
}
const usinado=chapa(true,'#757884'),escovado=chapa(false,'#555c64')
const aroCobre=metal(0xc29666,.82,.217)
function vestirCofre(){
 let n=0
 for(const k of porta.children)if(k.material===aco){k.material=usinado;n++}
 for(const o of subsolo.children)if(o.material===aco||o.material===flanco)o.material=escovado
 for(let i=0;i<12;i++){
  const a=(i+.5)*tau/12,s=sin(a),c=cos(a)
  const encaixe=grupo(porta,'Rebaixo usinado',s*.958,c*.958,.224)
  encaixe.rotation.z=-a
  caixa(encaixe,flanco,0,0,0,.248,.26,.035)
  for(let j=-2;j<=2;j++)caixa(encaixe,escovado,0,j*.043,.027,.211,.019,.019)
  for(let j of [-1,1]){
   const b=a+.133*j
   haste(porta,aroCobre,vec(sin(b)*1.126,cos(b)*1.126,.199),vec(sin(b)*1.126,cos(b)*1.126,.252),.031,.03,6)
  }
 }
 for(let lado of [-1,1]){
  const placa=grupo(subsolo,'Faixa de segurança',lado*2.059,1.861,.221)
  caixa(placa,flanco,0,0,0,.167,3.52,.072)
  for(let j=-10;j<=10;j++){
   caixa(placa,aroCobre,0,j*.159,.038,.163,.069,.015).rotation.z=-lado*.52
  }
  for(let j of [-1,1])haste(placa,bordaAco,vec(0,1.69*j,.03),vec(0,1.69*j,.091),.051,.044,6)
 }
 for(let j of [-1,1]){
  const elo=grupo(cofre,'Mancal',0,j*.829,.025)
  for(let y of [-.249,.249])haste(elo,aroCobre,vec(0,y-.033,0),vec(0,y+.033,0),.135)
  caixa(elo,escovado,-.253,0,-.033,.49,.225,.22)
 }
 const emblema=mapa(384,384,(c,w,h)=>{
  c.fillStyle='#231e20';c.fillRect(0,0,w,h)
  c.save();c.translate(192,192)
  for(let i=0;i<54;i++){
   c.rotate(tau/54);c.fillStyle='#e5bc94';c.fillRect(-2,-164,4,i%3?11:22)
  }
  c.strokeStyle='#f5c283';c.lineWidth=7
  for(let a of [-.48,.48]){c.beginPath();c.ellipse(0,-17,98,32,a,0,tau);c.stroke()}
  c.fillStyle='#ffdcb3';c.font='bold 27px Consolas';c.textAlign='center';c.fillText('SUB  /  01',0,84)
  c.restore()
 })
 malha(volante,new T.CircleGeometry(.202,60),aceso(0xffe4cc,1.41,{map:emblema}),0,0,.048)
}
