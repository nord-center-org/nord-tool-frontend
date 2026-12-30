import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_SAL=[
 {id:"lagartixa-da-crosta",nome:"Lagartixa da Crosta",classe:"simples",marca:"Dedos em leque",descricao:"O corpo achatado e os dedos largos se apoiam nas placas quebradiças do cânion."},
 {id:"lebre-de-giz",nome:"Lebre de Giz",classe:"simples",marca:"Orelhas translúcidas",descricao:"Pelagem clara e pernas traseiras largas disfarçam a lebre entre as pedras."},
 {id:"ninho-do-assobio",nome:"Ninho do Assobio",classe:"simples",marca:"Concha perfurada",descricao:"Uma crosta oca caminha sobre cinco raízes finas e assobia ao vento."},
 {id:"bisao-das-camadas",nome:"Bisão das Camadas",classe:"forte",marca:"Juba estratificada",descricao:"As placas da juba alternam sal branco, argila rosa e pedra cinza."},
 {id:"centopeia-do-salar",nome:"Centopeia do Salar",classe:"forte",marca:"Carapaça em curva",descricao:"Placas quadradas se encaixam como pavimento rachado sobre o corpo longo."},
 {id:"quebrador-de-costra",nome:"Quebrador de Crosta",classe:"forte",marca:"Braços de coluna",descricao:"Dois braços de sal compactado arrastam a criatura pelo leito do cânion."},
 {id:"trombeta-salina",nome:"Trombeta Salina",classe:"distancia",marca:"Corneta espiral",descricao:"O funil voltado para a frente sopra poeira cristalina por uma campânula larga."},
 {id:"abutre-dos-paredoes",nome:"Abutre dos Paredões",classe:"elite",marca:"Asas serrilhadas",descricao:"As penas parecem lâminas de gesso suspensas de um ombro ao outro.",flutua:true},
 {id:"tecelan-dos-ventos",nome:"Tecelã dos Ventos",classe:"suporte",marca:"Véus de seda e sal",descricao:"Seus véus esticados revelam as correntes de ar que ajudam as outras criaturas.",flutua:true},
 {id:"obelisco-peregrino",nome:"Obelisco Peregrino",classe:"subchefe",marca:"Arco de erosão",descricao:"Quatro pilares se movem unidos por um arco, como uma ponte arrancada do cânion."},
 {id:"senhora-das-fendas",nome:"Senhora das Fendas",classe:"chefe",marca:"Anfiteatro quebrado",descricao:"As escarpas de sua coroa envolvem uma máscara cega; embaixo, quatro patas sustentam a muralha."},
] as const satisfies readonly FichaBestiario[];
export type IdMobSal=(typeof BESTIARIO_SAL)[number]["id"];
