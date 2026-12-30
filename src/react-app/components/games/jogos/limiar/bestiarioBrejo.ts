import type { FichaBestiario } from "./bestiarioJardim.ts";
export const BESTIARIO_BREJO=[
  {id:"sanguessuga",nome:"Sanguessuga das Estacas",classe:"simples",marca:"Corpo arqueado e ventosa circular",descricao:"O corpo sanfonado avança colado às passarelas; a ventosa se ergue como um pequeno funil."},
  {id:"sapo-taboa",nome:"Sapo da Taboa",classe:"simples",marca:"Patas abertas e garganta larga",descricao:"Um sapo baixo e úmido, com pintas de ferrugem e uma barriga clara que se destaca na água escura."},
  {id:"garca-lodo",nome:"Garça do Lodo",classe:"simples",marca:"Pernas finas e bico em agulha",descricao:"O pescoço em S e as longas pernas denunciam a ave mesmo quando seu corpo se mistura à neblina."},
  {id:"jacare-tronco",nome:"Jacaré Tronco-Oco",classe:"forte",marca:"Mandíbula baixa e dorso de casca",descricao:"Sob a casca úmida há um réptil comprido. Pontas de madeira e musgo quebram a linha do dorso."},
  {id:"cagado-balsa",nome:"Cágado-Balsa",classe:"forte",marca:"Casco de tábuas e grossas amarras",descricao:"Carrega uma balsa antiga nas costas. Tábuas abertas e cordas encharcadas formam um casco desproporcional."},
  {id:"badalo-quebrado",nome:"Badalo Quebrado",classe:"forte",marca:"Braço em forma de pêndulo",descricao:"Um carregador de madeira retorcida arrasta o badalo de um sino, preso a um só braço."},
  {id:"mosca-lamparina",nome:"Mosca-Lamparina",classe:"distancia",marca:"Dois pares de asas e abdômen âmbar",descricao:"O brilho atrás das asas finas denuncia o ataque mesmo na neblina.",flutua:true},
  {id:"barqueiro-brejo",nome:"Barqueiro do Brejo",classe:"elite",marca:"Chapéu amplo, remo e capa de junco",descricao:"Parece um viajante até erguer o remo. A capa escura encobre a maior parte do corpo."},
  {id:"sineira-boia",nome:"Sineira de Cortiça",classe:"suporte",marca:"Sino sob uma boia de cortiça",descricao:"O sino oscila entre três lanternas de reforço. A moldura flutua sobre a água.",flutua:true},
  {id:"hidra-juncos",nome:"Hidra dos Juncos",classe:"subchefe",marca:"Três cabeças sobre um corpo pantanoso",descricao:"Três pescoços saem de um tronco de raízes. Cada cabeça tem comprimento e inclinação diferentes."},
  {id:"campanario-andante",nome:"Campanário Andante",classe:"chefe",marca:"Torre nas costas e raízes como pernas",descricao:"Um campanário partido caminha sobre quatro raízes enormes. O sino de bronze aparece entre as traves molhadas."},
] as const satisfies readonly FichaBestiario[];
export type IdMobBrejo=(typeof BESTIARIO_BREJO)[number]["id"];
