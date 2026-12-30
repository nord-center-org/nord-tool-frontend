import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_TROVAO=[
 {id:"furao-de-bobina",nome:"Furão de Bobina",classe:"simples",marca:"Rabo de cobre",descricao:"Uma espiral condutora acompanha a cauda."},
 {id:"grilo-pluviometro",nome:"Grilo do Pluviômetro",classe:"simples",marca:"Carapaça de calha",descricao:"A cabeça baixa espreita entre juntas de zinco."},
 {id:"centelha-da-calha",nome:"Centelha da Calha",classe:"simples",marca:"Núcleo suspenso",descricao:"Uma pequena centelha flutua num abrigo de metal.",flutua:true},
 {id:"gargula-de-cornija",nome:"Gárgula de Cornija",classe:"forte",marca:"Asas de pedra",descricao:"As placas da cornija se abrem em duas asas."},
 {id:"corcel-pararraios",nome:"Corcel do Para-raios",classe:"forte",marca:"Crina metálica",descricao:"Um corcel de cascos pesados patrulha o parapeito."},
 {id:"carcereiro-ferrolho",nome:"Carcereiro do Ferrolho",classe:"forte",marca:"Ferrolhos no ombro",descricao:"O guardião leva as ferragens da própria masmorra."},
 {id:"pipa-da-tempestade",nome:"Pipa da Tempestade",classe:"distancia",marca:"Membrana esticada",descricao:"A armação suspensa recolhe a luz da tempestade.",flutua:true},
 {id:"pantera-da-chuva",nome:"Pantera da Chuva",classe:"elite",marca:"Silhueta rente ao chão",descricao:"A pantera passa agachada entre gárgulas e calhas."},
 {id:"sino-da-tormenta",nome:"Sino da Tormenta",classe:"suporte",marca:"Badalo à mostra",descricao:"O sino caminha sobre quatro pernas e anuncia a aproximação da tormenta."},
 {id:"ariete-da-muralha",nome:"Aríete da Muralha",classe:"subchefe",marca:"Chifres estriados",descricao:"Um carneiro de pedra reforçado por placas de metal e cascos bipartidos."},
 {id:"regente-do-pararraios",nome:"Regente do Para-raios",classe:"chefe",marca:"Coroa de ameias",descricao:"Ameias de pedra e três braços circundam o cristal suspenso.",flutua:true},
] as const satisfies readonly FichaBestiario[];
export type IdMobTrovao=typeof BESTIARIO_TROVAO[number]["id"];