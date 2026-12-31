import test from "node:test";
import assert from "node:assert/strict";
import { CAOS_VFX, traseiraCaos, IntervalosSomCaos, PortaoTickCaos } from "./efeitosCaosRegras.ts";
import { SistemaParticulas, presetValido, type NivelQualidade } from "../../../../utils/games/mundo/particulas.ts";

test("efeitos de Caos são pequenos, curtos, determinísticos e limitados por perfil",()=>{
  for(const nivel of [0,1,2,3] as NivelQualidade[]){
    const a=new SistemaParticulas(nivel,417),b=new SistemaParticulas(nivel,417);
    for(let i=0;i<80;i++)for(const p of Object.values(CAOS_VFX)){
      assert.ok(presetValido(p));assert.ok(p.tamanho[1]<=.22&&p.vida[1]<=.55);
      a.disparar(p,[1,.25,3],nivel);b.disparar(p,[1,.25,3],nivel);
      a.passo(1/60);b.passo(1/60);
    }
    assert.ok(a.quantidade<=a.limiteAtual);
    assert.deepEqual(a.ler(0),b.ler(0));
    const antes=a.ler(0);a.passo(0);assert.deepEqual(a.ler(0),antes);
    for(let i=0;i<60;i++)a.passo(1/60);
    assert.equal(a.quantidade,0);
  }
});

test("escapamento e marcas ficam atrás e no chão nas quatro orientações",()=>{
  for(const ang of [0,Math.PI/2,Math.PI,-Math.PI/2]){
    const c={x:8,z:12,ang},p=traseiraCaos(c),esq=traseiraCaos(c,.76,-.67),dir=traseiraCaos(c,.76,.67);
    assert.ok(Math.abs((p[0]-c.x)*Math.cos(ang)+(p[2]-c.z)*Math.sin(ang)+1.28)<1e-10);
    assert.equal(p[1],.045);assert.ok(Math.abs(Math.hypot(esq[0]-dir[0],esq[2]-dir[2])-1.34)<1e-10);
  }
});

test("sons simultâneos têm intervalo por tipo e reinício por rodada",()=>{
  const s=new IntervalosSomCaos();
  assert.ok(s.permitir("impacto",0,7));assert.equal(s.permitir("impacto",0,7),false);
  assert.equal(s.permitir("impacto",6,7),false);assert.ok(s.permitir("nitro",6,18));assert.ok(s.permitir("impacto",7,7));
  assert.equal(s.permitir("impacto",NaN,7),false);s.limpar();assert.ok(s.permitir("impacto",0,7));
});
test("espelho com ticks ímpares, duplicados e saltos preserva marcas sem inventar ticks",()=>{
 const p=new PortaoTickCaos(),passos=[1,3,5,7,9,11,13,15,17];
 const flags=passos.map(i=>p.avancar(i,8)!);
 assert.equal(flags.filter(f=>f.marca).length,5);assert.equal(flags.filter(f=>f.poeira).length,3);
 assert.equal(p.avancar(17,8),null);assert.equal(p.avancar(15,8),null);
 assert.deepEqual(p.avancar(51,8),{marca:true,poeira:true});
 p.limpar();assert.deepEqual(p.avancar(1,8),{marca:true,poeira:true});
});