import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_POMAR=[
 {id:"pisco-da-figueira",nome:"Pisco da Figueira",classe:"simples",marca:"Peito salpicado",descricao:"O peito rosado lembra um figo aberto, com pintas distribuídas entre as penas."},
 {id:"arganaz-da-avela",nome:"Arganaz da Avelã",classe:"simples",marca:"Avelã às costas",descricao:"Alças verdes prendem uma avelã nervurada acima da cauda enrolada."},
 {id:"tritao-da-acequia",nome:"Tritão da Acéquia",classe:"simples",marca:"Brânquias rosadas",descricao:"A cauda descreve uma curva rente ao chão. As pintas acompanham o dorso úmido."},
 {id:"javali-do-marmeleiro",nome:"Javali do Marmeleiro",classe:"forte",marca:"Crina e marmelos",descricao:"Cerdas esculpidas se inclinam sobre o dorso, entre ramos com marmelos."},
 {id:"pereira-da-espaldeira",nome:"Pereira da Espaldeira",classe:"forte",marca:"Ramos em três alturas",descricao:"A pereira foi treinada em camadas, com frutas pendendo por hastes finas."},
 {id:"caranguejo-da-eclusa",nome:"Caranguejo da Eclusa",classe:"forte",marca:"Comporta de madeira",descricao:"Tábuas antigas e um volante de metal permanecem presos ao casco úmido."},
 {id:"campanula-da-bruma",nome:"Campânula da Bruma",classe:"distancia",marca:"Corola em sino",descricao:"Cinco lóbulos ondulados circundam as anteras claras e o miolo luminoso.",flutua:true},
 {id:"serpe-do-aqueduto",nome:"Serpe do Aqueduto",classe:"elite",marca:"Placas do aqueduto",descricao:"Placas de alvenaria acompanham o dorso, da cauda enroscada à cabeça erguida."},
 {id:"abelha-da-florada",nome:"Abelha da Florada",classe:"suporte",marca:"Cestos de pólen",descricao:"Nas patas de trás ficam os cestos de pólen, sob asas translúcidas com nervuras finas.",flutua:true},
 {id:"guardiao-da-prensa",nome:"Guardião da Prensa",classe:"subchefe",marca:"Fuso helicoidal",descricao:"Aduelas, aros e um volante de prensa compõem o corpo que anda sobre pés de pedra."},
 {id:"cervo-da-cascata",nome:"Cervo da Cascata",classe:"chefe",marca:"Galhada viva",descricao:"Água escorre entre os ramos da galhada, que carrega brotos e uma pedra verde."},
] as const satisfies readonly FichaBestiario[];
export type IdMobPomar=typeof BESTIARIO_POMAR[number]["id"];