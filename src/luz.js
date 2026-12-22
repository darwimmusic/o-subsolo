'use strict'
// O tempo dos motores vem da grade do master. Buscar no áudio reconstrói a cena sem simular quadros perdidos.
function batidaLuz(p,s){
 const k=posicaoNaGrade(p.batidas,s),a=p.batidas[k]
 return k+clamp((s-a)/((p.batidas[k+1]??a+.466)-a),0,1)
}
function conduzirLuz(c,p){
 const atual=roteiroLuz(c.tema,c.i),antes=roteiroLuz(c.tema,max(0,c.i-1))
 const b0=batidaLuz(p,p.entradas[c.i]),b1=batidaLuz(p,p.entradas[c.i+1]??p.duracao)
 const t=quiet?0:c.b-b0
 const curva=x=>x*x*(3-2*x)
 const a=quiet||!atual.respiro?1:curva(clamp((b1-c.b)/atual.respiro,0,1))
 const f=quiet?1:curva(clamp(t/max(.18,min(2,p.cenas[c.i][10]*2.15)),0,1))
 const ganho=quiet?.44:a*c.pausa
 const mistura=k=>(antes[k]*(1-f)+atual[k]*f)
 const fase=quiet?0:t/atual.periodo
 const previa=quiet?0:(c.b-batidaLuz(p,p.entradas[max(0,c.i-1)]))/antes.periodo
 return {atual,antes,previa,fase,f,ganho,zoom:mistura('zoom'),wash:mistura('wash')*ganho,
  prisma:mistura('prisma')*ganho,pixel:mistura('pixel')*ganho,laser:mistura('laser')*ganho,
  frente:mistura('ribalta')*ganho*(quiet?.58:.18+.82*c.ataque),onda:quiet?0:Math.sin(fase*6.2831853)}
}
function dimmerLuz(ritmo,fase,j,lado){
 const p=j/7,h=fase*tau
 if(quiet||ritmo==='sustenta')return .8
 let a=h
 switch(ritmo){
  case 'onda':a-=lado*p*pi;break
  case 'espelho':a-=pi*p;break
  case 'dupla':a-=pi*.5*Math.floor(j/2);break
  case 'pulso':a*=2;break
  case 'degrau':return (fase*8%8)>=j?.96:.09
  case 'contratempo':a+=pi*(lado>0?1:0)+pi*(j%2);break
  case 'par':a+=pi*(j%2);break
  case 'centro':a-=tau*p;break
 }
 return .09+.91*pow(.5+.5*cos(a),2)
}
function apontarLuz(v,d,h,j,s,laser,wash,spot){
 const p=j/7,r=h*tau,a=sin(r),b=cos(r),k=sin(r+2*p)
 if(laser)return v.set(-s*(1.9+4.2*p+1.85*a),2.43+p*1.64+.56*k,-5.9)
 if(wash)return v.set(s*(2.64+2.02*k),.034,-13.88+(p-.5)*6.7+1.89*b)
 if(spot)return v.set(s*(1.1+3*p+1.36*a),.034,-12+2.92*cos(r+p*3.14))
 switch(d){
  case 'leque':return v.set(s*(.3+p*(6.5+2*a)),.5+2*p+b,-9+1.7*a)
  case 'tesoura':return v.set(-s*(.6+p*6+2.4*a),1.6+1.2*b,-8.3-2*p)
  case 'tunel':return v.set(s*(2.5+1.3*b)*cos(1.46*p),.48+4*sin(1.46*p),-6.7+1.38*a)
  case 'cortina':return v.set(s*(.46+5.3*p)+.83*a,.25,-13+3.64*k)
  case 'arco':return v.set(s*(.39+6*p),.54+(1-p*p)*(3.2+1.01*b),-9+1.92*a)
  case 'varredura':return v.set(s*2.65*p+5.94*k,1.9+1.47*b,-7.84-2.35*p)
  case 'coroa':return v.set(s*(.96+5.8*p),2.68+2.03*cos(4*p+r),-10+2.7*k)
  case 'coluna':return v.set(s*(.89+4.17*p),.05,-16+1.5*b)
  case 'centro':return v.set(s*(.08+.56*a),2.34+1.42*b,-10.15+3.1*a)
  default:return v.set(s*(j%2?-1:1)*(2.02+4*p+1.86*a),1+2.82*p,-9.31+1.34*b)
 }
}
function instalarLuz(fixos,canal,chumbo,metalFrio,ferro){
 const corpos=[],branco=new T.Color(0xfff6ea),origem=vec(0,-1,0),p=vec(),q=vec()
 const vidro={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}
 const plano='varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
 const cone=new T.CylinderGeometry(.065,1,1,16,1,true).translate(0,-.5,0)
 // Cinco imagens ópticas por cabeça, reunidas numa única geometria.
 const prisma=T.mergeGeometries(Array.from({length:5},(_,j)=>{
  const g=cone.clone().scale(.16,1,.16);g.rotateZ(.875).rotateY(j*tau/5)
  g.scale(1,1/cos(.875),1);return g
 }))
 function volume(f,g,u){
  const mat=new T.ShaderMaterial({...vidro,uniforms:u,vertexShader:`
   varying float altura,miolo;
   void main(){
    altura=uv.y;
    vec4 pos=modelViewMatrix*vec4(position,1.);
    vec3 eixo=normalize(modelViewMatrix[1].xyz);
    vec3 olho=normalize(-pos.xyz);
    vec3 face=normalize(normalMatrix*normal);
    vec3 radial=normalize(face-eixo*dot(face,eixo));
    miolo=abs(dot(radial,normalize(olho-eixo*dot(olho,eixo)+vec3(.00001))));
    gl_Position=projectionMatrix*pos;
   }`,fragmentShader:`
   varying float altura,miolo;
   uniform float nivel,tempo,largo;uniform vec3 tinta;
   void main(){
    float a=clamp(altura,0.,1.);
    float poeira=.88+.12*sin(24.*a-.31*tempo+2.*sin(13.*a+.5*tempo));
    float dens=smoothstep(.0,.23,a)*(.27+.73*a*a)*(.08+.92*pow(max(0.,miolo),1.2+largo))*poeira;
    gl_FragColor=vec4(tinta,dens*nivel);
   }`})
  return malha(f,g,mat)
 }
 for(const s of [-1,1])for(let i=0;i<19;i++){
  const central=i>=16,laser=i>=13&&!central,wash=i>=8&&i<11,spot=i>=11&&i<13
  const j=central?(i-16)*3:laser?(i-13)*3.5:wash?(i-8)*3.5:spot?i===11?1:6:i
  const x=s*(central?2.72+(i-16)*1.375:laser||wash?6.078:spot?2.1+j*.46:.89+j*.594),y=laser?3.33+.51*(i-13):5.978
  const z=central?-13.88:laser?-18.66:wash?-10.59-3.29*(i-8):spot?-17.35:-20.46
  const base=grupo(fixos,'Suporte',x,y,z)
  caixa(base,chumbo,0,.21,0,.44,.24,.37)
  if(!laser)for(const k of [-1,1])caixa(base,metalFrio,(wash?.255:.163)*k,.061,0,.034,.29,.147)
  const f=grupo(pista,laser?'Laser':wash?'Wash RGB':spot?'Recorte':'Beam',x,y,z)
  const u={tempo:{value:0},nivel:{value:0},tinta:{value:new T.Color()},largo:{value:wash?3:1},forma:{value:0},abertura:{value:0}}
  const feixe=volume(f,cone,u)
  const divisor=!central&&!laser&&!wash&&!spot&&i%2===0?volume(f,prisma,{...u,nivel:{value:0}}):null
  const halo=brilho(pista,x,y-.08,z+.18,laser?.7:wash?2.7:1.7,laser?.65:1.42,0xffffff,.5)
  let piso
  if(!laser){
   const tam=wash?.24:.15
   bola(f,ferro,0,0,0,tam,.169,tam)
   const lente=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:plano,fragmentShader:`
    varying vec2 st;uniform vec3 tinta;uniform float tempo,nivel,largo,abertura;
    void main(){vec2 uv=2.*st-1.;float r=length(uv);if(r>.995)discard;
     float k=floor(3.1*r);
     float luz=largo>2.?(.55+.45*cos(tempo*1.57-2.1*k))*smoothstep(0.,.09,fract(r*3.12)):1.;
     gl_FragColor=vec4((tinta+.23)*nivel*2.7*luz,1.); }`})
   painel(f,lente,0,-.171,0,tam*1.86,tam*1.86).rotation.x=pi/2
  }
  if(wash||spot){
   const m=new T.ShaderMaterial({...vidro,side:T.DoubleSide,vertexShader:plano,uniforms:u,fragmentShader:`
    varying vec2 st;uniform vec3 tinta;uniform float nivel,forma,tempo,largo;
    void main(){
     vec2 a=st*2.-1.;float r=length(a),h=atan(a.y,a.x)+tempo*.22;
     float v=1.-smoothstep(.64,.98,r);
     if(largo>2.)v=exp(-4.6*r*r);
     else if(forma>3.5)v*=smoothstep(.45,.9,cos(6.*h))*smoothstep(.12,.3,r);
     else if(forma>2.5)v*=1.-smoothstep(.04,.09,abs(r-.65));
     else if(forma>1.5)v*=smoothstep(.2,.56,cos(4.*h));
     else if(forma>.5)v*=1.-smoothstep(.15,.24,abs(r*sin(h)));
     gl_FragColor=vec4(tinta,v*nivel*.52);
    }`})
   piso=painel(pista,m,x,.037,z,1,1);piso.rotation.x=-pi/2
  }
  corpos.push({s,j,laser,wash,spot,central,f,u,feixe,divisor,halo,piso})
 }
 // Barras LED de 24 segmentos e fileiras de ribaltas no lábio do palco.
 const linha={fase:{value:0},pixel:{value:0},frente:{value:0},padrao:{value:0},...canal}
 for(const s of [-1,1])for(let j=0;j<2;j++){
  const w=4.85,x=s*2.56
  // Régua de contra no cordão superior da treliça. Deixa os garfos livres.
  const y=j?6.346:1.19,z=j?-20.11:-16.81
  const m=new T.ShaderMaterial({vertexShader:plano,uniforms:{...linha,lado:{value:s},tipo:{value:j}},fragmentShader:`
   varying vec2 st;uniform float tipo,lado,fase,padrao,pixel,frente,pico;uniform vec3 quente,frio;
   void main(){
    float x=st.x*(tipo<.5?12.:24.),i=floor(x);
    float f=lado<0.?1.-st.x:st.x;
    float y=abs(st.y-.5)*2.;
    float bloco=step(.07,fract(x))*step(fract(x),.93);
    float t=6.2831853*(fase-(padrao<.5?lado*f*.5:padrao<1.5?f:mod(i,2.)*.5));
    float passo=pow(.5+.5*cos(t),5.);
    float k=tipo<.5?frente:pixel*(.06+passo);
    vec3 base=mix(quente,frio,.5+.5*sin(t+lado));
    vec3 faixa=tipo<.5?vec3(1.,.77,.52):base;
    vec3 c=faixa*k*bloco*(1.-y*y)*2.6;
    c+=vec3(1.,.96,.94)*step(y,.2)*bloco*(pico*3.5+k*.7);
    gl_FragColor=vec4(c,1.);
   }`})
  painel(pista,m,x,y,z,w,j?.105:.154)
  caixa(fixos,chumbo,x,y,z-.061,w+.06,.19,.1)
  if(j){
   // Estrobo segmentado no meio da pista, voltado para a plateia.
   painel(pista,m,s*3.98,6.312,-13.678,3.72,.153).rotation.x=-.48
   caixa(fixos,chumbo,s*3.98,6.35,-13.75,3.82,.19,.12)
  }
 }
 return (c,baixo,alto,l)=>{
  const globo=descidaGlobo(c),{atual,antes,ganho,zoom,f,fase,previa}=l
  const t=quiet?0:c.b
  linha.pixel.value=l.pixel*(quiet?.54:.56+alto);linha.fase.value=fase
  linha.frente.value=l.frente;linha.padrao.value=atual.ritmo==='onda'?0:atual.ritmo==='par'?2:1
  canal.banho.value=l.wash;canal.recorte.value=l.frente;canal.varrer.value=l.onda;canal.dimmer.value=ganho
  for(const {s,j,laser,wash,spot,central,f:g,u,feixe,divisor,halo,piso} of corpos){
   apontarLuz(p,antes.desenho,previa,j,s,laser,wash,spot)
   apontarLuz(q,atual.desenho,fase,j,s,laser,wash,spot)
   p.lerp(q,f)
   if(central)p.set(s*(.52+j*.48+1.85*l.onda),.034,-10.2+2.76*cos(fase*tau+j*.81))
   // Os pares da treliça da pista entram em cascata, de dentro para fora.
   const par=central?clamp((globo-.09-.043*j)/.37,0,1):0
   const mirar=central?par*par*(3-2*par):!laser&&!wash&&!spot&&(j===1||j===5)?globo:0
   if(mirar>0)p.lerp(q.set(-.46,4.82-1.47*globo,-14.53),central?mirar:min(1,mirar*2.7))
   const d=dimmerLuz(antes.ritmo,previa,j,s)*(1-f)+dimmerLuz(atual.ritmo,fase,j,s)*f
   const canalMotor=central?(.26*l.wash+.64*l.pixel):laser?c.raio*l.laser:wash?l.wash:spot?c.lateral*ganho:c.canhao*ganho
   const v=mirar*(central?.81:1.21)*ganho+(1-.81*mirar)*canalMotor*(.16+.84*d)*(quiet?1:.81+.65*(laser?alto:baixo))+c.estalo*ganho*.65
   u.tempo.value=t;u.forma.value=['aberto','traco','facas','iris','flor'].indexOf(atual.recorte)
   u.tinta.value.copy(c.cores[laser?2:wash?1:spot?0:j%2]).lerp(branco,min(1,mirar+c.estalo+(!laser&&!wash&&j%3===0?.38:0)))
   u.nivel.value=v*(laser?3.1:wash?.49:spot?.8:1.38)
   halo.material.opacity=min(1,v*.93);halo.material.color.copy(u.tinta.value)
   if(piso)piso.position.copy(p)
   p.sub(g.position)
   const comprimento=p.length(),r=mirar>.4?(central?.078:.148):laser?.026:wash?1.62+zoom*2.54:spot?.55+zoom*1.16:.144+zoom*.49
   if(piso)piso.scale.set(2*r,2.57*r,1)
   g.quaternion.setFromUnitVectors(origem,p.normalize())
   feixe.scale.set(r,comprimento,r);feixe.visible=v>.002
   if(divisor){
    divisor.visible=mirar<.05&&!quiet&&l.prisma*v>.015
    divisor.material.uniforms.nivel.value=1.26*l.prisma*v
    divisor.scale.set(1.16+zoom,comprimento,1.16+zoom);divisor.rotation.y=.23*t+s*j
   }
  }
 }
}
