import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_PICOS=[
 {id:"pica-vidro",nome:"Pica-vidro",classe:"simples",marca:"Bico de cinzel",descricao:"A ave se segura nos espigões com a cauda rígida e perfura fendas com o bico."},
 {id:"pula-estilhacos",nome:"Pula-estilhaços",classe:"simples",marca:"Pernas de mola",descricao:"A carapaça fina permite saltar de uma lasca de vidro à outra."},
 {id:"peixe-de-ar",nome:"Peixe de Ar",classe:"simples",marca:"Cauda bipartida",descricao:"O corpo estreito navega pelas correntes sobre as ilhotas.",flutua:true},
 {id:"ibex-da-quebra",nome:"Íbex da Quebra",classe:"forte",marca:"Chifres de obsidiana azul",descricao:"Os chifres recurvos acompanham as linhas dos espigões do desfiladeiro."},
 {id:"tatu-do-prisma",nome:"Tatu do Prisma",classe:"forte",marca:"Escamas de mica",descricao:"O dorso veste placas finas sobrepostas; o focinho cruza por baixo delas."},
 {id:"aranha-das-falhas",nome:"Aranha das Falhas",classe:"forte",marca:"Patas em tripé duplo",descricao:"Patas de rocha escura mantêm o corpo suspenso sobre as fendas do terreno."},
 {id:"tres-espelhos",nome:"Três Espelhos",classe:"distancia",marca:"Refletores convergentes",descricao:"Três painéis convergem a luz do pico para a abertura central.",flutua:true},
 {id:"grifo-do-espigao",nome:"Grifo do Espigão",classe:"elite",marca:"Asas de lâminas",descricao:"As lâminas azul-acinzentadas contornam a silhueta de um grifo empoleirado."},
 {id:"costureira-do-veu",nome:"Costureira do Véu",classe:"suporte",marca:"Fitas de luz",descricao:"Os fragmentos presos às fitas marcam o caminho e fortalecem as criaturas próximas.",flutua:true},
 {id:"ponte-viva",nome:"Ponte Viva",classe:"subchefe",marca:"Duas metades em arco",descricao:"Terra partida e vidro costuram os dois lados de um corpo que atravessa abismos."},
 {id:"senhor-dos-espigoes",nome:"Senhor dos Espigões",classe:"chefe",marca:"Cordilheira sobre o dorso",descricao:"Um réptil de quatro patas sustenta uma cordilheira de vidro azul que se ergue até a nuca."},
] as const satisfies readonly FichaBestiario[];
export type IdMobPicos=(typeof BESTIARIO_PICOS)[number]["id"];
