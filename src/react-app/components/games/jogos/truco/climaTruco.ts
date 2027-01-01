import type { NivelQualidade } from "../../render/qualidadeNordRender.ts";
import type { PresetCor } from "../../render/posNordRender.ts";

export type TemaTruco = "feltro" | "noite";
type Dupla = readonly [string, string];
interface ClimaTruco {
  nome: string; sala: Dupla; feltro: Dupla; madeira: Dupla;
  chave: string; recorte: string; hemisferio: string; solo: string;
  intensidade: number; preencher: number; ambiente: number; exposicao: number;
  foco: readonly [number, number]; cor: PresetCor; aro: string; pesponto: string; sombra: string;
}

/** Identidade de luz da mesa (não é variante de regras). Frescor do feltro sob
 * luminária âmbar de boteco, ou luz lateral azul e madeira escura da noite. */
export const CLIMAS_TRUCO: Readonly<Record<TemaTruco, ClimaTruco>> = {
  feltro: {
    nome: "Feltro verde · luz de boteco", sala: ["#14100e", "#59402b"], feltro: ["#12382b", "#52794b"],
    madeira: ["#42251b", "#ad7842"], chave: "#ffe1b0", recorte: "#a4c4a8", hemisferio: "#ffedbd",
    solo: "#38251e", intensidade: 2.3, preencher: .55, ambiente: 1.15, exposicao: 1.02,
    foco: [.38, .63], cor: "quente", aro: "#d7a865", pesponto: "#9db38a", sombra: "#162018",
  },
  noite: {
    nome: "Mesa noturna · luz de salão", sala: ["#080e20", "#293f67"], feltro: ["#12303b", "#345d70"],
    madeira: ["#261c33", "#71556b"], chave: "#b4d9ff", recorte: "#ffc18d", hemisferio: "#d6e7fe",
    solo: "#29314c", intensidade: 1.8, preencher: .92, ambiente: 1.22, exposicao: 1,
    foco: [.73, .62], cor: "frio", aro: "#c89f7e", pesponto: "#9bb2c3", sombra: "#0c1828",
  },
};
/** Cenário legado/desconhecido volta ao primeiro, sem afetar modo ou save. */
export function climaTruco(tema: unknown): ClimaTruco {
  return tema === "noite" ? CLIMAS_TRUCO.noite : CLIMAS_TRUCO.feltro;
}
/** Um teto partilhado pelo WebGL, pelo Canvas e pelos mapas de sombra. */
export function perfilLuzTruco(nivel: NivelQualidade) {
  const limites = {
    baixa: { pixels: 520_000, dpr: 1, sombra: 0 },
    media: { pixels: 850_000, dpr: 1.25, sombra: 512 },
    alta: { pixels: 1_130_000, dpr: 1.5, sombra: 1024 },
    ultra: { pixels: 1_800_000, dpr: 2, sombra: 1024 },
  } as const;
  return limites[nivel];
}
