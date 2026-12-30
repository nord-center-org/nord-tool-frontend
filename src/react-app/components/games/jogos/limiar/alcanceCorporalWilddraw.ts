/** Distância centro a centro, com espaço para a silhueta e preparação do golpe. */
export function alcanceCorporalWilddraw(tipo:string,classe?:string){
  if(tipo!=="muda"&&tipo!=="vesper")return undefined;
  if(classe==="elite")return {parada:.80,golpe:.88};
  if(classe==="forte"||tipo==="vesper")return {parada:.71,golpe:.80};
  return {parada:.65,golpe:.74};
}
type Ponto={x:number;y:number};
export function caminhoCorporalLivre(a:Ponto,b:Ponto,anda:((x:number,y:number)=>boolean)|undefined,pedras:readonly (Ponto&{r:number;tipo:string})[]){
  const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;
  if(d2<1e-8)return true;
  for(const p of pedras){
    if(p.tipo!=="pedra")continue;
    const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/d2));
    if(Math.hypot(a.x+dx*t-p.x,a.y+dy*t-p.y)<p.r)return false;
  }
  const n=Math.ceil(Math.sqrt(d2)/.18);
  for(let i=1;i<n;i++)if(anda&&!anda(a.x+dx*i/n,a.y+dy*i/n))return false;
  return true;
}