import type { MonstroLimiar } from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import type { BiomaBestiario } from "./catalogosBestiario.ts";
import { fichaDaPartida } from "./identidadeMobWilddraw.ts";

export type FormaProjetilMobWilddraw="orb"|"shard"|"disk"|"ring"|"needle"|"ribbon"|"block"|"petal";
type MovimentoProjetil="espiral"|"onda"|"pulso"|"orbita"|"cintila"|"estilha"|"cometa"|"eco"|"folha";
type Linha=[especie:string,nome:string,corpo:FormaProjetilMobWilddraw,ornamento:FormaProjetilMobWilddraw,rastro:FormaProjetilMobWilddraw,cor:string,luz:string,sombra:string,movimento:MovimentoProjetil,comprimento:number,largura:number,ritmo:number];
type PerfilProjetil={codigo:number;bioma:BiomaBestiario;especie:string;nome:string;corpo:FormaProjetilMobWilddraw;ornamento:FormaProjetilMobWilddraw;rastro:FormaProjetilMobWilddraw;cor:string;luz:string;sombra:string;movimento:MovimentoProjetil;comprimento:number;largura:number;ritmo:number};

/** Os quatro emissores reais de cada bioma: distância, suporte, subchefe e chefe.
 * IDs numéricos de 1 a 80 são o catálogo de rede; a ordem abaixo é contratual. */
const CATALOGO:readonly (readonly [BiomaBestiario,readonly Linha[]])[]=[
 ["jardim",[
  ["mariposa","Esporo de asas","orb","petal","orb","#c9db85","#ffffce","#66732e","folha",1.03,1.10,3.4],
  ["cantor","Runa da raiz","ring","shard","ring","#8fde77","#fcf4b4","#557346","eco",1.18,.84,2.7],
  ["mantis","Foice de quitina","petal","needle","ribbon","#a6c06a","#eff8ad","#57643d","onda",1.62,.72,6.2],
  ["cervo","Coração de âmbar","shard","petal","block","#e7a348","#fff1ac","#875122","orbita",1.52,1.10,3.3],
 ]],
 ["geada",[
  ["olho-bruma","Estilhaço da lente","needle","ring","shard","#8edff5","#f3ffff","#3f87bc","cintila",1.88,.66,5.6],
  ["sino-orvalho","Badalada de gelo","ring","orb","ring","#e6b971","#fffbe4","#7797a5","eco",1.02,1.24,3.2],
  ["serpe-encanada","Tubo criogênico","block","ring","ribbon","#73c1ce","#e3f9ff","#9d613d","espiral",1.67,.78,5.0],
  ["draco-inverno","Lança de vitral","shard","shard","petal","#487bd4","#c2faff","#9dbeef","estilha",1.64,1.16,4.6],
 ]],
 ["eclipse",[
  ["corvo-astrolabio","Pena do astrolábio","needle","disk","petal","#7d64c6","#e0d3ff","#34334e","folha",1.85,.84,5.2],
  ["astronomo-oculto","Eclipse orbital","disk","orb","ring","#826dd7","#f5b677","#39304f","orbita",1.12,1.22,3.4],
  ["esfinge-partida","Lasca da muralha","block","shard","block","#8276b2","#ffdf91","#4d466b","estilha",1.32,1.02,3.8],
  ["rei-anel","Sol negro","ring","disk","ribbon","#b24df4","#f8b66d","#241e37","pulso",1.35,1.29,4.9],
 ]],
 ["brejo-sinos",[
  ["mosca-lamparina","Faísca de lamparina","orb","needle","orb","#efb84e","#fff1ac","#715a1d","cometa",1.04,.93,6.3],
  ["sineira-boia","Eco de cortiça","disk","ring","ring","#d5a283","#ffe4ab","#6b5938","eco",1.22,1.19,2.2],
  ["hidra-juncos","Espinho de junco","needle","petal","ribbon","#98b35d","#dfffa7","#455b3a","espiral",1.70,.71,5.8],
  ["campanario-andante","Badalo de bronze","block","ring","disk","#b87d48","#fbd587","#79502c","pulso",1.33,1.11,2.8],
 ]],
 ["costa-afundada",[
  ["ostra-do-refluxo","Gota de refluxo","orb","needle","ribbon","#55b8d8","#dcfbff","#396fba","onda",1.38,.90,6.0],
  ["medusa-das-boias","Boias luminescentes","orb","ring","orb","#8de3ce","#fff2bb","#387773","orbita",1.08,1.17,4.2],
  ["caranguejo-da-mare","Tenaz de destroços","petal","block","block","#e68d73","#ffe6bb","#754d46","estilha",1.28,1.10,4.4],
  ["rainha-do-naufragio","Âncora do naufrágio","shard","block","ribbon","#458c92","#adefe5","#43515a","cometa",1.82,.89,2.9],
 ]],
 ["mina-ambar",[
  ["cuspideira-de-resina","Bólido de resina","orb","disk","orb","#e99f32","#fff5b3","#923f18","cometa",1.22,1.09,5.1],
  ["faroleiro-do-poco","Gaiola de luz","block","ring","needle","#fac365","#fff4c4","#8f6131","cintila",1.18,.86,3.9],
  ["guardiao-do-guincho","Roldana do guincho","disk","block","ribbon","#8e948d","#eeca84","#64452b","espiral",1.28,1.23,4.7],
  ["matriarca-da-resina","Fóssil em âmbar","shard","orb","shard","#ed9134","#ffecae","#88401e","estilha",1.73,1.13,3.5],
 ]],
 ["desfiladeiro-sal",[
  ["trombeta-salina","Corneta de cristais","needle","ring","shard","#ddd2bc","#fff9f0","#a79187","eco",1.74,.66,5.0],
  ["tecelan-dos-ventos","Fita salina","ribbon","petal","ribbon","#c7d7ec","#f2f8ff","#9b91d0","onda",1.62,.75,3.9],
  ["obelisco-peregrino","Chave do arco","block","ring","block","#e1c8ab","#ffffe6","#a89a83","pulso",1.42,.90,3.6],
  ["senhora-das-fendas","Fragmento da coroa","shard","block","shard","#f2dacc","#fdf8f1","#aa847c","estilha",1.45,1.24,4.8],
 ]],
 ["forja-submersa",[
  ["arraia-dos-esguichos","Esguicho pressurizado","needle","ribbon","ring","#69e5e7","#d8ffff","#477d88","onda",1.88,.62,6.6],
  ["vaga-lume-de-caldeira","Ampola de calor","orb","ring","orb","#ff9b50","#fff3d0","#bf5e3c","cintila",1.04,1.07,6.1],
  ["sapo-dos-pistoes","Êmbolo hidráulico","block","disk","ring","#b8c0c5","#eecba4","#835b4b","pulso",1.62,.86,4.0],
  ["hidra-da-caldeira","Brasa da fornalha","orb","shard","shard","#fa714b","#fff2a1","#9a472d","espiral",1.56,1.22,5.4],
 ]],
 ["picos-vidro",[
  ["tres-espelhos","Feixe prismático","needle","shard","shard","#82e5ff","#ffecfc","#79a6ee","cintila",1.88,.71,7.1],
  ["costureira-do-veu","Fio de vidro","ribbon","ring","petal","#b0d0ff","#fff7ff","#bd92e8","onda",1.65,.70,4.7],
  ["ponte-viva","Arco de fragmentos","ring","block","shard","#78a7d4","#e5fcff","#617b9a","eco",1.25,1.15,3.1],
  ["senhor-dos-espigoes","Dardo da cordilheira","shard","needle","shard","#368bd7","#b8faff","#376695","estilha",1.98,.97,4.9],
 ]],
 ["deserto-cinza",[
  ["incensario-errante","Fagulha de incenso","orb","ring","orb","#dfa06e","#ffdba9","#665766","onda",1.14,.99,3.8],
  ["mariposa-do-rescaldo","Olho de rescaldo","petal","disk","petal","#e7bc8e","#ffe9ca","#8e5a4e","folha",1.35,.95,4.9],
  ["moinho-da-fuligem","Vela de fuligem","ribbon","needle","block","#aca19f","#f0d8a6","#4d4244","espiral",1.74,.79,4.5],
  ["torre-que-devora","Dente de portão","block","shard","block","#cf8c69","#ffdcac","#584748","cometa",1.61,1.13,3.0],
 ]],
 ["falesias-cobre",[
  ["vespa-do-cabo","Ferrão de cabo","needle","shard","needle","#d8984b","#fff4b3","#5e6759","cintila",1.92,.67,6.8],
  ["pastora-do-contrapeso","Prumo suspenso","shard","ring","disk","#a7d1ba","#fdf0bd","#8c654c","orbita",1.23,.91,3.2],
  ["aranha-do-guindaste","Gancho do guindaste","petal","ring","ribbon","#b7794d","#f3cb88","#73664e","espiral",1.80,.83,5.2],
  ["tita-do-elevador","Contrapeso de cobre","block","block","shard","#d49e73","#fff4ae","#636d63","pulso",1.44,1.25,3.3],
 ]],
 ["biblioteca-viva",[
  ["corvo-tinteiro","Gota de tinta","orb","needle","orb","#8b82d7","#d8e4ff","#4b4268","cometa",1.34,.88,5.0],
  ["luminaria-margem","Luz do lampião","orb","block","ring","#f2bb62","#fff6cb","#8b6545","cintila",1.05,1.15,3.1],
  ["leao-lombadas","Fólio endurecido","block","petal","block","#a97a59","#e8c38c","#724a37","estilha",1.45,.99,4.2],
  ["serpe-arquivo","Pergaminho enrolado","ribbon","ring","petal","#e4c993","#fff4d1","#aa926d","espiral",1.63,1.04,4.7],
 ]],
 ["campo-esporos",[
  ["vela-estalada","Campânula de esporos","petal","orb","orb","#ad91ca","#f9bff1","#796b9c","pulso",1.21,1.13,4.8],
  ["tambor-do-micelio","Pulso do micélio","disk","ring","ring","#df9ac2","#ffe3e8","#996996","eco",1.12,1.22,3.8],
  ["rinoceronte-dos-aneis","Chifre fúngico","needle","ring","block","#c68fbc","#fff2c1","#846c86","cometa",1.84,.81,4.3],
  ["catedral-ambulante","Coroa de esporos","orb","petal","shard","#a4b98b","#e6ffe8","#b285ac","orbita",1.47,1.25,3.7],
 ]],
 ["bosque-invertido",[
  ["flor-bumerangue","Fruto em giro","petal","petal","orb","#b5d184","#f7fcb5","#86a274","folha",1.31,.86,5.3],
  ["caracol-de-bruma","Concha de névoa","ring","orb","ribbon","#a8cfd3","#eefefe","#6c8e94","espiral",1.23,1.10,2.7],
  ["macaco-dos-pendoes","Galho torcido","needle","petal","block","#b58b55","#f0dba9","#7e6447","onda",1.82,.78,5.6],
  ["ancia-da-laje","Raiz petrificada","block","petal","ribbon","#8dab78","#e5f0ae","#627559","folha",1.57,1.05,3.6],
 ]],
 ["bastilha-trovao",[
  ["pipa-da-tempestade","Raio de tempestade","needle","shard","ribbon","#f8d96b","#fff9cc","#85b2d4","cintila",1.98,.70,8.0],
  ["sino-da-tormenta","Eco de trovão","ring","disk","ring","#dfc67a","#f3faff","#7c99b5","eco",1.26,1.21,4.2],
  ["ariete-da-muralha","Chifre condutor","petal","shard","needle","#c6b0aa","#fff4a4","#677a93","cometa",1.72,.95,5.1],
  ["regente-do-pararraios","Cristal de para-raios","shard","needle","ring","#f6e57a","#e7fdff","#829ad2","orbita",1.74,1.13,7.0],
 ]],
 ["recife-madreperola",[
  ["raia-de-perolas","Pérola de corrente","orb","disk","orb","#c9e8e8","#ffffff","#90b4ca","onda",1.11,1.11,4.6],
  ["anemona-do-canto","Pétala luminosa","petal","ring","petal","#f78cb1","#fff1dd","#b679a7","folha",1.20,1.04,3.5],
  ["polvo-da-anfora","Caco de porcelana","shard","ring","block","#e4c8bb","#fff2f4","#987d9a","estilha",1.44,1.12,4.9],
  ["matriarca-do-recife","Valva de madrepérola","petal","orb","shard","#bfbde8","#fff8ea","#9bb8d6","orbita",1.56,1.27,3.7],
 ]],
 ["salao-espelhos",[
  ["lanterna-de-prismas","Prisma cromático","shard","ring","shard","#d1a8f8","#fff6dc","#8bc7eb","cintila",1.53,.94,5.9],
  ["realejo-dos-camarins","Nota de latão","disk","needle","ring","#e6b66a","#ffeea9","#8e664d","eco",1.20,1.11,4.0],
  ["duplo-da-meia-noite","Estilhaço violeta","shard","petal","shard","#b284e8","#efe1ff","#6a508d","estilha",1.65,1.04,6.2],
  ["majestade-do-trumeau","Tríptico de ouro","block","shard","petal","#e3c483","#fff8d8","#9a7f61","orbita",1.46,1.21,3.2],
 ]],
 ["pomar-celeste",[
  ["campanula-da-bruma","Campânula de bruma","petal","orb","ribbon","#b6d2f0","#f6fcff","#99a8d5","onda",1.22,.98,4.4],
  ["abelha-da-florada","Pólen luminoso","orb","petal","orb","#ffce5e","#fffbab","#a98035","cintila",1.01,1.02,5.7],
  ["guardiao-da-prensa","Fuso da prensa","needle","disk","ribbon","#cba575","#f8e0aa","#8a674b","espiral",1.81,.77,4.1],
  ["cervo-da-cascata","Ramo de cascata","petal","shard","orb","#8fdcc2","#e8fff2","#54a5b9","folha",1.55,1.19,4.3],
 ]],
 ["vale-ossadas",[
  ["mascara-da-vazante","Máscara de arenito","disk","shard","block","#d2b18a","#f9e1bc","#9a7964","estilha",1.15,1.08,4.0],
  ["abutre-dos-ossarios","Pena de ossário","needle","petal","shard","#dcc4a8","#fff5d6","#a28c76","folha",1.59,.69,4.6],
  ["raptor-da-falha","Espinho da falha","needle","block","shard","#c8c4ba","#fdf4e5","#7e8179","cometa",1.84,.85,5.0],
  ["colosso-do-leito-antigo","Presa do leito antigo","petal","block","shard","#f0d9b1","#fff7de","#b19e8b","pulso",1.71,1.20,3.2],
 ]],
 ["cratera-rubra",[
  ["idolo-de-escoria","Brasa de escória","orb","shard","block","#ff7651","#fff0a2","#b33e35","cometa",1.30,1.11,5.5],
  ["jardineiro-de-enxofre","Flor de enxofre","shard","petal","orb","#f4e17b","#fffbcc","#b79239","cintila",1.28,1.12,4.2],
  ["crocodilo-da-caldeira","Placa de obsidiana","block","needle","shard","#94717d","#ffc49a","#653e4b","estilha",1.67,1.09,4.9],
  ["anciao-da-cratera","Núcleo da caldeira","orb","ring","ribbon","#fa5e40","#fff3a8","#a63240","espiral",1.70,1.27,5.8],
 ]],
];
const perfis:PerfilProjetil[]=[];
const porEspecie=new Map<string,PerfilProjetil>();
for(const [bioma,linhas] of CATALOGO)for(const [especie,nome,corpo,ornamento,rastro,cor,luz,sombra,movimento,comprimento,largura,ritmo] of linhas){
 const p={codigo:perfis.length+1,bioma,especie,nome,corpo,ornamento,rastro,cor,luz,sombra,movimento,comprimento,largura,ritmo};
 perfis.push(p);porEspecie.set(bioma+":"+especie,p);
}
export const PROJETEIS_MOB_WILDDRAW:readonly Readonly<PerfilProjetil>[]=perfis;
export function lerCodigoProjetilMobWilddraw(v:unknown):number|undefined{
 return typeof v==="number"&&Number.isInteger(v)&&v>=1&&v<=perfis.length?v:undefined;
}
export function codigoProjetilMobWilddraw(bioma:BiomaBestiario,m:Pick<MonstroLimiar,"tipo"|"id"|"classe"|"variante">):number|undefined{
 if(m.tipo!=="vigia"&&m.tipo!=="colosso")return;
 const ficha=fichaDaPartida(bioma,m.tipo,m.id,m.classe,m.variante);
 return porEspecie.get(bioma+":"+ficha.id)?.codigo;
}
export type PecaProjetilMobWilddraw={forma:FormaProjetilMobWilddraw;frente:number;lado:number;z:number;sx:number;sy:number;sz:number;giro:number;cor:string;op:number};
const TAU=Math.PI*2;
/** Poses decorativas, no espaço local da trajetória. O núcleo fica no ponto de colisão;
 * somente ornamentos e rastro oscilam. Não consulta RNG ou estado de combate. Máximo 6 peças. */
export function poseProjetilMobWilddraw(codigo:unknown,t:number,id:number,raio=.14):{pecas:PecaProjetilMobWilddraw[];perfil:Readonly<PerfilProjetil>}|undefined{
 const n=lerCodigoProjetilMobWilddraw(codigo);if(n===undefined)return;
 const p=perfis[n-1],r=Math.max(.07,Math.min(.24,Number.isFinite(raio)?raio:.14));
 const tempo=Number.isFinite(t)?t:0,identidade=Number.isFinite(id)?id:0;
 const f=tempo*p.ritmo+(identidade*.61803398875+n*.173)%TAU,onda=Math.sin(f),sinal=Math.cos(f);
 const comprimento=p.comprimento,largura=p.largura;
 const giro=p.movimento==="espiral"?f:p.movimento==="folha"?onda*.43:p.movimento==="estilha"?sinal*.23:0;
 const pulso=p.movimento==="pulso"||p.movimento==="cintila"?1+.10*onda:1;
 const pecas:PecaProjetilMobWilddraw[]=[];
 const add=(forma:FormaProjetilMobWilddraw,frente:number,lado:number,z:number,sx:number,sy:number,sz:number,g:number,cor:string,op:number)=>pecas.push({forma,frente:frente*r,lado:lado*r,z,sx:sx*r,sy:sy*r,sz:sz*r,giro:g,cor,op});
 // Cabeça nítida e faceta central; o jogador vê o objeto perigoso no ponto real.
 add(p.corpo,0,0,.66,comprimento*pulso,largura*pulso,.78*largura,giro,p.cor,1);
 add(p.ornamento,.08,0,.69,Math.max(.42,comprimento*.40),Math.max(.28,largura*.51),.42,giro+(p.movimento==="orbita"?f*.45:0),p.luz,.96);
 if(p.movimento==="orbita"||p.movimento==="estilha"||p.movimento==="folha"){
   const lado=p.movimento==="orbita"?Math.sin(f)*.77:.55;
   add(p.ornamento,p.movimento==="orbita"?Math.cos(f)*.62:-.28,lado,.65,.55,.31,.24,giro+.55,p.luz,.83);
 }else if(p.movimento==="eco"||p.movimento==="pulso"){
   add("ring",-.12,0,.62,1.24+.16*onda,1.03+.13*onda,.08,giro,p.luz,.60);
 }else if(p.movimento==="espiral"||p.movimento==="cintila"){
   add(p.ornamento,-.32,Math.sin(f)*.60,.66+.075*sinal,.52,.34,.36,giro+.75,p.sombra,.86);
 }
 for(let i=0;i<3;i++){
   const k=i+1,fade=1-k*.18,dist=-(1.15+k*.85)*(p.movimento==="cometa"?1.18:1);
   const lunar=p.movimento==="espiral"?.70*Math.sin(f-k*.9):p.movimento==="onda"?.65*Math.sin(f-k*.8):p.movimento==="estilha"?.42*Math.cos(k*2.4+f*.5):p.movimento==="folha"?.47*Math.sin(k*1.8+f):0;
   const z=.65+(p.movimento==="espiral"?Math.cos(f-k*.8)*.10:-(k*.025));
   const scale=(.65+.10*onda)*fade;
   add(p.rastro,dist,lunar,z,scale*(p.movimento==="cometa"?1.85:1.18),scale*.62,scale*.55,giro+k*.17,i===0?p.luz:i===1?p.cor:p.sombra,.94-k*.20);
 }
 return {pecas,perfil:p};
}
