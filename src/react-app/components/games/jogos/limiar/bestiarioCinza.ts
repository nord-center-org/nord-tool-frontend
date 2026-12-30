import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_CINZA=[
 {id:"raposa-das-dunas",nome:"Raposa das Dunas",classe:"simples",marca:"Orelhas de escuta",descricao:"A pelagem se confunde com as dunas; só as orelhas denunciam sua passagem."},
 {id:"lagarto-de-carvao",nome:"Lagarto de Carvão",classe:"simples",marca:"Dorso rachado",descricao:"Nas rachaduras da pele escura sobram pequenos pontos de calor."},
 {id:"pipa-de-fuligem",nome:"Pipa de Fuligem",classe:"simples",marca:"Cauda de fitas",descricao:"Um corpo leve se esconde entre trapos arrancados das ruínas.",flutua:true},
 {id:"javali-do-rescaldo",nome:"Javali do Rescaldo",classe:"forte",marca:"Presas de rocha",descricao:"A juba áspera e as presas recurvas atravessam a poeira antes do resto do corpo."},
 {id:"dromedario-da-poeira",nome:"Dromedário da Poeira",classe:"forte",marca:"Corcova de entulho",descricao:"Paredes desabadas formam uma corcova sobre o corpo de pernas altas."},
 {id:"verme-do-poente",nome:"Verme do Poente",classe:"forte",marca:"Anéis basálticos",descricao:"Os anéis de rocha saem da areia em curva e terminam numa mandíbula circular."},
 {id:"incensario-errante",nome:"Incensário Errante",classe:"distancia",marca:"Braseiro suspenso",descricao:"Sob três ganchos, o vaso fendilhado expele baforadas de cinza.",flutua:true},
 {id:"guarda-da-torre-caida",nome:"Guarda da Torre Caída",classe:"elite",marca:"Escudo de alvenaria",descricao:"Um antigo guarda arrasta um escudo feito de uma janela arrancada da torre."},
 {id:"mariposa-do-rescaldo",nome:"Mariposa do Rescaldo",classe:"suporte",marca:"Olhos bordados nas asas",descricao:"As manchas nas asas acendem enquanto ela fortalece o bando.",flutua:true},
 {id:"moinho-da-fuligem",nome:"Moinho da Fuligem",classe:"subchefe",marca:"Velas rasgadas",descricao:"Quatro velas cercam do núcleo de um velho moinho que ganhou pernas."},
 {id:"torre-que-devora",nome:"Torre que Devora",classe:"chefe",marca:"Portão com dentes",descricao:"Uma torre quebrada se arrasta sobre mãos de pedra. O arco da entrada virou a boca."},
] as const satisfies readonly FichaBestiario[];
export type IdMobCinza=(typeof BESTIARIO_CINZA)[number]["id"];
