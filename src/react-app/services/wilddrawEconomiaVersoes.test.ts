import test from "node:test";
import assert from "node:assert/strict";
import {criarTransporteEconomiaVersoesWilddraw,criarTransporteEconomiaV2Wilddraw,validarTicketEconomiaV3Wilddraw,validarTicketEconomiaCampanhaWilddraw,regrasDoTicketEconomiaV3Wilddraw,type TicketEconomiaCampanhaWilddraw} from "./wilddrawEconomiaV2Transporte.ts";
import {criarFilaProvaEconomiaWilddraw,mesmoTicketVerificadoWilddraw,registroProvaEconomiaValido,type RepoProvaEconomiaWilddraw,type RegistroProvaEconomiaWilddraw,type ApiProvaEconomiaWilddraw} from "./wilddrawEconomiaFila.ts";
const id=(n:number)=>"12345678-90ab-cdef-1234-"+n.toString(16).padStart(12,"0");
const vinculo={idLease:id(1),epoch:1};
const comum={idPartida:id(2),raiz:99,sementeCombate:102,capitulo:1,bioma:"jardim",repeticao:false,vagasLoot:473,estado:"ABERTA",epoch:1};
const t2=validarTicketEconomiaCampanhaWilddraw({...comum,versao:"campanha-loot-v2",carga:{arco:"arco-freixo"}})!;
const t3=validarTicketEconomiaV3Wilddraw({...comum,versao:"campanha-aprimorada-v3",carga:{arco:{ficha:"arco-freixo",nivel:5,encanto:null,gemas:[null]}}})!;
test("V3 preserva descritor completo e nao aceita carga falsificada ou rebaixamento",()=>{
 assert.ok(t3);assert.equal(regrasDoTicketEconomiaV3Wilddraw(t3).carga.arco?.nivel,5);
 assert.equal(mesmoTicketVerificadoWilddraw(t2,t3),false);
 const inferior={...t3,carga:{arco:{ficha:"arco-freixo",nivel:0,encanto:null,gemas:[]}}};
 assert.ok(validarTicketEconomiaV3Wilddraw(inferior));assert.equal(mesmoTicketVerificadoWilddraw(t3,inferior),false);
 assert.ok(mesmoTicketVerificadoWilddraw(t3,structuredClone(t3)));
 assert.equal(validarTicketEconomiaV3Wilddraw({...t3,carga:{arco:{...t3.carga.arco,bonus:1000}}}),undefined);
 assert.equal(validarTicketEconomiaV3Wilddraw({...t3,versao:"campanha-loot-v2"}),undefined);
});
test("transporte opt-in recupera V2 na rota V3 e recusa fallback silencioso",async()=>{
 let corpo:unknown=t2,status=200;const chamadas:string[]=[];
 const op={base:"/api",conta:7,credencial:()=>({conta:7,token:"sintetico"}),fetcher:async(u:RequestInfo|URL,init?:RequestInit)=>{
  chamadas.push(String(u));assert.equal(init?.cache,"no-store");return new Response(JSON.stringify({nrStatus:status,body:corpo}),{status});
 }};
 const api=criarTransporteEconomiaVersoesWilddraw(op),antiga=criarTransporteEconomiaV2Wilddraw(op);
 assert.deepEqual(await api.aberta(),t2);corpo=t3;assert.deepEqual(await api.aberta(),t3);
 await assert.rejects(antiga.aberta());status=404;await assert.rejects(api.aberta());
 assert.deepEqual(chamadas,["/api/games/wilddraw-progressao-v3/partidas/aberta","/api/games/wilddraw-progressao-v3/partidas/aberta","/api/games/wilddraw-progressao/partidas/aberta","/api/games/wilddraw-progressao-v3/partidas/aberta"]);
});
function ambiente(ticket:TicketEconomiaCampanhaWilddraw){
 let row:RegistroProvaEconomiaWilddraw|null={v:1,conta:7,seq:1,idOperacao:id(5),vinculo,ticket,capituloSolicitado:1,prefixo:{ticks:0,terminou:false,quadros:[]},liquidacao:null};
 let remoto=ticket,emissoes=0;
 const repo:RepoProvaEconomiaWilddraw={ler:async()=>structuredClone(row),trocar:async(_c,s,r)=>{if(row?.seq!==s)return false;row=structuredClone(r);return true;}};
 const api:ApiProvaEconomiaWilddraw={versao:"campanha-aprimorada-v3",emitirV2:async()=>{emissoes++;return remoto;},consultar:async()=>remoto,transferir:async(_id,v)=>({...remoto,epoch:v.epoch}),cancelar:async()=>({...remoto,estado:"CANCELADA"}),liquidar:async()=>{throw Error("sem terminal");}};
 return {repo,api,fila:criarFilaProvaEconomiaWilddraw(7,repo,api),emissoes:()=>emissoes,remoto:(v:TicketEconomiaCampanhaWilddraw)=>{remoto=v;}};
}
test("fila conserva V2 ativo ao atualizar aplicativo e permite V3 somente em nova tentativa",async()=>{
 const a=ambiente(t2);assert.ok(registroProvaEconomiaValido(await a.fila.ler(),7));
 assert.equal((await a.fila.iniciar(vinculo,1,1)).situacao,"local");assert.equal(a.emissoes(),0);assert.deepEqual((await a.fila.ler())?.ticket,t2);
 assert.equal((await a.fila.cancelar(true)).situacao,"cancelada");
 a.remoto({...t3,idPartida:id(3)});const seq=(await a.fila.ler())!.seq;
 const r=await a.fila.iniciar(vinculo,seq,1);assert.equal(r.situacao,"local");assert.equal(r.registro?.ticket?.versao,"campanha-aprimorada-v3");assert.equal(a.emissoes(),1);
 const filaAntiga=criarFilaProvaEconomiaWilddraw(7,a.repo,{...a.api,versao:"campanha-loot-v2"});
 assert.equal((await filaAntiga.iniciar(vinculo,r.registro!.seq,1)).situacao,"conflito");
 assert.equal((await a.fila.ler())?.ticket?.versao,"campanha-aprimorada-v3");
});
test("fila V3 nao substitui peca aprimorada do ticket por resposta divergente",async()=>{
 const a=ambiente(t3);a.remoto({...t3,carga:{arco:{ficha:"arco-freixo",nivel:0,encanto:null,gemas:[]}}});
 assert.equal((await a.fila.transferir({idLease:id(6),epoch:2},true)).situacao,"conflito");
 assert.deepEqual((await a.fila.ler())?.ticket,t3);
});
