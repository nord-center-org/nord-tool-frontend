import { apiBlob, apiFetch, ApiError } from "@/react-app/services/apiClient";
import { bibliotecaLocal } from "./bibliotecaLocal";
import { validarDiscoPs2 } from "./discoPs2";
import { enviarIsoEmBlocos, receberIsoEmBlocos } from "./isoEmBlocos";

export type IsoCatalogo = { id: string; nome: string; bytes: number; criadoEm: string };
type EnvioIso = IsoCatalogo & { hashes: (string | null)[]; publicado: boolean };
const base = "/games/biblioteca/isos";
const idValido = (id: string) => /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
const percent = (a: number, b: number) => Math.floor(a * 100 / b);

export const catalogoIso = {
  renomear: (id: string, nome: string) => apiFetch<IsoCatalogo>(`/games/biblioteca/isos/${encodeURIComponent(id)}/nome`, { method: "PATCH", body: JSON.stringify({ nome }) }),
  async listar(signal?: AbortSignal): Promise<IsoCatalogo[] | null> {
    try {
      const r = await apiFetch<{ itens: IsoCatalogo[] }>(base, { cache: "no-store", signal });
      return Array.isArray(r?.itens) ? r.itens : null;
    } catch (e) {
      if (e instanceof ApiError && (e.status === 404 || e.status === 501)) return null;
      throw e;
    }
  },
  async enviar(arquivo: File, progresso: (pct: number) => void, aoIniciar: (id: string) => void, signal?: AbortSignal) {
    await validarDiscoPs2(arquivo);
    const envio = await apiFetch<EnvioIso>(base + "/envios", {
      method: "POST", body: JSON.stringify({ nome: arquivo.name, bytes: arquivo.size, distribuicaoConfirmada: true }), signal,
    });
    if (!idValido(envio?.id) || envio.bytes !== arquivo.size || !Array.isArray(envio.hashes)) throw new Error("O servidor nao iniciou o envio.");
    aoIniciar(envio.id);
    const rota = base + "/envios/" + envio.id;
    await enviarIsoEmBlocos(arquivo, envio.hashes, async (i, bloco, hash) => {
      await apiFetch<void>(rota + "/blocos/" + i + "?hash=" + hash, {
        method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: bloco, signal,
      });
    }, { signal, progresso: (a, b) => progresso(percent(a, b)) });
    signal?.throwIfAborted();
    return apiFetch<IsoCatalogo>(rota + "/concluir", { method: "POST", signal });
  },
  async cancelar(id: string) {
    if (!idValido(id)) throw new Error("Envio invalido.");
    await apiFetch<void>(base + "/envios/" + id, { method: "DELETE" });
  },
  async preparar(dono: string, jogo: IsoCatalogo, progresso: (pct: number) => void, signal?: AbortSignal) {
    if (!idValido(jogo.id)) throw new Error("ISO invalida.");
    const lib = await bibliotecaLocal();
    const locais = (await lib.listar(dono)).filter(x => x.idConta === jogo.id && x.tipo === "ps2" && x.bytes === jogo.bytes);
    for (const item of locais) {
      try { await lib.abrirDaBiblioteca(item.id, "ps2"); return item; }
      catch { /* copia descartada pelo navegador, baixa novamente */ }
    }
    const rota = base + "/" + jogo.id;
    const m = await apiFetch<EnvioIso>(rota + "/manifesto", { cache: "no-store", signal });
    if (!m || !m.publicado || m.id !== jogo.id || m.bytes !== jogo.bytes || !Array.isArray(m.hashes) || !m.hashes.every(h => typeof h === "string")) {
      throw new Error("O manifesto do disco nao corresponde ao catalogo.");
    }
    const hashes = m.hashes.filter((h): h is string => typeof h === "string");
    return lib.importarIsoEmBlocos(dono, jogo, escrever => receberIsoEmBlocos(
      { bytes: m.bytes, hashes },
      i => apiBlob(rota + "/blocos/" + i, { cache: "no-store", signal }),
      escrever, { signal, progresso: (a, b) => progresso(percent(a, b)) },
    ));
  },
};
