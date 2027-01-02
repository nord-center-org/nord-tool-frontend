import {test} from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as T from "three";
import {BIOMAS_WILDDRAW} from "./catalogoBiomasWilddraw.ts";
import {materialJardimTalhado} from "./barrancoJardimWilddraw.ts";
import {acabamentoCampoWilddraw} from "./acabamentosCampoWilddraw.ts";
import {FAMILIAS_TEXTURA_WILDDRAW,pixelsTexturaFamiliaWilddraw,mapaTexturaFamiliaWilddraw,amostraTexturaFamiliaWilddraw,metadadosTexturaFamiliaWilddraw,deslocamentoTexturaWilddraw} from "./texturasFamiliasWilddraw.ts";

test("20 materiais com motivos em escala propria, contraste real e atlas distinto sem recoloracao",()=>{
 const hashes=new Set<string>();assert.equal(FAMILIAS_TEXTURA_WILDDRAW.length,20);assert.equal(new Set(FAMILIAS_TEXTURA_WILDDRAW.map(b=>b.nome)).size,20);
 for(const {id} of BIOMAS_WILDDRAW){const a=pixelsTexturaFamiliaWilddraw(id);assert.equal(a.length,256*256*4);let soma=0,quadrado=0,min=255,max=0;
  for(let i=0;i<a.length;i+=4){assert.equal(a[i],a[i+1]);assert.equal(a[i],a[i+2]);assert.equal(a[i+3],255);min=Math.min(min,a[i]);max=Math.max(max,a[i]);soma+=a[i];quadrado+=a[i]*a[i];}
  const n=a.length/4,desvio=Math.sqrt(quadrado/n-(soma/n)**2);assert.ok(desvio>12&&max-min>70,`${id}: ${desvio}, ${max-min}`);hashes.add(createHash("sha256").update(a).digest("hex"));assert.deepEqual(a,pixelsTexturaFamiliaWilddraw(id));
 }assert.equal(hashes.size,20);
});
test("seed reproduz material, nova seed muda composiçao, tile periodico e variacao sem cintilacao",()=>{for(const {id,escala} of FAMILIAS_TEXTURA_WILDDRAW){const a=amostraTexturaFamiliaWilddraw(id,.83,-2.61,77);assert.equal(a,amostraTexturaFamiliaWilddraw(id,.83,-2.61,77));assert.ok(Math.abs(a-amostraTexturaFamiliaWilddraw(id,.83+escala,-2.61,77))<1e-9);assert.ok(Math.abs(a-amostraTexturaFamiliaWilddraw(id,.83,-2.61+escala,77))<1e-9);const valores=Array.from({length:16},(_,i)=>amostraTexturaFamiliaWilddraw(id,.83+i*.13,-2.61,77));const alterados=Array.from({length:16},(_,i)=>amostraTexturaFamiliaWilddraw(id,.83+i*.13,-2.61,78));assert.notDeepEqual(valores,alterados);assert.ok([...valores,...alterados].every(x=>x>=.60&&x<=1.40));}assert.notDeepEqual(deslocamentoTexturaWilddraw(77).toArray(),deslocamentoTexturaWilddraw(78).toArray());});
test("material usa uma textura mipmapped comum ao campo 3D e Canvas, sem duplicar memoria por seed",()=>{for(const {id} of BIOMAS_WILDDRAW){const t=mapaTexturaFamiliaWilddraw(id);assert.equal(t,mapaTexturaFamiliaWilddraw(id));assert.equal(t.minFilter,T.LinearMipmapLinearFilter);assert.equal(t.wrapS,T.RepeatWrapping);assert.ok(t.generateMipmaps);const m=materialJardimTalhado(acabamentoCampoWilddraw(id)?.talude,id,42),shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};m.onBeforeCompile(shader as never,{} as T.WebGLRenderer);const u=shader.uniforms as Record<string,{value:unknown}>;assert.equal(u.wdFamiliaTextura.value,t);assert.equal(u.wdFamiliaEscala.value,metadadosTexturaFamiliaWilddraw(id).escala);assert.ok(shader.fragmentShader.includes("texture2D(wdFamiliaTextura")&&shader.fragmentShader.includes("topoFamilia"));assert.ok(shader.vertexShader.includes("vCampoRocha=position"));m.dispose();}});
