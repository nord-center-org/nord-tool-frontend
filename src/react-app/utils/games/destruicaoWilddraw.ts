export { type EstruturaDestrutivelWilddraw, type EstadoDestruicaoWilddraw } from "./contratosDestruicaoWilddraw.ts";
import { type EstruturaDestrutivelWilddraw, type EstadoDestruicaoWilddraw } from "./contratosDestruicaoWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import type {Elemento} from "./cartasLimiar.ts";
import {perfisObjetosWilddraw} from "./objetosBiomaWilddraw.ts";
import {perfilArmaWilddraw,type ArmaFantasiaWilddraw} from "../../components/games/jogos/limiar/catalogoArmasFantasiaWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
type Material=typeof perfisObjetosWilddraw[string]["forma"];
type Impacto=ReturnType<typeof perfilArmaWilddraw>["impacto"];
type Matriz=Readonly<Record<Impacto,number>>;
const resistencias:Record<Material,Matriz>={
 pedra:{corte:.55,perfurante:.42,impacto:1.65,magia:1.05},
 madeira:{corte:1.55,perfurante:.72,impacto:1.12,magia:1.10},
 cristal:{corte:.65,perfurante:.54,impacto:1.35,magia:1.32},
 metal:{corte:.66,perfurante:.58,impacto:1.48,magia:1.05},
 coral:{corte:1.22,perfurante:.60,impacto:1.46,magia:1.08},
 osso:{corte:.96,perfurante:.85,impacto:1.55,magia:1.05},
 fungo:{corte:1.45,perfurante:1.12,impacto:.68,magia:1.18}
};
const afinidades:Record<Material,Partial<Record<Elemento,number>>>={
 pedra:{faísca:1.15,gelo:1.24,névoa:.83},madeira:{brasa:1.65,gelo:.85},cristal:{faísca:1.42,gelo:.75},metal:{faísca:1.65,brasa:1.16,névoa:1.35},coral:{gelo:1.35,brasa:.82},osso:{brasa:1.30,faísca:1.15},fungo:{brasa:1.65,gelo:1.10,névoa:.76}
};
export function danoMaterialWilddraw(material:Material,dano:number,arma:ArmaFantasiaWilddraw|undefined,elementos:readonly Elemento[]){
 if(!Number.isFinite(dano)||dano<=0)return 0;
 const impacto:Impacto=arma?perfilArmaWilddraw(arma).impacto:"magia";
 const el=elementos.length?Math.max(...elementos.map(e=>afinidades[material][e]??1)):1;
 return dano*resistencias[material][impacto]*el;
}


export const nomesEstruturasWilddraw:Record<string,string>={
 jardim:"Pilar das raízes",geada:"Maciço de gelo",eclipse:"Obelisco partido","brejo-sinos":"Paliçada de junco","costa-afundada":"Costado de navio","mina-ambar":"Veio fossilizado","desfiladeiro-sal":"Bloco de sal","forja-submersa":"Comporta da caldeira","picos-vidro":"Prisma da passagem","deserto-cinza":"Coluna de cinza","falesias-cobre":"Engrenagem travada","biblioteca-viva":"Estante de raízes","campo-esporos":"Colônia petrificada","bosque-invertido":"Tronco ancestral","bastilha-trovao":"Relé quebradiço","recife-madreperola":"Recife solto","salao-espelhos":"Espelho rachado","pomar-celeste":"Cerceado de galhos","vale-ossadas":"Vértebras entrelaçadas","cratera-rubra":"Agulha de basalto"
};
const d=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
export function validarDestruicaoQuadroWilddraw(v:unknown):boolean{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;const s=v as EstadoDestruicaoWilddraw;
 if(typeof s.chave!=="string")return false;const [bioma,seed,...resto]=s.chave.split(":");if(resto.length||!ehBiomaWilddraw(bioma)||!/^\d+$/.test(seed)||Number(seed)>0xffffffff)return false;
 const o=s.estrutura;if(o===undefined)return true;
 return !!o&&o.id===0&&Number.isFinite(o.x)&&o.x>1&&o.x<27&&Number.isFinite(o.y)&&o.y>1&&o.y<17&&o.r===.49&&Number.isFinite(o.hp)&&Number.isFinite(o.max)&&o.max>=20&&o.max<=80&&o.hp>=0&&o.hp<=o.max&&(o.hp===0?Number.isSafeInteger(o.quebradaEm)&&o.quebradaEm!>=0:o.quebradaEm===undefined);
}
export function garantirDestruicaoWilddraw(e:EstadoLimiar){
 if(!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||e.jogadores.every(j=>!!j.bot)){delete e.destruicaoV1;return;}
 const mapa=mapaDaPartidaWilddraw(e),c=mapa?.campo,perfil=perfisObjetosWilddraw[e.bioma];if(!mapa||!c||!perfil)return;
 const chave=e.bioma+":"+c.semente;if(e.destruicaoV1?.chave===chave)return;
 const livres=mapa.pontos.filter(q=>q.x>2&&q.x<26&&q.y>2&&q.y<16&&d(q,mapa.centro)>3.2&&d(q,mapa.centro)<8.8&&c.classe(q.x,q.y)==="terra"&&mapa.anda(q.x,q.y,1.22)&&!e.barreiras.some(b=>b.tipo==="pedra"&&d(q,b)<b.r+1.4)&&!e.jogadores.some(j=>d(q,j)<2.0)&&!(e.objetivoCapitulo?.alvos??[]).some(a=>d(q,a)<a.raio+2)&&!(e.objetosBiomaV1?.objetos??[]).some(o=>d(q,o)<2.15)&&(!e.segredoCapituloV1||d(q,e.segredoCapituloV1)>2.1&&(!e.segredoCapituloV1.destino||d(q,e.segredoCapituloV1.destino)>2.1))&&(!e.acontecimentoV1||d(q,e.acontecimentoV1)>2.1)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,q));
 // A estrutura pequena tem terreno livre em volta: abre um atalho, nunca a única rota.
 const q=livres[Math.floor(c.acaso(77927)*livres.length)],max=Math.min(80,Math.round(perfil.hp*1.40));
 e.destruicaoV1={chave,...(q?{estrutura:{x:q.x,y:q.y,id:0,r:.49,hp:max,max}}:{})};
}
export function estruturaAtivaWilddraw(e:EstadoLimiar){const o=e.destruicaoV1?.estrutura;return o&&o.hp>0?o:undefined;}
export function obstaculosDestrutiveisWilddraw(e:EstadoLimiar,exceto?:Ponto){
 const o=estruturaAtivaWilddraw(e);return o&&o!==exceto?[...e.barreiras,{x:o.x,y:o.y,r:o.r,tipo:"pedra" as const}]:e.barreiras;
}
export function ferirEstruturaWilddraw(o:EstruturaDestrutivelWilddraw,dano:number,passo:number){
 if(o.hp<=0||!Number.isFinite(dano)||dano<=0)return false;
 o.hp=Math.max(0,o.hp-dano);if(o.hp>0)return false;o.quebradaEm=passo;return true;
}
export function instrucaoDestruicaoWilddraw(e:EstadoLimiar,j:Ponto|undefined){
 const o=estruturaAtivaWilddraw(e);if(!o||!j||d(o,j)>2.3)return "";
 const p=perfisObjetosWilddraw[e.bioma];return nomesEstruturasWilddraw[e.bioma]+" • "+p.forma+" • "+Math.ceil(o.hp)+"/"+o.max+" • ataque para abrir passagem";
}
