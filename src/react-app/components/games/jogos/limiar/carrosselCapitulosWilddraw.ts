import type { CapituloWilddraw } from "./campanhaWilddraw.ts";

/** Navega só pelos capítulos gravados desta campanha; o atual também está sempre disponível. */
export function carrosselCapitulosWilddraw(atual:CapituloWilddraw,historico:readonly CapituloWilddraw[]|undefined,escolhido:number|null){
  const disponiveis=new Map<number,CapituloWilddraw>();
  for(const c of historico??[]){
    if(c.raiz===atual.raiz&&Number.isSafeInteger(c.capitulo)&&c.capitulo>=1&&c.capitulo<=atual.capitulo)
      disponiveis.set(c.capitulo,c);
  }
  disponiveis.set(atual.capitulo,atual);
  const lista=[...disponiveis.values()].sort((a,b)=>a.capitulo-b.capitulo);
  const exibido=(escolhido===null?undefined:disponiveis.get(escolhido))??atual;
  const i=lista.findIndex(c=>c.capitulo===exibido.capitulo);
  return {exibido,anterior:lista[i-1],proximo:lista[i+1]};
}
