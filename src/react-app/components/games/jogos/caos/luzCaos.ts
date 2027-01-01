import * as T from "three";
import { PASSO_QUADRA, QUADRAS, RUA, TAMANHO, type CidadeCaos, type Predio } from "../../../../utils/games/caos.ts";

export const LUZ_CAOS = {
  centro: { ceu: "#b3d0e4", nevoa: "#b3d0e4", chao: "#777e83", asfalto: "#333b42", ambiente: 1.0, sol: 1.8, corSol: "#fff0d1", molhado: false, cor: "quente" },
  porto: { ceu: "#819eab", nevoa: "#819eab", chao: "#646e73", asfalto: "#303c42", ambiente: 1.15, sol: 1.35, corSol: "#d8e7fa", molhado: true, cor: "frio" },
  noite: { ceu: "#132138", nevoa: "#182940", chao: "#263242", asfalto: "#19232f", ambiente: .95, sol: .70, corSol: "#a8c6ff", molhado: true, cor: "noturno" },
} as const;

export const chanfroPredioCaos = (forma:number) => forma===0?.045:forma===1?.085:.025;
type Janela = { x: number; y: number; z: number; largura: number; altura: number; ang: number; nx: number; nz: number; cor: string };

/** Janelas autorais de luz: estáveis por coordenada, sem consumir RNG da partida. */
export function janelasCaos(predios: readonly Predio[], cidade: CidadeCaos, chanfrado = false): Janela[] {
  const paleta = cidade === "noite" ? ["#ffe2a6", "#74c7ed", "#f4a5d3", "#8cacc7"] : ["#b3c7cf", "#91a5b5", "#d7dce1"];
  const todas: Janela[] = [];
  for (const [i, p] of predios.entries()) {
    const rows = Math.min(8, Math.max(0, Math.ceil((p.altura - 2.625) / 3.2)));
    for (let face = 0; face < 4; face++) {
      const emX = face < 2, total = emX ? p.x1 - p.x0 : p.z1 - p.z0;
      const borda = chanfrado ? total * chanfroPredioCaos(i % 3) : 0, largura = total - 2 * borda;
      const colunas = Math.max(1, Math.floor(largura / 2.3));
      for (let row = 0; row < rows; row++) for (let col = 0; col < colunas; col++) {
        const h = ((i + 1) * 97 + face * 37 + row * 53 + col * 19) % 101;
        if (cidade === "noite" ? h > 68 : h > 87) continue;
        const t = (col + 0.5) / colunas, y = 2 + row * 3.2;
        todas.push({ x: emX ? p.x0 + borda + largura * t : face === 2 ? p.x0 - 0.012 : p.x1 + 0.012,
          y, z: emX ? face === 0 ? p.z0 - 0.012 : p.z1 + 0.012 : p.z0 + borda + largura * t,
          largura: Math.min(1.12, largura / colunas * 0.55), altura: 1.25, ang: emX ? 0 : Math.PI / 2,
          nx: face===2?-1:face===3?1:0, nz: face===0?-1:face===1?1:0, cor: paleta[h % paleta.length] });
      }
    }
  }
  return todas;
}

/** Reflexo estilizado de lâmpadas no asfalto (não é ray tracing nem espelhamento da cena). */
function texturaReflexo() {
  if(typeof document==="undefined")return null;
  const c = document.createElement("canvas"); c.width = 32; c.height = 128;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  // A forma alongada vem da escala da malha, não do tamanho do mundo.
  ctx.save(); ctx.scale(1, 4);
  const grad = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  grad.addColorStop(0, "rgba(255,255,255,.9)"); grad.addColorStop(.4, "rgba(255,255,255,.38)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 32, 32); ctx.restore();
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
}

/** Decoração de iluminação fixa de rua, instanciada e não sólida; sem interagir com carros. */
export function criarIluminacaoRuas(cidade: CidadeCaos) {
  const grupo = new T.Group(), recursos: { dispose(): void }[] = [];
  const guardar = <V extends { dispose(): void }>(v: V) => { recursos.push(v); return v; };
  const pontos = [];
  for (let i = 0; i <= QUADRAS; i++) for (let j = 0; j <= QUADRAS; j++) {
    const x = i * PASSO_QUADRA, z = j * PASSO_QUADRA;
    pontos.push({ x: x + 4.05, z: z + 4.05, cor: (i + j) % 4 === 0 ? "#64d9ff" : "#ffcc87" });
  }
  const o = new T.Object3D();
  const inst = (geo: T.BufferGeometry, mat: T.Material, n: number) => {
    const m = guardar(new T.InstancedMesh(guardar(geo), guardar(mat), n)); grupo.add(m); return m;
  };
  const postes = inst(new T.CylinderGeometry(.09, .14, 5.4, 6), new T.MeshStandardMaterial({ color: "#374151", roughness: .65, metalness: .4 }), pontos.length);
  const lampadas = inst(new T.BoxGeometry(.72, .16, .42), new T.MeshBasicMaterial({ color: "#ffffff" }), pontos.length);
  const reflexo = LUZ_CAOS[cidade].molhado ? texturaReflexo() : null;
  const brilhos = reflexo ? inst(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: guardar(reflexo), transparent: true, opacity: cidade === "noite" ? .56 : .23, depthWrite: false, blending: T.AdditiveBlending }), pontos.length) : null;
  for (const [i, p] of pontos.entries()) {
    o.position.set(p.x, 2.7, p.z); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); postes.setMatrixAt(i, o.matrix);
    o.position.set(p.x - .36, 5.45, p.z); o.updateMatrix(); lampadas.setMatrixAt(i, o.matrix); lampadas.setColorAt(i, new T.Color(p.cor).multiplyScalar(cidade === "noite" ? 1.8 : 1));
    if (brilhos) { o.position.set(p.x - 2.3, .026, Math.max(0, Math.min(TAMANHO, p.z - 6.5))); o.rotation.set(-Math.PI / 2, 0, 0); o.scale.set(3.1, 10, 1); o.updateMatrix(); brilhos.setMatrixAt(i, o.matrix); brilhos.setColorAt(i, new T.Color(p.cor)); }
  }
  const marcas = [];
  for (let i = 0; i <= QUADRAS; i++) for (let j = 0; j < QUADRAS; j++) for (let k = 1; k <= 2; k++) {
    const t = j * PASSO_QUADRA + RUA / 2 + k * (PASSO_QUADRA - RUA) / 3;
    marcas.push({ x: i * PASSO_QUADRA, z: t, a: 0 }, { x: t, z: i * PASSO_QUADRA, a: Math.PI / 2 });
  }
  const faixas = inst(new T.PlaneGeometry(.12, 2.2), new T.MeshBasicMaterial({ color: cidade === "noite" ? "#c4ab69" : "#d4c7a4" }), marcas.length);
  for (const [i, p] of marcas.entries()) { o.position.set(p.x, .023, p.z); o.rotation.set(-Math.PI / 2, 0, p.a); o.scale.setScalar(1); o.updateMatrix(); faixas.setMatrixAt(i, o.matrix); }
  return { grupo, definirBrilho(visivel: boolean) { if (brilhos) brilhos.visible = visivel; }, destruir() { recursos.forEach(r => r.dispose()); grupo.clear(); } };
}

/** Um draw call, sem geometria de colisão extra. */
export function criarJanelasCaos(predios: readonly Predio[], cidade: CidadeCaos, chanfrado = false) {
  const janelas = janelasCaos(predios, cidade, chanfrado);
  const geo = new T.PlaneGeometry(1, 1), mat = new T.MeshBasicMaterial({ color: "#ffffff", side: T.DoubleSide });
  const malha = new T.InstancedMesh(geo, mat, janelas.length);
  // Moldura escura atrás do painel, mantendo toda a peça na largura suportada.
  const matMoldura = chanfrado ? new T.MeshStandardMaterial({ color: "#26323b", roughness: .55, side: T.DoubleSide }) : null;
  const moldura = matMoldura ? new T.InstancedMesh(geo, matMoldura, janelas.length) : null;
  const o = new T.Object3D();
  for (const [i, j] of janelas.entries()) {
    o.position.set(j.x, j.y, j.z); o.rotation.set(0, j.ang, 0); o.scale.set(j.largura, j.altura, 1); o.updateMatrix();
    if(moldura){
      // Painel menor que a moldura; um ligeiro deslocamento evita z-fighting.
      moldura.setMatrixAt(i,o.matrix);
      o.position.x+=j.nx*.006; o.position.z+=j.nz*.006;
      o.scale.set(j.largura*.83,j.altura*.84,1);o.updateMatrix();
    }
    malha.setMatrixAt(i, o.matrix); malha.setColorAt(i, new T.Color(j.cor).multiplyScalar(cidade === "noite" ? 1.25 : .75));
  }
  return { malha, moldura, destruir() { malha.dispose(); moldura?.dispose(); geo.dispose(); mat.dispose(); matMoldura?.dispose(); } };
}

// A iluminação tem tamanho finito mesmo nas seis dezenas de cruzamentos.
export const AREA_LUZ_CAOS = TAMANHO + RUA * 2;
