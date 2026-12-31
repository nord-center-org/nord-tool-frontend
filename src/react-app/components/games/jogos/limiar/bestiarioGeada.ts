import type { FichaBestiario } from "./bestiarioJardim.ts";
export const BESTIARIO_GEADA=[
  {id:"aranha-estufa",nome:"Tecelã de Vidro",classe:"simples",marca:"Oito pernas de armação",descricao:"Uma aranha baixa de estrutura metálica e abdômen de vidro fosco. Pequenos rebites prendem os painéis à carapaça."},
  {id:"lebre-neve",nome:"Lebre da Nevasca",classe:"simples",marca:"Orelhas longas e patas traseiras largas",descricao:"Pelo branco em camadas, cauda curta e bordas azuladas nas orelhas. As patas largas lembram raquetes de neve."},
  {id:"salamandra-geada",nome:"Salamandra de Cristal",classe:"simples",marca:"Dorso serrilhado e cauda longa",descricao:"Cristais crescem ao longo da coluna, entre a pele escura e a cauda que se arrasta no gelo."},
  {id:"urso-bruma",nome:"Urso da Bruma Branca",classe:"forte",marca:"Ombros altos e garras de gelo",descricao:"Uma massa de pelo marfim, ombros encrostados e grandes patas achatadas, feitas para abrir caminho na neve."},
  {id:"caranguejo-tanque",nome:"Caranguejo do Tanque Frio",classe:"forte",marca:"Uma pinça enorme e outra afiada",descricao:"Saiu de um tanque rompido. No casco, placas abertas expõem a crosta azul; as duas pinças têm funções e formas distintas."},
  {id:"jardineiro-estufa",nome:"Jardineiro da Estufa",classe:"forte",marca:"Barril de gelo, chaminé e pá",descricao:"Um autômato de manutenção com caldeira compacta e uma pá no lugar da mão. Gelo toma as juntas, mas as dobradiças continuam visíveis."},
  {id:"olho-bruma",nome:"Olho da Bruma",classe:"distancia",marca:"Lente suspensa entre garras",descricao:"Três garras enquadram uma lente de gelo que denuncia para onde a criatura se prepara para disparar.",flutua:true},
  {id:"lanceiro-pista",nome:"Lanceiro do Lago Liso",classe:"elite",marca:"Lâmina de gelo, patins e manto",descricao:"Protetor das passarelas congeladas. Armadura estreita, postura inclinada e lâminas nos pés dão a impressão de que ele nunca para."},
  {id:"sino-orvalho",nome:"Sino de Orvalho",classe:"suporte",marca:"Três sinos sob um aro de cobre",descricao:"O suporte se reconhece pelos sinos e pelo brilho âmbar. Representa reforços de velocidade, resistência ou força.",flutua:true},
  {id:"serpe-encanada",nome:"Serpe dos Dutos",classe:"subchefe",marca:"Corpo em espiral e crista metálica",descricao:"Uma serpente articulada se ergue sobre a própria cauda. As placas de metal lembram tubos recuperados das estufas."},
  {id:"draco-inverno",nome:"Draco da Estufa Partida",classe:"chefe",marca:"Asas em vitrais quebrados",descricao:"Um dragão quadrúpede carrega caixilhos de cobre nas asas. Vãos entre os vidros e o peito iluminado marcam sua silhueta."},
] as const satisfies readonly FichaBestiario[];
export type IdMobGeada=(typeof BESTIARIO_GEADA)[number]["id"];
