import * as T from "three";
import type { EstadoRun } from "@/react-app/utils/games/runGun";
import { CORES_JOGADORES } from "../../central/sprites";

export const AERONAVE = [[0,-1], [.21,-.52], [.26,-.18], [.94,.45], [.81,.64], [.28,.4], [.3,.79], [.15,.95], [0,.72], [-.15,.95], [-.3,.79], [-.28,.4], [-.81,.64], [-.94,.45], [-.26,-.18], [-.21,-.52]] as const;
export const ASA_HOSTIL = [[0,-.86],[.25,-.43],[.85,-.72],[1,-.23],[.68,.59],[.44,.57],[.32,.22],[0,.94],[-.32,.22],[-.44,.57],[-.68,.59],[-1,-.23],[-.85,-.72],[-.25,-.43]] as const;
export const NAU = [[0,-.9],[.34,-.66],[.44,-.32],[.69,-.58],[1,-.3],[.91,.65],[.61,.76],[.37,.52],[0,.92],[-.37,.52],[-.61,.76],[-.91,.65],[-1,-.3],[-.69,-.58],[-.44,-.32],[-.34,-.66]] as const;

export function criarVisualRun3d(caixa: HTMLElement, vagas: number) {
  let r: T.WebGLRenderer;
  try { r = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" }); } catch { return null; }
  const canvas = r.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:absolute;inset:0;margin:auto;z-index:1;pointer-events:none";
  caixa.appendChild(canvas);
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  r.setClearColor(0x000000, 0);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,6.67,-6.67,.02,50);
  camera.position.set(0,0,24);
  const luz = new T.DirectionalLight(0xffecc7, 3.1);
  luz.position.set(-3,5,8); scene.add(luz, new T.HemisphereLight(0xdcefff,0x283043,1.7));
  const disposaveis = new Set<T.Material | T.BufferGeometry>();
  const mat = (color: T.ColorRepresentation, brilho = false) => {
    const m = brilho ? new T.MeshBasicMaterial({color}) : new T.MeshStandardMaterial({color, metalness: .42, roughness: .45});
    disposaveis.add(m); return m;
  };
  const metal = mat("#b5c9d6"), carvao = mat("#233447"), vidro = mat("#143d55"), neutro = mat("#e4d8b8");
  const chamaAzul = mat("#83eaff",true), chamaRosa = mat("#ff9a6d",true);
  const corpo = new T.SphereGeometry(1,12,8), linha = new T.BoxGeometry(1,1,1);
  disposaveis.add(corpo); disposaveis.add(linha);
  const casco = (contorno: ReadonlyArray<readonly [number,number]>) => {
    const forma = new T.Shape(contorno.map(([x,y]) => new T.Vector2(x, -y)));
    const g = new T.ExtrudeGeometry(forma,{depth:.14, bevelEnabled:true, bevelSegments:1, steps:1, bevelSize:.08, bevelThickness:.08});
    disposaveis.add(g); return g;
  };
  const cascos = [casco(AERONAVE), casco(ASA_HOSTIL), casco(NAU)] as const;
  function nave(pintura: T.Material, tipo: 0|1|2) {
    const g = new T.Group();
    const chamas: T.Mesh[] = [];
    const peca = (geo: T.BufferGeometry, material: T.Material, x:number,y:number,z:number,sx:number,sy:number,sz:number) => {
      const m = new T.Mesh(geo,material); m.position.set(x,y,z); m.scale.set(sx,sy,sz); g.add(m); return m;
    };
    peca(cascos[tipo], tipo === 0 ? metal : carvao,0,0,0,1,1,1);
    peca(corpo,pintura,0,-.02,.17,tipo===2?.32:.25,.79,.265);
    peca(corpo,vidro,0,.18,.34,tipo===2?.19:.125,.33,.13);
    for (const lado of [-1,1]) {
      const x = lado * (tipo===2?.62:.25);
      peca(corpo,neutro,x,-.25,.17,.123,.45,.14);
      const risco = peca(linha,pintura,lado*.59,-.35,.19,.095,.28,.035);
      risco.rotation.z = lado * -.56;
      chamas.push(peca(corpo,tipo===0?chamaAzul:chamaRosa,x,-.68,.13,.076,.25,.045));
      peca(corpo,carvao,x,-.37,.18,.098,.20,.075);
    }
    scene.add(g); return { g, chamas };
  }
  const pilotos = Array.from({length:vagas},(_,i)=>nave(mat(CORES_JOGADORES[i % CORES_JOGADORES.length]),0));
  const pool: Array<ReturnType<typeof nave> & {tipo:1|2}> = [];
  const hostis = [mat("#f5714f"),mat("#ffd184")];
  let perdido = false;
  function perder(e: Event) { e.preventDefault(); perdido = true; canvas.style.visibility = "hidden"; }
  function voltar() { perdido = false; }
  canvas.addEventListener("webglcontextlost",perder); canvas.addEventListener("webglcontextrestored",voltar);
  const anteriores = new Map<number, EstadoRun["inimigos"][number]>();
  const lerp = T.MathUtils.lerp;
  function posicionar(obj: ReturnType<typeof nave>, x:number,y:number, escala:number, giro:number, t:number) {
    obj.g.position.set((x-.5)*10,(.5-y)*40/3,0);
    obj.g.scale.setScalar(escala);
    obj.g.rotation.y = giro*.48;
    obj.g.rotation.z = giro*-.15;
    obj.chamas.forEach((m,i) => m.scale.y = .25 + .12 * Math.sin(t*.5+i*.8));
    obj.g.visible = true;
  }
  return {
    redimensionar(w:number,h:number) { r.setSize(w,h); },
    desenhar(e:EstadoRun, anterior:EstadoRun|null, a:number) {
      if (perdido) return false;
      const t = e.passo+a;
      for (const p of e.jogadores) {
        const obj = pilotos[p.id]; if (!obj) continue;
        obj.g.visible = false; if (!p.vivo) continue;
        const v = anterior?.jogadores[p.id];
        const ant = v?.vivo ? v : p;
        posicionar(obj,lerp(ant.x,p.x,a),lerp(ant.y,p.y,a),.43,p.inclinacao,t);
          obj.g.scale.x *= p.nave==="raia" ? 1.28 : p.nave==="vespa" ? .76 : 1;
      }
      anteriores.clear();
      for (const n of anterior?.inimigos ?? []) anteriores.set(n.id,n);
      for (const o of pool) o.g.visible = false;
      for (const n of e.inimigos) {
        const tipo = n.tipo === "nau" ? 2 : 1;
        let obj = pool.find(o => !o.g.visible && o.tipo===tipo);
        if (!obj) { obj = {...nave(hostis[tipo-1],tipo),tipo}; pool.push(obj); }
        const v = anteriores.get(n.id) ?? n;
        posicionar(obj,lerp(v.x,n.x,a),lerp(v.y,n.y,a),n.tipo==="nau"?1.03:n.tipo==="interceptor"?.52:.38,(n.x-v.x)*60,t);
        obj.g.rotation.z += Math.PI;
      }
      try { r.render(scene,camera); canvas.style.visibility = "visible"; return true; }
      catch { canvas.style.visibility = "hidden"; return false; }
    },
    destruir() {
      canvas.removeEventListener("webglcontextlost",perder); canvas.removeEventListener("webglcontextrestored",voltar);
      for (const d of disposaveis) d.dispose();
      r.dispose(); r.forceContextLoss(); canvas.remove();
    },
  };
}
