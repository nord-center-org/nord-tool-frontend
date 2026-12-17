// Prende cada vértice das peças simuladas no Blender a um triângulo do corpo neutro
// (baricêntricas + distância ao longo da normal) e grava o módulo de dados embutido no NordTool.
// Uso: node vincular-roupas.mts <pastaBlender> <saida.ts>
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { carregarCorpoHumano, pesoBracoCorpoHumano } from "../../src/react-app/components/avatar/corpoHumano.ts";
await carregarCorpoHumano();
const BRACO=pesoBracoCorpoHumano()!;
const [,,pasta,saida]=process.argv;
function lerObj(f:string){
  const v:number[]=[],fc:number[]=[];
  for(const l of readFileSync(f,"utf8").split("\n")){
    if(l.startsWith("v ")){const [,x,y,z]=l.split(/\s+/).map(Number);v.push(x,z,-y);}
    else if(l.startsWith("f ")){const ix=l.trim().split(/\s+/).slice(1).map(t=>parseInt(t)-1);for(let k=1;k+1<ix.length;k++)fc.push(ix[0],ix[k],ix[k+1]);}
  }
  return {v:Float64Array.from(v),f:Uint32Array.from(fc)};
}
const corpo=lerObj(`${pasta}/neutro/corpo.obj`);
const P=corpo.v, F=corpo.f, nv=P.length/3;
const N=new Float64Array(P.length);
for(let t=0;t<F.length;t+=3){
  const a=F[t]*3,b=F[t+1]*3,c=F[t+2]*3;
  const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],wx=P[c]-P[a],wy=P[c+1]-P[a+1],wz=P[c+2]-P[a+2];
  const nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
  for(const k of [a,b,c]){N[k]+=nx;N[k+1]+=ny;N[k+2]+=nz;}
}
for(let i=0;i<nv;i++){const l=Math.hypot(N[3*i],N[3*i+1],N[3*i+2])||1;N[3*i]/=l;N[3*i+1]/=l;N[3*i+2]/=l;}
const nTri=F.length/3, C=.03;
const grade=new Map<string,number[]>();
const chave=(x:number,y:number,z:number)=>`${Math.floor(x/C)},${Math.floor(y/C)},${Math.floor(z/C)}`;
for(let t=0;t<nTri;t++){
  const ids=[F[3*t],F[3*t+1],F[3*t+2]];
  const mn=[0,1,2].map(e=>Math.min(...ids.map(i=>P[3*i+e]))),mx=[0,1,2].map(e=>Math.max(...ids.map(i=>P[3*i+e])));
  for(let x=Math.floor(mn[0]/C);x<=Math.floor(mx[0]/C);x++)for(let y=Math.floor(mn[1]/C);y<=Math.floor(mx[1]/C);y++)for(let z=Math.floor(mn[2]/C);z<=Math.floor(mx[2]/C);z++){
    const k=`${x},${y},${z}`;(grade.get(k)??grade.set(k,[]).get(k)!).push(t);
  }
}
const bracoTri=new Float32Array(nTri);
for(let t=0;t<nTri;t++)bracoTri[t]=(BRACO[F[3*t]]+BRACO[F[3*t+1]]+BRACO[F[3*t+2]])/3;
// ponto mais próximo num triângulo (Ericson), devolve baricêntricas
function maisPerto(px:number,py:number,pz:number,t:number){
  const a=F[3*t]*3,b=F[3*t+1]*3,c=F[3*t+2]*3;
  const ab=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],ac=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],ap=[px-P[a],py-P[a+1],pz-P[a+2]];
  const dot=(u:number[],w:number[])=>u[0]*w[0]+u[1]*w[1]+u[2]*w[2];
  const d1=dot(ab,ap),d2=dot(ac,ap);let u=0,v=0;
  if(d1<=0&&d2<=0){u=0;v=0;}else{
    const bp=[px-P[b],py-P[b+1],pz-P[b+2]],d3=dot(ab,bp),d4=dot(ac,bp);
    if(d3>=0&&d4<=d3){u=1;v=0;}else{
      const vc=d1*d4-d3*d2;
      if(vc<=0&&d1>=0&&d3<=0){u=d1/(d1-d3);v=0;}else{
        const cp=[px-P[c],py-P[c+1],pz-P[c+2]],d5=dot(ab,cp),d6=dot(ac,cp);
        if(d6>=0&&d5<=d6){u=0;v=1;}else{
          const vb=d5*d2-d1*d6;
          if(vb<=0&&d2>=0&&d6<=0){u=0;v=d2/(d2-d6);}else{
            const va=d3*d6-d5*d4;
            if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));u=1-w;v=w;}else{const den=1/(va+vb+vc);u=vb*den;v=vc*den;}
          }
        }
      }
    }
  }
  const qx=P[a]+u*ab[0]+v*ac[0],qy=P[a+1]+u*ab[1]+v*ac[1],qz=P[a+2]+u*ab[2]+v*ac[2];
  return {u,v,d2:(px-qx)**2+(py-qy)**2+(pz-qz)**2};
}
// posição reconstruída: ponto (1-u-v)A+uB+vC + d * normal interpolada normalizada
function reconstruir(t:number,u:number,v:number,d:number,o:number[]){
  const a=F[3*t]*3,b=F[3*t+1]*3,c=F[3*t+2]*3,w=1-u-v;
  let nx=w*N[a]+u*N[b]+v*N[c],ny=w*N[a+1]+u*N[b+1]+v*N[c+1],nz=w*N[a+2]+u*N[b+2]+v*N[c+2];
  const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  o[0]=w*P[a]+u*P[b]+v*P[c]+d*nx;o[1]=w*P[a+1]+u*P[b+1]+v*P[c+1]+d*ny;o[2]=w*P[a+2]+u*P[b+2]+v*P[c+2]+d*nz;
  return [nx,ny,nz];
}
// Quadro local no ponto da pele: normal interpolada, tangente ao longo da aresta AB, binormal.
function quadro(t:number,u:number,v:number){
  const a=F[3*t]*3,b=F[3*t+1]*3,c=F[3*t+2]*3,w=1-u-v;
  let nx=w*N[a]+u*N[b]+v*N[c],ny=w*N[a+1]+u*N[b+1]+v*N[c+1],nz=w*N[a+2]+u*N[b+2]+v*N[c+2];
  let l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  let tx=P[b]-P[a],ty=P[b+1]-P[a+1],tz=P[b+2]-P[a+2];const k=tx*nx+ty*ny+tz*nz;tx-=k*nx;ty-=k*ny;tz-=k*nz;
  l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  const bx=ny*tz-nz*ty,by=nz*tx-nx*tz,bz=nx*ty-ny*tx;
  return {o:[w*P[a]+u*P[b]+v*P[c],w*P[a+1]+u*P[b+1]+v*P[c+1],w*P[a+2]+u*P[b+2]+v*P[c+2]],t:[tx,ty,tz],b:[bx,by,bz],n:[nx,ny,nz]};
}
// (fx,fy,fz): ponto da pele de onde o vértice saiu, carregado pelo Blender. O vínculo é feito nele, e não no ponto
// mais perto do pano: assim cada pedaço do pano acompanha o próprio pedaço de pele, como a peça procedural.
function vincular(px:number,py:number,pz:number,braco=-1,fx=px,fy=py,fz=pz,raio=.015){
  // Manga só prende em braço e tronco só em tronco: assim, ao erguer o braço, a manga vai junto e não rasga na axila.
  // Tronco prende no triângulo mais perto, menos no braço puro (evita teia entre braço e corpo e calça presa na mão).
  const aceita=(t:number)=>braco<0||(braco>=.5?bracoTri[t]>=.35:bracoTri[t]<=.8);
  // braco 0 = tronco, 1 = manga; na transição (axila, cava) o vértice é preso aos dois e misturado.
  let melhor={t:-1,u:0,v:0,d2:Infinity};
  for(let r=1;r<=10&&(melhor.t<0||Math.sqrt(melhor.d2)>(r-1)*C);r++){
    const cx=Math.floor((fx+px)/2/C),cy=Math.floor((fy+py)/2/C),cz=Math.floor((fz+pz)/2/C);
    const vistos=new Set<number>();
    for(let x=cx-r;x<=cx+r;x++)for(let y=cy-r;y<=cy+r;y++)for(let z=cz-r;z<=cz+r;z++)for(const t of grade.get(`${x},${y},${z}`)??[]){
      if(vistos.has(t)||!aceita(t))continue;vistos.add(t);
      // Candidato só se estiver a até 1,5 cm da pele de origem e for da mesma parte (braço ou tronco); entre eles, o mais perto do pano (deslocamento pequeno).
      if(maisPerto(fx,fy,fz,t).d2>raio*raio||(braco>=0&&Math.abs(bracoTri[t]-braco)>.45))continue;
      const m=maisPerto(px,py,pz,t);if(m.d2<melhor.d2)melhor={t,...m};
    }
  }
  if(melhor.t<0)return raio<1?vincular(px,py,pz,braco,fx,fy,fz,Infinity):vincular(px,py,pz,-1,fx,fy,fz,Infinity);
  const {t,u,v}=melhor,q=quadro(t,u,v);
  const r=[px-q.o[0],py-q.o[1],pz-q.o[2]],dot=(e:number[])=>r[0]*e[0]+r[1]*e[1]+r[2]*e[2];
  return {t,u,v,dt:dot(q.t),db:dot(q.b),dn:dot(q.n)};
}
const b64=(u:Uint8Array)=>Buffer.from(u).toString("base64");
const linhas:string[]=["// Gerado por scripts/vincular-roupas.mts a partir das peças simuladas no Blender (tecido sobre o corpo neutro).","// v, 14 bytes por vértice: triângulo do corpo (u16), u e v (u16/65535), deslocamento no quadro local: tangente, binormal e normal (i16, décimos de mm), sombra assada (u8), mistura com o braço (u8).","// x: segundo vínculo, no braço, dos vértices de transição (axila, cava): índice (u16) + 12 bytes como acima.","export const ROUPAS_SIMULADAS: Record<string, { n: number; v: string; x: string; f: string }> = {"];
const pecas:[string,string][]=[["cima","camiseta"],["cima","camisaSocial"],["cima","jaqueta"],["cima","moletom"],["cima","polo"],["cima","mangaLonga"],["cima","regata"],["baixo","jeans"],["baixo","calca"],["baixo","bermuda"],["baixo","short"],["baixo","legging"]];
for(const [tipo,nome] of pecas){
  const f=`${pasta}/sim/${nome}.obj`, fa=`${pasta}/sim/${nome}.ao.txt`;
  if(!existsSync(f)){console.log("falta",nome);continue;}
  const g=lerObj(f), n=g.v.length/3, fb=`${pasta}/sim/${nome}.braco.txt`;
  // Quanto cada vértice é manga, vindo do esqueleto e carregado pelo Blender; calças e shorts nunca prendem no braço.
  const braco=tipo==="baixo"?new Array(n).fill(0):existsSync(fb)?readFileSync(fb,"utf8").trim().split("\n").map(Number):undefined;
  if(braco&&braco.length!==n)throw new Error("braco difere: "+nome);
  const ff=`${pasta}/sim/${nome}.fonte.txt`;
  const fonte=existsSync(ff)?readFileSync(ff,"utf8").trim().split(/\s+/).map(Number):undefined;
  if(fonte&&fonte.length!==3*n)throw new Error("fonte difere: "+nome);
  const ao=existsSync(fa)?readFileSync(fa,"utf8").trim().split("\n").map(Number):[];
  const buf=new DataView(new ArrayBuffer(n*14));let pior=0,soma=0,longe=0;
  const extras:number[]=[];
  const cl=(x:number)=>Math.max(-32767,Math.min(32767,Math.round(x)));
  const gravar=(dv:DataView,o:number,r:ReturnType<typeof vincular>)=>{
    dv.setUint16(o,r.t,true);dv.setUint16(o+2,Math.round(r.u*65535),true);dv.setUint16(o+4,Math.round(r.v*65535),true);
    dv.setInt16(o+6,cl(r.dt*1e4),true);dv.setInt16(o+8,cl(r.db*1e4),true);dv.setInt16(o+10,cl(r.dn*1e4),true);
  };
  const ss=(x:number)=>{const t=Math.max(0,Math.min(1,(x-.2)/.6));return t*t*(3-2*t);};
  const segundas:Array<[number,ReturnType<typeof vincular>]>=[];
  for(let i=0;i<n;i++){
    const br=braco?braco[i]:-1, o=14*i, px=g.v[3*i],py=g.v[3*i+1],pz=g.v[3*i+2];
    // Com o ponto de origem na pele, não precisa misturar tronco e braço; sem ele, mistura na transição.
    const mistura=fonte||br<0?0:ss(br);
    const r=fonte?vincular(px,py,pz,tipo==="baixo"?0:br,fonte[3*i],fonte[3*i+1],fonte[3*i+2]):vincular(px,py,pz,br<0?-1:mistura>=1?1:0);
    if(mistura>0&&mistura<1)segundas.push([i,vincular(px,py,pz,1)]);
    const tan=Math.hypot(r.dt,r.db);pior=Math.max(pior,tan);soma+=tan;if(tan>.01)longe++;
    gravar(buf,o,r);
    buf.setUint8(o+12,Math.round(255*Math.max(0,Math.min(1,ao.length===n?ao[i]:1))));
    buf.setUint8(o+13,Math.round(255*mistura));
  }
  const xb=new DataView(new ArrayBuffer(segundas.length*14));
  segundas.forEach(([i,r],k)=>{xb.setUint16(14*k,i,true);gravar(xb,14*k+2,r);});
  const fc=new Uint16Array(g.f);
  linhas.push(`  "${tipo}:${nome}": { n: ${n}, v: "${b64(new Uint8Array(buf.buffer))}", x: "${b64(new Uint8Array(xb.buffer))}", f: "${b64(new Uint8Array(fc.buffer))}" },`);
  console.log(nome,n,"vértices,",segundas.length,"na transição; desvio tangente médio",(soma/n*1000).toFixed(1),"mm, pior",(pior*1000).toFixed(0),"mm, >1cm:",longe,ao.length===n?"com sombra":"SEM sombra",fonte?"presa à pele de origem":braco?"manga/tronco separados":"SEM separação manga/tronco");
}
linhas.push("};");
writeFileSync(saida,linhas.join("\n")+"\n");
