import assert from "node:assert/strict";
import {test} from "node:test";
import {atualizarOrigemToque,LAYOUT_TOQUE_PADRAO,moverLayoutToque,posicaoLayoutToque,resolverLayoutToque,validarLayoutsToque} from "./layoutToque.ts";
import {eixoAnalogicoToque,validarConfig,carregarConfig,salvarConfig,chaveConfigControles,CONFIG_PADRAO} from "./configControles.ts";

test("layout personalizavel valida coordenadas e separa retrato/paisagem",()=>{
 const l=validarLayoutsToque({retrato:{movimento:{x:-10,y:140},b:{x:99,y:3}},paisagem:{a:{x:4,y:27}}});
 assert.deepEqual(l.retrato.movimento,{x:0,y:100});assert.deepEqual(l.paisagem.a,{x:4,y:27});
 const depois=moverLayoutToque(l.retrato,"a",{x:10,y:90});
 assert.deepEqual(depois.a,{x:10,y:90});assert.notDeepEqual(depois.a,l.retrato.a);
 assert.deepEqual(l.paisagem.movimento,LAYOUT_TOQUE_PADRAO.paisagem.movimento);
});

test("todos os alvos permanecem dentro da faixa em celular e tablet, inclusive colisoes solicitadas",()=>{
 for(const [w,h] of [[320,120],[390,200],[844,132],[640,106],[768,230],[1024,160]])for(const canhoto of [false,true])for(const v of [0,25,50,75,100]){
  const l={movimento:{x:v,y:v},a:{x:v,y:v},b:{x:v,y:v}};
  const g=resolverLayoutToque(w,h,150,l,canhoto);
  for(const k of ["movimento","a","b"] as const){
   const p=g.centros[k],r=g.diametros[k]/2;
   assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.y));
   assert.ok(p.x-r>=0&&p.x+r<=w&&p.y-r>=0&&p.y+r<=h,JSON.stringify({w,h,canhoto,k,p,r}));
   assert.ok(r>=22,`alvo grande o suficiente: ${k} ${r}`);
   const lado=k==="movimento"?!canhoto:canhoto;
   assert.ok(lado?p.x+r<=w/2:p.x-r>=w/2);
  }
  const {a,b}=g.centros;
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=(g.diametros.a+g.diametros.b)/2,JSON.stringify({w,h,a,b,g}));
 }
});

test("espelhamento canhoto preserva posicoes e toque infinito segue o dedo",()=>{
 const l=LAYOUT_TOQUE_PADRAO.retrato,a=resolverLayoutToque(390,180,128,l),b=resolverLayoutToque(390,180,128,l,true);
 for(const k of ["movimento","a","b"] as const){assert.equal(a.centros[k].x+b.centros[k].x,390);assert.equal(a.centros[k].y,b.centros[k].y);}
 assert.deepEqual(posicaoLayoutToque(70,30,400,100,"movimento",false),posicaoLayoutToque(330,30,400,100,"movimento",true));
 const orig={x:50,y:50},p={x:200,y:50};
 assert.deepEqual(atualizarOrigemToque("dinamica",orig,p,40).origem,orig);
 const inf=atualizarOrigemToque("infinita",orig,p,40);assert.deepEqual(inf.origem,{x:160,y:50});assert.equal(inf.dx,40);
 const volta=atualizarOrigemToque("infinita",inf.origem,{x:155,y:50},40);
 assert.equal(volta.dx,-5);assert.deepEqual(volta.origem,inf.origem);
});

test("intensidade continua, zona morta e sensibilidade independentemente de gamepad",()=>{
 assert.deepEqual(eixoAnalogicoToque(.10,0,.2,2),{eixoX:0,eixoY:0});
 assert.ok(eixoAnalogicoToque(.5,0,.12,2).eixoX>eixoAnalogicoToque(.5,0,.12,.5).eixoX);
 const v=eixoAnalogicoToque(4,4,.12,2);assert.ok(Math.hypot(v.eixoX,v.eixoY)<=1.01&&v.eixoX===v.eixoY);
 const novo=validarConfig({versaoToque:2,baseAnalogico:"dinamica",zonaMortaToque:3,sensibilidadeToque:10});
 assert.equal(novo.baseAnalogico,"dinamica");assert.equal(novo.zonaMortaToque,.45);assert.equal(novo.sensibilidadeToque,2);
 assert.equal(validarConfig({baseAnalogico:"dinamica"}).baseAnalogico,"infinita","migracao preserva comportamento antigo");
});

test("preferencias salvas por conta no aparelho com fallback legado sem sobrescrever outro usuario",()=>{
 const mapa=new Map<string,string>();
 const local={getItem:(k:string)=>mapa.get(k)??null,setItem:(k:string,v:string)=>mapa.set(k,v)};
 const desc=Object.getOwnPropertyDescriptor(globalThis,"localStorage");
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:local});
 try{
  local.setItem("nord-games-controles",JSON.stringify({...CONFIG_PADRAO,opacidade:70}));
  assert.equal(carregarConfig(7).opacidade,70);
  salvarConfig({...CONFIG_PADRAO,opacidade:30},7);
  salvarConfig({...CONFIG_PADRAO,opacidade:90},8);
  assert.equal(carregarConfig(7).opacidade,30);assert.equal(carregarConfig(8).opacidade,90);
  assert.equal(carregarConfig(9).opacidade,70);
  assert.notEqual(chaveConfigControles(7),chaveConfigControles(8));
 }finally{if(desc)Object.defineProperty(globalThis,"localStorage",desc);else Reflect.deleteProperty(globalThis,"localStorage");}
});
