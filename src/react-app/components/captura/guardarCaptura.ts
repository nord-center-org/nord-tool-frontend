import { tamanhoMiniatura, type HistoricoCapturas } from "@/react-app/utils/historicoCapturas";

/** Guarda a imagem inteira e uma miniatura em JPEG para a lista do histórico. */
export async function guardarCaptura(banco: HistoricoCapturas, imagem: Blob, largura: number, altura: number) {
  const bitmap = await createImageBitmap(imagem);
  try {
    const { w, h } = tamanhoMiniatura(largura, altura);
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d")?.drawImage(bitmap, 0, 0, w, h);
    const miniatura = await new Promise<Blob>((ok, falha) => c.toBlob(b => (b ? ok(b) : falha(new Error("Sem miniatura."))), "image/jpeg", 0.7));
    return await banco.guardar(imagem, { criado: Date.now(), largura, altura, miniatura });
  } finally { bitmap.close(); }
}
