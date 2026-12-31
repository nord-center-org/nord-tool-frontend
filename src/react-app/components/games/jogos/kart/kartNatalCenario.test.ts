import { test } from "node:test";
import assert from "node:assert/strict";
import * as THREE from "three";
import { PISTAS_KART_IDS, pistaDe, projetar } from "../../../../utils/games/kartNatalPistas.ts";
import { criarCenarioKartNatal } from "./kartNatalCenario.ts";

test("turbos seguem a fita 3D e cada troca libera as instancias e texturas", () => {
  const anterior = Object.getOwnPropertyDescriptor(globalThis,"document");
  const ctx = new Proxy({createImageData:(w:number,h:number)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>Reflect.get(o,k)??(()=>{})});
  Object.defineProperty(globalThis,"document",{configurable:true,value:{createElement:()=>({getContext:()=>ctx})}});
  const cena = new THREE.Scene(), globais:{dispose():void}[]=[];
  const c = criarCenarioKartNatal(cena,"gp","verde",x=>{globais.push(x);return x;});
  let finais:{n:number}[]=[];
  try {
    for(const id of [...PISTAS_KART_IDS,"neon" as const]){
      c.montarCenario(id); assert.ok(finais.every(x=>x.n===1),id+" recursos anteriores"); finais=[];
      const P=pistaDe(id), faixas:THREE.Mesh[]=[];
      cena.traverse(o=>{
        if(o instanceof THREE.InstancedMesh){const d={n:0};finais.push(d);o.addEventListener("dispose",()=>d.n++);}
        if(o instanceof THREE.Mesh && o.material instanceof THREE.MeshBasicMaterial && o.material.map && c.faixas.includes(o.material.map))faixas.push(o);
      });
      assert.ok(finais.length>0,id); assert.equal(faixas.length,P.turbos.length,id);
      for(const [j,m] of faixas.entries()){
        const f=P.turbos[j], pos=m.geometry.getAttribute("position");assert.equal(pos.count,10,id);
        for(let k=0;k<=4;k++) for(const [lado,l] of [f.lado+f.meia,f.lado-f.meia].entries()){
          const i=(f.idx-2+k+P.pontos.length)%P.pontos.length,q=P.pontos[i],t=P.tangentes[i],a=projetar(P,i,q.x-Math.sin(t)*l,q.z+Math.cos(t)*l,P.alturas[i]+0.11), n=2*k+lado;
          assert.ok(Math.hypot(pos.getX(n)-a.x,pos.getY(n)-a.y,pos.getZ(n)-a.z)<1e-4,id+" turbo");
        }
      }
      for(const t of c.faixas){const d={n:0};finais.push(d);t.addEventListener("dispose",()=>d.n++);}
    }
    c.destruir(); assert.ok(finais.every(x=>x.n===1)); assert.equal(cena.children.length,0);
  } finally {c.destruir();globais.forEach(x=>x.dispose());if(anterior)Object.defineProperty(globalThis,"document",anterior);else Reflect.deleteProperty(globalThis,"document");}
});
