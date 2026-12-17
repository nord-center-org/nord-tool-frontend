import { RODADAS_COPA, type RodadasCopa } from "./copa.ts";
import type { Dificuldade } from "./bombas.ts";
import { configPadrao, JOGAVEIS, type ConfigJogo } from "./registroJogos.ts";

import { ehNaveRun } from "./runGun.ts";

interface PreferenciasJogos {
  partidas: Record<string, ConfigJogo>;
  dificuldadeFormula: Dificuldade;
}
const chave = (usuario: number) => "@NordGames:preferencias:v1:" + usuario;
const dificuldade = (valor: unknown): valor is Dificuldade => valor === "facil" || valor === "medio" || valor === "dificil";

export function lerPreferenciasJogos(storage: Pick<Storage,"getItem"> | undefined, usuario?: number): PreferenciasJogos {
  const preferencias: PreferenciasJogos = { partidas: {}, dificuldadeFormula: "medio" };
  if (usuario == null) return preferencias;
  try {
    const bruto = JSON.parse(storage?.getItem(chave(usuario)) ?? "null");
    if (!bruto || typeof bruto !== "object") return preferencias;
    if (dificuldade(bruto.dificuldadeFormula)) preferencias.dificuldadeFormula = bruto.dificuldadeFormula;
    for (const [jogo, def] of Object.entries(JOGAVEIS)) {
      const c = bruto.partidas?.[jogo];
      if (!c || typeof c !== "object") continue;
      const padrao = configPadrao(jogo);
      preferencias.partidas[jogo] = {
        ...(jogo === "run" && ehNaveRun(c.naveRun) ? { naveRun:c.naveRun } : {}),
        modo: def.modos.some(m => m.valor === c.modo) ? c.modo : padrao.modo,
        cenario: def.cenarios.some(m => m.valor === c.cenario) ? c.cenario : padrao.cenario,
        bots: Number.isInteger(c.bots) && c.bots >= 0 && c.bots <= 7 ? c.bots : padrao.bots,
        dificuldade: dificuldade(c.dificuldade) ? c.dificuldade : padrao.dificuldade,
        vitorias: Number.isInteger(c.vitorias) && c.vitorias >= 1 && c.vitorias <= 5 ? c.vitorias : padrao.vitorias,
        formato: c.formato === "unica" || RODADAS_COPA.includes(c.formato as RodadasCopa) ? c.formato : padrao.formato,
      };
    }
  } catch { /* escolha padrao se o navegador bloquear o armazenamento */ }
  return preferencias;
}

export function salvarPreferenciasJogos(storage: Pick<Storage,"setItem"> | undefined, usuario: number | undefined, valor: PreferenciasJogos) {
  if (usuario == null) return;
  try { storage?.setItem(chave(usuario), JSON.stringify(valor)); } catch { /* mantem o ajuste durante a visita */ }
}

export function armazenamentoJogos(): Storage | undefined {
  try { return typeof window === "undefined" ? undefined : window.localStorage; }
  catch { return undefined; }
}
