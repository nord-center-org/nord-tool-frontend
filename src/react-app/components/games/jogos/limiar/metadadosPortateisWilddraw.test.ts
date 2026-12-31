import test from "node:test";
import assert from "node:assert/strict";
import {capturarMetadadosPortateisWilddraw,projetarChavesMetadadosWilddraw,aplicarMetadadosPortateisWilddraw,metadadosIguaisWilddraw} from "./metadadosPortateisWilddraw.ts";
function loja(inicial:Record<string,string>={}){const mapa=new Map(Object.entries(inicial));return {mapa,getItem:(k:string)=>mapa.get(k)??null,setItem:(k:string,v:string)=>{mapa.set(k,v);},removeItem:(k:string)=>{mapa.delete(k);}};}
const cap={raiz:99,capitulo:1,bioma:"jardim",qualidadeCampoV2:true,objetivosBiomaV1:true,ondasTaticasV1:true};
const a=()=>loja({
 "@NordGames:wilddraw:campanha-v1:7":JSON.stringify({...cap,historico:[cap]}),
 "@NordGames:wilddraw:diario-v1:7:99":JSON.stringify({origem:"vigia",arcosLidos:[1],capitulosLidos:[1],capitulosPulados:[2],fechosLidos:[1],pistas:[1],decisoes:{"1":"selar"}}),
 "nordtool:wilddraw:biotipo:v1:7":"atletico","nord:wilddraw:camera:v1:7":JSON.stringify({zoom:1.24,cinematica:false}),
 "nord:wilddraw:hud:v1:7":JSON.stringify({densidade:"completo",opacidade:75}),"nord:wilddraw:tutorial:v1:7":JSON.stringify({v:1,status:"dispensado"}),
 "nord:wilddraw:descoberta:v1:7:biomas:jardim":"1","nord:wilddraw:segredo:v1:7:jardim:pista":"1",
 "nord:wilddraw:saldo:v1:7":"nao ler"});
test("metadados da conta restauram em outro aparelho sem copiar saldo ou outra conta",async()=>{
 const remoto=await capturarMetadadosPortateisWilddraw(7,a());const dest=loja({"nord:wilddraw:saldo:v1:7":"90","nordtool:wilddraw:biotipo:v1:8":"robusto","token":"privado"});
 const antes=await capturarMetadadosPortateisWilddraw(7,dest);assert.equal(remoto.checkpointLocal,null);assert.equal(remoto.preferencias.biotipo,"atletico");
 assert.ok(await aplicarMetadadosPortateisWilddraw(7,dest,remoto,antes));assert.ok(metadadosIguaisWilddraw(await capturarMetadadosPortateisWilddraw(7,dest),remoto));
 assert.equal(dest.getItem("nord:wilddraw:saldo:v1:7"),"90");assert.equal(dest.getItem("nordtool:wilddraw:biotipo:v1:8"),"robusto");assert.equal(dest.getItem("token"),"privado");
});
test("recusa propriedades não previstas, descoberta falsa e edição local durante a resposta",async()=>{
 const remoto=await capturarMetadadosPortateisWilddraw(7,a());await assert.rejects(projetarChavesMetadadosWilddraw(7,{...remoto,moedas:1000}));
 await assert.rejects(projetarChavesMetadadosWilddraw(7,{...remoto,descobertas:{...remoto.descobertas,mobs:["jardim:inexistente"]}}));
 const dest=loja();const antes=await capturarMetadadosPortateisWilddraw(7,dest);dest.setItem("nordtool:wilddraw:biotipo:v1:7","robusto");assert.equal(await aplicarMetadadosPortateisWilddraw(7,dest,remoto,antes),false);assert.equal(dest.getItem("nordtool:wilddraw:biotipo:v1:7"),"robusto");
});
test("falha em armazenamento não perde preferências anteriores",async()=>{
 const remoto=await capturarMetadadosPortateisWilddraw(7,a()),dest=loja({"nordtool:wilddraw:biotipo:v1:7":"robusto"});const antes=await capturarMetadadosPortateisWilddraw(7,dest);const real=dest.setItem;let falhar=true;dest.setItem=(k,v)=>{if(falhar&&k.includes(":camera:")){falhar=false;throw Error("quota");}real(k,v);};assert.equal(await aplicarMetadadosPortateisWilddraw(7,dest,remoto,antes),false);assert.equal(dest.getItem("nordtool:wilddraw:biotipo:v1:7"),"robusto");assert.ok(metadadosIguaisWilddraw(await capturarMetadadosPortateisWilddraw(7,dest),antes));
});