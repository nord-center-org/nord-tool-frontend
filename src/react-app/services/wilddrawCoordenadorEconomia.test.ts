import test from "node:test";
import assert from "node:assert/strict";
import {criarCoordenadorEconomiaWilddraw} from "./wilddrawCoordenadorEconomia.ts";
import {criarFilaProvaEconomiaWilddraw,registroProvaEconomiaValido,type RepoProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw,type ApiProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import type {TicketEconomiaWilddraw,PrefixoRemotoEconomiaWilddraw,OperacaoPrefixoEconomiaWilddraw,VinculoEconomiaWilddraw} from "./wilddrawEconomiaTransporte.ts";
import type {LeaseSaveWilddraw,LiberacaoSaveWilddraw} from "./wilddrawSaveTransporte.ts";
import type {PrefixoCampanhaEconomiaWilddraw} from "../components/games/jogos/limiar/gravadorCampanhaEconomiaWilddraw.ts";
const id=(n:number)=>"00000000-0000-4000-8000-"+String(n).padStart(12,"0");
const v={idLease:id(1),epoch:1},partida=id(2),visao={revisao:0,schema:2,snapshot:null,atualizado:null,ocupada:true};
const prefixo=(ticks:number,terminou=false):PrefixoCampanhaEconomiaWilddraw=>({ticks,terminou,quadros:[[ticks,0,0,0,null,false]]});
class Repo implements RepoProvaEconomiaWilddraw{
 registro:RegistroProvaEconomiaWilddraw|null=null;falha=false;
 async ler(){if(this.falha)throw Error("IDB erro");return structuredClone(this.registro);}
 async trocar(c:number,seq:number,r:RegistroProvaEconomiaWilddraw){if(this.falha||seq!==(this.registro?.seq??0))return false;assert.ok(registroProvaEconomiaValido(r,c));this.registro=structuredClone(r);return true;}
}
class Api implements ApiProvaEconomiaWilddraw{
 ticket:TicketEconomiaWilddraw={idPartida:partida,versao:"campanha-inicial-v1",raiz:1,sementeCombate:2,estado:"ABERTA",epoch:1};
 remoto:PrefixoRemotoEconomiaWilddraw={partida,revisao:0,idOperacao:null,epoch:1,ticks:0,terminalDeclarado:false,quadros:[]};
 offline=false;perderLiquidacao=false;credito=0;envios=0;epochSave=1;esperarPut?:Promise<void>;
 async emitir(){return structuredClone(this.ticket);}
 async consultar(){if(this.offline)throw Error("offline");return structuredClone(this.ticket);}
 async prefixo(){if(this.offline)throw Error("offline");return structuredClone(this.remoto);}
 async guardarPrefixo(_id:string,p:OperacaoPrefixoEconomiaWilddraw){
  this.envios++;await this.esperarPut;if(this.offline)throw Error("offline");
  if(p.vinculo.epoch!==this.ticket.epoch||p.vinculo.epoch!==this.epochSave)throw Object.assign(Error("epoch"),{status:409});
  if(this.remoto.idOperacao===p.idOperacao)return structuredClone(this.remoto);
  assert.equal(this.remoto.revisao,p.revisaoBase);this.remoto={partida,revisao:p.revisaoBase+1,idOperacao:p.idOperacao,epoch:p.vinculo.epoch,ticks:p.prefixo.ticks,terminalDeclarado:p.prefixo.terminou,quadros:structuredClone(p.prefixo.quadros)};
  return structuredClone(this.remoto);
 }
 async transferir(_id:string,l:VinculoEconomiaWilddraw){this.epochSave=l.epoch;this.ticket={...this.ticket,epoch:l.epoch};return structuredClone(this.ticket);}
 async cancelar(){this.ticket={...this.ticket,estado:"CANCELADA"};return structuredClone(this.ticket);}
 async liquidar(_id:string,_v:VinculoEconomiaWilddraw,q:PrefixoCampanhaEconomiaWilddraw["quadros"]){
  if(this.offline)throw Error("offline");if(_v.epoch!==this.epochSave)throw Object.assign(Error("epoch"),{status:409});assert.ok(this.remoto.terminalDeclarado);
  const repetido=this.credito>0;this.credito=41;this.ticket={...this.ticket,estado:"LIQUIDADA"};
  if(this.perderLiquidacao){this.perderLiquidacao=false;throw Error("resposta perdida");}
  return {recibo:{partida,revisao:1,ticks:q.reduce((n,f)=>n+f[0],0),moedas:41,diamantes:1,abates:9,capituloConcluido:false},carteira:{revisao:1,moedas:41,diamantes:1},idempotente:repetido};
 }
}
async function ambiente(){
 let now=100000,n=10,ocupado=false,conta=true,renovacoes=0,liberacoes=0,perdido=false,livre=false;
 const repo=new Repo(),api=new Api(),local=criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(++n)),rede=criarFilaProvaEconomiaWilddraw(7,repo,api,()=>id(++n));
 const registro=(await local.iniciar(v,0)).registro!;
 const lease=()=>({situacao:"ativa" as const,idLease:v.idLease,epoch:v.epoch,expiraEm:new Date(now+90000).toISOString(),atual:visao});
 const criar=(permitir=false)=>criarCoordenadorEconomiaWilddraw({conta:7,registro,lease:lease(),...(permitir?{permitirOfflineAposLease:true as const}:{}),filaLocal:local,filaRede:rede,agora:()=>now,semTimer:true,sessaoAtiva:()=>conta,
  adquirirLock:async()=>{if(ocupado)return null;ocupado=true;return ()=>{ocupado=false;};},
  renovar:async():Promise<LeaseSaveWilddraw>=>{renovacoes++;if(api.offline)throw Error("offline");return perdido?{situacao:"lease_perdido",idLease:null,epoch:null,expiraEm:null,atual:{...visao,ocupada:!livre}}:lease();},
  liberar:async():Promise<LiberacaoSaveWilddraw>=>{liberacoes++;return {situacao:"liberada",idLease:null,epoch:null,expiraEm:null,atual:visao};}});
 return {repo,api,local,rede,criar,avancar:(ms:number)=>{now+=ms;},perder:(semDono=false)=>{perdido=true;livre=semDono;if(!semDono)api.epochSave=2;},sair:()=>{conta=false;},contadores:()=>({renovacoes,liberacoes,ocupado})};
}
test("lock exclusivo, checkpoint local sem aguardar PUT remoto, nova cadência e fechamento",async()=>{
 const e=await ambiente(),c=e.criar(),outra=e.criar();assert.equal(await c.abrir(),true);
 assert.equal(await outra.abrir(),false);assert.equal(outra.estado().situacao,"conflito");
 assert.equal(await c.sessaoMotor.guardar(prefixo(180)),true);assert.equal(e.api.envios,0);
 let soltar!:()=>void;e.api.esperarPut=new Promise<void>(r=>{soltar=r;});
 e.avancar(30000);const pulso=c.pulso();for(let i=0;i<50&&e.api.envios===0;i++)await Promise.resolve();
 assert.equal(e.api.envios,1);
 assert.equal(await c.sessaoMotor.guardar(prefixo(360)),true);
 assert.equal((await e.local.ler())?.prefixo.ticks,360);
 soltar();await pulso;assert.equal(e.api.remoto.ticks,180);e.api.esperarPut=undefined;
 e.avancar(30000);await c.pulso();assert.equal(e.api.remoto.ticks,180); // retry ACK da mesma operação
 e.avancar(30000);await c.pulso();assert.equal(e.api.remoto.ticks,360);
 await c.fechar();assert.equal(e.contadores().liberacoes,1);assert.equal(e.contadores().ocupado,false);assert.equal(c.sessaoMotor.podeAvancar?.(),false);
});
test("offline provisório até expiração, perda do epoch bloqueia sem apagar prefixo",async()=>{
 const e=await ambiente(),c=e.criar();assert.equal(await c.abrir(),true);
 e.api.offline=true;e.avancar(30000);await c.pulso();assert.equal(c.estado().situacao,"offline");
 assert.equal(c.sessaoMotor.podeAvancar?.(),true);assert.equal(await c.sessaoMotor.guardar(prefixo(180)),true);
 e.avancar(91000);assert.equal(c.sessaoMotor.podeAvancar?.(),false);assert.equal(c.estado().situacao,"expirado");
 e.api.offline=false;e.perder();await c.pulso();assert.equal(c.estado().situacao,"conflito");
 assert.equal(await c.sessaoMotor.guardar(prefixo(181)),true);assert.equal(c.sessaoMotor.podeAvancar?.(),false);
 assert.equal((await e.local.ler())?.prefixo.ticks,181);await c.fechar();assert.equal(e.contadores().liberacoes,0);
});
test("terminal durável, recibo perdido recuperado por retry sem crédito declarado",async()=>{
 const e=await ambiente(),c=e.criar();await c.abrir();e.api.perderLiquidacao=true;
 assert.equal(await c.sessaoMotor.guardar(prefixo(180,true)),true);await c.pulso();
 assert.equal(e.api.credito,41);assert.equal(c.estado().situacao,"terminal_pendente");assert.equal(c.estado().liquidacao,undefined);
 // Se remoto já liquidou, o retry idempotente recupera o recibo mesmo após GET mudar.
 await c.pulso();assert.equal(c.estado().situacao,"liquidado");assert.equal(c.estado().liquidacao?.recibo.moedas,41);
 assert.equal(e.api.credito,41);assert.equal(c.sessaoMotor.podeAvancar?.(),false);await c.fechar();
});
test("falha IDB permite tentar o mesmo checkpoint; troca de conta nunca grava",async()=>{
 const e=await ambiente(),c=e.criar();await c.abrir();e.repo.falha=true;
 assert.equal(await c.sessaoMotor.guardar(prefixo(180)),false);assert.equal(c.estado().situacao,"falha_local");
 e.repo.falha=false;assert.equal(await c.sessaoMotor.guardar(prefixo(180)),true);assert.equal(c.sessaoMotor.podeAvancar?.(),true);
 e.sair();assert.equal(c.sessaoMotor.podeAvancar?.(),false);assert.equal(await c.sessaoMotor.guardar(prefixo(181)),false);assert.equal((await e.local.ler())?.prefixo.ticks,180);await c.fechar();
});

test("campanha offline além do lease mantém prova local e reconcilia só o mesmo epoch",async()=>{
 const e=await ambiente(),c=e.criar(true);assert.equal(await c.abrir(),true);
 e.api.offline=true;e.avancar(120000);assert.equal(c.sessaoMotor.podeAvancar?.(),true);assert.equal(c.estado().situacao,"expirado");
 assert.equal(await c.sessaoMotor.guardar(prefixo(180)),true);await c.pulso();assert.equal(e.api.credito,0);assert.equal(e.api.remoto.ticks,0);
 e.api.offline=false;e.perder(true);await c.pulso();assert.equal(c.estado().situacao,"expirado");assert.equal(e.api.remoto.ticks,180);
 assert.equal(c.sessaoMotor.podeAvancar?.(),true);assert.equal(await c.sessaoMotor.guardar(prefixo(360,true)),true);await c.pulso();
 assert.equal(c.estado().situacao,"liquidado");assert.equal(e.api.credito,41);await c.pulso();assert.equal(e.api.credito,41);await c.fechar();
});
test("prova offline não recupera crédito se outro epoch tomou a conta, mesmo se já livre",async()=>{
 const e=await ambiente(),c=e.criar(true);assert.equal(await c.abrir(),true);e.api.offline=true;e.avancar(120000);
 assert.equal(c.sessaoMotor.podeAvancar?.(),true);assert.equal(await c.sessaoMotor.guardar(prefixo(180)),true);await c.pulso();
 e.api.offline=false;e.perder(true);e.api.epochSave=2;await c.pulso();
 assert.equal(c.estado().situacao,"conflito");assert.equal(c.sessaoMotor.podeAvancar?.(),false);assert.equal(e.api.credito,0);
 assert.equal((await e.local.ler())?.prefixo.ticks,180);await c.fechar();assert.equal(e.contadores().liberacoes,0);
});