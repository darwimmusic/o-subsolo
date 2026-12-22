'use strict'
// Subsolo • telão de 12,32 × 4,83 m. O miolo fica acima da cabine da DJ.
// Cada universo é calculado do zero no tempo da mídia, inclusive após arrastar a busca.
// O mesmo material cobre a parede inteira. Não há vídeo, textura extra nem relógio local.
function instalarPainelSubsolo(pai,canal,pulso,agudo){
 const tempo={value:0},ataque={value:0},gesto={value:0},avanco={value:0}
 const corFacho={value:new T.Color()}
 const led=new T.ShaderMaterial({
  uniforms:{...canal,pulso,agudo,tempo,ataque,gesto,avanco,corFacho,n:{value:ruído}},
  vertexShader:`
   varying vec2 tc;
   void main(){
    tc=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 tc;
   uniform sampler2D n;
   uniform vec3 quente,frio,corFacho;
   uniform float tema,arte,nivel,pico,pulso,agudo,tempo,ataque,gesto,avanco;
   const float TAU=6.2831853;
   float pixel,batida,rampa,impacto,pausa,resposta;
   mat2 rodar(float a){
    float x=cos(a),y=sin(a);
    return mat2(x,y,-y,x);
   }
   float hash(vec2 p){
    vec3 u=fract(p.xyx*vec3(.1031,.11369,.13787));
    u+=dot(u,u.yzx+19.19);
    return fract((u.x+u.y)*u.z);
   }
   float faixa(float d,float w){
    float x=d/max(w,pixel*.55);
    return 1./(1.+x*x);
   }
   float fio(float d){
    return 1.67*faixa(d,.0036)+.23*faixa(d,.025);
   }
   float dentro(float d){return 1.-smoothstep(-pixel,pixel,d);}
   float dentes(float fase,float largura){
    return 1.-smoothstep(largura,largura+.042,abs(fract(fase)-.5));
   }
   // Poeira sobre uma malha que segue um escoamento próprio da faixa.
   float poeira(vec2 uv){
    vec2 id=floor(uv);
    float s=hash(id);
    vec2 centro=.18+.64*vec2(s,hash(id+19.));
    vec2 d=fract(uv)-centro;
    return s*s*s*max(0.,1.-86.*dot(d,d));
   }

   // 01 · Sinal de Fuga. Três tambores do cofre e doze lâminas de aço.
   // A íris fecha nas subidas, abre no impacto e vira um fio no corte.
   vec3 cofre(vec2 p){
    float t=tempo*.03125;
    float a=atan(p.y,p.x+.00001)/TAU;
    float r=length(p);
    float giro=t+.004*batida+.12*rampa+.08*gesto;
    float porta=.152+.016*batida+.092*impacto-.119*rampa;
    float abertura=porta+.025*fract(12.*(a-giro*.5)+r*4.);
    float faca=fract((a-giro*.5)*12.+r*4.);
    float aro=.326+.012*sin(tempo*.3927);
    vec3 lume=mix(corFacho,quente,.44);
    vec3 c=frio*(.02+.18*faixa(r-aro,.079));
    // Entalhes e marcas de indexação do tambor externo.
    float dentesA=dentes((a+giro*.25)*48.,.27);
    float dentesB=dentes((a-giro*.5)*12.,.355);
    c+=lume*(fio(r-aro)*dentesB+faixa(r-aro-.03,.012)*dentesA*(.43+agudo));
    c+=quente*fio(r-aro-.061)*(.29+.67*dentes((a+giro)*4.,.17));
    float lamina=dentro(r-.292)*dentro(abertura-r);
    c+=lamina*(mix(frio,lume,faca*faca)*.42+corFacho*.55*faixa(faca-.978,.028));
    c+=lume*fio(r-abertura)*(.55+batida);
    // A passagem sob a fechadura acelera em direção à pista.
    float raio=fract(log(.016+r)*1.87-tempo*.27);
    c+=dentro(porta-r)*corFacho*(.03+.83*impacto)*faixa(raio-.5,.059);
    float haste=fract((abs(p.x)-.37)*2.5-t*4.+resposta*p.y);
    c+=dentro(.386-r)*lume*faixa(abs(p.y)-.037,.006)*(.21+.79*haste);
    c+=corFacho*faixa(r-.254,.003)*(.6+ataque);
    return mix(c,lume*(fio(r-.25)*.55+.09*poeira(p*26.+vec2(0.,t))),pausa);
   }

   // 02 · Pulso de Sal. Sol de cobre, percussão da maré e reflexo quebrado.
   vec3 mare(vec2 p){
    float t=tempo*TAU/16.;
    vec2 sol=p-vec2(.16*sin(t*.25)+.15*gesto,.116+.082*sin(t*.125)+.085*impacto-.105*pausa);
    float raio=.19+.014*batida+.041*rampa;
    float d=length(sol)-raio;
    vec3 cobre=mix(vec3(1.,.22,.022),quente,.57);
    vec3 mar=mix(vec3(.005,.27,.36),frio,.56);
    vec3 mel=mix(corFacho,vec3(1.,.79,.29),.65);
    float sulco=dentes(p.y*21.-tempo*.064,clamp(.31+sol.y,.1,.49));
    vec3 c=mar*(.056+.16*faixa(p.y,.12))+cobre*.26*faixa(d,.097);
    c+=mix(cobre,mel,smoothstep(-.06,.18,sol.y))*dentro(d)*(.24+1.57*sulco);
    c+=mel*.76*fio(d);
    float x=p.x*(1.-2.*resposta);
    float forca=(.56+.26*batida+.62*impacto+.35*rampa)*(1.-pausa*.61);
    float onda=sin(x*6.1-t)+.39*sin(x*13.4+t*2.);
    float espuma=texture2D(n,p*vec2(.41,4.3)+vec2(.006*tempo,0.)).r;
    for(int j=0;j<6;j++){
     float k=float(j);
     float a=x*(5.+k*.94)-t-k*.89;
     float crista=p.y+.048+.058*k-forca*(.058*onda+.07*sin(a)+.03*sin(a*1.42+t));
     float claro=faixa(sol.x+.068*sin(32.*p.y),.112+.029*k);
     vec3 corOnda=mix(mar,cobre,claro);
     c=mix(c,corOnda*(.057+.58*espuma*claro),dentro(crista)*.92);
     c+=mix(corOnda,mel,claro*espuma)*fio(crista)*(.58+.21*cos(a)+.34*agudo);
    }
    c+=mel*poeira(vec2(x*24.,p.y*27.-tempo*.17))*(agudo+.31)*faixa(p.y,.138);
    return c;
   }

   // 03 · Concreto Azul. Projeção de lajes com espessura e juntas.
   // A câmera cruza o túnel na batida e inverte a perspectiva nas respostas.
   vec3 galeria(vec2 p){
    float t=tempo*TAU/32.;
    float curva=sin(t*.5);
    vec2 q=rodar(.17*curva+.48*rampa+.24*resposta+.52*gesto)*(p-vec2(.19*curva+.13*gesto,.067*sin(t)));
    q.x*=.68;
    float r=max(.013,max(abs(q.x),abs(q.y)));
    float z=-log2(r);
    float trilho=abs(abs(q.x)-abs(q.y));
    float face=(abs(q.y)>abs(q.x)?q.x:q.y)/r;
    float v=z*1.91+tempo*(1.-2.*resposta)*.201+batida*.053+.53*rampa;
    float recuo=fract(v);
    float bloco=floor(v);
    vec2 placa=vec2(face*2.5,bloco);
    float divisa=abs(fract(placa.x)-.5);
    float sombra=.39+.5*hash(floor(placa));
    float corte=1.-smoothstep(.008,.046,divisa);
    float veio=texture2D(n,vec2(face*.23,v*.12)).r;
    vec3 metal=mix(frio,quente,smoothstep(-1.,1.,face)*.85);
    vec3 c=metal*(.045+.54*veio*recuo*sombra)*(1.-.85*corte);
    c*=.15+.85*smoothstep(.024,.16,recuo);
    float ativacao=.17+.83*dentes(bloco*.25-tempo*.0625,.26);
    vec3 azul=mix(corFacho,vec3(.09,.78,1.),.45);
    c+=azul*(.57+impacto+.51*agudo)*ativacao*fio((recuo-.9)*r*.32);
    c+=quente*faixa(recuo-.22,.021)*.83;
    c+=azul*fio(trilho)*(.42+.53*batida);
    c+=azul*.51*faixa(abs(face)-.54,.022)*sombra;
    c*=smoothstep(.025,.16,r)*(1.-pausa*.79);
    return c+azul*fio(r-.048)*(.31+.53*pausa);
   }

   // 04 · Hora Magnética. Disco de acreção, núcleo recortado e satélites.
   // A órbita passa à frente e atrás do eclipse. O arpejo percorre os anéis.
   vec3 orbita(vec2 p){
    float t=tempo*TAU/32.;
    vec2 q=rodar(.24+.24*sin(t*.5)+.19*rampa-.38*resposta+.56*gesto)*p;
    float aro=.189+.011*batida+.03*impacto-.068*rampa;
    float d=length(q)-aro;
    float a=atan(q.y,q.x+.00001);
    vec3 ouro=mix(vec3(1.,.42,.089),corFacho,.32);
    vec3 seda=mix(quente,frio,.5+.5*sin(a*2.+t));
    vec3 c=frio*(.022+.22*faixa(d,.157));
    c+=poeira(p*18.+vec2(.032*tempo,0.))*seda*(.27+agudo);
    float vento=sin(a*7.+t)+.39*sin(a*21.-t*4.);
    float borda=d+.008*vento;
    c+=dentro(-d)*(seda*faixa(borda,.042)*.79+ouro*.61*faixa(borda,.008));
    c+=ouro*fio(d)*(.77+.56*batida);
    // Laços de campo de um polo ao outro.
    vec2 curva=q*vec2(1.,1.12);
    float h=length(curva-vec2(.24,0.))-length(curva+vec2(.24,0.));
    float arco=fract((h*.5+length(curva))*5.+tempo*.125);
    c+=seda*dentro(-d)*faixa(arco-.5,.039)*.42*(1.-pausa);
    float frente=dentro(-d)+dentro(d)*dentro(q.y);
    float achatamento=.30+.095*sin(t)+.17*impacto;
    for(int i=0;i<3;i++){
     float k=float(i),r=.336+.119*k;
     vec2 anel=rodar((k-1.)*.144*sin(t))*q;
     float mov=t*(2.+k)+k*2.0944;
     vec2 sat=anel-vec2(cos(mov),achatamento*sin(mov))*r;
     float elipse=length(anel*vec2(1.,1./achatamento))-r;
     vec3 corAnel=mix(quente,ouro,.24+.24*k);
     float rastro=faixa(length(sat),.02+.006*agudo);
     c+=frente*corAnel*(fio(elipse)*(.32+.36*impacto)+3.25*rastro);
    }
    c+=ouro*faixa(q.y,.005)*faixa(length(q),.71)*(.17+agudo)*dentro(-d);
    return c;
   }

   // 05 · Área Restrita. Duas portas em contraponto revelam um olho mecânico.
   vec3 alarme(vec2 p){
    float lado=step(0.,p.x);
    float passo=fract(tempo*.25);
    float pulsoLado=.5+.5*cos((passo+.5*lado)*TAU);
    float scan=sin(tempo*TAU/8.)*.187;
    float y=floor(p.y*32.);
    float falha=hash(vec2(y,floor(tempo*2.)));
    p.x+=(falha-.87)*step(.87,falha)*(.29+agudo)*impacto;
    float abre=.22+.12*pulsoLado+.27*impacto-.18*rampa-.172*pausa;
    vec3 vermelho=mix(vec3(1.,.006,.018),quente,.33);
    vec3 gelo=mix(corFacho,vec3(.59,.81,1.),.42);
    float distancia=abs(p.x)-abre+.12*abs(p.y)+.03*sin(y*.54);
    float margem=abs(p.y)+p.x*p.x*.86-.155-.026*batida;
    vec2 iris=p-vec2(.091*sin(tempo*.3927)+.055*gesto,.29*scan);
    float r=length(iris),a=atan(iris.y,iris.x+.00001)/TAU;
    vec3 c=vermelho*.14*faixa(margem,.038);
    c+=vermelho*(fio(margem)+dentro(margem)*(.12+.75*dentes(a*28.+tempo*.12,.29))*faixa(r-.097,.047));
    c+=gelo*.67*fio(r-.088)+vermelho*1.29*fio(r-.131);
    c+=vermelho*(.46+.41*agudo)*fio(p.y-scan);
    float lacre=dentes(y*.23+lado*.5,.23);
    float zebra=dentes((distancia-p.y*.68)*8.-tempo*.25,.203);
    vec3 chapa=frio*(.07+.24*lacre);
    chapa+=vermelho*(.15+.81*pulsoLado)*zebra*dentro(distancia-.21);
    chapa+=mix(vermelho,gelo,lado)*faixa(fract(distancia*3.6)-.56,.043)*(.32+lacre);
    chapa+=gelo*faixa(abs(p.y)-.266,.008)*lacre;
    c=mix(c,chapa,dentro(-distancia));
    return c+mix(vermelho,gelo,pulsoLado)*fio(distancia)*(.64+batida);
   }

   // 06 · Nitrogênio. Campo de pressão verde, bolhas e filamentos de plasma.
   vec3 plasma(vec2 p){
    float t=tempo*TAU/16.;
    vec2 q=rodar(gesto*.62)*p;
    q.x+=.075*sin(q.y*9.+t)+.091*cos(q.y*4.-t*.5);
    q.y+=.071*sin(p.x*8.-t)+.045*sin(q.x*14.+t*.5);
    vec2 uv=q*.19+vec2(t*.016,-t*.039);
    float vapor=texture2D(n,uv).r-.5;
    vec2 centro=vec2(.33+.092*cos(t)+.16*impacto-.21*rampa,.144*sin(t*.5));
    float pressao=.09+batida*.056+.062*rampa;
    float campo=pressao/(.027+dot(q-centro,q-centro))+pressao/(.027+dot(q+centro,q+centro));
    campo+=.044/(.022+dot(q,q))+.61*vapor;
    float onda=sin(8.*q.x+t*2.)+cos(13.*q.y-t);
    float f=log2(1.+max(0.,campo))+.047*onda;
    float tubo=fract(f*3.3-tempo*.125);
    vec3 acido=mix(quente,vec3(.21,1.,.056),.24);
    vec3 neon=mix(corFacho,vec3(.14,1.,.76),.36);
    vec3 c=frio*(.24+vapor)*.42+acido*.16*smoothstep(.45,1.33,f);
    c+=neon*fio((tubo-.5)*.23)*(.14+.36*agudo+.38*impacto);
    c+=acido*fio((f-1.37)*.22)*(.85+batida);
    vec2 cel=p*vec2(12.,10.)+vec2(.4*sin(t+p.y*3.),-tempo*.31);
    float bolha=hash(floor(cel));
    float raio=length(fract(cel)-.5);
    c+=neon*bolha*bolha*faixa(raio-.33*bolha,.038)*(.24+.58*ataque);
    return c*(1.-pausa*.67);
   }

   void main(){
    vec2 p=(tc-vec2(.5,.558))*vec2(12.32/4.83,1.);
    pixel=max(fwidth(p.x),fwidth(p.y));
    batida=.63*pulso+.37*ataque;
    rampa=arte==3.?smoothstep(.03,1.,avanco):0.;
    impacto=arte==2.?1.:0.;
    pausa=arte==4.?1.:0.;
    resposta=arte==5.?1.:0.;
    vec3 c;
    if(tema<.5)c=cofre(p);
    else if(tema<1.5)c=mare(p);
    else if(tema<2.5)c=galeria(p);
    else if(tema<3.5)c=orbita(p);
    else if(tema<4.5)c=alarme(p);
    else c=plasma(p);
    // Malha de módulos atenuada à distância para não gerar moiré na pista.
    vec2 modulos=abs(fract(tc*vec2(18.,7.))-.5);
    float junta=1.-smoothstep(.477,.5,max(modulos.x,modulos.y));
    float grade=1.-smoothstep(.003,.012,pixel);
    c*=mix(1.,(.82+.18*junta)*(.94+.06*cos(tc.y*TAU*112.)),grade);
    c*=nivel*(1.-.44*smoothstep(.71,1.33,abs(p.x)));
    c+=vec3(.46,.51,.54)*pico;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const tela=painel(pai,led,0,3.423,-21.91,12.32,4.83)
 tela.name='Subsolo • telão de LED'
 return cue=>{
  tempo.value=quiet?2.25:cue.b
  ataque.value=quiet?.21:cue.ataque
  // O movimento de cada cena começa e termina neutro, inclusive nos saltos.
  gesto.value=quiet?0:sin(pi*cue.u)*cos(cue.i*2.4)
  avanco.value=quiet?.45:cue.u
  corFacho.value.copy(cue.cores[2])
 }
}
