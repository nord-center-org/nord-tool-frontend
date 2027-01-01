import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { CameraPersegueCaos, enquadrarMesaCaos, limiteVisaoCaos, protegerCameraCaos, mesmaCidadeCaos } from "./cameraCaos.ts";
import { VEL_MAX, novaPartidaCaos, passoCaos } from "../../../../utils/games/caos.ts";

test("segmento contra prédio recolhe câmera antes da parede ou escolhe vista elevada",()=>{
  const p={x0:5,x1:17,z0:5,z1:17,altura:20},foco=new T.Vector3(4,.9,10),desejada=new T.Vector3(15,5,10);
  assert.ok(limiteVisaoCaos(foco,desejada,[p])<.1);
  const pos=protegerCameraCaos(foco,desejada,[p]);
  assert.equal(limiteVisaoCaos(foco,pos,[p]),1);assert.ok(pos.y>4&&pos.x<5);
  const livre=new T.Vector3(-9,6,10);assert.deepEqual(protegerCameraCaos(new T.Vector3(-2,.9,10),livre,[p]),livre);
});

test("câmera segue posição interpolada sem atraso, FOV por velocidade e movimento reduzido",()=>{
  const rig=new CameraPersegueCaos();
  let p=rig.atualizar(22,22,0,0,1/60,[]);assert.ok(p.pos.x<22&&p.pos.distanceTo(new T.Vector3(22,.9,22))<12);
  for(let i=0;i<90;i++)p=rig.atualizar(22+i*.5,22,0,VEL_MAX*1.5,1/60,[]);
  assert.ok(p.fov>62&&p.fov<=63);
  assert.ok(p.pos.distanceTo(new T.Vector3(66.5,.9,22))<13);
  assert.equal(rig.atualizar(70,22,0,VEL_MAX*1.5,1/60,[],true).fov,55);
  rig.reiniciar();p=rig.atualizar(100,120,Math.PI,0,1/60,[]);assert.ok(p.pos.x>100&&p.pos.z===120);
});

test("câmera não atravessa prédios nos trajetos reais de quatro modos",()=>{
  for(const cidade of ["centro","porto","noite"] as const)for(const modo of ["fuga","entregas","corrida","derby"] as const)for(const semente of [93,94,95,96,101,102,103,104]){
    const e=novaPartidaCaos({modo,cidade,semente,jogadores:[{bot:"medio"},{bot:"dificil"}]});
    const rig=new CameraPersegueCaos();
    let anterior:T.Vector3|null=null,visao:T.Vector3|null=null,max=0,maxAng=0;
    for(let i=0;i<1200&&!e.terminado;i++){
      passoCaos(e,[{direcao:null,a:false,b:false},{direcao:null,a:false,b:false}]);
      const c=e.carros[0];if(c.fora)break;
      const pose=rig.atualizar(c.x,c.z,c.ang,c.vel,1/60,e.predios);
      const foco=new T.Vector3(c.x,.9,c.z);
      if(anterior)max=Math.max(max,pose.pos.distanceTo(anterior)); anterior=pose.pos;
      const direcao=pose.olhar.clone().sub(pose.pos).normalize();
      if(visao)maxAng=Math.max(maxAng,visao.angleTo(direcao)*180/Math.PI); visao=direcao;
      assert.equal(limiteVisaoCaos(foco,pose.pos,e.predios),1,cidade+" "+modo+" "+i);
      const camera=new T.PerspectiveCamera(pose.fov,390/844,.1,600);camera.position.copy(pose.pos);camera.lookAt(pose.olhar);camera.updateMatrixWorld();
      const proj=foco.clone().project(camera);
      assert.ok(Math.abs(proj.x)<1&&Math.abs(proj.y)<1&&proj.z>-1&&proj.z<1,"carro permanece no campo");
    }
    assert.ok(max<1.6,cidade+" "+modo+" "+semente+" deslocamento "+max);
    assert.ok(maxAng<10,cidade+" "+modo+" "+semente+" ângulo "+maxAng);
  }
});

test("mesa inteira cabe em retrato, paisagem e desktop sem fog ocultar a cidade",()=>{
  for(const [w,h] of [[390,844],[844,390],[1280,800]])for(const ext of [69,164]){
    const camera=new T.PerspectiveCamera(55,w/h,.1,600),fog=enquadrarMesaCaos(camera,77,77,ext,ext===69?4:28.65);
    for(const x of [77-ext/2,77+ext/2])for(const z of [77-ext/2,77+ext/2])for(const y of [0,ext===69?4:28.65]){
      const p=new T.Vector3(x,y,z),v=p.clone().project(camera);
      assert.ok(Math.abs(v.x)<=.95&&Math.abs(v.y)<=.95&&v.z>-1&&v.z<1);
      assert.ok(camera.position.distanceTo(p)<fog.longe);
    }
  }
});

test("transição parede-vista elevada é contínua entrando e saindo",()=>{
  const parede={x0:5,x1:17,z0:5,z1:17,altura:20};
  for(const reduzido of [false,true]){
    const rig=new CameraPersegueCaos();let anterior:T.Vector3|null=null,max=0;
    for(const i of [...Array.from({length:81},(_,j)=>j),...Array.from({length:80},(_,j)=>79-j)]){
      const x=i*.05, pose=rig.atualizar(x,10,Math.PI,0,1/60,[parede],reduzido);
      if(anterior)max=Math.max(max,pose.pos.distanceTo(anterior));
      anterior=pose.pos;
      assert.equal(limiteVisaoCaos(new T.Vector3(x,.9,10),pose.pos,[parede]),1);
    }
    assert.ok(max<.8,"sem salto na transição: "+max);
  }
});

test("slot e espelho diferenciam sementes com a mesma quantidade de prédios",()=>{
  const config={modo:"fuga",cidade:"centro",jogadores:[{bot:null}]} as const;
  const nova=(semente:number)=>novaPartidaCaos({...config,jogadores:[...config.jogadores],semente});
  const a=nova(93);let b=nova(94);
  for(let i=95;i<3000&&b.predios.length!==a.predios.length;i++)b=nova(i);
  assert.equal(b.predios.length,a.predios.length);
  assert.equal(mesmaCidadeCaos(a,b),false);
  assert.equal(mesmaCidadeCaos(a,nova(93)),true);
  assert.equal(mesmaCidadeCaos(null,b),false);
});

test("mesa conserva precisão de profundidade entre chão e asfalto visíveis",()=>{
  const camera=new T.PerspectiveCamera(55,390/844,.1,600);
  enquadrarMesaCaos(camera,77,77,164,28.65);
  // A separação de 2 cm deve ocupar mais de dois níveis no depth buffer de 24 bits.
  for(const x of [0,77,154])for(const z of [0,77,154]){
    const a=new T.Vector3(x,-.01,z).project(camera),b=new T.Vector3(x,.01,z).project(camera);
    assert.ok(Math.abs(a.z-b.z)*((2**24-1)/2)>2,"pavimento não disputa profundidade com o chão");
  }
});
