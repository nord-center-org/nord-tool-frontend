import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {CARTAS_LIMIAR} from "./cartasLimiar.ts";
import {garantirObjetosWilddraw} from "./objetosBiomaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import {garantirSegredoCapituloWilddraw,validarSegredoCapituloWilddraw,instrucaoSegredoCapituloWilddraw,PERFIS_SEGREDO_WILDDRAW,type TipoSegredoWilddraw} from "./segredoCapituloWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {criarRegistradorSegredosWilddraw,lerSegredosWilddraw,pistasFisicasParaCapituloWilddraw} from "../../components/games/jogos/limiar/registroSegredosWilddraw.ts";
import {gerarPedidoTreinoEventoWilddraw} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const entrada={direcao:null,a:false,b:false};
function jogo(seed:number,bioma:EstadoLimiar["bioma"]="jardim"){return criarLimiar({modo:"expedicao",bioma,semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,objetivosCapituloV1:true,perigosCapituloV1:true});}
function gerar(e:EstadoLimiar){garantirObjetosWilddraw(e);garantirSegredoCapituloWilddraw(e);}
function porTipo(tipo:TipoSegredoWilddraw){for(let seed=1;seed<100;seed++){const e=jogo(seed);gerar(e);if(e.segredoCapituloV1?.tipo===tipo)return e;}throw Error(tipo);}
function passos(e:EstadoLimiar,n:number){for(let i=0;i<n;i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[entrada]);}}
function preparar(tipo:TipoSegredoWilddraw){const e=porTipo(tipo);passos(e,180);const j=e.jogadores[0],s=e.segredoCapituloV1!;e.monstros=[];j.cdPulso=99999;j.invulnerável=e.passo+300;j.x=s.x;j.y=s.y;return {e,j,s};}
test("20 biomas, 240 mapas: segredo em solo seguro e tipo determinístico",()=>{const tipos=new Set<string>();for(const {id} of BIOMAS_WILDDRAW){assert.ok(PERFIS_SEGREDO_WILDDRAW[id].pista.length>50);for(let seed=1;seed<=12;seed++){const e=jogo(seed,id),r=jogo(seed,id);gerar(e);gerar(r);const s=e.segredoCapituloV1!,m=mapaDaPartidaWilddraw(e)!;assert.ok(s,id+":"+seed);assert.deepEqual(s,r.segredoCapituloV1);assert.ok(validarSegredoCapituloWilddraw(s));tipos.add(s.tipo);for(const q of [s,...(s.destino?[s.destino]:[])]){assert.ok(m.anda(q.x,q.y,.55));assert.ok(pontoSeguroPerigosWilddraw(e.perigosCapitulo,q));assert.ok((e.objetosBiomaV1?.objetos??[]).every(o=>Math.hypot(o.x-q.x,o.y-q.y)>=2.3));assert.ok((e.objetivoCapitulo?.alvos??[]).every(o=>Math.hypot(o.x-q.x,o.y-q.y)>=o.raio+1.6));}}}assert.equal(tipos.size,3);});
test("baú só abre por exploração e permanência; prêmio real não duplica no mesmo mapa",()=>{const {e,j,s}=preparar("bau");assert.ok(!s.revelado);passos(e,20);assert.ok(s.revelado&&!s.aberto);assert.ok(instrucaoSegredoCapituloWilddraw(e,j).includes("Baú"));passos(e,45);assert.ok(s.aberto&&s.abertoPor===j.id);const total=()=>e.itens.filter(i=>i.tipo==="moeda").reduce((n,i)=>n+(i.quantidade??1),0)+(j.moedas??0);const antes=total();assert.ok(antes>=15);passos(e,80);assert.equal(total(),antes);e.onda=7;gerar(e);assert.equal(e.segredoCapituloV1,s);});
test("passagem exige a infusão específica, teleporta somente depois de abrir e não troca o mapa",()=>{const {e,j,s}=preparar("passagem"),mapa=mapaDaPartidaWilddraw(e);j.infusões=[];passos(e,90);assert.ok(s.revelado&&!s.aberto);assert.equal(s.progresso,0);const carta=CARTAS_LIMIAR.find(c=>c.efeito.infunde===PERFIS_SEGREDO_WILDDRAW[e.bioma].elemento)!;aplicarCartaLimiar(e,j,carta.id);assert.ok(j.infusões.includes(PERFIS_SEGREDO_WILDDRAW[e.bioma].elemento));passos(e,65);assert.ok(s.aberto);assert.ok(Math.hypot(j.x-s.destino!.x,j.y-s.destino!.y)<.1);assert.equal(mapaDaPartidaWilddraw(e),mapa);});
test("pista registrada só para a vaga que descobriu, separada por conta e sem crédito repetido",()=>{const {e,s}=preparar("pista");passos(e,65);assert.ok(s.aberto);const dados=new Map<string,string>();const storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};const a=criarRegistradorSegredosWilddraw(123,storage);assert.ok(!a.observar(e,0,false));assert.ok(!a.observar(e,1,true));assert.equal(lerSegredosWilddraw(123,storage).length,0);assert.ok(a.observar(e,0,true));assert.ok(a.observar(e,0,true));const r=lerSegredosWilddraw(123,storage);assert.equal(r.length,1);assert.equal(r[0].pista,PERFIS_SEGREDO_WILDDRAW[e.bioma].pista);assert.equal(lerSegredosWilddraw(321,storage).length,0);assert.equal(dados.size,1);});
test("estado preservado no quadro; inválido rejeitado, replay concluído não premia",()=>{const {e,s,j}=preparar("bau");e.capituloReplay=true;const antes=j.moedas??0;passos(e,65);assert.ok(s.aberto);assert.equal(j.moedas??0,antes);assert.ok(!e.itens.some(i=>i.tipo==="moeda"&&i.quantidade===15));const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.segredoCapituloV1,s);assert.ok(!validarSegredoCapituloWilddraw({...s,x:Infinity}));assert.ok(!validarSegredoCapituloWilddraw({...s,abertoPor:20}));});
test("prévia/legado/treino não geram segredo em outros modos",()=>{const evt=gerarPedidoTreinoEventoWilddraw("festival-lanternas-2026",new Date("2026-12-24T12:00Z"))!;for(const e of [criarLimiar({modo:"surto",bioma:"jardim",semente:1,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true}),criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,bots:[null],fluxoV2:true,terrenoProcedural:true,campoNovo:true}),criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true}),criarLimiar({modo:evt.modo,bioma:evt.bioma!,semente:evt.evento!.semente!,evento:evt.evento,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true})]){passos(e,180);assert.equal(e.segredoCapituloV1,undefined);}});

test("livro revela testemunho físico só depois da abertura real, na conta e cronologia certas",()=>{
 const {e,s}=preparar("pista"),dados=new Map<string,string>(),storage={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 const reg=criarRegistradorSegredosWilddraw(123,storage),ref={bioma:e.bioma,capitulo:1};
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,ref,storage),[]);
 passos(e,20);assert.ok(s.revelado&&!s.aberto);assert.equal(reg.observar(e,0,true),false);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,ref,storage),[]);
 passos(e,45);assert.ok(s.aberto);assert.equal(reg.observar(e,0,true),true);
 const achados=pistasFisicasParaCapituloWilddraw(123,ref,storage);assert.equal(achados.length,1);assert.equal(achados[0].nome,PERFIS_SEGREDO_WILDDRAW[e.bioma].nome);assert.equal(achados[0].pista,PERFIS_SEGREDO_WILDDRAW[e.bioma].pista);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(321,ref,storage),[]);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(undefined,ref,storage),[]);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,{bioma:"geada",capitulo:1},storage),[]);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,{bioma:e.bioma,capitulo:0},storage),[]);
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,{bioma:e.bioma,capitulo:2},storage),achados);
 // Simula outro registro persistido posterior, sem liberar o capítulo anterior.
 dados.set("nord:wilddraw:segredo:v1:123:"+e.bioma+":bau","3");dados.set("nord:wilddraw:segredo:v1:123:"+e.bioma+":passagem","invalido");
 assert.deepEqual(pistasFisicasParaCapituloWilddraw(123,ref,storage),achados);
 const futuro=pistasFisicasParaCapituloWilddraw(123,{bioma:e.bioma,capitulo:3},storage);
 assert.deepEqual(futuro.map(r=>[r.tipo,r.capitulo]),[["pista",1],["bau",3]]);
 const antes=JSON.stringify([...dados]);pistasFisicasParaCapituloWilddraw(123,ref,storage);assert.equal(JSON.stringify([...dados]),antes);
});
