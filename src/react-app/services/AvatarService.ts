import { apiFetch } from "./apiClient";

export interface AvatarUsuario {
  idUsuario: number; nmNome: string; nmCargo: string | null; dsConfig: string | null; dhAlteracao: string | null; flProprio: boolean;
}

const BASE = "/avatares";

export const avatarService = {
  meu: (signal?:AbortSignal) => apiFetch<AvatarUsuario>(`${BASE}/meu`,{signal,cache:"no-store"}),
  salvar: (dsConfig: string) => apiFetch<AvatarUsuario>(`${BASE}/meu`, { method: "PUT", body: JSON.stringify({ dsConfig }) }),
  equipe: async () => (await apiFetch<AvatarUsuario[]>(`${BASE}/equipe`)) ?? [],
  /** v3: quem anuncia as novidades (primeiro nome e avatar); null = o mascote Lugia Nexus. */
  portaVoz: () => apiFetch<AvatarUsuario | null>(`${BASE}/porta-voz`),
};
