import test from "node:test";
import assert from "node:assert/strict";
import {criarFilaProvaEconomiaWilddraw,registroProvaEconomiaValido,apiFilaEconomiaV2Wilddraw,type ApiProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw,type RepoProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import {regrasDoTicketEconomiaWilddraw,type TicketEconomiaWilddraw,type VinculoEconomiaWilddraw,type LiquidacaoEconomiaWilddraw,type PrefixoRemotoEconomiaWilddraw,type OperacaoPrefixoEconomiaWilddraw} from "./wilddrawEconomiaTransporte.ts";
import {criarGravadorCampanhaEconomiaWilddraw,type PrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
const id=(n:number)=>"00000000-0000-4000-8000-"+n.toString().padStart(12,"0");
const v1={idLease:id(100),epoch:1},v2={idLease:id(101),epoch:2};
const prefixo:PrefixoCampanhaEconomiaWilddraw={quadros:[[10,0,0,0,null,false]],ticks:10,terminou:false};
const terminal:PrefixoCampanhaEconomiaWilddraw={quadros:[[15,0,0,0,null,false],[1,2,0,0,"raçafam",false]],ticks:16,terminou:true};
class Repo implements RepoProvaEconomiaWilddraw{
 dados=new Map<number,unknown>();falha=false;
 async ler(c:number){return structuredClone(this.dados.get(c)??null);}
 async trocar(c:number,seq:number,r:RegistroProvaEconomiaWilddraw){
  if(this.falha||((this.dados.get(c) as RegistroProvaEconomiaWilddraw|undefined)?.seq??0)!==seq)return false;
  assert.ok(registroProvaEconomiaValido(r,c));this.dados.set(c,structuredClone(r));return true;
 }
}
class Api implements ApiProvaEconomiaWilddraw{
 ticket:TicketEconomiaWilddraw|null=null;emissoes:string[]=[];liquidacoes:unknown[]=[];saldo=0;
 perderEmissao=false;perderLiquidacao=false;perderTransferencia=false;perderCancelamento=false;
 async emitir(op:string,v:VinculoEconomiaWilddraw){
  this.emissoes.push(op);if(!this.ticket)this.ticket={idPartida:id(111),versao:"campanha-inicial-v1",raiz:99,sementeCombate:102,estado:"ABERTA",epoch:v.epoch};
  if(this.perderEmissao){this.perderEmissao=false;throw Error("lost");}return structuredClone(this.ticket);
 }
 async transferir(id:string,v:VinculoEconomiaWilddraw,confirmar:true){
  assert.equal(confirmar,true);assert.equal(id,this.ticket?.idPartida);this.ticket={...this.ticket!,epoch:v.epoch};
  if(this.perderTransferencia){this.perderTransferencia=false;throw Error("lost");}return structuredClone(this.ticket);
 }
 async cancelar(id:string,v:VinculoEconomiaWilddraw,confirmar:true){
  assert.equal(confirmar,true);assert.equal(id,this.ticket?.idPartida);assert.equal(v.epoch,this.ticket?.epoch);this.ticket={...this.ticket!,estado:"CANCELADA"};
  if(this.perderCancelamento){this.perderCancelamento=false;throw Error("lost");}return structuredClone(this.ticket);
 }
 async liquidar(id:string,v:VinculoEconomiaWilddraw,q:PrefixoCampanhaEconomiaWilddraw["quadros"]):Promise<LiquidacaoEconomiaWilddraw>{
  this.liquidacoes.push(structuredClone({id,v,q}));assert.equal(v.epoch,this.ticket?.epoch);assert.equal(id,this.ticket?.idPartida);
  const idem=this.saldo>0;this.saldo=742;this.ticket={...this.ticket!,estado:"LIQUIDADA"};
  if(this.perderLiquidacao){this.perderLiquidacao=false;throw Error("lost");}
  return {recibo:{partida:id,revisao:1,ticks:q.reduce((a,f)=>a+f[0],0),moedas:742,diamantes:4,abates:192,capituloConcluido:false},carteira:{revisao:1,moedas:742,diamantes:4},idempotente:idem};
 }
}
function ambiente(){const repo=new Repo(),api=new Api();let n=0;return {repo,api,nova:(c=7)=>criarFilaProvaEconomiaWilddraw(c,repo,api,()=>id(++n))};}
test("emissão e liquidação perdidas repetem pedido e prova durável após reload",async()=>{
 const {api,nova}=ambiente(),a=nova();api.perderEmissao=true;
 assert.equal((await a.iniciar(v1,0)).situacao,"pendente");const op=(await a.ler())!.idOperacao;
 const b=nova();assert.equal((await b.iniciar(v1,(await b.ler())!.seq)).situacao,"local");assert.deepEqual(api.emissoes,[op,op]);
 assert.equal((await b.guardar(prefixo,(await b.ler())!.seq)).situacao,"local");assert.equal((await b.liquidar()).situacao,"local");assert.equal(api.liquidacoes.length,0);
 assert.equal((await b.guardar(terminal,(await b.ler())!.seq)).situacao,"pendente");api.perderLiquidacao=true;
 assert.equal((await b.liquidar()).situacao,"pendente");assert.equal(api.saldo,742);
 assert.deepEqual((await nova().ler())?.prefixo,terminal);assert.equal((await nova().liquidar()).situacao,"liquidada");
 assert.deepEqual(api.liquidacoes[0],api.liquidacoes[1]);assert.equal(api.saldo,742);assert.equal((await a.ler())?.liquidacao?.recibo.moedas,742);
});
test("CAS, extensão RLE, terminal imutável e falha de storage não permitem enviar prova inventada",async()=>{
 const {repo,api,nova}=ambiente(),a=nova();repo.falha=true;assert.equal((await a.iniciar(v1,0)).situacao,"falha_local");assert.equal(api.emissoes.length,0);
 repo.falha=false;await a.iniciar(v1,0);const seq=(await a.ler())!.seq;await a.guardar(prefixo,seq);
 assert.equal((await nova().guardar(terminal,seq)).situacao,"falha_local");
 const errado:PrefixoCampanhaEconomiaWilddraw={quadros:[[11,1,0,0,null,false]],ticks:11,terminou:false};
 assert.equal((await a.guardar(errado,(await a.ler())!.seq)).situacao,"falha_local");
 repo.falha=true;assert.equal((await a.guardar(terminal,(await a.ler())!.seq)).situacao,"falha_local");assert.equal((await a.liquidar()).situacao,"local");
 assert.equal(api.liquidacoes.length,0);
 repo.falha=false;await a.guardar(terminal,(await a.ler())!.seq);assert.equal((await a.guardar({...terminal,terminou:false},(await a.ler())!.seq)).situacao,"conflito");assert.deepEqual((await a.ler())?.prefixo,terminal);
});
test("transferência e cancelamento só explícitos, mantêm prova mesmo quando resposta cai",async()=>{
 const {api,nova}=ambiente(),a=nova();await a.iniciar(v1,0);await a.guardar(prefixo,(await a.ler())!.seq);
 assert.equal((await a.iniciar(v2,(await a.ler())!.seq)).situacao,"conflito");
 assert.equal((await a.transferir(v2,false as true)).situacao,"conflito");api.perderTransferencia=true;assert.equal((await a.transferir(v2,true)).situacao,"pendente");
 assert.deepEqual((await a.ler())?.vinculo,v1);assert.equal((await nova().transferir(v2,true)).situacao,"local");
 assert.deepEqual((await a.ler())?.prefixo,prefixo);assert.deepEqual((await a.ler())?.vinculo,v2);
 assert.equal((await a.cancelar(false as true)).situacao,"conflito");api.perderCancelamento=true;assert.equal((await a.cancelar(true)).situacao,"pendente");
 assert.equal((await nova().cancelar(true)).situacao,"cancelada");assert.deepEqual((await a.ler())?.prefixo,prefixo);
 assert.equal((await a.liquidar()).situacao,"cancelada");assert.equal(api.liquidacoes.length,0);
});
test("conta separada e registro corrompido não sobrescrevem prova",async()=>{
 const {repo,nova}=ambiente(),a=nova();await a.iniciar(v1,0);assert.equal(await nova(8).ler(),null);
 repo.dados.set(8,{v:1,conta:8,seq:1});assert.equal((await nova(8).iniciar(v1,1)).situacao,"falha_local");assert.ok((await a.ler())?.ticket);
});

class ApiComPrefixo extends Api{
 remoto:PrefixoRemotoEconomiaWilddraw|null=null;perderPrefixo=false;pedidos:OperacaoPrefixoEconomiaWilddraw[]=[];
 async consultar(id:string){assert.equal(id,this.ticket?.idPartida);return structuredClone(this.ticket!);}
 async prefixo(id:string):Promise<PrefixoRemotoEconomiaWilddraw>{
  assert.equal(id,this.ticket?.idPartida);
  return structuredClone(this.remoto??{partida:id,revisao:0,idOperacao:null,epoch:this.ticket!.epoch,ticks:0,terminalDeclarado:false,quadros:[]});
 }
 async guardarPrefixo(id:string,p:OperacaoPrefixoEconomiaWilddraw){
  this.pedidos.push(structuredClone(p));assert.equal(id,this.ticket?.idPartida);
  if(p.vinculo.epoch!==this.ticket!.epoch)throw Object.assign(Error("epoch"),{status:409});
  if(this.remoto?.idOperacao===p.idOperacao)return structuredClone(this.remoto);
  if((this.remoto?.revisao??0)!==p.revisaoBase)throw Object.assign(Error("CAS"),{status:409});
  this.remoto={partida:id,revisao:p.revisaoBase+1,idOperacao:p.idOperacao,epoch:p.vinculo.epoch,ticks:p.prefixo.ticks,terminalDeclarado:p.prefixo.terminou,quadros:structuredClone(p.prefixo.quadros)};
  if(this.perderPrefixo){this.perderPrefixo=false;throw Error("lost");}return structuredClone(this.remoto);
 }
}
test("prefixo remoto durável: perda de resposta reenvia UUID/base/corpo e depois extensão mais nova",async()=>{
 const repo=new Repo(),api=new ApiComPrefixo();let n=200;const nova=()=>criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(++n));const a=nova();
 await a.iniciar(v1,0);await a.guardar(prefixo,(await a.ler())!.seq);api.perderPrefixo=true;
 assert.equal((await a.sincronizarPrefixo()).situacao,"pendente");const op=(await a.ler())!.prefixoPendente!;
 assert.equal(api.remoto!.revisao,1);assert.equal(api.saldo,0);
 const b=nova();await b.guardar(terminal,(await b.ler())!.seq);
 assert.equal((await b.sincronizarPrefixo()).situacao,"pendente");assert.deepEqual(api.pedidos[0],api.pedidos[1]);assert.deepEqual(api.pedidos[0],op);
 assert.equal((await b.sincronizarPrefixo()).situacao,"sincronizado");assert.equal(api.remoto!.revisao,2);assert.equal(api.remoto!.terminalDeclarado,true);
 assert.equal(api.saldo,0);assert.equal((await b.ler())?.prefixoPendente,undefined);
});
test("adotar outro aparelho exige confirmação, valida replay real e retoma mesmo prefixo",async()=>{
 const repo=new Repo(),api=new ApiComPrefixo(),a=criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(301));
 await a.iniciar(v1,0);const t=(await a.ler())!.ticket!;assert.equal(t.versao,"campanha-inicial-v1");if(t.versao!=="campanha-inicial-v1")throw Error("ticket V1 esperado");const g=criarGravadorCampanhaEconomiaWilddraw(regrasDoTicketEconomiaWilddraw(t));
 for(let i=0;i<181;i++)g.passo({direcao:null,a:false,b:false},g.estado.ofertas[0]?.cartas[0]??null);
 const cp=g.checkpoint();await a.guardar(cp,(await a.ler())!.seq);assert.equal((await a.sincronizarPrefixo()).situacao,"sincronizado");
 const b=criarFilaProvaEconomiaWilddraw(7,new Repo(),api,()=>id(302));
 assert.equal((await b.adotarRemoto(t.idPartida,v2,false as true,0)).situacao,"conflito");
 assert.equal(await b.ler(),null);api.perderTransferencia=true;
 assert.equal((await b.adotarRemoto(t.idPartida,v2,true,0)).situacao,"pendente");
 assert.equal((await b.adotarRemoto(t.idPartida,v2,true,0)).situacao,"sincronizado");
 assert.deepEqual((await b.ler())?.prefixo,cp);assert.equal((await b.ler())?.ticket?.epoch,2);assert.equal(api.saldo,0);
 assert.equal((await a.sincronizarPrefixo()).situacao,"conflito");assert.deepEqual((await a.ler())?.prefixo,cp);
 assert.equal((await b.adotarRemoto(t.idPartida,v2,true,(await b.ler())!.seq)).situacao,"conflito");
});


test("V2 congela o capítulo na intenção; retry não troca regra, conta, versão ou equipamento",async()=>{
 const {criarTransporteEconomiaV2Wilddraw}=await import("./wilddrawEconomiaV2Transporte.ts");
 const {cargaInicialEconomiaV2}=await import("../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts");
 const chamadas:unknown[]=[],repo=new Repo();let perder=true,alterar=false,credencial=7;
 const ticket={idPartida:id(111),versao:"campanha-loot-v2",raiz:99,sementeCombate:102,estado:"ABERTA",epoch:1,capitulo:2,bioma:"bosque-invertido",repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:473};
 const api=apiFilaEconomiaV2Wilddraw(criarTransporteEconomiaV2Wilddraw({base:"/api",conta:7,credencial:()=>({conta:credencial,token:"sintetico"}),fetcher:async(u,i)=>{
  chamadas.push({url:String(u),body:i?.body?JSON.parse(String(i.body)):null});if(perder){perder=false;throw Error("lost");}
  return new Response(JSON.stringify({nrStatus:200,body:alterar?{...ticket,carga:{...ticket.carga,arco:"arco-raiz-antiga"}}:ticket}),{status:200});
 }}));
 let n=0;const nova=()=>criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(++n)),a=nova();
 assert.equal((await a.iniciar(v1,0,2)).situacao,"pendente");const intent=(await a.ler())!;
 assert.equal(intent.capituloSolicitado,2);assert.equal(intent.ticket,null);
 assert.equal((await nova().iniciar(v1,intent.seq,3)).situacao,"conflito");assert.equal(chamadas.length,1);
 assert.equal((await nova().iniciar(v1,intent.seq,2)).situacao,"local");assert.deepEqual(chamadas[0],chamadas[1]);
 const r=(await a.ler())!;assert.equal(r.ticket?.versao,"campanha-loot-v2");assert.equal(r.capituloSolicitado,2);
 assert.equal(registroProvaEconomiaValido({...r,capituloSolicitado:1},7),false);
 assert.equal(registroProvaEconomiaValido(r,8),false);
 const old=criarFilaProvaEconomiaWilddraw(7,repo,new Api());assert.equal((await old.iniciar(v1,r.seq)).situacao,"conflito");
 alterar=true;
 assert.equal((await a.sincronizarPrefixo()).situacao,"conflito");assert.deepEqual(await a.ler(),r);
 credencial=8;assert.equal((await a.sincronizarPrefixo()).situacao,"pendente");assert.deepEqual(await a.ler(),r);
});
test("adoção V2 reexecuta capítulo e carga oficiais, rejeita terminal falso e troca imutável",async()=>{
 const {criarGravadorCampanhaEconomiaV2}=await import("../components/games/jogos/limiar/gravadorCampanhaEconomiaV2Wilddraw.ts");
 const {cargaInicialEconomiaV2}=await import("../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts");
 const {regrasDoTicketEconomiaV2Wilddraw}=await import("./wilddrawEconomiaV2Transporte.ts");
 const repo=new Repo();
 let t={idPartida:id(111),versao:"campanha-loot-v2" as const,raiz:99,sementeCombate:102,estado:"ABERTA" as const,epoch:1,capitulo:2,bioma:"bosque-invertido" as const,repeticao:false,carga:{...cargaInicialEconomiaV2(),arco:"arco-raiz-antiga"},vagasLoot:473};
 const g=criarGravadorCampanhaEconomiaV2(regrasDoTicketEconomiaV2Wilddraw(t));
 for(let i=0;i<197;i++)g.passo({direcao:null,a:false,b:false},g.estado.ofertas[0]?.cartas[0]??null);
 const p=g.checkpoint();let remoto:PrefixoRemotoEconomiaWilddraw={partida:t.idPartida,epoch:1,revisao:1,idOperacao:id(1001),ticks:p.ticks,terminalDeclarado:false,quadros:p.quadros};
 let transferencias=0,alterar=false;
 const api:ApiProvaEconomiaWilddraw={versao:"campanha-loot-v2",emitirV2:async()=>t,consultar:async()=>t,prefixo:async()=>remoto,guardarPrefixo:async()=>remoto,transferir:async(_i,v)=>{transferencias++;t={...t,epoch:v.epoch};return alterar?{...t,vagasLoot:472}:t;},cancelar:async()=>({...t,estado:"CANCELADA"}),liquidar:async()=>{throw Error("não liquidar");}};
 const fila=criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(1002));
 remoto={...remoto,terminalDeclarado:true};assert.equal((await fila.adotarRemoto(t.idPartida,v2,true,0)).situacao,"conflito");assert.equal(transferencias,0);
 remoto={...remoto,terminalDeclarado:false};alterar=true;
 assert.equal((await fila.adotarRemoto(t.idPartida,v2,true,0)).situacao,"conflito");assert.equal(await fila.ler(),null);
 alterar=false;
 const r=await fila.adotarRemoto(t.idPartida,v2,true,0);assert.equal(r.situacao,"sincronizado");assert.equal(r.registro?.capituloSolicitado,2);assert.deepEqual(r.registro?.prefixo,p);
});

test("V2 retoma aparelho antigo com extensão remota mas preserva prova divergente",async()=>{
 const {criarGravadorCampanhaEconomiaV2}=await import("../components/games/jogos/limiar/gravadorCampanhaEconomiaV2Wilddraw.ts");
 const {cargaInicialEconomiaV2}=await import("../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts");
 const {regrasDoTicketEconomiaV2Wilddraw}=await import("./wilddrawEconomiaV2Transporte.ts");
 let t={idPartida:id(111),versao:"campanha-loot-v2" as const,raiz:99,sementeCombate:102,estado:"ABERTA" as const,epoch:1,capitulo:2,bioma:"bosque-invertido" as const,repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:473};
 const grav=criarGravadorCampanhaEconomiaV2(regrasDoTicketEconomiaV2Wilddraw(t));
 for(let i=0;i<180;i++)grav.passo({direcao:null,a:false,b:false},grav.estado.ofertas[0]?.cartas[0]??null);
 const proprio=grav.checkpoint();for(let i=0;i<180;i++)grav.passo({direcao:null,a:false,b:false},grav.estado.ofertas[0]?.cartas[0]??null);
 const recente=grav.checkpoint();let remoto:PrefixoRemotoEconomiaWilddraw={partida:t.idPartida,epoch:2,revisao:2,idOperacao:id(1001),ticks:recente.ticks,terminalDeclarado:false,quadros:recente.quadros};
 let transferencias=0;
 const api:ApiProvaEconomiaWilddraw={versao:"campanha-loot-v2",emitirV2:async()=>t,consultar:async()=>t,prefixo:async()=>remoto,transferir:async(_i,v)=>{transferencias++;return t={...t,epoch:v.epoch};},cancelar:async()=>({...t,estado:"CANCELADA"}),liquidar:async()=>{throw Error("não liquidar");}};
 const a=criarFilaProvaEconomiaWilddraw(7,new Repo(),api,()=>id(1003));await a.iniciar(v1,0,2);await a.guardar(proprio,(await a.ler())!.seq);
 t={...t,epoch:2};const v3={idLease:id(903),epoch:3};
 const resultado=await a.transferir(v3,true);assert.equal(resultado.situacao,"local");assert.deepEqual(resultado.registro?.prefixo,recente);assert.equal(transferencias,1);
 const ramo=criarGravadorCampanhaEconomiaV2(regrasDoTicketEconomiaV2Wilddraw(t));
 for(let i=0;i<400;i++)ramo.passo({direcao:"direita",a:false,b:false},ramo.estado.ofertas[0]?.cartas[0]??null);
 const d=ramo.checkpoint();remoto={...remoto,epoch:3,revisao:3,ticks:d.ticks,quadros:d.quadros};
 const r=await a.ler();assert.equal((await a.transferir({idLease:id(904),epoch:4},true)).situacao,"conflito");assert.deepEqual(await a.ler(),r);assert.equal(transferencias,1);
});