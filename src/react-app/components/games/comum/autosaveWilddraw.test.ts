import test from "node:test";
import assert from "node:assert/strict";
import {criarSlotNativo} from "./estadoSlotNativo.ts";
import {abrirAutosaveWilddraw,gravarAutosaveWilddraw,assumirAutosaveWilddraw,criarSessaoAutosaveWilddraw,contextoAutosaveWilddraw,dadosAutosaveWilddraw,registroAutosaveValido,type RepositorioAutosaveWilddraw,type RegistroAutosaveWilddraw} from "./autosaveWilddraw.ts";
class Memoria implements RepositorioAutosaveWilddraw{
  d=new Map<number,unknown>();falha=false;
  async ler(conta:number){return this.d.get(conta)??null;}
  async trocar(conta:number,esperada:number,registro:RegistroAutosaveWilddraw){if(this.falha)throw Error("quota");const r=this.d.get(conta);if((registroAutosaveValido(r,conta)?r.revisao:0)!==esperada)return false;this.d.set(conta,structuredClone(registro));return true;}
}
function fixture(conta=1,raiz=71,capitulo=2,bioma="jardim",event=false,replay=false){
  const e={modo:"expedicao",bioma,sementeTerreno:raiz,andar:capitulo,combateV3:true,fase:"batalha",jogadores:[{bot:null}],capituloReplay:replay||undefined,tituloEvento:event?"Evento":undefined,passo:51};
  const slot=criarSlotNativo("limiar",event?["expedicao",bioma,3]:["expedicao",bioma],[{bot:null}],()=>({estado:e,tempo:2}),()=>{});
  const config=JSON.stringify([1,slot.config,1]),contexto={conta,raiz,capitulo,bioma,config};
  const dados=()=>({versao:1,estado:slot.salvar(),rodada:1,vitorias:[0],pontos:null});
  return {contexto,e,dados};
}
const antigosVazios=async()=>[null,null,null,null,null];
test("autosave é restrito a capítulo, conta, configuração e campanha solo sem evento/replay",()=>{
  const f=fixture();
  assert.ok(contextoAutosaveWilddraw(f.contexto));assert.ok(dadosAutosaveWilddraw(f.contexto,f.dados()));
  for(const ctx of [{...f.contexto,conta:0},{...f.contexto,raiz:72},{...f.contexto,capitulo:3},{...f.contexto,bioma:"geada"}])assert.equal(dadosAutosaveWilddraw(ctx,f.dados()),false);
  for(const g of [fixture(1,71,2,"jardim",true),fixture(1,71,2,"jardim",false,true)])assert.equal(dadosAutosaveWilddraw(g.contexto,g.dados()),false);
  f.e.fase="fim";assert.equal(dadosAutosaveWilddraw(f.contexto,f.dados()),false);
});
test("persiste por conta único e retoma após reload, versão sobe apenas quando necessário",async()=>{
  const repo=new Memoria(),f=fixture(),c=f.contexto;
  assert.deepEqual(await abrirAutosaveWilddraw(c,repo,antigosVazios),{ok:true,status:"novo",revisao:0,aviso:undefined});
  const a=await assumirAutosaveWilddraw(c,0,f.dados(),repo);assert.ok(a.ok&&a.revisao===1);
  const b=await gravarAutosaveWilddraw(c,1,f.dados(),false,repo);assert.ok(b.ok&&b.status==="igual"&&b.revisao===1);
  f.e.passo=52;const d=await gravarAutosaveWilddraw(c,1,f.dados(),false,repo);assert.ok(d.ok&&d.revisao===2);
  const ret=await abrirAutosaveWilddraw(c,repo,antigosVazios);assert.ok(ret.ok&&ret.status==="retomado"&&ret.revisao===2);if(ret.ok)assert.deepEqual(ret.dados,f.dados());
  const r=repo.d.get(1);assert.ok(registroAutosaveValido(r,1)&&r.backup);
  assert.equal((await abrirAutosaveWilddraw({...c,conta:2},repo,antigosVazios)).ok,true);assert.equal(repo.d.size,1);
  assert.equal((await abrirAutosaveWilddraw({...c,capitulo:9},repo,antigosVazios)).ok,false);
});
test("outra sessão assume o save e cerca escritor obsoleto; idempotência em concorrência",async()=>{
  const repo=new Memoria(),f=fixture(),c=f.contexto;
  await assumirAutosaveWilddraw(c,0,f.dados(),repo);
  const antiga=criarSessaoAutosaveWilddraw(c,1,repo);
  const novo=await assumirAutosaveWilddraw(c,1,f.dados(),repo);assert.ok(novo.ok&&novo.revisao===2);
  f.e.passo++;const recusada=await antiga.salvar(f.dados());assert.ok(!recusada.ok&&recusada.conflito);
  const atual=criarSessaoAutosaveWilddraw(c,2,repo),r=await atual.salvar(f.dados());assert.ok(r.ok&&r.revisao===3);
  const reps=await Promise.all([atual.salvar(f.dados()),atual.salvar(f.dados())]);assert.ok(reps.every(x=>x.ok&&x.revisao===3));
});
test("encerramento grava marcador, mantém backup e não ressuscita após morte",async()=>{
  const repo=new Memoria(),f=fixture(),c=f.contexto;await assumirAutosaveWilddraw(c,0,f.dados(),repo);
  const sessao=criarSessaoAutosaveWilddraw(c,1,repo);f.e.passo++;
  const anterior=sessao.salvar(f.dados());const final=sessao.salvar(null,true);assert.ok((await anterior).ok);assert.ok((await final).ok);
  const r=repo.d.get(1);assert.ok(registroAutosaveValido(r,1)&&r.encerrado&&r.ativo===null&&r.backup);
  assert.equal((await sessao.salvar(f.dados())).ok,false);
  const novo=await abrirAutosaveWilddraw(c,repo,antigosVazios);assert.ok(novo.ok&&novo.status==="novo");
});
test("migra somente slot único inequívoco sem modificar os cinco originais",async()=>{
  const repo=new Memoria(),f=fixture(),c=f.contexto;
  const legado={slot:3,config:c.config,salvoEm:new Date().toISOString(),dados:f.dados()};
  const orig=[null,null,legado,null,null];const ler=async()=>orig;
  const r=await abrirAutosaveWilddraw(c,repo,ler);assert.ok(r.ok&&r.status==="migrar");
  assert.equal(repo.d.size,0);assert.equal(orig[2],legado);
  const duplo=await abrirAutosaveWilddraw(c,repo,async()=>[{...legado,slot:1},null,legado,null,null]);assert.equal(duplo.ok,false);
  const fora=await abrirAutosaveWilddraw({...c,raiz:72},repo,ler);assert.ok(fora.ok&&fora.status==="novo"&&fora.aviso);
  f.e.andar++;const avancado=await abrirAutosaveWilddraw(c,repo,async()=>[{...legado,dados:f.dados()},null,null,null,null]);assert.ok(avancado.ok&&avancado.status==="novo");
});
test("falha ou corrupção não substitui save nem backup",async()=>{
  const repo=new Memoria(),f=fixture(),c=f.contexto;
  await assumirAutosaveWilddraw(c,0,f.dados(),repo);
  const antigo=structuredClone(repo.d.get(1));repo.falha=true;f.e.passo++;
  assert.equal((await gravarAutosaveWilddraw(c,1,f.dados(),false,repo)).ok,false);assert.deepEqual(repo.d.get(1),antigo);
  repo.falha=false;repo.d.set(1,{v:1,revisao:1,ativo:{dados:"truncado"}});
  assert.equal((await abrirAutosaveWilddraw(c,repo,antigosVazios)).ok,false);
  assert.equal((await gravarAutosaveWilddraw(c,1,f.dados(),false,repo)).ok,false);
  assert.deepEqual(repo.d.get(1),{v:1,revisao:1,ativo:{dados:"truncado"}});
});
