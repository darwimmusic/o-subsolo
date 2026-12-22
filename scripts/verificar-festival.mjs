// Teste de regressão da mesa de luz. Não precisa de navegador nem baixa mídia.
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import vm from 'node:vm'
import assert from 'node:assert/strict'
const ler = nome => fs.readFileSync(new URL('../src/'+nome,import.meta.url),'utf8')
const motor = vm.runInNewContext(ler('../vendor/motor.js')+'\n;RoomEngine')
const contexto = {T:motor,quiet:false,show:{strobo:true},$:()=>({}),min:Math.min,max:Math.max,exp:Math.exp,clamp:(x,a,b)=>Math.max(a,Math.min(b,x))}
const arquivos=['../faixas.js','regencia.js','partitura.js','grades.js','festival.js','cues-luz.js','luz.js','cinetica.js']
const {faixasSubsolo,partituras,lerShow,conduzirLuz,descidaGlobo,relogioDaPista}=vm.runInNewContext(arquivos.map(ler).join('\n;\n')+'\n;({faixasSubsolo,partituras,lerShow,conduzirLuz,descidaGlobo,relogioDaPista})',contexto)
assert.equal(partituras.length,faixasSubsolo.length)
let total=0, tempos=0, segundos=0
for(const [i,p] of partituras.entries()){
 const crescente=a=>a.every((v,j)=>Number.isFinite(v)&&v>=0&&v<p.duracao&&(!j||v>a[j-1]))
 assert.ok(crescente(p.batidas)&&crescente(p.entradas)&&crescente(p.acentos))
 // Ao abrir o cofre já há motores, painéis e acentos no primeiro compasso.
 const entrada=lerShow(p.batidas[0]+.025,p),inicio=conduzirLuz(entrada,p)
 assert.ok(entrada.estalo>0&&entrada.raio>0&&entrada.canhao>.5&&entrada.corpo>.7)
 assert.ok(inicio.wash>0&&inicio.laser>0&&inicio.pixel>0&&inicio.frente>0)
 contexto.show.strobo=false
 assert.equal(lerShow(p.batidas[0]+.025,p).estalo,0)
 contexto.show.strobo=true
 const vistas=new Set()
 for(let k=0;k<60*p.duracao;k++){
  const c=lerShow(k/60,p)
  assert.equal(c.tema,i)
  assert.ok([c.i,c.b,c.raio,c.neon,c.estalo,c.canhao,c.lateral,c.parede,c.gelo,c.brilhoFogo,c.corpo].every(Number.isFinite))
  const luz=conduzirLuz(c,p)
  assert.equal(luz.atual.nome,c.nome)
  assert.ok(descidaGlobo(c)>=0&&descidaGlobo(c)<=1)
  assert.ok([luz.ganho,luz.frente,luz.wash,luz.prisma,luz.pixel,luz.laser,luz.zoom].every(x=>x>=0&&x<=1))
  vistas.add(c.i)
 }
 assert.equal(vistas.size,p.cenas.length)
 for(const [tempo,tipo] of p.efeitos){
  assert.ok(tempo>=0&&tempo<p.duracao)
  const c=lerShow(tempo+.3,p)
  assert.equal(Boolean(c.vapor),tipo.includes('V'))
  assert.equal(Boolean(c.fogo),tipo.includes('F'))
 }
 contexto.quiet=true
 assert.ok(p.acentos.every(t=>lerShow(t,p).estalo===0))
 assert.ok(p.entradas.every(t=>conduzirLuz(lerShow(t,p),p).fase===0&&descidaGlobo(lerShow(t,p))===0))
 contexto.quiet=false
 total+=vistas.size;tempos+=p.batidas.length;segundos+=p.duracao
 const f=faixasSubsolo[i]
 const audio=fs.existsSync(new URL('../'+f.src,import.meta.url))
 assert.ok(audio,f.nome)
 console.log(f.nome,vistas.size,audio?'MP3 presente':'ensaio de luz')
}
console.log({total,tempos,segundos})

const s={relogio:0,amostra:-1,virtual:false,parado:0}
for(let i=0;i<100;i++)relogioDaPista(s,.01,0,false)
assert.ok(s.virtual&&s.relogio>.99)
assert.ok(relogioDaPista(s,.01,.01,true))
assert.ok(!relogioDaPista(s,.01,1.01,true))
assert.equal(s.relogio,1.01)
for(let i=0;i<100;i++)relogioDaPista(s,.01,1.01,true)
assert.ok(s.virtual&&s.relogio>1.8)
console.log('OK · Aberturas, estrobo, relógio sem mídia e retomada')

// Simula a montagem da plateia sem exigir uma placa gráfica.
const pessoas=vm.runInNewContext(ler('publico.js')+'\n;criarPublico(null,null,null,null,null,{})',{
 T:motor,pi:Math.PI,tau:Math.PI*2,sin:Math.sin,cos:Math.cos,abs:Math.abs,
 vec:(...args)=>new motor.Vector3(...args),malha:()=>({})
})
assert.equal(new Set(pessoas.map(p=>p.apelido)).size,pessoas.length)
assert.equal(new Set(pessoas.map(p=>p.estetica)).size,13)
const setores={alto:'Balcão',bar:'Bar',dj:'Cabine',danca:'Pista'}
console.log('Elenco',pessoas.length,'incluindo o DJ')
assert.equal(faixasSubsolo.length,6)
assert.equal(total,157)
assert.equal(pessoas.length,129)
if(process.argv.includes('--elenco')){
 const versos=[
  '# Subsolo · Elenco da noite','',
  'A entrada fica entre Sam Íris e Cora Luma. Sam usa visor e tranças turquesa. Cora dança de verde ácido com dois coques rosas. Para encontrar os demais na planta, considere esquerda e direita olhando para o palco. A distância em metros parte do centro da cabine pelo eixo longitudinal.','',
  'Cada perfil combina figurino, gesto, proporção, passo e fase de dança. As famílias de figurino se repetem como turmas de amigos. O público usa uma malha compartilhada, com movimentos calculados por personagem. Os nomes orientam a direção de arte e ficam fora da interface.','',
  '| Personagem | Lugar | Estilo | Figurino e gesto | Movimento |',
  '|---|---|---|---|---|',
  ...pessoas.map(p=>['',p.apelido,setores[p.tipo]+(p.tipo==='dj'?'':(p.x<0?' E':' D')+' · '+(18.46+p.z).toFixed(1).replace('.',',')+' m'),p.estetica,p.assinatura,p.temperamento,''].join(' | ').trim()),'',
  'Para atualizar após uma alteração da plateia, execute `node scripts/verificar-festival.mjs --elenco`.',''
 ]
 const nome=process.argv.find(a=>a.startsWith('--destino='))?.slice(10)
 const alvo=nome?pathToFileURL(nome):new URL('../ELENCO-SUBSOLO.md',import.meta.url)
 fs.writeFileSync(alvo,versos.join('\n'))
}
