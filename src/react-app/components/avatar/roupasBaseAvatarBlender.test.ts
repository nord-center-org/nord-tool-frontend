import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { CONFIG_BASE_AVATAR } from "./configBaseAvatar.ts";
import { PECAS_BAIXO, PECAS_CIMA, pecasAvatar } from "../../utils/avatarEstudio.ts";

await carregarCorpoHumano();

function vestir(aparencia:Record<string,unknown>,erguer=false){
  const m=montarBaseAvatarBlender({...CONFIG_BASE_AVATAR,aparencia:{...CONFIG_BASE_AVATAR.aparencia,...aparencia}} as typeof CONFIG_BASE_AVATAR,erguer);
  const pecas=new Map<string,T.Mesh>();
  m.raiz.traverse(o=>{if(o instanceof T.Mesh&&["camisa","calca","sapato"].includes(o.name)&&!pecas.has(o.name))pecas.set(o.name,o);});
  return {m,pecas};
}
const caixa=(g:T.BufferGeometry)=>{g.computeBoundingBox();return g.boundingBox!;};

test("as peças escolhidas mandam; o estilo pronto só completa o que falta",()=>{
  assert.deepEqual(pecasAvatar({estiloRoupa:"social"}),{cima:"camisaSocial",baixo:"calca",inteira:false});
  assert.deepEqual(pecasAvatar({estiloRoupa:"social",pecaBaixo:"saia"}),{cima:"camisaSocial",baixo:"saia",inteira:false});
  assert.deepEqual(pecasAvatar({pecaCima:"vestido",pecaBaixo:"jeans"}),{cima:"vestido",baixo:undefined,inteira:true});
  assert.deepEqual(pecasAvatar({}),{cima:undefined,baixo:undefined,inteira:false});
});

for(const tracos of ["masculino","feminino"])for(const cima of PECAS_CIMA)test(`${cima} veste o corpo ${tracos} sem pegar mãos e sem atravessar o chão`,()=>{
  const {m,pecas}=vestir({tracos,pecaCima:cima,pecaBaixo:"calca",calcado:"tenis"});
  const camisa=pecas.get("camisa");
  assert.ok(camisa,"a parte de cima existe");
  const p=camisa.geometry.getAttribute("position");
  assert.ok(p.count>500);
  // Ponta dos dedos: o ponto mais baixo do corpo fora do tronco, acima dos joelhos.
  let dedos=Infinity;
  m.raiz.traverse(o=>{
    if(!(o instanceof T.Mesh)||o.geometry.getAttribute("position").count!==13380)return;
    const c=o.geometry.getAttribute("position");
    for(let i=0;i<c.count;i++)if(Math.abs(c.getX(i))>.17&&c.getY(i)>.5)dedos=Math.min(dedos,c.getY(i));
  });
  assert.ok(dedos<1);
  for(let i=0;i<p.count;i++){
    assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
    // A mão tem ~18 cm: manga nenhuma pode descer sobre ela.
    if(Math.abs(p.getX(i))>.2)assert.ok(p.getY(i)>dedos+.13,`${cima} pegou a mão (${p.getX(i).toFixed(3)}, ${p.getY(i).toFixed(3)}; dedos ${dedos.toFixed(3)})`);
  }
  const b=caixa(camisa.geometry);
  assert.ok(b.max.y<1.75&&b.min.y>.75,"a parte de cima fica no tronco e nos braços");
  if(cima==="vestido"||cima==="vestidoLongo"){
    let menor=Infinity;
    m.raiz.traverse(o=>{if(o instanceof T.Mesh&&o.name==="calca")menor=Math.min(menor,caixa(o.geometry).min.y);});
    assert.ok(menor<(cima==="vestido"?.6:.25),"a saia do vestido desce até a barra");
  }
  m.dispose();
});

for(const baixo of PECAS_BAIXO)test(`${baixo} fica entre a cintura e a barra certa`,()=>{
  const {m,pecas}=vestir({tracos:"feminino",pecaCima:"camiseta",pecaBaixo:baixo,calcado:"casual"});
  const calca=pecas.get("calca");
  assert.ok(calca);
  const b=caixa(calca.geometry);
  assert.ok(b.max.y<1.12&&b.max.y>.85,"começa na cintura");
  const barra={calca:.12,jeans:.12,legging:.12,bermuda:.55,short:.8,saia:.62,saiaLonga:.25}[baixo];
  assert.ok(b.min.y<barra&&b.min.y>-.01,`${baixo} termina na altura certa (${b.min.y.toFixed(3)})`);
  assert.ok(b.max.x-b.min.x<.62,"não pega as mãos");
  m.dispose();
});

test("com os braços erguidos as mangas acompanham e nada explode",()=>{
  for(const cima of ["camiseta","camisaSocial","jaqueta","regata"]){
    const {m,pecas}=vestir({tracos:"masculino",pecaCima:cima,pecaBaixo:"jeans"},true);
    const b=caixa(pecas.get("camisa")!.geometry);
    assert.ok(b.max.y<2.3&&b.min.y>.85,`${cima}: ${b.min.y.toFixed(2)}..${b.max.y.toFixed(2)}`);
    m.dispose();
  }
});

test("colete só aparece quando marcado ou no estilo de obra antigo",()=>{
  const cor=(ap:Record<string,unknown>)=>{
    const {m,pecas}=vestir({tracos:"masculino",...ap});
    const c=pecas.get("camisa")!.geometry.getAttribute("color"), p=pecas.get("camisa")!.geometry.getAttribute("position");
    let laranja=0;
    for(let i=0;i<c.count;i++)if(c.getX(i)>c.getZ(i)*1.6&&c.getX(i)>.35&&p.getY(i)>1.1)laranja++;
    m.dispose();return laranja;
  };
  assert.ok(cor({pecaCima:"camiseta",corRoupa:"grafite",colete:true})>100);
  assert.equal(cor({pecaCima:"camiseta",corRoupa:"grafite"}),0);
  assert.ok(cor({estiloRoupa:"obra"})>100);
});

test("peças simuladas no Blender vestem o corpo de pé e a procedural assume com os braços erguidos",async()=>{
  const {roupaSimulada}=await import("./roupasSimuladas.ts");
  for(const [cima,baixo] of [["camiseta","jeans"],["jaqueta","calca"],["moletom","bermuda"],["regata","short"],["polo","legging"]] as const){
    const sc=roupaSimulada("cima:"+cima)!,sb=roupaSimulada("baixo:"+baixo)!;
    assert.ok(sc&&sb,`${cima}/${baixo} simuladas carregadas`);
    const {m,pecas}=vestir({tracos:"masculino",pecaCima:cima,pecaBaixo:baixo});
    const gc=pecas.get("camisa")!.geometry,gb=pecas.get("calca")!.geometry;
    // A malha simulada sai subdividida: cada triângulo vira quatro.
    const nc=gc.getAttribute("position").count;assert.equal(gc.userData.casca.indices,sc.faces.length*4,`${cima} usa a malha simulada subdividida`);
    assert.equal(gb.userData.casca.indices,sb.faces.length*4,`${baixo} usa a malha simulada subdividida`);
    for(const g of [gc,gb])assert.ok((g.getAttribute("position").array as Float32Array).every(Number.isFinite));
    const b=caixa(gc);assert.ok(b.min.y>.75&&b.max.y<1.6&&b.max.x-b.min.x<.75,`${cima}: ${b.min.y.toFixed(2)}..${b.max.y.toFixed(2)}`);
    m.dispose();
    const erguido=vestir({tracos:"masculino",pecaCima:cima,pecaBaixo:baixo},true);
    assert.notEqual(erguido.pecas.get("camisa")!.geometry.getAttribute("position").count,nc,`${cima} erguido usa a procedural`);
    erguido.m.dispose();
  }
});
