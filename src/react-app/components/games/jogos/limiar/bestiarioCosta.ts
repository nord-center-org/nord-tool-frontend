import type {FichaBestiario} from "./bestiarioJardim.ts";
export const BESTIARIO_COSTA=[
  {id:"sirizinho-do-casco",nome:"Siri do Casco",classe:"simples",marca:"Casco de barril",descricao:"Seis patas de junta escura cercam um casco roubado de um barril."},
  {id:"lesma-de-breia",nome:"Lesma de Breia",classe:"simples",marca:"Rastro de piche",descricao:"A pele escura envolve guelras salmão e um olho em cada antena."},
  {id:"garca-dos-destrocos",nome:"Garça dos Destroços",classe:"simples",marca:"Bico de leme",descricao:"Pernas compridas e um bico afiado como a ponta de um leme partido."},
  {id:"afogado-do-cais",nome:"Afogado do Cais",classe:"forte",marca:"Capa de rede",descricao:"Um marinheiro sem rosto arrasta rede rasgada, boias e pesos de chumbo."},
  {id:"moreia-do-escovem",nome:"Moreia do Escovém",classe:"forte",marca:"Argola de ferro",descricao:"Uma moreia faz o ninho na abertura por onde passava a corrente da âncora."},
  {id:"tatu-dos-destrocos",nome:"Tatu dos Destroços",classe:"forte",marca:"Vértebras de madeira",descricao:"Ripas de um bote se sobrepõem no dorso e arqueiam até a cauda."},
  {id:"ostra-do-refluxo",nome:"Ostra do Refluxo",classe:"distancia",marca:"Jato de maré",descricao:"Duas valvas estriadas protegem três sifões azulados no centro."},
  {id:"cavaleiro-do-lastro",nome:"Cavaleiro do Lastro",classe:"elite",marca:"Âncora de proa",descricao:"O elmo de mergulho e o lastro de bronze pesam em cada passada."},
  {id:"medusa-das-boias",nome:"Medusa das Boias",classe:"suporte",marca:"Auréola de boias",descricao:"Cordames e flutuadores cercam o manto. Seus pulsos fortalecem as criaturas da costa.",flutua:true},
  {id:"caranguejo-da-mare",nome:"Quebra-Mar",classe:"subchefe",marca:"Pinça de destroços",descricao:"Um caranguejo gigante cresceu sob o casco rachado de um bote. Uma pinça tem o dobro do tamanho da outra."},
  {id:"rainha-do-naufragio",nome:"Rainha do Naufrágio",classe:"chefe",marca:"Galeão nos ombros",descricao:"Dois mastros partidos despontam do galeão que a criatura carrega sobre seis tentáculos."},
] as const satisfies readonly FichaBestiario[];
export type IdMobCosta=(typeof BESTIARIO_COSTA)[number]["id"];
