import { ACESSORIOS, BARBAS, BOCAS, CABELOS, CORES_CAPACETE, DETALHES, ENFEITES, FORMATOS_OLHOS, FUNCOES, OLHOS, SOBRANCELHAS, TRACOS } from "../../utils/avatar.ts";
import { BATONS_ESTUDIO as BATONS, CORES_CABELO_ESTUDIO as CORES_CABELO, CORES_CALCADO, FUNDOS_ESTUDIO as FUNDOS, PELES_ESTUDIO as PELES, TECIDOS } from "../../utils/avatarEstudio.ts";
import { CALCADOS, CORES_CALCA, CORES_OLHOS, CORTES_ESTUDIO, ESTAMPAS, type AvatarConfigEstudio as AvatarConfig } from "../../utils/avatarEstudio.ts";
import { CORES_INTIMA, CORES_TINTA, INTIMAS_BAIXO, INTIMAS_CIMA, OBJETOS, listaTatuagens } from "../../utils/avatarEstudio.ts";
import { CAMPOS_CORPO, CAMPOS_ROSTO, PALETA_ESTUDIO, PECAS_BAIXO, PECAS_CIMA, ROUPAS_ESTUDIO, type CampoProporcao, type PecaBaixo, type PecaCima } from "../../utils/avatarEstudio.ts";

export const CORES_PELE_BASE={original:"#ae8973",...PELES};
export const CORES_ROUPA_BASE={original:"#6c7473",...PALETA_ESTUDIO};
export const FUNDOS_BASE={original:"#d6d8d5",...FUNDOS};
export const CORTES_BASE=[...CABELOS,...(Object.keys(CORTES_ESTUDIO) as (keyof typeof CORTES_ESTUDIO)[])] as const;
export { CORES_CABELO };
const rosto={tracos:TRACOS,formatoOlhos:FORMATOS_OLHOS,olhos:OLHOS,corOlhos:Object.keys(CORES_OLHOS),sobrancelha:SOBRANCELHAS,
  boca:BOCAS,batom:Object.keys(BATONS),detalhe:DETALHES};
const cabelo={barba:BARBAS,enfeite:ENFEITES};
const roupa={estiloRoupa:ROUPAS_ESTUDIO,pecaCima:[...PECAS_CIMA,"nenhuma"],pecaBaixo:[...PECAS_BAIXO,"nenhuma"],
  intimaCima:INTIMAS_CIMA,intimaBaixo:INTIMAS_BAIXO,corIntima:Object.keys(CORES_INTIMA),corTinta:Object.keys(CORES_TINTA),objeto:OBJETOS,corCalca:Object.keys(CORES_CALCA),estampa:ESTAMPAS,estampaBaixo:ESTAMPAS,calcado:CALCADOS,
  corCalcado:Object.keys(CORES_CALCADO),tecidoCima:TECIDOS,tecidoBaixo:TECIDOS,expressoesVivas:["nao"],
  funcao:Object.keys(FUNCOES),corCapacete:Object.keys(CORES_CAPACETE),acessorio:ACESSORIOS};
const opcoes={...rosto,...cabelo,...roupa};
type Aparencia=Pick<Partial<AvatarConfig>,keyof typeof opcoes|"capacete"|"colete"|"tatuagens">;
export type ConfigBaseAvatar={
  medidas:Partial<Record<CampoProporcao,number>>;
  aparencia:Aparencia;
  pele:keyof typeof CORES_PELE_BASE;
  roupa:keyof typeof CORES_ROUPA_BASE;
  fundo:keyof typeof FUNDOS_BASE;
  cabelo:(typeof CORTES_BASE)[number];
  corCabelo:keyof typeof CORES_CABELO;
};
export const CONFIG_BASE_AVATAR:ConfigBaseAvatar={medidas:{},aparencia:{},pele:"original",roupa:"original",fundo:"original",cabelo:"careca",corCabelo:"castanho"};
const pertence=<T extends object>(obj:T,k:unknown):k is keyof T=>typeof k==="string"&&Object.prototype.hasOwnProperty.call(obj,k);
export function lerConfigBaseAvatar(json:string|null):ConfigBaseAvatar{
  if(!json)return CONFIG_BASE_AVATAR;
  try{
    const c=JSON.parse(json) as Partial<ConfigBaseAvatar>|null;
    if(!c)return CONFIG_BASE_AVATAR;
    const medidas:ConfigBaseAvatar["medidas"]={};
    for(const k of [...CAMPOS_CORPO,...CAMPOS_ROSTO]){
      const v=c.medidas?.[k];
      if(typeof v==="number"&&Number.isFinite(v)&&(v!==50||k==="genero"))medidas[k]=Math.max(0,Math.min(100,Math.round(v)));
    }
    const selecao:Record<string,string|boolean>={};
    for(const [k,lista] of Object.entries(opcoes)){
      const v=c.aparencia?.[k as keyof typeof opcoes];
      if(typeof v==="string"&&(lista as readonly string[]).includes(v))selecao[k]=v;
    }
    if(c.aparencia?.capacete===true)selecao.capacete=true;
    if(c.aparencia?.colete===true)selecao.colete=true;
    const tatuagens=listaTatuagens(typeof c.aparencia?.tatuagens==="string"?c.aparencia.tatuagens:undefined);
    if(tatuagens.length)selecao.tatuagens=tatuagens.join("+");
    return {medidas,aparencia:selecao,
      pele:pertence(CORES_PELE_BASE,c.pele)?c.pele:"original",
      roupa:pertence(CORES_ROUPA_BASE,c.roupa)?c.roupa:"original",
      fundo:pertence(FUNDOS_BASE,c.fundo)?c.fundo:"original",
      cabelo:typeof c.cabelo==="string"&&(CORTES_BASE as readonly string[]).includes(c.cabelo)?c.cabelo:"careca",
      corCabelo:pertence(CORES_CABELO,c.corCabelo)?c.corCabelo:"castanho"};
  }catch{return CONFIG_BASE_AVATAR;}
}
type Travas={rosto:boolean;cabelo:boolean;roupa:boolean};
type Peso<K extends string>=Partial<Record<K,number>>;
/** Gerador previsível (mesma semente, mesmo avatar): usado para as opções geradas. */
export function sementeAvatar(semente:number){
  let a=semente>>>0;
  return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
const PESOS_PELE:Peso<keyof typeof CORES_PELE_BASE>={original:1,p1:.7,p2:1,p3:1,p4:1.1,p5:1.1,p6:1,p7:.9,p8:.7,
  porcelana:.5,rosado:.6,marfim:.7,areiaClara:.8,oliva:.8,mel:.8,bronze:.8,canela:.7,cacau:.7,castanhoEscuro:.6,ebano:.5,azeviche:.4};
const ESCURA=new Set(["p6","p7","p8","canela","cacau","castanhoEscuro","ebano","azeviche"]), CLARA=new Set(["p1","p2","porcelana","rosado","marfim"]);
const CORTES_MASC:Peso<(typeof CORTES_BASE)[number]>={curto:3,lateral:2.4,degrade:2.6,undercut:1.6,raspado:1.6,topete:1.2,cacheado:1.1,afro:.9,ondulado:.9,careca:.5,dreads:.3,moicano:.2,coque:.2};
const CORTES_FEM:Peso<(typeof CORTES_BASE)[number]>={longo:2.4,longoLiso:2,ondasLongas:2,cachosLongos:1.4,chanel:1.4,rabo:1.2,coqueAlto:1,coque:.8,pixie:.7,franja:.8,trancas:.7,afro:.8,cacheado:.9,ondulado:.9};
const ESTILOS:Peso<(typeof ROUPAS_ESTUDIO)[number]>={casual:4,social:2,esportivo:2,funcao:1,obra:1};
const CALCAS:Record<(typeof ROUPAS_ESTUDIO)[number],Peso<keyof typeof CORES_CALCA>>={
  casual:{jeans:5,jeansClaro:1.5,jeansEscuro:1.5,caqui:1.5,bege:.8,preta:1.5,branca:.6,cinza:1,marinho:.8,marrom:.4,terracota:.3},social:{preta:3,cinza:2,caqui:.6,marinho:1.5,bege:.5},
  esportivo:{preta:2,cinza:2,padrao:1},obra:{jeans:3,caqui:2,verdeMilitar:1},funcao:{padrao:3,jeans:1}};
type Estilo=(typeof ROUPAS_ESTUDIO)[number];
const CIMA:Record<Estilo,[Peso<PecaCima>,Peso<PecaCima>]>={ // [masculino, feminino]
  casual:[{camiseta:4,polo:1.5,moletom:1,jaqueta:1,mangaLonga:1},{camiseta:3,regata:1.5,mangaLonga:1,vestido:1.5,jaqueta:.8,moletom:.6}],
  social:[{camisaSocial:4,polo:1},{camisaSocial:3,vestido:1.2,vestidoLongo:.6}],
  esportivo:[{camiseta:2,regata:2,moletom:1},{regata:2,camiseta:1.5,moletom:1}],
  obra:[{camiseta:3,mangaLonga:1,macacao:1.2},{camiseta:3,mangaLonga:1,macacao:1}],
  funcao:[{camiseta:2,polo:1},{camiseta:2,polo:1}]};
const BAIXO:Record<Estilo,[Peso<PecaBaixo>,Peso<PecaBaixo>]>={
  casual:[{jeans:4,calca:1,bermuda:1.5},{jeans:3,saia:1.2,short:1,legging:.8,saiaLonga:.6}],
  social:[{calca:1},{calca:2,saia:1.5,saiaLonga:.7}],
  esportivo:[{bermuda:2,calca:.6},{short:2,legging:1.5,bermuda:.6}],
  obra:[{calca:2,jeans:2},{calca:2,jeans:2}],
  funcao:[{calca:2,jeans:1},{calca:2,jeans:1}]};
const SAPATOS:Record<(typeof ROUPAS_ESTUDIO)[number],Peso<(typeof CALCADOS)[number]>>={
  casual:{tenis:3,casual:2},social:{social:1},esportivo:{tenis:1},obra:{botina:1},funcao:{padrao:2,botina:1}};

/**
 * Monta um avatar coerente, como num criador de personagens: corpo, rosto, cabelo e roupa
 * combinam entre si (proporções correlacionadas, cores de cabelo naturais na maior parte,
 * roupa e calçado do mesmo estilo). As travas mantêm o que a pessoa já escolheu.
 */
export function gerarBaseAvatar(c:ConfigBaseAvatar, travas:Travas, sorte=Math.random):ConfigBaseAvatar{
  const pesar=<K extends string>(pesos:Peso<K>):K=>{
    const lista=Object.entries(pesos) as [K,number][];
    let r=sorte()*lista.reduce((s,[,p])=>s+p,0);
    for(const [k,p] of lista){r-=p;if(r<=0)return k;}
    return lista[lista.length-1][0];
  };
  const chance=(p:number)=>sorte()<p;
  const normal=()=>Math.sqrt(-2*Math.log(1-sorte()))*Math.cos(2*Math.PI*sorte());
  const valor=(media:number,desvio:number)=>Math.round(Math.max(6,Math.min(94,media+desvio*normal())));
  const ap={...c.aparencia}, medidas={...c.medidas};
  const masc=travas.rosto&&ap.tracos?ap.tracos==="masculino":chance(.5);
  const pele=travas.rosto?c.pele:pesar(PESOS_PELE);
  if(!travas.rosto){
    for(const k of CAMPOS_ROSTO)medidas[k]=valor(50,9);
    medidas.mandibula=valor(masc?60:42,8);medidas.queixo=valor(masc?56:46,8);
    medidas.labios=valor(masc?44:57,9);medidas.macas=valor(masc?46:56,9);
    ap.tracos=masc?"masculino":"feminino";
    ap.formatoOlhos=pesar({normal:5,amendoado:2,redondo:1,puxado:1,caido:.7,pequeno:.6,grande:.6});
    ap.olhos="normal";
    ap.corOlhos=pesar<AvatarConfig["corOlhos"]>(ESCURA.has(pele)?{castanho:6,preto:4,mel:.6}:
      CLARA.has(pele)?{castanho:3,azul:2,verde:1.2,azulClaro:1,avela:1,cinza:.6,mel:.6,verdeAgua:.3}:
      {castanho:6,preto:1.5,mel:1.5,avela:1.2,verde:.8,azul:.5,ambar:.4});
    ap.sobrancelha=pesar(masc?{normal:3,grossa:3}:{normal:3,fina:1.5,arqueada:2});
    ap.batom=masc?"nenhum":chance(.32)?pesar<NonNullable<AvatarConfig["batom"]>>({nude:3,rosa:2,vinho:1,vermelho:1,coral:.6,rosaClaro:1,marrom:.6,ameixa:.4,brilho:.8}):"nenhum";
    ap.detalhe=CLARA.has(pele)&&chance(.18)?"sardas":chance(.07)?"pinta":"nenhum";
  }
  if(!travas.roupa){
    // Corpo: mistura de corpos humanos reais. Os eixos são independentes e ficam perto da média.
    medidas.genero=valor(masc?86:14,6);
    medidas.alturaCorpo=valor(50,14);
    medidas.peso=valor(46,13);
    medidas.musculatura=valor(masc?56:44,12);
    medidas.proporcoes=valor(62,12);
    medidas.busto=valor(50,15);
    const estilo=pesar(ESTILOS);
    ap.estiloRoupa=estilo;
    ap.pecaCima=pesar(CIMA[estilo][masc?0:1]);
    ap.pecaBaixo=pesar(BAIXO[estilo][masc?0:1]);
    if(estilo==="obra"&&ap.pecaCima!=="macacao")ap.colete=true;
    ap.estampa=pesar<NonNullable<AvatarConfig["estampa"]>>(estilo==="social"?{lisa:6,riscas:2,xadrez:.4,piedPoule:.5,vichy:.3}:
      estilo==="obra"?{lisa:5,xadrez:2,camuflada:.6}:{lisa:6,listrada:1.2,xadrez:1.4,riscas:.6,camuflada:.4,bolinhas:.6,vichy:.5,floral:masc?.15:.8,
        tieDye:.3,geometrica:.4,listraLarga:.6});
    ap.calcado=pesar(SAPATOS[estilo]);
    ap.corCalcado=chance(.6)?"padrao":pesar(estilo==="social"?{preto:3,marrom:2,caramelo:1}:{branco:3,preto:2,cinza:1,marinho:1,marrom:1,caramelo:.6,vermelho:.4,verde:.3});
    ap.corCalca=pesar(CALCAS[estilo]);
  }
  let cabelo=c.cabelo, corCabelo=c.corCabelo;
  if(!travas.cabelo){
    cabelo=pesar(masc?CORTES_MASC:CORTES_FEM);
    const fantasia=chance(.06);
    corCabelo=fantasia?pesar({azul:1,rosa:1,roxo:1,verde:.6}):
      pesar<keyof typeof CORES_CABELO>(ESCURA.has(pele)?{preto:6,castanho:3.5,chocolate:1.5,grisalho:.4}:
        CLARA.has(pele)?{castanho:3,loiro:2.4,mel:1,ruivo:1,cobre:.6,morangoLoiro:.5,acaju:.8,preto:1,platinado:.5,grisalho:.4}:
        {castanho:5,preto:3,chocolate:1.5,acaju:1,mel:.6,loiro:.8,ruivo:.3,grisalho:.5});
    ap.barba=masc&&chance(.5)?pesar({rala:3,cheia:2,cavanhaque:1.4,bigode:.8,costeleta:.6}):"nenhuma";
    ap.enfeite=!masc&&chance(.28)?pesar({argola:2,perola:2}):"nenhum";
  }
  return {...c,medidas,aparencia:ap,pele,
    roupa:travas.roupa?c.roupa:pesar(Object.fromEntries(Object.keys(CORES_ROUPA_BASE).map(k=>[k,k==="original"||k==="funcao"?.5:1])) as Peso<ConfigBaseAvatar["roupa"]>),
    cabelo,corCabelo};
}

/** Várias opções de uma vez, para escolher a que mais agrada. */
export function gerarOpcoesAvatar(c:ConfigBaseAvatar,travas:Travas,quantidade=6,semente=Date.now()){
  return Array.from({length:quantidade},(_,i)=>gerarBaseAvatar(c,travas,sementeAvatar(semente*31+i*7919)));
}
