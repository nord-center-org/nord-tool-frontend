import test from "node:test";
import assert from "node:assert/strict";
import {chaveMudoArena,lerMudoArena} from "./preferenciaAudioArena.ts";
test("Wilddraw inicia em silêncio sem alterar a preferência dos demais jogos",()=>{
 const dados=new Map([[chaveMudoArena(),"false"]]);const storage={getItem:(k:string)=>dados.get(k)??null};
 assert.equal(lerMudoArena(undefined,storage),false);assert.equal(lerMudoArena("limiar",storage),true);
 dados.set(chaveMudoArena("limiar"),"false");assert.equal(lerMudoArena("limiar",storage),false);
 dados.set(chaveMudoArena(),"true");assert.equal(lerMudoArena("limiar",storage),false);
 assert.equal(lerMudoArena(undefined,storage),true);
});
test("sem acesso a armazenamento mantém Wilddraw silencioso",()=>{
 const storage={getItem(){throw new Error("storage blocked");}};
 assert.equal(lerMudoArena("limiar",storage),true);assert.equal(lerMudoArena(undefined,storage,true),true);
});