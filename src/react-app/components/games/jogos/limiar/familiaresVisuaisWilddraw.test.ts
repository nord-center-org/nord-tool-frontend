import {criarLimiar,passoLimiar,quadroLimiar,expandirQuadroLimiar,aplicarCartaLimiar} from "../../../../utils/games/limiar.ts";
import {test} from "node:test";
import assert from "node:assert/strict";
import {estilosFamiliaresWilddraw,poseFamiliarWilddraw,poseDisparoFamiliarWilddraw} from "./familiaresVisuaisWilddraw.ts";
test("catálogo projeta os sete tipos nos slots reais, inclusive repetições e regentes",()=>{
  const cartas=["peteco","regente","pgelo","pbrasa","faroleiro","pveneno","praio","peteco"];
  assert.deepEqual(estilosFamiliaresWilddraw(cartas,7),[5,7,4,1,6,3,2]);
  assert.deepEqual(estilosFamiliaresWilddraw(["pbrasa","pbrasa","praio"],3),[1,1,2]);
  assert.deepEqual(estilosFamiliaresWilddraw(["pbrasa","praio"],1),[1]);
});
test("sete famílias possuem silhueta e três variantes geométricas, animadas e com orçamento limitado",()=>{
  const assinaturas=new Set<string>(),cores=new Set<string>();
  for(let tipo=1;tipo<=7;tipo++){
    const p=poseFamiliarWilddraw(tipo,2,120,120,0,0);
    assert.ok(p.partes.length>=8&&p.partes.length<=12);
    assert.ok(p.partes.every(q=>Math.max(q.sx,q.sy,q.sz)<=.31&&Math.hypot(q.x,q.y)<.51));
    assert.notDeepEqual(p,poseFamiliarWilddraw(tipo,2.05,123,120,0,0));
    assert.deepEqual(p,poseFamiliarWilddraw(tipo,2,120,120,0,0));
    assinaturas.add(p.partes.map(q=>q.forma+":"+q.sx+","+q.sy+","+q.sz).join("|"));cores.add(p.cor);
    const variantes=[0,1,2].map(i=>poseFamiliarWilddraw(tipo,2,120,120,0,i).partes.map(x=>x.sx+","+x.sy+","+x.sz).join("|"));
    assert.equal(new Set(variantes).size,3);
  }
  assert.equal(assinaturas.size,7);assert.equal(cores.size,7);
});
test("disparos nascem no familiar visual, convergem ao alvo real e desaparecem sem rastros infinitos",()=>{
  const alvo={x:7,y:8};
  for(let tipo=1;tipo<=7;tipo++){
    const p=poseFamiliarWilddraw(tipo,2,120,120,1,0);
    const origem={x:p.x+2,y:p.y+3,z:p.z};
    const inicial=poseDisparoFamiliarWilddraw(tipo,origem,alvo,0);
    assert.deepEqual({x:inicial.x,y:inicial.y,z:inicial.z},origem);
    const meio=poseDisparoFamiliarWilddraw(tipo,origem,alvo,inicial.duracao/2);
    assert.ok(meio.z>.25&&meio.segmentos.length<=5&&meio.vivo);
    assert.ok(meio.particulas.every(q=>q.op>=0&&q.op<=1));
    const fim=poseDisparoFamiliarWilddraw(tipo,origem,alvo,inicial.duracao);
    assert.ok(Math.abs(fim.x-alvo.x)<1e-10&&Math.abs(fim.y-alvo.y)<1e-10&&fim.impacto);
    assert.equal(poseDisparoFamiliarWilddraw(tipo,origem,alvo,2).vivo,false);
  }
});

test("sete disparos reais identificam o próprio familiar e slot no espelho, sem mudar dano",()=>{
 const ids=["pbrasa","praio","pveneno","pgelo","peteco","faroleiro","regente"];
 const entrada={direcao:null,a:false,b:false};
 for(const [i,id] of ids.entries()){
   const e=criarLimiar({modo:"expedicao",bioma:"jardim",bots:[null],semente:31,fluxoV2:true,combateV3:true});
   const j=e.jogadores[0];aplicarCartaLimiar(e,j,e.ofertas[0].cartas[0]);aplicarCartaLimiar(e,j,id);
   passoLimiar(e,[entrada]);e.barreiras=[];e.pulsos=[];j.cdPulso=1e9;j.invulnerável=1e9;
   const m={id:900,classe:"simples" as const,variante:0,tipo:"muda" as const,x:j.x-3.8,y:j.y,vida:100,max:100,fase:0,frio:1e5,marca:0,proximo:1e5,dot:{x:0,y:0},últimoFrio:-999};
   e.monstros=[m];e.passo=55;
   let evento:typeof e.eventos[number]|undefined;
   for(let k=0;k<60&&!evento;k++){passoLimiar(e,[entrada]);evento=e.eventos.find(v=>v.familiarVisual===i+1);}
   assert.ok(evento,id);assert.equal(evento.dono,j.id);assert.equal(evento.deX,j.x);assert.equal(evento.deY,j.y);
   assert.equal(evento.x,m.x);assert.equal(evento.y,m.y);assert.ok(m.vida<100);
   const remoto=expandirQuadroLimiar(quadroLimiar(e,1))!;
   const r=remoto.jogadores[0];assert.ok(r.visualFamiliares);
   assert.equal(r.visualFamiliares[evento.familiarIndice!],i+1);
   assert.equal(r.sinaisFamiliares?.[evento.familiarIndice!],evento.familiarPasso);
   assert.deepEqual(r.cartas,[]);
 }
});
