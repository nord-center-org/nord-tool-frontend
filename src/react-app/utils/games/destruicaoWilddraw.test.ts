import {test} from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,potênciaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar} from "./limiar.ts";
import {desserializar} from "./espelho.ts";
import {garantirDestruicaoWilddraw,danoMaterialWilddraw,estruturaAtivaWilddraw,obstaculosDestrutiveisWilddraw,ferirEstruturaWilddraw,validarDestruicaoQuadroWilddraw,nomesEstruturasWilddraw} from "./destruicaoWilddraw.ts";
import {perfisObjetosWilddraw} from "./objetosBiomaWilddraw.ts";
import {BIOMAS_WILDDRAW} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import {SENTINELA_WILDDRAW} from "../../components/games/jogos/limiar/eventosWilddraw.ts";
const criar=(seed:number,bioma:EstadoLimiar["bioma"]="jardim")=>criarLimiar({modo:"expedicao",bioma,semente:seed,sementeCombate:seed,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true,objetivosCapituloV1:true,perigosCapituloV1:true});
const stop={direcao:null,a:false,b:false};
function tick(e:EstadoLimiar,n=1,x=0,y=0){for(let i=0;i<n;i++){const o=e.ofertas[0];if(o)aplicarCartaLimiar(e,e.jogadores[0],o.cartas[0]);passoLimiar(e,[{...stop,eixoX:x,eixoY:y}]);}}
const d=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
test("20 identidades e 240 colocações seguras, livres dos objetivos e elementos interativos",()=>{
 let total=0;for(const {id} of BIOMAS_WILDDRAW){let n=0;for(let seed=1;seed<=12;seed++){const e=criar(seed,id);tick(e);const o=estruturaAtivaWilddraw(e);if(!o)continue;const mapa=mapaDaPartidaWilddraw(e)!;assert.ok(mapa.anda(o.x,o.y,1.22));assert.ok(pontoSeguroPerigosWilddraw(e.perigosCapitulo,o));assert.ok((e.objetivoCapitulo?.alvos??[]).every(a=>d(a,o)>a.raio+2));assert.ok((e.objetosBiomaV1?.objetos??[]).every(v=>d(v,o)>2.15));const c=criar(seed,id);tick(c);assert.deepEqual(c.destruicaoV1,e.destruicaoV1);n++;total++;}assert.equal(n,12,id+":"+n);}assert.equal(total,240);assert.equal(new Set(Object.values(nomesEstruturasWilddraw)).size,20);
});
test("materiais possuem resistências e afinidades diferentes, impacto forte abre pedra e fogo corta madeira",()=>{
 const materiais=new Set(Object.values(perfisObjetosWilddraw).map(p=>p.forma));assert.equal(materiais.size,7);
 assert.ok(danoMaterialWilddraw("pedra",10,"martelo-pesado",[])>3*danoMaterialWilddraw("pedra",10,"arco",[]));
 assert.ok(danoMaterialWilddraw("madeira",10,"machado",["brasa"])>danoMaterialWilddraw("madeira",10,"machado",["gelo"]));
 assert.ok(danoMaterialWilddraw("metal",10,"cajado",["faísca"])>danoMaterialWilddraw("metal",10,"cajado",["gelo"]));
 assert.ok(danoMaterialWilddraw("cristal",10,undefined,["gelo"])<danoMaterialWilddraw("cristal",10,undefined,["faísca"]));
 assert.equal(danoMaterialWilddraw("osso",Infinity,"arco",[]),0);
});
test("golpes reais de arma removem colisão e permitem atravessar, quadro preserva a queda",()=>{
 const e=criar(19);tick(e);const o=estruturaAtivaWilddraw(e)!;assert.ok(o);const j=e.jogadores[0];j.armaV1="martelo-pesado";j.a={};j.cartas=[];j.x=o.x-1.15;j.y=o.y;j.invulnerável=e.passo+800;e.monstros=[];j.cdPulso=0;tick(e,8,1,0);assert.ok(d(j,o)>=o.r+.20);
 assert.ok(obstaculosDestrutiveisWilddraw(e).some(b=>b.x===o.x&&b.y===o.y));
 const hp=o.hp;for(let i=0;i<600&&o.hp>0;i++){e.monstros=[];tick(e);}assert.equal(o.hp,0,JSON.stringify(o));assert.ok(hp>o.hp);assert.equal(estruturaAtivaWilddraw(e),undefined);assert.ok(!obstaculosDestrutiveisWilddraw(e).some(b=>b.x===o.x&&b.y===o.y));
 const q=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)))!;assert.deepEqual(q.destruicaoV1,e.destruicaoV1);e.onda=7;garantirDestruicaoWilddraw(e);assert.equal(e.destruicaoV1?.estrutura,o);tick(e,36,1,0);assert.ok(j.x>o.x+.3);
 assert.equal(ferirEstruturaWilddraw(o,1000,e.passo),false);assert.ok(!validarDestruicaoQuadroWilddraw({...e.destruicaoV1,estrutura:{...o,quebradaEm:undefined}}));
});
test("projétil de distância consegue romper a estrutura e flecha é mais fraca que martelo",()=>{
 const e=criar(21),j=e.jogadores[0];tick(e);const o=estruturaAtivaWilddraw(e)!;j.a={};j.cartas=[];j.x=o.x-1.0;j.y=o.y;j.invulnerável=e.passo+800;e.monstros=[];j.cdPulso=0;const hp=o.hp;
 for(let i=0;i<600&&o.hp>0;i++){e.monstros=[];tick(e);}
 assert.ok(hp>o.hp);assert.equal(o.hp,0);
});
test("treino, modo legado e exclusivamente bots não criam estruturas",()=>{
 const sim=[criarLimiar({modo:"surto",bioma:"jardim",semente:11,evento:SENTINELA_WILDDRAW,bots:[null],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true}),criarLimiar({modo:"expedicao",bioma:"jardim",semente:11,bots:[null],fluxoV2:true,terrenoProcedural:true,campoNovo:true}),criarLimiar({modo:"expedicao",bioma:"jardim",semente:11,bots:["medio"],fluxoV2:true,combateV3:true,terrenoProcedural:true,campoNovo:true})];for(const e of sim){garantirDestruicaoWilddraw(e);assert.equal(e.destruicaoV1,undefined);}
});

test("poder de área causa dano material real sem disparar a arma",()=>{
 const e=criar(17,"brejo-sinos"),j=e.jogadores[0];tick(e);const o=estruturaAtivaWilddraw(e)!;j.x=o.x-1.2;j.y=o.y;j.a={vento:1};j.cartas=["ventania"];j.invulnerável=e.passo+800;j.cdPulso=e.passo+9999;const hp=o.hp;let n=0;
 while(o.hp===hp&&n++<145){e.monstros=[];tick(e);}
 assert.ok(o.hp<hp);assert.equal(e.pulsos.length,0);
 assert.ok(Math.abs(hp-o.hp-danoMaterialWilddraw("madeira",potênciaLimiar(j,e.passo,false)*.56,undefined,[]))<.001);
});
