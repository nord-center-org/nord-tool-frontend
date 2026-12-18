import { useExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { montarAvatarPlano } from "../avatar/avatarPlanoMaquete";
import { visualAvatarCentral } from "./visualAvatarCentral";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Box, CircleHelp, Cone, Pause, Play, RotateCcw, RotateCw, Scan, ZoomIn, ZoomOut } from "lucide-react";
import { nomeCompleto } from "@/react-app/utils/centralEquipe/cenas";
import { avancarPalcoNpc, criarPalcoNpc, poseDoNpc, slugNpc, type PoseNpc, type SlugNpc } from "@/react-app/utils/centralEquipe/rotinaNpc";
import type { IntegranteCentral } from "@/react-app/services/CentralEquipeService";
import { liberarModelo3d, montarEscritorio3d } from "./escritorioModelo3d";
import { criarPersonagem3d } from "./personagemEscritorio3d";
import { MODELOS_GLB, vestirModeloGlb } from "./personagemGlb3d";
import { vestirAvatarNordTool } from "./avatarNordToolEscritorio";
import { aplicarDesenho, criarContorno } from "./estiloDesenho";
import "./cenaEscritorioNpc.css";

type CameraModo = "iso" | "perspectiva";
type CameraAcoes = { zoom: (quanto: number) => void; modo: (modo: CameraModo) => void; girar: (lado: number) => void; reiniciar: () => void };
const origem = new T.Vector3(0,1.03,-.92);
const anguloInicial = new T.Vector3(11,7.9,10.6);
const fov = 37;
const alturaIso = 11.18;
const posTmp = new T.Vector3();

function luzes(cena:T.Scene) {
  cena.add(new T.HemisphereLight(0xdeecff, 0x9c6d4e, 1.15));
  const sol = new T.DirectionalLight(0xffd2a2,3.25);
  // Mesmo ângulo de antes, mas a sombra cobre o canteiro inteiro (prédio, grua e máquinas também fazem sombra).
  const centroCanteiro = new T.Vector3(15.5,0,-8);
  sol.target.position.copy(centroCanteiro);
  sol.position.copy(centroCanteiro).add(new T.Vector3(-5.0,11,4.4).multiplyScalar(4)); sol.castShadow=true;
  Object.assign(sol.shadow.camera,{left:-44,right:44,top:40,bottom:-40,near:1,far:110});
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.mapSize.set(4096,4096); sol.shadow.bias=-.0005; sol.shadow.normalBias=.04; sol.shadow.radius=2;
  cena.add(sol, sol.target);
  const fundo = new T.DirectionalLight(0xb4d6ff,1.34);
  fundo.position.set(-4,4,-4); cena.add(fundo);
  const rebote = new T.DirectionalLight(0xfff4d3,.63);
  rebote.position.set(6,2,4); cena.add(rebote);
}

export default function CenaEscritorioNpc({ equipe, animar, onCracha, movimento }: {
  equipe: readonly IntegranteCentral[]; animar: boolean; onCracha: (quem: IntegranteCentral) => void;
  movimento?: { ligado: boolean; alternar: () => void };
}) {
  const ids = equipe.map(i=>i.slug).filter(slugNpc).join(",");
  const exibicao=useExibicaoAvatar();
  const raiz=useRef<HTMLDivElement>(null);
  const alvo=useRef<HTMLCanvasElement>(null);
  const acoes=useRef<CameraAcoes>(null);
  const controles=useRef(new Map<string,{ alvo: HTMLButtonElement; fala?: HTMLSpanElement }>());
  const animando=useRef(animar);
  const [modo,setModo]=useState<CameraModo>("perspectiva");
  const [falhou,setFalhou]=useState(false);
  useEffect(()=>{ animando.current=animar; },[animar]);

  useEffect(()=>{
    if(!alvo.current || !raiz.current) return;
    const canvas=alvo.current, box=raiz.current;
    delete canvas.dataset.avataresNordtool;
    let vivo=true;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({canvas,antialias:true, alpha:false, powerPreference:"high-performance"});
    } catch {
      queueMicrotask(()=>{ if(vivo) setFalhou(true); });
      return ()=>{ vivo=false; };
    }
    renderer.setPixelRatio(Math.min(1.3,window.devicePixelRatio||1));
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.toneMapping=T.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.02;
    const cena=new T.Scene();
    luzes(cena);
    // Reflexo suave de um ambiente interno: dá volume à pele, ao cabelo e aos tecidos.
    const pmrem=new T.PMREMGenerator(renderer);
    const ambiente=pmrem.fromScene(new RoomEnvironment(),.04).texture;
    pmrem.dispose();
    cena.environment=ambiente;
    cena.environmentIntensity=.45;
    const ajustarParedes=montarEscritorio3d(cena);
    const nomes=ids.split(",").filter(slugNpc);
    const atores=nomes.map(slug=>criarPersonagem3d(cena,slug));
    // Estilo de desenho pintado: faixas de luz e contorno de tinta em toda a cena.
    for(const ator of atores) aplicarDesenho(ator.grupo,{ contorno:false, suave:true });
    aplicarDesenho(cena);
    const contorno=criarContorno(renderer);
    // A maquete usa a mesma base oficial do Estúdio. Os bonecos só voltam se o carregamento falhar.
    const sincronias:(((pose:PoseNpc|undefined,t:number,i:number)=>void)|undefined)[]=[];
    const descartes:(()=>void)[]=[];
    const descartesAvatar:boolean[]=[];
    atores.forEach((ator,i)=>{
      const slug=nomes[i];
      if(exibicao==="2d"){
        ator.grupo.traverse(o=>{if(o instanceof T.Mesh)o.visible=false;});
        const plano=montarAvatarPlano(ator.grupo,visualAvatarCentral(slug).avatar);
        sincronias[i]=(pose,t)=>plano.atualizar(t/1000,pose?.momento==="andando");
        descartes.push(plano.dispose);descartesAvatar[i]=true;
        return;
      }
      ator.grupo.visible=false;
      const mostrar=()=>{ if(vivo){ator.grupo.visible=true;redesenhar=true;} };
      void vestirAvatarNordTool(ator,slug,()=>!vivo).then(f=>{
        if(!f||!vivo)return;
        sincronias[i]=f.anima;
        descartesAvatar[i]=true;
        descartes.push(f.dispose);
        canvas.dataset.avataresNordtool=String(descartes.length);
        mostrar();
      }).catch(erro=>{
        if(import.meta.env.DEV)console.warn("Avatar do Estúdio indisponível no escritório",slug,erro);
        if(!vivo)return;
        if(!MODELOS_GLB.has(slug)){mostrar();return;}
        void vestirModeloGlb(ator,slug,()=>!vivo).then(f=>{ if(f&&vivo)sincronias[i]=f;mostrar(); }).catch(mostrar);
      });
    });
    const iso=new T.OrthographicCamera(-9,9,6,-6,-500,700);
    const perspectiva=new T.PerspectiveCamera(fov,1,.07,700);
    let camera: T.OrthographicCamera | T.PerspectiveCamera = iso;
    let tipo:CameraModo="iso", largura=1, altura=1, tamanho=alturaIso;
    let redesenhar=true, naTela=true;
    const orbita = new OrbitControls<T.OrthographicCamera | T.PerspectiveCamera>(iso,canvas);
    orbita.minZoom=.3;
    orbita.maxZoom=12;
    orbita.minDistance=1.2;
    orbita.maxDistance=90;
    // Navegação no estilo CAD: arrastar anda pelo chão, botão da roda (ou direito) gira,
    // roda aproxima para onde o cursor aponta. Sem ponto fixo: o alvo acompanha o passeio.
    orbita.mouseButtons={ LEFT:T.MOUSE.PAN, MIDDLE:T.MOUSE.ROTATE, RIGHT:T.MOUSE.ROTATE };
    orbita.touches={ ONE:T.TOUCH.PAN, TWO:T.TOUCH.DOLLY_ROTATE };
    orbita.screenSpacePanning=false;
    orbita.zoomToCursor=true;
    orbita.maxPolarAngle=Math.PI*.46;
    orbita.minPolarAngle=Math.PI*.12;
    orbita.enableDamping=true;
    orbita.dampingFactor=.09;
    orbita.zoomSpeed=.87;
    orbita.target.copy(origem);
    orbita.addEventListener("change",()=>{
      // O passeio é livre, só não deixa a câmera se perder longe do canteiro.
      const t=orbita.target, limite=45;
      if(Math.abs(t.x)>limite||Math.abs(t.z)>limite||t.y!==origem.y) {
        const antes=t.clone();
        t.set(T.MathUtils.clamp(t.x,-limite,limite),origem.y,T.MathUtils.clamp(t.z,-limite,limite));
        camera.position.add(t.clone().sub(antes));
      }
      redesenhar=true;
    });
    const distanciaInicial = () => (tamanho/2)/Math.tan(T.MathUtils.degToRad(fov/2));
    function resetar() {
      orbita.enableDamping=false;
      orbita.update(); // descarta o impulso de arrasto que ainda estava na câmera anterior
      camera.position.copy(anguloInicial).normalize().multiplyScalar(tipo==="iso" ? 21 : distanciaInicial()).add(origem);
      camera.zoom=1;
      orbita.target.copy(origem);
      camera.updateProjectionMatrix();
      orbita.update();
      orbita.enableDamping=true;
      redesenhar=true;
    }
    function redimensionar() {
      largura=Math.max(1,box.clientWidth);
      altura=Math.max(1,box.clientHeight);
      const aspecto=largura/altura;
      tamanho=Math.max(alturaIso,15.1/aspecto);
      iso.left=-tamanho*aspecto/2; iso.right=-iso.left;
      iso.top=tamanho/2; iso.bottom=-iso.top;
      perspectiva.aspect=aspecto;
      iso.updateProjectionMatrix();
      perspectiva.updateProjectionMatrix();
      renderer.setSize(largura,altura,false);
      redesenhar=true;
    }
    function alterarModo(novo:CameraModo) {
      if(novo===tipo) return;
      const sentido=camera.position.clone().sub(orbita.target).normalize();
      const base=distanciaInicial();
      const zoom=tipo==="iso" ? iso.zoom : base/camera.position.distanceTo(orbita.target);
      tipo=novo;
      camera=novo==="iso" ? iso : perspectiva;
      camera.zoom=novo==="iso" ? T.MathUtils.clamp(zoom,orbita.minZoom,orbita.maxZoom) : 1;
      const raio = novo==="iso" ? 21 : T.MathUtils.clamp(base/zoom,orbita.minDistance,orbita.maxDistance);
      camera.position.copy(orbita.target).addScaledVector(sentido,raio);
      orbita.object=camera;
      camera.updateProjectionMatrix();
      orbita.update();
      setModo(novo);
    }
    acoes.current={
      zoom(quanto) {
        if(camera instanceof T.OrthographicCamera) {
          camera.zoom=T.MathUtils.clamp(camera.zoom*quanto,orbita.minZoom,orbita.maxZoom);
          camera.updateProjectionMatrix();
        } else {
          const direcao=camera.position.clone().sub(orbita.target);
          direcao.setLength(T.MathUtils.clamp(direcao.length()/quanto,orbita.minDistance,orbita.maxDistance));
          camera.position.copy(orbita.target).add(direcao);
        }
        orbita.update();
      },
      modo:alterarModo,
      girar(lado) {
        const volta=camera.position.clone().sub(orbita.target).applyAxisAngle(T.Object3D.DEFAULT_UP,lado*Math.PI/8);
        camera.position.copy(orbita.target).add(volta);
        orbita.update();
      },
      reiniciar:resetar,
    };
    const resize =new ResizeObserver(redimensionar);
    resize.observe(box);
    const visibilidade = new IntersectionObserver(([entrada])=>{ naTela=entrada.isIntersecting; redesenhar=true; });
    visibilidade.observe(box);
    redimensionar();
    // Perspectiva é a vista padrão (dá profundidade ao canteiro); a isométrica fica no botão.
    alterarModo("perspectiva");
    resetar();
    queueMicrotask(()=>{ if(vivo) { setFalhou(false); setModo("iso"); } });
    let horario=0, raf=0;
    let palco=criarPalcoNpc();
    const ouvindo = new Map<SlugNpc,string>();
    const poses = new Map<SlugNpc,PoseNpc>();
    let ajustada: T.Camera | undefined;
    let revisao=0;
    function animarCena(agora:number) {
      raf=requestAnimationFrame(animarCena);
      const dt=horario?Math.min(100,Math.max(0,agora-horario)):0;
      horario=agora;
      if(!naTela) return;
      orbita.update();
      if(!animando.current && !redesenhar) return;
      redesenhar=false;
      camera.updateMatrixWorld();
      if(animando.current) palco=avancarPalcoNpc(palco,nomes,dt);
      poses.clear();
      ouvindo.clear();
      for(const a of palco.ativos) {
        const pose=poseDoNpc(a.ato,a.tempo);
        poses.set(a.ato.slug,pose);
        if(a.ato.colega && pose.resposta) ouvindo.set(a.ato.colega,pose.resposta);
      }
      for(let i=0;i<atores.length;i++) {
        const slug=nomes[i], a=atores[i], pose=poses.get(slug);
        a.atualizar(pose,palco.relogio,animando.current?dt:0,i,camera.position,!!descartesAvatar[i]);
        sincronias[i]?.(pose,palco.relogio,i);
        const alvoDom=controles.current.get(slug);
        if(!alvoDom) continue;
        // Projeção no quadro acompanha órbita/zoom/perspectiva, sem colar o alvo ao JPEG.
        posTmp.set(a.grupo.position.x,a.grupo.position.y+(pose ? 1.11 : .98),a.grupo.position.z).project(camera);
        alvoDom.alvo.style.transform=`translate3d(${(posTmp.x+1)*largura/2}px,${(1-posTmp.y)*altura/2}px,0) translate(-50%,-50%)`;
        alvoDom.alvo.style.zIndex=String(Math.round((1-posTmp.z)*10000));
        alvoDom.alvo.style.visibility=posTmp.z > 1 || posTmp.z < -1 || Math.abs(posTmp.x)>1.10 || Math.abs(posTmp.y)>1.10 ? "hidden" : "visible";
        if(alvoDom.fala) {
          const fala=pose?.fala ?? ouvindo.get(slug) ?? "";
          if(alvoDom.fala.textContent!==fala) alvoDom.fala.textContent=fala;
          alvoDom.fala.hidden=!fala;
          alvoDom.fala.style.transform=`translate3d(${(posTmp.x+1)*largura/2}px,${(1-posTmp.y)*altura/2 - 22}px,0) translate(-50%,-100%)`;
        }
      }
      ajustarParedes(camera,animando.current?dt:0);
      contorno.render(cena,camera);
      if(ajustada!==camera) { ajustada=camera; canvas.dataset.camera=tipo; }
      // Atributo para diagnóstico/QA, sem tocar no React nem fazer fetch por quadro.
      if(agora-revisao>160) {
        canvas.dataset.andando=String([...poses.values()].filter(p=>p.momento==="andando").length);
        revisao=agora;
      }
    }
    const contextoPerdido=(ev:Event)=>{ev.preventDefault(); cancelAnimationFrame(raf); setFalhou(true);};
    const contextoRestaurado=()=>{setFalhou(false); horario=0; redesenhar=true; raf=requestAnimationFrame(animarCena);};
    canvas.addEventListener("webglcontextlost",contextoPerdido);
    canvas.addEventListener("webglcontextrestored",contextoRestaurado);
    raf=requestAnimationFrame(animarCena);
    return ()=>{
      vivo=false;
      cancelAnimationFrame(raf);
      resize.disconnect();
      visibilidade.disconnect();
      orbita.dispose();
      canvas.removeEventListener("webglcontextlost",contextoPerdido);
      canvas.removeEventListener("webglcontextrestored",contextoRestaurado);
      descartes.forEach(liberar=>liberar());
      liberarModelo3d(cena);
      ambiente.dispose();
      renderer.dispose();
      acoes.current=null;
    };
  },[ids,exibicao]);

  return <div className="ce-modelo" ref={raiz} data-webgl={falhou ? "indisponivel" : "disponivel"}>
    <canvas ref={alvo} data-avatares-modo={exibicao} className="ce-modelo-canvas" aria-label="Maquete 3D do escritório da equipe" />
    {falhou ? <p className="ce-modelo-mensagem" role="status">A visualização 3D não está disponível neste navegador. A aba Lista continua funcionando.</p>
      : <>
        <div className="ce-modelo-controles" role="group" aria-label="Câmera do escritório">
          <button type="button" data-dica="Girar à esquerda" aria-label="Girar à esquerda" onClick={()=>acoes.current?.girar(-1)}><RotateCcw size={16} /></button>
          <button type="button" data-dica="Girar à direita" aria-label="Girar à direita" onClick={()=>acoes.current?.girar(1)}><RotateCw size={16} /></button>
          <button type="button" data-dica="Aproximar" aria-label="Aproximar" onClick={()=>acoes.current?.zoom(1.22)}><ZoomIn size={16} /></button>
          <button type="button" data-dica="Afastar" aria-label="Afastar" onClick={()=>acoes.current?.zoom(1/1.22)}><ZoomOut size={16} /></button>
          <button type="button" data-dica="Visão isométrica" aria-label="Visão isométrica" aria-pressed={modo==="iso"} onClick={()=>acoes.current?.modo("iso")}><Box size={16} /></button>
          <button type="button" data-dica="Visão em perspectiva" aria-label="Visão em perspectiva" aria-pressed={modo==="perspectiva"} onClick={()=>acoes.current?.modo("perspectiva")}><Cone size={16} /></button>
          <button type="button" data-dica="Restaurar posição e zoom" aria-label="Restaurar posição e zoom" onClick={()=>acoes.current?.reiniciar()}><Scan size={16} /></button>
          {movimento && <button type="button" data-dica={movimento.ligado ? "Pausar movimentos" : "Ativar movimentos"}
            aria-label={movimento.ligado ? "Pausar movimentos" : "Ativar movimentos"} aria-pressed={!movimento.ligado}
            onClick={movimento.alternar}>{movimento.ligado ? <Pause size={16} /> : <Play size={16} />}</button>}
          <button type="button" className="ce-modelo-ajuda-botao" aria-label="Ajuda do escritório" aria-describedby="ce-modelo-ajuda"><CircleHelp size={16} /></button>
          <span id="ce-modelo-ajuda" role="tooltip" className="ce-modelo-ajuda">
            <strong>Escritório de engenharia</strong> · toque num integrante para ver o crachá.<br />
            Arraste para andar · roda dá zoom no cursor · botão da roda ou direito gira.
          </span>
        </div>
        {equipe.filter(i=>slugNpc(i.slug)).map(i=><div key={i.slug}>
          <button type="button" ref={el=>{
            const anterior=controles.current.get(i.slug);
            if(el) controles.current.set(i.slug,{...anterior,alvo:el});
            else controles.current.delete(i.slug);
          }} className="ce-modelo-alvo" aria-label={nomeCompleto(i)} aria-haspopup="dialog" onClick={()=>onCracha(i)}><span>{i.nome}</span></button>
          <span aria-hidden="true" className="ce-modelo-fala" ref={el=>{
            const anterior=controles.current.get(i.slug);
            if(anterior) anterior.fala=el??undefined;
          }} hidden />
        </div>)}
      </>}
  </div>;
}
