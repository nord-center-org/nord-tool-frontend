/** Arsenal original. Os perfis são usados na campanha casual; competições mantêm o arco padrão. */
export const ARMAS_FANTASIA_WILDDRAW={
 arco:{nome:"Arco",classe:"distância",alcance:1,intervalo:1,dano:1,velocidade:1,duasMaos:true,impacto:"perfurante",preco:90},
 besta:{nome:"Besta de broto lunar",classe:"distância",alcance:1.14,intervalo:1.40,dano:1.38,velocidade:1.18,duasMaos:true,impacto:"perfurante",preco:74},
 cajado:{nome:"Cajado de aurora",classe:"magia",alcance:.84,intervalo:1.18,dano:1.12,velocidade:.72,duasMaos:true,impacto:"magia",preco:67},
 "espada-curta":{nome:"Espada da aurora feral",classe:"corpo a corpo",alcance:.23,intervalo:.68,dano:.86,velocidade:1.32,duasMaos:false,impacto:"corte",preco:47},
 varinha:{nome:"Varinha de neblina",classe:"magia",alcance:.77,intervalo:.58,dano:.62,velocidade:1.06,duasMaos:false,impacto:"magia",preco:43},
 funda:{nome:"Funda do pedregulho",classe:"distância",alcance:.92,intervalo:.91,dano:.92,velocidade:.87,duasMaos:false,impacto:"impacto",preco:35},
 arremesso:{nome:"Adaga de arremesso",classe:"distância",alcance:.68,intervalo:.76,dano:.78,velocidade:1.24,duasMaos:false,impacto:"perfurante",preco:42},
 adaga:{nome:"Adaga de mão leve",classe:"corpo a corpo",alcance:.15,intervalo:.46,dano:.52,velocidade:1.55,duasMaos:false,impacto:"corte",preco:36},
 "espada-pesada":{nome:"Espadão de ferro antigo",classe:"corpo a corpo",alcance:.28,intervalo:1.55,dano:1.70,velocidade:.80,duasMaos:true,impacto:"corte",preco:84},
 machado:{nome:"Machado de bétula",classe:"corpo a corpo",alcance:.22,intervalo:1.05,dano:1.25,velocidade:.93,duasMaos:false,impacto:"corte",preco:53},
 "machado-pesado":{nome:"Machado de duas lâminas",classe:"corpo a corpo",alcance:.30,intervalo:1.62,dano:1.82,velocidade:.74,duasMaos:true,impacto:"corte",preco:88},
 martelo:{nome:"Martelo do ferreiro",classe:"corpo a corpo",alcance:.19,intervalo:1.21,dano:1.46,velocidade:.95,duasMaos:false,impacto:"impacto",preco:59},
 "martelo-pesado":{nome:"Malho da muralha",classe:"corpo a corpo",alcance:.26,intervalo:1.80,dano:2.05,velocidade:.68,duasMaos:true,impacto:"impacto",preco:95},
 lanca:{nome:"Lança da vigília",classe:"corpo a corpo",alcance:.38,intervalo:1.12,dano:1.18,velocidade:1.11,duasMaos:true,impacto:"perfurante",preco:62},
} as const;
export type ArmaFantasiaWilddraw=keyof typeof ARMAS_FANTASIA_WILDDRAW;
export const MODELOS_NOVOS_ARMAS_WILDDRAW=["besta","cajado","espada-curta"] as const;
export type ModeloArmaFantasiaWilddraw=typeof MODELOS_NOVOS_ARMAS_WILDDRAW[number];
export const TEMPO_TROCA_ARMA_WILDDRAW=.65;
export const LIMITE_ARMAS_PREPARADAS_WILDDRAW=2;
export function armaFantasiaValida(v:unknown):v is ArmaFantasiaWilddraw{
 return typeof v==="string"&&Object.prototype.hasOwnProperty.call(ARMAS_FANTASIA_WILDDRAW,v);
}
export const ARSENAL_WILDDRAW=(Object.keys(ARMAS_FANTASIA_WILDDRAW) as ArmaFantasiaWilddraw[]).filter(a=>a!=="arco");
export function idPecaArmaWilddraw(a:ArmaFantasiaWilddraw){return a==="arco"?"arco-freixo":"arma-"+a+"-viajante";}
export function armaDaPecaWilddraw(id?:string):ArmaFantasiaWilddraw{if(id?.startsWith("arma-")&&id.endsWith("-viajante")){const a=id.slice(5,-9);if(armaFantasiaValida(a))return a;}return "arco";}
export function perfilArmaWilddraw(arma?:ArmaFantasiaWilddraw){return ARMAS_FANTASIA_WILDDRAW[armaFantasiaValida(arma)?arma:"arco"];}

/** IDs de quadro congelados: só as novas armas recebem sufixo compacto, nunca altera o arco legado. */
const CODIGOS_ARMAS_WILDDRAW:readonly ArmaFantasiaWilddraw[]=["arco","besta","cajado","espada-curta","varinha","funda","arremesso","adaga","espada-pesada","machado","machado-pesado","martelo","martelo-pesado","lanca"];
export function codigoArmaWilddraw(a:ArmaFantasiaWilddraw){return CODIGOS_ARMAS_WILDDRAW.indexOf(a);}
export function armaDoCodigoWilddraw(c:unknown):ArmaFantasiaWilddraw|undefined{return typeof c==="number"&&Number.isInteger(c)&&c>0?CODIGOS_ARMAS_WILDDRAW[c]:undefined;}
