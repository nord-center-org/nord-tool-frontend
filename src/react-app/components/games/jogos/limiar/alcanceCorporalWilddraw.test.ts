import test from "node:test";
import assert from "node:assert/strict";
import { alcanceCorporalWilddraw,caminhoCorporalLivre } from "./alcanceCorporalWilddraw.ts";
import { criarLimiar,passoLimiar,aplicarCartaLimiar,type MonstroLimiar } from "../../../../utils/games/limiar.ts";
import { animacoesMob } from "./animacoesMobWilddraw.ts";
import { fichaDaPartida,momentoMobPartida } from "./mobsPartidaWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
function arena(tipo:MonstroLimiar["tipo"],classe:MonstroLimiar["classe"],v3:boolean,dist=2.3){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:88,fluxoV2:true,combateV3:v3?true:undefined});
  const j=e.jogadores[0];aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]);passoLimiar(e,[V]);e.barreiras=[];e.pulsos=[];e.itens=[];
  j.x=14;j.y=9;j.cdPulso=1e9;j.hp=500;j.teto=500;j.escudo=0;
  const m:MonstroLimiar={id:999,x:j.x-dist,y:j.y,tipo,classe,variante:0,vida:1000,max:1000,fase:0,frio:0,marca:0,proximo:e.passo+1,dot:{x:0,y:0},últimoFrio:-999};
  e.monstros=[m];return {e,j,m};
}
test("mobs corpo a corpo param antes de encostar e golpeiam no alcance de sua classe",()=>{
  for(const [tipo,classe] of [["muda","simples"],["vesper","forte"],["vesper","elite"]] as const){
    const {e,j,m}=arena(tipo,classe,true),r=alcanceCorporalWilddraw(tipo,classe)!;
    for(let i=0;i<180;i++)passoLimiar(e,[V]);
    assert.ok(j.hp<500,classe);
    assert.ok(Math.abs(Math.hypot(m.x-j.x,m.y-j.y)-r.parada)<.04,classe);
    assert.ok(m.sinalAtaque!==undefined);
  }
});
test("preparação visual usa a mesma faixa de alcance, sem iniciar de longe",()=>{
  const {e,m,j}=arena("vesper","elite",true),r=alcanceCorporalWilddraw(m.tipo,m.classe)!;
  const f=fichaDaPartida(e.bioma,m.tipo,m.id,m.classe,m.variante),t=animacoesMob(f.id,e.bioma)!;
  m.proximo=e.passo+5;
  assert.equal(momentoMobPartida(m,e,r.parada,t),undefined);
  assert.equal(momentoMobPartida(m,e,r.golpe+.1,t),undefined);m.x=j.x-r.parada;m.proximo=e.passo;passoLimiar(e,[V]);assert.ok(m.ataqueV1);assert.ok(momentoMobPartida(m,e,r.parada,t)!>=0);
});
test("não inventa golpe quando há pedra ou terreno inválido na trajetória",()=>{
  const a={x:0,y:0},b={x:1,y:0};
  assert.equal(caminhoCorporalLivre(a,b,undefined,[{x:.5,y:0,r:.15,tipo:"pedra"}]),false);
  assert.equal(caminhoCorporalLivre(a,b,(x)=>x<.35||x>.65,[]),false);
  assert.equal(caminhoCorporalLivre(a,b,()=>true,[{x:.5,y:.3,r:.1,tipo:"pedra"}]),true);
  const {e,j,m}=arena("muda","simples",true,.70);e.barreiras=[{x:j.x-.35,y:j.y,r:.13,tipo:"pedra"}];m.proximo=e.passo;
  passoLimiar(e,[V]);assert.equal(j.hp,500);assert.equal(m.sinalAtaque,undefined);
});
test("replay legado mantém aproximação e distância de ataque originais, e tipos a distância não mudam",()=>{
  const {e,j,m}=arena("muda","simples",false,.9);
  m.proximo=e.passo;passoLimiar(e,[V]);assert.equal(j.hp,500);
  for(let i=0;i<100;i++)passoLimiar(e,[V]);assert.ok(Math.hypot(j.x-m.x,j.y-m.y)<=.35);assert.ok(j.hp<500);
  assert.equal(alcanceCorporalWilddraw("vigia","distancia"),undefined);assert.equal(alcanceCorporalWilddraw("colosso","chefe"),undefined);
});