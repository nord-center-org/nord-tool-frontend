import test from "node:test";
import assert from "node:assert/strict";
import { criarRegistradorDescobertasWilddraw,lerDescobertasWilddraw,chaveDescobertaWilddraw } from "./descobertasWilddraw.ts";
import { criarLimiar,aplicarCartaLimiar,passoLimiar } from "../../../../utils/games/limiar.ts";
import { fichaDaPartida } from "./identidadeMobWilddraw.ts";
const V={direcao:null,a:false,b:false} as const;
function loja(){const mapa=new Map<string,string>();let writes=0;return {getItem:(k:string)=>mapa.get(k)??null,setItem:(k:string,v:string)=>{mapa.set(k,v);writes++;},writes:()=>writes};}
function arena(){
  const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null,"medio"],semente:88,fluxoV2:true,combateV3:true});
  const c=e.ofertas[0].cartas[0];aplicarCartaLimiar(e,e.jogadores[0],c);passoLimiar(e,[V,V]);
  e.fase="batalha";return {e,c};
}
test("somente partida real visível: bioma, mob que apareceu e poder do jogador",()=>{
  const {e,c}=arena(),s=loja(),r=criarRegistradorDescobertasWilddraw(17,s),m=e.monstros[0],v=new Set([m.id]);
  assert.ok(e.monstros.length>1);r.observar(e,0,v,false);assert.deepEqual(lerDescobertasWilddraw(17,s),{biomas:[],mobs:[],poderes:[]});r.observar(e,0,v,true);
  const f=fichaDaPartida(e.bioma,m.tipo,m.id,m.classe,m.variante);
  assert.deepEqual(lerDescobertasWilddraw(17,s),{biomas:["jardim"],mobs:["jardim:"+f.id],poderes:[c]});
  assert.equal(s.writes(),3);r.observar(e,0,v,true);assert.equal(s.writes(),3);
  assert.deepEqual(lerDescobertasWilddraw(18,s),{biomas:[],mobs:[],poderes:[]});
});
test("não revela criatura fora da tela, outro jogador, bot ou prévia",()=>{
  const {e,c}=arena(),s=loja(),r=criarRegistradorDescobertasWilddraw(19,s);
  r.observar(e,1,new Set(e.monstros.map(m=>m.id)),true);assert.equal(s.writes(),0);
  r.observar(e,0,new Set(),true);assert.deepEqual(lerDescobertasWilddraw(19,s),{biomas:["jardim"],mobs:[],poderes:[c]});
  e.fase="fim";r.observar(e,0,new Set(e.monstros.map(m=>m.id)),true);assert.equal(lerDescobertasWilddraw(19,s).mobs.length,0);
});
test("dois registradores da mesma conta não sobrescrevem descobertas; retomada conserva",()=>{
  const {e}=arena(),s=loja(),a=criarRegistradorDescobertasWilddraw(20,s),b=criarRegistradorDescobertasWilddraw(20,s);
  const [m,n]=e.monstros;a.observar(e,0,new Set([m.id]),true);b.observar(e,0,new Set([n.id]),true);
  const ids=new Set([m,n].map(x=>e.bioma+":"+fichaDaPartida(e.bioma,x.tipo,x.id,x.classe,x.variante).id));
  assert.deepEqual(new Set(lerDescobertasWilddraw(20,s).mobs),ids);
  const antes=s.writes();criarRegistradorDescobertasWilddraw(20,s).observar(e,0,new Set([m.id,n.id]),true);assert.equal(s.writes(),antes);
  s.setItem(chaveDescobertaWilddraw(20,"mobs","falso:id"),"1");assert.deepEqual(new Set(lerDescobertasWilddraw(20,s).mobs),ids);
});