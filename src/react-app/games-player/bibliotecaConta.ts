import { apiBlob, apiFetch } from "@/react-app/services/apiClient";
import { bibliotecaLocal } from "./bibliotecaLocal";

const base = "/games/biblioteca";
export type JogoConta = { id: string; nome: string; bytes: number; sha256: string; criadoEm: string };

export const bibliotecaConta = {
  listar: (signal?: AbortSignal) => apiFetch<JogoConta[]>(base, { cache: "no-store", signal }),
  salvar: (arquivo: File) => {
    const form = new FormData();
    form.append("arquivo", arquivo, arquivo.name);
    form.append("distribuicaoConfirmada", "true");
    return apiFetch<JogoConta>(base, { method: "POST", body: form });
  },
  remover: (id: string) => apiFetch<void>(`${base}/${encodeURIComponent(id)}`, { method: "DELETE" }),
  async preparar(dono: string, jogo: JogoConta, progresso: (p: number) => void) {
    const s = await bibliotecaLocal();
    const ligacoes = (await s.listar(dono)).filter(j => j.idConta === jogo.id && j.bytes === jogo.bytes);
    for (const local of ligacoes) {
      try { await s.abrirDaBiblioteca(local.id, "snes"); return local; }
      catch { /* Se o navegador descartou a cópia, baixe de novo. */ }
    }
    const bin = await apiBlob(`${base}/${encodeURIComponent(jogo.id)}/arquivo`, { cache: "no-store" });
    if (bin.size !== jogo.bytes || bin.size > 8 * 1024 * 1024 + 512) throw new Error("A cópia não chegou inteira. Tente novamente.");
    const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", await bin.arrayBuffer())), v => v.toString(16).padStart(2, "0")).join("");
    if (sha256 !== jogo.sha256) throw new Error("A cópia não passou na conferência. Tente novamente.");
    const local = await s.importar(dono, new File([bin], jogo.nome), progresso);
    try { await s.vincularConta(dono, local.id, jogo.id); }
    catch { /* Ainda pode jogar a cópia íntegra se a marcação falhou. */ }
    return local;
  },
};
