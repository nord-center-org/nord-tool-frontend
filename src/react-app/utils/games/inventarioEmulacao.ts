/** Capacidade da sala, não uma promessa de compatibilidade de cada cartucho. */
export const VAGAS_SALA_SNES = 5;
export type PlataformaEmulada = "snes" | "ps2";
export type OrigemEmulada = "catalogo" | "local";
export type EntradaEmulada = "sala-snes" | "ps2-catalogo" | "ps2-local";

export function inventarioEmulacao(tipo: PlataformaEmulada, origem: OrigemEmulada, snesHabilitado: boolean) {
  if (tipo === "ps2") return {
    plataforma: "PlayStation 2", nucleo: "Play! (WebAssembly)",
    selo: "Solo · 1 controle", statusOnline: "Online incompatível", vagasSala: null, capacidadeInterface: 1,
    entrada: (origem === "local" ? "ps2-local" : "ps2-catalogo") as EntradaEmulada,
    detalhe: "Jogo neste aparelho. O núcleo web não oferece sincronização online comprovada. A interface atual reconhece um controle; coop e multitap ainda não são anunciados.",
  };
  const compartilhado = origem === "catalogo";
  const disponivel = compartilhado && snesHabilitado;
  return {
    plataforma: "Super Nintendo", nucleo: "LakeSnes (WebAssembly)",
    selo: !compartilhado ? "Sala: catálogo" : disponivel ? "Coop · até 5*" : "Online indisponível",
    statusOnline: !compartilhado ? "Online indisponível neste cartucho local" : disponivel ? "Online disponível" : "Online desativado neste ambiente",
    vagasSala: disponivel ? VAGAS_SALA_SNES : null, capacidadeInterface: disponivel ? 1 : 0,
    entrada: disponivel ? "sala-snes" as EntradaEmulada : null,
    detalhe: !compartilhado ? "Este cartucho só está neste aparelho. Use a versão do catálogo compartilhado para abrir uma sala."
      : !snesHabilitado ? "As salas SNES estão desativadas neste ambiente."
      : "Solo ou coop pela mesma sala. Duas portas padrão; até 5 controles apenas com cartucho compatível com Multitap.",
  };
}

/** Sem metadado por título, somente Solo é garantido pelo filtro; vagas da sala não provam multiplayer do título. */
export function correspondeCapacidadeEmulada(info: ReturnType<typeof inventarioEmulacao>, jogadores: number | null, somenteDisponiveis: boolean): boolean {
  if (somenteDisponiveis && !info.entrada) return false;
  return jogadores === null || jogadores === 1 && info.capacidadeInterface === 1;
}
