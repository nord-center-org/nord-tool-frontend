import { apiFetch } from "./apiClient";
import type { LoteCeramica, LoteCeramicaForm, StatusLote } from "../utils/loteCeramica";

/** Lotes de cerâmica da obra escolhida no perfil, guardados no banco (antes ficavam no navegador, com exemplos). */
const BASE = "/lotes-ceramica";
/** Cópia antiga do navegador (só exemplos): apagada na primeira abertura. */
const CHAVE_ANTIGA = "@NordTool:lotes-ceramica:v1";

interface LoteApi extends Omit<LoteCeramica, "id" | "qtdRecebida" | "qtdAplicada" | "status"> {
  id: number;
  qtdRecebida: number | string;
  qtdAplicada: number | string;
  status: string;
  nmUsuario?: string | null;
  dhAtualizacao?: string | null;
}

export function doServidor(l: LoteApi): LoteCeramica {
  return {
    id: String(l.id), torre: l.torre ?? "", pavimento: l.pavimento ?? "", ambiente: l.ambiente ?? "", fornecedor: l.fornecedor ?? "",
    produto: l.produto ?? "", lote: l.lote ?? "", tonalidade: l.tonalidade ?? "", calibre: l.calibre ?? "",
    dataFabricacao: l.dataFabricacao ?? "", dataRecebimento: l.dataRecebimento ?? "",
    qtdRecebida: Number(l.qtdRecebida) || 0, qtdAplicada: Number(l.qtdAplicada) || 0,
    notaFiscal: l.notaFiscal ?? "", status: l.status as StatusLote, observacoes: l.observacoes ?? "",
  };
}

function limparCopiaAntiga() {
  try { localStorage.removeItem(CHAVE_ANTIGA); } catch { /* sem armazenamento */ }
}

export const loteCeramicaService = {
  async listar(): Promise<LoteCeramica[]> {
    limparCopiaAntiga();
    return ((await apiFetch<LoteApi[]>(BASE)) ?? []).map(doServidor);
  },
  async criar(form: LoteCeramicaForm): Promise<LoteCeramica> {
    return doServidor(await apiFetch<LoteApi>(BASE, { method: "POST", body: JSON.stringify(form) }));
  },
  async salvar(id: string, form: LoteCeramicaForm): Promise<LoteCeramica> {
    return doServidor(await apiFetch<LoteApi>(`${BASE}/${id}`, { method: "PUT", body: JSON.stringify(form) }));
  },
  async excluir(id: string): Promise<void> {
    await apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });
  },
};
