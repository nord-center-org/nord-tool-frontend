import {PODER_UMBRAL} from "./poderUmbralWilddraw.ts";
import {PODER_TRINDADE,visualPassivoWilddraw} from "./poderTrindadeWilddraw.ts";
import {PODER_QUIETUDE} from "./poderQuietudeWilddraw.ts";
import {PODER_ACORDO} from "./poderAcordoWilddraw.ts";
/** Poses apenas decorativas, em unidades do mundo; dependem do relógio visual, nunca do RNG da partida. */
const TAU=Math.PI*2;
const onda=(t:number)=>.5+.5*Math.sin(t);
const faseId=(id:number)=>((id*0.6180339887498949)%1+1)%1*TAU;
export type ParticulaBrilhoWilddraw={x:number;y:number;z:number;tam:number;op:number;cor:string;giro:number;forma:"faísca"|"gota"|"losango"|"brasa"};
type PeleItem={cor:string;luz:string;halo:string;base:number;raio:number;ritmo:number;forma:ParticulaBrilhoWilddraw["forma"];particulas:number};
const PERFIL_ITEM:Record<string,PeleItem>={
  moeda:{cor:"#e4ac38",luz:"#fff0a4",halo:"#f5c15a",base:.25,raio:.59,ritmo:2.4,forma:"faísca",particulas:3},
  diamante:{cor:"#50d8ef",luz:"#e0ffff",halo:"#77f4fc",base:.29,raio:.69,ritmo:2.05,forma:"losango",particulas:4},
  coração:{cor:"#f16b92",luz:"#ffd3dc",halo:"#ff90a8",base:.22,raio:.53,ritmo:2.8,forma:"gota",particulas:3},
  vida:{cor:"#f16b92",luz:"#ffd3dc",halo:"#ff90a8",base:.22,raio:.53,ritmo:2.8,forma:"gota",particulas:3},
  elixir:{cor:"#57b599",luz:"#d6ffde",halo:"#80edcc",base:.235,raio:.56,ritmo:1.85,forma:"gota",particulas:3},
  xp:{cor:"#aa94f4",luz:"#f3e9ff",halo:"#c6a1fd",base:.22,raio:.51,ritmo:2.75,forma:"faísca",particulas:2},
};
/** Um disco luminoso no chão ancora o item; a silhueta levita sem desaparecer no pico da animação. */
export function poseItemWilddraw(tipo:string,tempo:number,id:number){
  const p=PERFIL_ITEM[tipo]??PERFIL_ITEM.xp, f=faseId(id),t=tempo*p.ritmo+f;
  const pulso=onda(t),altura=.25+.105*pulso;
  const escala=p.base*(1+.13*onda(t*1.2)),brilho=.64+.36*onda(t+1.7);
  const raio=p.raio*(.91+.16*pulso);
  const particulas:ParticulaBrilhoWilddraw[]=Array.from({length:p.particulas},(_,i)=>{
    const ciclo=((tempo*.55+i/p.particulas+(f/TAU))%1+1)%1;
    const a=f+i*TAU/p.particulas+tempo*.72;
    const d=p.raio*(.72+.28*Math.sin(ciclo*Math.PI));
    return {x:Math.cos(a)*d,y:Math.sin(a)*d,z:.08+.67*ciclo,tam:.045+.032*Math.sin(ciclo*Math.PI),op:Math.sin(ciclo*Math.PI)*.9,cor:i===0?p.luz:p.halo,giro:-a+tempo*.4,forma:p.forma};
  });
  return {altura,escala,giro:tempo*(tipo==="moeda"?2.45:1.42)+f,pulso,raio,brilho,cor:p.cor,luz:p.luz,halo:p.halo,particulas};
}
type PeleAura={cor:string;sec:string;forma:ParticulaBrilhoWilddraw["forma"];vel:number;marcas:number;raio:number};
const PERFIL_AURA:Record<string,PeleAura>={
  base:{cor:"#86bca9",sec:"#e1f4da",forma:"faísca",vel:.51,marcas:3,raio:.93},
  quartzo:{cor:"#b1b6f1",sec:"#f8f2ff",forma:"losango",vel:.91,marcas:5,raio:1.09},
  trindade:{cor:"#f3c47c",sec:"#fff6dc",forma:"faísca",vel:1.01,marcas:3,raio:1.12},
  erosao:{cor:"#bf9167",sec:"#eaceab",forma:"brasa",vel:-.72,marcas:4,raio:1.05},
  raiz:{cor:"#74d29a",sec:"#b9fbd0",forma:"gota",vel:.61,marcas:5,raio:1.18},
  umbral:{cor:"#8687d8",sec:"#d5d9ff",forma:"losango",vel:-.88,marcas:5,raio:.98},
  silencio:{cor:"#86b4c8",sec:"#c2ecf6",forma:"gota",vel:-.46,marcas:4,raio:1.16},
  quietude:{cor:"#aebb8d",sec:"#e3f0c9",forma:"losango",vel:.4,marcas:3,raio:1.11},
  acordo:{cor:"#e5a8ce",sec:"#ffe5fa",forma:"faísca",vel:1.13,marcas:4,raio:1.19},
  estase:{cor:"#67d6e6",sec:"#e2ffff",forma:"losango",vel:.35,marcas:5,raio:1.07},
  seda:{cor:"#ccaeef",sec:"#f7d9ff",forma:"gota",vel:1.02,marcas:5,raio:1.15},
  escudo:{cor:"#72ead8",sec:"#d9fff5",forma:"losango",vel:.8,marcas:5,raio:1},
  buff:{cor:"#e5ca73",sec:"#fff4be",forma:"faísca",vel:1.06,marcas:5,raio:1.06},
  debuff:{cor:"#c483de",sec:"#ecd0ff",forma:"losango",vel:-.7,marcas:4,raio:1.13},
  cura:{cor:"#65e69d",sec:"#def8bb",forma:"gota",vel:.75,marcas:4,raio:.96},
  brasa:{cor:"#ff8544",sec:"#ffd79b",forma:"brasa",vel:1.44,marcas:5,raio:1.02},
  faisca:{cor:"#e6cb4c",sec:"#feffcd",forma:"faísca",vel:1.5,marcas:5,raio:1.12},
  gelo:{cor:"#7ccef5",sec:"#e7fbff",forma:"losango",vel:.68,marcas:5,raio:1.01},
  nevoa:{cor:"#a8a5ed",sec:"#d9d7ff",forma:"gota",vel:-.5,marcas:4,raio:1.02},
  esquiva:{cor:"#eef3ea",sec:"#ffecc8",forma:"faísca",vel:1.8,marcas:3,raio:1.08},
  imune:{cor:"#b7e3ff",sec:"#f8ffff",forma:"losango",vel:.95,marcas:4,raio:.94},
};
/** Aro rente ao chão + runas elevadas, sem cobrir o modelo. Cada classe tem paleta e ritmo próprios. */
export function poseAuraWilddraw(tipo:string,tempo:number,id:number,raioBase:number){
  const p=PERFIL_AURA[tipo]??PERFIL_AURA[tipo.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()]??PERFIL_AURA.base, f=faseId(id);
  const giro=tempo*p.vel+f, pulso=onda(tempo*2.25+f);
  const r=Math.max(.35,raioBase)*p.raio,raio=r*(.96+.08*pulso),op=.46+.18*pulso;
  const marcas:ParticulaBrilhoWilddraw[]=Array.from({length:p.marcas},(_,i)=>{
    const a=giro+i*TAU/p.marcas;
    const ondaLocal=onda(tempo*3.1+f+i*1.4);
    return {x:Math.cos(a)*raio,y:Math.sin(a)*raio,z:.09+.27*ondaLocal,tam:.07+.035*ondaLocal,op:.58+.32*ondaLocal,cor:i%2===0?p.sec:p.cor,giro:a+Math.PI/4,forma:p.forma};
  });
  const aneis=[{raio,z:.055,op,cor:p.cor},{raio:raio*(.76+.08*pulso),z:.075,op:op*.66,cor:p.sec}];
  return {raio,op,giro,cor:p.cor,corSecundaria:p.sec,marcas,aneis};
}

/** Limita camadas sobrepostas a duas: estados transitórios antes de acessórios permanentes. */
export function estilosAuraWilddraw(j:{cartas?:readonly string[];visualPassivo?:number;escudo?:number;
  sedaAte?:number;estaseAte?:number;invulnerável?:number;estáAndando?:boolean},passo:number,mod?:{tipo:"buff"|"debuff";ate:number}){
  const v=j.visualPassivo??visualPassivoWilddraw(j.cartas??[]),tipos:string[]=[];
  if(mod&&mod.ate>passo)tipos.push(mod.tipo);
  if((j.estaseAte??0)>passo)tipos.push("estase");
  if((j.sedaAte??0)>passo)tipos.push("seda");
  if((j.escudo??0)>0)tipos.push(v&PODER_UMBRAL?"umbral":"escudo");
  if(v&PODER_TRINDADE)tipos.push("trindade");
  if(v&PODER_QUIETUDE&&!j.estáAndando)tipos.push("quietude");
  if(v&PODER_ACORDO)tipos.push("acordo");
  return tipos.slice(0,2);
}
