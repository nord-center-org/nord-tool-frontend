import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { PRESETS_COR, SHADER_COR_VINHETA, aplicarCor, criarPosNordRender, descartarCompositor, passosDoNivel } from "./posNordRender.ts";
import { criarNordRender } from "./nordRender.ts";

test("cada nível liga só os passos dele; efeito sai antes de tudo", () => {
  assert.deepEqual(passosDoNivel("baixa", { rastro: 0.5, foco: { distancia: 5 } }), []);
  assert.deepEqual(passosDoNivel("media", { rastro: 0.5, foco: { distancia: 5 } }), ["cena", "saida", "cor", "aa"]);
  assert.deepEqual(passosDoNivel("alta"), ["cena", "bloom", "saida", "cor", "aa"]);
  assert.deepEqual(passosDoNivel("alta", { rastro: 0.4 }), ["cena", "rastro", "bloom", "saida", "cor", "aa"]);
  assert.deepEqual(passosDoNivel("ultra", { foco: { distancia: 8 } }), ["cena", "bloom", "foco", "saida", "cor", "aa"]);
  assert.ok(!passosDoNivel("ultra").includes("foco"));
  for (const n of ["media", "alta", "ultra"] as const) {
    const p = passosDoNivel(n);
    assert.equal(p[0], "cena"); assert.ok(p.indexOf("saida") < p.indexOf("cor") && p.indexOf("cor") < p.indexOf("aa"));
  }
});

test("presets de cor ficam em faixa segura e entram nos uniforms", () => {
  for (const c of Object.values(PRESETS_COR)) {
    assert.ok(c.saturacao >= 0.8 && c.saturacao <= 1.25 && c.contraste >= 0.95 && c.contraste <= 1.15 && Math.abs(c.brilho) <= 0.05);
    assert.ok(c.tom.every(v => v >= 0.85 && v <= 1.15));
  }
  const u = { ...SHADER_COR_VINHETA.uniforms, tom: { value: new T.Vector3() } };
  aplicarCor(u, "noturno", { forca: 0.5, suavidade: 0.3 });
  assert.equal(u.saturacao.value, 0.85); assert.equal(u.vinheta.value, 0.5); assert.deepEqual(u.tom.value.toArray(), [0.9, 0.96, 1.1]);
  assert.match(SHADER_COR_VINHETA.fragmentShader, /smoothstep/);
});

test("na Baixa desenha direto pelo NordRender, sem compositor", () => {
  let desenhos = 0;
  const tela = { addEventListener() {}, removeEventListener() {}, remove() {} };
  const gl = { domElement: tela, shadowMap: { enabled: false, type: 0 }, setPixelRatio() {}, setSize() {}, render: () => { desenhos++; }, dispose() {} } as unknown as T.WebGLRenderer;
  const nord = criarNordRender({ fabrica: () => gl })!;
  const pos = criarPosNordRender(nord, new T.Scene(), new T.PerspectiveCamera(), "baixa", { rastro: 0.5 });
  assert.deepEqual(pos.passos, []);
  assert.equal(pos.desenhar(), true); assert.equal(desenhos, 1);
  pos.redimensionar(640, 360); pos.destruir(); pos.destruir();
  assert.equal(pos.desenhar(), false); assert.equal(desenhos, 1); pos.definirNivel("alta"); assert.deepEqual(pos.passos, []);
});

test("descarta todos os passes e compositor uma vez, mesmo se um recurso falhar",()=>{
  const chamados:string[]=[];
  const a={dispose(){chamados.push("a");}},b={dispose(){chamados.push("b");throw Error("contexto perdido");}},c={dispose(){chamados.push("c");}};
  descartarCompositor({passes:[a,b,a,c],dispose(){chamados.push("composer");}});
  assert.deepEqual(chamados,["a","b","c","composer"]);
});
test("falha ao criar o compositor volta ao render direto, sem travar a cena",()=>{
  let desenhos=0;
  const tela={addEventListener(){},removeEventListener(){},remove(){}};
  const gl={domElement:tela,shadowMap:{enabled:false,type:0},setPixelRatio(){},setSize(){},render(){desenhos++;},dispose(){}} as unknown as T.WebGLRenderer;
  const nord=criarNordRender({fabrica:()=>gl})!;
  const pos=criarPosNordRender(nord,new T.Scene(),new T.PerspectiveCamera(),"alta");
  assert.deepEqual(pos.passos,[]);assert.equal(pos.desenhar(),true);assert.equal(desenhos,1);pos.redimensionar(Number.NaN,360);pos.destruir();
});

test("falha no passe de profundidade restaura estado antes do fallback e do quadro seguinte", () => {
  const tela={addEventListener(){},removeEventListener(){},remove(){}};
  const cena=new T.Scene(), camera=new T.PerspectiveCamera();
  const viewport=new T.Vector4(1,2,320,180), scissor=new T.Vector4(2,3,310,170), color=new T.Color(0x26354a);
  let alvo:T.WebGLRenderTarget|null=null, alpha=.7, face=0, mip=0, recorte=true, falhas=0, diretos=0;
  const gl={domElement:tela,shadowMap:{enabled:false,type:0},autoClear:true,setPixelRatio(){},getPixelRatio:()=>1,
    setSize(){},getSize:(v:T.Vector2)=>v.set(320,180),getRenderTarget:()=>alvo,getActiveCubeFace:()=>face,getActiveMipmapLevel:()=>mip,
    setRenderTarget(t:T.WebGLRenderTarget|null,f=0,m=0){alvo=t;face=f;mip=m;},getClearAlpha:()=>alpha,setClearAlpha(a:number){alpha=a;},
    getClearColor:(c:T.Color)=>c.copy(color),setClearColor(c:T.ColorRepresentation,a=alpha){color.set(c);alpha=a;},
    getViewport:(v:T.Vector4)=>v.copy(viewport),setViewport:(v:T.Vector4)=>viewport.copy(v),getScissor:(v:T.Vector4)=>v.copy(scissor),setScissor:(v:T.Vector4)=>scissor.copy(v),getScissorTest:()=>recorte,setScissorTest(v:boolean){recorte=v;},
    clear(){},dispose(){},render(obj:T.Object3D){if(obj===cena&&cena.overrideMaterial&&!falhas){falhas++;throw Error("profundidade");}if(obj===cena&&alvo===null)diretos++;},
  };
  const nord=criarNordRender({fabrica:()=>gl as unknown as T.WebGLRenderer})!;
  const pos=criarPosNordRender(nord,cena,camera,"ultra",{foco:{distancia:8}});
  assert.ok(pos.passos.includes("foco"));
  assert.equal(pos.desenhar(),true);assert.equal(falhas,1);assert.equal(diretos,1);
  assert.equal(alvo,null);assert.equal(cena.overrideMaterial,null);assert.equal(gl.autoClear,true);assert.equal(alpha,.7);assert.equal(color.getHex(),0x26354a);
  assert.deepEqual(viewport.toArray(),[1,2,320,180]);assert.deepEqual(scissor.toArray(),[2,3,310,170]);assert.equal(recorte,true);
  assert.deepEqual(pos.passos,[]);assert.equal(pos.desenhar(),true);assert.equal(diretos,2);pos.destruir();
});
