import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_FORJA=[
 {id:"baiacu-de-gaxeta",nome:"Baiacu de Gaxeta",classe:"simples",marca:"Anéis expansíveis",descricao:"Vedações velhas viraram a couraça circular do baiacu.",flutua:true},
 {id:"lapa-do-registro",nome:"Lapa do Registro",classe:"simples",marca:"Concha de válvula",descricao:"Uma válvula esmaltada cobre o corpo mole e sua fileira de olhos."},
 {id:"enguia-de-filamento",nome:"Enguia de Filamento",classe:"simples",marca:"Nadadeiras de porcelana",descricao:"Cada isolador de porcelana protege um trecho do filamento nas costas.",flutua:true},
 {id:"mergulhador-de-escoria",nome:"Mergulhador de Escória",classe:"forte",marca:"Escafandro de inspeção",descricao:"O visor ilumina uma crosta de escória dentro do traje de manutenção."},
 {id:"pelicano-do-fole",nome:"Pelicano do Fole",classe:"forte",marca:"Papo sanfonado",descricao:"O fole no lugar do papo se apoia numa armação que acompanha o bico."},
 {id:"jacare-das-comportas",nome:"Jacaré das Comportas",classe:"forte",marca:"Dorso de comportas",descricao:"Placas basculantes cobrem o dorso baixo; o focinho termina em dentes de porcelana."},
 {id:"arraia-dos-esguichos",nome:"Arraia dos Esguichos",classe:"distancia",marca:"Bocais sob as asas",descricao:"Dois bocais se acendem sob o manto de cobre para lançar jatos na água.",flutua:true},
 {id:"vigia-da-pressao",nome:"Vigia da Pressão",classe:"elite",marca:"Manômetro no visor",descricao:"Quatro pernas hidráulicas sustentam um casco de pressão com um único olho."},
 {id:"vaga-lume-de-caldeira",nome:"Vaga-lume de Caldeira",classe:"suporte",marca:"Ampola de calor",descricao:"A ampola no ventre emite pulsos que mantêm aquecidas as criaturas vizinhas.",flutua:true},
 {id:"sapo-dos-pistoes",nome:"Sapo dos Pistões",classe:"subchefe",marca:"Coxas hidráulicas",descricao:"Dois êmbolos expostos acompanham a dobra das coxas em seu corpo baixo."},
 {id:"hidra-da-caldeira",nome:"Hidra da Caldeira",classe:"chefe",marca:"Três cabeças, uma fornalha",descricao:"Pescoços de cobre saem de uma caldeira rachada que anda apoiada em quatro suportes."},
] as const satisfies readonly FichaBestiario[];
export type IdMobForja=(typeof BESTIARIO_FORJA)[number]["id"];
