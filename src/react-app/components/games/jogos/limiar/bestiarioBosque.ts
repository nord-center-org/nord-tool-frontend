import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_BOSQUE=[
 {id:"geco-do-forro",nome:"Geco do Forro",classe:"simples",marca:"Ventosas sob a rocha",descricao:"Escala a face inferior de uma laje suspensa entre raízes finas.",flutua:true},
 {id:"semente-peregrina",nome:"Semente Peregrina",classe:"simples",marca:"Casca estriada",descricao:"A semente caminha sobre raízes curtas, com um broto no alto."},
 {id:"morcego-de-musgo",nome:"Morcego de Musgo",classe:"simples",marca:"Membranas de folha",descricao:"Asa ramificada, orelhas verdes e uma fina camada de musgo no peito.",flutua:true},
 {id:"bisao-raiz-suspensa",nome:"Bisão de Raiz Suspensa",classe:"forte",marca:"Chifres voltados para baixo",descricao:"Carrega folhas sobre a cernelha e dois chifres longos que enquadram o focinho."},
 {id:"ent-cabeca-baixa",nome:"Ent de Cabeça Baixa",classe:"forte",marca:"Rosto no centro do tronco",descricao:"Os galhos mais altos nascem acima de um rosto escondido no centro da madeira."},
 {id:"escorpiao-de-cipo",nome:"Escorpião de Cipó",classe:"forte",marca:"Cauda de cipó encurvada",descricao:"Anéis amarram a cauda curva, junto às folhas que brotam das últimas juntas."},
 {id:"flor-bumerangue",nome:"Flor Bumerangue",classe:"distancia",marca:"Frutos pendentes",descricao:"Seis brácteas torcidas sustentam uma corola sob a qual pendem cinco frutos.",flutua:true},
 {id:"garca-de-galho",nome:"Garça de Galho",classe:"elite",marca:"Penas de folha sobrepostas",descricao:"As pernas longas equilibram a garça que espreita por cima dos galhos."},
 {id:"caracol-de-bruma",nome:"Caracol de Bruma",classe:"suporte",marca:"Concha de jardim",descricao:"Um jardim cresce sobre a concha em espiral, e a taça dianteira guarda a bruma."},
 {id:"macaco-dos-pendoes",nome:"Macaco dos Pendões",classe:"subchefe",marca:"Mãos no galho suspenso",descricao:"As mãos fechadas no galho deixam os pés e a cauda bem acima do chão.",flutua:true},
 {id:"ancia-da-laje",nome:"Anciã da Laje",classe:"chefe",marca:"Árvore de cabeça para baixo",descricao:"Braços enraizados na pedra sustentam a criatura sob a laje, cercada de folhas pendentes.",flutua:true},
] as const satisfies readonly FichaBestiario[];
export type IdMobBosque=typeof BESTIARIO_BOSQUE[number]["id"];
