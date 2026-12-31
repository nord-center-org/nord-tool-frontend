import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { AfterimagePass } from "three/addons/postprocessing/AfterimagePass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { FXAAPass } from "three/addons/postprocessing/FXAAPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import type { NordRender } from "./nordRender.ts";
import type { NivelQualidade } from "./qualidadeNordRender.ts";

/**
 * Pós-processamento do NordRender, etapa 14 do plano NordGames: bloom, antisserrilhado, vinheta, foco leve,
 * rastro de movimento opcional e cor por preset. O nível de qualidade decide o que liga, tirando efeito
 * antes de qualquer coisa do jogo: Baixa sem pós, Média só cor, vinheta e antisserrilhado, Alta com bloom,
 * Ultra com foco. O rastro só liga se o jogo pedir, em Alta ou Ultra.
 * Oclusão de ambiente fica de fora: no Three.js 0.188 ela só existe para WebGPU (TSL), e uma biblioteca nova
 * precisa de decisão.
 */
export type PresetCor = "neutro" | "quente" | "frio" | "noturno" | "vivo";
export interface Cor { saturacao: number; contraste: number; brilho: number; tom: [number, number, number] }
export const PRESETS_COR: Readonly<Record<PresetCor, Cor>> = {
  neutro: { saturacao: 1, contraste: 1, brilho: 0, tom: [1, 1, 1] },
  quente: { saturacao: 1.08, contraste: 1.04, brilho: 0.01, tom: [1.04, 1, 0.93] },
  frio: { saturacao: 0.96, contraste: 1.05, brilho: 0, tom: [0.94, 1, 1.06] },
  noturno: { saturacao: 0.85, contraste: 1.1, brilho: -0.03, tom: [0.9, 0.96, 1.1] },
  vivo: { saturacao: 1.2, contraste: 1.06, brilho: 0.01, tom: [1, 1, 1] },
};

export interface OpcoesPos {
  cor?: PresetCor;
  bloom?: { forca: number; raio: number; limiar: number };
  vinheta?: { forca: number; suavidade: number };
  /** Distância de foco em unidades do mundo; sem ela, o foco fica desligado. */
  foco?: { distancia: number; abertura?: number };
  /** Rastro de movimento (0 a 0,95). Desligado por padrão: o plano o deixa opcional. */
  rastro?: number;
}

export type Passo = "cena" | "rastro" | "bloom" | "foco" | "cor" | "aa" | "saida";

/** Quais passos ligam em cada nível. Pura, para testar e para o HUD mostrar. */
export function passosDoNivel(nivel: NivelQualidade, opcoes: OpcoesPos = {}): Passo[] {
  if (nivel === "baixa") return [];
  const p: Passo[] = ["cena"];
  if (opcoes.rastro && (nivel === "alta" || nivel === "ultra")) p.push("rastro");
  if (nivel === "alta" || nivel === "ultra") p.push("bloom");
  if (nivel === "ultra" && opcoes.foco) p.push("foco");
  p.push("saida", "cor", "aa");
  return p;
}

/** Shader de cor e vinheta, aplicado depois do tom ACES e do sRGB (OutputPass). */
export const SHADER_COR_VINHETA = {
  name: "NordCorVinheta",
  uniforms: {
    tDiffuse: { value: null as T.Texture | null },
    saturacao: { value: 1 }, contraste: { value: 1 }, brilho: { value: 0 },
    tom: { value: new T.Vector3(1, 1, 1) }, vinheta: { value: 0.35 }, suavidade: { value: 0.5 },
  },
  vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float saturacao, contraste, brilho, vinheta, suavidade; uniform vec3 tom; varying vec2 vUv;
void main(){
  vec4 c = texture2D(tDiffuse, vUv);
  float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  vec3 r = mix(vec3(l), c.rgb, saturacao);
  r = (r - 0.5) * contraste + 0.5 + brilho;
  r *= tom;
  float d = distance(vUv, vec2(0.5));
  r *= 1.0 - vinheta * smoothstep(0.75 - suavidade, 0.75, d);
  gl_FragColor = vec4(clamp(r, 0.0, 1.0), c.a);
}`,
};

export function aplicarCor(uniforms: typeof SHADER_COR_VINHETA.uniforms, preset: PresetCor, vinheta = { forca: 0.35, suavidade: 0.5 }) {
  const c = PRESETS_COR[preset];
  uniforms.saturacao.value = c.saturacao; uniforms.contraste.value = c.contraste; uniforms.brilho.value = c.brilho;
  uniforms.tom.value.set(...c.tom); uniforms.vinheta.value = vinheta.forca; uniforms.suavidade.value = vinheta.suavidade;
}

export interface PosNordRender {
  readonly passos: Passo[];
  /** Desenha com o pós ou, na Baixa, direto pelo NordRender. */
  desenhar(): boolean;
  /** Chame quando o NordRender mudar de tamanho ou escala. */
  redimensionar(largura: number, altura: number): void;
  /** Troca o nível sem recriar a cena. */
  definirNivel(nivel: NivelQualidade): void;
  destruir(): void;
}

/** EffectComposer.dispose libera seus alvos internos, mas não os passes que
 * adicionamos (bloom, DOF, afterimage, shaders). Descartá-los antes do compositor. */
export function descartarCompositor(c: { passes: readonly { dispose(): void }[]; dispose(): void }) {
  for (const p of new Set(c.passes)) { try { p.dispose(); } catch { /* liberar os demais mesmo se um falhar */ } }
  try { c.dispose(); } catch { /* contexto já indisponível */ }
}
export function criarPosNordRender(nord: NordRender, cena: T.Scene, camera: T.Camera, nivel: NivelQualidade, opcoes: OpcoesPos = {}): PosNordRender {
  let composer: EffectComposer | null = null, passos: Passo[] = [], largura = 1, altura = 1;
  let atual: NivelQualidade | undefined, morto = false;
  const corLimpa = new T.Color(), viewport = new T.Vector4(), scissor = new T.Vector4();
  function descartar() { const anterior = composer; composer = null; if (anterior) descartarCompositor(anterior); }
  function montar(n: NivelQualidade) {
    if (morto || atual === n) return;
    atual = n; descartar(); passos = passosDoNivel(n, opcoes);
    if (!passos.length) return;
    const gl = nord.renderer;
    try {
      composer = new EffectComposer(gl);
      for (const p of passos) {
        if (p === "cena") composer.addPass(new RenderPass(cena, camera));
        else if (p === "rastro") composer.addPass(new AfterimagePass(Math.min(0.95, Math.max(0, opcoes.rastro ?? 0))));
        else if (p === "bloom") { const b = opcoes.bloom ?? { forca: 0.55, raio: 0.4, limiar: 0.85 }; composer.addPass(new UnrealBloomPass(new T.Vector2(largura, altura), b.forca, b.raio, b.limiar)); }
        else if (p === "foco") composer.addPass(new BokehPass(cena, camera, { focus: opcoes.foco!.distancia, aperture: opcoes.foco!.abertura ?? 0.0015, maxblur: 0.006 }));
        else if (p === "saida") composer.addPass(new OutputPass());
        else if (p === "cor") { const s = new ShaderPass(SHADER_COR_VINHETA); aplicarCor(s.uniforms as typeof SHADER_COR_VINHETA.uniforms, opcoes.cor ?? "neutro", opcoes.vinheta); composer.addPass(s); }
        else if (p === "aa") composer.addPass(new FXAAPass());
      }
      composer.setPixelRatio(nord.escala() || 1);
      composer.setSize(largura, altura);
    } catch { descartar(); passos = []; }
  }
  montar(nivel);
  return {
    get passos() { return passos; },
    desenhar() {
      if (morto) return false;
      if (!composer) return nord.desenhar(cena, camera);
      if (nord.contextoPerdido()) return false;
      const gl = nord.renderer;
      // Os passes do Three nao usam finally quando um draw falha. Capture antes
      // de trocar de framebuffer; jamais descarte o alvo ainda vinculado.
      const alvo = gl.getRenderTarget(), face = gl.getActiveCubeFace(), mip = gl.getActiveMipmapLevel();
      const autoClear = gl.autoClear, alpha = gl.getClearAlpha(), recorte = gl.getScissorTest();
      const material = cena.overrideMaterial;
      gl.getClearColor(corLimpa); gl.getViewport(viewport); gl.getScissor(scissor);
      try { composer.render(); cena.overrideMaterial = material; return true; }
      catch {
        cena.overrideMaterial = material; gl.autoClear = autoClear;
        let recuperado = false;
        try {
          gl.setRenderTarget(null);
          gl.setClearColor(corLimpa, alpha); gl.setViewport(viewport); gl.setScissor(scissor); gl.setScissorTest(recorte);
          gl.setRenderTarget(alvo, face, mip);
          recuperado = true;
        } catch { /* contexto perdido: nao anunciar quadro desenhado */ }
        descartar(); passos = [];
        return recuperado && !nord.contextoPerdido() && nord.desenhar(cena, camera);
      }
    },
    redimensionar(w, h) {
      if (morto || !Number.isFinite(w) || !Number.isFinite(h)) return;
      largura = Math.max(1, w); altura = Math.max(1, h);
      try { composer?.setPixelRatio(nord.escala() || 1); composer?.setSize(largura, altura); } catch { descartar(); passos = []; }
    },
    definirNivel(n) { montar(n); },
    destruir() { if (morto) return; morto = true; passos = []; descartar(); },
  };
}
