import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {tipoProvaRelicarioWilddraw,PROVAS_RELICARIO_WILDDRAW,validarProvaRelicarioWilddraw} from "./provasRelicarioWilddraw.ts";
import {codificarEstadoNativo,decodificarEstadoNativo} from "../../components/games/comum/estadoSlotNativo.ts";
import {desserializar} from "./espelho.ts";
const V={direcao:null,a:false,b:false} as const;
const criar=(raiz=10,n=1)=>criarLimiar({modo:"selo",bioma:"jardim",semente:raiz,sementeCombate:9,bots:Array.from({length:n},()=>null),fluxoV2:true,combateV3:true,relicarioProvasV1:true});
function tick(e:EstadoLimiar){passoLimiar(e,e.jogadores.map(()=>V));}
function abrir(e:EstadoLimiar){
 for(let i=0;i<20&&Object.keys(e.ofertas).length;i++)for(const j of e.jogadores){const o=e.ofertas[j.id];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);}
 tick(e);
}
function limpar(e:EstadoLimiar,parcial=false){
 for(const j of e.jogadores){j.cdPulso=1e6;j.invulnerável=1e6;j.a={};j.cartas=[];j.familiares=[];j.órbitas=[];}
 const mobs=e.monstros.filter(m=>!parcial||m.classe!=="elite"&&m.classe!=="chefe");
 for(const [i,m] of e.monstros.entries()){m.x=1+i%12*2;m.y=1+Math.floor(i/12)*2;m.proximo=1e6;}
 e.barreiras=[];
 e.pulsos=mobs.map((m,i)=>({id:90000+i,sx:m.x-.1,sy:m.y,x:m.x-.1,y:m.y,vx:.1,vy:0,dono:i%e.jogadores.length,dano:100000,t:10,inimigo:false,fura:0,paredes:0,saltos:0,dividir:false,quer:false,acertou:[],elementos:[],r:.1}));
 tick(e);
}
function completar(e:EstadoLimiar){
 const andar=e.andar;for(let i=0;i<40&&e.andar===andar&&e.fase!=="fim";i++){
  abrir(e);if(e.andar!==andar||(e.fase as EstadoLimiar["fase"])==="fim")break;
  if(e.provaRelicarioV1!.tipo==="resistencia")e.stageTimer=900;
  limpar(e);
 }
 assert.ok(e.andar===andar+1||e.fase==="fim");
}
test("dez selos em um mesmo cenário, variantes ocasionais não repetem e guardião final obrigatório",()=>{
 for(const raiz of [10,11])for(const n of [1,2,8]){
  const e=criar(raiz,n);const bioma=e.bioma;const tipos=[];
  for(let andar=1;andar<=10;andar++){
   assert.equal(e.andar,andar);assert.equal(e.andarCenario,1);assert.equal(e.bioma,bioma);
   const p=e.provaRelicarioV1!;tipos.push(p.tipo);assert.equal(p.tipo,tipoProvaRelicarioWilddraw(raiz,andar));
   assert.equal(e.relógio,PROVAS_RELICARIO_WILDDRAW[p.tipo].tempo*60);
   abrir(e);assert.equal(e.fase,"batalha");
   assert.ok(e.monstros.every(m=>PROVAS_RELICARIO_WILDDRAW[p.tipo].classes.some(c=>c===m.classe)||p.tipo==="elite"&&m.classe==="forte"||p.tipo==="guardiao"&&m.id===p.alvo&&m.classe==="chefe"));
   if(p.tipo==="elite"||p.tipo==="guardiao"){assert.ok(e.monstros.some(m=>m.id===p.alvo));limpar(e,true);assert.equal(e.andar,andar);assert.ok(!p.guardiao&&!p.elite);}
   completar(e);
  }
  assert.ok(tipos.includes("elite")&&tipos.includes("resistencia"));
  assert.equal(e.fase,"fim");assert.equal(e.vitória,true);assert.equal(e.provaRelicarioV1!.vencidas,10);assert.equal(e.chefes,1);
  assert.deepEqual((decodificarEstadoNativo(codificarEstadoNativo(e)) as EstadoLimiar).provaRelicarioV1,e.provaRelicarioV1);
  assert.deepEqual(expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))?.provaRelicarioV1,e.provaRelicarioV1);
 }
});
test("zero ecos, mobs removidos ou tempo esgotado nunca completam selo",()=>{
 const e=criar();abrir(e);e.monstros=[];tick(e);assert.equal(e.andar,1);assert.equal(e.provaRelicarioV1!.abates,0);
 e.relógio=1;tick(e);assert.equal(e.fase,"fim");assert.equal(e.vitória,false);assert.equal(e.provaRelicarioV1!.vencidas,0);
});
test("vigília exige tempo e ecos; alvo marcado exige abate real",()=>{
 const e=criar(10);completar(e);completar(e);assert.equal(e.provaRelicarioV1!.tipo,"resistencia");abrir(e);limpar(e);assert.equal(e.andar,3);assert.ok(e.stageTimer<900);
 const f=criar(11);completar(f);completar(f);abrir(f);assert.equal(f.provaRelicarioV1!.tipo,"elite");f.monstros=f.monstros.filter(m=>m.id!==f.provaRelicarioV1!.alvo);tick(f);assert.equal(f.vitória,false);assert.equal(f.fase,"fim");
});
test("contrato novo só em Relicário casual, quadro rejeita tipo falso e estados antigos intactos",()=>{
 const base={modo:"selo" as const,bioma:"jardim" as const,semente:9,bots:[null],fluxoV2:true as const,combateV3:true as const};
 assert.equal(criarLimiar(base).provaRelicarioV1,undefined);
 assert.equal(criarLimiar({...base,relicarioProvasV1:true,evento:{id:"qa",nome:"QA",edicao:"test"}}).provaRelicarioV1,undefined);
 assert.equal(criarLimiar({...base,modo:"expedicao",relicarioProvasV1:true}).provaRelicarioV1,undefined);
 const e=criar();assert.equal(validarProvaRelicarioWilddraw({...e.provaRelicarioV1,tipo:"elite"},1,1),false);
 const d=desserializar(quadroLimiar(e,0)) as EstadoLimiar;d.modo="expedicao";assert.equal(expandirQuadroLimiar(d),null);
});
