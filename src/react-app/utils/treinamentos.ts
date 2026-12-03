/**
 * Regras puras do Controle de treinamentos (TRC): leitura da planilha, tradução pelas colunas do modelo,
 * status de cada treinamento e os dois indicadores do painel. Sem React, testáveis em node.
 */

export type Destino = "funcionario" | "treinamento" | "funcao" | "empresa" | "documento" | "data" | "validade" | "ativo" | "avaliacao";

export const DESTINOS: { id: Destino; rotulo: string }[] = [
  { id: "funcionario", rotulo: "Funcionário" },
  { id: "treinamento", rotulo: "Treinamento" },
  { id: "funcao", rotulo: "Função" },
  { id: "empresa", rotulo: "Empresa" },
  { id: "documento", rotulo: "Documento (CPF, RG, matrícula)" },
  { id: "data", rotulo: "Data do treinamento" },
  { id: "validade", rotulo: "Validade" },
  { id: "ativo", rotulo: "Ativo na obra" },
  { id: "avaliacao", rotulo: "Avaliação pendente" },
];

export interface ModeloImportacao {
  id: number;
  nmModelo: string;
  colunas: string[];
  /** Coluna do cabeçalho → destino; coluna sem destino é ignorada. */
  destinos: Record<string, string>;
  dhAtualizacao?: string;
}

export interface RegistroTreinamento {
  id: number;
  nmFuncionario: string;
  nmTreinamento: string;
  nmFuncao: string | null;
  nmEmpresa: string | null;
  cdDocumento: string | null;
  dtTreinamento: string | null;
  dtValidade: string | null;
  ativo: boolean;
  avaliacaoPendente: boolean;
  dhImportacao?: string;
}

export interface Aviso { linha: number; mensagem: string }
export interface ResultadoImportacao {
  gravado: boolean; novos: number; atualizados: number; ignorados: number; erros: Aviso[]; duplicados: Aviso[];
}

export type Situacao = "treinado" | "pendente" | "vencido";
export const ROTULO_SITUACAO: Record<Situacao, string> = { treinado: "Treinado", pendente: "Pendente", vencido: "Vencido" };

/** Minúsculas, sem acento e sem espaços repetidos: "  Função " e "funcao" são a mesma coluna. */
export const normalizar = (s: unknown): string =>
  String(s ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

const SUGESTOES: [RegExp, Destino][] = [
  [/^(funcionario|colaborador|nome|nome do funcionario|nome do colaborador|trabalhador|empregado)$/, "funcionario"],
  [/avalia/, "avaliacao"],
  [/validade|vencimento|vence|reciclagem/, "validade"],
  [/^(treinamento|curso|capacitacao|nr|treinamento realizado)$|treinamento/, "treinamento"],
  [/funcao|cargo|ocupacao/, "funcao"],
  [/empresa|empreiteira|terceir|razao social/, "empresa"],
  [/cpf|rg|documento|matricula|cracha/, "documento"],
  [/^data|realizacao|realizado em|dt /, "data"],
  [/situacao|status|ativo/, "ativo"],
  [/funcionario|colaborador/, "funcionario"],
];

/** Destino sugerido pelo nome da coluna (o usuário pode trocar). */
export function sugerirDestino(coluna: string): Destino | "" {
  const n = normalizar(coluna);
  if (!n) return "";
  return SUGESTOES.find(([re]) => re.test(n))?.[1] ?? "";
}

/** Sugere um destino por coluna sem repetir destino (a primeira coluna que pede leva). */
export function sugerirDestinos(colunas: string[]): Record<string, string> {
  const usados = new Set<string>();
  const r: Record<string, string> = {};
  for (const c of colunas) {
    const d = sugerirDestino(c);
    if (d && !usados.has(d)) { r[c] = d; usados.add(d); }
  }
  return r;
}

const doisDigitos = (n: number) => String(n).padStart(2, "0");

/** Valor de célula como texto: datas viram aaaa-mm-dd; números sem notação científica. */
export function valorCelula(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? "" : `${v.getFullYear()}-${doisDigitos(v.getMonth() + 1)}-${doisDigitos(v.getDate())}`;
  if (typeof v === "number") return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
  if (typeof v === "boolean") return v ? "Sim" : "Não";
  return String(v).trim();
}

export interface Tabela {
  cabecalho: string[];
  linhas: Record<string, string>[];
  /** Número da linha do cabeçalho no arquivo (como o Excel mostra), para os avisos apontarem a linha certa. */
  linhaCabecalho: number;
}

/**
 * Converte as linhas cruas da planilha (matriz) em cabeçalho + objetos. O cabeçalho é a primeira linha com
 * pelo menos duas células preenchidas (planilhas do TRC costumam ter um título antes). Colunas sem nome ficam de fora.
 * `primeiraLinha` é o número, no arquivo, da primeira linha da matriz (a planilha pode não começar na linha 1).
 */
export function lerTabela(matriz: unknown[][], primeiraLinha = 1): Tabela {
  const inicio = matriz.findIndex(l => (l ?? []).filter(c => valorCelula(c) !== "").length >= 2);
  if (inicio < 0) return { cabecalho: [], linhas: [], linhaCabecalho: primeiraLinha };
  const brutas = (matriz[inicio] ?? []).map(valorCelula);
  const vistos = new Map<string, number>();
  const cabecalho = brutas.map(c => {
    if (!c) return "";
    const n = (vistos.get(c) ?? 0) + 1;
    vistos.set(c, n);
    return n > 1 ? `${c} (${n})` : c;
  });
  const linhas = matriz.slice(inicio + 1).map(l => {
    const o: Record<string, string> = {};
    cabecalho.forEach((c, i) => { if (c) o[c] = valorCelula((l ?? [])[i]); });
    return o;
  });
  // Linhas totalmente vazias no fim da planilha não contam.
  while (linhas.length && Object.values(linhas[linhas.length - 1]).every(v => !v)) linhas.pop();
  return { cabecalho: cabecalho.filter(Boolean), linhas, linhaCabecalho: primeiraLinha + inicio };
}

/** Coluna do arquivo que corresponde à coluna do modelo (sem diferenciar acento, maiúsculas e espaços). */
function colunaNoArquivo(colunaModelo: string, cabecalho: string[]): string | undefined {
  const alvo = normalizar(colunaModelo);
  return cabecalho.find(c => normalizar(c) === alvo);
}

/** Colunas com destino no modelo que não vieram no arquivo. */
export function colunasFaltando(modelo: Pick<ModeloImportacao, "destinos">, cabecalho: string[]): string[] {
  return Object.entries(modelo.destinos).filter(([, d]) => d).map(([c]) => c).filter(c => !colunaNoArquivo(c, cabecalho));
}

/** Traduz cada linha do arquivo para os destinos do modelo (o que o backend grava). */
export function traduzir(tabela: Tabela, modelo: Pick<ModeloImportacao, "destinos">): Record<string, string>[] {
  const pares = Object.entries(modelo.destinos)
    .filter(([, d]) => d)
    .map(([c, d]) => [colunaNoArquivo(c, tabela.cabecalho), d] as const)
    .filter((p): p is readonly [string, string] => !!p[0]);
  return tabela.linhas.map(l => {
    const o: Record<string, string> = {};
    for (const [c, d] of pares) o[d] = l[c] ?? "";
    return o;
  });
}

/** Status do treinamento no dia: vencido (validade passou), treinado (data e sem avaliação pendente) ou pendente. */
export function situacao(r: Pick<RegistroTreinamento, "dtTreinamento" | "dtValidade" | "avaliacaoPendente">, hoje: string): Situacao {
  if (r.dtValidade && r.dtValidade < hoje) return "vencido";
  if (r.dtTreinamento && !r.avaliacaoPendente) return "treinado";
  return "pendente";
}

export interface FiltrosTreinamento {
  busca: string; funcao: string; empresa: string; treinamento: string; situacao: "" | Situacao; ativos: "" | "ativos" | "inativos";
  /** Indicador clicado no painel: limita a tabela às linhas que o compõem. */
  indicador: "" | "semTreinamento" | "avaliacaoPendente";
}
export const FILTROS_VAZIOS: FiltrosTreinamento = { busca: "", funcao: "", empresa: "", treinamento: "", situacao: "", ativos: "", indicador: "" };

/** Linha conta no indicador "ativos sem treinamento": ativo e o treinamento não está em dia. */
export const semTreinamento = (r: RegistroTreinamento, hoje: string) => r.ativo && situacao(r, hoje) !== "treinado";
/** Linha conta no indicador "ativos com avaliação pendente". */
export const comAvaliacaoPendente = (r: RegistroTreinamento) => r.ativo && r.avaliacaoPendente;

export function filtrar(lista: RegistroTreinamento[], f: FiltrosTreinamento, hoje: string): RegistroTreinamento[] {
  const busca = normalizar(f.busca);
  return lista.filter(r =>
    (!busca || normalizar(`${r.nmFuncionario} ${r.nmTreinamento} ${r.cdDocumento ?? ""}`).includes(busca))
    && (!f.funcao || (r.nmFuncao ?? "") === f.funcao)
    && (!f.empresa || (r.nmEmpresa ?? "") === f.empresa)
    && (!f.treinamento || r.nmTreinamento === f.treinamento)
    && (!f.situacao || situacao(r, hoje) === f.situacao)
    && (!f.ativos || (f.ativos === "ativos") === r.ativo)
    && (f.indicador !== "semTreinamento" || semTreinamento(r, hoje))
    && (f.indicador !== "avaliacaoPendente" || comAvaliacaoPendente(r)));
}

const nomesUnicos = (lista: RegistroTreinamento[]) => {
  const vistos = new Map<string, string>();
  for (const r of lista) { const k = normalizar(r.nmFuncionario); if (!vistos.has(k)) vistos.set(k, r.nmFuncionario.trim()); }
  return [...vistos.values()].sort((a, b) => a.localeCompare(b, "pt-BR"));
};

/**
 * Os dois indicadores do painel, contados em pessoas (sem repetir nome) sobre a lista já filtrada por função,
 * empresa e treinamento — assim batem com a tabela quando o indicador é clicado.
 */
export function indicadores(lista: RegistroTreinamento[], hoje: string): { semTreinamento: string[]; avaliacaoPendente: string[] } {
  return {
    semTreinamento: nomesUnicos(lista.filter(r => semTreinamento(r, hoje))),
    avaliacaoPendente: nomesUnicos(lista.filter(comAvaliacaoPendente)),
  };
}

/** Funcionários distintos de uma lista (para "a tabela mostra N pessoas"). */
export const pessoas = (lista: RegistroTreinamento[]) => nomesUnicos(lista).length;

export function opcoes(lista: RegistroTreinamento[], campo: "nmFuncao" | "nmEmpresa" | "nmTreinamento"): string[] {
  return [...new Set(lista.map(r => (r[campo] ?? "").trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
}

export function contarPorSituacao(lista: RegistroTreinamento[], hoje: string): Record<Situacao, number> {
  const c: Record<Situacao, number> = { treinado: 0, pendente: 0, vencido: 0 };
  for (const r of lista) c[situacao(r, hoje)]++;
  return c;
}

/** Problemas do modelo antes de salvar (o backend valida de novo). */
export function validarModelo(nome: string, colunas: string[], destinos: Record<string, string>): string | null {
  if (!nome.trim()) return "Dê um nome ao modelo (ex.: Planilha TRC).";
  if (!colunas.length) return "Informe o cabeçalho: leia de um arquivo de exemplo ou digite as colunas.";
  const usados = Object.entries(destinos).filter(([c, d]) => d && colunas.includes(c)).map(([, d]) => d);
  if (!usados.includes("funcionario")) return "Escolha qual coluna é o Funcionário.";
  const repetido = usados.find((d, i) => usados.indexOf(d) !== i);
  if (repetido) return `Duas colunas apontam para ${DESTINOS.find(x => x.id === repetido)?.rotulo ?? repetido}: deixe só uma.`;
  return null;
}

export const dataBr = (iso: string | null | undefined) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "—");

export function hojeIso(agora = new Date()): string {
  return `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
}
