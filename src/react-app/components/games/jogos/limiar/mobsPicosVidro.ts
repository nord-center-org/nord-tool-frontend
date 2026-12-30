import { BufferGeometry, Color, Float32BufferAttribute, DoubleSide, MeshPhysicalMaterial } from "three";
import type { BancadaMob } from "./malhasBestiario.ts";
export type P=[number,number,number];
export const escuro="#293c58",ardosia="#45637a",borda="#c0e8ed",bruma="#79a8c6",lilas="#908bc8",rocha="#52637d";
export function prisma(m:BancadaMob,p:P,[w,h,d]:P,rx=0,rz=0,torcao=.12,n=5){
 // Quatro seções irregulares e faces independentes evitam o aspecto de cilindro.
 const niveis=[[-.46,.68],[-.24,1],[.23,.77],[.50,.082]];
 const a:number[]=[],ix:number[]=[];
 for(let k=0;k<niveis.length;k++){
   const [y,r]=niveis[k];
   for(let i=0;i<n;i++){
     const t=i/n*Math.PI*2+k*torcao;
     a.push((Math.cos(t)*r+y*.19)*w,(y+.033*Math.sin(t*2))*h,Math.sin(t)*r*d);
     if(k){const j=(k-1)*n+i,q=(k-1)*n+(i+1)%n;ix.push(j,j+n,q,q,j+n,q+n);}
   }
 }
 for(let i=1;i<n-1;i++){ix.push(0,i,i+1);ix.push(3*n,3*n+i+1,3*n+i);}
 const bruto=new BufferGeometry();bruto.setAttribute("position",new Float32BufferAttribute(a,3));bruto.setIndex(ix);
 const g=bruto.toNonIndexed();bruto.dispose();g.computeVertexNormals();const c:number[]=[];
 const tons=["#395575","#7596c8","#acd3e6","#53708b","#6589b6"].map(x=>new Color(x));
 for(let j=0;j<g.getAttribute("position").count/3;j++){
   const tom=tons[(j*3+Math.floor(j/n))%tons.length];
   for(let v=0;v<3;v++)c.push(tom.r,tom.g,tom.b);
 }
 g.setAttribute("color",new Float32BufferAttribute(c,3));const obj=m.malha(g,"#e9f6ff",p);
 obj.rotation.set(rx,torcao,rz);obj.material.roughness=.36;
 return obj;
}
export function drusa(m:BancadaMob,[x,y,z]:P,k:number){
 for(let i=0;i<4;i++)prisma(m,[x+(i-1.5)*.065*k,y+.082*(i%2)*k,z+.053*Math.sin(i*2.1)*k],[.062*k,(.17+.094*(i%3))*k,.052*k],.21*Math.sin(i),.33*(i-1.5),i*.18,5);
}
export function painel(m:BancadaMob,p:P,r:number,h:number,rx:number,rz:number){
 const geo=new BufferGeometry();
 geo.setAttribute("position",new Float32BufferAttribute([
  -r,-h*.19,0,-r*.66,h*.39,0,r*.46,h*.56,0,r,h*.05,0,r*.68,-h*.48,0,-r*.37,-h*.58,0,0,0,.074,
 ],3));geo.setIndex([0,6,1,1,6,2,2,6,3,3,6,4,4,6,5,5,6,0]);geo.computeVertexNormals();
 const obj=m.malha(geo,bruma,p);obj.rotation.set(rx,0,rz);
 // Revestimento óptico sem transmissão, para manter o contorno legível em miniatura.
 const physical=new MeshPhysicalMaterial({color:bruma,roughness:.21,metalness:.23,clearcoat:.68,side:DoubleSide});
 obj.material=physical;
 return obj;
}
