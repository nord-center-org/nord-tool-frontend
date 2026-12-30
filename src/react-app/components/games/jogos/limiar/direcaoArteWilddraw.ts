import * as T from "three";

/** Cartum pintado: luz principal quente, recorte frio e sombras coloridas.
 * Os biomas/horários mantêm suas paletas; estes perfis não tocam a simulação. */
export const DIRECAO_ARTE_WILDDRAW="fantasia-cartoon-v1";
export const PERFIS_ARTE_WILDDRAW={
 arena:{exposicao:1},maquete:{exposicao:1.07},mapa:{exposicao:.98},
 personagem:{exposicao:1.1,chave:"#fff0cf",chaveI:3.15,recorte:"#c0e6ef",recorteI:1.7,ceu:"#f5e8cf",chao:"#374447",ambienteI:1.85},
 criatura:{exposicao:1.2,chave:"#ffe9cd",chaveI:3,recorte:"#b6dfd5",recorteI:2.05,ceu:"#f1e5c9",chao:"#45433d",ambienteI:2.1},
 entrada:{exposicao:1.12,chave:"#ffe9cd",chaveI:2.85,recorte:"#b6e3df",recorteI:1.65,ceu:"#e8f2f3",chao:"#4f554c",ambienteI:1.48},
} as const;
export type PerfilArteWilddraw=keyof typeof PERFIS_ARTE_WILDDRAW;
type Estudio=Extract<PerfilArteWilddraw,"personagem"|"criatura"|"entrada">;
type LuzPos=readonly [number,number,number];
export function configurarRenderCartoonWilddraw(renderer:Pick<T.WebGLRenderer,"toneMapping"|"toneMappingExposure"|"outputColorSpace"|"domElement">,perfil:PerfilArteWilddraw){
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=PERFIS_ARTE_WILDDRAW[perfil].exposicao;renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.domElement.dataset.direcaoArte=DIRECAO_ARTE_WILDDRAW;renderer.domElement.dataset.perfilArte=perfil;
}
export function luzesEstudioCartoonWilddraw(perfil:Estudio,posChave:LuzPos,posRecorte:LuzPos){
 const p=PERFIS_ARTE_WILDDRAW[perfil],chave=new T.DirectionalLight(p.chave,p.chaveI),recorte=new T.DirectionalLight(p.recorte,p.recorteI),ambiente=new T.HemisphereLight(p.ceu,p.chao,p.ambienteI);
 chave.position.set(...posChave);recorte.position.set(...posRecorte);
 return {chave,recorte,ambiente};
}

/** Delicadas marcas do clima local na mesma pedra do castelo. Cada família tem
 * posições e tamanhos estáveis; não há aleatoriedade de sessão nem imagem pesada. */
export function marcasPedraDirecaoArteWilddraw(id:string,detalhe:string,nevoa:string){
 const cores=[detalhe,nevoa,detalhe].map(c=>/^#[0-9a-f]{6}$/i.test(c)?c:"#b39a70");
 const hash=[...id].reduce((n,c)=>(Math.imul(n,33)^c.charCodeAt(0))>>>0,5381);
 return cores.map((cor,i)=>{
  const giro=(hash>>>((i*9)%24))&255,x=13+(giro*7+i*23)%75,y=15+(giro*11+i*19)%70;
  return `radial-gradient(ellipse ${12+(giro%15)}px ${2+(giro%4)}px at ${x}% ${y}%,${cor}${i===1?"38":"52"},transparent)`;
 }).join(",");
}
