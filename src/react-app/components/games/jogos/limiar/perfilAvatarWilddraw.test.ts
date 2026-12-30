import assert from "node:assert/strict";
import {test} from "node:test";
import {avatarPadrao,lerAvatar,PELES,CORES_CABELO,CORES_OLHOS} from "../../../../utils/avatar.ts";
import {lerPartida} from "../../../../utils/games/espelho.ts";
import {BIOTIPO_PADRAO_WILDDRAW,BIOTIPOS_WILDDRAW,normalizarBiotipoWilddraw,avatarComBiotipoWilddraw,biotipoDeAvatarSerializadoWilddraw,lerBiotipoWilddraw,salvarBiotipoWilddraw} from "./perfilAvatarWilddraw.ts";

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

import {avatarComEquipamentosWilddraw,equipamentosDoAvatarWilddraw} from "./equipamentoVisualAvatarWilddraw.ts";
import {avatarComCosmeticoCristalinoWilddraw,cosmeticoDoAvatarWilddraw} from "./cosmeticosVisuaisWilddraw.ts";
import {criarAvatarArqueiroWilddraw} from "./avatarArqueiroWilddraw.ts";

test("prévia e restauração do biotipo usam a base NordTool real e preservam equipamento/cosmético",()=>{
 const origem=Object.freeze({...avatarPadrao(17),pele:"p7",cabelo:"longo",corCabelo:"ruivo",corOlhos:"verde",tracos:"feminino"} as const);
 const original=JSON.stringify(origem),kit={arco:"arco-freixo",torso:"gibao-couro"};
 const equipado=avatarComCosmeticoCristalinoWilddraw(avatarComEquipamentosWilddraw(origem,kit),"cosmetico-manto-aurora");
 const modificado=avatarComBiotipoWilddraw(equipado,"robusto"),restaurado=avatarComBiotipoWilddraw(modificado,BIOTIPO_PADRAO_WILDDRAW);
 for(const [cfg,biotipo] of [[modificado,"robusto"],[restaurado,"equilibrado"]] as const){
  const modelo=criarAvatarArqueiroWilddraw(cfg);
  try{assert.equal(modelo.biotipo,biotipo);assert.equal(modelo.estilo.pele,PELES.p7);assert.equal(modelo.estilo.cabelo,CORES_CABELO.ruivo);assert.equal(modelo.estilo.olhos,CORES_OLHOS.verde);assert.equal(modelo.estilo.tracoFeminino,true);assert.deepEqual(equipamentosDoAvatarWilddraw(cfg),kit);assert.equal(cosmeticoDoAvatarWilddraw(cfg),"cosmetico-manto-aurora");}finally{modelo.destruir();}
 }
 assert.equal(JSON.stringify(origem),original);assert.equal(modificado.biotipoWilddraw,"robusto");assert.deepEqual(lerAvatar(original,17),origem);
});

test("restaurar apenas o corpo de uma conta não apaga seu avatar geral ou a preferência de outra conta",()=>{
 const bag=new Map<string,string>([["avatar-geral:17",JSON.stringify(avatarPadrao(17))]]),storage={getItem:(k:string)=>bag.get(k)??null,setItem:(k:string,v:string)=>{bag.set(k,v);}};
 const original=bag.get("avatar-geral:17");
 assert.ok(salvarBiotipoWilddraw(17,"compacto",storage));assert.ok(salvarBiotipoWilddraw(18,"atletico",storage));
 assert.ok(salvarBiotipoWilddraw(17,BIOTIPO_PADRAO_WILDDRAW,storage));
 assert.equal(lerBiotipoWilddraw(17,storage),"equilibrado");assert.equal(lerBiotipoWilddraw(18,storage),"atletico");assert.equal(bag.get("avatar-geral:17"),original);
});