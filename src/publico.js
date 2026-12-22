'use strict'
// Público do Subsolo. Perfis corporais em metros. Cada vértice carrega a pose local,
// a posição de implantação e os controles de quadril, tórax, ombro e cotovelo.
function criarPublico(casa,tempo,grave,agudo,suave,canal){
 const xyz=[],tintas=[],poses=[],ancoras=[],art=[],indices=[],pessoas=[]
 let prng=18229
 const r=()=>{prng=(1664525*prng+1013904223)>>>0;return prng/4294967296}
 const um=a=>a[Math.floor(r()*a.length)]
 const peles=[0x985640,0x5e3325,0xd58561,0x9d5c41,0x72371f,0xffbf95,0xac775c,0xcc906a]
 // Cada linha dirige corte, paleta, cabelo, gesto, cadência e detalhe de silhueta.
 // A ficha do elenco é gerada da mesma lista usada para vestir os personagens.
 const estilos=[
  ['Luma','acid house',0xb2f234,0x1d252a,0xff6389,6,0,1,'dois coques, pulseiras e braços abertos'],
  ['Íris','cybergoth',0x14111b,0x251b35,0x67f7e4,7,2,.5,'tranças longas, visor e balanço lateral'],
  ['Téo','UK garage',0x366dad,0x222639,0xffc86c,1,6,.5,'boné, jaqueta esportiva e ombro solto'],
  ['Rubi','industrial',0x401728,0x161318,0xff5134,8,7,1,'crista, tiras cruzadas e batida de cabeça'],
  ['Sol','disco',0xb4783a,0x381630,0xffe29c,3,1,.5,'cachos arredondados, metal dourado e quadril marcado'],
  ['Nox','minimal',0x101620,0x1a2335,0xb7cbff,0,5,.5,'gola alta, óculos finos e mão no ouvido'],
  ['Dara','trance',0x379693,0x17384e,0x9cffff,4,0,.5,'cabelo comprido, top e braços no alto'],
  ['Max','breakbeat',0x832522,0x363753,0xffeecc,9,4,1,'gorro, faixas claras e passos rápidos'],
  ['Lua','darkwave',0x2c142e,0x110e19,0xc17cff,5,7,.5,'cabelo violeta, saia e balanço lento'],
  ['Bia','hyperpop',0xeb427a,0x4435a4,0xffe3ff,6,2,1,'coques, lentes rosas e acentos com uma mão'],
  ['Davi','tech house',0x365841,0x151d1f,0xc8e478,0,3,1,'bolsa transversal, calça cargo e passo baixo'],
  ['Kai','electro',0xcdced9,0x1f2f41,0x46bbff,1,1,1,'prata, viseira azul e gestos secos']
 ]
 const nomes='Alex Cris Jo Mel Léo Lis Sam Ravi Nina Luca Kim Rafa Vic Ivo Luz Gil Ari Bela Dante Fran Gael Cora'.split(' ')
 const elenco=estilos.map(()=>0)
 const gestos=['bate o pé no grave','dança em meia velocidade','marca o contratempo com o ombro','dá passos largos','acompanha o bumbo com a cabeça','balança o tronco de um lado a outro']
 const ritmos=[1,.5,1,1,1,.5]
 const cabelos=[0x110f11,0x23151a,0x41261c,0x1b1316,0x101024,0x774633,0x90623d,0x292726]
 let estilo,base,angulo,passo,fase,escala,tom,braco=0,junta=vec(),classe,material=0
 function cor(x,k=0){tom=new T.Color(x);material=k}
 function vertice(x,y,z){
  xyz.push(x*escala,y*escala,z*escala)
  tintas.push(tom.r,tom.g,tom.b,material)
  poses.push(angulo,passo,fase,classe+estilo/32)
  ancoras.push(base.x,base.y,base.z,escala)
  art.push(braco,junta.x,junta.y,junta.z)
 }
 function faixas(n,m,fn){
  let p=xyz.length/3
  for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
   fn(i,tau*j/m)
   if(i<n){
    let a=p+i*m+j,b=p+i*m+(j+1)%m
    indices.push(a,a+m,b,b,a+m,b+m)
   }
  }
 }
 // Perfil em Y com seções elípticas deslocadas. A frente do personagem aponta para +Z.
 function perfil(per,x=0,z=0,m=12){
  faixas(per.length-1,m,(i,a)=>{
   let [h,w,d,f=0,j=0]=per[i]
   vertice(x+w*cos(a)+j,h,z+d*sin(a)+f)
  })
 }
 function volume(x,y,z,w,h,d,det=8){
  faixas(6,det,(i,a)=>{
   let b=(i/6-.5)*pi
   vertice(x+w*cos(a)*cos(b),y+h*sin(b),z+d*sin(a)*cos(b))
  })
 }
 function hasteHumana(a,b,partes,m=9){
  const e=b.clone().sub(a),n=e.clone().normalize(),x=vec(0,0,1)
  if(abs(n.z)>.94)x.set(1,0,0)
  x.cross(n).normalize()
  const z=x.clone().cross(n)
  faixas(partes.length-1,m,(i,t)=>{
   const [fr,l,d=l]=partes[i],p=a.clone().addScaledVector(e,fr).addScaledVector(x,cos(t)*l).addScaledVector(z,sin(t)*d)
   vertice(p.x,p.y,p.z)
  })
 }
 function pessoa(x,z,yaw,tipo='danca',piso=.03,modo=-1){
  const dj=tipo==='dj',par=tipo==='bar',balcao=tipo==='alto'
  base=vec(x,piso,z);angulo=yaw;fase=r()*tau;classe=dj?2:par?1:balcao?3:0
  estilo=dj?12:tipo==='danca'&&z===-9.35?(x<0?1:0):(pessoas.length*7+Math.floor(r()*4))%estilos.length
  const perfilClube=estilos[estilo]||['Residente','DJ',0x151523,0x171929,0xff7486,2,4,1,'fone']
  const [nome,estetica,casaco,jeans,destaque,pente,gesto,cadencia,assinatura]=perfilClube
  const n=dj?0:elenco[estilo]++,apelido=n?nomes[(n*3+estilo)%nomes.length]+' '+nome:nome
  fase+=n*.32
  escala=dj?1.08:.92+r()*.162
  const jeito=dj?0:Math.floor(fase*5)%gestos.length
  const temperamento=dj?'escuta a prévia no fone':gestos[jeito]
  passo=n&&jeito<2?ritmos[jeito]:cadencia
  const fina=dj||[0,1,6,8,9].includes(estilo)||r()<.34,larga=!fina&&r()<.46
  let pele=um(peles),roupa=new T.Color(casaco).offsetHSL(.033*sin(n*2.3),0,.056*sin(n*3.79))
  let calca=new T.Color(jeans).offsetHSL(.046*sin(fase),0,.043*sin(fase*2)),cabelo=dj?0x111021:um(cabelos)
  const W=(fina?.168:larga?.223:.191)+.009*sin(fase),semManga=[0,1,3,4,6,9].includes(estilo)
  const cabeloTipo=pente,penteado=r(),postura=modo<0||z===-9.35?gesto:modo
  pessoas.push({x,z,tipo,piso,fase,apelido,estetica,assinatura,temperamento,postura,escala,passo})
  braco=0
  for(let l of [-1,1]){
   const F=.115+r()*.085,B=(r()-.5)*.185,C=r()*.039
   cor(0x12131f)
   volume(l*F,.076,B+.059,.068,.059,.138)
   cor(0x756e71)
   volume(l*F,.035,B+.067,.069,.02,.134)
   cor(calca)
   const t=fina?.83:1
   perfil([[.1,.055*t,.06,B,l*F],[.14,.066*t,.07,B,l*F],[.32,.082*t,.089,B+C,l*(F*.81+.02)],[.51,.079*t,.083,C+.034,l*F*.84],[.62,.092*t,.093,.028,l*F*.82],[.8,.114*t,.121,-.012,l*.101],[.934,.099*t,.106,-.032,l*.07]],0,0,9)
  }
  cor(calca)
  perfil([[.805,.145,.101],[.894,.176,.13,-.014],[.993,.149,.104],[1,.126,.09]])
  cor(pele)
  perfil([[.969,.137,.105],[1.071,.132,.094],[1.227,W*.84,.107],[1.367,W*.90,.103],[1.416,.094,.074],[1.45,.071,.073],[1.542,.061,.057,.007]])
  const corto=semManga&&fina&&estilo!==4&&(n%2===0||estilo===6)
  cor(roupa,dj?.2:estilo===4||estilo===11?.37:.17)
  perfil([[corto?1.12:.886,corto?.145:W*.902,corto?.105:.148,-.01],[corto?1.14:.921,corto?.149:W*.918,corto?.109:.147],[corto?1.157:1.038,fina?.146:W*.91,fina?.115:.136],[1.211,W*.956,.14,.013],[1.279,W*.981,.138,.01],[1.352,W+.007,.129],[1.386,W-.01,.121],[1.405,W*.71,.092],[1.429,.083,.077]],0,0,16)
  if(estilo===8){
   cor(0x150e1f)
   perfil([[.595,.256,.188],[.638,.247,.186],[.853,.199,.157],[.998,.167,.132]],0,0,18)
   cor(destaque,.43);perfil([[.6,.257,.19],[.614,.255,.19]],0,0,18)
  }
  if([3,10,5].includes(estilo)){
   for(const l of estilo===3?[-1,1]:[1]){
    cor(0x14131a)
    for(const f of [-1,1]){
     const a=vec(-l*.144,1.004,f*.087),b=vec(0,1.2,f*.154),d=vec(l*.141,1.381,f*.093)
     for(const [p,q] of [[a,b],[b,d]])hasteHumana(p,q,[[0,.027,.011],[1,.028,.012]],6)
    }
   }
   cor(0x282734);volume(-.07,1.115,-.142,.119,.073,.04,9)
   cor(destaque,.41);volume(-.063,1.135,-.181,.043,.007,.004,6)
  }else if(estilo===2||estilo===7||estilo===11){
   cor(destaque,.39)
   for(const h of [1.252,1.287])perfil([[h,W+.008,.149,.01],[h+.017,W+.009,.15,.01]],0,0,15)
  }else{
   cor(destaque,.6);perfil([[1.423,.096,.087],[1.451,.078,.08]],0,0,12)
   const radio=corto?.155:W*.93
   perfil([[corto?1.12:.904,radio,.151],[corto?1.137:.925,radio,.151]],0,0,15)
   for(let i=-2;i<=2;i++)volume(i*.021,1.266,-.137,.006,.018+.046*(.5+.5*sin(fase+i*1.23)),.006,5)
  }
  if(estilo===5||estilo===7){
   cor(roupa);perfil([[1.35,.155,.14,-.046],[1.436,.123,.114,-.042],[1.481,.112,.101,-.03],[1.462,.079,.082]],0,0,14)
  }
  // Mandíbula, nariz, orelhas, sobrancelhas e óculos.
  cor(pele)
  perfil([[1.46,.028,.036,.063],[1.481,.059,.071,.038],[1.522,.077,.094,.023],[1.584,.093,.105,.016],[1.625,.091,.1,.014],[1.666,.096,.103,.013],[1.713,.075,.079,.003],[1.738,.034,.049]],0,0,14)
  volume(0,1.563,.118,.014,.023,.017)
  // Traços em relevo para a luz lateral, com a íris sob a pálpebra.
  for(let lado of [-1,1]){
   cor(0xb29384);volume(.038*lado,1.59,.112,.017,.005,.005)
   cor(0x301f25);volume(.037*lado,1.59,.117,.0055,.005,.002)
   volume(.038*lado,1.596,.114,.02,.002,.003)
  }
  cor(0x6f3733);volume(0,1.526,.117,.025,.005,.003)
  cor(pele)
  for(let l of [-1,1]){
   volume(.091*l,1.562,.007,.015,.031,.018)
   if(fina){cor(0xe3bd82,.52);volume(l*.097,1.529,.024,.009,.019,.009,5);cor(pele)}
  }
  if(estilo===8)cabelo=0x6f2c98
  cor(cabelo)
  for(let l of [-1,1])volume(l*.039,1.612,.112,.03,.005,.006)
  perfil([[1.509,.079,.056,-.047],[1.583,.104,.086,-.032],[1.663,.105,.117,-.001],[1.712,.097,.104,-.007],[1.752,.064,.075],[1.761,.002,.003]],0,0,15)
  if(cabeloTipo===2){
   volume(0,1.744,-.078,.081,.078,.083,11)
   if(dj)cor(0xdf356c,.61)
   volume(0,1.712,-.079,.072,.018,.078,10)
  }else if(cabeloTipo===3){
   for(let i=0;i<21;i++){
    const a=i*2.4,s=.061+r()*.029
    volume(s*cos(a),1.671+r()*.058,s*sin(a)-.013,.042,.053,.043,7)
   }
  }else if(cabeloTipo===4||cabeloTipo===5){
   perfil([[1.23+penteado*.16,.116,.066,-.121],[1.45,.125,.076,-.076],[1.59,.111,.094,-.038],[1.687,.105,.101,-.027]])
   for(let l of [-1,1])volume(.091*l,1.513,-.007,.026,.173,.065)
  }else if(cabeloTipo===1){
   cor(roupa)
   volume(0,1.701,.001,.115,.072,.129,12);volume(0,1.678,.104,.116,.009,.104,12)
  }
  if(cabeloTipo===6){
   for(const l of [-1,1]){
    cor(destaque,.36);volume(l*.082,1.739,-.043,.058,.061,.057,10)
    cor(cabelo);volume(l*.097,1.758,-.051,.055,.054,.052,10)
   }
  }else if(cabeloTipo===7){
   for(let i=-2;i<=2;i++){
    cor(i%2?destaque:0x20202f,.29)
    const a=vec(i*.04,1.704,-.077),b=vec(i*.047,1.51,-.137),d=vec(i*.059,1.176+.052*sin(fase+i),-.179)
    hasteHumana(a,b,[[0,.025],[1,.024]],7);hasteHumana(b,d,[[0,.024],[.89,.018],[1,.006]],7)
   }
  }else if(cabeloTipo===8){
   cor(destaque,.33)
   for(let i=0;i<6;i++)volume(0,1.736-.007*(i-2)**2,.079-i*.034,.026,.074,.021,7)
  }else if(cabeloTipo===9){
   cor(0xad3027);volume(0,1.713,0,.116,.096,.128,14)
   cor(0x802426);perfil([[1.648,.115,.127],[1.704,.118,.129]],0,0,14)
  }
  if(dj||penteado>.83||[1,5,9,11].includes(estilo)){
   cor([1,9,11].includes(estilo)?destaque:0x090811,.35)
   for(let l of [-1,1])volume(l*.04,1.591,.115,.046,.022,.012)
   volume(0,1.595,.118,.023,.007,.009)
  }
  if(dj)for(let l of [-1,1]){
   cor(0x13131f);volume(.103*l,1.581,0,.036,.064,.061)
   cor(0x78fff9,1);volume(.136*l,1.584,0,.006,.038,.036)
  }

  for(const l of [-1,1]){
   const alto=!par&&!dj&&(postura===0||postura===1&&l>0||postura===2&&l<0||postura===3&&l===1)
   const solto=!alto&&(par||postura===4||postura===6||balcao)
   const d=vec(l*W,1.344,0),e=vec(l*(W+.05+r()*.081),1.036+r()*.061,.082)
   let mao=vec((W+.089)*l,.896,.252),item=false
   if(alto){
    e.set(l*(W+.126+r()*.109),1.568+r()*.071,.096)
    mao.set(e.x+l*(r()-.65)*.196,e.y+.285,.095+r()*.114)
   }else if(solto){
    mao.set(l*(W-.062),1.183+r()*.155,.344);item=r()<.32
   }else if(postura===7){
    mao.set(l*(W+.037),.826,.01)
   }else if(postura===5&&l===1){
    e.set(l*.422,1.231,.141);mao.set(l*.194,1.507,.161)
   }
   if(dj){
    e.set(.362*l,1.126,.111)
    mao.set(l<0?-.108:.206,l<0?1.096:1.047,.391)
   }
   junta=e;braco=l
   cor(pele)
   volumenBrazo(d,e,mao,l,semManga,roupa,pele,alto)
   if(item){
    cor(0xf38a48,.64);hasteHumana(mao.clone().add(vec(0,-.043,0)),mao.clone().add(vec(0,.092,0)),[[0,.029],[.72,.039],[1,.041]],10)
   }
  }
 }
 function volumenBrazo(d,e,mano,l,sem,blusa,pele,alto){
  const topo=d.clone().lerp(e,.39+.17*sin(fase))
  volume(d.x,d.y,d.z,.066,.067,.066)
  hasteHumana(d,e,[[0,.065],[.17,.071],[.38,.063],[.56,.065],[.79,.051],[1,.043]])
  if(!sem){
   cor(blusa);volume(d.x,d.y,d.z,.085,.08,.085)
   hasteHumana(d,topo,[[0,.08],[.68,.088],[1.12,.09]])
  }
  cor(pele);volume(e.x,e.y,e.z,.044,.046,.044)
  braco=l*2
  hasteHumana(e,mano,[[0,.044],[.16,.049],[.34,.046],[.66,.034],[.88,.026],[1,.025]])
  const v=mano.clone().sub(e).normalize()
  const pulso=mano.clone().addScaledVector(v,-.031)
  if(estilo===0||estilo===9||r()<.32){cor(estilos[estilo]?.[4]??0x288bee,.72);hasteHumana(pulso,mano,[[0,.036],[.61,.036]],8);cor(pele)}
  const ponta=mano.clone().addScaledVector(v,.083)
  hasteHumana(mano,ponta,[[0,.031,.024],[.42,.043,.026],[.98,.04,.023]])
  {
   for(let j=-1;j<3;j++){
    const p=ponta.clone().add(vec(.019*(j-.5),0,0))
    const abrir=alto?.014:.004
    const q=p.clone().addScaledVector(v,(alto?.064:.045)-.007*abs(j-1)).add(vec((j-.5)*abrir,alto?0:-.016,.007))
    hasteHumana(p,q,[[0,.01],[.7,.009],[1,.005]],5)
   }
  }
  const thumb=mano.clone().lerp(ponta,.69).add(vec(-.036*l,0,.012))
  volume(thumb.x,thumb.y,thumb.z,.018,.032,.015,6)
 }
 // Corredor irregular até a cabine, duplas no bar e pequenos grupos nos dois balcões.
 for(let i=0;i<9;i++){
  const z=-9.36-i*.876
  for(let j=-6;j<=6;j++){
   let x=j*.849+.35*sin(i*.7)+(r()-.5)*.281
   if(abs(x)<1.97&&i===0||abs(x)<1.16&&i<4||abs(x)<.73||r()<(i<2?.27:.096))continue
   const z0=z+(r()-.5)*.46
   pessoa(x,z0,pi+x*.093+(r()-.5)*1.62+(i%3===1&&j%3===0?Math.sign(x)*1.25:0),'danca',.036, i===0?4:-1)
  }
 }
 for(let lado of [-1,1]){
  pessoa(lado*1.28,-9.35,pi+lado*.43,'danca',.036,lado>0?2:6)
  for(let j=0;j<10;j++)pessoa(lado*(6.85+r()*.51),-7.72-j*.873,pi+(j%2?-.23:2.66),'bar')
  for(let j=0;j<11;j++)pessoa(lado*(6.91+r()*.43),-7.61-j*.998,-lado*1.23+(r()-.5)*.89,'alto',3.216)
 }
 pessoa(-.15,-18.46,0,'dj',1.066)
 pessoa(-8.93,-11.34,1.63,'bar')
 const geo=new T.PlaneGeometry()
 geo.deleteAttribute('normal');geo.deleteAttribute('uv')
 for(let [key,a,k] of [['position',xyz,3],['tinta',tintas,4],['pose',poses,4],['localBase',ancoras,4],['articula',art,4]])geo.setAttribute(key,new T.BufferAttribute(new Float32Array(a),k))
 geo.setIndex(indices);geo.computeVertexNormals()
 const tecido=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{tempo,grave,agudo,suave,...canal},
 vertexShader:`
 attribute vec4 tinta,pose,localBase,articula;
 uniform float banho,recorte,varrer,dimmer,tempo,grave,agudo,suave,labareda,pico,nivel;uniform vec3 quente,frio;
 varying vec3 cor;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 void main(){
  float esc=localBase.w, fase=pose.z, tipo=floor(pose.w);
  float estilo=floor(fract(pose.w)*32.+.5);
  float jeito=mod(floor(fase*5.),6.);
  float baixo=(estilo==7.||estilo==10.)?1.4:estilo==8.?.51:1.;
  float solto=estilo==4.||estilo==6.?1.46:estilo==3.?.41:1.;
  float b=tempo*6.2831853;
  if(jeito==5.)solto*=1.25;
  float dj=1.-step(.3,abs(tipo-2.));
  float h=position.y/esc;
  float parte=sin(fase*2.74);
  float frase=.5+.5*sin(b*.03125+fase*2.4);
  float peso=(tipo==1.? .17:tipo==3.?.49:.67+.32*frase)*suave;
  float quadril=smoothstep(.16,.85,h)*(1.-smoothstep(.97,1.42,h));
  float pulso=b*pose.y+fase*.24,swing=(parte<-.3?.25:.5)*b+fase;
  float giro=sin(swing)*peso*solto,desce=(.5+.5*cos(pulso))*peso*baixo;
  vec3 p=position/esc,n=normal;
  float lado=sign(articula.x);
  if(lado!=0.){
   if(abs(articula.x)>1.5){
    vec3 ponto=articula.yzw;
    float flex=(.22*sin(pulso+fase)+.29*sin(swing+lado)+.13*cos(fase+b*.125))*peso;
    if(dj>.5)flex=.14+.17*cos(pulso);
    p.yz=ponto.yz+rot(flex)*(p.yz-ponto.yz);n.yz=rot(flex)*n.yz;
   }
   float braco=lado*(.19*sin(swing+lado)+.13*cos(pulso)+.21*parte*frase)*peso;
   float projecao=(.32*sin(swing*.5+lado)+.11*cos(pulso*1.5)+(jeito==2.?.18*lado*sin(b+1.57):0.))*peso*(1.-dj);
   p.yz=vec2(1.344,0.)+rot(projecao)*(p.yz-vec2(1.344,0.));
   n.yz=rot(projecao)*n.yz;
   vec2 ombro=vec2(lado*.193,1.345);
   p.xy=ombro+rot(braco)*(p.xy-ombro);n.xy=rot(braco)*n.xy;
  }
  float cabeca=smoothstep(1.42,1.55,h);
  float inclina=cabeca*((estilo==3.||jeito==4.?.258:.124)*sin(pulso)+.073*sin(swing))*peso;
  p.yz=vec2(1.43,0.)+rot(inclina)*(p.yz-vec2(1.43,0.));
  float troca=.131*giro*smoothstep(.84,1.42,h)+.15*cabeca*sin(.23*b+fase);
  float ang=-pose.x+troca+.162*quadril*sin(swing+1.81)*peso;
  p.x+=quadril*solto*.062*sin(swing+1.2)*peso;
  float passo=sign(p.x);
  float apoio=max(.0,sin(swing+passo*1.57));
  float perna=(1.-smoothstep(.07,.88,h))*peso;
  p.y+=(jeito==0.?.079:.049)*apoio*apoio*perna;p.z+=.092*apoio*perna*parte;
  p.x+=(jeito==3.?.111:.061)*passo*apoio*perna;
  p.y-=.018*abs(giro)*smoothstep(.18,.97,h);
  p.x+=.076*giro*smoothstep(.08,1.,h)+.053*sin(pulso+.2)*max(0.,h-1.)*peso;
  p.z+=desce*(.045*exp(-pow(abs(h-.49)*7.,2.))-.044*smoothstep(.5,.85,h));
  p.y-=desce*.077*smoothstep(.19,.94,h);
  p.xz=rot(ang)*p.xz;n.xz=rot(ang)*n.xz;
  p=p*esc+localBase.xyz;
  vec3 v=normalize(cameraPosition-(modelMatrix*vec4(p,1.)).xyz);
  vec3 N=normalize(mat3(modelMatrix)*n);
  float borda=pow(max(0.,1.-abs(dot(v,N))),2.65);
  vec3 c=vec3(.011,.006,.027)+tinta.rgb*.065;
  float azul=smoothstep(-16.,-8.,p.z);
  float onda=.5+.5*sin(.79*tempo+p.x*.9+.5*p.z);

  vec3 fria=frio;
  vec3 rosa=mix(quente,mix(fria,quente,.49),onda)*(.42+.74*nivel);
  float contra=max(0.,dot(n,normalize(vec3(-.08*p.x,.56,-1.))));
  float ladoAzul=max(0.,dot(n,normalize(vec3(sign(p.x),.54,.34))));
  vec3 luz=rosa*(contra*.7+borda*.42)*(.58+grave*.44)+fria*ladoAzul*(.18+.76*azul)*(.5+.57*onda);
  float faixa=exp(-abs(sin(.39*p.x+.41*p.z+.5*tempo))*11.)*.89;
  luz+=mix(fria,rosa,onda)*faixa*max(0.,n.y+.15);
  luz+=vec3(1.,.45,.18)*smoothstep(6.,9.,-p.x)*max(0.,-n.x);
  float reflexo=exp(-.17*abs(p.z+17.2));
  luz*=.23+.77*dimmer;
  float foco=exp(-.24*pow(abs(p.x-4.5*varrer-.16*(p.z+12.)),2.));
  luz+=fria*banho*(.22+1.74*foco)*max(0.,n.y+.4*ladoAzul);
  luz+=vec3(1.,.72,.42)*recorte*(.21+1.9*contra+.93*borda)*exp(-.073*abs(p.z+16.));
  luz+=vec3(1.91,.397,.031)*labareda*reflexo*(.11+.91*contra+.32*borda);
  luz+=vec3(.52,.54,.62)*pico*max(n.y,0.);
  c+=tinta.rgb*(.089+.135*banho)*(.68+.32*max(n.y,0.));
  c+=luz*(.079+sqrt(tinta.rgb)*.68)+luz*borda*.295;
  c+=tinta.rgb*tinta.w*tinta.w*(.38+agudo);
  c+=vec3(.34,.061,.071)*dj*max(0.,n.z)*(.27+sqrt(tinta.rgb));
  float tecido=1.-smoothstep(1.36,1.44,h);
  float costura=sin(72.*h+9.*n.z+fase+5.*n.x)*sin(21.*h+11.*n.x);
  c*=1.+tecido*.108*costura;
  cor=c*min(1.,h*2.+.063);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`varying vec3 cor;void main(){
  gl_FragColor=vec4(cor,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
 const plateia=malha(casa,geo,tecido)
 plateia.name='Público e DJ • movimento por articulação';plateia.frustumCulled=false
 return pessoas
}
