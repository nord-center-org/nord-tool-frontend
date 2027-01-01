/**
 * Leva as notas da planta ao diário de obra de hoje (SPEC-40 E079, parte 2): a vista da planta e a foto de cada nota
 * viram fotos do dia, com legenda. Usa o mesmo serviço e os mesmos limites da tela do Diário de obra.
 */
import { diarioObraService as servico } from "@/react-app/services/DiarioObraService";
import { fotosQueCabem } from "@/react-app/utils/diarioObra";
import { legendaDaNota, legendaDaPlanta, type Nota } from "@/react-app/utils/notasPlanta";

export interface EnvioDiario { enviadas: number; deFora: number; falhas: number }

export async function enviarNotasAoDiario(nome: string, planta: Blob, notas: Nota[], aoAvancar: (feitas: number, total: number) => void): Promise<EnvioDiario> {
  const dia = await servico.abrirDia();
  if (dia.cdStatus === "FECHADO") throw new Error("O diário de hoje desta obra já foi fechado. Peça para reabrir e envie de novo.");
  const itens: { imagem: Blob; nome: string; legenda: string }[] = [
    { imagem: planta, nome: "planta.jpg", legenda: legendaDaPlanta(nome, notas) },
    ...[...notas].sort((a, b) => a.n - b.n).filter(x => x.foto).map(x => ({
      imagem: new Blob([x.foto!.bytes as Uint8Array<ArrayBuffer>], { type: "image/jpeg" }), nome: `nota-${x.n}.jpg`, legenda: legendaDaNota(nome, x),
    })),
  ];
  const cabem = fotosQueCabem(dia.qtFotos ?? dia.fotos?.length ?? 0, itens.length);
  let falhas = 0;
  for (const [i, item] of itens.slice(0, cabem).entries()) {
    try { await servico.adicionarFoto(dia.id, item.imagem, item.nome, item.legenda); } catch { falhas++; }
    aoAvancar(i + 1, cabem);
  }
  return { enviadas: cabem - falhas, deFora: itens.length - cabem, falhas };
}
