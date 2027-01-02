import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_ESPELHOS=[
 {id:"dobra-de-baile",nome:"Dobra de Baile",classe:"simples",marca:"Veludo dourado",descricao:"A dobra do casaco mantém uma máscara de prata suspensa na gola."},
 {id:"mariposa-de-azougue",nome:"Mariposa de Azougue",classe:"simples",marca:"Asas de espelho",descricao:"O bronze contorna as asas, feitas de lascas de espelho irregulares.",flutua:true},
 {id:"dedal-de-corda",nome:"Dedal de Corda",classe:"simples",marca:"Chave de dar corda",descricao:"O latão pontilhado e a chave larga revelam a origem mecânica da criatura."},
 {id:"galgo-da-galeria",nome:"Galgo da Galeria",classe:"forte",marca:"Costelas de vidro",descricao:"O vidro forma costelas ao redor do peito, ligadas a juntas de latão."},
 {id:"caruncho-do-aparador",nome:"Caruncho do Aparador",classe:"forte",marca:"Marchetaria facetada",descricao:"A carapaça de madeira carrega um mosaico de espelhos sobre seis patas articuladas."},
 {id:"cariatide-do-balco",nome:"Cariátide do Balcão",classe:"forte",marca:"Mármore esculpido",descricao:"A figura sustenta o capitel com uma mão. Veios roxos atravessam as pregas do vestido."},
 {id:"lanterna-de-prismas",nome:"Lanterna de Prismas",classe:"distancia",marca:"Aros de latão",descricao:"Três aros oblíquos envolvem uma lente clara e pequenos prismas de cor.",flutua:true},
 {id:"cisne-do-camarote",nome:"Cisne do Camarote",classe:"elite",marca:"Penas de metal",descricao:"Penas de prata em relevo acompanham o pescoço curvo e a pequena coroa de joias."},
 {id:"realejo-dos-camarins",nome:"Realejo dos Camarins",classe:"suporte",marca:"Órgão portátil",descricao:"A caixa de carvalho reúne teclado, tubos de diferentes alturas e uma manivela lateral."},
 {id:"duplo-da-meia-noite",nome:"Duplo da Meia-Noite",classe:"subchefe",marca:"Capa de vidro partido",descricao:"Uma presilha prende ao ombro a capa assimétrica de lascas violetas."},
 {id:"majestade-do-trumeau",nome:"Majestade do Trumeau",classe:"chefe",marca:"Tríptico dourado",descricao:"Uma máscara coroada domina o painel central. Os espelhos laterais se abrem sobre pés entalhados."},
] as const satisfies readonly FichaBestiario[];
export type IdMobEspelhos=typeof BESTIARIO_ESPELHOS[number]["id"];