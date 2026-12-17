import type { TipoChamado } from "@/react-app/utils/sac";

/**
 * Rascunho do chamado guardado fora dos componentes: a pessoa sai do SAC (ou da janelinha do botão do SAC) para tirar
 * o print de outra tela e, quando volta, o título, a descrição, o tipo (v6) e os prints continuam lá.
 */
export interface PrintLocal { chave: string; nome: string; blob: Blob; url: string; tela: string | null }

export const rascunhoSac: { titulo: string; descricao: string; prints: PrintLocal[]; tipo: TipoChamado } = {
  titulo: "", descricao: "", prints: [], tipo: "MELHORIA",
};
