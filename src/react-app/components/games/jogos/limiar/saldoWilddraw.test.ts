
import assert from "node:assert/strict";
import {test} from "node:test";
import {saldoWilddraw,creditarSaldoWilddraw,creditarQuadroSaldoWilddraw,novaPartidaSaldoWilddraw} from "./saldoWilddraw.ts";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,type EstadoLimiar} from "../../../../utils/games/limiar.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../comum/estadoSlotNativo.ts";

const A="0123456789abcdef0123456789abcdef",B="abcdef0123456789abcdef0123456789";
function loja(vals=new Map<string,string>()){
  let escritas=0;
  return {vals,get getEscritas(){return escritas;},get length(){return vals.size;},key:(i:number)=>Array.from(vals.keys())[i]??null,
    getItem:(k:string)=>vals.get(k)??null,setItem:(k:string,v:string)=>{escritas++;vals.set(k,v);}};
}
test("carrega unicamente o saldo do jogador anterior e trata valores inválidos como zero",()=>{
  const storage=loja(new Map([["nord:wilddraw:saldo:v1:7",'{"moedas":123,"diamantes":4}'],
                      ["nord:wilddraw:saldo:v1:8",'{"moedas":-3,"diamantes":"3"}']]));
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:123,diamantes:4});
  for(const id of [8,9,undefined])assert.deepEqual(saldoWilddraw(id,storage),{moedas:0,diamantes:0});
});
test("duas rodadas acumulam saldo prévio; reload, quadros repetidos e retorno a slot antigo não duplicam",()=>{
  const storage=loja(new Map([["nord:wilddraw:saldo:v1:7",'{"moedas":123,"diamantes":4}']]));
  assert.equal(creditarSaldoWilddraw(7,A,0,{moedas:10,diamantes:2},storage),true);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:133,diamantes:6});
  for(let i=0;i<40;i++)creditarSaldoWilddraw(7,A,0,{moedas:10,diamantes:2},storage);
  assert.equal(storage.getEscritas,1);
  const reload=loja(storage.vals);
  assert.ok(creditarSaldoWilddraw(7,A,0,{moedas:5,diamantes:1},reload));
  assert.deepEqual(saldoWilddraw(7,reload),{moedas:133,diamantes:6});
  creditarSaldoWilddraw(7,A,0,{moedas:15,diamantes:3},reload);
  creditarSaldoWilddraw(7,B,0,{moedas:20,diamantes:1},reload);
  assert.deepEqual(saldoWilddraw(7,reload),{moedas:158,diamantes:8});
  assert.equal(reload.getEscritas,2);
  creditarSaldoWilddraw(8,A,0,{moedas:4,diamantes:5},reload);
  assert.deepEqual(saldoWilddraw(8,reload),{moedas:4,diamantes:5});
  assert.deepEqual(saldoWilddraw(7,reload),{moedas:158,diamantes:8});
});
test("identidades não dependem da semente e podem registrar duas vagas da mesma conta sem duplicação",()=>{
  const storage=loja(),ids=Array.from({length:100},()=>novaPartidaSaldoWilddraw());
  assert.equal(new Set(ids).size,100);
  assert.ok(ids.every(id=>/^[a-f0-9]{32}$/.test(id)));
  creditarSaldoWilddraw(7,A,0,{moedas:8},storage);
  creditarSaldoWilddraw(7,A,1,{moedas:5},storage);
  creditarSaldoWilddraw(7,A,1,{moedas:5},storage);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:13,diamantes:0});
});
test("saldo só incorpora pilhas recolhidas pelo jogador e permanece após morte e recarga de slot real",()=>{
  const storage=loja(),V={direcao:null,a:false,b:false} as const;
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:37,bots:[null],fluxoV2:true,combateV3:true});
  e.idPartidaSaldo=A;aplicarCartaLimiar(e,e.jogadores[0],e.ofertas[0].cartas[0]);passoLimiar(e,[V]);
  const j=e.jogadores[0];j.cdPulso=1e10;j.invulnerável=1e10;e.monstros=[];
  e.itens.push({id:999,x:j.x+4,y:j.y,tipo:"moeda",quantidade:19,até:120});
  creditarQuadroSaldoWilddraw(7,0,e,storage);
  assert.equal(saldoWilddraw(7,storage).moedas,0);
  e.itens.push({id:998,x:j.x,y:j.y,tipo:"moeda",quantidade:7,até:120});
  e.itens.push({id:997,x:j.x,y:j.y,tipo:"diamante",quantidade:2,até:120});
  passoLimiar(e,[V]);
  assert.ok(creditarQuadroSaldoWilddraw(7,0,e,storage));
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:7,diamantes:2});
  const salvo=codificarEstadoNativo(e);
  j.hp=0;passoLimiar(e,[V]);
  assert.equal(e.fase,"fim");creditarQuadroSaldoWilddraw(7,0,e,storage);
  const restaurado=decodificarEstadoNativo(salvo) as EstadoLimiar;
  assert.ok(creditarQuadroSaldoWilddraw(7,0,restaurado,storage));
  restaurado.itens.push({id:996,x:j.x,y:j.y,tipo:"moeda",quantidade:3,até:120});
  passoLimiar(restaurado,[V]);creditarQuadroSaldoWilddraw(7,0,restaurado,storage);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:10,diamantes:2});
});
test("espelho credita apenas a vaga autenticada, inclusive depois de desconectar/reconectar",()=>{
  const storage=loja(),e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:51,bots:[null,null,"medio"],fluxoV2:true,combateV3:true});
  e.idPartidaSaldo=A;
  e.jogadores[0].moedas=20;e.jogadores[1].moedas=13;e.jogadores[1].diamantes=2;e.jogadores[2].moedas=88;
  const q=quadroLimiar(e,1);assert.ok(creditarQuadroSaldoWilddraw(7,1,q,storage));
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:13,diamantes:2});
  const reload=loja(storage.vals);
  creditarQuadroSaldoWilddraw(7,1,q,reload);e.jogadores[1].moedas=15;
  creditarQuadroSaldoWilddraw(7,1,quadroLimiar(e,1),reload);
  creditarQuadroSaldoWilddraw(7,1,q,reload);
  assert.deepEqual(saldoWilddraw(7,reload),{moedas:15,diamantes:2});
  assert.equal(creditarQuadroSaldoWilddraw(7,2,e,reload),false);
  assert.equal(creditarQuadroSaldoWilddraw(undefined,1,q,reload),false);
  assert.equal(creditarQuadroSaldoWilddraw(7,8,q,reload),false);
  assert.equal(creditarQuadroSaldoWilddraw(7,1,{...e,combateV3:false},reload),false);
});
test("slot de versão antiga recebe somente ganhos posteriores à base registrada",()=>{
  const storage=loja(),idPartidaSaldo="legado-a2-b3-c4";
  const e={combateV3:true,idPartidaSaldo,basePartidaSaldo:[{moedas:30,diamantes:4}],jogadores:[{id:0,moedas:30,diamantes:4}]};
  assert.ok(creditarQuadroSaldoWilddraw(7,0,e,storage));
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:0,diamantes:0});
  e.jogadores[0].moedas=35;creditarQuadroSaldoWilddraw(7,0,e,storage);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:5,diamantes:0});
  e.jogadores[0].moedas=31;creditarQuadroSaldoWilddraw(7,0,e,storage);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:5,diamantes:0});
});
test("falha de gravação não confirma crédito e permite nova tentativa",()=>{
  const storage=loja(),bloqueada={...storage,setItem:()=>{throw Error("quota");}};
  assert.equal(creditarSaldoWilddraw(7,A,0,{moedas:11},bloqueada),false);
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:0,diamantes:0});
  assert.ok(creditarSaldoWilddraw(7,A,0,{moedas:11},storage));
  assert.deepEqual(saldoWilddraw(7,storage),{moedas:11,diamantes:0});
});
