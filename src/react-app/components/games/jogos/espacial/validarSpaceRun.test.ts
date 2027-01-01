import test from "node:test";
import assert from "node:assert/strict";
import { novaPartidaEspacial, passoEspacial, pontosEspacial, SETORES, type ModoEspacial, type Setor } from "../../../../utils/games/espacial.ts";
import { serializar, desserializar } from "../../../../utils/games/espelho.ts";
import { quadroEspacialValido, eventosEspaciaisValidos } from "./validarSpaceRun.ts";
import { EfeitosSpaceRun, type EfeitoEspacial } from "./efeitosSpaceRun.ts";
const jogadores=Array.from({length:8},()=>({bot:"dificil" as const}));
const criar=()=>novaPartidaEspacial({modo:"corrida",setor:"nebulosa",semente:93,jogadores});
const quadro=(e:ReturnType<typeof criar>)=>desserializar(serializar({...e,eventos:[]})) as typeof e;
test("Space Run mirror rejects malformed seats, positions, progress, winners and arrays",()=>{
 const e=criar(),q=quadro(e);
 assert.equal(quadroEspacialValido(q,"corrida","nebulosa",8),true);
 assert.equal("sorteio" in q,false);
 for(const corromper of [(x:typeof q)=>x.naves.pop(),(x:typeof q)=>x.naves[3].x=NaN,(x:typeof q)=>x.naves[3].id=7,(x:typeof q)=>x.naves[1].anel=12,(x:typeof q)=>x.chegada.push(2),(x:typeof q)=>x.vencedor=8,(x:typeof q)=>x.tiros=null!]){
  const alterado=quadro(e);corromper(alterado);assert.equal(quadroEspacialValido(alterado,"corrida","nebulosa",8),false);
 }
 assert.equal(quadroEspacialValido(q,"coleta","nebulosa",8),false);
 assert.equal(quadroEspacialValido(q,"corrida","aneis",8),false);
});
test("Space Run remote effects discard rejected events without losing the valid ones",()=>{
 const es=[null,{}, {tipo:"chegou",nave:8,lugar:2},{tipo:"explodiu",nave:0,x:Infinity,y:2},{tipo:"anel",nave:1,anel:7,volta:0},{tipo:"tiro",nave:1},{tipo:"cristal",nave:7},{tipo:"fim",vencedor:4}];
 assert.deepEqual(eventosEspaciaisValidos(es,8,"nebulosa"),es.slice(-3));
});
for(const modo of ["corrida","asteroides","coleta"] as ModoEspacial[])for(const setor of Object.keys(SETORES) as Setor[])test("Space Run "+modo+"/"+setor+": eight seats deterministic under saturated VFX",()=>{
 const a=novaPartidaEspacial({modo,setor,semente:93,jogadores}),b=novaPartidaEspacial({modo,setor,semente:93,jogadores});
 const vfx=new EfeitosSpaceRun(),lista:EfeitoEspacial[]=["tiro","explodiu","atordoou","anel","rocha","cristal"],aneis=a.naves.map(n=>n.anel);
 let eventos=0;for(let i=0;i<a.duracao&&!a.terminado;i++){
  passoEspacial(a,[]);passoEspacial(b,[]);
  for(const ev of a.eventos){if(ev.tipo==="anel"){assert.equal(ev.anel,++aneis[ev.nave]);}eventos++;}
  if(i%30===0){vfx.definirNivel(i%60===0?3:0);for(let k=0;k<120;k++)vfx.emitir(lista[k%lista.length],k%32,k%18);
   assert.ok(vfx.quantidade<=2500&&vfx.quantidadeHalos<=24);
   assert.equal(quadroEspacialValido(quadro(a),modo,setor,8),true);
   assert.deepEqual(quadro(a),quadro(b));
  }
 }
 assert.equal(a.terminado,true);assert.ok(eventos>0);
 assert.deepEqual(quadro(a),quadro(b));assert.deepEqual(a.naves.map(n=>pontosEspacial(a,n)),b.naves.map(n=>pontosEspacial(b,n)));
 assert.equal(quadroEspacialValido(quadro(a),modo,setor,8),true);
});
