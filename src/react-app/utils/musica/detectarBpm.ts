import type { ResultadoAnalise } from "./analise";
import { decodificar, reamostrar } from "@/react-app/components/repertorio/motorAudio";

/** Detecta o BPM da faixa carregada no worker para não bloquear a interface. */
export async function detectarBpmDaFaixa(blob: Blob): Promise<number | null> {
  const buffer = await decodificar(blob);
  const mono = await reamostrar(buffer, 11025, 1);
  const sinal = mono.getChannelData(0).slice();
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("../../workers/analiseMusica.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (ev: MessageEvent<{ tipo: string; resultado?: ResultadoAnalise; mensagem?: string }>) => {
      if (ev.data.tipo === "pronto") {
        worker.terminate();
        const bpm = ev.data.resultado?.bpm;
        resolve(typeof bpm === "number" && Number.isFinite(bpm) && bpm > 0 ? bpm : null);
      } else if (ev.data.tipo === "erro") {
        worker.terminate();
        reject(new Error(ev.data.mensagem ?? "Não foi possível detectar o BPM."));
      }
    };
    worker.onerror = () => { worker.terminate(); reject(new Error("Falha ao analisar o BPM da faixa.")); };
    worker.postMessage({ sinal, sr: 11025 }, [sinal.buffer]);
  });
}
