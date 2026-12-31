import type { FontesNord, RuntimeEffekseerNord } from "./effekseerNord.ts";
import scriptUrl from "../../../../../../vendor/effekseer/effekseer.min.js?url";
import wasmUrl from "../../../../../../vendor/effekseer/effekseer.wasm?url";
import poeira from "./poeira.efk?url";
import faisca from "./faisca.efk?url";
import fumaca from "./fumaca.efk?url";
import chuva from "./chuva.efk?url";
import agua from "./agua.efk?url";
import explosao from "./explosao.efk?url";
import confete from "./confete.efk?url";
export const fontesEffekseerNord: FontesNord = { poeira, faisca, fumaca, chuva, agua, explosao, confete };
type GlobalEffekseer = RuntimeEffekseerNord & { initRuntime(url: string, ok: () => void, erro: () => void): void };
const globalRuntime = () => (window as Window & {effekseer?: GlobalEffekseer}).effekseer;
let promessa: Promise<RuntimeEffekseerNord> | undefined;
/** Inicializacao unica, sob demanda. CSP/WASM bloqueado usa fallback local. */
export function carregarEffekseerNord(): Promise<RuntimeEffekseerNord> {
  if (promessa) return promessa;
  promessa = Promise.resolve().then(() => WebAssembly.compile(new Uint8Array([0,97,115,109,1,0,0,0]))).then(() => new Promise<RuntimeEffekseerNord>((resolve,reject) => {
    let fim = false;
    const terminar = (r?: GlobalEffekseer) => { if (fim) return; fim = true; clearTimeout(timer); if (r) resolve(r); else reject(Error("Effekseer indisponivel")); };
    const timer = setTimeout(() => terminar(), 12000);
    const iniciar = () => { if (fim) return; const r = globalRuntime(); if (!r) { terminar(); return; } try { r.initRuntime(wasmUrl, () => terminar(r), () => terminar()); } catch { terminar(); } };
    if (globalRuntime()) { iniciar(); return; }
    const s = document.createElement("script"); s.src = scriptUrl; s.async = true; s.onload = iniciar; s.onerror = () => terminar(); document.head.append(s);
  }));
  return promessa;
}