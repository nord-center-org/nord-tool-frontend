import type {BiomaLimiar} from "./catalogoBiomasWilddraw.ts";

type Motivo={nome:string;cor:string;traco:string;dx:number;dy:number;segundos:number};
/** Motivos pequenos, originais e específicos da fauna/material de cada mundo.
 * Coordenadas distribuídas apenas nas margens do palco, sem cobrir a maquete. */
export const ATMOSFERAS_HUB_WILDDRAW:Record<BiomaLimiar,Motivo>={
 jardim:{nome:"folhas ao vento",cor:"#ccdfa2",traco:"M3 18Q2 5 19 2Q18 17 3 18M3 18 14 7",dx:19,dy:15,segundos:11},
 geada:{nome:"cristais de geada",cor:"#d9f6ff",traco:"M10 1V19M2 5l16 10M2 15 18 5M6 3l4 3 4-3M6 17l4-3 4 3",dx:6,dy:22,segundos:13},
 eclipse:{nome:"fragmentos de penumbra",cor:"#cdb8ed",traco:"M13 1a9 9 0 1 0 6 15A9 9 0 0 1 13 1Z",dx:-10,dy:-12,segundos:15},
 "brejo-sinos":{nome:"vaga-lumes do brejo",cor:"#e4e6a4",traco:"M10 6v8M6 10h8M4 4l3 3M16 4l-3 3M4 16l3-3M16 16l-3-3",dx:9,dy:-12,segundos:8},
 "costa-afundada":{nome:"espuma das marés",cor:"#d4f2ec",traco:"M1 9q4-5 9 0t9 0M1 15q4-5 9 0t9 0",dx:21,dy:4,segundos:12},
 "mina-ambar":{nome:"lascas de âmbar",cor:"#fbd28a",traco:"M10 1 17 7 14 18 5 17 2 7ZM10 1 8 11 14 18M2 7 8 11 17 7",dx:-8,dy:16,segundos:14},
 "desfiladeiro-sal":{nome:"grãos de sal",cor:"#fff0d1",traco:"M2 6l5-3 5 3v6l-5 3-5-3ZM7 3v6l5 3M12 15l4-2 3 3-3 3Z",dx:26,dy:5,segundos:10},
 "forja-submersa":{nome:"vapor da caldeira",cor:"#ebbf8d",traco:"M4 19C-1 13 14 12 8 6S13 0 15 2M12 20q9-5 4-10",dx:6,dy:-25,segundos:9},
 "picos-vidro":{nome:"reflexos prismáticos",cor:"#d6f5ff",traco:"M1 13 9 1 19 13 9 19ZM9 1v18M1 13h18",dx:7,dy:-17,segundos:12},
 "deserto-cinza":{nome:"cinzas em suspensão",cor:"#e6c9ae",traco:"M3 5l5-2M10 11l6-2M6 17l3-2M17 3l2-1",dx:32,dy:8,segundos:10},
 "falesias-cobre":{nome:"faíscas de cobre",cor:"#f0b58c",traco:"M10 1 8 8 16 5 12 12 19 16 9 15 6 19 7 10 1 8Z",dx:13,dy:-20,segundos:7},
 "biblioteca-viva":{nome:"páginas encantadas",cor:"#f0d8ae",traco:"M1 4q5-2 9 2 5-4 9-2v12q-5-2-9 2-5-4-9-2ZM10 6v12M4 8l3 1M13 9l3-1",dx:-12,dy:15,segundos:16},
 "campo-esporos":{nome:"esporos luminosos",cor:"#f2c8ef",traco:"M2 10a5 5 0 1 0 10 0 5 5 0 1 0-10 0M14 3a3 3 0 1 0 6 0 3 3 0 1 0-6 0M13 16h4",dx:8,dy:-21,segundos:13},
 "bosque-invertido":{nome:"sementes ascendentes",cor:"#dbe8bc",traco:"M10 18V7M10 12C-1 12 1 2 6 3l4 4Q15-1 19 3q0 9-9 9",dx:-8,dy:-24,segundos:15},
 "bastilha-trovao":{nome:"carga estática",cor:"#e2e4fd",traco:"M12 1 3 11h6l-1 8 10-12h-7Z",dx:5,dy:-6,segundos:8},
 "recife-madreperola":{nome:"bolhas nacaradas",cor:"#f7e0d5",traco:"M2 11a6 6 0 1 0 12 0 6 6 0 1 0-12 0M5 9q1-3 4-3M14 3a3 3 0 1 0 6 0 3 3 0 1 0-6 0",dx:10,dy:-27,segundos:12},
 "salao-espelhos":{nome:"cintilações do espelho",cor:"#f8dfa7",traco:"M10 0l2 8 8 2-8 2-2 8-2-8-8-2 8-2ZM16 2v5M13 4h6",dx:-4,dy:-8,segundos:9},
 "pomar-celeste":{nome:"pétalas do pomar",cor:"#f6d5c3",traco:"M10 18C-5 9 4 0 10 8 16 0 25 9 10 18ZM10 8v10",dx:18,dy:20,segundos:14},
 "vale-ossadas":{nome:"poeira de osso",cor:"#ead7b2",traco:"M6 6 14 14C20 9 22 17 17 18 16 22 9 20 13 15L5 7C0 12-2 4 3 3 5-1 11 2 6 6Z",dx:28,dy:10,segundos:17},
 "cratera-rubra":{nome:"brasas do basalto",cor:"#ffc98e",traco:"M10 1Q7 8 3 11Q0 17 10 19q10-2 7-8l-3 2Q15 5 10 1ZM10 10l-3 6h6Z",dx:12,dy:-26,segundos:8},
};
export function particulasHubWilddraw(bioma:BiomaLimiar,semente:number){
 const motivo=ATMOSFERAS_HUB_WILDDRAW[bioma],p=Array.from({length:8},(_,i)=>{
  const n=Math.imul((semente>>>0)^((i+1)*0x9e3779b9),0x85ebca6b)>>>0;
  const lado=i%2===0, x=lado?4+n%13:84+n%13,y=15+(n>>>8)%68;
  return {x,y,tamanho:12+(n>>>16)%7,atraso:-((n>>>20)%motivo.segundos),rotacao:(n%41)-20};
 });
 return {motivo,particulas:p};
}
