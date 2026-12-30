import test from "node:test";import assert from "node:assert/strict";
import {criarTreinoLivreWilddraw,MODOS_TREINO_WILDDRAW,TREINO_WILDDRAW_PADRAO,type ModoTreinoWilddraw} from "./treinoLivreWilddraw.ts";
import {ARMAS_FANTASIA_WILDDRAW,type ArmaFantasiaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
import {quadroLimiar,expandirQuadroLimiar} from "../../../../utils/games/limiar.ts";
import {ENTRADA_VAZIA} from "../../../../utils/games/bombas.ts";
const entrar=(t:ReturnType<typeof criarTreinoLivreWilddraw>)=>{for(let i=0;i<180;i++){if(t.estado.ofertas[0])t.escolher(t.estado.ofertas[0].cartas[0]);t.avancar();if(t.estado.fase==="batalha")return;}throw Error("não entrou em batalha");};
test("oito modalidades reais, quadros aceitos pelo render, sem conta, recompensa ou tentativa oficial",()=>{
 for(const modo of Object.keys(MODOS_TREINO_WILDDRAW) as ModoTreinoWilddraw[]){const t=criarTreinoLivreWilddraw({...TREINO_WILDDRAW_PADRAO,modo});entrar(t);for(let i=0;i<60;i++)t.avancar();assert.ok(t.estado.passo>0);assert.ok(expandirQuadroLimiar(quadroLimiar(t.estado,0)),modo);assert.equal(t.estado.idPartidaSaldo,undefined);assert.equal(t.estado.lootModo,undefined);if(modo==="sentinela")assert.ok(t.estado.defesaSentinela);if(modo==="objetivos")assert.ok(t.estado.rotaObjetivos);if(modo==="arena")assert.ok(t.estado.arenaPveV1);if(modo==="relicario")assert.ok(t.estado.provaRelicarioV1);}
});
test("14 armas do catálogo podem ser experimentadas sem posse; troca real e especial têm recarga",()=>{
 for(const arma of Object.keys(ARMAS_FANTASIA_WILDDRAW) as ArmaFantasiaWilddraw[]){const t=criarTreinoLivreWilddraw({...TREINO_WILDDRAW_PADRAO,arma});assert.equal(t.resumo().arma,arma);assert.equal(t.estado.jogadores[0].armaReservaV1,"espada-curta");}
 const t=criarTreinoLivreWilddraw(TREINO_WILDDRAW_PADRAO);entrar(t);t.avancar({...ENTRADA_VAZIA,a:true});assert.ok(t.resumo().troca);for(let i=0;i<65;i++)t.avancar();assert.equal(t.resumo().arma,"espada-curta");assert.equal(t.resumo().troca,false);
 const j=t.estado.jogadores[0];j.hp=j.teto*.5;const hp=j.hp;t.avancar(ENTRADA_VAZIA,true);assert.ok(j.hp>hp);assert.ok((t.resumo().especial?.prontoEm??0)>t.estado.passo);
});
test("o estado de uma arena é descartável, a nova prática não herda vida ou poderes",()=>{const a=criarTreinoLivreWilddraw(TREINO_WILDDRAW_PADRAO);entrar(a);a.estado.jogadores[0].hp=1;const b=criarTreinoLivreWilddraw(TREINO_WILDDRAW_PADRAO);assert.ok(b.estado.jogadores[0].hp>1);assert.notEqual(a.estado,b.estado);assert.equal(b.estado.passo,0);});
