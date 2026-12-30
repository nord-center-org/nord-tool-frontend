import assert from "node:assert/strict";
import { test } from "node:test";
import * as T from "three";
import { montarMobJardim,descartarModelo } from "./modeloBestiarioJardim.ts";
import { ANIMACOES_MOB, controlarAnimacaoMob } from "./animacoesMobWilddraw.ts";

test("Broto: raízes alternadas, antecipação, avanço, morte e reinício",()=>{
  const g=montarMobJardim("broto");
  const tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const raiz=(s:number)=>g.getObjectByName("broto:raiz:"+s)!;
  const tronco=g.getObjectByName("broto:tronco")!;
  const original=new T.Box3().setFromObject(g);
  for(const t of [.11,.22,.33,.66]){
    tocar("Caminhada",t);assert.ok(Math.abs(raiz(-1).rotation.x+raiz(1).rotation.x)<1e-9);
    assert.ok(new T.Box3().setFromObject(g).min.y>original.min.y-.14);
  }
  tocar("Caminhada",.22);const e=raiz(-1).rotation.x;
  tocar("Caminhada",.66);assert.ok(raiz(-1).rotation.x*e<0);
  tocar("Ataque",.34);assert.ok(tronco.position.z<-.1);
  tocar("Ataque",.46);assert.ok(tronco.position.z>.2);
  tocar("Ataque",ANIMACOES_MOB.broto.Ataque);assert.equal(tronco.position.z,0);
  tocar("Morte",1.17);assert.ok(tronco.position.y<.16&&tronco.rotation.z< -1);
  const morto=tronco.rotation.z;tocar("Morte",3);assert.equal(tronco.rotation.z,morto);
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g).equals(original));
  assert.equal(controlarAnimacaoMob(new T.Group()),undefined);
  descartarModelo(g);
});

test("Besouro: tripodes alternados, investida, queda de costas e reset",()=>{
  const g=montarMobJardim("besouro"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const parte=(id:string)=>g.getObjectByName("besouro:"+id)!;
  const repouso=new T.Box3().setFromObject(g);
  tocar("Caminhada",.16);
  assert.ok(Math.abs(parte("coxa:-1:0").rotation.z)>.2);
  assert.ok(Math.abs(parte("coxa:-1:1").rotation.z)<1e-9);
  assert.ok(Math.abs(parte("coxa:1:0").rotation.z)<1e-9);
  assert.ok(Math.abs(parte("coxa:1:1").rotation.z)>.2);
  tocar("Ataque",.37);assert.ok(parte("corpo").position.z<-.15);
  tocar("Ataque",.57);assert.ok(parte("corpo").position.z>.27&&parte("elitro:1").rotation.z>.16);
  tocar("Morte",1.35);assert.equal(parte("corpo").rotation.z,Math.PI);
  assert.ok(Math.abs(parte("pe:1:1").rotation.z)>.7);
  assert.ok(Math.abs(new T.Box3().setFromObject(g).min.y-repouso.min.y)<.13);
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g).equals(repouso));
  descartarModelo(g);
});

test("Cao: trote diagonal, mordida articulada, queda e reset",()=>{
  const g=montarMobJardim("cao"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("cao:"+id)!;
  const original=new T.Box3().setFromObject(g,true);
  tocar("Caminhada",.14);
  assert.ok(p("joelho:f:1").rotation.x>.35&&p("joelho:t:-1").rotation.x<-.35);
  assert.ok(Math.abs(p("joelho:f:-1").rotation.x)<1e-8);
  for(let i=0;i<24;i++){
    tocar("Caminhada",i/24*ANIMACOES_MOB.cao.Caminhada);
    const b=new T.Box3().setFromObject(g,true);assert.ok(Math.abs(b.min.y-original.min.y)<.063);
  }
  tocar("Ataque",.36);assert.ok(p("corpo").position.z<-.15);
  tocar("Ataque",.52);assert.ok(p("mandibula").rotation.x>.60&&p("corpo").position.z>.35);
  tocar("Ataque",.61);assert.ok(p("mandibula").rotation.x<.05);
  tocar("Ataque",ANIMACOES_MOB.cao.Ataque);assert.ok(new T.Box3().setFromObject(g,true).equals(original));
  for(let i=0;i<=24;i++){
    tocar("Morte",i/24*ANIMACOES_MOB.cao.Morte);
    assert.ok(new T.Box3().setFromObject(g,true).min.y>original.min.y-.061,`queda: quadro ${i}`);
  }
  tocar("Morte",ANIMACOES_MOB.cao.Morte);
  const final=new T.Box3().setFromObject(g,true);
  assert.ok(p("corpo").rotation.z>1.5);
  assert.ok(Math.abs(final.min.y-original.min.y)<.065,`piso ${final.min.y}, original ${original.min.y}`);
  tocar("Morte",4);assert.ok(new T.Box3().setFromObject(g,true).equals(final));
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g,true).equals(original));
  descartarModelo(g);
});

test("Pedreiro: passada pesada, golpe bilateral, desmonte e repouso",()=>{
  const g=montarMobJardim("golem"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("golem:"+id)!;
  const original=new T.Box3().setFromObject(g,true);
  tocar("Caminhada",.34);
  assert.ok(p("perna:1").position.y>p("perna:-1").position.y+.09);
  tocar("Caminhada",1.02);
  assert.ok(p("perna:-1").position.y>p("perna:1").position.y+.09);
  tocar("Ataque",.86);
  assert.ok(p("ombro:1").rotation.x< -2.5&&p("ombro:-1").rotation.x< -2.5);
  tocar("Ataque",1);
  g.updateMatrixWorld(true);
  for(const lado of [-1,1]){
    const punho=new T.Box3().setFromObject(p("punho:"+lado),true);
    assert.ok(Math.abs(punho.min.y-original.min.y)<.063&&punho.max.z>.45);
  }
  tocar("Ataque",1.09);
  assert.ok(p("bacia").position.y<.55&&p("bacia").position.z>.1);
  tocar("Ataque",ANIMACOES_MOB.golem.Ataque);assert.ok(new T.Box3().setFromObject(g,true).equals(original));
  for(let i=0;i<=36;i++){
    tocar("Morte",i*ANIMACOES_MOB.golem.Morte/36);
    const min=new T.Box3().setFromObject(g,true).min.y;
    assert.ok(min>original.min.y-.075,`queda: quadro ${i}, piso ${min}`);
  }
  tocar("Morte",ANIMACOES_MOB.golem.Morte);
  const fim=new T.Box3().setFromObject(g,true);
  assert.ok(p("tronco").rotation.z>1.35&&p("bacia").position.y<.33);
  assert.ok(fim.max.y<original.max.y*.8);
  assert.ok(Math.abs(fim.min.y-original.min.y)<.095,`piso ${fim.min.y} vs ${original.min.y}`);
  tocar("Morte",5);assert.ok(new T.Box3().setFromObject(g,true).equals(fim));
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g,true).equals(original));
  descartarModelo(g);
});

test("Javali: cascos alternados, carga com presas e queda de flanco",()=>{
  const g=montarMobJardim("javali"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("javali:"+id)!;
  const inicial=new T.Box3().setFromObject(g,true);
  tocar("Caminhada",.26);
  assert.ok(p("f:canela:1").rotation.x<-.40&&p("f:canela:-1").rotation.x>-.03);
  tocar("Caminhada",.77);
  assert.ok(p("f:canela:-1").rotation.x<-.40&&p("f:canela:1").rotation.x>-.03);
  tocar("Ataque",.41);
  assert.ok(p("cabeca").rotation.x>.19&&p("tronco").position.z<-.2);
  tocar("Ataque",.79);
  assert.ok(p("cabeca").rotation.x<-.40&&p("tronco").position.z>.43);
  tocar("Ataque",ANIMACOES_MOB.javali.Ataque);
  assert.ok(new T.Box3().setFromObject(g,true).equals(inicial));
  for(const mov of ["Caminhada","Ataque","Morte"] as const)for(let i=0;i<=28;i++){
    tocar(mov,i*ANIMACOES_MOB.javali[mov]/28);
    const piso=new T.Box3().setFromObject(g,true).min.y;
    assert.ok(piso>inicial.min.y-.105,`${mov}: quadro ${i}, piso ${piso}`);
  }
  tocar("Morte",ANIMACOES_MOB.javali.Morte);
  const fim=new T.Box3().setFromObject(g,true);
  assert.ok(p("tronco").rotation.z>1.4&&fim.max.y<inicial.max.y*.90);
  assert.ok(Math.abs(fim.min.y-inicial.min.y)<.069,`piso ${fim.min.y} vs ${inicial.min.y}`);
  tocar("Morte",6);assert.ok(new T.Box3().setFromObject(g,true).equals(fim));
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g,true).equals(inicial));
  descartarModelo(g);
});

test("Mandragora: seis raizes, grito com copa reativa e murcha",()=>{
  const g=montarMobJardim("mandragora"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("mandragora:"+id)!;
  const inicial=new T.Box3().setFromObject(g,true),boca=p("boca").scale.y;
  tocar("Caminhada",.08);
  assert.ok(p("raiz:1:0").position.y>p("raiz:-1:0").position.y+.06);
  tocar("Caminhada",.69);
  assert.ok(p("raiz:-1:0").position.y>p("raiz:1:0").position.y+.06);
  tocar("Ataque",.51);assert.ok(p("tronco").position.z<-.14);
  tocar("Ataque",.68);assert.ok(p("boca").scale.y>boca*3&&p("haste:1").rotation.y>.45);
  tocar("Ataque",ANIMACOES_MOB.mandragora.Ataque);assert.ok(new T.Box3().setFromObject(g,true).equals(inicial));
  for(const mov of ["Caminhada","Ataque","Morte"] as const)for(let i=0;i<=30;i++){
    tocar(mov,i*ANIMACOES_MOB.mandragora[mov]/30);
    const piso=new T.Box3().setFromObject(g,true).min.y;
    assert.ok(Math.abs(piso-inicial.min.y)<.067,`${mov}: quadro ${i}, piso ${piso}`);
  }
  tocar("Morte",ANIMACOES_MOB.mandragora.Morte);
  const fim=new T.Box3().setFromObject(g,true);
  assert.ok(fim.max.y<inicial.max.y*.70&&p("ponta:1:0").rotation.z>.70);
  assert.ok(Math.abs(fim.min.y-inicial.min.y)<.09,`piso ${fim.min.y} vs ${inicial.min.y}`);
  tocar("Morte",6);assert.ok(new T.Box3().setFromObject(g,true).equals(fim));
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g,true).equals(inicial));
  descartarModelo(g);
});

test("Mariposa: voo, asas defasadas, sopro luminoso e pouso sem pulso",()=>{
  const g=montarMobJardim("mariposa"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("mariposa:"+id)!;
  const inicial=new T.Box3().setFromObject(g,true);
  tocar("Caminhada",.12);
  assert.ok(p("asa:1").rotation.z*p("asa:-1").rotation.z<0);
  tocar("Caminhada",.168);
  assert.ok(Math.abs(p("asa:1").rotation.z-p("posterior:1").rotation.z)>.16);
  tocar("Ataque",.48);assert.ok(p("corpo").position.y>1.1&&!p("grao:0").visible);
  tocar("Ataque",.82);assert.ok(p("grao:0").visible&&p("grao:0").position.z>.64);
  tocar("Ataque",ANIMACOES_MOB.mariposa.Ataque);assert.ok(!p("grao:0").visible&&new T.Box3().setFromObject(g,true).equals(inicial));
  for(let i=0;i<=32;i++){
    tocar("Morte",i*ANIMACOES_MOB.mariposa.Morte/32);
    assert.ok(new T.Box3().setFromObject(g,true).min.y>-.045,`piso na queda: quadro ${i}`);
  }
  tocar("Morte",ANIMACOES_MOB.mariposa.Morte);
  const fim=new T.Box3().setFromObject(g,true);
  assert.ok(fim.max.y<.72&&Math.abs(fim.min.y)<.047,`piso ${fim.min.y} e topo ${fim.max.y}`);
  const l=p("lanterna") as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>;
  assert.equal(l.material.emissiveIntensity,0);
  tocar("Morte",6);assert.ok(new T.Box3().setFromObject(g,true).equals(fim));
  tocar(undefined);assert.ok(new T.Box3().setFromObject(g,true).equals(inicial));
  descartarModelo(g);
});

test("Guarda: botas alternadas, escudo na antecipação, lança e queda apoiada",()=>{
  const g=montarMobJardim("guarda"),tocar=controlarAnimacaoMob(g);
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("guarda:"+id)!;
  const caixa=()=>new T.Box3().setFromObject(g,true),inicial=caixa();
  tocar("Caminhada",ANIMACOES_MOB.guarda.Caminhada/4);
  assert.ok(p("joelho:1").rotation.x>p("joelho:-1").rotation.x+.60);
  tocar("Caminhada",ANIMACOES_MOB.guarda.Caminhada*3/4);
  assert.ok(p("joelho:-1").rotation.x>p("joelho:1").rotation.x+.60);
  tocar("Ataque",.52);
  assert.ok(p("cotovelo:-1").rotation.x<-.5&&p("ombro:1").rotation.x>.3);
  tocar("Ataque",.65);assert.ok(caixa().max.z>inicial.max.z+.5);
  tocar("Ataque",ANIMACOES_MOB.guarda.Ataque);assert.ok(caixa().equals(inicial));
  for(const mov of (["Caminhada","Ataque","Morte"] as const)){
    for(let i=0;i<=32;i++){
      tocar(mov,i*ANIMACOES_MOB.guarda[mov]/32);
      assert.ok(caixa().min.y>-.006);
    }
  }
  const caido=caixa();
  assert.ok(caido.max.y<1.4&&caido.min.y<.015);
  tocar("Morte",8);assert.ok(caixa().equals(caido));
  g.position.y=3;
  tocar("Morte",8);assert.ok(Math.abs(caixa().min.y-3)<.015);
  g.position.y=0;
  tocar(undefined);assert.ok(caixa().equals(inicial));
  descartarModelo(g);
});

test("Cantor: quatro raízes, pulsos de apoio distintos e lanterna apagada na morte",()=>{
  const g=montarMobJardim("cantor"),tocar=controlarAnimacaoMob(g),tempo=ANIMACOES_MOB.cantor;
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("cantor:"+id)!;
  const caixa=()=>new T.Box3().setFromObject(p("nucleo"),true),inicial=caixa();
  const luz=p("lanterna") as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,brilho=luz.material.emissiveIntensity;
  tocar("Caminhada",tempo.Caminhada/4);
  assert.ok(p("raiz:1:0").position.y>p("raiz:-1:0").position.y+.075);
  tocar("Caminhada",tempo.Caminhada*3/4);
  assert.ok(p("raiz:-1:0").position.y>p("raiz:1:0").position.y+.075);
  tocar("Ataque",.48);assert.ok(!p("onda:0").visible&&luz.material.emissiveIntensity>brilho);
  tocar("Ataque",.81);assert.ok(p("onda:0").visible&&!p("onda:1").visible&&p("boca").scale.y>3);
  tocar("Ataque",1.09);assert.ok(p("onda:0").scale.x>p("onda:1").scale.x&&p("onda:1").visible);
  tocar("Ataque",tempo.Ataque);assert.ok(!p("onda:0").visible&&!p("onda:1").visible&&caixa().equals(inicial));
  for(let i=0;i<=32;i++){
    tocar("Morte",i*tempo.Morte/32);assert.ok(caixa().min.y>-.006);
  }
  const fim=caixa();assert.ok(fim.max.y<1.4&&fim.min.y<.02);
  assert.equal(luz.material.emissiveIntensity,0);
  tocar("Morte",9);assert.ok(caixa().equals(fim));
  tocar(undefined);assert.ok(caixa().equals(inicial));assert.equal(luz.material.emissiveIntensity,brilho);
  descartarModelo(g);
});

test("Louva-a-Deus: apoio diagonal, duas foices defasadas e tombo articulado",()=>{
  const g=montarMobJardim("mantis"),tocar=controlarAnimacaoMob(g),tempo=ANIMACOES_MOB.mantis;
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("mantis:"+id)!;
  const caixa=()=>new T.Box3().setFromObject(g,true),inicial=caixa();
  tocar("Caminhada",tempo.Caminhada/4);
  assert.ok(p("joelho:1:1").rotation.x<p("joelho:1:0").rotation.x-.27);
  assert.ok(p("joelho:1:1").rotation.x===p("joelho:-1:0").rotation.x);
  tocar("Ataque",.34);
  assert.ok(p("foice:1").rotation.x<-.7&&p("foice:-1").rotation.x<-.7);
  tocar("Ataque",.5);assert.ok(p("braco:1").rotation.x>p("braco:-1").rotation.x+.8);
  tocar("Ataque",.75);assert.ok(p("braco:-1").rotation.x>p("braco:1").rotation.x+.6);
  assert.ok(caixa().max.z>inicial.max.z+.5);
  tocar("Ataque",tempo.Ataque);assert.ok(caixa().equals(inicial));
  for(let i=0;i<=32;i++){
    tocar("Morte",i*tempo.Morte/32);assert.ok(caixa().min.y>-.008);
  }
  const fim=caixa();assert.ok(fim.max.y<1.8&&fim.min.y<.022);
  tocar("Morte",8);assert.ok(caixa().equals(fim));
  tocar(undefined);assert.ok(caixa().equals(inicial));
  descartarModelo(g);
});

test("Cervo: quatro apoios defasados, chifrada, colapso e núcleo extinto",()=>{
  const g=montarMobJardim("cervo"),tocar=controlarAnimacaoMob(g),tempo=ANIMACOES_MOB.cervo;
  assert.ok(tocar);
  const p=(id:string)=>g.getObjectByName("cervo:"+id)!;
  const caixa=()=>new T.Box3().setFromObject(g,true),inicial=caixa();
  const brilho=p("coracao") as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>,original=brilho.material.emissiveIntensity;
  tocar("Caminhada",tempo.Caminhada*.18);
  const dobradas=["1:1","1:0","-1:1","-1:0"].map(id=>p("jarrete:"+id).rotation.x);
  assert.ok(new Set(dobradas.map(v=>v.toFixed(3))).size>=3);
  tocar("Ataque",.55);assert.ok(brilho.material.emissiveIntensity>original+1&&p("peito").rotation.x<-.28);
  tocar("Ataque",.85);assert.ok(caixa().max.z>inicial.max.z+.95&&p("pescoco").rotation.x>.4);
  tocar("Ataque",tempo.Ataque);assert.ok(caixa().equals(inicial));
  for(let i=0;i<=48;i++){
    tocar("Morte",i*tempo.Morte/48);assert.ok(caixa().min.y>-.014);
  }
  const fim=caixa();assert.ok(fim.max.y<1.69&&fim.min.y<.015);
  assert.equal(brilho.material.emissiveIntensity,0);
  tocar("Morte",8);assert.ok(caixa().equals(fim));
  tocar(undefined);assert.ok(caixa().equals(inicial));assert.equal(brilho.material.emissiveIntensity,original);
  descartarModelo(g);
});
