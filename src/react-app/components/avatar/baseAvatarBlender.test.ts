import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { carregarCorpoHumano, geometriaBaseAvatarBlender, montarBaseAvatarBlender } from "./baseAvatarBlender.ts";
import { parametrosCorpo, pesosAlvos } from "./corpoHumano.ts";

await carregarCorpoHumano();

const altura=(g:T.BufferGeometry)=>{g.computeBoundingBox();return g.boundingBox!.max.y-g.boundingBox!.min.y;};
const ponto=(g:T.BufferGeometry,i:number)=>new T.Vector3().fromBufferAttribute(g.getAttribute("position") as T.BufferAttribute,i);

test("o corpo mantém a malha fechada de 13.380 vértices nas duas poses",()=>{
  const neutra=geometriaBaseAvatarBlender();
  const erguida=geometriaBaseAvatarBlender({}, {}, true);
  const a=neutra.getAttribute("position"), b=erguida.getAttribute("position");
  assert.equal(a.count,13380);
  assert.equal(neutra.index?.count,26756*3);
  assert.deepEqual(neutra.index?.array,erguida.index?.array);
  const faces=neutra.index!.array, arestas=new Map<number,number>();
  for(let i=0;i<faces.length;i+=3)for(let j=0;j<3;j++){
    const u=faces[i+j],v=faces[i+(j+1)%3];
    const id=Math.min(u,v)*a.count+Math.max(u,v);
    arestas.set(id,(arestas.get(id)??0)+1);
  }
  assert.ok([...arestas.values()].every(n=>n===2),"nenhuma fenda ou face órfã na pele");
  let central=0,bracos=0;
  for(let i=0;i<a.count;i++){
    const d=Math.hypot(a.getX(i)-b.getX(i),a.getY(i)-b.getY(i),a.getZ(i)-b.getZ(i));
    assert.ok(Number.isFinite(d));
    if(Math.abs(a.getX(i))<.05&&a.getY(i)<1.2)central=Math.max(central,d);
    if(d>.3)bracos++;
  }
  assert.ok(central<.002,"erguer os braços não deforma a linha central do tronco");
  assert.ok(bracos>800,"a pose move a geometria real dos braços");
  // Na pose erguida, as mãos ficam acima da cabeça.
  assert.ok(ponto(erguida,10000).y>-1&&Math.max(...[...b.array].filter((_,i)=>i%3===1))>ponto(erguida,879).y);
  neutra.dispose();erguida.dispose();
});

test("em repouso os braços descem ao lado do corpo, pés no chão",()=>{
  for(const medidas of [{},{genero:0},{genero:100,peso:100,musculatura:100},{genero:0,alturaCorpo:0,busto:100}]){
    const g=geometriaBaseAvatarBlender(medidas);
    g.computeBoundingBox();
    const bb=g.boundingBox!;
    assert.ok(Math.abs(bb.min.y)<1e-6,"pés em y=0");
    // Largura total pequena: braços junto ao corpo, não em A nem em T.
    assert.ok(bb.max.x-bb.min.x<.68,`largura ${bb.max.x-bb.min.x}`);
    g.dispose();
  }
});

test("altura e gênero mudam o corpo dentro de medidas humanas",()=>{
  const baixa=geometriaBaseAvatarBlender({alturaCorpo:0,genero:0});
  const alta=geometriaBaseAvatarBlender({alturaCorpo:100,genero:100});
  const hb=altura(baixa),ha=altura(alta);
  assert.ok(hb>1.40&&hb<1.62,`baixa ${hb}`);
  assert.ok(ha>1.85&&ha<2.08,`alta ${ha}`);
  baixa.dispose();alta.dispose();
});

test("os pesos dos alvos somam uma mistura de corpos reais",()=>{
  for(const g of [0,.3,1])for(const peso of [0,50,100])for(const mus of [0,50,100]){
    const p=parametrosCorpo({genero:g*100,peso,musculatura:mus});
    let universal=0;
    for(const [k,w] of pesosAlvos(p)){
      assert.ok(w>=0&&w<=1.0001);
      if(k.startsWith("u:"))universal+=w;
    }
    // Os alvos médios/médios são vazios; os demais nunca passam do total.
    assert.ok(universal<=1.0001);
  }
});

test("os olhos neutros preenchem a órbita e a pálpebra encobre a borda",()=>{
  const m=montarBaseAvatarBlender();
  try{
    const pele=m.raiz.children[0] as T.Mesh;
    const olhos=["Olho esquerdo","Olho direito"].map(nome=>m.raiz.getObjectByName(nome)!);
    assert.ok(olhos.every(o=>o instanceof T.Mesh));
    const ray=new T.Raycaster();
    for(const [i,olho] of olhos.entries()){
      const g=(olho as T.Mesh).geometry;g.computeBoundingBox();
      const c=g.boundingBox!.getCenter(new T.Vector3());
      ray.set(new T.Vector3(c.x,c.y,.6),new T.Vector3(0,0,-1));
      const [centro]=ray.intersectObject(olho);
      const [orbita]=ray.intersectObject(pele);
      assert.ok(centro&&(!orbita||centro.distance<orbita.distance),`olho ${i} visível na órbita`);
      // O globo fica dentro da cabeça, logo atrás do marco da pálpebra.
      assert.ok(Math.abs(c.x)>.015&&Math.abs(c.x)<.045);
    }
  }finally{ m.dispose(); }
});

test("a cor regional da pele permanece a mesma ao editar ou posar",()=>{
  const g=geometriaBaseAvatarBlender();
  const pose=geometriaBaseAvatarBlender({alturaCorpo:75,peso:35},{olhos:"piscando"},true);
  const a=g.getAttribute("color"),b=pose.getAttribute("color");
  assert.deepEqual(a.array,b.array);
  assert.ok(a.array.every(n=>Number.isFinite(n)&&n>.55&&n<1.25));
  assert.ok(a.getY(495)<.93);
  g.dispose();pose.dispose();
});

test("pés com afastamento natural e peito de acordo com o gênero",()=>{
  const medir=(genero:number)=>{
    const g=geometriaBaseAvatarBlender({genero}),p=g.getAttribute("position").array as Float32Array;
    g.computeBoundingBox();const H=g.boundingBox!.max.y-g.boundingBox!.min.y,y0=g.boundingBox!.min.y;
    let soma=0,n=0;for(let i=0;i<p.length;i+=3)if(p[i+1]-y0<.04*H){soma+=Math.abs(p[i]);n++;}
    // Queda do peito: o lado do tórax na altura do busto avança mais do que 4% da altura abaixo dele.
    let melhor=-1;
    for(let y=.66;y<.78;y+=.005){
      let zb=-9,zs=-9;
      for(let i=0;i<p.length;i+=3){const yy=(p[i+1]-y0)/H,ax=Math.abs(p[i]);if(ax<.035||ax>.13)continue;
        if(Math.abs(yy-y)<.005)zb=Math.max(zb,p[i+2]);if(Math.abs(yy-(y-.04))<.005)zs=Math.max(zs,p[i+2]);}
      melhor=Math.max(melhor,zb-zs);
    }
    g.dispose();return {pes:soma/n*2,H,peito:melhor};
  };
  const m=medir(88),f=medir(12);
  for(const c of [m,f])assert.ok(c.pes>.15&&c.pes<.3,`pés a ${c.pes.toFixed(3)} m um do outro`);
  assert.ok(f.peito>m.peito+.004,"o peito feminino tem volume que o masculino não tem");
});
