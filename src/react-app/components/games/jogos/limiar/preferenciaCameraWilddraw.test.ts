import test from "node:test";import assert from "node:assert/strict";
import {sinaisCameraWilddraw,atualizarZoomCameraWilddraw,validarCameraWilddraw,lerCameraWilddraw,salvarCameraWilddraw,definirContaCameraWilddraw} from "./preferenciaCameraWilddraw.ts";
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

test("foco segue guardiao vivo e impacto raro confirmado perto do jogador, sem puxar por efeitos distantes",()=>{
 const j={x:5,y:5,hp:100},chefe={x:9,y:5,vida:100,classe:"chefe"},distante={...chefe,x:22};
 const impacto={x:6,y:5,t:.1,impactoCritico:35},raro={x:6,y:5,t:.3,grau:3,forca:16};
 assert.deepEqual(sinaisCameraWilddraw(j,[chefe],[],[]),{boss:true,especial:false});
 assert.deepEqual(sinaisCameraWilddraw(j,[distante],[{...impacto,x:23}],[{...raro,x:23}]),{boss:false,especial:false});
 assert.deepEqual(sinaisCameraWilddraw(j,[{...chefe,vida:0}],[],[raro]),{boss:false,especial:true});
 assert.deepEqual(sinaisCameraWilddraw(j,[],[impacto],[]),{boss:false,especial:true});
 assert.deepEqual(sinaisCameraWilddraw(j,[],[{...impacto,t:.4}],[{...raro,t:.8}]),{boss:false,especial:false});
 assert.deepEqual(sinaisCameraWilddraw({...j,hp:0},[chefe],[impacto],[raro]),{boss:false,especial:false});
});
test("zoom Cinematico retorna ao ajuste em 3D e Canvas, sem NaN nem ultrapassar limites",()=>{
 const p=validarCameraWilddraw({zoom:1.24,cinematica:true});
 assert.equal(atualizarZoomCameraWilddraw(NaN,p,true,true,NaN),1.24);
 const perto=atualizarZoomCameraWilddraw(1.24,p,true,false,.12);assert.ok(perto>1.24&&perto<1.295);
 let z=1.24;for(let i=0;i<60;i++)z=atualizarZoomCameraWilddraw(z,p,false,true,.016);
 assert.ok(z>1.27&&z<1.276);
 for(let i=0;i<240;i++)z=atualizarZoomCameraWilddraw(z,p,false,false,.016);
 assert.ok(Math.abs(z-1.24)<.001);
 for(const [w,h] of [[390,844],[1366,768],[844,390]]){
  const l={x1:0,x2:28,y1:0,y2:18},v=vistaWilddraw(l,w/h,{x:14,y:9},z),u=w/(v.right-v.left);
  assert.ok(Math.abs((v.top-v.bottom)*u-h)<1e-6);
  assert.ok(v.left>=0&&v.right<=28&&v.bottom>=0&&v.top<=18);
  assert.ok(Math.abs((14-v.left)*u-w/2)<1e-6);
 }
});
