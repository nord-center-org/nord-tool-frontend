import { apiFetch } from "./apiClient";

export interface AcessoCamera {
  id: string;
  camera: string;
  nomeCamera: string;
  conta: string;
  expiraEm: string;
  enviado: boolean;
}

const CAMINHO = "/drumcam/acessos-camera";
const caminhoAcesso = (id: string) => `${CAMINHO}/${encodeURIComponent(id)}`;

export const drumcamAcessoCameraService = {
  listar: (signal?: AbortSignal) => apiFetch<AcessoCamera[]>(CAMINHO, { cache: "no-store", signal }),
  liberar: (camera: string, email: string, minutos: number) => apiFetch<AcessoCamera>(CAMINHO, {
    method: "POST", body: JSON.stringify({ camera, email, minutos }), cache: "no-store",
  }),
  previa: (id: string, signal: AbortSignal) => apiFetch<{ jpeg: string }>(`${caminhoAcesso(id)}/previa`, { cache: "no-store", signal }),
  revogar: (id: string) => apiFetch<void>(caminhoAcesso(id), { method: "DELETE", cache: "no-store" }),
};
