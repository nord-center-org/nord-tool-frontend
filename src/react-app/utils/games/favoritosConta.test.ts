import {test} from "node:test";
import assert from "node:assert/strict";
import {FavoritosConta,lerFavoritosConta} from "./favoritosConta.ts";
const memoria=()=>{const m=new Map<string,string>();return{getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v)}}};
const adiar=<T,>()=>{let resolver!:(v:T)=>void;const promise=new Promise<T>(r=>{resolver=r});return{promise,resolver}};
test("cache global antigo não é importado e contas têm favoritos separados",async()=>{
  const s=memoria();s.setItem("@NordTool:games:favoritos",'["cartas"]');
  let conta="7";const publicados:Record<string,string[]>={};
  const criar=(dono:string,ids:string[])=>new FavoritosConta(dono,s,{ativo:()=>conta===dono,buscar:async()=>ids,salvar:async x=>x,publicar:x=>{publicados[dono]=[...x]}});
  assert.deepEqual(lerFavoritosConta(s,"7").ids,[]);
  const a=criar("7",["cartas"]);await a.sincronizar();conta="8";a.fechar();
  const b=criar("8",["kart"]);await b.sincronizar();
  assert.deepEqual(publicados,{"7":["cartas"],"8":["kart"]});assert.deepEqual(lerFavoritosConta(s,"7").ids,["cartas"]);
  assert.deepEqual(lerFavoritosConta(s,"8").ids,["kart"]);
});
test("toque durante GET e PUT preserva intenções; uma requisição por vez",async()=>{
  const s=memoria(),g=adiar<string[]>(),p1=adiar<string[]>();const puts:string[][]=[];
  const c=new FavoritosConta("7",s,{ativo:()=>true,buscar:()=>g.promise,salvar:async ids=>{puts.push(ids);if(puts.length===1)return p1.promise;return ids},publicar:()=>{}});
  const sync=c.sincronizar();c.alternar("cartas");g.resolver(["kart"]);await new Promise(r=>setTimeout(r,0));
  assert.deepEqual(puts,[["kart","cartas"]]);c.alternar("kart");assert.equal(puts.length,1);
  p1.resolver(["kart","cartas"]);await sync;
  assert.deepEqual(puts,[["kart","cartas"],["cartas"]]);assert.deepEqual(lerFavoritosConta(s,"7"),{ids:["cartas"],pendentes:[]});
});
test("offline mantém pendências e troca de conta cancela resposta velha antes de salvar",async()=>{
  const s=memoria();let ativa=true,puts=0;const g=adiar<string[]>();
  const a=new FavoritosConta("7",s,{ativo:()=>ativa,buscar:()=>g.promise,salvar:async ids=>{puts++;return ids},publicar:()=>{}});
  a.alternar("cartas");const p=a.sincronizar();ativa=false;a.fechar();g.resolver(["kart"]);await p;assert.equal(puts,0);
  assert.deepEqual(lerFavoritosConta(s,"7").pendentes,[["cartas",true]]);
  const b=new FavoritosConta("8",s,{ativo:()=>true,buscar:async()=>["bombas"],salvar:async ids=>ids,publicar:()=>{}});await b.sincronizar();
  assert.deepEqual(lerFavoritosConta(s,"8").ids,["bombas"]);ativa=true;
  const c=new FavoritosConta("7",s,{ativo:()=>true,buscar:async()=>["kart"],salvar:async ids=>ids,publicar:()=>{}});await c.sincronizar();
  assert.deepEqual(lerFavoritosConta(s,"7"),{ids:["kart","cartas"],pendentes:[]});
});

test("GET inválido ou falha de PUT mantém favoritos pendentes para nova tentativa",async()=>{
 const s=memoria();let fase=0,puts=0;
 const c=new FavoritosConta("7",s,{ativo:()=>true,buscar:async()=>fase===0?null:["kart"],
  salvar:async ids=>{puts++;if(fase===1)throw Error("offline");return ids},publicar:()=>{}});
 c.alternar("cartas");await c.sincronizar();assert.equal(puts,0);assert.deepEqual(lerFavoritosConta(s,"7"),{ids:["cartas"],pendentes:[["cartas",true]]});
 fase=1;await c.sincronizar();assert.equal(puts,1);assert.deepEqual(lerFavoritosConta(s,"7"),{ids:["kart","cartas"],pendentes:[["cartas",true]]});
 fase=2;await c.sincronizar();assert.equal(puts,2);assert.deepEqual(lerFavoritosConta(s,"7"),{ids:["kart","cartas"],pendentes:[]});
});
test("fechar durante PUT aborta e não publica resposta na conta nova",async()=>{
 const s=memoria(),p=adiar<string[]>();let conta="7";let sinal:AbortSignal|undefined;
 const a=new FavoritosConta("7",s,{ativo:()=>conta==="7",buscar:async()=>["kart"],salvar:(_ids,signal)=>{sinal=signal;return p.promise;},publicar:()=>{}});
 a.alternar("cartas");const aguardar=a.sincronizar();await new Promise(r=>setTimeout(r,0));assert.ok(sinal);
 conta="8";a.fechar();assert.equal(sinal.aborted,true);const b=new FavoritosConta("8",s,{ativo:()=>true,buscar:async()=>["bombas"],salvar:async x=>x,publicar:()=>{}});await b.sincronizar();
 p.resolver(["kart","cartas"]);await aguardar;
 assert.deepEqual(lerFavoritosConta(s,"8"),{ids:["bombas"],pendentes:[]});assert.deepEqual(lerFavoritosConta(s,"7").pendentes,[["cartas",true]]);
});
test("limite de 50 não elimina favoritos remotos e cache reaplica a intenção pendente",async()=>{
 const s=memoria();let puts=0;const remotos=Array.from({length:50},(_,i)=>"game-"+i);
 const c=new FavoritosConta("7",s,{ativo:()=>true,buscar:async()=>remotos,salvar:async x=>{puts++;return x;},publicar:()=>{}});
 c.alternar("cartas");await c.sincronizar();assert.equal(puts,0);
 assert.equal(lerFavoritosConta(s,"7").ids.length,51);assert.deepEqual(lerFavoritosConta(s,"7").pendentes,[["cartas",true]]);
});
test("conta inválida e cache antigo nunca causam escrita ou cruzamento",async()=>{
 const s=memoria();s.setItem("@NordTool:games:favoritos",'["cartas"]');
 let ops=0;const c=new FavoritosConta("",s,{ativo:()=>true,buscar:async()=>{ops++;return ["kart"]},salvar:async x=>{ops++;return x;},publicar:()=>{ops++;}});
 c.alternar("bombas");await c.sincronizar();assert.equal(ops,0);assert.deepEqual(lerFavoritosConta(s,""),{ids:[],pendentes:[]});
});
