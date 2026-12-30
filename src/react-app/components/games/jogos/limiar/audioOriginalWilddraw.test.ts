import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {CUES_AUDIO_WILDDRAW,TAXA_AUDIO_WILDDRAW} from "./dadosAudioOriginalWilddraw.ts";
import {cueArmaWilddraw,cueTalentoWilddraw,cueMobWilddraw,cueProjetilWilddraw,cueElementoWilddraw,trilhaDaPartidaWilddraw} from "./audioOriginalWilddraw.ts";
import {ARMAS_FANTASIA_WILDDRAW} from "./catalogoArmasFantasiaWilddraw.ts";
import {CARTAS_LIMIAR} from "../../../../utils/games/cartasLimiar.ts";
import {BIOMAS_JOGAVEIS} from "./catalogoBiomasWilddraw.ts";
const dir=new URL("../../../../../../public/games-player/wilddraw/audio/",import.meta.url);
const classes=[["simples",3],["forte",3],["distancia",1],["elite",1],["suporte",1],["subchefe",1],["chefe",1]] as const;
function pcm(nome:string){
 const b=readFileSync(new URL(nome+".wav",dir));
 assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
 assert.equal(b.readUInt16LE(20),1);assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),TAXA_AUDIO_WILDDRAW);assert.equal(b.readUInt16LE(34),16);
 assert.equal(b.toString("ascii",36,40),"data");assert.equal(b.readUInt32LE(40),b.length-44);return b.subarray(44);
}
function hash(b:Buffer){return createHash("sha256").update(b).digest("hex");}
test("três loops originais longos, distintos, sem clipping nem costura abrupta",()=>{
 const vistos=new Set<string>();
 for(const nome of ["hub","combate","chefe"]){
  const b=pcm(nome);assert.ok(b.length/(2*TAXA_AUDIO_WILDDRAW)>50);assert.equal(b.readInt16LE(0),0);assert.equal(b.readInt16LE(b.length-2),0);
  let pico=0,soma=0;for(let i=0;i<b.length;i+=2){const x=b.readInt16LE(i);pico=Math.max(pico,Math.abs(x));soma+=x*x;}
  assert.ok(pico>5000&&pico<24576);assert.ok(Math.sqrt(soma/(b.length/2))>1000);vistos.add(hash(b));
 }
 assert.equal(vistos.size,3);assert.equal(trilhaDaPartidaWilddraw(false),"combate");assert.equal(trilhaDaPartidaWilddraw(true),"chefe");
});
test("sprite PCM: todas as 14 armas, 100 talentos, 220 criaturas, 20 projéteis e eventos têm cue própria",()=>{
 const b=pcm("efeitos"),vistos=new Set<string>();let fim=0;
 for(const [chave,[a,n]] of Object.entries(CUES_AUDIO_WILDDRAW)){
  assert.ok(a>=fim&&n>300&&a+n<=b.length/2,chave);fim=a+n;
  const clip=b.subarray(a*2,(a+n)*2);assert.equal(clip.readInt16LE(0),0);
  let max=0;for(let i=0;i<clip.length;i+=2)max=Math.max(max,Math.abs(clip.readInt16LE(i)));
  assert.ok(max>5000&&max<20000,chave);vistos.add(hash(clip));
 }
 assert.equal(vistos.size,Object.keys(CUES_AUDIO_WILDDRAW).length);
 for(const arma of Object.keys(ARMAS_FANTASIA_WILDDRAW))assert.equal(cueArmaWilddraw(arma),"arma:"+arma);
 for(const talento of CARTAS_LIMIAR)assert.equal(cueTalentoWilddraw(talento.id),"talento:"+talento.id);
 for(const bio of BIOMAS_JOGAVEIS){
  assert.equal(cueProjetilWilddraw(bio),"projetil:"+bio);
  for(const [classe,n] of classes)for(let i=0;i<n;i++)assert.equal(cueMobWilddraw(bio,classe,i),"mob:"+bio+":"+classe+":"+i);
 }
 assert.equal(cueArmaWilddraw("../"),"arma:arco");assert.equal(cueTalentoWilddraw("unknown"),"magia");assert.equal(cueMobWilddraw("unknown"),"abate");assert.equal(cueElementoWilddraw("raio"),"raio");
});
