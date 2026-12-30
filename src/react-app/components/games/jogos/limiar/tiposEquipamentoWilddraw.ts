export const SLOTS_EQUIPAMENTO = [
  ["arco","Arma"],["armaReserva","Arma reserva"],["cabeca","Cabeça"],["torso","Torso"],["maos","Mãos"],["pernas","Pernas"],["pes","Pés"],
  ["manto","Manto"],["amuleto","Amuleto"],["anel1","Anel I"],["anel2","Anel II"],
  ["familiar","Familiar permanente"],["familiarEquip","Equipamento de familiar"],
] as const;
export type SlotEquipamento = typeof SLOTS_EQUIPAMENTO[number][0];
export const ATRIBUTOS_EQUIPAMENTO = [["dano","Dano"],["vida","Vida"],["defesa","Defesa"],["velocidade","Velocidade"],["critico","Crítico"],["esquiva","Esquiva"],["resistencia","Resistência"],["familiar","Força do familiar"]] as const;
export type AtributosEquipamento=Partial<Record<typeof ATRIBUTOS_EQUIPAMENTO[number][0],number>>;
export type TipoEquipamento=Exclude<SlotEquipamento,"anel1"|"anel2"|"armaReserva">|"anel";
export type RaridadeEquipamento="comum"|"incomum"|"rara"|"epica";
export type FichaEquipamento={id:string; nome:string; tipo:TipoEquipamento; descricao:string; atributos:AtributosEquipamento; raridade?:RaridadeEquipamento; bioma?:string; fonte?:"elite"|"chefe"; visualBase?:string};
export type OrigemLootWilddraw={partida:string;vaga:number;capitulo:number;evento:number;bioma:string;fonte:"elite"|"chefe"};
export type EquipamentoVisualWilddraw=Partial<Record<SlotEquipamento,string>>;
