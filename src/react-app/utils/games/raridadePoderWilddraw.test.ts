import assert from "node:assert/strict";
import {test} from "node:test";
import {CARTAS_LIMIAR,CARTA_LIMIAR,type CartaLimiar} from "./cartasLimiar.ts";
import {pesoRaridadePoderWilddraw,sortearRaridadePoderWilddraw,type ContextoRaridadePoderWilddraw} from "./raridadePoderWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {perfilClasseWilddraw} from "./combateWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const base:ContextoRaridadePoderWilddraw={nivel:1,capitulo:1,onda:1,sorte:0,fonte:"abertura"};
function rng(seed:number){let n=seed>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const raro=(id:string)=>CARTA_LIMIAR[id].raro;
const V={direcao:null,a:false,b:false} as const;
test("a raridade cresce com nível, capítulo, ondas e sorte, mantendo pesos limitados e comuns possíveis",()=>{
 assert.deepEqual([0,1,2,3].map(n=>pesoRaridadePoderWilddraw(n as 0|1|2|3,base)),[9,4,1.6,.6]);
 const alto={...base,nivel:40,capitulo:60,onda:20};
 assert.ok(pesoRaridadePoderWilddraw(3,alto)>pesoRaridadePoderWilddraw(3,base));
 assert.equal(pesoRaridadePoderWilddraw(3,alto),pesoRaridadePoderWilddraw(3,{...alto,nivel:1e8,capitulo:1e8,onda:1e8}));
 assert.ok(pesoRaridadePoderWilddraw(3,{...base,sorte:.5})>pesoRaridadePoderWilddraw(3,base));
 const contar=(c:ContextoRaridadePoderWilddraw)=>{const r=rng(314159);let alta=0,comum=0;for(let k=0;k<3000;k++){const cs=sortearRaridadePoderWilddraw(CARTAS_LIMIAR,c,r);assert.equal(new Set(cs).size,3);for(const i of cs){if(raro(i)>=2)alta++;if(raro(i)===0)comum++;}}return{alta,comum};};
 const a=contar(base),b=contar(alto);assert.ok(b.alta>a.alta&&b.comum>0,`${a.alta} -> ${b.alta}`);
 assert.deepEqual(sortearRaridadePoderWilddraw(CARTAS_LIMIAR,alto,rng(8)),sortearRaridadePoderWilddraw(CARTAS_LIMIAR,alto,rng(8)));
});
test("guardião garante raridade elevada elegível, não inventa cartas, usa no máximo três chamadas de RNG",()=>{
 let n=0;const g={...base,fonte:"guardiao"};
 const r=sortearRaridadePoderWilddraw(CARTAS_LIMIAR,g,()=>{n++;return 0;});
 assert.equal(n,3);assert.equal(new Set(r).size,3);assert.ok(r.some(i=>raro(i)>=2));
 const baixas=CARTAS_LIMIAR.filter(c=>c.raro===0).slice(0,2);
 assert.deepEqual(new Set(sortearRaridadePoderWilddraw(baixas,g,rng(9))),new Set(baixas.map(c=>c.id)));
 assert.deepEqual(sortearRaridadePoderWilddraw([],g,()=>{throw Error("RNG não usado");}),[]);
 const somenteRara=CARTAS_LIMIAR.find(c=>c.raro===1)!;
 assert.equal(sortearRaridadePoderWilddraw([...baixas,somenteRara],g,()=>0)[0],somenteRara.id);
 const rara=CARTAS_LIMIAR.find(c=>c.raro===2)!;
 const limitada=[rara,...baixas,rara] as CartaLimiar[];
 const rs=sortearRaridadePoderWilddraw(limitada,g,rng(4));assert.equal(rs.length,3);assert.equal(rs[0],rara.id);
});
function partida(nova=true){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:71,sementeCombate:7,bots:[null,null],fluxoV2:true,combateV3:true,raridadePoderV1:nova?true:undefined,terrenoProcedural:true,campoNovo:true});
 for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)assert.ok(aplicarCartaLimiar(e,j,o.cartas[0]));}
 passoLimiar(e,[V,V]);e.jogadores.forEach(j=>{j.a={};j.cdPulso=1e6;j.invulnerável=1e6;j.familiares=[];j.órbitas=[];j.cartas=[];});
 e.idPartidaSaldo="a".repeat(32);return e;
}
function matar(e:EstadoLimiar,classe:"subchefe"|"chefe"){
 const orig=e.monstros[0]??{id:e.sequência++,tipo:"muda" as const,x:15,y:9,vida:1,max:1,fase:0,frio:0,marca:0,proximo:1e6,dot:{x:0,y:0},últimoFrio:0};
 const m={...orig,vida:1,proximo:1e6,classe,tipo:perfilClasseWilddraw(classe).tipo,id:e.sequência++,ataqueV1:undefined,frio:0};e.monstros=[m];
 e.pulsos=[{id:100,x:m.x-.05,y:m.y,sx:m.x-.05,sy:m.y,vx:.05,vy:0,dono:0,dano:999,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.35}];
 passoLimiar(e,[V,V]);assert.ok(e.monstros.every(x=>x.id!==m.id));
}
function aceitarTodos(e:EstadoLimiar){
 for(const j of e.jogadores){for(let i=0;i<4&&e.ofertas[j.id];i++)assert.ok(aplicarCartaLimiar(e,j,e.ofertas[j.id].cartas[0]));}
}
test("abate real de subchefe premia sobreviventes, sem substituir evolução pendente e sem duplicar após save",()=>{
 const e=partida();const j=e.jogadores[0];j.xp=5;e.jogadores[1].xp=0;
 matar(e,"subchefe");
 assert.equal(e.guardioesPremiadosV1?.subchefe,true);assert.equal(e.ofertas[0].fonte,"nível");
 assert.equal(j.filaGuardiaoV1,1);assert.equal(e.ofertas[1].fonte,"guardiao");assert.ok(e.ofertas[1].cartas.some(i=>raro(i)>=2));assert.equal(e.ofertas[1].cartas.length,3);
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;
 assert.equal(q.raridadePoderV1,true);assert.equal(q.jogadores[0].filaGuardiaoV1,1);assert.equal(q.jogadores[1].filaGuardiaoV1,undefined);
 const restaurado=decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar;
 assert.equal(restaurado.guardioesPremiadosV1?.subchefe,true);
 assert.equal(restaurado.jogadores[0].filaGuardiaoV1,1);
 const escolha=e.ofertas[0].cartas[0];
 assert.ok(aplicarCartaLimiar(restaurado,restaurado.jogadores[0],escolha));
 assert.ok(aplicarCartaLimiar(e,j,escolha));assert.equal(e.ofertas[0].fonte,"guardiao");assert.equal(j.filaGuardiaoV1,undefined);
 assert.deepEqual(restaurado.ofertas[0],e.ofertas[0]);assert.equal(restaurado.jogadores[0].filaGuardiaoV1,undefined);
 assert.ok(e.ofertas[0].cartas.some(i=>raro(i)>=2));aceitarTodos(e);aceitarTodos(restaurado);assert.equal(Object.keys(e.ofertas).length,0);
 assert.equal(Object.keys(restaurado.ofertas).length,0);matar(restaurado,"subchefe");assert.ok(Object.values(restaurado.ofertas).every(o=>o.fonte!=="guardiao"));
 // segundo exemplar sintético do mesmo subchefe no mesmo capítulo não concede recompensa duplicada.
 matar(e,"subchefe");assert.ok(Object.values(e.ofertas).every(o=>o.fonte!=="guardiao"));assert.equal(j.filaGuardiaoV1,undefined);
});
test("chefe final aguarda escolha antes do próximo capítulo; o marcador é apagado na transição",()=>{
 const e=partida();matar(e,"chefe");assert.equal(e.andar,1);assert.equal(e.chefeVencido,true);
 assert.equal(e.guardioesPremiadosV1?.chefe,true);assert.ok(Object.values(e.ofertas).some(o=>o.fonte==="guardiao"));
 aceitarTodos(e);passoLimiar(e,[V,V]);assert.equal(e.andar,2);assert.equal(e.guardioesPremiadosV1,undefined);
});
test("modo oficial, inicialização legada e bot-only não recebem marcador ou fila nova",()=>{
 const e=partida(false);matar(e,"subchefe");assert.equal(e.raridadePoderV1,undefined);assert.equal(e.guardioesPremiadosV1,undefined);assert.ok(Object.values(e.ofertas).every(o=>o.fonte!=="guardiao"));
 assert.equal(criarLimiar({modo:"surto",bioma:"jardim",semente:1,combateV3:true,raridadePoderV1:true,evento:SENTINELA_WILDDRAW,bots:[null]}).raridadePoderV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,raridadePoderV1:true,bots:["medio"]}).raridadePoderV1,undefined);
 assert.equal(criarLimiar({modo:"arena",bioma:"jardim",semente:1,combateV3:true,raridadePoderV1:true,bots:[null]}).raridadePoderV1,undefined);
});

test("quadro recusa marcador em evento e fila inválida sem quebrar quadro legado",()=>{
 const e=partida(); e.jogadores[0].xp=5;matar(e,"subchefe");
 const raw=desserializar(quadroLimiar(e,0)) as EstadoLimiar;
 assert.ok(expandirQuadroLimiar(raw));
 assert.equal(expandirQuadroLimiar({...raw,tituloEvento:"Oficial"}),null);
 assert.equal(expandirQuadroLimiar({...raw,guardioesPremiadosV1:{chefe:false}}),null);
 assert.equal(expandirQuadroLimiar({...raw,jogadores:raw.jogadores.map((j,i)=>i===0?{...j,filaGuardiaoV1:3}:j)}),null);
 const antigo=desserializar(quadroLimiar(partida(false),0));assert.ok(expandirQuadroLimiar(antigo));
});

test("dois guardiões derrotados no mesmo passo conservam as duas ofertas e a escolha inicial",()=>{
 const e=partida(),j=e.jogadores[0];j.xp=5;
 const base=e.monstros[0];
 const classes=["subchefe","chefe"] as const;
 e.monstros=classes.map((classe,i)=>({...base,id:e.sequência++,classe,tipo:perfilClasseWilddraw(classe).tipo,vida:1,proximo:1e6,ataqueV1:undefined,frio:0,x:base.x+i*1.7,y:base.y}));
 e.pulsos=e.monstros.map((m,i)=>({id:100+i,x:m.x-.05,y:m.y,sx:m.x-.05,sy:m.y,vx:.05,vy:0,dono:0,dano:999,t:20,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.35}));
 passoLimiar(e,[V,V]);
 assert.equal(e.guardioesPremiadosV1?.subchefe,true);assert.equal(e.guardioesPremiadosV1?.chefe,true);
 assert.equal(e.ofertas[0].fonte,"nível");assert.equal(j.filaGuardiaoV1,2);assert.equal(e.andar,1);
 assert.ok(aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]));assert.equal(e.ofertas[0].fonte,"guardiao");assert.equal(j.filaGuardiaoV1,1);
 assert.ok(aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]));assert.equal(e.ofertas[0].fonte,"guardiao");assert.equal(j.filaGuardiaoV1,undefined);
 assert.ok(aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]));assert.equal(e.ofertas[0].fonte,"nível"); // XP do segundo abate preservado
 aceitarTodos(e);passoLimiar(e,[V,V]);assert.equal(e.andar,2);
});

test("progressão de capítulo afeta a abertura no motor real, sem escolher cartas repetidas",()=>{
 let cedo=0,tarde=0;
 for(let i=1;i<=180;i++){
  const seed=Math.imul(i,2654435761)>>>0;
  for(const cap of [1,51]){
   const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:seed,sementeCombate:seed,capituloInicial:cap,combateV3:true,raridadePoderV1:true,bots:[null]});
   const o=e.ofertas[0];assert.equal(e.andar,cap);assert.equal(o.cartas.length,3);assert.equal(new Set(o.cartas).size,3);
   const altas=o.cartas.filter(id=>raro(id)>=2).length;
   if(cap===1)cedo+=altas;else tarde+=altas;
  }
 }
 assert.ok(tarde>cedo, `raras altas: capítulo 1=${cedo}, capítulo 51=${tarde}`);
});
