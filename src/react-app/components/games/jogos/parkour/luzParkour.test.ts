import test from "node:test";
import assert from "node:assert/strict";
import {pixelsCeuParkour,pixelsSombraParkour,TAM_CEU_PARKOUR,TAM_SOMBRA_PARKOUR,sombraParkour,alturaCorpoParkour,CLIMA_PARKOUR} from "./luzParkour.ts";
test("climas distintos, determinísticos, opacos e leves",()=>{
 const a=["templo","canyon","fabrica"] as const;
 for(const c of a){const px=pixelsCeuParkour(c);assert.equal(px.length,TAM_CEU_PARKOUR[0]*TAM_CEU_PARKOUR[1]*4);assert.deepEqual(px,pixelsCeuParkour(c));assert.ok(px.every((v,i)=>i%4!==3||v===255));}
 assert.notDeepEqual(pixelsCeuParkour("templo"),pixelsCeuParkour("canyon"));assert.notDeepEqual(pixelsCeuParkour("canyon"),pixelsCeuParkour("fabrica"));assert.equal(CLIMA_PARKOUR.fabrica.cor,"frio");
});
test("sombra de contato desvanece no ar; borda transparente",()=>{
 const p=pixelsSombraParkour(),[w,h]=TAM_SOMBRA_PARKOUR;assert.equal(p.length,w*h*4);assert.equal(p[3],0);assert.ok(p[((Math.floor(h/2)*w+Math.floor(w/2))*4)+3]>160);
 const chao=sombraParkour(0),alto=sombraParkour(.3);assert.ok(alto.largura>chao.largura&&alto.opacidade<chao.opacidade);assert.deepEqual(sombraParkour(NaN),chao);
});
test("fallback usa altura real de corpo em pixels e cabe na faixa",()=>{for(const [f,w] of [[50,390],[300,1280],[104,844]]){const h=alturaCorpoParkour(f,w);assert.ok(h>=10&&h<=f*.29&&h<=96);}});
