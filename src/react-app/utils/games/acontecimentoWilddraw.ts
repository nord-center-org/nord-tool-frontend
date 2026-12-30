import {TICKS_ONDA,type ModificadorOndaWilddraw} from "./combateWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./limiar.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";

export type TipoAcontecimentoWilddraw="fenomeno"|"cacada"|"mercador";
type Fase="latente"|"oferta"|"ativo"|"concluido"|"expirado";
type Perfil={fenomeno:string;cacada:string;mercador:string;cor:string;mov:number;material:string};
const p=(fenomeno:string,cacada:string,mercador:string,cor:string,mov:number,material:string):Perfil=>({fenomeno,cacada,mercador,cor,mov,material});
export const PERFIS_ACONTECIMENTO_WILDDRAW:Record<string,Perfil>={
 jardim:p("Despertar das Heras","Sentinela do Jardim","Herborista peregrina","#c9f6a7",.92,"#7d6747"),
 geada:p("Cristais da Aurora","Vigia da Geada","Mercador de peles","#b5ebff",.87,"#7c9daf"),
 eclipse:p("Alinhamento Astral","Eco da Noite","Cartógrafa estelar","#d6afff",.94,"#6f558f"),
 "brejo-sinos":p("Badalada na Bruma","Guardião do Brejo","Barqueiro itinerante","#d1ed9c",.88,"#8b7044"),
 "costa-afundada":p("Maré Luminosa","Caçador do Naufrágio","Mascate das marés","#9aeedc",.9,"#598882"),
 "mina-ambar":p("Pulso da Resina","Vigia Fossilizado","Lapidária errante","#ffd47f",.93,"#a97438"),
 "desfiladeiro-sal":p("Aura de Halita","Errante das Salinas","Caravana de sal","#ffefb8",.89,"#a79278"),
 "forja-submersa":p("Vapor da Caldeira","Arauto da Forja","Mestre das válvulas","#ffc082",.91,"#a36242"),
 "picos-vidro":p("Refração do Céu","Caçador de Prisma","Mercador de cristais","#bdf7ff",.88,"#739eb8"),
 "deserto-cinza":p("Redemoinho da Cinza","Vigia das Dunas","Comerciante de mantos","#ffbe97",.85,"#807268"),
 "falesias-cobre":p("Vento Condutor","Vigia de Cobre","Ferreiro ambulante","#b7f6dc",.93,"#a47750"),
 "biblioteca-viva":p("Chuva de Páginas","Guardião do Índice","Copista viajante","#ffe3a6",.96,"#8e724d"),
 "campo-esporos":p("Nuvem Micelial","Guardião dos Esporos","Coletora de fungos","#d7f6a1",.86,"#8c7194"),
 "bosque-invertido":p("Inversão das Copas","Caçador das Raízes","Viajante das raízes","#cde9a5",.9,"#795d8e"),
 "bastilha-trovao":p("Campo de Faíscas","Vigia Tempestuoso","Mercador de condutores","#b2dfff",.95,"#687f9d"),
 "recife-madreperola":p("Brisa de Nácar","Caçador do Recife","Coletora de pérolas","#ffe0ef",.94,"#b98aa1"),
 "salao-espelhos":p("Reflexos Errantes","Vigia Refratado","Artífice do espelho","#e0f8ff",.91,"#91a5b5"),
 "pomar-celeste":p("Voo de Pólen","Arauto do Pomar","Mercadora de néctar","#ffe3a1",1.04,"#8e7446"),
 "vale-ossadas":p("Vento das Ossadas","Guardião Sepultado","Arqueóloga errante","#e5d8b9",.88,"#a59a83"),
 "cratera-rubra":p("Sopro da Fumarola","Vigia Rubro","Mercador de obsidiana","#ff9b66",.89,"#845447"),
};
export type AcontecimentoWilddraw=Ponto&{chave:string;tipo:TipoAcontecimentoWilddraw;fase:Fase;inicio:number;expira:number;progresso:number;aceite:number;ator?:number;alvo?:number;alvoVencido?:true;premio:number;onda?:number;limiteOnda?:number};
export const RAIO_ACONTECIMENTO_WILDDRAW=2.05;
const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const int=(v:unknown,min:number,max:number)=>typeof v==="number"&&Number.isSafeInteger(v)&&v>=min&&v<=max;
export function chaveAcontecimentoValidaWilddraw(v:unknown){if(v===undefined)return true;if(typeof v!=="string")return false;const [b,s,...r]=v.split(":");return !r.length&&ehBiomaWilddraw(b)&&/^\d+$/.test(s)&&Number(s)<=0xffffffff;}
export function validarAcontecimentoWilddraw(v:unknown):boolean{
 if(v===undefined)return true;if(!v||typeof v!=="object")return false;const a=v as AcontecimentoWilddraw;
 return typeof a.chave==="string"&&chaveAcontecimentoValidaWilddraw(a.chave)&&["fenomeno","cacada","mercador"].includes(a.tipo)&&["latente","oferta","ativo","concluido","expirado"].includes(a.fase)&&Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=0&&a.x<=28&&a.y>=0&&a.y<=18&&(a.onda===undefined?a.limiteOnda===undefined&&int(a.inicio,600,12000)&&int(a.expira,a.inicio,18000):int(a.onda,4,10)&&int(a.inicio,(a.onda-1)*TICKS_ONDA,(a.onda-1)*TICKS_ONDA+1)&&int(a.limiteOnda,a.inicio+1,a.inicio+2100)&&int(a.expira,a.inicio,a.limiteOnda!)&&(a.premio===0||a.premio===12))&&int(a.progresso,0,180)&&int(a.aceite,0,45)&&int(a.premio,0,24)&&(a.ator===undefined||int(a.ator,0,7))&&(a.fase!=="ativo"&&a.fase!=="concluido"||a.ator!==undefined)&&(a.alvo===undefined||int(a.alvo,0,0x7fffffff))&&(a.alvoVencido===undefined||a.alvoVencido===true);
}
export function sortearAcontecimentoWilddraw(acaso:(i:number)=>number,andar:number,bioma="jardim"){
 const tipos=["fenomeno","cacada","mercador"] as const,hash=[...bioma].reduce((n,c)=>(Math.imul(n,33)^c.charCodeAt(0))>>>0,5381)%8000,sort=(i:number)=>acaso(i+hash);
 const chance=Math.min(.52,.32+.012*Math.max(0,andar-1)),ocorre=sort(90811)<chance;
 const preferido=tipos[hash%3],tipo=sort(90815)<.25?preferido:tipos[Math.floor(sort(90812)*3)];
 return {ocorre,tipo,inicio:60*(Math.max(19,42-Math.min(18,andar))+Math.floor(sort(90813)*32))};
}
type MapaAcontecimento=NonNullable<ReturnType<typeof mapaDaPartidaWilddraw>>;
function pontosLivresAcontecimentoWilddraw(e:EstadoLimiar,m:MapaAcontecimento,c:NonNullable<MapaAcontecimento["campo"]>){
  return m.pontos.filter(q=>q.x>2.4&&q.x<25.6&&q.y>2.4&&q.y<15.6&&m.anda(q.x,q.y,RAIO_ACONTECIMENTO_WILDDRAW+.15)&&c.classe(q.x,q.y)==="terra"&&dist(m.centro,q)>3.8&&!e.jogadores.some(j=>dist(j,q)<3.3)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,q)&&!(e.perigosCapitulo??[]).some(a=>dist(a,q)<a.raio+RAIO_ACONTECIMENTO_WILDDRAW+.4||dist(a.controle,q)<2.6)&&!(e.objetivoCapitulo?.alvos??[]).some(a=>dist(a,q)<a.raio+RAIO_ACONTECIMENTO_WILDDRAW+.4)&&!(e.objetosBiomaV1?.objetos??[]).some(a=>dist(a,q)<2.55)&&(!e.segredoCapituloV1||dist(e.segredoCapituloV1,q)>2.55&&(!e.segredoCapituloV1.destino||dist(e.segredoCapituloV1.destino,q)>2.55)));
}
export function garantirAcontecimentoWilddraw(e:EstadoLimiar){
 if(!e.combateV3||e.modo!=="expedicao"||!e.objetivosCapituloV1||!e.campoWilddraw||e.tituloEvento||!e.jogadores.some(j=>!j.bot)){delete e.acontecimentoV1;delete e.acontecimentoSemPontoV1;return;}
 const m=mapaDaPartidaWilddraw(e),c=m?.campo,p=PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma];if(!m||!c||!p)return;
 const chave=e.bioma+":"+c.semente;if(e.acontecimentoV1?.chave===chave||e.acontecimentoSemPontoV1===chave)return;
 const sorteio=sortearAcontecimentoWilddraw(c.acaso,e.andar,e.bioma);if(!sorteio.ocorre){delete e.acontecimentoV1;e.acontecimentoSemPontoV1=chave;return;}
 const livres=pontosLivresAcontecimentoWilddraw(e,m,c);
 if(!livres.length){delete e.acontecimentoV1;e.acontecimentoSemPontoV1=chave;return;}
 const q=livres[Math.floor(c.acaso(90814)*livres.length)];e.acontecimentoV1={...q,chave,tipo:sorteio.tipo,fase:"latente",inicio:sorteio.inicio,expira:sorteio.inicio+1200,progresso:0,aceite:0,premio:e.capituloReplay?0:Math.min(24,10+Math.floor(e.andar/2)+(sorteio.tipo==="cacada"?5:0))};delete e.acontecimentoSemPontoV1;
}
/** One optional later challenge per chapter, on the first eligible actual wave
 * modifier. Early regional events retain their own RNG and timing. */
export function oferecerDesafioOndaWilddraw(e:EstadoLimiar,mod:ModificadorOndaWilddraw){
 if(!e.desafioOndaV1||!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||!e.objetivosCapituloV1||!e.campoWilddraw||e.fase!=="batalha"||!e.jogadores.some(j=>!j.bot&&j.hp>0))return;
 const t=e.tempoCapitulo??0,onda=e.onda??0;if(onda<4||onda>10||t!==(onda-1)*TICKS_ONDA||mod.ate<=e.passo)return;
 const m=mapaDaPartidaWilddraw(e),c=m?.campo;if(!m||!c)return;const chave=e.bioma+":"+c.semente;
 if(e.acontecimentoOndaV1===chave||e.acontecimentoV1&&["latente","oferta","ativo"].includes(e.acontecimentoV1.fase))return;
 const vivos=e.jogadores.filter(j=>!j.bot&&j.hp>0),livres=pontosLivresAcontecimentoWilddraw(e,m,c).filter(q=>vivos.some(j=>dist(j,q)<=8));
 if(!livres.length)return;const q=livres[Math.floor(c.acaso(90830+onda)*livres.length)],limiteOnda=t+Math.min(2100,mod.ate-e.passo);
 const tipo=mod.tipo==="buff"?"cacada":"fenomeno";
 e.acontecimentoV1={...q,chave,tipo,fase:"latente",inicio:t,expira:Math.min(t+900,limiteOnda),progresso:0,aceite:0,premio:e.capituloReplay?0:12,onda,limiteOnda};
 e.acontecimentoOndaV1=chave;delete e.acontecimentoSemPontoV1;
}
export type AcaoAcontecimentoWilddraw={tipo:"aviso"|"aceito"|"invocar"|"premio"|"expirou";evento:AcontecimentoWilddraw};
export function avancarAcontecimentoWilddraw(e:EstadoLimiar):AcaoAcontecimentoWilddraw|undefined{
 const a=e.acontecimentoV1,t=e.tempoCapitulo??0;if(!a||e.fase!=="batalha"||Object.keys(e.ofertas).length||a.fase==="expirado"||a.fase==="concluido")return;
 if(a.fase==="latente"){if(t<a.inicio)return;a.fase="oferta";return {tipo:"aviso",evento:a};}
 if(t>=a.expira){a.fase="expirado";return {tipo:"expirou",evento:a};}
 if(a.fase==="oferta"){
   const j=e.jogadores.find(j=>!j.bot&&j.hp>0&&!j.estáAndando&&dist(j,a)<.95);
   if(!j){a.aceite=0;delete a.ator;return;}if(a.ator!==j.id){a.aceite=0;a.ator=j.id;}
   a.aceite++;if(a.aceite<45)return;
   a.fase="ativo";a.expira=Math.min(a.limiteOnda??Infinity,t+(a.tipo==="cacada"?2400:1200));return {tipo:a.tipo==="cacada"?"invocar":"aceito",evento:a};
 }
 const j=e.jogadores.find(j=>j.id===a.ator&&!j.bot&&j.hp>0);if(!j)return;
 if(a.tipo==="cacada"){
   if(a.alvo===undefined)return {tipo:"invocar",evento:a};
   if(!a.alvoVencido)return;
 }else{
   if(dist(j,a)<=RAIO_ACONTECIMENTO_WILDDRAW&&(a.tipo!=="mercador"||!e.monstros.some(m=>m.vida>0&&dist(m,a)<1.4)))a.progresso=Math.min(180,a.progresso+1);
   if(a.progresso<180)return;
 }
 a.fase="concluido";return {tipo:"premio",evento:a};
}
export function fatorAcontecimentoWilddraw(e:EstadoLimiar,p:Ponto){const a=e.acontecimentoV1;return a?.fase==="ativo"&&a.tipo==="fenomeno"&&dist(p,a)<=RAIO_ACONTECIMENTO_WILDDRAW?(PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma]?.mov??1):1;}
export function textoAcontecimentoWilddraw(e:EstadoLimiar,j:Ponto|undefined){
 const a=e.acontecimentoV1,p=PERFIS_ACONTECIMENTO_WILDDRAW[e.bioma];if(!a||!p||a.fase==="latente"||a.fase==="expirado"||a.fase==="concluido")return;
 const nome=(a.onda===undefined?"":"Desafio da onda · ")+p[a.tipo],restante=Math.max(0,Math.ceil((a.expira-(e.tempoCapitulo??0))/60));
 const perto=j&&dist(j,a)<1.45;const tarefa=a.fase==="oferta"?(perto?"pare para aceitar":"opcional · aproxime-se"):a.tipo==="cacada"?"derrote a elite":a.tipo==="mercador"?"proteja o viajante":"permaneça no fenômeno";
 return {nome,texto:nome+" · "+tarefa+(a.onda!==undefined&&a.premio?` · +${a.premio} ouro`:"")+" · "+(a.fase==="ativo"&&a.tipo!=="cacada"?Math.floor(a.progresso/180*100)+"% · ":"")+restante+"s",cor:p.cor,restante};
}
