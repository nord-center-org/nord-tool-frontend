import test from "node:test";
import assert from "node:assert/strict";
import {capturarMetadadosPortateisWilddraw,metadadosIguaisWilddraw as igual,type MetadadosPortateisWilddraw as M} from "../components/games/jogos/limiar/metadadosPortateisWilddraw.ts";
import {criarFilaMetadadosWilddraw,type RegistroMetadadosWilddraw,type RepositorioMetadadosWilddraw} from "./wilddrawMetadadosFila.ts";
import type {VisaoMetadadosWilddraw,TransporteMetadadosWilddraw} from "./wilddrawMetadadosTransporte.ts";
const vazio=()=>capturarMetadadosPortateisWilddraw(7,{getItem:()=>null});
class Repo implements RepositorioMetadadosWilddraw{r:RegistroMetadadosWilddraw|null=null;async ler(){return structuredClone(this.r);}async trocar(c:number,seq:number,r:RegistroMetadadosWilddraw){if(c!==r.conta||(this.r?.seq??0)!==seq)return false;this.r=structuredClone(r);return true;}}
function servidor(){
 let v:VisaoMetadadosWilddraw={revisao:0,snapshot:null,atualizado:null},perder=false,puts=0;
 const api:TransporteMetadadosWilddraw={async ler(){return structuredClone(v);},async salvar(p){puts++;if(p.revisaoBase!==v.revisao)return {situacao:"conflito",idempotente:false,atual:structuredClone(v)};v={revisao:v.revisao+1,snapshot:structuredClone(p.snapshot),atualizado:new Date(1700000000000+v.revisao).toISOString()};if(perder){perder=false;throw Error("perdeu resposta");}return {situacao:"salvo",idempotente:false,atual:structuredClone(v)};}};
 return {api,perder:()=>{perder=true;},puts:()=>puts,estado:()=>structuredClone(v)};
}
function dispositivo(m:M,api:TransporteMetadadosWilddraw,novo=false,repo=new Repo()){
 let local=structuredClone(m),ativo=true;const fila=criarFilaMetadadosWilddraw({conta:7,repo,api,capturar:async()=>structuredClone(local),aplicar:async(alvo,esperado)=>{if(!ativo||!igual(local,esperado))return false;local=structuredClone(alvo);return true;},novoAparelho:async()=>novo,ativo:()=>ativo});
 return {fila,repo,local:()=>structuredClone(local),editar:(f:(x:M)=>void)=>f(local),parar:()=>{ativo=false;}};
}
test("salva automaticamente, confirma resposta perdida sem duplicar e restaura no dispositivo novo",async()=>{
 const base=await vazio(),s=servidor(),a=dispositivo(base,s.api);a.editar(x=>{x.preferencias.camera.zoom=1.24;});s.perder();assert.equal((await a.fila.sincronizar()).situacao,"pendente");assert.ok(a.repo.r?.pendente);assert.equal(s.puts(),1);
 assert.equal((await a.fila.sincronizar()).situacao,"sincronizado");assert.equal(s.puts(),1);assert.equal(a.repo.r?.pendente,null);
 const b=dispositivo(base,s.api,true);assert.equal((await b.fila.sincronizar()).situacao,"sincronizado");assert.equal(b.local().preferencias.camera.zoom,1.24);assert.equal(s.puts(),1);
});
test("mescla edições concorrentes disjuntas e preserva divergência da mesma preferência",async()=>{
 const inicial=await vazio(),s=servidor(),a=dispositivo(inicial,s.api),b=dispositivo(inicial,s.api,true);await a.fila.sincronizar();await b.fila.sincronizar();
 a.editar(x=>{x.preferencias.camera.zoom=1.24;});b.editar(x=>{x.preferencias.som.volumeEfeitos=20;});await a.fila.sincronizar();assert.equal((await b.fila.sincronizar()).situacao,"sincronizado");assert.equal(b.local().preferencias.camera.zoom,1.24);assert.equal(b.local().preferencias.som.volumeEfeitos,20);await a.fila.sincronizar();assert.equal(a.local().preferencias.som.volumeEfeitos,20);
 a.editar(x=>{x.preferencias.biotipo="robusto";});b.editar(x=>{x.preferencias.biotipo="atletico";});await a.fila.sincronizar();const r=await b.fila.sincronizar();assert.equal(r.situacao,"conflito");assert.equal(b.local().preferencias.biotipo,"atletico");assert.equal(s.estado().snapshot?.preferencias.biotipo,"robusto");assert.equal((await b.fila.resolver(r.atual!.revisao,"remoto")).situacao,"sincronizado");assert.equal(b.local().preferencias.biotipo,"robusto");
});
test("mudança de conta durante leitura não aplica ou envia dados",async()=>{
 const s=servidor(),base=await vazio(),a=dispositivo(base,s.api);await a.fila.sincronizar();const api:TransporteMetadadosWilddraw={...s.api,async ler(){const v=await s.api.ler();b.parar();return v;}};const b=dispositivo(base,api,true);assert.equal((await b.fila.sincronizar()).situacao,"pendente");assert.equal(s.puts(),1);assert.equal(b.repo.r,null);
});