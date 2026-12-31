export const COSMETICOS_FICHAS_EVENTO_WILDDRAW=[
 {id:"cosmetico-insignia-mensal",nome:"Insígnia da Vigília",descricao:"Estrela azul presa a um broche de prata. Só aparência.",tipo:"mensal"},
 {id:"cosmetico-lacre-sazonal",nome:"Lacre do Festival",descricao:"Talismã da lanterna dourada. Só aparência.",tipo:"sazonal"},
] as const;
export type CosmeticoFichaEventoId=typeof COSMETICOS_FICHAS_EVENTO_WILDDRAW[number]["id"];
export const cosmeticoFichaEventoValido=(id:unknown):id is CosmeticoFichaEventoId=>COSMETICOS_FICHAS_EVENTO_WILDDRAW.some(c=>c.id===id);
