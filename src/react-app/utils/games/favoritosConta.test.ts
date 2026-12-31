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
