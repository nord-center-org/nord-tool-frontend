import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_CRATERA=[
 {id:"caracol-da-escoria",nome:"Caracol da Escória",classe:"simples",marca:"Concha de escória",descricao:"Concha espiralada de basalto com sulcos de cor quente."},
 {id:"lagartixa-de-cinabrio",nome:"Lagartixa de Cinábrio",classe:"simples",marca:"Escamas de cinábrio",descricao:"Rasteira com crista de espinhos curtos e escamas avermelhadas."},
 {id:"mariposa-da-pedra-pomes",nome:"Mariposa da Pedra-Pomes",classe:"simples",marca:"Asas minerais",descricao:"Asas em lâminas porosas, apoiadas em seis pernas finas."},
 {id:"bode-da-fumarola",nome:"Bode da Fumarola",classe:"forte",marca:"Chifres estriados",descricao:"Chifres recurvados e enxofre acumulado no dorso."},
 {id:"tatuzao-de-obsidiana",nome:"Tatuzão de Obsidiana",classe:"forte",marca:"Couraça de vidro",descricao:"Anéis de obsidiana com veios quentes protegem o dorso."},
 {id:"gargula-da-chamine",nome:"Gárgula da Chaminé",classe:"forte",marca:"Asas de basalto",descricao:"Gárgula agachada com asas de basalto e nervuras abertas."},
 {id:"idolo-de-escoria",nome:"Ídolo de Escória",classe:"distancia",marca:"Núcleo de brasa",descricao:"Blocos suspensos ao redor da brasa, com cristais de longo alcance.",flutua:true},
 {id:"fenix-de-basalto",nome:"Fênix de Basalto",classe:"elite",marca:"Plumas em brasa",descricao:"Asas em camadas de plumas escuras e pontas cor de brasa."},
 {id:"jardineiro-de-enxofre",nome:"Jardineiro de Enxofre",classe:"suporte",marca:"Colônia de enxofre",descricao:"Carrega um canteiro de cristais no braço e aglomerados no cajado."},
 {id:"crocodilo-da-caldeira",nome:"Crocodilo da Caldeira",classe:"subchefe",marca:"Escudos vulcânicos",descricao:"Crocodilo de focinho longo, placas dorsais e cauda recurvada."},
 {id:"anciao-da-cratera",nome:"Ancião da Cratera",classe:"chefe",marca:"Coroa da caldeira",descricao:"Colosso com uma caldeira aberta no alto e fissuras acesas no tórax."},
] as const satisfies readonly FichaBestiario[];
export type IdMobCratera=typeof BESTIARIO_CRATERA[number]["id"];