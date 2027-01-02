import { BARRAMENTOS, chaveVolumes, lerVolumes, salvarVolumes, type Volumes } from "../audio/mixagem.ts";
import { carregarPreferencias, preferenciasPadrao, salvarPreferencias, type PreferenciasGames, validarPreferencias } from "../../../utils/games/preferenciasGames.ts";

export type ContaPerfil = number | string | null | undefined;
export interface MedidasArena { volume: number; mudo: boolean; escala: 65 | 85 | 100 }
export interface PerfilJogo { medidas: MedidasArena; preferencias: PreferenciasGames; volumes: Volumes }
export type AlteracaoPerfil = { medidas?: Partial<MedidasArena>; preferencias?: Partial<PreferenciasGames>; volumes?: Partial<Volumes> };
const contaPrefs = (conta: ContaPerfil) => conta == null ? "anonimo" : String(conta);
export const chaveMedidas = (conta: ContaPerfil) => `nordgames:arena:medidas:v1:${conta == null ? "anonimo" : "conta:" + encodeURIComponent(String(conta))}`;
const PADRAO: MedidasArena = { volume: 100, mudo: false, escala: 100 };
const porcentagem = (v: unknown, padrao = 100) => typeof v === "number" && Number.isFinite(v) ? Math.round(Math.min(100, Math.max(0, v))) : padrao;
export function validarMedidas(bruto: unknown): MedidasArena {
  const v = bruto && typeof bruto === "object" ? bruto as Partial<MedidasArena> : {};
  return { volume: porcentagem(v.volume), mudo: v.mudo === true, escala: v.escala === 65 || v.escala === 85 ? v.escala : 100 };
}
const storage = () => { try { return globalThis.localStorage ?? null; } catch { return null; } };
/** Os valores antigos eram globais, sem titular verificável: só o perfil anônimo pode herdá-los. */
export function lerMedidas(conta: ContaPerfil): MedidasArena {
  try {
    const a = storage(), atual = a?.getItem(chaveMedidas(conta));
    if (atual != null) return validarMedidas(JSON.parse(atual));
    if (conta != null) return { ...PADRAO };
    const antigo = (k: string) => a?.getItem("@NordGames:arena:" + k) ?? null;
    return validarMedidas({ volume: antigo("volume") === null ? 100 : Number(antigo("volume")), mudo: antigo("mudo") === "true", escala: Number(antigo("tamanho") ?? 100) });
  } catch { return { ...PADRAO }; }
}
const lidos = new Map<string, PerfilJogo>();
const ouvintes = new Map<string, Set<() => void>>();
const chavesPorPerfil = new Map<string, Set<string>>();
let escutandoStorage = false;
function observarPerfil(conta: ContaPerfil, k: string) {
  if (!chavesPorPerfil.has(k)) chavesPorPerfil.set(k, new Set([k, "nordgames:preferencias:" + contaPrefs(conta), chaveVolumes(conta)]));
  if (!escutandoStorage && globalThis.addEventListener) {
    escutandoStorage = true;
    globalThis.addEventListener("storage", ((e: StorageEvent) => {
      for (const [chave, chaves] of chavesPorPerfil) {
        if (e.key === null || chaves.has(e.key)) { lidos.delete(chave); publicar(chave); }
      }
    }) as EventListener);
  }
}
export function lerPerfilJogo(conta: ContaPerfil): PerfilJogo {
  const k = chaveMedidas(conta);
  observarPerfil(conta, k);
  let perfil = lidos.get(k);
  if (!perfil) {
    perfil = { medidas: lerMedidas(conta), preferencias: carregarPreferencias(contaPrefs(conta)), volumes: lerVolumes(storage(), conta) };
    lidos.set(k, perfil);
  }
  return perfil;
}
const publicar = (k: string) => ouvintes.get(k)?.forEach(f => f());
export function mudarPerfilJogo(conta: ContaPerfil, parte: AlteracaoPerfil) {
  const k = chaveMedidas(conta), atual = lerPerfilJogo(conta);
  const medidas = parte.medidas ? validarMedidas({ ...atual.medidas, ...parte.medidas }) : atual.medidas;
  const preferencias = parte.preferencias ? validarPreferencias({ ...atual.preferencias, ...parte.preferencias }, preferenciasPadrao()) : atual.preferencias;
  const volumes = parte.volumes ? { ...atual.volumes } : atual.volumes;
  if (parte.volumes) for (const b of BARRAMENTOS) {
    const v = parte.volumes[b];
    if (typeof v === "number" && Number.isFinite(v)) volumes[b] = Math.max(0, Math.min(1, v));
  }
  // Cache da sessão vale mesmo quando o armazenamento não aceita gravações.
  lidos.set(k, { medidas, preferencias, volumes });
  if (parte.medidas) try { storage()?.setItem(k, JSON.stringify(medidas)); } catch { /* vale nesta sessão */ }
  if (parte.preferencias) salvarPreferencias(contaPrefs(conta), preferencias);
  if (parte.volumes) salvarVolumes(storage(), volumes, conta);
  publicar(k);
}
export function assinarPerfilJogo(conta: ContaPerfil, f: () => void) {
  const k = chaveMedidas(conta), set = ouvintes.get(k) ?? new Set();
  observarPerfil(conta, k);
  set.add(f); ouvintes.set(k, set);
  return () => { set.delete(f); if (!set.size) ouvintes.delete(k); };
}
