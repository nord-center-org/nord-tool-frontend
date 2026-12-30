import {CENAS_PODER_WILDDRAW} from "./catalogoRoteirosPreviaWilddraw.ts";
import {visualPassivoWilddraw} from "./poderTrindadeWilddraw.ts";
import {visualPulsoWilddraw} from "./poderQuartzoWilddraw.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {criarPreviaPoderWilddraw,DURACAO_PREVIA_WILDDRAW} from "./roteiroPreviaPoderWilddraw.ts";
import {quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {tipoMeteoroWilddraw} from "./meteorosWilddraw.ts";
import {tipoLaminaVooWilddraw} from "./laminasVooWilddraw.ts";
function rodar(id:string,com=true){
 const p=criarPreviaPoderWilddraw(id,com),eventos=p.eventosIniciais.slice();
 for(let i=0;i<DURACAO_PREVIA_WILDDRAW;i++)eventos.push(...p.avancar());
 return {p,eventos};
}
test("100 prévias usam cartas e motor reais, comparação sem carta, estados finitos e isolados",()=>{
 assert.equal(CARTAS_LIMIAR.length,100);
 for(const c of CARTAS_LIMIAR){
   const {p,eventos}=rodar(c.id);assert.ok(p.estado.jogadores[0].cartas.includes(c.id),c.id);
   assert.ok(eventos.length>0,c.id);assert.ok(Object.values(p.metricas()).every(v=>typeof v==="boolean"||Number.isFinite(v)),c.id);
   assert.equal(p.estado.idPartidaSaldo,undefined);assert.ok(expandirQuadroLimiar(quadroLimiar(p.estado,0)),c.id);
   const b=rodar(c.id,false).p;assert.ok(!b.estado.jogadores[0].cartas.includes(c.id),c.id);
   assert.notEqual(p.estado,b.estado);assert.notEqual(p.estado.jogadores[0],b.estado.jogadores[0]);
 }
});
test("pré-requisitos ativam meteoros, lâminas, familiares, órbitas, estados e pickups reais",()=>{
 for(const id of ["constelacao","tresceu","chuva","quedaabate","tbrasa","traio","tveneno","tgelo"]){
   assert.ok(rodar(id).eventos.some(e=>tipoMeteoroWilddraw(e.visual,e.efeitoVisual)),id);
 }
 for(const id of ["espectro","escrita","têmpera","duplo","dança","lacerto","triagem","lpoção","labate","lferido"]){
   assert.ok(rodar(id).eventos.some(e=>tipoLaminaVooWilddraw(e.visual,e.efeitoVisual,e.laminaVisual)),id);
 }
 for(const id of ["regente","faroleiro","coro","peteco","raçafam","pbrasa","praio","pveneno","pgelo"]){
   assert.ok(rodar(id).eventos.some(e=>e.familiarVisual),id);
 }
 for(const id of ["trama","orbprisma","orbconst","luaalta","obrasa","oraio","oveneno","ogelo","ocura"]){
   assert.ok(rodar(id).p.estado.jogadores[0].órbitas.length>0,id);
 }
 assert.ok(rodar("pomos").p.estado.itens.some(i=>i.colheita));assert.ok(rodar("acordo").p.metricas().guia);
 const j=rodar("retorno").p.estado.jogadores[0];assert.ok(j.sinalRetorno!==undefined&&j.revives===0);
 assert.ok(rodar("dado").p.estado.jogadores[0].sinalFortuna!==undefined);
 assert.ok(rodar("seda").p.metricas().distancia>rodar("seda",false).p.metricas().distancia);
 assert.ok(rodar("nutre").p.estado.jogadores[0].sinalNutre!==undefined);
 assert.ok(rodar("tbrasa").p.metricas().dano>rodar("tbrasa",false).p.metricas().dano);
});

test("cada carta tem pegada visual ou métrica diferente da mesma cena sem ela",()=>{
 function rastro(id:string,com:boolean){
  const t=criarPreviaPoderWilddraw(id,com),quadros:unknown[]=[t.eventosIniciais];
  for(let i=0;i<DURACAO_PREVIA_WILDDRAW;i++){
    const eventos=t.avancar(),e=t.estado,j=e.jogadores[0];
    if(eventos.length)quadros.push(eventos);
    if(i%6===0)quadros.push({j:[j.x,j.y,j.hp,j.teto,j.escudo,j.revives,j.sinal,j.cdPulso,j.estaseAte,j.sedaAte,j.sinalFortuna,j.sinalRetorno,j.sinalOrvalho,j.sinalGotaCura,j.sinalNutre,j.sinalVaso,j.sinalAmbar,j.sinalNectarVida,j.sinalPulmao,j.sinalNectarCacada,j.sinalHorizonte,j.órbitas,j.familiares,visualPassivoWilddraw(j.cartas),visualPulsoWilddraw(j.cartas)],
      mobs:e.monstros.map(m=>[m.x,m.y,m.vida,m.frio,m.marca]),pulsos:e.pulsos.map(p=>[p.x,p.y,p.visual,p.r]),itens:e.itens,metricas:t.metricas()});
  }return JSON.stringify(quadros);
 }
 for(const c of CARTAS_LIMIAR)assert.ok(rastro(c.id,true)!==rastro(c.id,false),c.id);
});
test("Fragmento Cadente demo mira criatura sobrevivente, não a origem do abate",()=>{
 const {p,eventos}=rodar("quedaabate");
 const abate=eventos.find(k=>k.tipo==="abate"),meteoro=eventos.find(k=>tipoMeteoroWilddraw(k.visual,k.efeitoVisual)==="cadente");
 assert.ok(abate&&meteoro);assert.ok(Math.hypot(abate.x-meteoro.x,abate.y-meteoro.y)>.1);
 assert.ok(p.estado.monstros.some(m=>m.vida>0&&Math.hypot(m.x-meteoro.x,m.y-meteoro.y)<.05));
});

test("catálogo individual tem 100 contextos, métricas e elencos de treino próprios",()=>{
 const perfis=Object.values(CENAS_PODER_WILDDRAW);
 assert.equal(perfis.length,100);assert.equal(new Set(perfis.map(p=>p.contexto)).size,100);
 assert.ok(perfis.every(p=>p.observar.length>20&&p.zoom>=1.6&&p.zoom<=3&&p.alvos.length>=1&&p.alvos.length<=4));
 assert.equal(new Set(perfis.map(p=>JSON.stringify([p.alvos,p.zoom,p.cameraX,p.cameraY]))).size,100);
});
for(const [i,c] of CARTAS_LIMIAR.entries())test(`Prévia ${i+1}/100 — ${c.nome}: consequência própria medida no motor real`,()=>{
 const a=rodar(c.id),b=rodar(c.id,false);
 assert.equal(a.p.perfil.id,c.id);
 assert.ok(a.p.metricas().indicador!==b.p.metricas().indicador,c.id);
 assert.ok(a.p.estado.jogadores[0].cartas.includes(c.id));
 assert.equal(a.p.estado.idPartidaSaldo,undefined);
});
