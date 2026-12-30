import test from "node:test";
import assert from "node:assert/strict";
import {criarCoordenadorCompeticaoV2,type RepoCompeticaoV2,type PendenteCompeticaoV2} from "./wilddrawCompeticaoV2Fila.ts";
import {criarTransporteCompeticaoV2,validarVisaoCompeticaoV2,estendeQuadrosCompeticaoV2,type PrefixoCompeticaoV2,type PrefixoRemotoCompeticaoV2,type PedidoPrefixoCompeticaoV2} from "./wilddrawCompeticaoV2Transporte.ts";
import {CONTRATO_COMPETICAO_WILDDRAW,particaoRankingWilddraw,type RegraCompetitivaWilddraw,type ReservaCompetitivaServidorWilddraw} from "../components/games/jogos/limiar/competicaoWilddraw.ts";
import {MOTOR_COMPETICAO_V2,REGRA_COMPETICAO_V2} from "../components/games/jogos/limiar/replayCompeticaoV2Wilddraw.ts";
const id="12345678-1234-1234-1234-123456789abc",op1="12345678-1234-1234-1234-123456789abd";
const regra:RegraCompetitivaWilddraw={edicao:"mensal-2026-12",modo:"selo",dificuldade:"medio",versaoRegra:REGRA_COMPETICAO_V2,versaoMotor:MOTOR_COMPETICAO_V2,bioma:"jardim",semente:102,limite:4,perfil:"neutro-v1"};
const particao=particaoRankingWilddraw(regra);
const reserva:ReservaCompetitivaServidorWilddraw={contrato:CONTRATO_COMPETICAO_WILDDRAW,idTentativa:id,idUsuario:7,regra,particao,diaBrasilia:"2026-12-28",inicio:"2026-12-28T14:00:00Z",expiraEm:"2026-12-28T16:00:00Z",situacao:"ativa"};
const pre:PrefixoCompeticaoV2={quadros:[[180,0,0,0,null]],ticks:180,terminou:false};
const terminal:PrefixoCompeticaoV2={quadros:[[360,0,0,0,null]],ticks:360,terminou:true};
const visao={contrato:CONTRATO_COMPETICAO_WILDDRAW,agoraServidor:"2026-12-28T15:00:00Z",edicao:regra.edicao,nome:"Desafio",edicaoAtiva:true,usouHoje:true,reserva,pontosConfirmados:null,particoes:[{regra,particao,minimoParticipacao:400,topRanking:3,ranking:[{posicao:1,nome:"QA",pontos:520}]}],meusPremios:[]};
function memoria(){const m=new Map<string,PendenteCompeticaoV2>();const repo:RepoCompeticaoV2={
 async ler(k){return m.get(k)??null;},async reservar(p){if(m.has(p.chave))return false;m.set(p.chave,structuredClone(p));return true;},
 async limpar(k,op){if(m.get(k)?.pedido.idOperacao!==op)return false;return m.delete(k);}
 };return repo;}
test("visao separa particoes, conta, top 3 e resultado confirmado",()=>{
 assert.ok(validarVisaoCompeticaoV2(visao,7,regra.edicao));assert.equal(validarVisaoCompeticaoV2(visao,8,regra.edicao),undefined);
 assert.equal(validarVisaoCompeticaoV2({...visao,particoes:[{...visao.particoes[0],topRanking:5}]},7,regra.edicao),undefined);
 assert.equal(validarVisaoCompeticaoV2({...visao,particoes:[{...visao.particoes[0],particao:"invalida"}]},7,regra.edicao),undefined);
 assert.equal(validarVisaoCompeticaoV2({...visao,pontosConfirmados:999},7,regra.edicao),undefined);
 assert.ok(validarVisaoCompeticaoV2({...visao,reserva:{...reserva,situacao:"finalizada"},pontosConfirmados:520},7,regra.edicao));
});
test("transporte rejeita mesma particao de outra tentativa, sem saldo ou pontos enviados",async()=>{
 const calls:string[]=[];const t=criarTransporteCompeticaoV2({base:"https://example.invalid/api",conta:7,credencial:()=>({conta:7,token:"qa"}),fetcher:async(u,init)=>{
  calls.push(String(u));const body=init?.body?JSON.parse(String(init.body)):null;
  if(String(u).endsWith("/retomar"))return new Response(JSON.stringify({nrStatus:200,body:{...reserva,idTentativa:op1}}));
  if(String(u).endsWith("/prefixo")&&init?.method==="PUT"){assert.deepEqual(body,{idOperacao:op1,revisaoBase:0,terminal:false,quadros:pre.quadros});return new Response(JSON.stringify({nrStatus:200,body:{operacao:op1,revisao:1,ticks:180,terminal:false,quadros:pre.quadros}}));}
  if(String(u).endsWith("/finalizar")){assert.deepEqual(body,{quadros:terminal.quadros});return new Response(JSON.stringify({nrStatus:200,body:{idTentativa:id,particao,pontos:400}}));}
  return new Response(JSON.stringify({nrStatus:200,body:visao}));
 }});
 assert.equal((await t.visao(regra.edicao)).nome,"Desafio");await assert.rejects(t.retomar(id,particao));
 assert.equal((await t.guardar(id,{idOperacao:op1,revisaoBase:0,prefixo:pre})).ticks,180);assert.equal((await t.finalizar(id,particao,terminal.quadros)).pontos,400);
 assert.ok(calls.every(u=>u.includes("/wilddraw-competicao-v2/")));
});
test("prefixo incrementa ultimo run sem reescrever entradas anteriores",()=>{
 assert.equal(estendeQuadrosCompeticaoV2(pre.quadros,terminal.quadros),true);
 assert.equal(estendeQuadrosCompeticaoV2(terminal.quadros,pre.quadros),false);
 assert.equal(estendeQuadrosCompeticaoV2(pre.quadros,[[360,1,0,0,null]]),false);
 assert.equal(estendeQuadrosCompeticaoV2([[1,0,0,0,"brasa"],[10,1,0,0,null]],[[1,0,0,0,"brasa"],[12,1,0,0,null]]),true);
});
test("resposta perdida: mesmo UUID, recuperar sem nova gravação e finalizar apenas terminal",async()=>{
 const repo=memoria();let remoto:PrefixoRemotoCompeticaoV2|null=null,posts=0;
 const api={prefixo:async()=>remoto,guardar:async(_:string,p:PedidoPrefixoCompeticaoV2)=>{posts++;remoto={...p.prefixo,operacao:p.idOperacao,revisao:p.revisaoBase+1};if(posts===1)throw Error("perda");return remoto;},finalizar:async()=>({idTentativa:id,particao,pontos:400})};
 const base={conta:7,reserva,api,repo,sessaoAtiva:()=>true,novoId:()=>op1},a=criarCoordenadorCompeticaoV2(base);
 assert.equal(await a.abrir(),undefined);assert.equal(await a.guardar(pre),false);assert.equal(posts,1);
 const b=criarCoordenadorCompeticaoV2(base);assert.deepEqual(await b.abrir(),pre);assert.equal(posts,1);
 await assert.rejects(b.finalizar());
 assert.equal(await b.guardar(terminal),true);assert.equal(posts,2);assert.equal((await b.finalizar()).pontos,400);
});
test("prefixos divergentes em aparelhos não mesclam prova nem apagam a fila",async()=>{
 const repo=memoria();let remoto:PrefixoRemotoCompeticaoV2|null=null;
 const api={prefixo:async()=>remoto,guardar:async(_:string,p:PedidoPrefixoCompeticaoV2)=>{throw Error(p.idOperacao);},finalizar:async()=>({idTentativa:id,particao,pontos:400})};
 const base={conta:7,reserva,api,repo,sessaoAtiva:()=>true,novoId:()=>op1},a=criarCoordenadorCompeticaoV2(base);
 await a.abrir();assert.equal(await a.guardar(pre),false);
 remoto={quadros:[[180,1,0,0,null]],ticks:180,terminou:false,operacao:id,revisao:1};
 const b=criarCoordenadorCompeticaoV2(base);await assert.rejects(b.abrir());assert.equal(b.conflito(),true);
 assert.ok(await repo.ler(JSON.stringify([7,id])));await assert.rejects(b.finalizar());
 assert.throws(()=>criarCoordenadorCompeticaoV2({...base,conta:8}));
});
