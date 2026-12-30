
import assert from "node:assert/strict";
import {test} from "node:test";
import {alvoMiraVisualWilddraw,criarInterpoladorCombateWilddraw,direcaoVisualWilddraw,poseArcoWilddraw,perfilRastroWilddraw,nivelRastroWilddraw,poseImpactoCombateWilddraw} from "./animacaoCombateWilddraw.ts";
const base=(passo:number,x=passo*.33,vx=.33)=>({passo,andar:1,pulsos:[{id:1,x,y:3,vx,vy:0,inimigo:false,sx:0,sy:3}],jogadores:[{id:0,x:10,y:9,miraX:1,miraY:0,sinal:10,cdPulso:42}]});
test("subquadros 60/120 Hz: interpolação visual monotônica, sem extrapolar colisões",()=>{
  const a=criarInterpoladorCombateWilddraw();a.atualizar(base(10),0,1,false);
  const e=base(11),frozen=JSON.stringify(e);
  const u=a.atualizar(e,1/60,0,false);assert.equal(u.passoVisual,10);
  assert.equal(a.projetil(1)?.x,3.3000000000000003);
  a.atualizar(e,1/60+1/120,.5,false);
  assert.ok(Math.abs(a.projetil(1)!.x-3.465)<1e-10);
  a.atualizar(e,1/30,1,false);
  assert.equal(a.projetil(1)?.x,e.pulsos[0].x);
  assert.equal(JSON.stringify(e),frozen);
});
test("espelho a 30Hz suaviza apenas entre quadros recebidos, não inventa trajetória",()=>{
  const a=criarInterpoladorCombateWilddraw();a.atualizar(base(10),0,1,true);
  const e=base(12);a.atualizar(e,1/30,0,true);
  a.atualizar(e,1/30+1/60,0,true);
  assert.ok(Math.abs(a.projetil(1)!.x-3.63)<1e-10);
  const v=a.atualizar(e,1,0,true);assert.equal(v.passoVisual,12);
  assert.equal(a.projetil(1)?.x,e.pulsos[0].x);
});
test("ricochete e troca de capítulo limpam os rastros; nenhum teleporte ou seta fantasma",()=>{
  const a=criarInterpoladorCombateWilddraw();a.atualizar(base(8),0,1,false);
  a.atualizar(base(9),1/60,1,false);
  const volta=base(10,2.65,-.33);a.atualizar(volta,2/60,.5,false);
  assert.equal(a.projetil(1)?.x,2.65);assert.equal(a.projetil(1)?.dist,0);
  a.atualizar({...base(11),andar:2,pulsos:[]},3/60,1,false);
  assert.equal(a.projetil(1),undefined);
});
test("tensão, soltura, recuperação e novo tiro têm curvas contínuas e limitadas",()=>{
  for(const cadencia of [3,12,24,45,160]){
    let anteriores=poseArcoWilddraw(0,cadencia);
    assert.equal(anteriores.flash,1);
    for(let idade=.01;idade<=cadencia;idade+=.01){
      const p=poseArcoWilddraw(idade,cadencia);
      assert.ok(Object.values(p).every(Number.isFinite));
      assert.ok(p.tensao>=0&&p.tensao<=1);
      for(const key of ["corda","mao","recuo","flash","tensao","nock"] as const)assert.ok(Math.abs(p[key]-anteriores[key])<.05,key+" "+cadencia);
      anteriores=p;
    }
    const fim=poseArcoWilddraw(cadencia,cadencia);
    assert.equal(fim.tensao,1);assert.equal(fim.flash,0);assert.equal(fim.nock,1);
    assert.ok(poseArcoWilddraw(cadencia+18,cadencia).tensao<.30);
  }
  const a=direcaoVisualWilddraw(Math.cos(3),Math.sin(3),Math.cos(-3),Math.sin(-3),.5);
  assert.ok(a.x<-.99&&Math.abs(a.y)<1e-6);
});
test("rastro e impacto têm início/fim finitos, densidade adaptativa para 315 tiros",()=>{
  assert.equal(perfilRastroWilddraw(.33,0,false,false).dist,0);
  assert.equal(perfilRastroWilddraw(.33,999,false,false).dist,1.25);
  assert.deepEqual([8,65,315].map(nivelRastroWilddraw),[3,2,1]);
  const ini=poseImpactoCombateWilddraw(0,1),fim=poseImpactoCombateWilddraw(.36,1);
  assert.ok(fim.raio>ini.raio);assert.equal(fim.op,0);assert.equal(fim.flash,0);
});

test("índices remotos reutilizados não ligam tiros distintos; o tiro seguinte conserva sua trilha",()=>{
  const a=criarInterpoladorCombateWilddraw();
  const shot=(id:number,x:number)=>({id,x,y:3,vx:.33,vy:0,inimigo:false,sx:0,sy:0});
  const e={...base(10),pulsos:[shot(0,3),shot(1,9)]};a.atualizar(e,0,1,true);
  const idVisual=a.projetil(1)!.idVisual;
  // O tiro 0 colidiu, o tiro 1 agora ocupa o índice zero e segue .66 unidade.
  a.atualizar({...base(12),pulsos:[shot(0,9.66)]},1/30,0,true);
  assert.equal(a.projetil(0)!.idVisual,idVisual);
  assert.ok(a.projetil(0)!.x>=9&&a.projetil(0)!.x<9.67);
  a.atualizar({...base(14),pulsos:[shot(0,10.32),shot(1,2)]},2/30,0,true);
  assert.ok(a.projetil(0)!.x>=9.6);assert.ok(a.projetil(0)!.dist>0);
  assert.equal(a.projetil(1)!.dist,0);
});
test("relógio congelado não recua quando o laço repete a fase de alfa",()=>{
  const a=criarInterpoladorCombateWilddraw(),e=base(15);
  a.atualizar(e,0,.8,false);const f=a.atualizar(e,1/120,.9,false).passoVisual;
  assert.equal(a.atualizar(e,1/60,.05,false).passoVisual,f);
});
test("caminhada sem alvo segue movimento, alvo vivo em alcance prevalece, parado conserva pose",()=>{
  const j={id:1,x:10,y:10,miraX:1,miraY:0,movX:0,movY:-1,estáAndando:true};
  assert.deepEqual(alvoMiraVisualWilddraw(j,[],100),{x:0,y:-1});
  assert.deepEqual(alvoMiraVisualWilddraw(j,[{x:6,y:10,vida:1}],100),{x:-1,y:0});
  assert.deepEqual(alvoMiraVisualWilddraw(j,[{x:6,y:10,vida:0},{x:25,y:10,vida:10}],100),{x:0,y:-1});
  assert.deepEqual(alvoMiraVisualWilddraw({...j,visualAlcance:16},[{x:25,y:10,vida:10}],100),{x:1,y:0});
  assert.deepEqual(alvoMiraVisualWilddraw({...j,estáAndando:false},[],100,{x:0,y:-1}),{x:0,y:-1});
});

test("preparo e puxada antecedem disparo; recuperação e encaixe não emitem disparos novos",()=>{
 for(const intervalo of [12,32,70]){
  const a=poseArcoWilddraw(0,intervalo),b=poseArcoWilddraw(intervalo*.38,intervalo),c=poseArcoWilddraw(intervalo*.94,intervalo);
  assert.equal(a.flash,1);assert.equal(a.nock,0);assert.ok(a.impulso>.8);
  assert.ok(b.recuperacao>0);assert.equal(c.flash,0);assert.ok(c.puxada>.6&&c.preparo>.6&&c.nock>.9);
  assert.ok(Math.abs(c.mao+.05+c.corda)<.002);
 }
});