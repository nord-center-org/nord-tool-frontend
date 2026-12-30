import assert from "node:assert/strict";
import { test } from "node:test";
import { CICLO_CORRIDA, corridaWilddraw, type MedidasCorrida } from "./corridaWilddraw.ts";

const perna = { coxa:[-.42,.015], canela:[-.43,-.018], ponta:[-.068,.135] } as MedidasCorrida[0];
const medidas: MedidasCorrida = [perna, perna];

test("alternates support with flight and keeps the cycle seamless at 144 fps", () => {
  let voo = 0;
  for (let i=0;i<1000;i++) {
    const t=i/144, a=corridaWilddraw(t,medidas), b=corridaWilddraw(t+CICLO_CORRIDA,medidas);
    assert.ok(!a.apoio.every(Boolean));
    if(!a.apoio.some(Boolean)) voo++;
    assert.ok(Math.abs(a.altura! - b.altura!)<1e-10);
    for(const [nome, giro] of Object.entries(a.ossos)){
      assert.ok(giro.every((v,j)=>Number.isFinite(v)&&Math.abs(v-b.ossos[nome][j])<1e-10));
    }
  }
  assert.ok(voo>180&&voo<260);
});

test("keeps ground contact on each stride without hyperextending the knee", () => {
  const [a,b] = [perna.coxa,perna.canela], toe=perna.ponta;
  const yRot = (p:number[],g:number)=>p[0]*Math.cos(g)-p[1]*Math.sin(g);
  let maiorErro=0;
  for(let i=0;i<800;i++){
    const p=corridaWilddraw(i*CICLO_CORRIDA/800,medidas);
    if(!p.apoio[0])continue;
    const h=p.ossos["upperleg01.L"][0], j=p.ossos["lowerleg01.L"][0], f=p.ossos["foot.L"][0];
    assert.ok(j>0 && j<2.5);
    const piso=p.altura!+yRot(a,h)+yRot(b,h+j)+Math.min(toe[0],yRot(toe,h+j+f));
    maiorErro=Math.max(maiorErro,Math.abs(piso-a[0]-b[0]-toe[0]));
  }
  assert.ok(maiorErro<.018,"erro de contato: "+maiorErro);
});

test("rolls the foot from a raised toe into an extended push-off", () => {
  const pitch = (fase:number) => {
    const {ossos} = corridaWilddraw(fase*CICLO_CORRIDA,medidas);
    return ossos["upperleg01.L"][0]+ossos["lowerleg01.L"][0]+ossos["foot.L"][0];
  };
  assert.ok(pitch(0)<-.15);
  assert.ok(Math.abs(pitch(.12))<.01);
  assert.ok(pitch(.39)>.90);
  assert.ok(pitch(.50)>.78);
  assert.ok(pitch(.96)<-.15);
});
