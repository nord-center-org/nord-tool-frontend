import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,type EstadoLimiar} from "./limiar.ts";
import {rotaReinicioCapituloWilddraw} from "./reinicioCapituloWilddraw.ts";
import {fixarDificuldadeCapituloWilddraw} from "./dificuldadeCapituloWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
const criar=(seed:number,capitulo=2,bioma:EstadoLimiar['bioma']='geada')=>criarLimiar({modo:"expedicao",bioma,semente:71,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,capituloInicial:capitulo,objetivosCapituloV1:true,perigosCapituloV1:true});
function comecar(e:EstadoLimiar){for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}passoLimiar(e,[V]);}
test("derrota reinicia o capítulo efetivo, sem carregar poderes/vida/tempo da tentativa anterior",()=>{
 const e=criar(12,8,"mina-ambar");e.jogadores[0].nível=17;fixarDificuldadeCapituloWilddraw(e);const perfil=e.dificuldadeCapituloV1!;
 comecar(e);e.jogadores[0].hp=0;e.jogadores[0].invulnerável=0;passoLimiar(e,[V]);assert.equal(e.fase,"fim");
 const r=rotaReinicioCapituloWilddraw(e)!;assert.equal(r.capitulo,8);assert.equal(r.bioma,"mina-ambar");assert.equal(r.raiz,71);assert.deepEqual(r.referencia,perfil);assert.notEqual(r.barreiras,e.barreiras);
 const novo=criar(96,r.capitulo,r.bioma);fixarDificuldadeCapituloWilddraw(novo,undefined,undefined,false,r.referencia);
 assert.equal(novo.andar,8);assert.equal(novo.bioma,e.bioma);assert.equal(novo.tempoCapitulo,0);assert.equal(novo.jogadores[0].nível,1);assert.equal(novo.jogadores[0].hp,novo.jogadores[0].teto);assert.equal(novo.jogadores[0].cartas.length,0);assert.ok(novo.ofertas[0].cartas.length===3);assert.deepEqual(novo.dificuldadeCapituloV1,perfil);
});
test("mesma semente de capítulo gera cenário e barreiras iguais, mas novas ofertas variam",()=>{
 for(const bioma of ["jardim","geada","eclipse","mina-ambar"] as const){
  const estados=Array.from({length:8},(_,i)=>criar(100+i,4,bioma));
  const a=estados[0];for(const e of estados){assert.deepEqual(e.barreiras,a.barreiras);assert.deepEqual(e.objetivoCapitulo,a.objetivoCapitulo);assert.deepEqual(e.perigosCapitulo,a.perigosCapitulo);}
  assert.ok(new Set(estados.map(e=>e.ofertas[0].cartas.join(","))).size>=4);
 }
});
test("não altera partidas ativas, outros modos, eventos ou perfil especial",()=>{
 const a=criar(5);assert.equal(rotaReinicioCapituloWilddraw(a),undefined);a.fase="fim";a.tituloEvento="QA";assert.equal(rotaReinicioCapituloWilddraw(a),undefined);delete a.tituloEvento;a.modo="surto";assert.equal(rotaReinicioCapituloWilddraw(a),undefined);a.modo="expedicao";
 a.dificuldadeCapituloV1={v:1,raiz:71,capitulo:2,nivel:10,equipamento:50,legado:false,desafio:true};assert.equal(rotaReinicioCapituloWilddraw(a)?.referencia,undefined);
});
