import { juntarEmbaixo } from "@/react-app/components/captura/juntarCaptura";
import { deveParar, type Fim } from "@/react-app/utils/capturaRolagem";

/**
 * Captura com rolagem automática (SPEC-40 E040, parte 3), no Exe: captura a janela escolhida, pede ao Exe um passo da
 * roda do mouse e captura de novo, juntando embaixo sem repetir o trecho igual, até a página parar de andar.
 */
const ESPERA_MS = 650;

const quadro = (v: HTMLVideoElement) => {
  const c = document.createElement("canvas");
  c.width = v.videoWidth; c.height = v.videoHeight;
  c.getContext("2d")?.drawImage(v, 0, 0);
  return c;
};

export async function rolarECapturar(v: HTMLVideoElement, rolar: (primeiro: boolean) => Promise<unknown>, parar: () => boolean): Promise<{ canvas: HTMLCanvasElement; passos: number; fim: Fim }> {
  let atual = quadro(v), passos = 0;
  for (;;) {
    if (parar()) return { canvas: atual, passos, fim: "parado" };
    try { await rolar(passos === 0); } catch (e) { return { canvas: atual, passos, fim: String(e).includes("mexeu") ? "parado" : "erro" }; }
    await new Promise(r => setTimeout(r, ESPERA_MS));
    passos++;
    const r = juntarEmbaixo(atual, v, v.videoWidth, v.videoHeight);
    if (!r) return { canvas: atual, passos, fim: "alto-demais" };
    const fim = deveParar(atual.height, r.canvas.height, passos);
    atual = r.canvas;
    if (fim) return { canvas: atual, passos, fim };
  }
}
