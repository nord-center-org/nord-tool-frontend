const PERFIS={
  muda:{vida:28,velocidade:.014,dano:6,intervalo:162,primeiro:145},
  vesper:{vida:19,velocidade:.023,dano:4,intervalo:146,primeiro:128},
  vigia:{vida:53,velocidade:.010,dano:9,intervalo:400,primeiro:240},
  colosso:{vida:180,velocidade:.008,dano:17,intervalo:430,primeiro:280},
} as const;
export function inimigoSentinela(tipo:keyof typeof PERFIS,onda:number,jogadores:number){
  const p=PERFIS[tipo],cresce=Math.min(36,Math.max(0,onda-1));
  return {
    vida:Math.round(p.vida*(1+.055*cresce+.16*Math.max(0,jogadores-1))),
    velocidade:p.velocidade*(1+Math.min(.30,cresce*.010)),
    dano:Math.round(p.dano*(1+.045*cresce)),
    intervalo:Math.round(p.intervalo*(1-Math.min(.18,cresce*.005))),
    primeiroAtaque:p.primeiro,
    alcance:tipo==="colosso"?7.4:tipo==="vigia"?6.3:0,
    distanciaMira:tipo==="vigia"?1.65:.49,
  };
}

type Ponto={x:number;y:number};
export const margemSentinela=1.59;
export function entradaSentinela(
  lado:number, largura:number, altura:number, rng:()=>number,
  podeAndar:(x:number,y:number)=>boolean, ocupados:readonly Ponto[],
):Ponto{
  const m=margemSentinela;
  const vertical=lado%2===0,oposto=lado>=2;
  const borde=vertical?(oposto?largura-m:m):(oposto?altura-m:m);
  const alcance=vertical?altura:largura;
  const ponto=(t:number)=>vertical?{x:borde,y:t}:{x:t,y:borde};
  let melhor=ponto(alcance/2),dist=-1;
  for(let i=0;i<9;i++){
    const p=ponto(i===8?alcance/2:2+Math.max(0,alcance-4)*rng());
    if(!podeAndar(p.x,p.y))continue;
    const d=ocupados.reduce((menor,o)=>Math.min(menor,Math.hypot(p.x-o.x,p.y-o.y)),alcance);
    if(d>dist){melhor=p;dist=d;}
    if(d>=1.45)break;
  }
  return melhor;
}
