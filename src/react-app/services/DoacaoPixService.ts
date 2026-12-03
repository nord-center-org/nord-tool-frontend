import { apiFetch } from "./apiClient";
import type { DadosPix } from "../utils/pix";

/** Avisa as telas abertas (botão do Pix) quando o administrador muda o cadastro. */
export const EVENTO_PIX = "nordtool:pix-alterado";

export const doacaoPixService = {
  buscar: () => apiFetch<DadosPix | null>("/doacao-pix"),
  salvar: async (dados: DadosPix) => {
    const r = await apiFetch<DadosPix | null>("/doacao-pix", { method: "PUT", body: JSON.stringify(dados) });
    window.dispatchEvent(new Event(EVENTO_PIX));
    return r;
  },
};
