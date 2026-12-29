/**
 * Medidor de desempenho, etapa 24 do plano NordGames: fps, p95 do quadro, chamadas de desenho e triângulos
 * num canto da tela, só em modo de teste. Liga com {@code ?medir=1} na URL ou com a chave
 * {@code nordgames:medir} = "1" no localStorage. Não envia nada para fora: os números ficam na tela.
 */
export interface InfoRender { render: { calls: number; triangles: number }; memory?: { geometries: number; textures: number } }

export interface Leitura { fps: number; p95Ms: number; chamadas: number; triangulos: number; geometrias: number; texturas: number }

/** Junta os últimos quadros (até 120) e o info do renderer numa leitura. Pura, para testar. */
export function ler(quadrosMs: readonly number[], info?: InfoRender): Leitura {
  const validos = quadrosMs.filter(q => q > 0 && q < 1000);
  const media = validos.length ? validos.reduce((a, b) => a + b, 0) / validos.length : 0;
  const ordenados = [...validos].sort((a, b) => a - b);
  const p95 = ordenados.length ? ordenados[Math.min(ordenados.length - 1, Math.floor(ordenados.length * 0.95))] : 0;
  return {
    fps: media ? Math.round(1000 / media) : 0, p95Ms: +p95.toFixed(1),
    chamadas: info?.render.calls ?? 0, triangulos: info?.render.triangles ?? 0,
    geometrias: info?.memory?.geometries ?? 0, texturas: info?.memory?.textures ?? 0,
  };
}

/** Texto do canto, curto para caber no celular. */
export function textoLeitura(l: Leitura): string {
  const tri = l.triangulos >= 1000 ? (l.triangulos / 1000).toFixed(l.triangulos >= 100_000 ? 0 : 1) + "k" : String(l.triangulos);
  return `${l.fps} fps · p95 ${l.p95Ms} ms\n${l.chamadas} chamadas · ${tri} triângulos\n${l.geometrias} geometrias · ${l.texturas} texturas`;
}

/** Modo de teste ligado pela URL ou pelo armazenamento. */
export function modoTesteLigado(busca: string, armazenamento?: { getItem(chave: string): string | null } | null): boolean {
  try { if (new URLSearchParams(busca).get("medir") === "1") return true; } catch { /* busca inválida */ }
  try { return armazenamento?.getItem("nordgames:medir") === "1"; } catch { return false; }
}

export interface MedidorDesempenho {
  readonly ligado: boolean;
  /** Chame a cada quadro com o dt em ms e o {@code renderer.info}; o texto atualiza 4 vezes por segundo. */
  registrar(dtMs: number, info?: InfoRender): void;
  leitura(): Leitura;
  destruir(): void;
}

/**
 * Cria o medidor dentro de {@code caixa} (o palco do jogo). Fora do modo de teste, não cria nada na tela
 * e {@code registrar} não faz nada, para não custar nada na partida normal.
 */
export function criarMedidorDesempenho(caixa: HTMLElement | null, ligado = typeof window !== "undefined" && modoTesteLigado(window.location.search, window.localStorage)): MedidorDesempenho {
  const quadros: number[] = [];
  let ultimaInfo: InfoRender | undefined, acumulado = 0, painel: HTMLElement | null = null;
  if (ligado && caixa && typeof document !== "undefined") {
    painel = document.createElement("pre");
    painel.setAttribute("aria-hidden", "true");
    painel.dataset.medidorDesempenho = "1";
    painel.style.cssText = "position:absolute;top:6px;right:6px;z-index:30;margin:0;padding:4px 6px;border-radius:6px;background:#000a;color:#bff7d4;font:11px/1.25 ui-monospace,monospace;pointer-events:none;white-space:pre";
    caixa.appendChild(painel);
  }
  return {
    ligado,
    registrar(dtMs, info) {
      if (!ligado) return;
      quadros.push(dtMs); if (quadros.length > 120) quadros.shift();
      if (info) ultimaInfo = { render: { calls: info.render.calls, triangles: info.render.triangles }, memory: info.memory && { geometries: info.memory.geometries, textures: info.memory.textures } };
      acumulado += dtMs;
      if (painel && acumulado >= 250) { acumulado = 0; painel.textContent = textoLeitura(ler(quadros, ultimaInfo)); }
    },
    leitura: () => ler(quadros, ultimaInfo),
    destruir() { painel?.remove(); painel = null; quadros.length = 0; },
  };
}
