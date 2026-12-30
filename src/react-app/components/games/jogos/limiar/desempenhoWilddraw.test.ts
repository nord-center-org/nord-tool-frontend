import test from "node:test";
import assert from "node:assert/strict";
import {criarGovernadorDesempenhoWilddraw,limitesDesempenhoWilddraw,resolucaoDesempenhoWilddraw} from "./desempenhoWilddraw.ts";
import {lerDesempenhoWilddraw,salvarDesempenhoWilddraw} from "./preferenciasDesempenhoWilddraw.ts";
import {orcamentoVfxWilddraw} from "./orcamentoVfxWilddraw.ts";
test("perfil por conta, normalização e orçamento real de pixels",()=>{
 const m=new Map<string,string>(),loja={getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);}};
 const eco=salvarDesempenhoWilddraw({perfil:"economico",adaptar:false},1,loja),alto=salvarDesempenhoWilddraw({perfil:"alto"},2,loja);
 assert.deepEqual(lerDesempenhoWilddraw(1,loja),eco);assert.deepEqual(lerDesempenhoWilddraw(2,loja),alto);assert.deepEqual(lerDesempenhoWilddraw(3,loja),{perfil:"equilibrado",adaptar:true});
 for(const [w,h,dpr] of [[390,844,3],[1366,768,2],[844,390,2],[3840,2160,1]]){const a=resolucaoDesempenhoWilddraw(0,w,h,dpr),b=resolucaoDesempenhoWilddraw(1,w,h,dpr),c=resolucaoDesempenhoWilddraw(2,w,h,dpr);assert.ok(a<=b&&b<=c&&c<=dpr);assert.ok(a*a*w*h<=650001&&b*b*w*h<=1130001&&c*c*w*h<=1600001);}
 const a=orcamentoVfxWilddraw(7,8,3,1,limitesDesempenhoWilddraw(0).vfx),b=orcamentoVfxWilddraw(7,8,3,1,limitesDesempenhoWilddraw(2).vfx);assert.ok(a.faiscas<b.faiscas&&a.criticos<b.criticos);
});
test("histerese baixa após duas janelas lentas, recupera após quatro rápidas sem ultrapassar perfil",()=>{
 const g=criarGovernadorDesempenhoWilddraw({perfil:"alto",adaptar:true});const frames=(n:number,t:number,c:number)=>{for(let i=0;i<n;i++)g.amostrar(t,c);};
 frames(20,50,40);assert.equal(g.nivel,2);frames(20,50,40);assert.equal(g.nivel,1);frames(40,50,40);assert.equal(g.nivel,0);
 frames(200,20,5);assert.equal(g.nivel,1);frames(200,20,5);assert.equal(g.nivel,2);frames(400,20,5);assert.equal(g.nivel,2);
 g.configurar({perfil:"equilibrado",adaptar:true});frames(400,20,5);assert.equal(g.nivel,1);
});
test("picos isolados, pausa, alteração de perfil e adaptação desligada não provocam oscilações",()=>{
 const g=criarGovernadorDesempenhoWilddraw({perfil:"alto",adaptar:true});for(let i=0;i<20;i++)g.amostrar(50,40);g.interromper();for(let i=0;i<20;i++)g.amostrar(50,40);assert.equal(g.nivel,2);
 for(let i=0;i<200;i++)g.amostrar(16,7);assert.equal(g.nivel,2);g.configurar({perfil:"alto",adaptar:false});for(let i=0;i<100;i++)g.amostrar(50,40);assert.equal(g.nivel,2);
 g.configurar({perfil:"economico",adaptar:true});for(let i=0;i<600;i++)g.amostrar(16,5);assert.equal(g.nivel,0);
});
