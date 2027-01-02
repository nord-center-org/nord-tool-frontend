import { JOGOS } from "./catalogo.ts";
import { versaoTelemetriaValida, type ResumoJogo } from "./telemetriaGames.ts";

const JOGOS_VALIDOS = new Set(JOGOS.map(j => j.id));
export const CATEGORIAS_DIAGNOSTICO = ["desempenho", "reconexao", "falha", "jogabilidade"] as const;
export type CategoriaDiagnostico = typeof CATEGORIAS_DIAGNOSTICO[number];
export interface DiagnosticoOperacao {
  esquema: 1;
  jogo: string;
  categoria: CategoriaDiagnostico;
  metricas: Pick<ResumoJogo,"versao"|"tela"|"fpsMediana"|"fpsPior5"|"cargaMsMediana"|"partidas"|"quedas"> | null;
}
const inteiro = (valor: unknown, max: number) => typeof valor === "number" && Number.isFinite(valor) && valor >= 0 && valor <= max ? Math.round(valor) : null;

/** Composição explícita de feedback: somente campos agregados conhecidos, nenhum texto livre ou identificador.
 * As métricas só podem entrar se o chamador comprovar consentimento vigente e a mesma sessão/jogo.
 * Nada é persistido ou enviado por esta função. */
export function prepararDiagnostico(jogo: string, categoria: CategoriaDiagnostico, resumo: ResumoJogo | null, consentimentoVigente: boolean): DiagnosticoOperacao | null {
  if (!JOGOS_VALIDOS.has(jogo) || !CATEGORIAS_DIAGNOSTICO.includes(categoria)) return null;
  const relato: DiagnosticoOperacao = { esquema: 1, jogo, categoria, metricas: null };
  if (!consentimentoVigente || !resumo || resumo.jogo !== jogo || !versaoTelemetriaValida(resumo.versao) || !["celular", "tablet", "computador"].includes(resumo.tela)) return relato;
  const partidas = inteiro(resumo.partidas, 10000);
  const quedas = inteiro(resumo.quedas, 10000);
  if (partidas === null || quedas === null || quedas > partidas) return relato;
  const fpsMediana = inteiro(resumo.fpsMediana, 360);
  const fpsPior5 = inteiro(resumo.fpsPior5, 360);
  if (fpsMediana !== null && fpsPior5 !== null && fpsPior5 > fpsMediana) return relato;
  relato.metricas = { versao: resumo.versao, tela: resumo.tela, fpsMediana, fpsPior5, cargaMsMediana: inteiro(resumo.cargaMsMediana, 600000), partidas, quedas };
  return relato;
}
