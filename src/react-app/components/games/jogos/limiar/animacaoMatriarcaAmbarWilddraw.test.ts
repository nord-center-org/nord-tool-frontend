import test from "node:test";
import assert from "node:assert/strict";
import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobAmbar} from "./modeloBestiarioAmbar.ts";
import {BESTIARIO_AMBAR} from "./bestiarioAmbar.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Matriarca dobra seis patas, arma presas, ataca em duas etapas e colapsa sem brilho; bioma completo",()=>{
 const g=montarMobAmbar("matriarca-da-resina"),a=controlarAnimacaoMob(g,"mina-ambar"),d=animacoesMob(g.name,"mina-ambar");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("ambar:matriarca:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y;
 a("Caminhada",.3625);assert.ok(p("distal:-1:0").rotation.z>.26&&Math.abs(p("distal:1:0").rotation.z)<.001);
 a("Ataque",.54);assert.ok(p("presa:1").rotation.y>.33);a("Ataque",.83);assert.ok(p("presa:1").rotation.y<-.4);a("Ataque",1.5);assert.ok(p("cabeca").rotation.x>.20);
 a("Morte",d.Morte);assert.ok(p("distal:1:0").rotation.z>.8&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 let luzes=0;p("cabeca").traverse(o=>{if(o instanceof Mesh&&o.material instanceof MeshStandardMaterial&&o.material.emissive.getHex()!==0){luzes++;assert.equal(o.material.emissiveIntensity,0);}});assert.ok(luzes>=6);
 a(undefined);assert.equal(p("presa:1").rotation.y,0);
 for(const f of BESTIARIO_AMBAR){const modelo=montarMobAmbar(f.id),ctrl=controlarAnimacaoMob(modelo,"mina-ambar"),tempo=animacoesMob(f.id,"mina-ambar");assert.ok(ctrl&&tempo&&tempo.Ataque&&tempo.Morte);ctrl("Ataque",tempo.Ataque*.5);ctrl("Morte",tempo.Morte);ctrl(undefined);}
});
