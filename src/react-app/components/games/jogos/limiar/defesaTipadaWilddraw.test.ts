import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar,quadroLimiar,expandirQuadroLimiar,type EstadoLimiar,type MonstroLimiar} from "../../../../utils/games/limiar.ts";
import {desserializar} from "../../../../utils/games/espelho.ts";
import {perfilClasseWilddraw,type ClasseCombateWilddraw} from "../../../../utils/games/combateWilddraw.ts";
import {mapaDaPartidaWilddraw} from "./mapaPartidaWilddraw.ts";
import {FICHAS_BESTIARIO,type BiomaBestiario} from "./catalogosBestiario.ts";
import {PROJETEIS_MOB_WILDDRAW} from "./projeteisMobWilddraw.ts";
import {defesaTipadaEquipamentosWilddraw,fatorDefesaTipadaWilddraw,golpeCorporalWilddraw,golpeProjetilWilddraw,golpePerigoWilddraw,ROTULOS_DEFESA_WILDDRAW} from "./defesaTipadaWilddraw.ts";
import {aplicarSnapshotEquipamentoWilddraw,danoAposEquipamentoWilddraw,snapshotDaAparenciaWilddraw} from "./atributosPermanentesWilddraw.ts";
import type {EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";

const ctx={modo:"expedicao",evento:false,ranqueado:false,combateV3:true,defesaTipadaV1:true};
const perto=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
const entrada={direcao:null,a:false,b:false};
test("defesa adicional por material, elemento do bioma e slots legítimos; sem arma ou familiar",()=>{
 const vazio=defesaTipadaEquipamentosWilddraw(undefined);
 assert.ok(Object.values(vazio).every(v=>v===0));
 const fibra=defesaTipadaEquipamentosWilddraw({manto:"manto-viajante"}),couro=defesaTipadaEquipamentosWilddraw({torso:"gibao-couro"}),placa=defesaTipadaEquipamentosWilddraw({torso:"gibao-lastro"});
 assert.ok(fibra.impacto>fibra.perfuracao&&couro.corte>fibra.corte&&placa.perfuracao>couro.perfuracao);
 assert.ok(placa.gelo>0&&placa.brasa===0);
 const d=defesaTipadaEquipamentosWilddraw({torso:"couraca-anciao-cratera",pes:"botas-estufa",arco:"arco-campanario"});
 assert.ok(d.brasa>0&&d.gelo>0);
 assert.deepEqual(defesaTipadaEquipamentosWilddraw({torso:"arco-freixo",arco:"arco-campanario",familiar:"gibao-lastro"}),vazio);
 for(const [k] of ROTULOS_DEFESA_WILDDRAW)assert.ok(d[k]>=0&&d[k]<=.2);
 assert.ok(fatorDefesaTipadaWilddraw(d,{fisico:"corte",elemento:"brasa"})<fatorDefesaTipadaWilddraw(d,{fisico:"corte",elemento:"névoa"}));
 assert.notEqual(fatorDefesaTipadaWilddraw(d,{fisico:"corte",elemento:"brasa"}),fatorDefesaTipadaWilddraw(d,{fisico:"impacto",elemento:"brasa"}));
});
test("220 identidades corporais e 80 projéteis têm golpe real independente da semente, quatro elementos e três físicos",()=>{
 const tipos=new Set<string>(),els=new Set<string>(),formas=new Set<string>();let n=0;
 for(const [b,fs] of Object.entries(FICHAS_BESTIARIO))for(const f of fs){
  const classe=f.classe,variante=fs.filter(x=>x.classe===classe).findIndex(x=>x.id===f.id),tipo=perfilClasseWilddraw(classe).tipo;
  const a=golpeCorporalWilddraw(b as BiomaBestiario,{tipo,classe,variante,id:1}),r=golpeCorporalWilddraw(b as BiomaBestiario,{tipo,classe,variante,id:582});
  assert.deepEqual(a,r);assert.ok(a.fisico);tipos.add(a.fisico);n++;
 }
 assert.equal(n,220);assert.equal(tipos.size,3);
 for(const p of PROJETEIS_MOB_WILDDRAW){const g=golpeProjetilWilddraw(p.codigo);assert.ok(g&&(g.fisico||g.elemento));if(g.elemento)els.add(g.elemento);if(g.fisico)formas.add(g.fisico);}
 assert.equal(PROJETEIS_MOB_WILDDRAW.length,80);assert.equal(els.size,4);assert.equal(formas.size,3);
 assert.equal(golpeProjetilWilddraw(-1),undefined);assert.equal(golpeProjetilWilddraw(81),undefined);
 assert.deepEqual(golpePerigoWilddraw("espinhos","jardim"),{fisico:"perfuracao"});assert.deepEqual(golpePerigoWilddraw("brasas","cratera-rubra"),{elemento:"brasa"});
 assert.deepEqual(golpePerigoWilddraw("mecanismo","bastilha-trovao"),{fisico:"impacto",elemento:"faísca"});
 assert.equal(golpeCorporalWilddraw("jardim",{tipo:"vesper",id:1,classe:"forte",variante:0}).fisico,"impacto");
 assert.equal(golpeCorporalWilddraw("jardim",{tipo:"vesper",id:1,classe:"forte",variante:1}).fisico,"perfuracao");
 assert.equal(golpeCorporalWilddraw("jardim",{tipo:"vesper",id:1,classe:"forte",variante:2}).fisico,"corte");
});
test("multiplicação sem defesa dupla, afinidade distinta, evento/ranking/legado/bot intocados",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,defesaTipadaV1:true,bots:[null]});
 const j=e.jogadores[0],visual:EquipamentoVisualWilddraw={torso:"gibao-lastro",pes:"botas-estufa"};
 assert.ok(aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(0,visual,ctx),ctx));
 const d=defesaTipadaEquipamentosWilddraw(visual),g={fisico:"perfuracao",elemento:"gelo"} as const;
 const legado=danoAposEquipamentoWilddraw(j,100,true,{...ctx,defesaTipadaV1:false});
 perto(danoAposEquipamentoWilddraw(j,100,false,ctx,g),legado*fatorDefesaTipadaWilddraw(d,g));
 assert.ok(danoAposEquipamentoWilddraw(j,100,false,ctx,g)<danoAposEquipamentoWilddraw(j,100,false,ctx,{fisico:"perfuracao",elemento:"brasa"}));
 for(const c of [{...ctx,evento:true},{...ctx,ranqueado:true},{...ctx,modo:"arena"},{...ctx,combateV3:false}])assert.equal(danoAposEquipamentoWilddraw(j,100,true,c,g),100);
 assert.equal(danoAposEquipamentoWilddraw(j,100,true,{...ctx,defesaTipadaV1:false},g),legado);
 j.bot="medio";assert.equal(danoAposEquipamentoWilddraw(j,100,true,ctx,g),legado);
});
function setup(tipada:boolean,classe:ClasseCombateWilddraw,variante:number,visual:EquipamentoVisualWilddraw|undefined){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:19,sementeCombate:19,bots:[null],fluxoV2:true,combateV3:true,defesaTipadaV1:tipada?true:undefined,terrenoProcedural:true,campoNovo:true});
 const j=e.jogadores[0],o=e.ofertas[0];if(o)aplicarCartaLimiar(e,j,o.cartas[0]);passoLimiar(e,[entrada]);
 const mapa=mapaDaPartidaWilddraw(e)!,p=mapa.pontos.find(q=>q.x>3&&q.x<23&&q.y>2&&q.y<15&&[-2,-1,0,1,2,3,4].every(x=>mapa.anda(q.x+x,q.y,.45)))!;assert.ok(p);
 if(visual)assert.ok(aplicarSnapshotEquipamentoWilddraw(j,snapshotDaAparenciaWilddraw(0,visual,ctx),ctx));
 j.x=p.x;j.y=p.y;j.hp=j.teto=100;j.a={};j.cartas=[];j.cdPulso=99999;j["invulnerável"]=0;
 e.barreiras=[];delete e.destruicaoV1;
 const m={...e.monstros[0],tipo:perfilClasseWilddraw(classe).tipo,classe,variante,x:j.x+(classe==="distancia"?3.8:.67),y:j.y,vida:100,max:100,proximo:0,sinalAtaque:undefined,ataqueV1:undefined,frio:0} as MonstroLimiar;
 e.monstros=[m];e.pulsos=[];e.rng=()=>.99;
 return {e,j,m};
}
function perda(tipada:boolean,classe:ClasseCombateWilddraw,variante:number,visual:EquipamentoVisualWilddraw|undefined){
 const {e,j,m}=setup(tipada,classe,variante,visual);
 let viuProjetil=false;
 for(let i=0;i<180&&j.hp===100;i++){passoLimiar(e,[entrada]);if(e.pulsos.some(p=>p.inimigo))viuProjetil=true;}
 assert.ok(j.hp<100,classe);if(classe==="distancia")assert.ok(viuProjetil);
 return {dano:100-j.hp,e,m};
}
test("motor real: mesmos golpes corporais com e sem peça, distinção corte/perfuração/impacto e marcador no quadro",()=>{
 const visual={torso:"gibao-lastro"} satisfies EquipamentoVisualWilddraw,d=defesaTipadaEquipamentosWilddraw(visual);
 for(const v of [0,1,2]){
  const a=perda(false,"forte",v,visual),b=perda(true,"forte",v,visual),sem=perda(true,"forte",v,undefined);
  assert.ok(sem.dano>a.dano);perto(b.dano,a.dano*fatorDefesaTipadaWilddraw(d,golpeCorporalWilddraw("jardim",b.m)));
  const q=expandirQuadroLimiar(desserializar(quadroLimiar(b.e,0))) as EstadoLimiar;assert.equal(q.defesaTipadaV1,true);
  const antigo=expandirQuadroLimiar(desserializar(quadroLimiar(a.e,0)));assert.equal(antigo?.defesaTipadaV1,undefined);
 }
});
test("motor real: esporo elemental atinge a vida e peça de afinidade névoa protege além da armadura geral",()=>{
 const visual={manto:"manto-espinheiro"} satisfies EquipamentoVisualWilddraw;
 const a=perda(false,"distancia",0,visual),b=perda(true,"distancia",0,visual);
 assert.ok(b.dano<a.dano);assert.ok(a.dano-b.dano>0.01);
});
test("somente novas campanhas humanas e sem evento sinalizam defesa V1",()=>{
 for(const modo of ["surto","arena","selo","objetivos"] as const)assert.equal(criarLimiar({modo,bioma:"jardim",semente:1,combateV3:true,defesaTipadaV1:true,bots:[null]}).defesaTipadaV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,defesaTipadaV1:true,bots:["medio"]}).defesaTipadaV1,undefined);
 assert.equal(criarLimiar({modo:"expedicao",bioma:"jardim",semente:1,combateV3:true,bots:[null]}).defesaTipadaV1,undefined);
});
