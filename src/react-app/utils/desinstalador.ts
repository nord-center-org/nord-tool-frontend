/** Desinstalador, parte 1 (SPEC-40 E030): confere a lista do Exe, busca, ordena e monta a fila em lote. */

export interface Instalado {
  id: string; nome: string; versao: string; fabricante: string; tamanhoKb: number; instaladoEm: string; pasta: string; daConta: boolean; pode: boolean;
}
export type Ordem = "nome" | "tamanho" | "data";

const txt = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : 0);

export function lerInstalados(v: unknown): Instalado[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(p => {
    const x = (p && typeof p === "object" ? p : {}) as Record<string, unknown>;
    if (!/^[0-2]\|[^\\/]+$/.test(txt(x.id)) || !txt(x.nome)) return [];
    return [{
      id: txt(x.id), nome: txt(x.nome), versao: txt(x.versao), fabricante: txt(x.fabricante), tamanhoKb: num(x.tamanho_kb),
      instaladoEm: /^\d{8}$/.test(txt(x.instalado_em)) ? txt(x.instalado_em) : "", pasta: txt(x.pasta), daConta: x.da_conta === true, pode: x.pode === true,
    }];
  });
}

/** "20261201" vira "01/12/2026". */
export const dataLegivel = (d: string) => (/^\d{8}$/.test(d) ? `${d.slice(6, 8)}/${d.slice(4, 6)}/${d.slice(0, 4)}` : "");

const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function filtrar(lista: Instalado[], busca: string, ordem: Ordem): Instalado[] {
  const termos = semAcento(busca).split(/\s+/).filter(Boolean);
  const achados = lista.filter(p => termos.every(t => semAcento(`${p.nome} ${p.fabricante}`).includes(t)));
  const por: Record<Ordem, (a: Instalado, b: Instalado) => number> = {
    nome: (a, b) => a.nome.localeCompare(b.nome, "pt-BR"),
    tamanho: (a, b) => b.tamanhoKb - a.tamanhoKb || a.nome.localeCompare(b.nome, "pt-BR"),
    data: (a, b) => (b.instaladoEm || "0").localeCompare(a.instaladoEm || "0") || a.nome.localeCompare(b.nome, "pt-BR"),
  };
  return [...achados].sort(por[ordem]);
}

/** A fila em lote: só os marcados que podem sair, na ordem da lista que a pessoa vê. */
export const filaDeRemocao = (lista: Instalado[], marcados: ReadonlySet<string>) => lista.filter(p => p.pode && marcados.has(p.id));

/** Parte 2: uma pasta que sobrou de um programa desinstalado. */
export interface Residuo { caminho: string; bytes: number; arquivos: number; daConta: boolean; programa: string }

export function lerResiduos(v: unknown, programa: string): Residuo[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap(r => {
    const x = (r && typeof r === "object" ? r : {}) as Record<string, unknown>;
    return txt(x.caminho) ? [{ caminho: txt(x.caminho), bytes: num(x.bytes), arquivos: num(x.arquivos), daConta: x.da_conta === true, programa }] : [];
  });
}
