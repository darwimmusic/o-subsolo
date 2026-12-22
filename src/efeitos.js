'use strict'
// Somente cenografia digital. Todas as trajetórias são funções do tempo da música.
// Nenhuma partícula sobrevive a uma troca de faixa ou precisa de um temporizador.
function efeitosDaPista(){
 const u={tempoFX:{value:0},friaFX:{value:new T.Color()},quenteFX:{value:new T.Color()},
  secoFX:{value:0},idadeFX:{value:30},potFX:{value:0},chamaFX:{value:0},nFX:{value:ruído}}
 const grupoFX=grupo(pista,'Subsolo • vapor e faíscas')
 function lote(nome,n,corpo,cor,aditivo=false){
  const g=new T.PlaneGeometry(1,1,n*2-1,1),v=[],uv=[],idx=[]
  let seed=1877
  const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<n;i++){
   const a=rand(),b=rand(),c=rand()
   for(let j=0;j<4;j++){
    uv.push(j===1||j===2?1:-1,j>1?1:-1)
    v.push(i%4,a,b,c)
   }
   const k=4*i;idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  g.setIndex(idx)
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2))
  g.setAttribute('sorte',new T.BufferAttribute(new Float32Array(v),4))
  const comum=`uniform float tempoFX,secoFX,idadeFX,potFX,chamaFX;
   uniform vec3 friaFX,quenteFX; varying vec2 ponto;varying vec4 luz;varying vec2 base;`
  const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,transparent:true,depthWrite:false,
   ...(aditivo?{blending:T.AdditiveBlending}:{}),
   vertexShader:comum+`
    attribute vec4 sorte;
    void main(){
     vec3 r=sorte.yzw;
     float sinal=mod(sorte.x,2.)*2.-1.;
     float fila=step(1.5,sorte.x);
     vec3 o=vec3(sinal*(3.14+fila*1.74),1.11,-17.14);
     ponto=uv;base=r.xy;vec2 tamanho=vec2(.08);vec2 deslocamento=vec2(0.);
     `+corpo+`
     vec4 v=modelViewMatrix*vec4(o,1.);
     v.xy+=uv*tamanho+deslocamento;
     gl_Position=projectionMatrix*v;
    }`,
   fragmentShader:comum+`
    uniform sampler2D nFX;
    void main(){
     float d=dot(ponto,ponto);if(d>1.||luz.a<.002)discard;
     vec4 fim=luz;
     `+cor+`
     gl_FragColor=fim;
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`})
  const o=malha(grupoFX,g,m);o.frustumCulled=false;o.name=nome;o.userData.efeito=true
  o.renderOrder=aditivo?7:5
  return o
 }
 const nuvem=`
   vec2 q=base+ponto*.096+vec2(.0,-tempoFX*.016);
   float n=texture2D(nFX,q).r*.68+texture2D(nFX,2.43*q+base+tempoFX*.012).g*.32;
   fim.a*=smoothstep(.12,.86,n-.29*d+.14)*pow(1.-d,1.7);
   fim.rgb*=.43+n;
 `
 const gelo=lote('Gelo seco • lençol baixo',mobile?36:74,`
   float t=tempoFX*(.096+.09*r.z)+6.283*r.y;
   o=vec3((r.x-.5)*11.91+.86*sin(t),.14+.09*sin(t+5.*r.x),-16.3+7.56*r.y+.67*cos(t));
   tamanho=vec2(1.27+r.z*1.48,.22+.19*r.x);
   vec3 tom=mix(friaFX,quenteFX,.48+.43*sin(o.x+.27*t));
   luz=vec4(tom*.61+vec3(.222,.251,.287),secoFX*(.27+.18*r.y));
  `,nuvem)
 const jato=lote('Vapor • quatro colunas',mobile?72:144,`
   float t=idadeFX-r.x*.78-fila*.094;
   float fase=clamp(t/2.28,0.,1.);
   float altura=1.-pow(1.-fase,2.67);
   float vento=sin(3.71*t+6.28*r.z)*fase;
   o+=vec3(sinal*(.29*altura+.64*vento)+(.21+r.y)*(.29+r.z)*fase,altura*(3.14+1.25*r.y),-.39*fase);
   tamanho=vec2(.129+.64*altura+.45*fase,.33+.69*altura)*(.71+.61*r.z);
   vec3 tom=mix(friaFX,quenteFX,fila);
   luz=vec4(mix(vec3(.91,1.,1.07),tom,.29+.42*altura),potFX*smoothstep(0.,.12,t)*(1.-smoothstep(.09,1.,fase))*.59);
  `,nuvem)
 const fogo=lote('Incandescência • fonte em arco',mobile?424:992,`
   float t=idadeFX-r.x*.76-fila*.11;
   float fim=.59+.79*r.z;
   float valido=smoothstep(0.,.042,t)*(1.-smoothstep(.57,1.,t/fim));
   t=clamp(t,0.,fim);
   float vel=6.12+r.z*2.89;
   float vx=(r.y-.5)*2.48+sinal*(.1+fila*.64);
   o+=vec3(vx*t,t*(vel-5.08*t),sin(r.z*247.)*.47*t);
   vec2 dir=(modelViewMatrix*vec4(vx,vel-10.16*t,0.,0.)).xy;
   deslocamento=dir*uv.y*(.006+.007*r.x);
   tamanho=vec2(.008+.005*r.y);
   luz=vec4(mix(vec3(5.,2.82,1.24),vec3(3.4,.48,.029),t/fim),valido*chamaFX);
  `,`fim.a*=smoothstep(0.,.68,1.-d);`,true)
 const claridade=lote('Banho de âmbar',4,`
   o.y+=.63;tamanho=vec2(1.68,2.46);
   luz=vec4(2.1,.431,.044,chamaFX*smoothstep(0.,.082,idadeFX)*(1.-smoothstep(.39,1.52,idadeFX)));
  `,`fim.a*=exp(-d*4.8);`,true)
 return (seg,cue)=>{
  u.tempoFX.value=seg*(quiet?.14:1)
  u.friaFX.value.copy(cue.cores[1]);u.quenteFX.value.copy(cue.cores[0])
  u.secoFX.value=cue.gelo
  u.idadeFX.value=cue.idade
  u.potFX.value=quiet?0:cue.vapor
  u.chamaFX.value=quiet?0:cue.fogo
  gelo.visible=cue.gelo>.018
  jato.visible=u.potFX.value>.015&&cue.idade>=0&&cue.idade<3.25
  fogo.visible=claridade.visible=u.chamaFX.value>.015&&cue.idade>=0&&cue.idade<2.35
 }
}
