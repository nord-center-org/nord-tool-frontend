import test from "node:test";
import assert from "node:assert/strict";
import {criarLimiar,passoLimiar,aplicarCartaLimiar} from "../../../../utils/games/limiar.ts";
import {criarSlotNativo} from "../../comum/estadoSlotNativo.ts";
import {assumirAutosaveWilddraw,registroAutosaveValido,type RepositorioAutosaveWilddraw,type RegistroAutosaveWilddraw} from "../../comum/autosaveWilddraw.ts";
import {capturarSnapshotSaveWilddrawV2} from "./snapshotSaveWilddrawV2.ts";
class Memoria implements RepositorioAutosaveWilddraw{
 d=new Map<number,unknown>();
 async ler(conta:number){return this.d.get(conta)??null;}
 async trocar(conta:number,esperada:number,registro:RegistroAutosaveWilddraw){const r=this.d.get(conta);if((registroAutosaveValido(r,conta)?r.revisao:0)!==esperada)return false;this.d.set(conta,structuredClone(registro));return true;}
}
const cap={raiz:99,capitulo:1,bioma:"jardim",qualidadeCampoV2:true,objetivosBiomaV1:true,ondasTaticasV1:true} as const;
async function fixture(){
 const e=criarLimiar({modo:"expedicao",bioma:"jardim",semente:99,sementeCombate:102,bots:[null],capituloInicial:1,terrenoProcedural:true,campoNovo:true,fluxoV2:true,combateV3:true,qualidadeCampoV2:true,objetivosBiomaV1:true,ondasTaticasV1:true});
 for(const o of Object.values(e.ofertas))aplicarCartaLimiar(e,e.jogadores[o.id],o.cartas[0]);
 for(let i=0;i<25;i++)passoLimiar(e,[{direcao:"direita",a:false,b:false}]);
 const slot=criarSlotNativo("limiar",["expedicao","jardim"],[{bot:null}],()=>({estado:e,tempo:0.4}),()=>{});
 const config=JSON.stringify([1,slot.config,1]),dados={versao:1,estado:slot.salvar(),rodada:1,vitorias:[0],pontos:null};
 const repo=new Memoria();
 assert.ok((await assumirAutosaveWilddraw({conta:7,raiz:99,capitulo:1,bioma:"jardim",config},0,dados,repo)).ok);
 const mapa=new Map<string,string>([
  ["@NordGames:wilddraw:campanha-v1:7",JSON.stringify({...cap,historico:[cap]})],
  ["@NordGames:wilddraw:diario-v1:7:99",JSON.stringify({origem:"vigia",arcosLidos:[1],capitulosLidos:[1],capitulosPulados:[2],fechosLidos:[1],pistas:[1],decisoes:{"1":"selar"}})],
  ["nordtool:wilddraw:biotipo:v1:7","atletico"],["nord:wilddraw:camera:v1:7",JSON.stringify({zoom:1.24,cinematica:false})],
  ["nord:wilddraw:hud:v1:7",JSON.stringify({densidade:"completo",opacidade:75})],["nord:wilddraw:feedback:v1:7",JSON.stringify({intensidade:"intenso",textoGrande:true})],
  ["nord:wilddraw:desempenho:v1:7",JSON.stringify({perfil:"alto",adaptar:false})],["nord:wilddraw:tutorial:v1:7",JSON.stringify({v:1,status:"dispensado"})],
  ["nord:wilddraw:descoberta:v1:7:biomas:jardim","1"],["nord:wilddraw:segredo:v1:7:jardim:pista","1"],
  ["nord:wilddraw:reforcos:v1:7","economia local preservada"],["nordtool:wilddraw:biotipo:v1:8","robusto"],["token","nao-ler"],
 ]);
 const lidas:string[]=[];const storage={getItem(k:string){lidas.push(k);return mapa.get(k)??null;}};
 return {repo,mapa,lidas,storage,dados};
}
test("captura motor real, flags de capítulos, diário e preferências sem ler outra conta ou economia",async()=>{
 const f=await fixture(),antes=structuredClone(f.mapa),s=await capturarSnapshotSaveWilddrawV2(7,f.storage,f.repo);
 assert.deepEqual(f.mapa,antes);assert.equal(s.preferencias.biotipo,"atletico");assert.equal(s.preferencias.hud.opacidade,75);
 assert.equal(s.preferencias.camera.zoom,1.24);assert.equal(s.preferencias.tutorial,"dispensado");assert.equal(s.preferencias.desempenho.adaptar,false);
 assert.equal(s.campanhaLocal?.historico[0].ondasTaticasV1,true);assert.equal(s.campanhaLocal?.historico[0].arcoNarrativoV1,false);
 assert.deepEqual(s.diario?.capitulosPulados,[2]);assert.deepEqual(s.diario?.fechosLidos,[1]);assert.equal(s.diario?.origem,"vigia");
 assert.deepEqual(s.descobertas.biomas,["jardim"]);assert.deepEqual(s.descobertas.segredos,[{bioma:"jardim",tipo:"pista",capitulo:1}]);
 assert.deepEqual(s.checkpointLocal?.dados,f.dados);assert.equal(s.checkpointLocal?.versaoMotor,"motor-v3-native-v1");
 assert.ok(!f.lidas.includes("token")&&!f.lidas.includes("nord:wilddraw:reforcos:v1:7")&&!f.lidas.includes("nordtool:wilddraw:biotipo:v1:8"));
 assert.ok(!Object.hasOwn(s,"conta")&&!Object.hasOwn(s,"moedas"));
});
test("corrupção, conflito de raiz e falha de storage não produzem snapshot vazio",async()=>{
 const f=await fixture(),k="@NordGames:wilddraw:campanha-v1:7";
 f.mapa.set(k,"null");await assert.rejects(capturarSnapshotSaveWilddrawV2(7,f.storage,f.repo));
 f.mapa.set(k,JSON.stringify({...cap,raiz:100}));await assert.rejects(capturarSnapshotSaveWilddrawV2(7,f.storage,f.repo));
 f.mapa.set(k,JSON.stringify({...cap,historico:[cap,{...cap}]}));await assert.rejects(capturarSnapshotSaveWilddrawV2(7,f.storage,f.repo));
 f.mapa.set(k,JSON.stringify({...cap,historico:[cap]}));f.repo.d.set(7,{v:1,revisao:1,conta:7});await assert.rejects(capturarSnapshotSaveWilddrawV2(7,f.storage,f.repo));
 f.repo.d.clear();await assert.rejects(capturarSnapshotSaveWilddrawV2(7,{getItem(){throw Error("quota");}},f.repo));
});
test("save inicial não cria capítulo, não cria slot e não grava conta visitante",async()=>{
 const repo=new Memoria(),s=await capturarSnapshotSaveWilddrawV2(7,{getItem:()=>null},repo);
 assert.equal(s.campanhaLocal,null);assert.equal(s.checkpointLocal,null);assert.equal(s.diario,null);assert.equal(repo.d.size,0);
 await assert.rejects(capturarSnapshotSaveWilddrawV2(0,{getItem:()=>null},repo));
});
