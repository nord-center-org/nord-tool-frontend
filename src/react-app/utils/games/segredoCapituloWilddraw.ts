export { type TipoSegredoWilddraw, type SegredoCapituloWilddraw } from "./contratosSegredoCapituloWilddraw.ts";
import { type TipoSegredoWilddraw, type SegredoCapituloWilddraw } from "./contratosSegredoCapituloWilddraw.ts";
import type {EstadoLimiar,Ponto} from "./tiposEstadoLimiarWilddraw.ts";
import {mapaDaPartidaWilddraw} from "../../components/games/jogos/limiar/mapaPartidaWilddraw.ts";
import {pontoSeguroPerigosWilddraw} from "./perigosCapituloWilddraw.ts";
import {ehBiomaWilddraw} from "../../components/games/jogos/limiar/catalogoBiomasWilddraw.ts";


type ElementoSegredo="brasa"|"gelo"|"faísca"|"névoa";
export type PerfilSegredoWilddraw={nome:string;pista:string;elemento:ElementoSegredo;cor:string;material:string};
const p=(nome:string,pista:string,elemento:ElementoSegredo,cor:string,material:string):PerfilSegredoWilddraw=>({nome,pista,elemento,cor,material});
export const PERFIS_SEGREDO_WILDDRAW:Record<string,PerfilSegredoWilddraw>={
 jardim:p("Memória das raízes","Antes da ruptura, as raízes do jardim abraçavam o primeiro portal. Uma delas ainda sussurra o nome do guardião.","névoa","#c6f8a5","#7d6140"),
 geada:p("Carta sob o gelo","A mensageira da Aurora congelou a carta antes que a corrupção chegasse ao portão.","gelo","#b7f3ff","#6a99ad"),
 eclipse:p("O mapa sem estrelas","O observatório registrou uma estrela ausente na noite em que os portais se romperam.","faísca","#d8b1ff","#69537e"),
 "brejo-sinos":p("Última badalada","O sino menor tocou sozinho. O barqueiro carregou os sobreviventes para a outra margem.","névoa","#e4ef9e","#8a6a3d"),
 "costa-afundada":p("Diário da nau perdida","A tripulação viu a passagem brilhar por baixo da água e amarrou a âncora à muralha antes da tempestade.","faísca","#9ef7e8","#507b79"),
 "mina-ambar":p("Vestígio fossilizado","O âmbar guardou um lampejo da criatura antes da corrupção. Ela procurava outra saída.","brasa","#ffd487","#aa7131"),
 "desfiladeiro-sal":p("Inscrição da miragem","As caravanas deixaram um aviso: o sal desenha a direção do portal quando o gelo o toca.","gelo","#fff1cd","#b7af93"),
 "forja-submersa":p("Registro da caldeira","A mestre-ferreira desligou uma caldeira para manter aberto o caminho dos refugiados.","brasa","#ffc47d","#a35d39"),
 "picos-vidro":p("Fragmento do céu","O vidro dos picos preserva o reflexo de um mundo que ainda não se rompeu.","gelo","#d1f9ff","#729eb9"),
 "deserto-cinza":p("Cinzas do mensageiro","O viajante enterrou uma carta embaixo do altar para que as brasas não apagassem o aviso.","brasa","#ffc195","#83706a"),
 "falesias-cobre":p("Anotação do trovão","Os antigos condutores ainda repetem o sinal que chamava os guardiões de volta.","faísca","#bffaf0","#a67252"),
 "biblioteca-viva":p("Página arrancada","Alguém retirou a página que descrevia como fechar os portais; a margem ainda revela seu autor.","névoa","#ffe5b3","#92734c"),
 "campo-esporos":p("Sementes de memória","Os esporos guardaram os passos de um aliado que prometeu retornar quando a névoa cessasse.","névoa","#e1ffac","#826694"),
 "bosque-invertido":p("Ramo do outro lado","As árvores cresceram de cabeça para baixo após o último guardião atravessar a fissura.","névoa","#c6e9a3","#7b5e88"),
 "bastilha-trovao":p("Ordem interrompida","A última ordem da bastilha pede que o guerreiro proteja a passagem, não o trono.","faísca","#b7dfff","#6382a4"),
 "recife-madreperola":p("Concha da primeira maré","Quando escutada de perto, a concha guarda o canto de quem viveu antes dos portais.","gelo","#fae3ed","#ba8aa1"),
 "salao-espelhos":p("Rosto sem reflexo","Um espelho permaneceu inteiro porque seu guardião o virou para o chão antes da ruptura.","faísca","#d8f6ff","#9ca9ba"),
 "pomar-celeste":p("Promessa do pomar","A última semente foi entregue a uma aliada que conhecia o caminho para outro mundo.","névoa","#ffe1a0","#8f7344"),
 "vale-ossadas":p("Juramento nas vértebras","Os restos dos guardiões foram alinhados rumo a uma porta que não deveria ser reaberta.","brasa","#e5d5a8","#afa58e"),
 "cratera-rubra":p("Marca da primeira chama","Sob a obsidiana permanece o juramento de quem acendeu o fogo para guiar os perdidos.","brasa","#ffb07d","#754d45"),
};

const dist=(a:Ponto,b:Ponto)=>Math.hypot(a.x-b.x,a.y-b.y);
const tipoValido=(v:unknown):v is TipoSegredoWilddraw=>v==="bau"||v==="pista"||v==="passagem";
const idValido=(v:unknown)=>Number.isInteger(v)&&Number(v)>=0&&Number(v)<=7;
const pontoValido=(v:unknown):v is Ponto=>!!v&&typeof v==="object"&&"x"in v&&"y"in v&&typeof v.x==="number"&&typeof v.y==="number"&&Number.isFinite(v.x)&&Number.isFinite(v.y)&&v.x>=0&&v.x<=28&&v.y>=0&&v.y<=18;
export function validarChaveSegredoWilddraw(v:unknown):boolean{if(v===undefined)return true;if(typeof v!=="string")return false;const [b,s,...r]=v.split(":");return !r.length&&ehBiomaWilddraw(b)&&/^\d+$/.test(s)&&Number(s)<=0xffffffff;}
export function validarSegredoCapituloWilddraw(v:unknown):boolean{if(v===undefined)return true;if(!pontoValido(v))return false;const s=v as SegredoCapituloWilddraw;const [bioma,seed,...resto]=typeof s.chave==="string"?s.chave.split(":"):[];return !resto.length&&ehBiomaWilddraw(bioma)&&/^\d+$/.test(seed)&&Number(seed)<=0xffffffff&&tipoValido(s.tipo)&&typeof s.revelado==="boolean"&&typeof s.aberto==="boolean"&&(!s.aberto||s.revelado&&idValido(s.abertoPor))&&(s.aberto||s.abertoPor===undefined)&&Number.isInteger(s.progresso)&&s.progresso>=0&&s.progresso<=60&&(s.ator===undefined||idValido(s.ator))&&(s.tipo==="passagem"?pontoValido(s.destino)&&dist(s,s.destino)>4:s.destino===undefined);}
export function garantirSegredoCapituloWilddraw(e:EstadoLimiar){
 if(!e.combateV3||e.modo!=="expedicao"||e.tituloEvento||!e.campoWilddraw||!e.objetivosCapituloV1){delete e.segredoCapituloV1;delete e.segredoSemPontoV1;return;}
 const mapa=mapaDaPartidaWilddraw(e),c=mapa?.campo;if(!mapa||!c||!PERFIS_SEGREDO_WILDDRAW[e.bioma])return;
 const chave=e.bioma+":"+c.semente;
 if(e.segredoCapituloV1?.chave===chave||e.segredoSemPontoV1===chave)return;
 const acaso=c.acaso,livres=mapa.pontos.filter(q=>q.x>1.8&&q.x<26.2&&q.y>1.8&&q.y<16.2&&dist(q,mapa.centro)>4.5&&c.classe(q.x,q.y)==="terra"&&mapa.anda(q.x,q.y,.55)&&!e.jogadores.some(j=>dist(q,j)<3)&&!e.barreiras.some(b=>b.tipo==="pedra"&&dist(q,b)<b.r+.85)&&!(e.objetivoCapitulo?.alvos??[]).some(a=>dist(q,a)<a.raio+1.6)&&pontoSeguroPerigosWilddraw(e.perigosCapitulo,q)&&!(e.objetosBiomaV1?.objetos??[]).some(o=>dist(q,o)<2.3));
 if(!livres.length){delete e.segredoCapituloV1;e.segredoSemPontoV1=chave;return;}
 const q=livres[Math.floor(acaso(87511)*livres.length)],tipo:TipoSegredoWilddraw=["bau","pista","passagem"][Math.floor(acaso(87512)*3)] as TipoSegredoWilddraw;
 const saidas=tipo==="passagem"?livres.filter(a=>dist(a,q)>6):[],destino=saidas.length?saidas[Math.floor(acaso(87513)*saidas.length)]:undefined;
 e.segredoCapituloV1={...q,chave,tipo:tipo==="passagem"&&!destino?"pista":tipo,...(destino?{destino:{...destino}}:{}),revelado:false,aberto:false,progresso:0};delete e.segredoSemPontoV1;
}
export function avancarSegredoCapituloWilddraw(e:EstadoLimiar){
 const s=e.segredoCapituloV1,p=PERFIS_SEGREDO_WILDDRAW[e.bioma];if(!s||!p||s.aberto||e.fase!=="batalha"||Object.keys(e.ofertas).length)return;
 if(e.jogadores.some(j=>!j.bot&&j.hp>0&&dist(s,j)<1.65))s.revelado=true;
 if(!s.revelado)return;
 const j=e.jogadores.find(j=>!j.bot&&j.hp>0&&!j.estáAndando&&dist(s,j)<.75&&(s.tipo!=="passagem"||j.infusões.includes(p.elemento)));
 if(!j){s.progresso=0;delete s.ator;return;}if(s.ator!==j.id){s.progresso=0;s.ator=j.id;}
 s.progresso++;if(s.progresso<60)return;
 s.aberto=true;s.abertoPor=j.id;return {segredo:s,ator:j.id,perfil:p,premio:e.capituloReplay?0:s.tipo==="bau"?15:s.tipo==="passagem"?8:5};
}
export function instrucaoSegredoCapituloWilddraw(e:EstadoLimiar,j:Ponto|undefined){
 const s=e.segredoCapituloV1,p=PERFIS_SEGREDO_WILDDRAW[e.bioma];if(!s||!p||s.aberto||!j||dist(s,j)>1.9)return "";
 if(!s.revelado)return "Há um brilho escondido por perto";
 return s.tipo==="passagem"?"Runa oculta · requer "+p.elemento+" · pare por 1s":s.tipo==="bau"?"Baú oculto · pare por 1s":"Inscrição antiga · pare por 1s";
}
