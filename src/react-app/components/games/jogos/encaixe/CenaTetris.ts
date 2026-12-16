import * as T from "three";
import { ALTURA, LARGURA } from "@/react-app/utils/games/encaixe";

export interface PainelTetris { x: number; y: number; t: number }

/** Maximiza a célula sem cortar vagas, mesmo em retrato. */
export function distribuirTetris(w: number, h: number, n: number): PainelTetris[] {
  if (!n) return [];
  const gap = Math.min(14, Math.max(3, Math.min(w, h) * .018));
  let col = 1, t = 0, melhor = 0;
  for (let c = 1; c <= n; c++) {
    const l = Math.ceil(n / c);
    const s = Math.max(0, Math.min((w - gap * (c + 1)) / (c * 19), (h - gap * (l + 1)) / (l * 24)));
    const nota = s * (1 - .025 * (l * c - n) / n);
    if (nota > melhor) { melhor = nota; t = s; col = c; }
  }
  const l = Math.ceil(n / col), y0 = (h - l * 24 * t - (l - 1) * gap) / 2;
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / col), c = i % col, k = Math.min(col, n - r * col);
    return { x: (w - k * 19 * t - (k - 1) * gap) / 2 + c * (19 * t + gap), y: y0 + r * (24 * t + gap), t };
  });
}

export function criarCenaTetris(caixa: HTMLElement, hud: HTMLCanvasElement, acento: string, fundo: string) {
  let render: T.WebGLRenderer;
  try { render = new T.WebGLRenderer({ antialias: true, powerPreference: "low-power" }); }
  catch { return null; }
  const tela = render.domElement;
  tela.style.cssText = hud.style.cssText;
  tela.setAttribute("aria-hidden", "true");
  caixa.insertBefore(tela, hud);
  const cena = new T.Scene(), cam = new T.OrthographicCamera(0, 1, 0, -1, .1, 2048);
  const fundoGeo = new T.PlaneGeometry();
  const fundoMat = new T.ShaderMaterial({
    uniforms: { base: { value: new T.Color(fundo) }, neon: { value: new T.Color(acento) } },
    vertexShader: "varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: [
      "uniform vec3 base; uniform vec3 neon; varying vec2 p;",
      "void main(){",
      "vec2 q=(p-.5)*vec2(1.,.78); float halo=1.-smoothstep(.08,.62,length(q));",
      "vec2 px = gl_FragCoord.xy; float grid=step(.965,max(fract(px.x/42.),fract(px.y/42.)));",
      "gl_FragColor=vec4(base + neon*(.025*halo + .008*grid*halo),1.);",
      "#include <colorspace_fragment>",
      "}",
    ].join("\n"),
  });
  const fundoMesh = new T.Mesh(fundoGeo,fundoMat);
  cena.add(fundoMesh);
  cam.position.z = 1000;
  const frontal = new T.DirectionalLight("#fff3df", 2.06), lateral = new T.DirectionalLight(acento, 1.05);
  frontal.position.set(-.7, 1.1, 1.4); lateral.position.set(1, -.6, .7);
  cena.add(frontal, lateral, new T.HemisphereLight("#dce9ff", "#382934", 1.4));
  render.toneMapping = T.ACESFilmicToneMapping;
  const forma = new T.Shape();
  forma.moveTo(-.375,-.29); forma.lineTo(-.29,-.375); forma.lineTo(.29,-.375); forma.lineTo(.375,-.29);
  forma.lineTo(.375,.29); forma.lineTo(.29,.375); forma.lineTo(-.29,.375); forma.lineTo(-.375,.29); forma.closePath();
  const gema = new T.ExtrudeGeometry(forma,{depth:.26,bevelEnabled:true,bevelThickness:.12,bevelSize:.105,bevelSegments:2,steps:1});
  const caixaGeo = new T.BoxGeometry(1,1,1);
  const gemMat = new T.MeshStandardMaterial({color:"#fff",roughness:.32,metalness:.24});
  const flat = new T.MeshBasicMaterial({color:"#fff",toneMapped:false});
  const brilho = new T.MeshBasicMaterial({color:"#f0fcff",transparent:true,opacity:.28,depthWrite:false,toneMapped:false});
  const blocos = new T.InstancedMesh(gema,gemMat,8*(LARGURA*ALTURA+20));
  const estrutura = new T.InstancedMesh(caixaGeo,flat,8*52);
  const flashes = new T.InstancedMesh(caixaGeo,brilho,8*32);
  const malhas = [estrutura, blocos, flashes];
  cena.add(...malhas);
  for (const m of malhas) { m.frustumCulled=false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); }
  const o = new T.Object3D(), c = new T.Color(), cinza = new T.Color("#24293a");
  const linha = new T.Color(fundo).lerp(new T.Color(acento),.21).getStyle();
  let perdido = false;
  function perdeu(e: Event) { e.preventDefault(); perdido=true; tela.style.visibility="hidden"; }
  function voltou() { perdido=false; }
  tela.addEventListener("webglcontextlost",perdeu);
  tela.addEventListener("webglcontextrestored",voltou);
  function inst(m:T.InstancedMesh,x:number,y:number,z:number,sx:number,sy:number,sz:number,cor?:string,alfa=1) {
    if (m.count >= m.instanceMatrix.count || sx <= 0 || sy <= 0) return;
    const i=m.count++;
    o.position.set(x,-y,z); o.scale.set(sx,sy,sz); o.updateMatrix();
    m.setMatrixAt(i,o.matrix);
    if (cor) m.setColorAt(i,c.set(cor).lerp(cinza,1-alfa));
  }
  return {
    redimensionar(w:number,h:number,dpr:number) {
      cam.right=w; cam.bottom=-h; cam.updateProjectionMatrix();
      fundoMesh.position.set(w/2,-h/2,-30); fundoMesh.scale.set(w,h,1);
      render.setPixelRatio(dpr); render.setSize(w,h);
    },
    iniciar() {
      for(const m of malhas) m.count=0;
      return !perdido && !render.getContext().isContextLost();
    },
    painel(x:number,y:number,tx:number,ty:number,t:number,jogador:string,tempo:number) {
      const faixa=(cx:number,cy:number,z:number,w:number,h:number,cor:string)=>inst(estrutura,cx,cy,z,w,h,.5,cor);
      faixa(x+t*9.5,y+t*12,-8,t*18.85,t*23.7,"#28334d");
      faixa(x+t*9.5,y+t*12,-6,t*18.5,t*23.35,"#101628");
      faixa(tx+LARGURA*t/2,ty+ALTURA*t/2,-4,(LARGURA+.23)*t,(ALTURA+.23)*t,jogador);
      faixa(tx+LARGURA*t/2,ty+ALTURA*t/2,-2,LARGURA*t,ALTURA*t,fundo);
      for(let j=1;j<LARGURA;j++) faixa(tx+j*t,ty+ALTURA*t/2,0,Math.max(.3,t*.036),ALTURA*t,linha);
      for(let j=1;j<ALTURA;j++) faixa(tx+LARGURA*t/2,ty+j*t,0,LARGURA*t,Math.max(.3,t*.036),linha);
      faixa(x+t*9.5,y+t*.25,-1,t*17.8,t*.12,acento);
      for(let k=0;k<4;k++){
        const px=x+t*(15.34+k*.59), py=y+t*.89;
        faixa(px,py,-1,t*.27,t*.24,jogador);
        inst(flashes,px,py,1,t*(.18+.09*Math.sin(tempo*3+k)),t*.15,.5);
      }
    },
    bloco(x:number,y:number,t:number,cor:string,alfa=1) {
      inst(blocos,x+t/2,y+t/2,2,t,t,Math.min(18,t),cor,alfa);
    },
    impacto(tx:number,y:number,t:number,tempo:number) {
      const p=Math.min(1,tempo/.28);
      inst(flashes,tx+LARGURA*t/2,y+t/2,40,LARGURA*t*(1-p),t*(.3+p*.55),.5);
    },
    pintar() {
      for(const m of malhas) {
        m.instanceMatrix.needsUpdate=true;
        if(m.instanceColor) m.instanceColor.needsUpdate=true;
      }
      try { render.render(cena,cam); tela.style.visibility=""; return true; }
      catch { tela.style.visibility="hidden"; return false; }
    },
    destruir() {
      tela.removeEventListener("webglcontextlost",perdeu); tela.removeEventListener("webglcontextrestored",voltou);
      for(const m of malhas) m.dispose();
      fundoGeo.dispose(); fundoMat.dispose(); gema.dispose(); caixaGeo.dispose(); gemMat.dispose(); flat.dispose(); brilho.dispose(); render.dispose(); tela.remove();
    },
  };
}
