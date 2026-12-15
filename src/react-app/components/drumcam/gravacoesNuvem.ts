import { apiBlob, apiFetch } from "@/react-app/services/apiClient";
import { lerSessao, podeAcessar } from "@/react-app/utils/sessao";
import type { ItemGaleria } from "./armazenamento";

const API = "/drumcam/gravacoes";
const PARTE = 2 * 1024 * 1024;
const MAX_VIDEO = 256 * PARTE;
export const NUVEM_ALTERADA = "nord:estudio-gravacoes";
const proximos = new Map<string, Promise<void>>();
let fila = Promise.resolve();

export interface VideoNuvem {
  id: string;
  nome: string;
  origem: ItemGaleria["origem"];
  mime: string;
  tamanho: number;
  criadoEm: number;
  duracao?: number;
  partes: number;
  pronto: boolean;
}

export function contaGaleria() { return lerSessao(sessionStorage)?.usuario?.id; }
export function podeEnviarGravacoes() { return podeAcessar(lerSessao(sessionStorage)?.usuario?.permissoes, "REPERTORIO", "ESCRITA"); }
const url = (id: string) => API + "/" + encodeURIComponent(id);
const init = { cache: "no-store" as const };
const notificar = () => window.dispatchEvent(new Event(NUVEM_ALTERADA));
export const listarGravacoesNuvem = (signal?: AbortSignal) => apiFetch<VideoNuvem[]>(API, { ...init, signal });
export const apagarGravacaoNuvem = (id: string) => apiFetch<void>(url(id), { ...init, method: "DELETE" });

export function elegivelNuvem(item: ItemGaleria) {
  return item.tipo === "video" && ["estudio", "montagem", "edicao"].includes(item.origem);
}

export function enviarGravacaoNuvem(item: ItemGaleria): Promise<void> {
  const conta = contaGaleria();
  if (!conta || !podeEnviarGravacoes() || (item.conta !== undefined && item.conta !== conta)) {
    return Promise.reject(new Error("Entre com a conta que fez a gravação."));
  }
  const chave = conta + ":" + item.id;
  const existente = proximos.get(chave);
  if (existente) return existente;
  const conferir = () => {
    if (contaGaleria() !== conta) throw new Error("A conta mudou. A gravação ficou no aparelho.");
  };
  const tarefa = fila.catch(() => undefined).then(async () => {
    conferir();
    const tamanho = item.blob.size;
    const mime = (item.blob.type || item.mime).split(";")[0].toLowerCase();
    if (tamanho > MAX_VIDEO || tamanho <= 0) throw new Error("A nuvem aceita gravações de até 512 MB.");
    if (!["video/webm", "video/mp4", "video/quicktime"].includes(mime)) throw new Error("Formato de vídeo não compatível.");
    const rota = url(item.id);
    const meta = { nome: item.nome.slice(0, 180), origem: item.origem, mime, tamanho, criadoEm: item.criadoEm,
      duracao: Number.isFinite(item.duracao) ? item.duracao : undefined };
    const reserva = await apiFetch<VideoNuvem>(rota, { ...init, method: "POST", body: JSON.stringify(meta) });
    const quantidade = Math.ceil(tamanho / PARTE);
    if (!Number.isInteger(reserva.partes) || reserva.partes < 0 || reserva.partes > quantidade) throw new Error("O servidor devolveu um tamanho incompatível.");
    if (!reserva.pronto) {
      for (let i = reserva.partes; i < quantidade; i++) {
        conferir();
        await apiFetch<void>(rota + "/partes/" + i, { ...init, method: "PUT", headers: { "Content-Type": "application/octet-stream" },
          body: item.blob.slice(i * PARTE, (i + 1) * PARTE) });
      }
    }
  }).finally(() => { proximos.delete(chave); notificar(); });
  proximos.set(chave, tarefa);
  fila = tarefa;
  notificar();
  return tarefa;
}

export async function abrirGravacaoNuvem(v: VideoNuvem, signal: AbortSignal, progresso: (bytes: number) => void) {
  const conta = contaGaleria();
  const quantidade = Math.ceil(v.tamanho / PARTE);
  if (!conta || !v.pronto || !Number.isInteger(v.tamanho) || v.tamanho <= 0 || v.tamanho > MAX_VIDEO || v.partes !== quantidade) {
    throw new Error("A gravação ainda não está disponível.");
  }
  const conteudo: Blob[] = [];
  let carregados = 0;
  for (let i = 0; i < quantidade; i += 3) {
    if (contaGaleria() !== conta) throw new Error("A conta mudou.");
    const lote = await Promise.all(Array.from({ length: Math.min(3, quantidade - i) }, (_, j) => apiBlob(url(v.id) + "/partes/" + (i + j), { ...init, signal })));
    lote.forEach((p, j) => {
      if (p.size !== Math.min(PARTE, v.tamanho - (i + j) * PARTE)) throw new Error("O servidor entregou uma parte incompleta.");
      conteudo.push(p);
      carregados += p.size;
    });
    progresso(carregados);
  }
  if (contaGaleria() !== conta) throw new Error("A conta mudou.");
  return new Blob(conteudo, { type: v.mime });
}
