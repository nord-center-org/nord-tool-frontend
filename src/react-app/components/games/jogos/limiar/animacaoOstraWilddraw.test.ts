import assert from "node:assert/strict";
import test from "node:test";
import {Box3,Mesh,MeshStandardMaterial} from "three";
import {montarMobCosta} from "./modeloBestiarioCosta.ts";
import {animacoesMob,controlarAnimacaoMob} from "./animacoesMobWilddraw.ts";
test("Ostra rasteja em duas valvas, pulsa três sifões sucessivamente e se fecha sem brilho",()=>{
 const g=montarMobCosta("ostra-do-refluxo"),a=controlarAnimacaoMob(g,"costa-afundada"),d=animacoesMob(g.name,"costa-afundada");assert.ok(a&&d);
 const p=(n:string)=>g.getObjectByName("costa:ostra:"+n)!,b=new Box3(),piso=b.setFromObject(g,true).min.y,l=(i:number)=>((p("luz:"+i) as Mesh).material as MeshStandardMaterial).emissiveIntensity,orig=l(0);
 a("Caminhada",d.Caminhada/4);assert.ok(p("valva").rotation.x>.08);
 a("Caminhada",d.Caminhada*.75);assert.ok(p("valva").rotation.x<-.08);
 a("Ataque",.60);assert.ok(p("valva").rotation.x<-.20&&l(0)>orig*3&&l(1)===orig);
 a("Ataque",1.08);assert.ok(l(2)>orig*3&&l(0)===orig);
 a("Morte",d.Morte);assert.ok(p("valva").rotation.x>.50&&l(0)===0&&Math.abs(b.setFromObject(g,true).min.y-piso)<.001);
 a(undefined);assert.equal(p("valva").rotation.x,0);assert.equal(l(0),orig);
});
