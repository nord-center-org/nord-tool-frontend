import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_VALE=[
 {id:"centopeia-de-ossiculos",nome:"Centopeia de Ossículos",classe:"simples",marca:"Costelas segmentadas",descricao:"A curva do corpo alterna costelas claras e patas finas entre as juntas escuras."},
 {id:"jerboa-do-leito-seco",nome:"Jerboa do Leito Seco",classe:"simples",marca:"Placas nos ombros",descricao:"O roedor de orelhas longas carrega pequenas placas de osso sobre a pelagem de areia."},
 {id:"morcego-de-escapula",nome:"Morcego de Escápula",classe:"simples",marca:"Membranas entre ossos",descricao:"As falanges claras sustentam as abas curvas da membrana.",flutua:true},
 {id:"hiena-dos-estratos",nome:"Hiena dos Estratos",classe:"forte",marca:"Placas de calcário",descricao:"Placas claras cruzam o flanco entre manchas de pelagem e uma crina escura."},
 {id:"golem-da-caixa-toracica",nome:"Golem da Caixa Torácica",classe:"forte",marca:"Costelas abertas",descricao:"Costelas guardam o peito de pedra; cada braço tem uma posição diferente."},
 {id:"quelonio-da-laje",nome:"Quelônio da Laje",classe:"forte",marca:"Espiral fossilizada",descricao:"Na superfície do casco estratificado há uma pequena espiral de fóssil."},
 {id:"mascara-da-vazante",nome:"Máscara da Vazante",classe:"distancia",marca:"Arenito esculpido",descricao:"A placa erodida flutua entre duas pequenas hastes e fios de sedimento.",flutua:true},
 {id:"urso-do-estrato",nome:"Urso do Estrato",classe:"elite",marca:"Dorso mineral",descricao:"Placas claras aparecem entre a pelagem grossa dos ombros e da coluna."},
 {id:"abutre-dos-ossarios",nome:"Abutre dos Ossários",classe:"suporte",marca:"Amuleto de pedra",descricao:"O abutre tem bico curvo, gola de penugem e um amuleto na frente do peito."},
 {id:"raptor-da-falha",nome:"Raptor da Falha",classe:"subchefe",marca:"Espinhos no dorso",descricao:"Placas angulosas seguem da nuca à cauda curvada sobre duas patas."},
 {id:"colosso-do-leito-antigo",nome:"Colosso do Leito Antigo",classe:"chefe",marca:"Presas e costelas à mostra",descricao:"Presas arqueadas acompanham a cabeça baixa de um esqueleto enorme, parcialmente preenchido por sedimento."},
] as const satisfies readonly FichaBestiario[];
export type IdMobVale=typeof BESTIARIO_VALE[number]["id"];