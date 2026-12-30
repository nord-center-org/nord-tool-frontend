/** Sinal visual específico para lâminas reais: combina modificadores
 * sem reservar novos bits na codificação de projéteis. */
export const LAMINA_ESCRITA=1;
export const LAMINA_TEMPERA=2;
export const LAMINA_IRMA=4;
export function visualLaminaWilddraw(cartas:readonly string[],els:readonly string[],periodica:boolean){
 return (cartas.includes("escrita")&&els.length>0?LAMINA_ESCRITA:0)|(periodica&&cartas.includes("têmpera")?LAMINA_TEMPERA:0)|(periodica&&cartas.includes("duplo")?LAMINA_IRMA:0);
}
