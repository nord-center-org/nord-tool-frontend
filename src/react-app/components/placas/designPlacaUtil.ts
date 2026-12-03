import type { ModeloDesign } from "@/react-app/components/design/EditorDesign";
import { placaService, type ModeloPlaca } from "@/react-app/services/PlacaService";
import { lerDesign, type Design, type ValoresCampos } from "@/react-app/utils/design";

/**
 * Placas v3 (FUNC-07): modelos e placas de design livre. O JSON que já existia (config do modelo, valores da placa)
 * guarda `{ livre: true, design }`; os modelos clássicos continuam como estavam.
 */
export const ehLivre = (json: unknown): boolean => !!json && typeof json === "object" && (json as { livre?: unknown }).livre === true;
export const designDe = (json: unknown): Design => lerDesign((json as { design?: unknown } | null)?.design);
export const jsonLivre = (design: Design) => ({ livre: true, design });

export const carregarImagemPlaca = (id: number) => placaService.imagemSolta(id);

/** Envia como veio (PNG mantém o fundo transparente do logo). */
export async function enviarImagemPlaca(arquivo: File): Promise<number> {
  if (!/^image\/(png|jpeg)$/.test(arquivo.type)) throw new Error("Use uma imagem PNG ou JPEG.");
  if (arquivo.size > 5 * 1024 * 1024) throw new Error("A imagem deve ter no máximo 5 MB.");
  return placaService.enviarImagemSolta(arquivo, arquivo.name);
}

export const camposDaObra = (obra: string | null | undefined): ValoresCampos => ({ obra: obra ?? null, data: new Date().toLocaleDateString("pt-BR") });

export const modelosLivres = (modelos: ModeloPlaca[]): ModeloDesign[] =>
  modelos.filter(m => m.inAtivo && ehLivre(m.config)).map(m => ({ id: m.id, nome: m.nmModelo, design: designDe(m.config) }));

