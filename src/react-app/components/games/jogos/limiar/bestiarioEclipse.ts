import type { FichaBestiario } from "./bestiarioJardim.ts";
export const BESTIARIO_ECLIPSE=[
  {id:"pavio",nome:"Pavio Errante",classe:"simples",marca:"Vela quebrada sobre pés de bronze",descricao:"O fogo violeta ilumina a cera escorrida e a pequena máscara que protege o pavio."},
  {id:"escorpiao-meridiano",nome:"Escorpião do Meridiano",classe:"simples",marca:"Cauda em gancho com ponteiro dourado",descricao:"Placas de obsidiana e traços de bronze marcam a criatura que habita sob os relógios das ruínas."},
  {id:"chacal",nome:"Chacal de Duas Luas",classe:"simples",marca:"Orelhas altas e dois discos laterais",descricao:"Focinho fino, patas longas e dois pequenos discos acompanham a cabeça. O dourado aparece apenas nos encaixes."},
  {id:"sarcofago",nome:"Sarcófago Desperto",classe:"forte",marca:"Tampa peitoral e garras de pedra",descricao:"Uma tampa de pedra se abre sobre uma caixa erguida. Braços largos suportam o peso da moldura e dos fechos quebrados."},
  {id:"bufalo-eclipse",nome:"Búfalo de Obsidiana",classe:"forte",marca:"Dois chifres de crescente",descricao:"Costas baixas, peito blindado e chifres largos. Uma lua dourada marca a testa entre as placas de obsidiana."},
  {id:"tentaculo-urna",nome:"Urna das Seis Mãos",classe:"forte",marca:"Ânfora alta sobre seis tentáculos",descricao:"Alças remendadas e cerâmica rachada escondem a criatura. Seis braços afilados saem de baixo da urna."},
  {id:"corvo-astrolabio",nome:"Corvo do Astrolábio",classe:"distancia",marca:"Asas dentadas e mira no peito",descricao:"Penas de pedra se abrem como lâminas. A lente entre as asas denuncia a direção do próximo ataque.",flutua:true},
  {id:"juiz-crepusculo",nome:"Juiz do Crepúsculo",classe:"elite",marca:"Máscara bipartida e manto em faixas",descricao:"Um contorno alto e estreito. O lado iluminado da máscara encara o jogador, enquanto o outro se perde na penumbra."},
  {id:"astronomo-oculto",nome:"Astrônomo Oculto",classe:"suporte",marca:"Três corpos orbitam um eclipse",descricao:"Um suporte com órbitas entrelaçadas em volta do núcleo escuro. As três luas sinalizam os reforços dos outros inimigos.",flutua:true},
  {id:"esfinge-partida",nome:"Esfinge Partida",classe:"subchefe",marca:"Máscara humana e asas de muralha",descricao:"Um felino de pedra com máscara alta e asas cortadas como placas arrancadas do teto. O dorso tem rachaduras luminosas."},
  {id:"rei-anel",nome:"O Rei sem Sol",classe:"chefe",marca:"Coroa de eclipse e quatro braços",descricao:"A figura monumental traz um disco escuro cercado de fogo e quatro braços que contrastam com a silhueta estreita do trono."},
] as const satisfies readonly FichaBestiario[];
export type IdMobEclipse=(typeof BESTIARIO_ECLIPSE)[number]["id"];
