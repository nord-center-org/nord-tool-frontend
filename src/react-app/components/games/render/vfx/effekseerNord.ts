import type { Camera, WebGLRenderer } from "three";
import type { NivelQualidade } from "../../../../utils/games/mundo/particulas.ts";
export const EFEITOS_NORD = ["poeira", "faisca", "fumaca", "chuva", "agua", "explosao", "confete"] as const;
export type EfeitoNord = typeof EFEITOS_NORD[number];
export type FontesNord = Record<EfeitoNord, string>;
export type HandleNord = { exists: boolean; stop(): void };
export type ContextoEffekseerNord = {
  init(gl: WebGLRenderingContext | WebGL2RenderingContext, config: {instanceMaxCount: number; squareMaxCount: number}): void;
  setRestorationOfStatesFlag(v: boolean): void;
  loadEffect(buffer: ArrayBuffer, scale: number, ok: () => void, erro: () => void): object;
  releaseEffect(e: object): void; play(e: object, x: number, y: number, z: number): HandleNord;
  update(frames: number): void; setProjectionMatrix(m: number[]): void; setCameraMatrix(m: number[]): void; draw(): void;
};
export type RuntimeEffekseerNord = { createContext(): ContextoEffekseerNord; releaseContext(c: ContextoEffekseerNord): void };
export type CarregarEffekseerNord = () => Promise<RuntimeEffekseerNord>;
export type CarregarEfeitoNord = (nome:EfeitoNord,url:string,signal:AbortSignal)=>Promise<ArrayBuffer>;
/** Somente os sete binarios autorais, sem dependencia externa ou callback de recurso. */
const SHA:Readonly<Record<EfeitoNord,string>>={
  agua:"2c2ea793ae2f2047d3a8b30a6725cdbfffd8168e71e65a38f7faff59d25aed06",
  chuva:"11651925819dcaa067f91fa7e4fbc561a76983b1c3fb09d96c02af8a9cc92a1b",
  confete:"825be3faf368427c89d126c2b04fcabeed56fbafd1db98b183689500a336b083",
  explosao:"bb03b736ee062844bc49d3a08e2e8bf7abcd29a4e20e0c25a301b3437df2ce47",
  faisca:"768f152641ab1a138c9635a3921fbd7bb7b96a31b0e7ec994042ffbb79ab2884",
  fumaca:"f2ba096dad3897d4811a0e23b00357ffe81d187ea8337058c5e24e78d3f228fc",
  poeira:"8a09db5bc401d4e7e1acbf3445e72d8caa5703bc99d5329391bfa3db5dc74583"
};
const carregarBinario:CarregarEfeitoNord=async(nome,url,signal)=>{
  const r=await fetch(url,{signal,credentials:"same-origin"});if(!r.ok)throw Error("Efeito indisponivel");
  const b=await r.arrayBuffer();if(!b.byteLength||b.byteLength>65536)throw Error("Efeito fora do tamanho");
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",b)),n=>n.toString(16).padStart(2,"0")).join("");
  if(hash!==SHA[nome])throw Error("Integridade do efeito invalida");return b;
};
const COTAS = [0, 2, 5, 10] as const;
const seguro = (n: NivelQualidade): NivelQualidade => n === 1 || n === 2 || n === 3 ? n : 0;
export function criarEffekseerNord(renderer: WebGLRenderer, fontes: FontesNord, carregar: CarregarEffekseerNord, carregarEfeito:CarregarEfeitoNord=carregarBinario, escala=1) {
  const escalaSegura=Number.isFinite(escala)&&escala>0&&escala<=10?escala:1;
  let runtime: RuntimeEffekseerNord | undefined, contexto: ContextoEffekseerNord | undefined;
  let estado: "inativo" | "carregando" | "pronto" | "falha" | "destruido" = "inativo";
  let nivel: NivelQualidade = 0, geracao=0;
  const carregados = new Map<EfeitoNord, object>(), prontos = new Set<EfeitoNord>(), handles = new Set<HandleNord>();
  let aquecimento: Promise<void> | undefined;
  let requisicoes:AbortController|undefined;
  const limpar = () => { for (const h of handles) { try { h.stop(); } catch { /* contexto perdido */ } } handles.clear(); };
  function liberar() {
    requisicoes?.abort(); requisicoes=undefined; limpar(); const c = contexto; contexto = undefined;
    if (c) { for (const e of carregados.values()) { try { c.releaseEffect(e); } catch { /* liberar os demais */ } } try { runtime?.releaseContext(c); } catch { /* contexto perdido */ } }
    carregados.clear(); prontos.clear();
  }
  function falhar() { if (estado === "destruido") return; estado = "falha"; liberar(); }
  function mudarNivel(valor: NivelQualidade) {
    const n = seguro(valor); if(estado==="destruido")return;
    if (n < nivel) limpar(); nivel = n;
    if(n===0&&(estado==="carregando"||estado==="pronto")){geracao++;estado="inativo";aquecimento=undefined;liberar();}
  }
  function preparar(valor: NivelQualidade): Promise<void> {
    if (estado === "destruido") return Promise.resolve();
    mudarNivel(valor); if (!nivel || estado === "falha") return Promise.resolve();
    if (aquecimento) return aquecimento;
    estado = "carregando"; const id=++geracao;
    aquecimento = Promise.resolve().then(carregar).then(async r => {
      if (estado !== "carregando"||id!==geracao||!nivel) return;
      // O runtime inicia XHR por conta propria se receber URL. Baixar antes de criar
      // contexto e entregar ArrayBuffer elimina callbacks nativos apos Terminate.
      const ctrl = requisicoes = new AbortController();
      const timer = setTimeout(()=>ctrl.abort(),8000);
      const binarios = await Promise.all(EFEITOS_NORD.map(async nome=>{
        try{const b=await carregarEfeito(nome,fontes[nome],ctrl.signal);return !ctrl.signal.aborted&&b instanceof ArrayBuffer&&b.byteLength>0&&b.byteLength<=65536?{nome,b}:null;}catch{return null;}
      }));
      clearTimeout(timer); if(requisicoes===ctrl)requisicoes=undefined;
      if(estado!=="carregando"||id!==geracao||!nivel)return;
      if(renderer.getContext().isContextLost()||!binarios.some(Boolean)){falhar();return;}
      runtime=r; const c=contexto=r.createContext();
      try{
        c.init(renderer.getContext(),{instanceMaxCount:1000,squareMaxCount:1200});c.setRestorationOfStatesFlag(true);
        for(const item of binarios){if(!item)continue;let ok=false;
          const e=c.loadEffect(item.b,escalaSegura,()=>{ok=true;},()=>{ok=false;});carregados.set(item.nome,e);
          // Sete binarios autorais sem recursos externos: callback de load sincronico.
          if(ok)prontos.add(item.nome);
        }
      }finally{renderer.resetState();}
      if (estado === "carregando") { if (prontos.size) estado = "pronto"; else falhar(); }
    }).catch(()=>{if(id===geracao)falhar();});
    return aquecimento;
  }
  function disparar(nome: EfeitoNord, origem: readonly [number, number, number]): boolean {
    if (estado !== "pronto" || !contexto || !prontos.has(nome) || !origem.every(Number.isFinite) || handles.size >= COTAS[nivel]) return false;
    const efeito = carregados.get(nome); if (!efeito) return false;
    try { if (renderer.getContext().isContextLost()) { falhar(); return false; } const h = contexto.play(efeito, ...origem); if (!h?.exists) return false; handles.add(h); return true; }
    catch { falhar(); return false; }
  }
  function passo(dt: number) {
    if (estado !== "pronto" || !contexto || !handles.size || !Number.isFinite(dt) || dt <= 0) return;
    try { contexto.update(Math.min(3, dt * 60)); for (const h of handles) if (!h.exists) handles.delete(h); } catch { falhar(); }
  }
  /** Chamar depois do render Three, no mesmo contexto. */
  function desenhar(camera: Camera): boolean {
    if (estado !== "pronto" || !contexto || !handles.size) return false;
    try { if (renderer.getContext().isContextLost()) { falhar(); return false; } contexto.setProjectionMatrix(camera.projectionMatrix.elements); contexto.setCameraMatrix(camera.matrixWorldInverse.elements); contexto.draw(); return true; }
    catch { falhar(); return false; } finally { renderer.resetState(); }
  }
  return { preparar, mudarNivel, disparar, passo, desenhar, limpar, get estado() { return estado; }, get ativos() { return handles.size; }, get disponiveis() { return [...prontos]; }, destruir() { if (estado === "destruido") return; estado = "destruido"; geracao++; liberar(); } };
}