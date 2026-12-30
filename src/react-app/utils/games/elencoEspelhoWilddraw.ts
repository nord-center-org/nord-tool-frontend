/** Atualização de elenco de uma mesma partida não pode trocar ou remover vagas. */
export function mesmaPartidaEspelhoWilddraw(a:import("./espelho.ts").PartidaEspelho,b:import("./espelho.ts").PartidaEspelho){
 return a.jogo==="limiar"&&b.jogo==="limiar"&&a.numero===b.numero&&a.eu===b.eu&&a.modo===b.modo&&a.cenario===b.cenario&&a.soControle===b.soControle&&a.vitoriasParaVencer===b.vitoriasParaVencer;
}
export function elencoEstendidoWilddraw(a:import("./espelho.ts").PartidaEspelho,b:import("./espelho.ts").PartidaEspelho){
 return mesmaPartidaEspelhoWilddraw(a,b)&&b.vagas.length>=a.vagas.length&&b.vagas.length<=8&&a.vagas.every((v,i)=>v.nome===b.vagas[i].nome&&v.bot===b.vagas[i].bot&&JSON.stringify(v.avatar)===JSON.stringify(b.vagas[i].avatar));
}
