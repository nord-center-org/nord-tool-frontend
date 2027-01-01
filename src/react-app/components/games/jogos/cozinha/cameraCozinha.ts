import * as THREE from "three";
import { ALTURA, LARGURA } from "../../../../utils/games/cozinha.ts";

/** Enquadra uma caixa de jogo inteira, incluindo bancada, cabeça e rótulo do chef. */
export function enquadrarCozinha(camera: THREE.OrthographicCamera, largura: number, aspect: number, altura=ALTURA) {
  const x = largura / 2, z = altura / 2;
  camera.position.set(x, 35, z + 22);
  camera.lookAt(x, 0, z);
  camera.updateMatrixWorld(true);
  let maxX=0,maxY=0;
  for(const px of [0,largura]) for(const py of [0,2.2]) for(const pz of [0,altura]){
    const p=new THREE.Vector3(px,py,pz).applyMatrix4(camera.matrixWorldInverse);
    maxX=Math.max(maxX,Math.abs(p.x)); maxY=Math.max(maxY,Math.abs(p.y));
  }
  const h=Math.max(maxY,maxX/Math.max(.01,aspect))*1.09;
  camera.left=-h*aspect;camera.right=h*aspect;camera.top=h;camera.bottom=-h;
  camera.updateProjectionMatrix();
}

/** No retrato, duas cozinhas independentes podem ser empilhadas visualmente; coordenadas do jogo nunca mudam. */
export function layoutCozinha(largura:number,w:number,h:number){
  const empilhado=largura===LARGURA*2 && w<h*1.1;
  return {empilhado,largura:empilhado?LARGURA:largura,altura:empilhado?ALTURA*2+.6:ALTURA};
}
export function posicaoCozinhaVisual(x:number,z:number,empilhado:boolean){
  return empilhado&&x>=LARGURA?{x:x-LARGURA,z:z+ALTURA+.6}:{x,z};
}
