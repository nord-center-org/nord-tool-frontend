import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_AMBAR=[
 {id:"besouro-da-resina",nome:"Besouro da Resina",classe:"simples",marca:"Élitros com inclusões",descricao:"Asas rígidas e âmbar nas costas guardam a forma de um inseto antigo."},
 {id:"toupeira-do-tunel",nome:"Toupeira do Túnel",classe:"simples",marca:"Garras de escavação",descricao:"As patas grandes espalham cascalho; a cabeça baixa quase encosta no chão."},
 {id:"morcego-do-andaime",nome:"Morcego do Andaime",classe:"simples",marca:"Asas nervuradas",descricao:"As membranas estreitas deixam a criatura atravessar os vãos entre vigas.",flutua:true},
 {id:"broca-dos-veios",nome:"Broca dos Veios",classe:"forte",marca:"Cabeça em espiral",descricao:"Seu corpo segue o minério em curvas; a cabeça de pirita lasca a rocha."},
 {id:"vagao-mimico",nome:"Vagão Mímico",classe:"forte",marca:"Mandíbula de brita",descricao:"A carga de minério esconde a mandíbula e quatro pernas dobradas."},
 {id:"carneiro-da-galeria",nome:"Carneiro da Galeria",classe:"forte",marca:"Chifres de cobre",descricao:"Chifres enrolados protegem a cabeça baixa; a lã lembra pedra-pomes."},
 {id:"cuspideira-de-resina",nome:"Cuspideira de Resina",classe:"distancia",marca:"Funis de cerâmica",descricao:"Três funis no dorso recolhem e projetam a resina acumulada no ventre."},
 {id:"escorpiao-da-escoria",nome:"Escorpião da Escória",classe:"elite",marca:"Cauda articulada",descricao:"Escamas de escória recobrem a cauda que se ergue por cima das pinças."},
 {id:"faroleiro-do-poco",nome:"Faroleiro do Poço",classe:"suporte",marca:"Lanterna de gaiola",descricao:"O brilho da lamparina orienta e fortalece o resto do bando."},
 {id:"guardiao-do-guincho",nome:"Guardião do Guincho",classe:"subchefe",marca:"Tambor de guincho",descricao:"Braços de escora sustentam um tambor de corda, protegido por placas de ferro."},
 {id:"matriarca-da-resina",nome:"Matriarca da Resina",classe:"chefe",marca:"Câmara fóssil",descricao:"A antiga rainha carrega uma câmara de âmbar no abdômen, emoldurada por seis patas em arco."}
] as const satisfies readonly FichaBestiario[];
export type IdMobAmbar=(typeof BESTIARIO_AMBAR)[number]["id"];
