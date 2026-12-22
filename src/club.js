'use strict'
// Linguagem do clube • lâminas de cobre, treliças de aço, névoa e reflexos no piso.
function montarClube(){
 const fixos=grupo(pista,'Estrutura do salão')
 const ferro=aceso(0x262035,.49),chumbo=aceso(0x101125,.42),bronze=aceso(0x744138,.49)
 const roxo=aceso(0x3d183f,.42),azul=aceso(0x113774,.77),metalFrio=aceso(0x314576,.72)
 const brasa=aceso(0xff7b33,3.8),luzRosa=aceso(0xff1653,3.6),opala=aceso(0xa5f5ff,4.6)
 const gelo=aceso(0x135dff,3.1),lilas=aceso(0xb538ff,2.8)
 const pulso={value:.5},agudo={value:.18},tempo={value:0},suave={value:1}
 const halosBar=[]
 const canal={banho:{value:0},recorte:{value:0},varrer:{value:0},dimmer:{value:1},tema:{value:0},labareda:{value:0},nivel:{value:1},arte:{value:0},frio:{value:new T.Color(0x6431ec)},quente:{value:new T.Color(0xff2a45)},pico:{value:0}}
 const fitaRGB=new T.ShaderMaterial({
  uniforms:{...canal,pulso,agudo,tempo,ciclo:{value:0},vel:{value:0},trama:{value:0},neon:{value:0}},
  vertexShader:`varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 pos;
   uniform float pulso,agudo,ciclo,vel,trama,neon,pico,tema,tempo;
   uniform vec3 quente,frio;
   void main(){
    bool torre=pos.z< -20.9;
    bool balc=pos.x< -7.4&&!torre;
    bool disco=abs(pos.x+.46)<1.85&&pos.y>3.85&&abs(pos.z+14.53)<1.86;
    bool mesa=abs(pos.x)<2.52&&pos.z< -16.95&&pos.z> -18.;
    float indice=floor((abs(pos.x)-3.06)/.517+.5);
    float f=torre?(pos.y-1.655-.63*sin(indice*.86))/3.39:balc?(pos.z+17.34)/10.61:mesa?pos.x/4.92+.5:pos.z< -17.6?pos.y/2.4:(pos.z+21.)/15.62;
    if(disco)f=atan(pos.z+14.53,pos.x+.46)/6.283185+.5;
    float n=torre?54.:disco?144.:112.;
    float cel=floor(f*n)/n,centro=abs(cel-.5)*2.;
    float p=torre?indice*.106:.09*pos.y;
    float t=trama<.5?cel*sign(pos.x)+p:trama<1.5?centro-p:trama<2.5?cel+p:cel*2.+sin(indice*2.)*.15;
    float a=6.283185*(t-ciclo);
    float cran=pow(.5+.5*cos(a),3.);
    float filete=pow(.5+.5*cos(a+3.14),16.);
    float fase=.5+.5*sin(6.283185*(p+.42*cel-.57*ciclo)+tema);
    vec3 tinta=mix(quente,frio,fase);
    if(balc)tinta=mix(tinta,vec3(.97,.235,.031),.34);
    if(disco)tinta=mix(tinta,vec3(.97,.42,.116),.42);
    vec3 c=neon*(tinta*(.12+cran*(2.86+pulso)+agudo*.23)+mix(frio,vec3(1.),.46)*filete*(.54+vel));
    c+=vec3(1.,.85,.72)*pico*step(.54,cran);
    c*=.61+.39*smoothstep(.01,.144,fract(f*n));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const clubeMaterial=(f,extra={})=>new T.ShaderMaterial({uniforms:{pulso,agudo,tempo,suave,...canal,n:{value:ruído}},side:T.DoubleSide,
  vertexShader:`varying vec2 tc;
  void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 tc;
  uniform sampler2D n;uniform float banho,recorte,varrer,dimmer,pulso,agudo,tempo,suave,nivel,arte,pico,tema,labareda;uniform vec3 quente,frio;
  void main(){
   vec2 p=tc;
   vec3 cor=vec3(0.);
   @PROGRAMA
   gl_FragColor=vec4(cor,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`.replace('@PROGRAMA',f),...extra})
 const chao=clubeMaterial(`
  vec3 s=texture2D(n,p*4.5).rgb;
  vec2 d=vec2(p.x+(s.x-.5)*.039,p.y+(.5-s.y)*.018);
  float v=abs(d.x-.5);
  float reflexo=pow(max(.0,cos(71.*v+s.y*.57)),14.);
  float rosa=exp(-v*7.)*(.08+.39*d.y);
  float haze=sin(tempo*.281+d.x*20.);
  vec3 varal=mix(vec3(.17,.002,.069),vec3(.002,.066,.36),.5+.5*haze);
  cor=(.024+reflexo*.32+.18*v)*varal*(.64+pulso);
  cor+=vec3(.469,.003,.103)*rosa*(.38+pulso);
  cor+=vec3(.002,.087,.353)*exp(-abs(v-.368)*32.)*(.48+reflexo*.41);
  cor+=vec3(.362,.061,.004)*exp(-abs(p.x-.067)*37.);
  cor=mix(cor,mix(quente,frio,clamp(v*3.,0.,1.))*(.08+.93*reflexo+.46*rosa),.52)*(.28+.72*nivel);
  cor*=.39+.61*dimmer;
  cor+=mix(frio,quente,d.x)*banho*exp(-23.*abs(d.x-.5-.28*varrer))*(.29+reflexo);
  cor+=vec3(1.,.67,.36)*recorte*(.09+reflexo)*smoothstep(.28,1.,d.y);
  cor+=labareda*vec3(1.28,.187,.012)*exp(-34.*min(abs(v-.151),abs(v-.234)))*(.3+s.x);
  vec2 junta=abs(fract(p*vec2(14.,13.))-.5);
  cor*=(.45+s.x+s.z*.21)*(.54+.46*smoothstep(0.,.009,min(junta.x,junta.y)));
 `)
 const pisoReal=painel(pista,chao,0,.025,-13.56,20.9,17.65)
 pisoReal.rotation.x=-pi/2
 caixa(fixos,chumbo,0,4,-22.17,21,8,.28)
 caixa(fixos,noite,0,7.87,-13.58,21,.25,17.7)
 for(let s of [-1,1]){
  caixa(fixos,chumbo,10.18*s,3.95,-13.47,.31,8,17.64)
  caixa(fixos,ferro,s*5.86,3.9,-5.16,8.48,7.8,.24)
  // Galerias elevadas e nichos, com rodapé, fita de segurança e guarda-corpo.
  caixa(fixos,ferro,s*8.23,3.06,-13.13,3.69,.266,15.67)
  caixa(fixos,bronze,s*6.39,3.039,-13.14,.122,.221,15.64)
  caixa(fixos,fitaRGB,s*6.298,2.982,-13.13,.045,.029,15.62)
  for(let h of [3.29,3.61,4.14])caixa(fixos,h===4.14?metalFrio:ferro,s*6.419,h,-13.13,.046,.045,15.56)
  for(let j=0;j<31;j++){
   const z=-5.63-.5*j
   caixa(fixos,ferro,s*6.41,3.67,z,.038,.966,.034)
   if(j%5===1){
    caixa(fixos,chumbo,s*6.57,3.82,z,.304,7.67,.283)
    caixa(fixos,s===1?roxo:azul,s*6.398,3.8,z,.056,7.55,.067)
    for(let h of [.64,3.26,4.29,6.63])caixa(fixos,bronze,s*6.57,h,z,.357,.124,.33)
    filete(s*9.81,5.65,z, .14,.063,1.54,j%2?luzRosa:gelo)
   }
  }
  for(let j=0;j<7;j++){
   const z=-6.9-2.01*j
   caixa(fixos,roxo,s*9.83,5.13,z,.14,3.92,.89)
   caixa(fixos,fitaRGB,s*9.69,4.92,z,.041,1.53,.035)
   caixa(fixos,metalFrio,s*9.44,6.17,z,.63,.052,.028)
  }
  for(let i=0;i<5;i++){
   const k=grupo(fixos,'Módulo de som suspenso',s*5.57,6.28-i*.501,-17.29+i*.123)
   k.rotation.x=i*.114;k.rotation.y=-s*.195
   caixa(k,chumbo,0,0,0,1.27,.468,.863)
   caixa(k,noite,0,0,.438,1.21,.425,.055)
   for(const m of [-1,1]){caixa(k,ferro,m*.55,0,.471,.037,.402,.043);aro(k,ferro,.142,.013,.478).position.x=m*.288}
   caixa(k,gelo,0,-.16,.476,.036,.013,.015)
  }
  for(let i=0;i<7;i++){
   const x=s*(6.64+i*.473)
   caixa(fixos,ferro,x,3.91,-21.81,.29,7.38,.193)
   caixa(fixos,fitaRGB,x,3.112,-21.66,.024,4.95,.041)
  }
 }
 caixa(fixos,chumbo,0,5.57,-5.16,3.39,4.45,.32)
 function filete(x,y,z,w,h,d,m){return caixa(fixos,m,x,y,z,w,h,d)}
 // Treliça com diagonais e cabos de suspensão.
 for(let j=0;j<5;j++){
  const z=-7.3-3.29*j
  for(let h of [6.29,6.68])for(let o of [-.14,.14])caixa(fixos,metalFrio,0,h,z+o,19,.045,.045)
  for(let k=0;k<38;k++)for(let o of [-.14,.14]){
   const x=k*.5-9.24
   caixa(fixos,ferro,x,6.485,z+o,.637,.032,.032).rotation.z=(k%2?.661:-.661)
  }
  for(let s of [-1,1]){
   caixa(fixos,ferro,s*5.62,7.24,z,.032,1.4,.032)
   caixa(fixos,chumbo,s*5.64,7.48,z,.59,.511,3.36)
   caixa(fixos,roxo,s*5.64,7.19,z,.58,.061,3.36)
  }
 }
 // Recepção mais alta. Os pequenos degraus marcam a descida para a pista.
 for(let j=0;j<4;j++){
  const z=-6.26-j*.334,y=.335-.081*j
  caixa(fixos,ferro,0,y/2,z,12.5,y,2.2)
  caixa(fixos,gelo,0,y-.04,z-1.105,12.48,.009,.014)
 }
 for(let l of [-1,1]){
  for(let h of [.77,1.243])caixa(fixos,metalFrio,l*3.81,h,-7.21,4.42,.036,.06)
  for(let j=0;j<7;j++)caixa(fixos,ferro,l*(1.634+j*.716),.81,-7.21,.061,.98,.055)
  caixa(fixos,gelo,l*3.84,1.207,-7.21,4.47,.022,.041)
 }
 // Bar de cobre. Duas fileiras de garrafas retroiluminadas, copos e áreas de conversa.
 const bar=grupo(fixos,'Bar de cobre',-8.183,0,-12.04)
 let rndBar=61
 const sorte=()=>{rndBar=rndBar*16807%2147483647;return rndBar/2147483647}
 const bebidas=[aceso(0x2c8174,.68),aceso(0xc16e26,.78),aceso(0x176171,.69),aceso(0x4a2331,.77)]
 caixa(bar,ferro,0,.541,0,.824,1.06,10.46)
 caixa(bar,bronze,0,1.112,0,1.053,.103,10.73)
 caixa(bar,fitaRGB,.483,1.033,0,.037,.031,10.61)
 caixa(bar,fitaRGB,.444,.123,0,.019,.015,10.46)
 for(let j=0;j<68;j++)caixa(bar,bronze,.425,.59,j*.152-5.09,.031,.785,.044)
 for(let i=0;i<3;i++){
  const y=1.11+.517*i
  caixa(bar,bronze,-1.46,y,0,.529,.06,10.02)
  caixa(bar,fitaRGB,-1.236,y+.014,0,.039,.018,9.91)
  for(let k=0;k<39;k++){
   let z=-4.67+.244*k,x=-1.45+(sorte()-.5)*.129,h=.157+.129*sorte(),m=bebidas[k%4]
   haste(bar,m,vec(x,y+.034,z),vec(x,y+h,z),.052,.048,7)
   haste(bar,m,vec(x,y+h,z),vec(x,y+h+.132,z),.027,.018,7)
   caixa(bar,k%2?bronze:metalFrio,x+.042,y+.135,z,.019,.078,.08)
  }
 }
 for(let i=0;i<14;i++){
  let z=-4.68+i*.713
  haste(bar,i%2?bronze:metalFrio,vec(.24,1.168,z),vec(.24,1.295,z),.04,.051,10)
  if(i%3===1){
   haste(bar,ferro,vec(-.33,2.991,z),vec(-.33,2.324,z),.008)
   haste(bar,bronze,vec(-.33,2.32,z),vec(-.33,2.114,z),.075,.171)
   bola(bar,brasa,-.33,2.114,z,.084,.057,.084)
   halosBar.push(brilho(pista,-8.513,2.059,z-12.04,1.41,1.31,0xff6e20,.82))
  }
 }
 for(let i=0;i<5;i++){
  let z=-7.87-2.087*i
  caixa(fixos,roxo,9.28,.318,z,1.36,.595,1.908)
  caixa(fixos,bronze,9.88,.832,z,.19,.789,1.96)
  caixa(fixos,fitaRGB,9.739,1.192,z,.032,.02,1.82)
  haste(fixos,ferro,vec(8.14,0,z),vec(8.14,.86,z),.05)
  haste(fixos,bronze,vec(8.14,.861,z),vec(8.14,.915,z),.377,.377,20)
  for(let j=-1;j<=1;j+=2)haste(fixos,j===1?metalFrio:bronze,vec(8.14,.919,z+j*.154),vec(8.14,1.04,z+j*.154),.032,.044,10)
 }

 // Cabine, quatro toca-discos, mixer, retornos e subwoofers.
 caixa(fixos,chumbo,0,.535,-19.68,12.8,1.062,4.71)
 caixa(fixos,bronze,0,1.034,-17.3,12.81,.067,.051)
 caixa(fixos,ferro,0,1.544,-17.907,4.98,.956,.76)
 caixa(fixos,chumbo,0,2.016,-17.892,5.16,.091,.79)
 caixa(fixos,fitaRGB,0,1.94,-17.507,4.92,.015,.018)
 for(let j=0;j<96;j++)caixa(fixos,j%4?roxo:bronze,(j-47.5)*.051,1.48,-17.509,.024,.776,.033)
 for(let x of [-1.102,-.561,.561,1.102]){
  caixa(fixos,metalFrio,x,2.094,-17.95,.476,.079,.557)
  haste(fixos,chumbo,vec(x,2.13,-17.91),vec(x,2.153,-17.91),.137,.137,20)
  haste(fixos,gelo,vec(x,2.153,-17.91),vec(x,2.156,-17.91),.109,.109,20)
  caixa(fixos,gelo,x,2.216,-17.723,.239,.141,.019).rotation.x=.35
 }
 caixa(fixos,chumbo,0,2.117,-17.94,.534,.102,.516)
 for(let j=-4;j<=4;j++)for(let i=0;i<6;i++)caixa(fixos,i%3?ferro:j%2?luzRosa:gelo,j*.055,2.177,-18.14+.067*i,.025,.032,.025)
 for(let s of [-1,1]){
  for(let i=0;i<4;i++){
   let l=1.42*i+.73
   caixa(fixos,noite,l*s,.534,-17.236,1.4,1.06,.47)
   for(let n of [-1,1]){
    let x=l*s+.336*n
    const a=aro(fixos,ferro,.287,.024,-16.983);a.position.set(x,.59,-16.983)
    bola(fixos,chumbo,x,.59,-16.99,.225,.225,.032)
    filete(x,.138,-16.983,.424,.006,.007,brasa)
   }
  }
  for(let j=0;j<2;j++){
   const x=s*(2.134+j*.653)
   caixa(fixos,chumbo,x,2.349,-17.96,.543,.582,.52)
   filete(x,2.143,-17.692,.222,.013,.014,gelo)
  }
  for(let j=0;j<11;j++){
   const x=s*(3.16+j*.288)
   caixa(fixos,ferro,x,1.666,-17.89,.224,1.194,.27)
   caixa(fixos,fitaRGB,x,1.678,-17.745,.018,.838,.022)
  }
 }
 etiqueta(pista,'SUBSOLO',0,1.504,-17.469,3.92,.524,'#ffb499',.415)
 const atualizarPainel=instalarPainelSubsolo(pista,canal,pulso,agudo)
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=s*(3.06+j*.517),y=3.35+.63*sin(j*.86)
  caixa(fixos,ferro,x,3.464,-21.26,.294,4.96,.27)
  caixa(fixos,fitaRGB,x,y,-21.116,.042,3.39,.037)

 }
 // Pendente facetado preso às vigas. Os prismas espelhados têm reflexos móveis.
 const lustre=grupo(pista,'Coroa de prismas',-.46,4.82,-14.53)
 for(let i=0;i<3;i++){
  const r=1.7-i*.421,y=i*.291
  const a=aro(fixos,bronze,r,.052,0)
  a.position.set(-.46,4.62+y,-14.53);a.rotation.x=pi/2
  const b=aro(fixos,fitaRGB,r-.026,.012,0)
  b.position.copy(a.position);b.position.y-=.053;b.rotation.x=pi/2
  const n=72-16*i
  for(let j=0;j<n;j++){
   const t=j*tau/n,x=-.46+r*cos(t),z=-14.53+r*sin(t),h=4.62+y
   let d=.145+.106*(1+cos(t*5.3+i))+.25*(j%3===0?1:0)
   if(j%(n/4)===0)haste(fixos,bronze,vec(x,h,z),vec(x,6.4,-13.89),.015)
   caixa(fixos,j%6?bronze:metalFrio,x,h-d*.5,z,.046,d,.041).rotation.y=t
   caixa(fixos,fitaRGB,x,h-d,z,.029,.081,.029)
  }
 }
 const cine=instalarCinetica(fixos,canal,lustre)
 const moverLuz=instalarLuz(fixos,canal,chumbo,metalFrio,ferro)
 // Sombras de contato e plateia em uma chamada de desenho cada.
 const publico=criarPublico(pista,tempo,pulso,agudo,suave,canal)
 const sombra=aceso(0x020211,1,{map:grad,opacity:.94,depthWrite:false,transparent:true})
 for(let p of publico)if(p.piso<1)painel(fixos,sombra,p.x,.032,p.z,1.19,.88).rotation.x=-pi/2
 fixos.updateWorldMatrix(true,true)
 const inv=pista.matrixWorld.clone().invert(),lotes=new Map()
 fixos.traverse(a=>{
  if(!a.isMesh)return
  if(!lotes.has(a.material))lotes.set(a.material,[])
  lotes.get(a.material).push(a.geometry.clone().applyMatrix4(inv.clone().multiply(a.matrixWorld)))
 })
 for(let [m,gs] of lotes)malha(pista,T.mergeGeometries(gs),m)
 pista.remove(fixos)
 return {publico,atualizar(b,baixo,alto,cue){
  const {cores,modo,estalo}=cue
  const l=conduzirLuz(cue,partituraAtiva)
  const t=quiet?0:b,vel=quiet?.17:.32+.21*sin(.785*t)+.44*alto
  const base=l.ganho*cue.neon
  const u=fitaRGB.uniforms
  u.ciclo.value=quiet?0:t*.125+.35*l.onda
  u.trama.value=(cue.i+cue.tema)%4;u.vel.value=vel;u.neon.value=base*(.74+l.pixel*.58)
  for(let i=0;i<halosBar.length;i++){
   const m=halosBar[i].material
   m.opacity=base*(.3+.45*(.5+.5*cos(.79*t-i*1.31)));m.color.copy(cores[0]).lerp(cores[1],.5+.5*sin(.392*t-i))
  }
  canal.tema.value=cue.tema;canal.labareda.value=quiet?0:cue.brilhoFogo
  canal.nivel.value=cue.parede;canal.arte.value=modo
  atualizarPainel(cue)
  canal.frio.value.copy(cores[1]);canal.quente.value.copy(cores[0]);canal.pico.value=estalo
  luzRosa.color.copy(cores[0]).multiplyScalar(base*(2.21+baixo)+estalo)
  gelo.color.copy(cores[1]).multiplyScalar(base*(2.57+.9*alto)+estalo)
  lilas.color.copy(cores[2]).multiplyScalar(base*1.9)
  brasa.color.setHex(0xff7738).multiplyScalar(.05+base*(1.72+vel))
  opala.color.copy(cores[2]).multiplyScalar(.03+l.ganho*(.19+2.8*cue.canhao+estalo*3.2))
  suave.value=cue.corpo
  tempo.value=t;pulso.value=quiet?.44:baixo;agudo.value=quiet?.25:alto
  moverLuz(cue,baixo,alto,l)
  cine(cue,l,baixo,alto)
 }}
}
// O pós-processamento é restrito à pista. A bruma segue a distância real até cada superfície.
let lenteSubsolo
function renderClube(){
 const escala=min(1,(mobile?1016:1680)/max(res.x,res.y))
 const w=Math.floor(res.x*escala),h=Math.floor(res.y*escala)
 if(!lenteSubsolo){
  const hdr=film.extensions.has('EXT_color_buffer_float')
  const rt=new T.WebGLRenderTarget(w,h,{...(hdr?{type:T.HalfFloatType}:{}),minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true})
  rt.texture.generateMipmaps=true;rt.depthTexture=new T.DepthTexture(w,h)
  const post=new T.Scene(),olho=new T.PerspectiveCamera()
  const mat=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{cena:{value:rt.texture},prof:{value:rt.depthTexture},batida:{value:0},az:{value:0}},
  vertexShader:`varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 tc;uniform sampler2D cena,prof;
   uniform float batida,az;
   void main(){
    vec2 p=tc-.5;
    float d=.026*190./max(.026,190.-texture2D(prof,tc).x*(190.-.026));
    vec3 base=textureLod(cena,tc,0.).rgb;
    vec3 b1=textureLod(cena,tc,2.4).rgb;
    vec3 b2=textureLod(cena,tc,4.05).rgb;
    vec3 b3=textureLod(cena,tc,5.82).rgb;
    vec3 halo=max(vec3(0.),b1-.19)*.21+max(vec3(0.),b2-.071)*.34+b3*.235;
    float haze=1.-exp(-.0062*d*d);
    float rosa=smoothstep(.17,.86,cos(az+p.x*1.61));
    vec3 nevoa=mix(vec3(.019,.037,.151),vec3(.191,.004,.061),rosa);
    nevoa+=b3*.31;
    vec3 c=base*.79+halo*.88;
    c=c*(1.-haze*.32)+haze*nevoa*(.37+.36*batida);
    c*=1.-.61*smoothstep(.041,.62,dot(p,p));
    c=pow(max(c,vec3(0.)),vec3(1.105,1.105,1.064));
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy,vec2(13.41,78.22)))*42714.41)-.5)*.021;
   }`})
  malha(post,new T.PlaneGeometry(2,2),mat).frustumCulled=false
  lenteSubsolo={rt,post,olho,mat}
 }
 const {rt,post,olho,mat}=lenteSubsolo
 rt.setSize(w,h)
 mat.uniforms.batida.value=quiet?.42:show.batida;mat.uniforms.az.value=yaw+acessoShow.angulo
 piso.visible=false;film.setRenderTarget(rt);film.render(mundo,cam)
 film.setRenderTarget(null);piso.visible=true;film.render(post,olho)
}
