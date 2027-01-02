import test from "node:test";import assert from "node:assert/strict";
import {atualizarZoomCameraWilddraw,validarCameraWilddraw,lerCameraWilddraw,salvarCameraWilddraw,definirContaCameraWilddraw} from "./preferenciaCameraWilddraw.ts";
import {vistaWilddraw} from "./enquadramentoWilddraw.ts";
test("câmera ajustável e cinematográfica aproxima lentamente e volta ao padrão",()=>{
 const p=validarCameraWilddraw({zoom:1.12,cinematica:true});
 let x=1.12;for(let i=0;i<90;i++)x=atualizarZoomCameraWilddraw(x,p,true,false,1/60);
 assert.ok(x>1.16&&x<1.176);for(let i=0;i<120;i++)x=atualizarZoomCameraWilddraw(x,p,false,false,1/60);
 assert.ok(Math.abs(x-1.12)<.002);assert.equal(validarCameraWilddraw({zoom:99}).zoom,1);
 const off=validarCameraWilddraw({zoom:1,cinematica:false});assert.equal(atualizarZoomCameraWilddraw(1,off,true,true,.1),1);
});
test("zoom centraliza jogador e não expõe além dos limites do cenário",()=>{
 const l={x1:-14,x2:14,y1:-9,y2:9},base=vistaWilddraw(l,1.77,{x:13,y:8}),zoom=vistaWilddraw(l,1.77,{x:13,y:8},1.24);
 assert.ok(zoom.right<=l.x2&&zoom.top<=l.y2);assert.ok((zoom.right-zoom.left)<(base.right-base.left));
});
test("câmera mantém preferência antiga como fallback, mas salva separada por conta",()=>{
 const dados=new Map<string,string>([["nord:wilddraw:camera:v1",JSON.stringify({zoom:1.24,cinematica:false})]]);
 const loja={getItem:(k:string)=>dados.get(k)??null,setItem:(k:string,v:string)=>{dados.set(k,v);}};
 assert.deepEqual(lerCameraWilddraw(80071,loja),{zoom:1.24,cinematica:false});
 salvarCameraWilddraw({zoom:1.12,cinematica:true},80071,loja);
 salvarCameraWilddraw({zoom:1,cinematica:false},80072,loja);
 definirContaCameraWilddraw(80071);assert.equal(lerCameraWilddraw(undefined,loja).zoom,1.12);
 definirContaCameraWilddraw(80072);assert.equal(lerCameraWilddraw(undefined,loja).zoom,1);
 assert.equal(JSON.parse(dados.get("nord:wilddraw:camera:v1")!).zoom,1.24);
 assert.equal(lerCameraWilddraw(80073,loja).zoom,1.24);
 definirContaCameraWilddraw(undefined);
});
