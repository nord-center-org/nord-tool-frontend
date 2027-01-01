import { assinaturas, planoDaJuncao, sobreposicao } from "@/react-app/utils/capturaRolagem";

/**
 * Junta a próxima captura embaixo da atual (SPEC-40 E040, parte 2), na mesma largura, tirando o trecho que aparece
 * nas duas. null quando a imagem juntada passaria da altura máxima.
 */
export function juntarEmbaixo(a: HTMLCanvasElement, fonte: CanvasImageSource, w: number, h: number): { canvas: HTMLCanvasElement; repetidas: number } | null {
  const largura = a.width;
  const hb = Math.max(1, Math.round((h * largura) / Math.max(1, w)));
  const b = document.createElement("canvas");
  b.width = largura; b.height = hb;
  const cb = b.getContext("2d", { willReadFrequently: true }), ca = a.getContext("2d", { willReadFrequently: true });
  if (!cb || !ca) return null;
  cb.drawImage(fonte, 0, 0, largura, hb);
  const regiao = Math.min(a.height, hb);
  const k = sobreposicao(
    assinaturas(ca.getImageData(0, a.height - regiao, largura, regiao).data, largura, regiao),
    assinaturas(cb.getImageData(0, 0, largura, hb).data, largura, hb),
  );
  const plano = planoDaJuncao(a.height, hb, k);
  if (!plano) return null;
  const saida = document.createElement("canvas");
  saida.width = largura; saida.height = plano.altura;
  const cs = saida.getContext("2d");
  if (!cs) return null;
  cs.drawImage(a, 0, 0);
  if (hb > k) cs.drawImage(b, 0, k, largura, hb - k, 0, plano.y, largura, hb - k);
  return { canvas: saida, repetidas: k };
}
