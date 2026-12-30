import type {Elemento} from "../../../../utils/games/cartasLimiar.ts";
import type {MonstroLimiar} from "../../../../utils/games/tiposEstadoLimiarWilddraw.ts";
import type {TipoPerigoWilddraw} from "../../../../utils/games/perigosCapituloWilddraw.ts";
import type {BiomaBestiario} from "./catalogosBestiario.ts";
import {fichaDaPartida} from "./identidadeMobWilddraw.ts";
import {PROJETEIS_MOB_WILDDRAW,lerCodigoProjetilMobWilddraw} from "./projeteisMobWilddraw.ts";
import {SLOTS_EQUIPAMENTO,encaixaEquipamento,fichaEquipamento,type EquipamentoVisualWilddraw} from "./dadosInventarioWilddraw.ts";

export type GolpeFisicoWilddraw="corte"|"perfuracao"|"impacto";
export type GolpeTipadoWilddraw={fisico?:GolpeFisicoWilddraw;elemento?:Elemento};
export type DefesaTipadaWilddraw=Record<GolpeFisicoWilddraw|Elemento,number>;
export const ROTULOS_DEFESA_WILDDRAW=[
  ["corte","Corte"],["perfuracao","Perfuração"],["impacto","Impacto"],
  ["brasa","Brasa"],["gelo","Gelo"],["faísca","Faísca"],["névoa","Névoa"],
] as const satisfies readonly (readonly [keyof DefesaTipadaWilddraw,string])[];
export const AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW:Readonly<Record<BiomaBestiario,Elemento>>={
 jardim:"névoa",geada:"gelo",eclipse:"névoa","brejo-sinos":"névoa","costa-afundada":"gelo",
 "mina-ambar":"brasa","desfiladeiro-sal":"gelo","forja-submersa":"brasa","picos-vidro":"gelo","deserto-cinza":"brasa",
 "falesias-cobre":"faísca","biblioteca-viva":"névoa","campo-esporos":"névoa","bosque-invertido":"névoa",
 "bastilha-trovao":"faísca","recife-madreperola":"gelo","salao-espelhos":"faísca","pomar-celeste":"névoa","vale-ossadas":"névoa","cratera-rubra":"brasa",
};
/** Identidades estáveis do bestiário, não índices nem texto traduzido. Garras/lâminas
 * cortam; presas, chifres e ferrões perfuram; massas e patas restantes impactam. */
const corte=new Set((
 "mandragora mantis aranha-estufa salamandra-geada urso-bruma caranguejo-tanque lanceiro-pista draco-inverno sarcofago corvo-astrolabio esfinge-partida "+
 "sirizinho-do-casco caranguejo-da-mare toupeira-do-tunel centopeia-do-salar abutre-dos-paredoes enguia-de-filamento peixe-de-ar tatu-do-prisma grifo-do-espigao "+
 "pipa-de-fuligem moinho-da-fuligem andorinha-de-corda condor-da-cornija traca-folio caranguejo-fichario "+
 "viuva-das-tramas morcego-de-musgo flor-bumerangue garca-de-galho pantera-da-chuva gargula-de-cornija lesma-de-leque eremita-de-nacre "+
 "mariposa-de-azougue cisne-do-camarote duplo-da-meia-noite tritao-da-acequia caranguejo-da-eclusa morcego-de-escapula urso-do-estrato raptor-da-falha gargula-da-chamine fenix-de-basalto mariposa-da-pedra-pomes"
).split(/\s+/).filter(Boolean));
const perfuracao=new Set((
 "cao javali cervo escorpiao-meridiano chacal bufalo-eclipse sanguessuga garca-lodo jacare-tronco hidra-juncos garca-dos-destrocos moreia-do-escovem "+
 "morcego-do-andaime broca-dos-veios vagao-mimico carneiro-da-galeria escorpiao-da-escoria bisao-das-camadas trombeta-salina jacare-das-comportas hidra-da-caldeira "+
 "pica-vidro ibex-da-quebra aranha-das-falhas senhor-dos-espigoes raposa-das-dunas javali-do-rescaldo torre-que-devora porco-espinho-de-patina vespa-do-cabo aranha-do-guindaste "+
 "rato-lacre javali-fechos leao-lombadas cervo-de-micelio rinoceronte-dos-aneis bisao-raiz-suspensa escorpiao-de-cipo "+
 "furao-de-bobina corcel-pararraios ariete-da-muralha ourico-abobada moreia-de-porcelana galgo-da-galeria caruncho-do-aparador pisco-da-figueira javali-do-marmeleiro abelha-da-florada cervo-da-cascata "+
 "centopeia-de-ossiculos hiena-dos-estratos colosso-do-leito-antigo bode-da-fumarola crocodilo-da-caldeira"
).split(/\s+/));
export function golpeCorporalWilddraw(bioma:BiomaBestiario,m:Pick<MonstroLimiar,"tipo"|"id"|"classe"|"variante">):GolpeTipadoWilddraw{
 const id=fichaDaPartida(bioma,m.tipo,m.id,m.classe,m.variante).id;
 return {fisico:corte.has(id)?"corte":perfuracao.has(id)?"perfuracao":"impacto"};
}
export function golpeProjetilWilddraw(codigo:unknown):GolpeTipadoWilddraw|undefined{
 const n=lerCodigoProjetilMobWilddraw(codigo);if(n===undefined)return;
 const p=PROJETEIS_MOB_WILDDRAW[n-1];if(!p)return;
 if(p.corpo==="shard"||p.corpo==="needle")return {fisico:"perfuracao"};
 if(p.corpo==="disk"||p.corpo==="petal")return {fisico:"corte"};
 if(p.corpo==="block")return {fisico:"impacto"};
 if(p.corpo==="ribbon")return {fisico:"corte",elemento:AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[p.bioma]};
 return {elemento:AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[p.bioma]};
}
export function golpePerigoWilddraw(tipo:TipoPerigoWilddraw,bioma:BiomaBestiario):GolpeTipadoWilddraw{
 if(tipo==="espinhos")return {fisico:"perfuracao"};
 if(tipo==="gelo")return {fisico:"perfuracao",elemento:"gelo"};
 if(tipo==="brasas")return {elemento:"brasa"};
 return {fisico:"impacto",elemento:AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[bioma]};
}
const placas=new Set("luvas-cristal gibao-lastro luvas-escoria gibao-resina capuz-fendas gibao-tres-fornalhas elmo-cordilheira braceadeiras-torre-caida gibao-portao-faminto gibao-cabine-tita diadema-regente-raios couraca-perola-matriarca gibao-triptico-dourado perneiras-aqueduto elmo-colosso-antigo couraca-anciao-cratera".split(" "));
const couro=new Set("gibao-couro botas-vereda botas-estufa gibao-eclipse botas-pressao botas-garca-galho perneiras-pantera-chuva manto-dorso-estrato".split(" "));
const protecaoFisica={fibra:[.006,.003,.012],couro:[.015,.006,.012],placa:[.03,.022,.01]} as const;
/** Deriva de IDs válidos, nunca de percentuais fornecidos pelo cliente. A arma,
 * o familiar e sua peça não contam como armadura. Bônus adicional máximo de 20%
 * em cada categoria, multiplicativo com a defesa geral já existente. */
export function defesaTipadaEquipamentosWilddraw(aparencia:EquipamentoVisualWilddraw|undefined,livre=false):DefesaTipadaWilddraw{
 const d:DefesaTipadaWilddraw={corte:0,perfuracao:0,impacto:0,brasa:0,gelo:0,"faísca":0,"névoa":0};
 if(!aparencia)return d;
 for(const [slot] of SLOTS_EQUIPAMENTO){
  if(slot==="arco"||slot==="armaReserva"||slot==="familiar"||slot==="familiarEquip")continue;
  const id=aparencia[slot],f=id&&fichaEquipamento(id);if(!f||!encaixaEquipamento(f.tipo,slot))continue;
  const acessorio=slot==="amuleto"||slot==="anel1"||slot==="anel2";
  if(!acessorio){
   const material=placas.has(f.id)?"placa":couro.has(f.id)||f.visualBase==="gibao-couro"||f.visualBase==="botas-vereda"?"couro":"fibra";
   const [c,p,i]=protecaoFisica[material];d.corte+=c;d.perfuracao+=p;d.impacto+=i;
  }
  const el=f.bioma&&AFINIDADE_ELEMENTAL_BIOMA_WILDDRAW[f.bioma as BiomaBestiario];if(el)d[el]+=.018+(f.atributos.resistencia??0)*.008;
 }
 for(const [k] of ROTULOS_DEFESA_WILDDRAW)d[k]=Math.min(livre?.95:.20,d[k]);
 return d;
}
export function fatorDefesaTipadaWilddraw(d:DefesaTipadaWilddraw,golpe:GolpeTipadoWilddraw):number{
 return (golpe.fisico?1-d[golpe.fisico]:1)*(golpe.elemento?1-d[golpe.elemento]:1);
}
