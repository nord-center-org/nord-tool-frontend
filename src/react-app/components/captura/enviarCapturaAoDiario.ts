/** Leva uma captura ao diário de obra de hoje (SPEC-40 E040, parte 1), com o mesmo serviço e limites da tela do Diário de obra. */
import { diarioObraService as servico } from "@/react-app/services/DiarioObraService";
import { fotosQueCabem } from "@/react-app/utils/diarioObra";

export async function enviarCapturaAoDiario(imagem: Blob, nome: string, legenda: string): Promise<void> {
  const dia = await servico.abrirDia();
  if (dia.cdStatus === "FECHADO") throw new Error("O diário de hoje desta obra já foi fechado. Peça para reabrir e envie de novo.");
  if (fotosQueCabem(dia.qtFotos ?? dia.fotos?.length ?? 0, 1) < 1) throw new Error("O diário de hoje desta obra já tem 40 fotos, o máximo do dia.");
  await servico.adicionarFoto(dia.id, imagem, nome, legenda);
}
