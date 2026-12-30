import test from "node:test";import assert from "node:assert/strict";import * as T from "three";
import { FICHAS_BESTIARIO,carregarModeloBestiario,type BiomaBestiario } from "./catalogosBestiario.ts";
import { fichaDaPartida,criarMobsPartidaWilddraw,momentoMobPartida } from "./mobsPartidaWilddraw.ts";
import { controlarAnimacaoMob,animacoesMob } from "./animacoesMobWilddraw.ts";
import { criarPeleMobWilddraw } from "./peleMobWilddraw.ts";
import { descartarModelo } from "./modeloBestiarioJardim.ts";
import { criarLimiar,quadroLimiar,expandirQuadroLimiar,type MonstroLimiar } from "../../../../utils/games/limiar.ts";
import { desserializar } from "../../../../utils/games/espelho.ts";
const todos=Object.keys(FICHAS_BESTIARIO) as BiomaBestiario[];
test("todos os 220 mobs são selecionáveis e determinísticos por tipo e bioma",()=>{
 for(const b of todos){const ids=new Set<string>();for(const tipo of ["muda","vesper","vigia","colosso"] as const)for(let i=0;i<99;i++){const f=fichaDaPartida(b,tipo,i);assert.equal(f.id,fichaDaPartida(b,tipo,i).id);ids.add(f.id);}
 assert.equal(ids.size,11,b);}
});
test("rig renderiza cada bioma com até 4 chamadas por criatura e conserva volumes animados",async()=>{
 for(const b of todos)for(const f of FICHAS_BESTIARIO[b]){const g=await carregarModeloBestiario(b,f),a=controlarAnimacaoMob(g,b),d=animacoesMob(f.id,b);assert.ok(a&&d);const pele=criarPeleMobWilddraw(g);assert.ok(pele.chamadas>=1&&pele.chamadas<=4);
 for(const [mov,t] of [["Caminhada",d.Caminhada*.37],["Ataque",d.Ataque*.46],["Morte",d.Morte]] as const){a(mov,t);pele.atualizar();pele.grupo.updateMatrixWorld(true);const real=new T.Box3().setFromObject(g,true),desenho=new T.Box3();const ocultos:T.Mesh[]=[];g.traverse(o=>{if(o instanceof T.Mesh&&!o.visible)ocultos.push(o);});
 for(const mesh of pele.grupo.children){const sk=mesh as T.SkinnedMesh;sk.computeBoundingBox();assert.ok(sk.boundingBox);desenho.union(sk.boundingBox);}
 const e=ocultos.length?.22:.025;assert.ok(real.min.distanceTo(desenho.min)<e&&real.max.distanceTo(desenho.max)<e,b+":"+f.id+":"+mov+" "+real.min.toArray()+" "+desenho.min.toArray()+" MAX "+real.max.toArray()+" "+desenho.max.toArray());}
 pele.destruir();descartarModelo(g);}
});
test("host preserva sinal de ataque e próximo golpe no quadro compacto",()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:31});
 const m={id:1,tipo:"muda",x:4,y:7,vida:20,max:20,fase:0,frio:0,marca:0,proximo:100,sinalAtaque:30,dot:{x:0,y:0},últimoFrio:0} as MonstroLimiar;
 e.monstros=[m];e.passo=31;const v=expandirQuadroLimiar(desserializar(quadroLimiar(e,0)));assert.ok(v);assert.equal(v.monstros[0].sinalAtaque,30);assert.equal(v.monstros[0].proximo,100);
 const f=fichaDaPartida("jardim","muda",1),tempos=animacoesMob(f.id,"jardim")!;assert.ok(momentoMobPartida(m,e,.3,tempos)!>tempos.Ataque*.45);m.frio=40;assert.equal(momentoMobPartida(m,e,.3,tempos),undefined);
});
test("camada cria modelo no terreno, retém pós-abate e elimina sem vazar objetos",async()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:31}),pai=new T.Group(),camada=criarMobsPartidaWilddraw(pai);const m={id:18,tipo:"muda",x:4,y:7,vida:20,max:20,fase:0,frio:0,marca:0,proximo:100,dot:{x:0,y:0},últimoFrio:0} as MonstroLimiar;e.monstros=[m];e.passo=1;
 camada.atualizar(e,1,()=>.4);for(let i=0;i<100&&camada.quantidade===0;i++)await new Promise(r=>setTimeout(r,5));
 assert.equal(camada.quantidade,1);assert.ok(camada.atualizar(e,1.2,()=>.4).vivos.has(18));assert.deepEqual(pai.children[0].position.toArray(),[4,-7,.4]);e.monstros=[];e.passo++;assert.ok(camada.atualizar(e,1.3,()=>.4).mortos.has(18));camada.atualizar(e,10,()=>.4);assert.equal(camada.quantidade,0);assert.equal(pai.children.length,0);camada.destruir();
});

test("pendente nunca publica o molde antigo; ator aparece só após pose no solo e é reusado no replay",async()=>{
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:31}),pai=new T.Group(),camada=criarMobsPartidaWilddraw(pai);
 const m={id:18,tipo:"muda",classe:"simples",variante:0,x:4,y:7,vida:20,max:20,fase:0,frio:0,marca:0,proximo:100,dot:{x:0,y:0},últimoFrio:0} as MonstroLimiar;
 e.monstros=[m];e.passo=20;const pendente=camada.atualizar(e,1,()=>.4);
 assert.equal(pendente.pendentes,1);assert.equal(pendente.falhas,0);assert.equal(pai.children.length,0);
 for(let i=0;i<100&&camada.quantidade===0;i++)await new Promise(r=>setTimeout(r,5));
 assert.equal(camada.quantidade,1);assert.equal(pai.children[0].visible,false,"não exibir origem antes do frame");
 assert.equal(camada.atualizar(e,1.2,()=>.4).pendentes,0);assert.equal(pai.children[0].visible,true);
 const ator=pai.children[0];e.passo=1;m.x=7;
 const replay=camada.atualizar(e,1.3,()=>.6);assert.ok(replay.vivos.has(m.id));assert.equal(pai.children[0],ator);assert.deepEqual(ator.position.toArray(),[7,-7,.6]);
 camada.reiniciarPrevia();assert.equal(pai.children.length,0);camada.destruir();assert.equal(pai.children.length,0);
});
