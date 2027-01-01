export type RotuloEspacial = {x:number;y:number;meia:number;altura:number};
/** Prioriza posições perto da nave, mas procura todo o campo quando oito vagas se juntam. */
export function posicionarRotuloEspacial(px:number,py:number,meia:number,altura:number,limiteSuperior:number,w:number,h:number,ocupados:readonly RotuloEspacial[]):RotuloEspacial {
 const margem=3,alto=Math.max(limiteSuperior,altura/2),baixo=Math.max(alto,h-altura/2);
 const limitarX=(x:number)=>Math.max(meia,Math.min(Math.max(meia,w-meia),x));
 const limitarY=(y:number)=>Math.max(alto,Math.min(baixo,y));
 const livre=(x:number,y:number)=>ocupados.every(r=>Math.abs(x-r.x)>=meia+r.meia+margem||Math.abs(y-r.y)>=(altura+r.altura)/2+margem);
 const origem=py<alto+altura?py+altura:py-altura;
 const inicial={x:limitarX(px),y:limitarY(origem),meia,altura};
 if(livre(inicial.x,inicial.y))return inicial;
 let melhor:RotuloEspacial|undefined,dist=Infinity;
 for(let linha=-7;linha<=7;linha++)for(let coluna=-4;coluna<=4;coluna++){
  const x=limitarX(px+coluna*(2*meia+margem)),y=limitarY(origem+linha*(altura+margem));
  const d=(x-px)**2+(y-origem)**2;
  if(d>=dist||!livre(x,y))continue;
  dist=d;melhor={x,y,meia,altura};
 }
 return melhor??inicial;
}
