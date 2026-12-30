import {BIOMAS_WILDDRAW,type BiomaLimiar} from "./catalogoBiomasWilddraw.ts";
export type FamiliaTorre="jardim"|"gelo"|"monolito"|"madeira"|"maritima"|"mineral"|"metal"|"fungo"|"osso"|"lava";
type EstiloTorre={familia:FamiliaTorre;pedra:string;aresta:string;metal:string;madeira:string;marca:string;nome:string};
/** A mesma arquitetura funcional recebe materiais e detalhes de cada território. */
const estilos:Record<BiomaLimiar,EstiloTorre>={
 jardim:{familia:"jardim",pedra:"#8e9474",aresta:"#bbb092",metal:"#56634e",madeira:"#68513c",marca:"#90af62",nome:"Cantaria coberta de musgo"},
 geada:{familia:"gelo",pedra:"#a9c7d2",aresta:"#d6ebef",metal:"#527a90",madeira:"#637e85",marca:"#a7eaff",nome:"Vitrais de geada"},
 eclipse:{familia:"monolito",pedra:"#5b516f",aresta:"#827294",metal:"#4a3e60",madeira:"#554257",marca:"#c28cff",nome:"Monólitos de penumbra"},
 "brejo-sinos":{familia:"madeira",pedra:"#657c58",aresta:"#aeb28a",metal:"#95864a",madeira:"#6e5032",marca:"#b4ca75",nome:"Torre de estacas e sinetas"},
 "costa-afundada":{familia:"maritima",pedra:"#819897",aresta:"#bab8a0",metal:"#637e79",madeira:"#66503c",marca:"#78c2bc",nome:"Farol de cais"},
 "mina-ambar":{familia:"mineral",pedra:"#92735a",aresta:"#bd976c",metal:"#735c3f",madeira:"#5b4129",marca:"#edb85d",nome:"Pilares de minério âmbar"},
 "desfiladeiro-sal":{familia:"mineral",pedra:"#c1b6a4",aresta:"#e4dac9",metal:"#8a796a",madeira:"#726256",marca:"#f8ebcd",nome:"Cantaria e cristais de sal"},
 "forja-submersa":{familia:"metal",pedra:"#526e70",aresta:"#a07b54",metal:"#997a4e",madeira:"#4d5754",marca:"#f4ad68",nome:"Couraça de caldeira"},
 "picos-vidro":{familia:"gelo",pedra:"#91aabc",aresta:"#c2d6df",metal:"#6d879e",madeira:"#58697b",marca:"#b4f1ff",nome:"Contrafortes de vidro"},
 "deserto-cinza":{familia:"monolito",pedra:"#8c8074",aresta:"#c3af91",metal:"#755d4a",madeira:"#7e5940",marca:"#edbb82",nome:"Torre de adobe antigo"},
 "falesias-cobre":{familia:"metal",pedra:"#94796c",aresta:"#c1a17e",metal:"#ca8654",madeira:"#655046",marca:"#8dd3b9",nome:"Treliças de cobre"},
 "biblioteca-viva":{familia:"madeira",pedra:"#827263",aresta:"#cfb692",metal:"#ac8a57",madeira:"#775138",marca:"#dbc67b",nome:"Torre de cedro e ferragens"},
 "campo-esporos":{familia:"fungo",pedra:"#93819e",aresta:"#c8afc0",metal:"#65536f",madeira:"#7b668c",marca:"#e7a9de",nome:"Lamélas e micélio"},
 "bosque-invertido":{familia:"jardim",pedra:"#768777",aresta:"#b4c09c",metal:"#5d7664",madeira:"#68815a",marca:"#a7d581",nome:"Raízes entre as vigas"},
 "bastilha-trovao":{familia:"metal",pedra:"#636c89",aresta:"#a2a9c2",metal:"#687faa",madeira:"#484f63",marca:"#c1d6ff",nome:"Ferro e condutores"},
 "recife-madreperola":{familia:"maritima",pedra:"#9ebbb8",aresta:"#eddacf",metal:"#779e9a",madeira:"#866f69",marca:"#f8c7c6",nome:"Nácar e corais"},
 "salao-espelhos":{familia:"monolito",pedra:"#8c8994",aresta:"#e6d2a6",metal:"#bb985f",madeira:"#6b5371",marca:"#eddcae",nome:"Mármore e dourado"},
 "pomar-celeste":{familia:"jardim",pedra:"#9aa67b",aresta:"#c6c29a",metal:"#789372",madeira:"#7f613f",marca:"#d8e88c",nome:"Vigas de pomar"},
 "vale-ossadas":{familia:"osso",pedra:"#b09b80",aresta:"#e0c8a6",metal:"#797260",madeira:"#8a6b49",marca:"#ead5b0",nome:"Contrafortes ósseos"},
 "cratera-rubra":{familia:"lava",pedra:"#443b40",aresta:"#75503d",metal:"#9f533a",madeira:"#593a32",marca:"#ff8b48",nome:"Basalto e veios incandescentes"},
};
export function estiloTorreSentinelaWilddraw(id:BiomaLimiar){return estilos[id]??estilos.jardim;}
export const estilosTorreSentinelaWilddraw=BIOMAS_WILDDRAW.map(b=>({id:b.id,...estilos[b.id]}));
