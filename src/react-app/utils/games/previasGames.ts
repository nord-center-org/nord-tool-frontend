/** Manifesto vazio por padrão: mídia somente após RN-01/E005, com hash/procedência e orçamento aprovados. */
export interface PreviaGame { jogo:string; arquivo:string; sha256:string; bytes:number }
export const PREVIAS_GAMES: readonly PreviaGame[] = [];
export function previaDoJogo(id:string, entradas:readonly PreviaGame[]=PREVIAS_GAMES):PreviaGame|null {
  if(!/^[a-z0-9-]{1,48}$/.test(id))return null;
  const p=entradas.find(e=>e.jogo===id);
  if(!p||!/^[a-f0-9]{64}$/.test(p.sha256)||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>2_000_000)return null;
  // Mesma origem, nome versionado pelo hash; nenhuma URL de terceiros.
  return p.arquivo===`/games-player/previas/${id}-${p.sha256.slice(0,12)}.webm`?p:null;
}
