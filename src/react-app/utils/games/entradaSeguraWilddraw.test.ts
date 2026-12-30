import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,criarJogadorBaseLimiar,passoLimiar,type EstadoLimiar} from "./limiar.ts";
import {janelaEntradaWilddraw,marcoEntradaWilddraw,prepararEntradaSeguraWilddraw} from "./entradaSeguraWilddraw.ts";
import {elencoEstendidoWilddraw,mesmaPartidaEspelhoWilddraw} from "./elencoEspelhoWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
const partida=()=>criarLimiar({modo:"expedicao",bioma:"jardim",semente:2026,terrenoProcedural:true,campoNovo:true,qualidadeCampoV2:true,fluxoV2:true,combateV3:true,bots:[null]});
test("entrada em transição preserva estado, RNG e oferta dos jogadores originais",()=>{
 const e=partida(),antes=JSON.stringify(e),j=prepararEntradaSeguraWilddraw(e,marcoEntradaWilddraw(e));
 assert.ok(j);assert.equal(j.id,1);assert.equal(j.hp,100);assert.equal(j.xp,0);assert.equal(j.moedas,0);assert.equal(j.abates,0);
 assert.ok(mapaDaPartidaWilddraw(e)?.anda(j.x,j.y,.42));
 assert.equal(JSON.stringify(e),antes);
 const outro=partida();assert.equal(e.rng(),outro.rng());
});
test("fora da janela, chefe vivo, modos incompatíveis, partida encerrada e lotação negam entrada",()=>{
 const e=partida(),m=marcoEntradaWilddraw(e);
 e.fase="batalha";e.passo=m.passo+76;assert.equal(prepararEntradaSeguraWilddraw(e,m),null);
 e.passo=m.passo+10;assert.ok(janelaEntradaWilddraw(e,m));
 const boss=partida();passoLimiar(boss,[{direcao:null,a:true,b:false}]);assert.ok(boss.monstros.length);boss.monstros[0].classe="chefe";assert.equal(janelaEntradaWilddraw(boss,marcoEntradaWilddraw(boss)),false);
 const encerrado={...e,fase:"fim"} as EstadoLimiar;
 assert.equal(janelaEntradaWilddraw(encerrado,m),false);
 assert.equal(janelaEntradaWilddraw({...e,modo:"arena"},m),false);
 assert.equal(janelaEntradaWilddraw({...e,sentinela:true},m),false);
 assert.equal(janelaEntradaWilddraw({...e,capituloReplay:true},m),false);
 assert.equal(janelaEntradaWilddraw({...e,tituloEvento:"Competição"},m),false);
 const cheia={...e,jogadores:Array.from({length:8},(_,i)=>criarJogadorBaseLimiar(i,null))};
 assert.equal(janelaEntradaWilddraw(cheia,m),false);
});
test("não entra sem terreno livre nem perto de armadilha, e não revive uma equipe derrotada",()=>{
 const e=partida(),m=marcoEntradaWilddraw(e);
 const a=e.jogadores[0];e.barreiras=[{x:a.x,y:a.y,r:5,tipo:"pedra"}];
 assert.equal(prepararEntradaSeguraWilddraw(e,m),null);
 e.barreiras=[];e.perigosCapitulo=[{x:a.x,y:a.y,raio:5,id:0,tipo:"espinhos",controle:{x:0,y:0},desarme:0,desarmado:false,atraso:0}];
 assert.equal(prepararEntradaSeguraWilddraw(e,m),null);
 e.perigosCapitulo=[];a.hp=0;assert.equal(prepararEntradaSeguraWilddraw(e,m),null);
});

test("espelho aceita acréscimo sem trocar a identidade das vagas anteriores",()=>{
 const a:import("./espelho.ts").PartidaEspelho={jogo:"limiar",modo:"expedicao",cenario:"jardim",numero:1,eu:0,vitoriasParaVencer:1,vagas:[{nome:"A",bot:null,avatar:{}}]};
 const b={...a,vagas:[...a.vagas,{nome:"B",bot:null,avatar:{}}]};
 assert.ok(mesmaPartidaEspelhoWilddraw(a,b));assert.ok(elencoEstendidoWilddraw(a,b));
 assert.equal(elencoEstendidoWilddraw(b,a),false);
 assert.equal(elencoEstendidoWilddraw(a,{...b,vagas:[{...b.vagas[0],nome:"Outro"},b.vagas[1]]}),false);
 assert.equal(elencoEstendidoWilddraw(a,{...b,eu:1}),false);
 assert.equal(mesmaPartidaEspelhoWilddraw(a,{...b,numero:2}),false);
});
