/** Pressão global por quadro, sem afetar a simulação. Preserve núcleos/formas de todos os poderes;
 * simplifique partículas secundárias/rastros quando muitas entidades compartilham a tela. */
export function orcamentoVfxWilddraw(pulsos:number,mobs:number,efeitos:number,jogadores:number,nivelMinimo=0){
 const carga=Math.max(pulsos/120,mobs/35,efeitos/24,jogadores/4);
 const nivel=Math.max(Math.max(0,Math.min(2,nivelMinimo)),carga>=2?2:carga>=1?1:0);
 return {nivel,rastro:Math.max(pulsos,nivel===2?151:nivel===1?65:0),meteor: nivel===2?17:nivel===1?8:0,lamina:nivel===2?19:nivel===1?9:0,criticos:nivel===2?12:nivel===1?22:36,faiscas:nivel===2?4:nivel===1?7:10};
}