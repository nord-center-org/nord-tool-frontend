import { useEffect, useState } from "react";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { FUNDOS_BASE, type ConfigBaseAvatar } from "./configBaseAvatar";
import { montarBaseAvatarBlender } from "./baseAvatarBlender";
import { aplicarOclusaoAvatar, refinarMateriaisAvatar, sombraContatoAvatar } from "./acabamentoAvatar3d";

const LARGURA=180, ALTURA=300;

/** Desenha cada opção num único contexto WebGL fora da tela, uma de cada vez, e devolve imagens. */
async function fotografarOpcoes(configs:ConfigBaseAvatar[],aoFicarPronta:(i:number,url:string)=>void,cancelado:()=>boolean){
  const gl=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true,powerPreference:"low-power"});
  try{
    gl.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
    gl.setSize(LARGURA,ALTURA,false);
    gl.toneMapping=T.NeutralToneMapping;gl.toneMappingExposure=1.4;gl.outputColorSpace=T.SRGBColorSpace;
    gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;
    const cena=new T.Scene();
    const pmrem=new T.PMREMGenerator(gl), sala=new RoomEnvironment();
    const reflexos=pmrem.fromScene(sala,.04).texture;pmrem.dispose();sala.dispose();
    cena.environment=reflexos;cena.environmentIntensity=.32;
    const key=new T.DirectionalLight("#fff0df",2.34);key.position.set(-2.3,3.4,4.6);key.target.position.set(0,.85,0);
    key.castShadow=true;key.shadow.mapSize.set(512,512);
    Object.assign(key.shadow.camera,{left:-1,right:1,top:1.2,bottom:-1.2,near:.4,far:9});
    key.shadow.normalBias=.008;key.shadow.intensity=.62;
    const recorte=new T.DirectionalLight("#d7e4ff",1.37);recorte.position.set(2,3,-3);
    cena.add(new T.HemisphereLight("#eff6ff","#6c625b",1.28),key,key.target,recorte);
    const contato=sombraContatoAvatar();cena.add(contato.malha);
    const camera=new T.PerspectiveCamera(30,LARGURA/ALTURA,.05,20);
    for(let i=0;i<configs.length&&!cancelado();i++){
      const c=configs[i];
      const m=montarBaseAvatarBlender(c);
      const descartar=refinarMateriaisAvatar(m.raiz);
      aplicarOclusaoAvatar(m.raiz);
      m.raiz.traverse(o=>{if(o instanceof T.Mesh&&o.geometry.attributes.position.count>800)o.castShadow=true;});
      cena.add(m.raiz);
      const caixa=new T.Box3().setFromObject(m.raiz,true), centro=caixa.getCenter(new T.Vector3());
      const alto=caixa.max.y-caixa.min.y, dist=alto*.55/Math.tan(T.MathUtils.degToRad(15))+.2;
      camera.position.set(centro.x+Math.sin(.45)*dist,centro.y+.25,centro.z+Math.cos(.45)*dist);camera.lookAt(centro);
      cena.background=new T.Color(FUNDOS_BASE[c.fundo]);
      gl.shadowMap.needsUpdate=true;
      gl.render(cena,camera);
      aoFicarPronta(i,gl.domElement.toDataURL("image/webp",.86));
      cena.remove(m.raiz);m.dispose();descartar();
      // Um respiro entre as fotos para a página continuar respondendo.
      await new Promise(r=>setTimeout(r,16));
    }
    reflexos.dispose();contato.dispose();key.shadow.dispose();
  }finally{gl.forceContextLoss();gl.dispose();}
}

type Props={opcoes:ConfigBaseAvatar[];aoEscolher:(c:ConfigBaseAvatar)=>void;aoGerarOutras:()=>void;aoFechar:()=>void};

/** Grade com avatares gerados pelo próprio NordTool, para escolher um ponto de partida. */
export default function OpcoesGeradasAvatar({opcoes,aoEscolher,aoGerarOutras,aoFechar}:Props){
  const [imagens,setImagens]=useState<Record<string,string>>({});
  const [falhou,setFalhou]=useState(false);
  useEffect(()=>{
    let parar=false;
    fotografarOpcoes(opcoes,(i,url)=>setImagens(x=>({...x,[i]:url})),()=>parar).catch(()=>{if(!parar)setFalhou(true);});
    return ()=>{parar=true;setImagens({});setFalhou(false);};
  },[opcoes]);
  return <div className="space-y-2" aria-label="Opções geradas">
    <div className="flex items-center justify-between gap-2">
      <p className="text-xs font-bold text-slate-600">Escolha uma opção para continuar ajustando</p>
      <button type="button" onClick={aoFechar} className="min-h-8 text-xs font-semibold text-slate-500 underline">Fechar opções</button>
    </div>
    {falhou?<p role="alert" className="rounded-lg bg-slate-50 px-3 py-2 text-sm">Não consegui desenhar as opções neste navegador.</p>:
    <div className="grid grid-cols-3 gap-2">
      {opcoes.map((c,i)=><button key={i} type="button" onClick={()=>aoEscolher(c)} aria-label={`Usar a opção ${i+1}`}
        className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 hover:border-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
        {imagens[i]?<img src={imagens[i]} alt="" width={LARGURA} height={ALTURA} className="block aspect-[3/5] w-full object-cover"/>:
          <span className="block aspect-[3/5] w-full animate-pulse bg-slate-200"/>}
      </button>)}
    </div>}
    <button type="button" onClick={aoGerarOutras} className="min-h-9 w-full rounded-xl border border-teal-700 px-3 text-sm font-bold text-teal-800 hover:bg-teal-50">Gerar outras opções</button>
  </div>;
}
