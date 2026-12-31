// Créditos e licenças (SPEC-40 E009): o JSON vem de `node scripts/licencas.mjs gerar public/creditos.json`, no build.

export type Credito = { origem: "npm" | "cargo"; nome: string; versao: string; licenca: string };
export type Creditos = { geradoEm: string; dependencias: Credito[] };

const MAXIMO = 5000;

/** Aceita só o formato que o script grava; o resto vira null (arquivo ausente, velho ou alterado). */
export function lerCreditos(dado: unknown): Creditos | null {
  if (!dado || typeof dado !== "object") return null;
  const { geradoEm, dependencias } = dado as Record<string, unknown>;
  if (typeof geradoEm !== "string" || !Array.isArray(dependencias) || dependencias.length > MAXIMO) return null;
  const lista: Credito[] = [];
  for (const d of dependencias) {
    if (!d || typeof d !== "object") return null;
    const { origem, nome, versao, licenca } = d as Record<string, unknown>;
    if ((origem !== "npm" && origem !== "cargo") || typeof nome !== "string" || typeof versao !== "string" || typeof licenca !== "string") return null;
    lista.push({ origem, nome, versao, licenca });
  }
  return { geradoEm, dependencias: lista };
}

/** Todas as palavras do termo têm de aparecer no nome ou na licença, sem diferença de maiúsculas. */
export function filtrarCreditos(lista: Credito[], termo: string): Credito[] {
  const palavras = termo.toLowerCase().split(/\s+/).filter(Boolean);
  if (!palavras.length) return lista;
  return lista.filter(d => {
    const texto = `${d.nome} ${d.licenca}`.toLowerCase();
    return palavras.every(p => texto.includes(p));
  });
}

/** Quantas dependências usam cada licença, da mais comum para a menos. */
export function contarLicencas(lista: Credito[]): [string, number][] {
  const contagem = new Map<string, number>();
  for (const d of lista) contagem.set(d.licenca, (contagem.get(d.licenca) ?? 0) + 1);
  return [...contagem].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
