import * as T from "three";
import { CORES_CABELO, FUNCOES, PELES, corDoCapacete, type AvatarConfig } from "@/react-app/utils/avatar";

/** Figura plana para as maquetes: a posição continua no mundo e o desenho acompanha a câmera. */
export function montarAvatarPlano(grupo:T.Object3D,config:AvatarConfig,altura=1.83) {
  const folha=document.createElement("canvas");
  folha.width=24;folha.height=40;
  const ctx=folha.getContext("2d")!;
  const ret=(cor:string,x:number,y:number,w:number,h:number)=>{ctx.fillStyle=cor;ctx.fillRect(x,y,w,h);};
  const pele=PELES[config.pele], roupa=FUNCOES[config.funcao].camisa;
  const pernas=(fase:number)=>{
    ctx.clearRect(0,29,24,11);
    ret("#25394c",7,29,4,8+fase);ret("#26374a",13,29,4,8-fase);
    ret("#141e2a",6,37+fase,5,2);ret("#141e2a",13,37-fase,5,2);
  };
  ret("#192733",5,15,14,14);ret(roupa,6,16,12,13);
  ret(roupa,4,18,3,6);ret(roupa,17,18,3,6);ret(pele,4,24,3,4);ret(pele,17,24,3,4);
  ret(pele,7,7,10,9);
  ret(config.capacete?corDoCapacete(config):CORES_CABELO[config.corCabelo],6,4,12,5);
  if(config.capacete) {const cor=corDoCapacete(config);ret(cor,5,8,14,2);ret("#fbbf24",7,21,10,3);ret("#f8fafc",8,22,8,1);}
  ret("#26303c",9,11,1,1);ret("#26303c",14,11,1,1);
  pernas(0);
  const mapa=new T.CanvasTexture(folha);mapa.magFilter=T.NearestFilter;mapa.colorSpace=T.SRGBColorSpace;
  const mat=new T.SpriteMaterial({map:mapa,alphaTest:.12,toneMapped:false});
  const sprite=new T.Sprite(mat);
  sprite.name="Avatar 2D NordTool";sprite.center.set(.5,0);sprite.scale.set(altura*.60,altura,1);
  grupo.add(sprite);
  let anterior=0;
  return { atualizar(t:number,andando:boolean){
    const fase=andando?(Math.sin(t*11)>=0?1:-1):0;
    sprite.position.y=andando?.018*Math.abs(Math.sin(t*11)):0;
    if(fase!==anterior){anterior=fase;pernas(fase);mapa.needsUpdate=true;}
  },dispose(){sprite.removeFromParent();mat.dispose();mapa.dispose();} };
}
