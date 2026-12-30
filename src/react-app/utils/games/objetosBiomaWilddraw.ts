export { type ObjetoBiomaWilddraw, type EstadoObjetosWilddraw } from "./contratosObjetosBiomaWilddraw.ts";
import { type ObjetoBiomaWilddraw, type EstadoObjetosWilddraw } from "./contratosObjetosBiomaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";

type Forma="pedra"|"madeira"|"cristal"|"metal"|"coral"|"osso"|"fungo";
export type EfeitoObjeto="cura"|"escudo"|"frenesi";
type Perfil={urna:string;altar:string;porta:string;forma:Forma;cor:string;luz:string;hp:number;ouro:number;efeito:EfeitoObjeto};
const p=(urna:string,altar:string,porta:string,forma:Forma,cor:string,luz:string,hp:number,ouro:number,efeito:EfeitoObjeto):Perfil=>({urna,altar,porta,forma,cor,luz,hp,ouro,efeito});
export const perfisObjetosWilddraw:Record<string,Perfil>={
 jardim:p("Vaso das Heras","Fonte do Alento","Arco das Raízes","pedra","#64705a","#baf391",24,5,"cura"),
 geada:p("Cálice de Gelo","Totem da Aurora","Fenda Glacial","cristal","#83b7d9","#defaff",30,6,"escudo"),
 eclipse:p("Relicário Astral","Olho do Eclipse","Espelho Noturno","metal","#554e7a","#c69bff",25,7,"frenesi"),
 "brejo-sinos":p("Cesto de Junco","Sino do Barqueiro","Passagem do Junco","madeira","#795e39","#cde08b",23,5,"cura"),
 "costa-afundada":p("Baú do Naufrágio","Âncora Guardiã","Olho da Maré","metal","#567b78","#90f5dc",32,7,"escudo"),
 "mina-ambar":p("Casulo de Âmbar","Núcleo Fossilizado","Veio Resinoso","cristal","#a87525","#ffdc82",38,8,"frenesi"),
 "desfiladeiro-sal":p("Urna Salina","Pilar da Miragem","Arco de Halita","cristal","#b9aaa0","#fff6d2",22,5,"escudo"),
 "forja-submersa":p("Cofre da Caldeira","Fole Ancestral","Válvula de Vapor","metal","#a35933","#ffc272",42,9,"frenesi"),
 "picos-vidro":p("Prisma Lapidado","Agulha Refletora","Aresta Prismática","cristal","#657fa7","#a7faff",31,6,"escudo"),
 "deserto-cinza":p("Ânfora de Cinza","Braseiro Silente","Arco da Fumaça","pedra","#82726b","#ffba81",27,6,"frenesi"),
 "falesias-cobre":p("Tambor de Cobre","Marco Trovejante","Condutor Antigo","metal","#986744","#a5e8e0",40,8,"escudo"),
 "biblioteca-viva":p("Arca de Pergaminhos","Atril Vivo","Limiar das Páginas","madeira","#8d6742","#ffdc98",21,5,"cura"),
 "campo-esporos":p("Cápsula Micelial","Colônia Benigna","Anel de Esporos","fungo","#846992","#d3f3a9",18,5,"cura"),
 "bosque-invertido":p("Nó de Madeira","Raiz Suspensa","Fenda das Copas","madeira","#74568d","#c1e5a6",29,7,"frenesi"),
 "bastilha-trovao":p("Cofre do Para-raios","Condutor de Guarda","Arco de Faísca","metal","#596a82","#a0dcff",37,8,"escudo"),
 "recife-madreperola":p("Concha Selada","Coral Curativo","Limiar de Nácar","coral","#b47c9a","#ffe1e9",25,6,"cura"),
 "salao-espelhos":p("Caixa Facetada","Espelho Guardião","Porta Refratada","cristal","#8f9eae","#cdf2ff",28,7,"escudo"),
 "pomar-celeste":p("Fruto Encapsulado","Árvore do Néctar","Arco das Flores","madeira","#826e44","#ffdba0",20,5,"cura"),
 "vale-ossadas":p("Ossário Selado","Tótem de Vértebras","Mandíbula Ancestral","osso","#aba087","#ddd4a8",34,8,"frenesi"),
 "cratera-rubra":p("Vaso de Obsidiana","Coração Vulcânico","Fenda de Basalto","pedra","#635459","#ff7453",45,9,"frenesi"),
};
// Cada altar tem receita própria: proporção de cura, cargas de proteção e duração da bênção.
export type BencaoObjetoWilddraw={cura:number;escudo:number;frenesi:number};
export const bencaosObjetosWilddraw:Record<string,BencaoObjetoWilddraw>=Object.fromEntries(Object.entries({
 jardim:[.22,0,0],geada:[0,2,0],eclipse:[0,0,480],"brejo-sinos":[.14,1,0],"costa-afundada":[0,3,0],"mina-ambar":[0,1,300],"desfiladeiro-sal":[.08,2,0],"forja-submersa":[0,0,600],"picos-vidro":[0,2,180],"deserto-cinza":[.06,0,420],"falesias-cobre":[0,3,120],"biblioteca-viva":[.18,0,180],"campo-esporos":[.30,0,0],"bosque-invertido":[.10,0,300],"bastilha-trovao":[0,2,240],"recife-madreperola":[.20,1,0],"salao-espelhos":[0,1,420],"pomar-celeste":[.34,0,0],"vale-ossadas":[.11,1,180],"cratera-rubra":[0,1,480]
}).map(([id,[cura,escudo,frenesi]])=>[id,{cura,escudo,frenesi}]));
export function textoBencaoObjetoWilddraw(b:BencaoObjetoWilddraw){return [b.cura?Math.round(b.cura*100)+"% de vida":"",b.escudo?b.escudo+" escudo(s)":"",b.frenesi?b.frenesi/60+"s de frenesi":""].filter(Boolean).join(" + ");}


const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
export function validarObjetosQuadroWilddraw(v:unknown):boolean{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;
 const s=v as EstadoObjetosWilddraw;if(typeof s.chave!=="string"||!Array.isArray(s.objetos)||s.objetos.length>5)return false;
 const [bioma,seed,...resto]=s.chave.split(":");if(resto.length||!ehBiomaWilddraw(bioma)||!/^\d+$/.test(seed)||Number(seed)>0xffffffff)return false;
 const ids=new Set<number>();
 for(const o of s.objetos){if(!o||!Number.isInteger(o.id)||o.id<0||o.id>4||ids.has(o.id)||!["urna","altar","portal","saida"].includes(o.tipo)||!Number.isFinite(o.x)||!Number.isFinite(o.y)||o.x<0||o.x>28||o.y<0||o.y>18||!Number.isFinite(o.hp)||!Number.isFinite(o.max)||o.max<1||o.max>60||o.hp<0||o.hp>o.max||typeof o.usado!=="boolean"||!Number.isInteger(o.progresso)||o.progresso<0||o.progresso>60||o.ator!==undefined&&(!Number.isInteger(o.ator)||o.ator<0||o.ator>7))return false;ids.add(o.id);}
 return s.objetos.filter(o=>o.tipo==="portal").length===s.objetos.filter(o=>o.tipo==="saida").length&&s.objetos.filter(o=>o.tipo==="portal").length<=1;
}
export function garantirObjetosWilddraw(e:EstadoLimiar){
 if(!e.combateV3||e.sentinela||e.tituloEvento&&!e.cercoInfinito){delete e.objetosBiomaV1;return;}
 const m=mapaDaPartidaWilddraw(e),c=m?.campo,perfil=perfisObjetosWilddraw[e.bioma];if(!m||!c||!perfil)return;
 const chave=e.bioma+":"+c.semente;if(e.objetosBiomaV1?.chave===chave)return;
 const objetos:ObjetoBiomaWilddraw[]=[],acaso=c.acaso;
 const candidatos=m.pontos.filter(q=>q.x>1.5&&q.x<26.5&&q.y>1.5&&q.y<16.5&&dist(q,m.centro)>2.5&&c.classe(q.x,q.y)==="terra"&&m.anda(q.x,q.y,.54)&&!e.barreiras.some(b=>b.tipo==="pedra"&&dist(q,b)<b.r+.85)&&!e.jogadores.some(j=>dist(q,j)<1.8)&&!(e.objetivoCapitulo?.alvos??[]).some(a=>dist(q,a)<a.raio+1.2)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,q));
 function adicionar(tipo:ObjetoBiomaWilddraw["tipo"],id:number,origem?:Ponto){
   const livres=candidatos.filter(q=>objetos.every(o=>dist(q,o)>2.35)&&(!origem||dist(q,origem)>6));if(!livres.length)return;
   const q=livres[Math.floor(acaso(77701+id)*livres.length)],max=tipo==="urna"?perfil.hp:1;
   const o={...q,id,tipo,hp:max,max,usado:false,progresso:0};objetos.push(o);return o;
 }
 adicionar("urna",0);adicionar("urna",1);adicionar("altar",2);
 const portal=adicionar("portal",3);if(portal&&!adicionar("saida",4,portal))objetos.pop();
 e.objetosBiomaV1={chave,objetos};
}
export function urnasAtivasWilddraw(e:EstadoLimiar){return e.objetosBiomaV1?.objetos.filter(o=>o.tipo==="urna"&&!o.usado)??[];}
export function ferirUrnaWilddraw(o:ObjetoBiomaWilddraw,dano:number){if(o.usado||o.tipo!=="urna"||!Number.isFinite(dano)||dano<=0)return false;o.hp=Math.max(0,o.hp-dano);if(o.hp>0)return false;o.usado=true;return true;}
export type InteracaoObjetoWilddraw={objeto:ObjetoBiomaWilddraw;ator:number;destino?:Ponto;efeito?:EfeitoObjeto};
export function avancarInteracoesObjetosWilddraw(e:EstadoLimiar):InteracaoObjetoWilddraw[]{
 const s=e.objetosBiomaV1,perfil=perfisObjetosWilddraw[e.bioma];if(!s||!perfil||e.fase!=="batalha"||Object.keys(e.ofertas).length)return [];
 const saida=s.objetos.find(o=>o.tipo==="saida"),resultados:InteracaoObjetoWilddraw[]=[];
 for(const o of s.objetos){if(o.usado||o.tipo==="urna"||o.tipo==="saida")continue;
   const j=e.jogadores.find(j=>!j.bot&&j.hp>0&&!j.estáAndando&&dist(j,o)<.85);
   if(!j){o.progresso=0;delete o.ator;continue;}if(o.ator!==j.id){o.progresso=0;o.ator=j.id;}
   o.progresso++;if(o.progresso<60)continue;
   o.usado=true;
   if(o.tipo==="portal"&&saida){saida.usado=true;resultados.push({objeto:o,ator:j.id,destino:{x:saida.x,y:saida.y}});}
   else if(o.tipo==="altar")resultados.push({objeto:o,ator:j.id,efeito:perfil.efeito});
 }
 return resultados;
}

export function instrucaoObjetoWilddraw(e:EstadoLimiar,j: Ponto|undefined){
 const perfil=perfisObjetosWilddraw[e.bioma];if(!j||!perfil)return "";
 const alvo=e.objetosBiomaV1?.objetos.find(o=>!o.usado&&o.tipo!=="saida"&&dist(o,j)<1.42);
 if(!alvo)return "";
 return alvo.tipo==="urna"?perfil.urna+" · ataque para abrir":(alvo.tipo==="altar"?perfil.altar+" ("+textoBencaoObjetoWilddraw(bencaosObjetosWilddraw[e.bioma])+")":perfil.porta)+" · pare por 1s";
}
