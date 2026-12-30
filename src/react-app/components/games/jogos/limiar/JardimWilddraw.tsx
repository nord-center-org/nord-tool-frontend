import {arteOfflineWilddraw} from "./recursosOfflineWilddraw";
import {configurarRenderCartoonWilddraw} from "./direcaoArteWilddraw";
import { chegadaMaqueteWilddraw } from "./transicoesWilddraw";
import { useCallback, useEffect, useRef } from "react";
import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

import { lerKitDoBlender, montarComPecasDoBlender, type KitBiomaWilddraw } from "./cenaBiomaWilddraw";

import type { BiomaLimiar } from "@/react-app/utils/games/limiar";
import { BIOMAS_WILDDRAW } from "./catalogoBiomasWilddraw";

const LUZ:Partial<Record<BiomaLimiar,readonly [string,string]>>&{jardim:readonly [string,string]} = { jardim: ["#ffe8c4", "#c2d6e7"], geada: ["#e5f2ff", "#fac490"], eclipse: ["#e3c8ff", "#99b3ff"] };
function descartar(raiz: T.Object3D) {
  raiz.traverse(objeto => {
    if (!(objeto instanceof T.Mesh)) return;
    if (objeto instanceof T.InstancedMesh) objeto.dispose();
    objeto.geometry.dispose();
    const materiais: T.Material[] = Array.isArray(objeto.material) ? objeto.material : [objeto.material];
    materiais.forEach(material => material.dispose());
  });
}

type FonteDoBioma = { base:string; carregamento:Promise<T.Object3D>; kit?:KitBiomaWilddraw };

function clonarMaquete(fonte:T.Object3D){
  const copia=fonte.clone(true);
  copia.traverse(objeto=>{
    if(!(objeto instanceof T.Mesh))return;
    objeto.geometry=objeto.geometry.clone();
    objeto.material=Array.isArray(objeto.material)?objeto.material.map((m:T.Material)=>m.clone()):objeto.material.clone();
    objeto.castShadow=objeto.receiveShadow=true;
  });
  return copia;
}

type ControleDaMaquete = {
  mostrar: (modelo: T.Object3D | null, idRenderizado?:string) => void;
  iluminar: (bioma?: BiomaLimiar) => void;
};

export default function JardimWilddraw({ asset, id, bioma, nome, semente, aoPronto, preparar=true }: {
  asset: string; id: string; bioma?: BiomaLimiar; nome: string; semente?: number; aoPronto?:()=>void; preparar?:boolean;
}) {
  const base = "/games-player/wilddraw/" + asset;
  const caixa = useRef<HTMLDivElement>(null);
  const controle = useRef<ControleDaMaquete | null>(null);
  const arquivo = useRef<FonteDoBioma | null>(null);
  const aviso=useRef(aoPronto), notificado=useRef(false);
  const preBuscar=useRef(!preparar);
  const bruto=useRef<{base:string;dados:Promise<ArrayBuffer>}|null>(null);
  // Enquanto as pedras do portal se montam, apenas baixa o GLB. A decodificação
  // do arquivo e o primeiro contexto WebGL aguardam a abertura ficar construída.
  useEffect(()=>{
    if(!preBuscar.current)return;

    const dados=arteOfflineWilddraw.carregar(asset+".glb");
    void dados.catch(()=>undefined);
    const fonte={base,dados};
    bruto.current=fonte;
    return()=>{if(bruto.current===fonte)bruto.current=null;};
  },[base,asset]);
  useEffect(()=>{aviso.current=aoPronto;},[aoPronto]);
  const pronto=useCallback(()=>{if(notificado.current)return;notificado.current=true;aviso.current?.();},[]);
  useEffect(() => {
    const host = caixa.current;
    if (!host || !preparar) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      pronto();return;
    }
    const camera = new T.OrthographicCamera(-6, 6, 5, -5, 0.1, 45);
    camera.position.set(9, 10, 13);
    camera.lookAt(0, 0.60, 0);
    const scene = new T.Scene();
    const sol = new T.DirectionalLight(LUZ.jardim[0], 2.8);
    sol.position.set(-3, 8, 5);
    sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -5.6, right: 5.6, bottom: -5.0, top: 5.0, near: 1, far: 19 });
    sol.shadow.camera.updateProjectionMatrix();
    sol.shadow.normalBias = 0.022;
    sol.shadow.bias = -0.00022;
    const rebatedor = new T.DirectionalLight(LUZ.jardim[1], 0.95);
    rebatedor.position.set(6, 5, -7);
    scene.add(sol, rebatedor, new T.HemisphereLight("#dfebf1", "#66533c", 1.45));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.setClearColor(0, 0);
    configurarRenderCartoonWilddraw(renderer,"maquete");
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    let modelo: T.Object3D | undefined;
    let perdido = false;
    let limites:{x1:number;x2:number;y1:number;y2:number}|undefined;
    const medir=(novo:T.Object3D)=>{
      const margem={x1:Infinity,x2:-Infinity,y1:Infinity,y2:-Infinity};
      const pos=new T.Vector3(),matrix=new T.Matrix4();
      camera.updateMatrixWorld();
      novo.updateMatrixWorld(true);
      novo.traverse(o=>{
        if(!(o instanceof T.Mesh))return;
        const vertices=o.geometry.getAttribute("position");
        if(!vertices)return;
        matrix.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld);
        for(let i=0;i<vertices.count;i++){
          pos.fromBufferAttribute(vertices,i).applyMatrix4(matrix);
          margem.x1=Math.min(margem.x1,pos.x);margem.x2=Math.max(margem.x2,pos.x);
          margem.y1=Math.min(margem.y1,pos.y);margem.y2=Math.max(margem.y2,pos.y);
        }
      });
      return Number.isFinite(margem.x1)?margem:undefined;
    };
    const tamanho = () => {
      if (!modelo || perdido) return;
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      const aspecto = width / height;
      const vasta = modelo.name.startsWith("Composição ");
      const b=vasta?limites:undefined;
      const cx=b?(b.x1+b.x2)/2:0,cy=b?(b.y1+b.y2)/2:0;
      const v=b?Math.max((b.y2-b.y1)/1.58,(b.x2-b.x1)/1.40/aspecto,2.55):Math.max(3.5,4.78/aspecto);
      camera.left = cx-v*aspecto;
      camera.right = cx+v*aspecto;
      camera.top = cy+v;
      camera.bottom = cy-v;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.shadowMap.needsUpdate = true;
      renderer.render(scene, camera);
      if(vasta)host.dataset.composicao=modelo.name;else delete host.dataset.composicao;
      if (!canvas.isConnected) host.appendChild(canvas);
      pronto();
    };
    const semWebGL = (ev: Event) => {
      ev.preventDefault();
      perdido = true;
      canvas.remove();pronto();
    };
    const restaurado = () => {
      perdido = false;
      tamanho();
    };
    canvas.addEventListener("webglcontextlost", semWebGL);
    canvas.addEventListener("webglcontextrestored", restaurado);
    const resize = new ResizeObserver(tamanho);
    resize.observe(host);
    const motor: ControleDaMaquete = {
      mostrar(novo,idRenderizado) {
        const substituindo=!!modelo&&!!novo;
        if (modelo) {
          scene.remove(modelo);
          descartar(modelo);
        }
        modelo = novo ?? undefined;
        limites=novo?.name.startsWith("Composição ")?medir(novo):undefined;
        if (novo) {
          scene.add(novo);
          canvas.dataset.biomaRenderizado=idRenderizado??"";
          tamanho();
          if(substituindo)chegadaMaqueteWilddraw(host);
        } else canvas.remove();
      },
      iluminar(escolhido) {
        const tema = BIOMAS_WILDDRAW.find(b=>b.id===escolhido);
        const [quente,frio] = LUZ[escolhido??"jardim"]??[tema?.detalhe??"#ffe8c4",tema?.nevoa??"#c2d6e7"];
        sol.color.set(quente);
        rebatedor.color.set(frio);
      },
    };
    controle.current = motor;
    return () => {
      controle.current = null;
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", semWebGL);
      canvas.removeEventListener("webglcontextrestored", restaurado);
      canvas.remove();
      if (modelo) descartar(modelo);
      sol.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [pronto,preparar]);
  useEffect(() => {
    const motor=controle.current;
    if(!motor||!preparar)return;
    // Mantém a composição visível até o novo modelo estar pronto.
    const bytes=bruto.current?.base===base?bruto.current:null;
    preBuscar.current=false;
    const loader=new GLTFLoader();
    const carregamento=bytes
      ? bytes.dados.then(dados=>loader.parseAsync(dados,base.slice(0,base.lastIndexOf("/")+1)))
      : arteOfflineWilddraw.carregar(asset+".glb").then(dados=>loader.parseAsync(dados,base.slice(0,base.lastIndexOf("/")+1)));
    const fonte:FonteDoBioma={base,carregamento:carregamento.then(({scene})=>scene)};
    arquivo.current=fonte;
    return ()=>{
      arquivo.current=null;
      void fonte.carregamento.then(descartar).catch(()=>{});
    };
  },[base,asset,preparar]);
  useEffect(() => {
    const motor=controle.current,fonte=arquivo.current;
    if(!motor||!fonte||fonte.base!==base)return;
    motor.iluminar(bioma);
    let cancelado=false;
    void fonte.carregamento.then(origem=>{
      if(cancelado)return;
      if(semente===undefined){
        motor.mostrar(clonarMaquete(origem),id);
        return;
      }
      fonte.kit??=lerKitDoBlender(origem,id);
      motor.mostrar(montarComPecasDoBlender(fonte.kit,semente),id);
    }).catch(()=>{
      if(!cancelado){motor.mostrar(null);pronto();}
    });
    return ()=>{cancelado=true;};
  },[base,bioma,id,semente,pronto,preparar]);
  return <div className="aq-island aq-island-blender" ref={caixa} role="img"
    aria-label={semente===undefined?`Maquete de ${nome}, modelada no Blender`:`Maquete de ${nome}; variação procedural quando o 3D está disponível`} data-semente={semente}>
    <img className="aq-island-fallback" src={arteOfflineWilddraw.urlImagem(asset+".webp")??base+".webp"} alt="" aria-hidden="true" width={704} height={592}/>
    {semente!==undefined&&<span className="wd-hub-referencia" aria-hidden="true">Maquete de referência · 3D carregando ou indisponível</span>}
  </div>;
}
