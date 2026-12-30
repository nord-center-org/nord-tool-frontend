import test from "node:test";
import assert from "node:assert/strict";
import {criarEntradaEconomiaV2Wilddraw} from "./wilddrawEntradaEconomiaV2.ts";
import {mesmaIntencaoEntradaV2,reservaEntradaV2Valida,type ReservaEntradaV2Wilddraw,type RepoReservaEntradaV2Wilddraw} from "./wilddrawReservaEntradaV2.ts";
import {criarFilaProvaEconomiaWilddraw,type ApiProvaEconomiaWilddraw,type RepoProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
import type {LeaseSaveWilddraw,VisaoSaveWilddraw} from "./wilddrawSaveTransporte.ts";
import type {PerfilEconomiaV2Wilddraw,TicketEconomiaV2Wilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import {cargaInicialEconomiaV2} from "../components/games/jogos/limiar/replayCampanhaEconomiaV2Wilddraw.ts";
const id=(n:number)=>"00000000-0000-4000-8000-"+n.toString().padStart(12,"0");
class Reserva implements RepoReservaEntradaV2Wilddraw{
  estado:ReservaEntradaV2Wilddraw|null=null;
  async ler(c:number){return this.estado?.conta===c?structuredClone(this.estado):null;}
  async reservar(v:ReservaEntradaV2Wilddraw){assert.ok(reservaEntradaV2Valida(v,v.conta));if(!this.estado)this.estado=structuredClone(v);return mesmaIntencaoEntradaV2(this.estado,v)?structuredClone(this.estado):null;}
  async limpar(c:number,i:string){if(this.estado?.conta!==c||this.estado.idOperacao!==i)return false;this.estado=null;return true;}
}
function ambiente(){
 let n=20,local:RegistroProvaEconomiaWilddraw|null=null,t:TicketEconomiaV2Wilddraw|null=null,conta=7,emissoes=0,perderLease=true;
 let falharArquivo=false;const arquivos:RegistroProvaEconomiaWilddraw[]=[];
 let opTicket:string|null=null,perderEmissao:"aceita"|"nao-chegou"|null=null,perderTransferencia=false;
 const reserva=new Reserva(),ids:string[]=[],transferencias:boolean[]=[],opsEmissao:string[]=[];
 const repo:RepoProvaEconomiaWilddraw={ler:async()=>structuredClone(local),trocar:async(_c,seq,r)=>{if(seq!==(local?.seq??0))return false;local=structuredClone(r);return true;},arquivar:async(_c,seq,r)=>{if(falharArquivo||seq!==local?.seq)return false;arquivos.push(structuredClone(r));local=structuredClone(r);return true;}};
 const ticket=(epoch:number,capitulo=1):TicketEconomiaV2Wilddraw=>({idPartida:id(111),versao:"campanha-loot-v2",raiz:99,sementeCombate:102,estado:"ABERTA",epoch,capitulo,bioma:capitulo===1?"jardim":"bosque-invertido",repeticao:false,carga:cargaInicialEconomiaV2(),vagasLoot:473});
 const operacao=async(i:string)=>opTicket===i?t:null;
 const apiFila:ApiProvaEconomiaWilddraw={versao:"campanha-loot-v2",operacao,emitirV2:async(i,v,capitulo)=>{
  emissoes++;opsEmissao.push(i);
  if(t&&opTicket===i){assert.equal(t.epoch,v.epoch);return t;}
  if(t?.estado==="ABERTA")throw Error("tentativa aberta");
  if(perderEmissao==="nao-chegou"){perderEmissao=null;throw Error("lost antes");}
  opTicket=i;t=ticket(v.epoch,capitulo);
  if(perderEmissao==="aceita"){perderEmissao=null;throw Error("lost depois");}
  return t;
 },consultar:async()=>t!,transferir:async(_i,v)=>{
  t={...t!,epoch:v.epoch};if(perderTransferencia){perderTransferencia=false;throw Error("lost transferencia");}return t;
 },cancelar:async()=>({...t!,estado:"CANCELADA"}),liquidar:async()=>{throw Error("sem terminal");},prefixo:async()=>({partida:t!.idPartida,epoch:t!.epoch,revisao:0,idOperacao:null,ticks:0,terminalDeclarado:false,quadros:[]})};
 const fila=criarFilaProvaEconomiaWilddraw(7,repo,apiFila,()=>id(++n));
 const perfil:PerfilEconomiaV2Wilddraw={iniciada:false,raiz:null,capituloLiberado:1,xpJornada:0,revisaoCarteira:0,moedas:0,diamantes:0,capitulos:[],itens:[],equipados:{}};
 const api={perfil:async()=>perfil,aberta:async()=>t?.estado==="ABERTA"?t:null,operacao,consultar:async()=>t!};
 const view:VisaoSaveWilddraw={revisao:0,schema:2,snapshot:null,atualizado:null,ocupada:false};
 let lease:Extract<LeaseSaveWilddraw,{situacao:"ativa"}>|null=null,epoch=0,opLease:string|null=null;
 const criarLease=(i:string)=>{opLease=i;return lease={situacao:"ativa",epoch:++epoch,idLease:id(900+epoch),expiraEm:"2099-01-01T00:00:00Z",atual:{...view,ocupada:true}};};
 const perdido=(situacao:"ocupada"|"lease_perdido"="lease_perdido"):LeaseSaveWilddraw=>({situacao,idLease:null,epoch:null,expiraEm:null,atual:{...view,ocupada:!!lease}});
 const save={ler:async()=>({...view,ocupada:!!lease}),assumir:async(i:string,base:number,transferir:boolean):Promise<LeaseSaveWilddraw>=>{
  assert.equal(base,0);ids.push(i);transferencias.push(transferir);
  if(lease&&opLease!==i&&!transferir)return perdido("ocupada");
  if(!lease||opLease!==i)criarLease(i);
  if(perderLease){perderLease=false;throw Error("lost lease");}return lease!;
 },renovar:async(i:string,e:number):Promise<LeaseSaveWilddraw>=>lease?.idLease===i&&lease.epoch===e?lease:perdido()};
 return {nova:()=>criarEntradaEconomiaV2Wilddraw({conta:7,api,save,fila,reserva,sessaoAtiva:()=>conta===7,novoId:()=>id(++n)}),reserva,ids,transferencias,opsEmissao,emissoes:()=>emissoes,local:()=>structuredClone(local),
  fila,arquivos,fecharRemoto:()=>{t={...t!,estado:"CANCELADA"};lease=null;},falharArquivo:()=>{falharArquivo=true;},
  perderEmissao:(modo:"aceita"|"nao-chegou")=>{perderEmissao=modo;},perderTransferencia:()=>{perderTransferencia=true;},
  liberar:()=>{lease=null;},outroLease:()=>criarLease(id(999)),trocarConta:()=>{conta=8;},
  servidorAtivo:()=>{const l=criarLease(id(998));t=ticket(l.epoch);opTicket=id(997);perderLease=false;}};
}
test("lost lease reenvia UUID e capítulo persistidos após remontagem, sem duplicar ticket",async()=>{
 const e=ambiente();assert.equal((await e.nova().entrar(1)).situacao,"pendente");const r=await e.reserva.ler(7);assert.ok(r);
 assert.equal((await e.nova().entrar(2)).situacao,"conflito");assert.equal(e.ids.length,1);
 const b=await e.nova().entrar(1);assert.equal(b.situacao,"pronta");assert.deepEqual(e.ids,[r.idOperacao,r.idOperacao]);assert.equal(e.emissoes(),1);assert.equal(await e.reserva.ler(7),null);
 const c=await e.nova().entrar(1);assert.equal(c.situacao,"pronta");assert.equal(e.ids.length,2);assert.equal(e.emissoes(),1);
 e.trocarConta();assert.equal((await e.nova().entrar(1)).situacao,"sessao");assert.equal(e.emissoes(),1);
});
test("ticket noutro aparelho não transfere em leitura ou novo capítulo, só com clique explícito",async()=>{
 const e=ambiente();e.servidorAtivo();
 await e.nova().ler();assert.deepEqual(e.ids,[]);
 assert.equal((await e.nova().entrar(1)).situacao,"ocupada");assert.deepEqual(e.ids,[]);
 assert.equal((await e.nova().entrar(2,true)).situacao,"conflito");assert.deepEqual(e.ids,[]);
 const res=await e.nova().entrar(1,true);assert.equal(res.situacao,"pronta");assert.equal(e.emissoes(),0);assert.equal(e.ids.length,1);
});

test("retomar no mesmo aparelho com lease livre não transfere sessão de terceiro",async()=>{
 const e=ambiente();assert.equal((await e.nova().entrar(1)).situacao,"pendente");
 const primeiro=await e.nova().entrar(1);assert.equal(primeiro.situacao,"pronta");if(primeiro.situacao!=="pronta")return;
 e.liberar();
 const segundo=await e.nova().entrar(1);assert.equal(segundo.situacao,"pronta");if(segundo.situacao!=="pronta")return;
 assert.equal(segundo.registro.ticket?.idPartida,primeiro.registro.ticket?.idPartida);assert.ok(segundo.lease.epoch>primeiro.lease.epoch);assert.equal(e.emissoes(),1);assert.deepEqual(e.transferencias,[false,false,false]);
});
test("emissão perdida e lease expirado recupera ticket exato pelo UUID original",async()=>{
 const e=ambiente();assert.equal((await e.nova().entrar(1)).situacao,"pendente");
 e.perderEmissao("aceita");assert.equal((await e.nova().entrar(1)).situacao,"pendente");
 const r=e.local()!;assert.equal(r.ticket,null);assert.equal(r.prefixo.ticks,0);e.liberar();
 const x=await e.nova().entrar(1);assert.equal(x.situacao,"pronta");if(x.situacao!=="pronta")return;
 assert.equal(x.registro.idOperacao,r.idOperacao);assert.equal(x.registro.ticket?.idPartida,id(111));assert.equal(e.emissoes(),1);
 assert.equal(x.registro.vinculo.epoch,r.vinculo.epoch+1);assert.equal(await e.reserva.ler(7),null);
});
test("emissão que não chegou reenvia o mesmo UUID sob lease novo, sem duplicar",async()=>{
 const e=ambiente();assert.equal((await e.nova().entrar(1)).situacao,"pendente");
 e.perderEmissao("nao-chegou");assert.equal((await e.nova().entrar(1)).situacao,"pendente");
 const r=e.local()!;e.liberar();const x=await e.nova().entrar(1);
 assert.equal(x.situacao,"pronta");assert.deepEqual(e.opsEmissao,[r.idOperacao,r.idOperacao]);assert.equal(e.emissoes(),2);
});
test("emissão aceita mas outro lease ativo exige clique explícito e retry da mesma reserva",async()=>{
 const e=ambiente();await e.nova().entrar(1);e.perderEmissao("aceita");await e.nova().entrar(1);
 const r=e.local()!;e.outroLease();const n=e.ids.length;
 assert.equal((await e.nova().entrar(1)).situacao,"ocupada");assert.equal(e.ids.length,n);
 e.perderTransferencia();assert.equal((await e.nova().entrar(1,true)).situacao,"pendente");const reserva=await e.reserva.ler(7);assert.ok(reserva);
 const x=await e.nova().entrar(1,true);assert.equal(x.situacao,"pronta");assert.deepEqual(e.ids.slice(n),[reserva.idOperacao,reserva.idOperacao]);
 assert.equal(e.emissoes(),1);assert.equal(e.local()?.idOperacao,r.idOperacao);
});
test("ticket alheio da mesma conta e capítulo não corresponde à emissão perdida",async()=>{
 const e=ambiente();await e.nova().entrar(1);e.perderEmissao("nao-chegou");await e.nova().entrar(1);const r=e.local();
 e.servidorAtivo();const n=e.ids.length;assert.equal((await e.nova().entrar(1,true)).situacao,"conflito");
 assert.deepEqual(e.local(),r);assert.equal(e.ids.length,n);
 e.trocarConta();assert.equal((await e.nova().entrar(1,true)).situacao,"sessao");assert.deepEqual(e.local(),r);
});
test("tentativa encerrada noutro aparelho arquiva a prova antiga sem reciclar CAS",async()=>{
 const e=ambiente();await e.nova().entrar(1);const a=await e.nova().entrar(1);assert.equal(a.situacao,"pronta");
 const r=e.local()!;assert.equal((await e.fila.guardar({quadros:[[10,0,0,0,null,false]],ticks:10,terminou:false},r.seq)).situacao,"local");
 const prova=e.local()!;e.fecharRemoto();const v=await e.nova().ler();assert.equal(v.encerradaRemota?.estado,"CANCELADA");assert.deepEqual(v.local,prova);
 assert.equal((await e.nova().entrar(1)).situacao,"conflito");assert.equal(e.arquivos.length,0);
 assert.equal(await e.nova().arquivarEncerrada(false as true,prova.seq),"conflito");assert.equal(await e.nova().arquivarEncerrada(true,prova.seq-1),"conflito");
 assert.equal(await e.nova().arquivarEncerrada(true,prova.seq),"arquivada");const arquivo=e.arquivos[0];assert.deepEqual(arquivo.prefixo,prova.prefixo);assert.equal(arquivo.ticket?.estado,"ABERTA");assert.equal(arquivo.arquivada?.ticket.estado,"CANCELADA");assert.equal(arquivo.liquidacao,null);
 assert.equal((await e.fila.guardar(prova.prefixo,arquivo.seq)).situacao,"falha_local");assert.equal((await e.nova().ler()).encerradaRemota,null);
 const b=await e.nova().entrar(1);assert.equal(b.situacao,"pronta");if(b.situacao!=="pronta")return;assert.ok(b.registro.seq>arquivo.seq);assert.notEqual(b.registro.idOperacao,prova.idOperacao);assert.equal(b.registro.arquivada,undefined);assert.deepEqual(e.arquivos[0],arquivo);
});
test("emissao perdida e encerrada arquiva UUID, limpa reserva e nao finge resultado",async()=>{
 const e=ambiente();await e.nova().entrar(1);e.perderEmissao("aceita");await e.nova().entrar(1);const r=e.local()!;assert.equal(r.ticket,null);await e.reserva.reservar({conta:7,idOperacao:id(888),revisaoBase:0,capitulo:1,transferir:true,partida:id(111)});assert.ok(await e.reserva.ler(7));e.fecharRemoto();
 assert.equal(await e.nova().arquivarEncerrada(true,r.seq),"arquivada");assert.equal(e.arquivos[0].idOperacao,r.idOperacao);assert.equal(e.arquivos[0].ticket,null);assert.equal(e.arquivos[0].arquivada?.recibo,null);assert.equal(await e.reserva.ler(7),null);
 assert.equal((await e.nova().entrar(1)).situacao,"pronta");assert.equal(e.emissoes(),2);
});
test("arquivo recusado, sessao trocada ou ticket aberto nunca removem prova",async()=>{
 const e=ambiente();await e.nova().entrar(1);await e.nova().entrar(1);const r=e.local()!;
 assert.equal(await e.nova().arquivarEncerrada(true,r.seq),"conflito");e.fecharRemoto();e.falharArquivo();assert.equal(await e.nova().arquivarEncerrada(true,r.seq),"falha_local");assert.deepEqual(e.local(),r);e.trocarConta();assert.equal(await e.nova().arquivarEncerrada(true,r.seq),"sessao");assert.deepEqual(e.local(),r);assert.equal(e.arquivos.length,0);
});
