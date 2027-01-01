import type { EstadoReliquia } from "./reliquia.ts";

/** Reserve the scoreboard above the field and keep all silhouettes inside the canvas. */
export function layoutReliquia(w:number,h:number,n:number){
  const colunas=Math.max(1,Math.min(n,w>=800?4:w>=250?2:1));
  const linhas=Math.ceil(n/colunas);
  const margem=Math.min(8,w*.025);
  const topo=Math.min(h*.50,16+linhas*37+39);
  const cartaAltura=Math.max(1,Math.min(35,(topo-16)/Math.max(1,linhas)));
  const avatar=Math.max(2,Math.min(56,w*.12,(h-topo)*.20));
  const borda=Math.min(w/2,avatar*.36+4);
  return {colunas,linhas,margem,topo,cartaAltura,avatar,
    cartaLargura:Math.max(1,(w-2*margem)/colunas),
    x:(x:number)=>borda+Math.max(0,Math.min(1,Number.isFinite(x)?x:.5))*Math.max(0,w-2*borda),
    chao:topo+(h-topo)*.74,
    amplitude:Math.min(28,Math.max(0,(h-topo)*.08))};
}

export function avisoReliquia(e:EstadoReliquia):string {
  if(e.duelo>0) return `Duelo: ${e.desafio==="corrida"?"Corrida":e.desafio==="colina"?"Rei da colina":"Eliminação"} · ${Math.ceil(e.duelo/60)} s`;
  if(e.modo==="coop") return `Chefe ${e.chefao}/3 · ${Math.max(0,e.bossHp)} HP`;
  return "Relíquia disponível · alcance o símbolo";
}
