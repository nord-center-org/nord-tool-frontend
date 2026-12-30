import {configurarRenderCartoonWilddraw,luzesEstudioCartoonWilddraw} from "./direcaoArteWilddraw";
import * as T from "three";
import type {FichaBestiario} from "./bestiarioJardim";
import {carregarModeloBestiario,type BiomaBestiario} from "./catalogosBestiario";
import {descartarModelo} from "./modeloBestiarioJardim";

const cache=new Map<string,string>();
const MAX_MINIATURAS=224;
let renderizador:T.WebGLRenderer|undefined;
let recolher:ReturnType<typeof setTimeout>|undefined;
let fila:Promise<unknown>=Promise.resolve();

function obterRenderizador(){
  if(recolher!==undefined)clearTimeout(recolher);
  if(!renderizador){
    renderizador=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});
    configurarRenderCartoonWilddraw(renderizador,"criatura");
    renderizador.setSize(192,144,false);
    renderizador.setClearColor(0x000000,0);
  }
  recolher=setTimeout(()=>{
    renderizador?.dispose();
    renderizador?.forceContextLoss();
    renderizador=undefined;
    recolher=undefined;
  },2500);
  return renderizador;
}

function desenhar(modelo:T.Group){
  const r=obterRenderizador();
  const cena=new T.Scene();
  const caixa=new T.Box3().setFromObject(modelo);
  const centro=caixa.getCenter(new T.Vector3());
  const tamanho=caixa.getSize(new T.Vector3());
  modelo.position.sub(centro);
  const alvo=new T.Group();
  alvo.add(modelo);
  alvo.rotation.y=.44;
  const raio=Math.max(.34,.53*tamanho.length());
  const cam=new T.OrthographicCamera(-raio*1.33,raio*1.33,raio,-raio,.01,50);
  cam.position.set(0,raio*.86,raio*4.2);
  cam.lookAt(0,0,0);
  cam.updateMatrixWorld();
  const canto=new T.Vector3(),eixo=new T.Vector3(0,1,0);
  let largura=0,altura=0;
  for(const x of [-tamanho.x/2,tamanho.x/2])for(const y of [-tamanho.y/2,tamanho.y/2])for(const z of [-tamanho.z/2,tamanho.z/2]){
    canto.set(x,y,z).applyAxisAngle(eixo,alvo.rotation.y).applyMatrix4(cam.matrixWorldInverse);
    largura=Math.max(largura,Math.abs(canto.x));
    altura=Math.max(altura,Math.abs(canto.y));
  }
  const meio=Math.max(.20,largura*144/192,altura)*1.13;
  cam.left=-meio*192/144;cam.right=-cam.left;cam.top=meio;cam.bottom=-meio;
  cam.updateProjectionMatrix();
  const {chave,recorte,ambiente}=luzesEstudioCartoonWilddraw("criatura",[-3,4,5],[3,2,-4]);
  cena.add(alvo,chave,recorte,ambiente);
  r.render(cena,cam);
  return r.domElement.toDataURL("image/png");
}

export function miniaturaCriatura(bioma:BiomaBestiario,ficha:FichaBestiario,sinal:AbortSignal){
  const id=bioma+"/"+ficha.id;
  const salvas=cache.get(id);
  if(salvas)return Promise.resolve(salvas);
  const tarefa=fila.then(async()=>{
    if(sinal.aborted)return undefined;
    const anterior=cache.get(id);
    if(anterior)return anterior;
    const modelo=await carregarModeloBestiario(bioma,ficha);
    try {
      if(sinal.aborted)return undefined;
      const imagem=desenhar(modelo);
      if(imagem==="data:,")return undefined;
      if(cache.size>=MAX_MINIATURAS){
        const maisAntiga=cache.keys().next().value;
        if(maisAntiga!==undefined)cache.delete(maisAntiga);
      }
      cache.set(id,imagem);
      return imagem;
    } finally { descartarModelo(modelo); }
  });
  fila=tarefa.catch(()=>undefined);
  return tarefa;
}
