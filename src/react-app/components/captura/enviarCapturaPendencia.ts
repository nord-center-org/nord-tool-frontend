/** Abre uma pendência do canteiro com a captura como foto (SPEC-40 E040, parte 2), com o mesmo serviço da tela de pendências. */
import { pendenciaCanteiroService } from "@/react-app/services/PendenciaCanteiroService";

export const LOCAL_MAX = 120;
export const DESCRICAO_MAX = 1000;

export async function abrirPendenciaComCaptura(imagem: Blob, nome: string, local: string, descricao: string): Promise<void> {
  const l = local.trim(), d = descricao.trim();
  if (!l || !d) throw new Error("Preencha o local e a descrição da pendência.");
  await pendenciaCanteiroService.criar(l.slice(0, LOCAL_MAX), d.slice(0, DESCRICAO_MAX), imagem, nome);
}
