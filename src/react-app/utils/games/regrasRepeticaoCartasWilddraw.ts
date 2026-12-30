import {CARTAS_LIMIAR,CARTA_LIMIAR,type Atributos,type CartaLimiar,type Elemento} from "./cartasLimiar.ts";
export type CategoriaRepeticaoCartaWilddraw="única"|"aumento"|"carga"|"familiar"|"órbita"|"cura";
/** Classificação sem inferir pela raridade. Desbloqueios fixos permanecem únicos mesmo
 * quando trazem bônus acessórios ou penalidades. Aumento significa valor/quantidade real. */
const GRUPOS={
 "única":["espelho","erosao","meridiano","constelacao","espectro","trama","vinculo","olho","leque","eclipse","fratura","mare","silencio","solalto","tormenta","fungo","inverno","chuva","escrita","cometa","ramo","limpa","frascos","brasa","raio","veneno","gelo","triagem","dança","frascofuria","tras","trilha","respira","tbrasa","traio","tveneno","tgelo","lpoção","lferido"],
 aumento:["quartzo","trindade","raizfund","bigorna","titã","janela","colibri","coro","tresceu","têmpera","duplo","acordo","sequência","coleciona","imóvel","colado","asa","veloz","brisa","frente","rompe","reflete","dado","ventania","nutre","fonte","recipiente","refúgio","pomos","raçafam","luaalta","golpebaixo","rocha","pulso","seda","sangue","fechadura","sentinela","longa","quina","recolhe","quedaabate","lacerto","labate"],
 carga:["umbral","retorno"],
 familiar:["regente","faroleiro","peteco","pbrasa","praio","pveneno","pgelo"],
 "órbita":["orbprisma","orbconst","obrasa","oraio","oveneno","ogelo","ocura"],
 cura:["orvalho"],
} as const;
export const CATEGORIA_CARTA_WILDDRAW:Readonly<Record<string,CategoriaRepeticaoCartaWilddraw>>=Object.freeze(Object.fromEntries(
 Object.entries(GRUPOS).flatMap(([g,ids])=>ids.map(id=>[id,g as CategoriaRepeticaoCartaWilddraw]))
));
export type EstadoEscolhaCartaWilddraw={
 cartas:readonly string[];a:Atributos;equilibrioLivreV1?:true;hp?:number;teto?:number;revives?:number;escudo?:number;
 infusões?:readonly Elemento[];aumentos?:readonly Elemento[];elixires?:readonly Elemento[];familiares?:readonly unknown[];órbitas?:readonly unknown[];
};
const soma=(p:EstadoEscolhaCartaWilddraw,k:keyof Atributos)=>p.a[k]??0;
const EPS=1e-8;
/** Limites efetivos da simulação. Valores sem limite conhecido não são inventados. */
const LIMITES:Partial<Record<keyof Atributos,number>>={
 passo:1,esquiva:.4,crítico:.95,frente:3,parede:50,ricochete:5,abateDano:.49,abateCura:1,
 meteoroAcerto:1,meteoroAbate:1,lâminaAcerto:1,lâminaAbate:1,potênciaPoção:8.5,familiarRápido:30.5/30,cadência:2.88
};
/** Espiral Curta tem penalidade de alcance; não repetir até ficar sem alcance. */
const MAX_ESCOLHAS:Readonly<Record<string,number>>={colado:2};
const FLAGS_ACESSORIAS=new Set<keyof Atributos>(["chamaGuia","gigante","pequeno","vento","curaChefe"]);
function incrementoUtil(p:EstadoEscolhaCartaWilddraw,k:keyof Atributos,v:number):boolean{
 if(v<=0)return false;
 if(k==="perfurar")return soma(p,"perfurar")+soma(p,"feixe")<9-EPS;
 if(k==="coraçãoDano")return p.equilibrioLivreV1===true||soma(p,"força")<3-EPS;
 if(k==="coraçãoVida")return p.equilibrioLivreV1===true||(p.teto??0)<850;
 if(k==="cura")return p.hp===undefined||p.teto===undefined||p.hp<p.teto;
 if(k==="breve")return true; // duração atinge teto, bônus de dano ao sofrer golpe continua crescendo
 const limite=LIMITES[k];return limite===undefined||soma(p,k)<limite-EPS;
}
/** Verifica a aquisição e a utilidade do próximo nível; não muda estado, sorteio, RNG ou ranking. */
export function cartaElegivelWilddraw(p:EstadoEscolhaCartaWilddraw,c:CartaLimiar):boolean{
 const categoria=CATEGORIA_CARTA_WILDDRAW[c.id];
 if(!categoria)return false;
 const vezes=p.cartas.reduce((n,id)=>n+(id===c.id?1:0),0),m=c.efeito,a=m.a??{};
 if(m.infunde&&p.infusões?.includes(m.infunde))return false; // pode já ter vindo da evolução do elemento
 if(m.aprimora&&p.aumentos?.includes(m.aprimora))return false;
 if(m.poção&&p.elixires?.includes(m.poção))return false;
 if(categoria==="única"){
  if(vezes>0)return false;
  if(c.id==="fratura"&&soma(p,"parede")>=50)return false;
  return true;
 }
 if(categoria==="familiar")return (p.familiares?.length??0)<7;
 if(categoria==="órbita"){const ocupadas=p.órbitas?.length??0;return m.órbita?ocupadas<=10:ocupadas<12;}
 if(categoria==="carga"){
  if(c.id==="umbral")return soma(p,"guarda")<3&&vezes<3;
  // Cada escolha concede uma ressurreição: duas no máximo durante a partida,
  // inclusive se a primeira já tiver sido consumida.
  return (p.revives??0)<2&&vezes<2;
 }
 if(categoria==="cura")return p.hp===undefined||p.teto===undefined||p.hp<p.teto;
 if(vezes>=(MAX_ESCOLHAS[c.id]??Infinity))return false;
 // Alguns efeitos booleanos acompanham um bônus primário. Só mantemos quando
 // ainda existe um aumento útil de verdade; flags numéricas por si não contam.

 return Object.entries(a).some(([chave,v])=>!FLAGS_ACESSORIAS.has(chave as keyof Atributos)&&incrementoUtil(p,chave as keyof Atributos,v));
}
/** Mantém faixa de raridades preferida; somente amplia para baixo quando faltam opções.
 * O fallback nunca recupera carta única usada nem carta saturada. */
export function poolCartasElegiveisWilddraw(p:EstadoEscolhaCartaWilddraw,minimo:number,maximo:number,permitida:(id:string)=>boolean=()=>true):CartaLimiar[]{
 const todas=CARTAS_LIMIAR.filter(c=>c.raro<=maximo&&permitida(c.id)&&cartaElegivelWilddraw(p,c));
 const preferidas=todas.filter(c=>c.raro>=minimo);
 return preferidas.length>=3?preferidas:todas;
}
export function idCartaElegivelWilddraw(p:EstadoEscolhaCartaWilddraw,id:string):boolean{
 const c=CARTA_LIMIAR[id];return !!c&&cartaElegivelWilddraw(p,c);
}

/** Higieniza oferta pendente de save anterior. Preserva as válidas na ordem,
 * escolha atual sempre que possível e não consome nenhum RNG. */
export function sanitizarOfertaCartasWilddraw(p:EstadoEscolhaCartaWilddraw,cartas:readonly string[],indice:number,permitida:(id:string)=>boolean=()=>true){
 const anterior=Number.isInteger(indice)?Math.max(0,Math.min(cartas.length-1,indice)):0;
 const atual=cartas[anterior],limpas:string[]=[];const vistos=new Set<string>();
 for(const id of cartas)if(!vistos.has(id)&&permitida(id)&&idCartaElegivelWilddraw(p,id)){vistos.add(id);limpas.push(id);}
 const conservado=limpas.indexOf(atual),novo=conservado>=0?conservado:Math.max(0,Math.min(limpas.length-1,anterior));
 return {cartas:limpas,indice:novo,alterada:limpas.length!==cartas.length||novo!==indice};
}
