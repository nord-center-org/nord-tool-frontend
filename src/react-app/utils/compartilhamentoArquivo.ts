import type { AlcanceCompartilhamento, AlvosCompartilhamento, HistoricoCompartilhamento, ItemCompartilhamento, MeuNivelArquivo } from "../services/CompartilhamentoService";

/** Um destino possível do compartilhamento, já com o rótulo que a pessoa lê. */
export interface AlvoArquivo {
  cdAlcance: AlcanceCompartilhamento;
  id: number;
  nome: string;
  detalhe: string;
}

const ORDEM_ALCANCE: Record<AlcanceCompartilhamento, number> = { USUARIO: 0, EQUIPE: 1, OBRA: 2 };

export const ROTULO_ALCANCE: Record<AlcanceCompartilhamento, string> = { USUARIO: "Pessoa", EQUIPE: "Equipe", OBRA: "Obra" };

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function chaveAlvo(cdAlcance: AlcanceCompartilhamento, id: number): string {
  return `${cdAlcance}-${id}`;
}

/** Junta pessoas, equipes e obras numa lista só, sem o próprio dono. */
export function montarAlvos(alvos: AlvosCompartilhamento, idDono?: number | null): AlvoArquivo[] {
  const pessoas = alvos.pessoas
    .filter(p => p.id !== idDono)
    .map(p => ({ cdAlcance: "USUARIO" as const, id: p.id, nome: p.nmNome, detalhe: p.nmCargo?.trim() || "Pessoa" }));
  const equipes = alvos.equipes.map(e => {
    const qt = e.idsMembros?.length ?? 0;
    const pessoasTxt = `${qt} ${qt === 1 ? "pessoa" : "pessoas"}`;
    return { cdAlcance: "EQUIPE" as const, id: e.id, nome: e.nmEquipe, detalhe: e.nmObra ? `Equipe · ${e.nmObra} · ${pessoasTxt}` : `Equipe · ${pessoasTxt}` };
  });
  const obras = alvos.obras.map(o => ({ cdAlcance: "OBRA" as const, id: o.id, nome: o.nmObra, detalhe: "Todos da obra" }));
  return [...pessoas, ...equipes, ...obras];
}

/** Busca sem acento e sem diferenciar maiúsculas; tira quem já tem acesso. */
export function filtrarAlvos(alvos: AlvoArquivo[], busca: string, jaCompartilhados: ItemCompartilhamento[] = [], limite = 8): AlvoArquivo[] {
  const ja = new Set(jaCompartilhados.map(i => chaveAlvo(i.cdAlcance, i.idAlvo)));
  const termo = semAcento(busca.trim());
  return alvos
    .filter(a => !ja.has(chaveAlvo(a.cdAlcance, a.id)))
    .filter(a => !termo || semAcento(`${a.nome} ${a.detalhe}`).includes(termo))
    .slice(0, limite);
}

/** Pessoas primeiro, depois equipes e obras; dentro de cada grupo, pelo nome. */
export function ordenarAcessos(itens: ItemCompartilhamento[]): ItemCompartilhamento[] {
  return [...itens].sort((a, b) =>
    ORDEM_ALCANCE[a.cdAlcance] - ORDEM_ALCANCE[b.cdAlcance] || (a.nmAlvo ?? "").localeCompare(b.nmAlvo ?? "", "pt-BR"));
}

export function podeEditarConteudo(nivel: MeuNivelArquivo | string | null | undefined): boolean {
  return nivel == null || nivel === "DONO" || nivel === "EDITAR";
}

export function ehDono(nivel: MeuNivelArquivo | string | null | undefined): boolean {
  return nivel == null || nivel === "DONO";
}

/** Faixa do editor: diz de quem é o arquivo e o que a pessoa pode fazer. */
export function rotuloAcesso(nmDono: string | null | undefined, nivel: MeuNivelArquivo | string | null | undefined): string | null {
  if (ehDono(nivel)) return null;
  const dono = nmDono?.trim() || "outra pessoa";
  return nivel === "EDITAR" ? `Caderno de ${dono}. Você pode editar.` : `Caderno de ${dono}. Você só pode ver.`;
}

/** Linha do histórico em português corrido. */
export function descreverHistorico(h: HistoricoCompartilhamento): string {
  const autor = h.nmAutor?.trim() || "Alguém";
  const alvo = `${h.cdAlcance === "USUARIO" ? "" : `${ROTULO_ALCANCE[h.cdAlcance].toLowerCase()} `}${h.nmAlvo?.trim() || "removido"}`;
  const nivel = (n: string | null) => (n === "EDITAR" ? "editar" : "ver");
  if (!h.cdNivelAntes && h.cdNivelDepois) return `${autor} deu acesso para ${nivel(h.cdNivelDepois)} a ${alvo}`;
  if (h.cdNivelAntes && !h.cdNivelDepois) return `${autor} tirou o acesso de ${alvo}`;
  return `${autor} mudou ${alvo} de ${nivel(h.cdNivelAntes)} para ${nivel(h.cdNivelDepois)}`;
}
