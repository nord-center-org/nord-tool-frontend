import assert from "node:assert/strict";
import {test} from "node:test";
import {avatarPadrao,lerAvatar} from "../../../../utils/avatar.ts";
import {lerPartida} from "../../../../utils/games/espelho.ts";
import {BIOTIPOS_WILDDRAW,normalizarBiotipoWilddraw,avatarComBiotipoWilddraw,biotipoDeAvatarSerializadoWilddraw,lerBiotipoWilddraw,salvarBiotipoWilddraw} from "./perfilAvatarWilddraw.ts";

test("biotipo cosmético isolado por conta e persistido em recarga",()=>{
 const bag=new Map<string,string>(),storage={getItem:(k:string)=>bag.get(k)??null,setItem:(k:string,v:string)=>{bag.set(k,v);}};
 assert.equal(lerBiotipoWilddraw(7,storage),"equilibrado");
 assert.equal(salvarBiotipoWilddraw(7,"robusto",storage),true);
 assert.equal(salvarBiotipoWilddraw(8,"esguio",storage),true);
 assert.equal(lerBiotipoWilddraw(7,storage),"robusto");assert.equal(lerBiotipoWilddraw(8,storage),"esguio");
 assert.equal(salvarBiotipoWilddraw(undefined,"compacto",storage),false);assert.equal(salvarBiotipoWilddraw(7,"gigante",storage),false);
 assert.equal(lerBiotipoWilddraw(7,storage),"robusto");
 assert.equal(normalizarBiotipoWilddraw({}),"equilibrado");assert.equal(bag.size,2);
});
test("avatar NordTool é preservado; partida espelhada transporta apenas extensão visual validada",()=>{
 const base={...avatarPadrao(7),pele:"p6",corCabelo:"ruivo",corOlhos:"verde"} as const;
 for(const biotipo of BIOTIPOS_WILDDRAW){
  const avatar=avatarComBiotipoWilddraw(base,biotipo);assert.deepEqual({...avatar,biotipoWilddraw:undefined},{...base,biotipoWilddraw:undefined});
  const partida=lerPartida({jogo:"limiar",modo:"expedicao",cenario:"jardim",vagas:[{nome:"QA",bot:null,avatar}],eu:0,vitoriasParaVencer:1,numero:1});
  assert.ok(partida);const raw=partida.vagas[0].avatar;
  const limpo=avatarComBiotipoWilddraw(lerAvatar(JSON.stringify(raw),7),biotipoDeAvatarSerializadoWilddraw(raw));
  assert.equal(limpo.biotipoWilddraw,biotipo);assert.equal(limpo.pele,"p6");assert.equal(limpo.corCabelo,"ruivo");assert.equal(limpo.corOlhos,"verde");
 }
 assert.equal(biotipoDeAvatarSerializadoWilddraw('{"biotipoWilddraw":"admin"}'),"equilibrado");assert.equal(biotipoDeAvatarSerializadoWilddraw("inválido"),"equilibrado");
});
