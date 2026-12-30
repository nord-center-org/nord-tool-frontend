import test from "node:test";
import assert from "node:assert/strict";
import {avatarPadrao} from "../../../../utils/avatar.ts";
import {criarLimiar,criarJogadorBaseLimiar,potênciaLimiar,chanceCriticoLimiar,chanceEsquivaLimiar,multiplicadorPassoLimiar} from "../../../../utils/games/limiar.ts";
import {aplicarEquipamentoLocalWilddraw,danoAposEquipamentoWilddraw} from "./atributosPermanentesWilddraw.ts";
import {fichaAtributosCampanhaWilddraw,CONTEXTO_FICHA_WILDDRAW,formatarAtributoFichaWilddraw} from "./fichaAtributosCampanhaWilddraw.ts";
import {inventarioInicialWilddraw} from "./dadosInventarioWilddraw.ts";
import {salvarCapituloWilddraw,inicioCampanhaWilddraw} from "./campanhaWilddraw.ts";
import {adquirirEvolucaoWilddraw,lerEvolucaoWilddraw} from "./evolucaoPermanenteWilddraw.ts";
import {perfilArmaWilddraw} from "./catalogoArmasFantasiaWilddraw.ts";
const perto=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test("ficha apresenta totais iniciais de atributos clássicos e secundários do motor",()=>{
 const i=inventarioInicialWilddraw(),s=new Map<string,string>(),storage={getItem:(k:string)=>s.get(k)??null,setItem:(k:string,v:string)=>{s.set(k,v);}};
 salvarCapituloWilddraw(storage,"17",{...inicioCampanhaWilddraw(17),capitulo:7});
 for(const n of ["corda","vigor","bruma","elo"])assert.equal(adquirirEvolucaoWilddraw(17,n,1,storage),"adquirido");
 const tree=lerEvolucaoWilddraw(17,storage).bonus,antes=JSON.stringify(i),f=fichaAtributosCampanhaWilddraw(i,new Map(),tree);
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:7,sementeCombate:7,bots:[null],combateV3:true,equilibrioLivreV1:true}),j=e.jogadores[0];
 assert.ok(aplicarEquipamentoLocalWilddraw(j,i,new Map(),CONTEXTO_FICHA_WILDDRAW,tree));
 assert.equal(f.vida,j.teto);assert.equal(f.vida,111);perto(f.dano,potênciaLimiar(j,0,true)*perfilArmaWilddraw(j.armaV1).dano);
 perto(f.velocidade,multiplicadorPassoLimiar(j)*100);perto(f.critico,chanceCriticoLimiar(j,0)*100);perto(f.esquiva,chanceEsquivaLimiar(j)*100);
 const fisico=danoAposEquipamentoWilddraw(j,100,false,CONTEXTO_FICHA_WILDDRAW),elem=danoAposEquipamentoWilddraw(j,100,true,CONTEXTO_FICHA_WILDDRAW);
 perto(f.defesa,100-fisico);perto(f.resistencia,100*(1-elem/fisico));perto(f.familiar,(j.a.familiarForte??0)*100);assert.ok(f.critico>5&&f.esquiva>0&&f.defesa>0&&f.resistencia>0&&f.familiar>0);
 assert.equal(JSON.stringify(i),antes);assert.equal(formatarAtributoFichaWilddraw(f.vida,"HP"),"111 HP");
});
test("ficha sem equipamento mantém atributos naturais, sem inventar poder ou modificar conta",()=>{
 const i={...inventarioInicialWilddraw(),equipados:{}},f=fichaAtributosCampanhaWilddraw(i,new Map());
 assert.equal(f.vida,100);assert.equal(f.dano,12);assert.equal(f.velocidade,100);assert.equal(f.critico,5);assert.equal(f.esquiva,0);assert.equal(f.defesa,0);assert.equal(f.resistencia,0);assert.equal(f.familiar,0);
 const a=avatarPadrao(17);assert.equal("atributosWilddraw" in a,false);assert.equal(formatarAtributoFichaWilddraw(6.18,"%"),"6,2%");
});
test("funções de chance e velocidade mantêm os limites técnicos do combate",()=>{
 const j=criarJogadorBaseLimiar(0,null);
 perto(chanceCriticoLimiar(j,0),.05);perto(chanceEsquivaLimiar(j),0);perto(multiplicadorPassoLimiar(j),1);
 j.a["crítico"]=.95;j.a.esquiva=.9;j.a.passo=4;j.frenesi=4;
 perto(chanceCriticoLimiar(j,0),1);perto(chanceEsquivaLimiar(j),.4);perto(multiplicadorPassoLimiar(j),2);
});
