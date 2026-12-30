import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_ESPOROS=[
 {id:"lesma-roseta",nome:"Lesma Roseta",classe:"simples",marca:"Colônia em flor",descricao:"Sobre o dorso úmido crescem pequenos funis com lamelas delicadas."},
 {id:"lebre-coroa-roxa",nome:"Lebre Coroa-Roxa",classe:"simples",marca:"Coroa de chapéus",descricao:"Cinco cogumelos acompanham as orelhas longas e os saltos da lebre."},
 {id:"micon-de-saia",nome:"Mícon de Saia",classe:"simples",marca:"Chapéu de lamelas",descricao:"A borda ondulada do chapéu cobre o corpo pequeno, com lamelas claras por baixo."},
 {id:"tatu-das-copas",nome:"Tatu das Copas",classe:"forte",marca:"Faixas sobre o casco",descricao:"Placas curvas reforçam o casco que abriga cinco copas de fungo."},
 {id:"guardiao-das-orelhas",nome:"Guardião das Orelhas",classe:"forte",marca:"Fungos de prateleira",descricao:"Ombros largos sustentam dois leques de fungos empilhados em hastes."},
 {id:"cervo-de-micelio",nome:"Cervo de Micélio",classe:"forte",marca:"Galhadas colonizadas",descricao:"Os galhos da coroa carregam cogumelos pequenos e luminosos em tom de rosa."},
 {id:"vela-estalada",nome:"Vela Estalada",classe:"distancia",marca:"Campânula suspensa",descricao:"Sete tentáculos saem de uma copa que parece pulsar sobre o terreno.",flutua:true},
 {id:"viuva-das-tramas",nome:"Viúva das Tramas",classe:"elite",marca:"Fios na carapaça",descricao:"Tramas de micélio se desenham sobre o abdômen brilhante e chegam às articulações."},
 {id:"tambor-do-micelio",nome:"Tambor do Micélio",classe:"suporte",marca:"Tambor de correias",descricao:"O tambor suspenso à frente ajuda a colônia a manter o ritmo."},
 {id:"rinoceronte-dos-aneis",nome:"Rinoceronte dos Anéis",classe:"subchefe",marca:"Couraça fúngica",descricao:"Quatro anéis recobrem o dorso pesado atrás de dois chifres curvos."},
 {id:"catedral-ambulante",nome:"Catedral Ambulante",classe:"chefe",marca:"Seis copas sobre raízes",descricao:"Copas onduladas formam a torre de uma colônia que se sustenta sobre seis pernas."},
] as const satisfies readonly FichaBestiario[];
export type IdMobEsporos=typeof BESTIARIO_ESPOROS[number]["id"];
