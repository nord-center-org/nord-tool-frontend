import test from "node:test";
import assert from "node:assert/strict";
import {pixelsTochaDungeon,pixelsSombraDungeon,pixelsNevoaDungeon,TAM_TOCHA_DUNGEON,TAM_SOMBRA_DUNGEON,TAM_NEVOA_DUNGEON,pulsoTochaDungeon} from "./luzDungeon.ts";
test("fachos, sombra e névoa originais determinísticos e limitados",()=>{
 const dif=new Set<string>();for(const tema of ["pedra","gelo","lava"] as const){
  const f=pixelsTochaDungeon(tema),n=pixelsNevoaDungeon(tema);assert.equal(f.length,TAM_TOCHA_DUNGEON**2*4);assert.deepEqual(f,pixelsTochaDungeon(tema));assert.equal(f[3],0);assert.ok(f[(40*80+40)*4+3]>120);
  assert.equal(n.length,TAM_NEVOA_DUNGEON[0]*TAM_NEVOA_DUNGEON[1]*4);assert.equal(n[(52*160+80)*4+3],0);assert.ok(n.filter((_,j)=>j%4===3).every(a=>a<=36));dif.add(Buffer.from(f).toString("base64"));dif.add(Buffer.from(n).toString("base64"));
 }assert.equal(dif.size,6);const p=pixelsSombraDungeon();assert.equal(p.length,TAM_SOMBRA_DUNGEON**2*4);assert.equal(p[3],0);assert.ok(p[(24*48+24)*4+3]>175);
});
test("pulso suave e determinístico sem piscar",()=>{for(let i=0;i<4;i++)for(let t=0;t<60;t+=.05){const p=pulsoTochaDungeon(t,i);assert.ok(p>=.89&&p<=1.11);assert.equal(p,pulsoTochaDungeon(t,i));}});
