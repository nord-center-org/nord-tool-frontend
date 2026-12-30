import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_BIBLIOTECA=[
 {id:"traca-folio",nome:"Traça de Fólio",classe:"simples",marca:"Asas de manuscrito",descricao:"As asas têm margens manchadas e linhas de uma escrita quase apagada."},
 {id:"rato-lacre",nome:"Rato do Lacre",classe:"simples",marca:"Bolsa selada em cera",descricao:"Carrega a correspondência atrasada da biblioteca numa bolsa de couro costurada."},
 {id:"sapo-mata-borrao",nome:"Sapo Mata-Borrão",classe:"simples",marca:"Mata-borrão nas costas",descricao:"As manchas da pele lembram tinta derramada; as correias seguram o mata-borrão."},
 {id:"encadernador-raiz",nome:"Encadernador de Raiz",classe:"forte",marca:"Prensa de madeira viva",descricao:"Uma prensa de encadernação anda sobre raízes e protege o livro entre as travessas."},
 {id:"javali-fechos",nome:"Javali de Fechos",classe:"forte",marca:"Lombada de couro",descricao:"Três placas curvas reforçam o dorso, presas por fechos de latão."},
 {id:"caranguejo-fichario",nome:"Caranguejo de Fichário",classe:"forte",marca:"Gavetas etiquetadas",descricao:"Ergue a pinça maior e leva consigo um fichário que nunca fecha direito."},
 {id:"corvo-tinteiro",nome:"Corvo Tinteiro",classe:"distancia",marca:"Tinteiro de viagem",descricao:"Carrega um frasco de tinta no pescoço e plana sobre as estantes.",flutua:true},
 {id:"indexador-cego",nome:"Indexador Cego",classe:"elite",marca:"Pergaminho à mão",descricao:"Lê pelo relevo da escrita sob o capuz e guarda o índice num rolo selado."},
 {id:"luminaria-margem",nome:"Luminária de Margem",classe:"suporte",marca:"Farol de vidro âmbar",descricao:"A haste curva leva um lampião que guia as criaturas pelos corredores escuros."},
 {id:"leao-lombadas",nome:"Leão das Lombadas",classe:"subchefe",marca:"Pilha de tomos",descricao:"As mechas da juba lembram capas gastas. Carrega no dorso os volumes da ala fechada."},
 {id:"serpe-arquivo",nome:"Serpe do Arquivo",classe:"chefe",marca:"Gola de páginas dobradas",descricao:"O corpo se enrola sobre o chão enquanto a gola de pergaminho enquadra a cabeça."},
] as const satisfies readonly FichaBestiario[];
export type IdMobBiblioteca=typeof BESTIARIO_BIBLIOTECA[number]["id"];
