export type DirecaoFoco="cima"|"baixo"|"esquerda"|"direita";
export interface CentroFoco {x:number;y:number}
/** Prioriza o botão mais próximo na linha/coluna pretendida, sem saltar em diagonal sem necessidade. */
export function proximoFocoNord(itens:readonly CentroFoco[],atual:number,d:DirecaoFoco){
 if(!itens.length)return -1;if(atual<0||!itens[atual])return 0;
 const a=itens[atual],horizontal=d==="esquerda"||d==="direita",sinal=d==="esquerda"||d==="cima"?-1:1;let melhor=-1,peso=Infinity;
 for(let i=0;i<itens.length;i++){if(i===atual)continue;const b=itens[i],dx=b.x-a.x,dy=b.y-a.y,avanco=sinal*(horizontal?dx:dy),lateral=Math.abs(horizontal?dy:dx);if(avanco<=1)continue;const c=avanco+lateral*3+lateral*lateral/(1+avanco);if(c<peso){peso=c;melhor=i;}}
 return melhor<0?atual:melhor;
}
export type ComandoFoco=DirecaoFoco|"a"|"b"|null;
/** Só uma ação após soltar: manter A não abre e fecha a mesma janela. */
export class BordaFocoNord { private anterior:ComandoFoco|undefined; ler(acao:ComandoFoco){const anterior=this.anterior;this.anterior=acao;return anterior===null&&acao!==null?acao:null;}reiniciar(){this.anterior=undefined;} }
