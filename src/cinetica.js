'use strict'
// Cada trio indica a cena de descida, a de recolhimento e o curso do guincho.
// A posição vem do áudio inclusive ao saltar de uma cena para outra.
const passagensGlobo=[
 [[14,17,1],[34,37,.86]], // Suspensão, Órbita
 [[6,8,.84],[16,18,1]],   // Reflexo, Pôr do sol
 [[11,13,1],[18,20,.76]], // Poço de luz, Reflexo azul
 [[6,9,.79],[19,22,1]],   // Órbitas, Aurora e Anéis
 [[7,9,1]],               // Câmera lenta
 [[14,16,1],[21,23,.86]]  // Respirar, Chuva fria
]
function descidaGlobo(c){
 if(quiet)return 0
 for(const [inicio,fim,curso] of passagensGlobo[c.tema]){
  if(c.i<inicio||c.i>fim)continue
  const t=c.i===inicio?c.u:c.i===fim?1-c.u:1
  return curso*t*t*(3-2*t)
 }
 return 0
}
function instalarCinetica(fixos,canal,lustre){
 // Duas filas completas e uma recortada em torno da coroa. A haste e os
 // três cabos de cada aro compartilham a mesma malha deformada no GPU.
 const aros=[],pecas=[],metal=aceso(0x393247,.69)
 const x0=-.46,z0=-14.53
 caixa(fixos,metal,x0,6.31,-14.13,.091,.092,.89)
 caixa(fixos,metal,x0,6.22,z0,.24,.18,.21)
 function colocar(g,id,tipo){
  const p=g.attributes.position,d=new Float32Array(4*p.count)
  for(let i=0;i<p.count;i++){
   d[i*4]=id
   d[i*4+1]=p.getX(i)
   d[i*4+2]=p.getZ(i)
   d[i*4+3]=tipo===2?2:p.getY(i)>0?0:1
  }
  g.setAttribute('suspensao',new T.BufferAttribute(d,4))
  pecas.push(g)
  return g
 }
 function cabo(id,x,z,dx,dz,h,r){
  const g=new T.CylinderGeometry(r,r,1,5,1,true).translate(dx,.5,dz)
  colocar(g,id,1)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const topo=p.getY(i)>.5
   const trilho=id===aros.length?0:Math.sign(dz)*.14
   p.setXYZ(i,x+p.getX(i),topo?h:0,z+p.getZ(i)+(topo?trilho-dz:0))
  }
 }
 for(let fila=0;fila<3;fila++)for(let j=-3.5;j<=3.5;j++){
  if(fila===2&&Math.abs(j)<2)continue
  const x=j*1.38,z=-7.3-3.29*fila,id=aros.length
  aros.push({fila,j,raio:Math.hypot(j,fila*1.65),polar:Math.atan2(fila-1,j)})
  const g=new T.TorusGeometry(.56,.051,8,40).rotateX(pi/2)
  colocar(g,id,2).translate(x,0,z)
  for(let k=0;k<3;k++){
   const a=pi/2+tau*k/3
   cabo(id,x,z,.56*cos(a),.56*sin(a),6.29,.009)
  }
 }
 cabo(aros.length,x0,z0,0,0,6.22,.021)
 const motores=new Float32Array(4*(aros.length+1))
 const u={frio:canal.frio,quente:canal.quente,motor:{value:motores},giro:{value:0},
  intensidade:{value:0},reflexo:{value:0},altura:{value:4.82},led:{value:0},acento:{value:0}}
 const rig=malha(pista,T.mergeGeometries(pecas),new T.ShaderMaterial({uniforms:u,
  vertexShader:`
   attribute vec4 suspensao;
   uniform vec4 motor[${aros.length+1}];
   varying float energia,ledAtivo,posArco,tom;
   void main(){
    vec4 m=motor[int(suspensao.x)];
    vec3 p=position;
    if(suspensao.w>.5)p.y+=m.x+dot(suspensao.yz,m.yz);
    energia=m.w;
    ledAtivo=step(1.5,suspensao.w);
    posArco=uv.x;
    tom=position.x*.55+position.z*.72;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,fragmentShader:`
   uniform float led,acento;
   uniform vec3 quente,frio;
   varying float energia,ledAtivo,posArco,tom;
   void main(){
    vec3 tinta=mix(quente,frio,.5+.5*sin(tom+6.283185*posArco+led));
    float setor=.5+.5*cos(12.56637*posArco-led*2.+tom);
    // A fita contínua sustenta o contorno. Um núcleo quente percorre os setores.
    vec3 fita=(tinta+.096)*energia*(1.04+2.32*setor*setor)+acento*.96;
    fita+=vec3(.34,.38,.44)*energia*pow(setor,6.);
    gl_FragColor=vec4(mix(vec3(.044,.038,.061)+tinta*.063,fita+.012,ledAtivo),1.);
   }`}))
 rig.name='Aros LED e cabos de suspensão'
 rig.frustumCulled=false
 // Os espelhos quantizam a normal em facetas. O reflexo do teto e das
 // barras de luz muda com a posição do observador e o giro do globo.
 const esfera=malha(lustre,new T.SphereGeometry(.56,48,32),new T.ShaderMaterial({uniforms:u,
  vertexShader:`
   varying vec2 st;
   varying vec3 olhar;
   void main(){
    st=uv;
    olhar=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec3 olhar;
   varying vec2 st;
   uniform vec3 quente,frio;
   uniform float giro,intensidade,reflexo;
   void main(){
    vec2 grade=vec2(56.,28.);
    vec2 cel=st*grade;
    vec2 ang=(floor(cel)+.5)/grade*vec2(6.283185,3.141593);
    float a=ang.x+giro;
    vec3 n=vec3(-cos(a)*sin(ang.y),-cos(ang.y),sin(a)*sin(ang.y));
    vec3 r=reflect(normalize(olhar),n);
    float l=.5+.5*sin(19.*r.y+4.*r.z);
    float p=.5+.5*cos(18.*r.x+7.*r.y);
    vec3 base=mix(frio,quente,.5+.5*r.x);
    vec3 prata=vec3(.81,.92,1.);
    vec3 ambiente=base*(.22+.72*l)+prata*(.12+.22*p);
    float fita=smoothstep(.93,1.,l)+.62*smoothstep(.89,.99,p);
    float flash=pow(max(0.,dot(vec3(abs(r.x),r.yz),normalize(vec3(.75,.58,-.31)))),64.);
    vec2 v=abs(fract(cel)-.5);
    float junta=1.-.88*smoothstep(.39,.49,max(v.x,v.y));
    vec3 cor=(ambiente+prata*fita)*intensidade+prata*flash*(1.8*intensidade+4.*reflexo);
    gl_FragColor=vec4(cor*junta,1.);
   }`}))
 esfera.name='Globo de espelhos'
 // Uma única projeção aditiva na área útil da pista. Os pontos percorrem
 // arcos, com escala e alongamento determinados pela altura da esfera.
 const manchas=painel(pista,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
  blending:T.AdditiveBlending,vertexShader:`
   varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 st;
   uniform float altura,reflexo,giro;
   uniform vec3 quente,frio;
   void main(){
    vec2 p=vec2((st.x-.5)*12.6+.46,(.5-st.y)*9.66+2.30);
    float a=cos(2.*giro),b=sin(2.*giro);
    vec2 proj=mat2(a,b,-b,a)*p;
    vec2 grade=proj*12./sqrt(dot(p,p)+altura*altura);
    vec2 i=floor(grade);
    vec2 d=fract(grade)-.5;
    float f=fract(sin(dot(i,vec2(7.43,29.4)))*1374.13);
    d+=.23*vec2(cos(f*29.),sin(f*27.));
    float r=dot(d,d);
    float luz=(1.-smoothstep(.005,.028,r))+.27*exp(-15.*r);
    float borda=max(abs(st.x-.5),abs(st.y-.5));
    float v=luz*smoothstep(.12,.88,f)*(1.-smoothstep(.43,.5,borda));
    vec3 cor=mix(vec3(.89,.96,1.),mix(frio,quente,f),.39);
    gl_FragColor=vec4(cor,v*reflexo);
   }`}),0,.037,-12.23,12.6,9.66)
 manchas.rotation.x=-pi/2
 manchas.name='Reflexos do globo na pista'
 // A velocidade mecânica é mais lenta que o chase de LED. Os movimentos
 // de cada música usam a mesma fase absoluta em ambas as pontas do fade.
 function faseMotor(tema,desenho,a,t){
  const {j,fila,polar,raio}=a
  let f
  switch(tema){
   case 0:f=t-1.57*fila-.78*j;break                      // passarela diagonal
   case 1:f=t-1.64*fila+.89*sin(.91*j+.5*t);break         // ondas de maré
   case 2:f=t+pi*(fila+Math.floor(Math.abs(j)));break     // blocos alternados
   case 3:f=t+polar*2;break                               // dipolo
   case 4:f=t+Math.sign(j)*pi/2-.92*fila;break             // metades opostas
   default:f=t-raio*1.6+.7*cos(t+fila)                    // expansão radial
  }
  switch(desenho){
   case 'coroa':case 'arco':return f+polar
   case 'leque':case 'centro':return f-.86*Math.abs(j)
   case 'coluna':case 'cortina':return f+j*.54
   case 'tesoura':case 'asa':return f+Math.sign(j)*1.28
   default:return f
  }
 }
 return (c,l,baixo,alto)=>{
  const d=descidaGlobo(c),b=quiet?0:c.b
  const y=4.82-1.47*d,giro=b*tau/96
  const pulso=quiet?0:baixo,agudo=quiet?0:alto,acento=show.strobo&&!quiet?c.estalo:0
  const ganho=l.ganho
  u.led.value=b*tau/8
  u.acento.value=ganho*acento
  u.altura.value=y;u.giro.value=giro
  u.intensidade.value=.035+ganho*(.18+.32*c.neon+.52*d+.17*agudo)
  u.reflexo.value=d*ganho*(.69+.25*pulso+.51*agudo+.53*acento)
  manchas.visible=u.reflexo.value>.002
  lustre.position.set(x0,y,z0)
  lustre.rotation.y=giro
  const haste=aros.length*4
  motores[haste]=y+.48
  const t=b*tau/[16,24,16,32,16,16][c.tema]
  // Um compasso de aceleração mecânica, independente dos cortes de dimmer.
  const v=clamp(l.fase*l.atual.periodo/4,0,1),m=v*v*(3-2*v)
  const amplitude=l.antes.wash*(1-m)+l.atual.wash*m
  const curso=quiet?0:(.34+.32*amplitude)*(1-.73*d)
  const luz=ganho*(.11+.56*c.neon+.21*pulso)*(1-.54*d)+.24*l.pixel
  for(let i=0;i<aros.length;i++){
   const a=aros[i],k=i*4
   const f=faseMotor(c.tema,l.atual.desenho,a,t)
   const p=faseMotor(c.tema,l.antes.desenho,a,t)
   const onda=sin(p)*(1-m)+sin(f)*m
   const inclinacao=cos(p)*(1-m)+cos(f)*m
   motores[k]=5.18+.42*d+curso*onda
   motores[k+1]=curso*.42*inclinacao
   motores[k+2]=curso*.29*onda
   motores[k+3]=luz*(quiet?.65:.99-.29*onda)
  }
 }
}
