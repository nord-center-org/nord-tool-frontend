/** A posição é compartilhada pelo dano, desenho 3D, desenho 2D e todas as cartas.
 * O índice zero mantém a mesma fase absoluta ao adicionar/remover luas.
 * Distribuição exata a 2π/n; apenas as decorações de cada estilo podem oscilar. */
export const RAIO_ORBITA_WILDDRAW=1.32;
export const VELOCIDADE_ORBITA_WILDDRAW=.047;
export const ALTURA_ORBITA_WILDDRAW=.32;
export function posicaoOrbitaWilddraw(passo:number,i:number,n:number){
 const a=passo*VELOCIDADE_ORBITA_WILDDRAW+i*Math.PI*2/Math.max(1,n);
 return {a,x:Math.cos(a)*RAIO_ORBITA_WILDDRAW,y:Math.sin(a)*RAIO_ORBITA_WILDDRAW,z:ALTURA_ORBITA_WILDDRAW};
}

/** Sentinela: todas as luas do grupo partilham o perímetro da torre até o colapso.
 * Após a perda da torre, cada jogador recupera seu próprio anel no chão. */
type JogadorDeOrbita={id:number;hp:number;x:number;y:number;órbitas:readonly unknown[]};
type TorreDeOrbita={x:number;y:number;integridade:number; sinalDano:number};
export function layoutOrbitaDoJogadorWilddraw(j:JogadorDeOrbita,jogadores:readonly JogadorDeOrbita[],defesa?:TorreDeOrbita){
 const ativa=!!defesa&&defesa.integridade>0;
 if(!ativa)return {x:j.x,y:j.y,raio:RAIO_ORBITA_WILDDRAW,indiceBase:0,total:j.órbitas.length,altura:defesa?.integridade===0?.14:ALTURA_ORBITA_WILDDRAW,torre:false};
 const vivos=jogadores.filter(p=>p.hp>0).sort((a,b)=>a.id-b.id);
 const indiceBase=vivos.filter(p=>p.id<j.id).reduce((n,p)=>n+p.órbitas.length,0),total=vivos.reduce((n,p)=>n+p.órbitas.length,0);
 return {x:defesa.x,y:defesa.y,raio:jogadores.length===1?1.85:2.72,indiceBase,total,altura:.14,torre:true};
}
export function posicaoOrbitaDoJogadorWilddraw(passo:number,i:number,j:JogadorDeOrbita,jogadores:readonly JogadorDeOrbita[],defesa?:TorreDeOrbita){
 const l=layoutOrbitaDoJogadorWilddraw(j,jogadores,defesa),p=posicaoOrbitaWilddraw(passo,l.indiceBase+i,l.total);
 return {a:p.a,x:l.x+p.x*l.raio/RAIO_ORBITA_WILDDRAW,y:l.y+p.y*l.raio/RAIO_ORBITA_WILDDRAW,z:l.altura};
}
