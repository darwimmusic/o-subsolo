'use strict'
const T=RoomEngine,V=T.Vector3,pi=Math.PI,tau=2*pi,{sin,cos,sqrt,abs,pow,exp,min,max}=Math
const $=s=>document.getElementById(s),mobile=matchMedia('(pointer:coarse)').matches
const movimentoSistema=matchMedia('(prefers-reduced-motion:reduce)').matches
// A cena começa animada. A preferência de movimento vale para a travessia da câmera.
let quiet=false
const film=new T.WebGLRenderer({canvas:$('vista'),antialias:!mobile,powerPreference:'high-performance'})
const mundo=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.026,190)
film.toneMapping=T.ACESFilmicToneMapping;film.toneMappingExposure=1.02
mundo.background=new T.Color(0x07050e)
const semilla=8763;let seed=semilla
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function vec(x,y,z){return new V(x,y,z)}
function grupo(pai,nome,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);pai.add(g);g.name=nome;return g}
function metal(color,m=.1,r=.36,opt={}){return new T.MeshStandardMaterial({color,metalness:m,roughness:r,side:T.DoubleSide,...opt})}
function aceso(hex,v=1,opt={}){return new T.MeshBasicMaterial({color:new T.Color(hex).multiplyScalar(v),side:T.DoubleSide,...opt})}
function malha(g,geo,m,x=0,y=0,z=0){const a=new T.Mesh(geo,m);g.add(a);a.position.set(x,y,z);return a}
const bolaG=new T.SphereGeometry(1,32,20),cuboG=new T.BoxGeometry(1,1,1),placaG=new T.PlaneGeometry(1,1)
function bola(g,m,x,y,z,a,b=a,c=a){const k=malha(g,bolaG,m,x,y,z);k.scale.set(a,b,c);return k}
function caixa(g,m,x,y,z,a,b,c){const k=malha(g,cuboG,m,x,y,z);k.scale.set(a,b,c);return k}
function painel(g,m,x,y,z,a,b){const k=malha(g,placaG,m,x,y,z);k.scale.set(a,b,1);return k}
function haste(g,m,p,q,r,s=r,n=12){const h=q.clone().sub(p),a=malha(g,new T.CylinderGeometry(s,r,h.length(),n),m);a.position.lerpVectors(p,q,.5);a.quaternion.setFromUnitVectors(vec(0,1,0),h.normalize());return a}
function tubo(g,m,pts,r=.02,n=50,lados=8,fechado=false){
 const curva=new T.CatmullRomCurve3(pts,fechado)
 return malha(g,new T.TubeGeometry(curva,n,r,lados,fechado),m)
}
const linha=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
function superficie(g,m,n,k,fn){
 const geo=new T.PlaneGeometry(1,1,n,k),p=geo.attributes.position
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  let a=fn(i/n,j/k);p.setXYZ(i+(n+1)*j,a.x,a.y,a.z)
 }
 geo.computeVertexNormals();return malha(g,geo,m)
}
function luz(g,c,f,x,y,z,d){let l=new T.PointLight(c,f,d,2);l.position.set(x,y,z);g.add(l);return l}
function mapa(w,h,desenho,srgb=true){
 const can=document.createElement('canvas');can.width=w;can.height=h;const pen=can.getContext('2d');desenho(pen,w,h)
 const tex=new T.CanvasTexture(can);if(srgb)tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4;return tex
}
const latão=metal(0x915833,.68,.31)
const grad=mapa(128,128,(c,w,h)=>{let q=c.createRadialGradient(64,64,0,64,64,64);for(let [t,v] of [[0,1],[.12,.68],[.4,.19],[.7,.04],[1,0]])q.addColorStop(t,'rgba(255,255,255,'+v+')');c.fillStyle=q;c.fillRect(0,0,w,h)})
const brilhos=[]
function brilho(g,x,y,z,w,h,cor,opacity=.35){
 let m=aceso(cor,1,{transparent:true,map:grad,blending:T.AdditiveBlending,depthWrite:false,opacity,toneMapped:false})
 const a=painel(g,m,x,y,z,w,h);a.userData.efeito=true;brilhos.push(a);return a
}
function etiqueta(g,txt,x,y,z,w,h,color='#ffe1a6',sp=.31){
 const tex=mapa(1536,192,(c,W,H)=>{
  c.fillStyle=color;c.textAlign='center';c.textBaseline='middle'
  c.font='500 140px Arial, sans-serif';c.letterSpacing=(140*sp)+'px'
  const l=c.measureText(txt).width
  c.translate(W/2,H/2);c.scale((W-16)/l,1)
  c.shadowColor='#ffad5b';c.shadowBlur=6;c.fillText(txt,140*sp/2,0)
 })
 const a=painel(g,aceso(0xffffff,1.6,{map:tex,transparent:true,depthWrite:false}),x,y,z,w,h)
 a.name=txt
 return a
}
// Ruído periódico para a pista, os painéis e os efeitos.
const ruído=mapa(1024,1024,(ctx,w,h)=>{
 const n=ctx.getImageData(0,0,w,h),pix=n.data
 for(let j=0;j<7;j++){
  const lado=16<<j,base=new Float32Array(lado*lado)
  for(let k=0;k<base.length;k++)base[k]=rnd()
  for(let y=0;y<h;y++){
   let v=y*lado/h,t=v-(v|0),a=(v|0)*lado,b=(a+lado)%base.length;t=t*t*(3-2*t)
   for(let x=0;x<w;x++){
    let u=x*lado/w,s=u-(u|0),p=u|0,q=(p+1)%lado;s=s*s*(3-2*s)
    const i=(y*w+x)*4,f=(base[a+p]*(1-s)+base[a+q]*s)*(1-t)+(base[b+p]*(1-s)+base[b+q]*s)*t
    pix[i]+=f*[67,58,44,32,23,16,12][j]
    if(j===6){pix[i+1]=rnd()*255;pix[i+2]=rnd()*255;pix[i+3]=255}
   }
  }
 }
 ctx.putImageData(n,0,0)
},false)
ruído.wrapS=ruído.wrapT=T.RepeatWrapping

const subsolo=grupo(mundo,'O Subsolo')
const clamp=(v,a,b)=>max(a,min(b,v))
const arcoCurto=a=>Math.atan2(sin(a),cos(a))
const acessoShow={angulo:0,ativo:true,independente:true,perto:true}
const res=new T.Vector2()
const piso=caixa(mundo,metal(0x191721,.35,.42),0,-.06,3,8,.12,6.7)
mundo.add(new T.HemisphereLight(0xdce3ff,0xa88272,.865))
const frente=new T.DirectionalLight(0xffd3a3,1.94)
frente.position.set(7,8,6);mundo.add(frente)
const recorte=new T.DirectionalLight(0xc1deff,.86)
recorte.position.set(-4,3,5);mundo.add(recorte)
let yaw=0,pitch=.058
cam.position.set(0,1.6,5.13)
