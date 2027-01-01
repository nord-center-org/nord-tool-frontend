import * as T from "three";
import { criarNordRender } from "../../render/nordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import type { NivelQualidade } from "../../render/qualidadeNordRender";
import { climaDomino, perfilLuzDomino } from "./climaDomino";
import { PONTOS_DOMINO, type PecaVisual, type Retangulo } from "./TabuleiroDomino";

function chanfro(w:number,h:number,r:number){
  const s=new T.Shape(),x=w/2,y=h/2;
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);
  s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);
  s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);
  return new T.ExtrudeGeometry(s,{depth:.34,bevelEnabled:true,bevelThickness:.068,bevelSize:.037,bevelSegments:2,steps:1,curveSegments:4});
}

export function criarCenaDomino(caixa:HTMLElement,hud:HTMLCanvasElement,clima=climaDomino("feltro")){
  const nord=criarNordRender({exposicao:clima.exposicao,orcamentoPixels:850_000,powerPreference:"low-power"});
  if(!nord)return null;
  const render=nord.renderer,tela=nord.tela;
  tela.style.cssText=hud.style.cssText;tela.style.pointerEvents="none";tela.setAttribute("aria-hidden","true");
  caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,1200);
  cam.position.z=600;
  const sol=new T.DirectionalLight(clima.chave,clima.intensidade),frio=new T.DirectionalLight(clima.recorte,clima.preencher);
  cena.add(sol,sol.target,frio,frio.target,new T.HemisphereLight(clima.hemisferio,clima.solo,clima.ambiente));
  const pos=criarPosNordRender(nord,cena,cam,"media",{cor:clima.cor,vinheta:{forca:.08,suavidade:.52},bloom:{forca:.045,raio:.15,limiar:1.32}});
  let largura=1,altura=1,atual:NivelQualidade="media",assinatura="";
  sol.castShadow=true;render.shadowMap.autoUpdate=false;
  function luz(){const p=perfilLuzDomino(atual),a=Math.max(largura,altura,10)*1.45;sol.target.position.set(largura/2,-altura/2,-10);sol.position.set(largura*clima.foco[0],-altura*(1-clima.foco[1]),a*.75);frio.target.position.copy(sol.target.position);frio.position.set(largura*(1-clima.foco[0]),-altura*.65,a*.4);nord!.sombrear(sol,a,p.sombra||512);render.shadowMap.needsUpdate=true;}
  const box=new T.BoxGeometry(), plano=new T.PlaneGeometry(), placa=chanfro(1.89,.89,.096), pino=new T.SphereGeometry(1,12,7);
  const mats:T.Material[]=[];
  const mat=(color:string,metalness=0,roughness=.58)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness});mats.push(m);return m;};
  const sombra=new T.MeshBasicMaterial({color:clima.sombra,transparent:true,opacity:.38,depthWrite:false,toneMapped:false});mats.push(sombra);
  const osso=mat("#fff1cf",.12,.36),ceramica=mat("#163840",.10,.56),grafite=mat("#12191d",.31,.46),metal=mat(clima.metal,.52,.35);
  const ativada=mat("#46e7e2",.2,.34);
  function acabamento(c1:string,c2:string,madeira:boolean){
    const m=new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(c1)},b:{value:new T.Color(c2)},madeira:{value:madeira?1:0},foco:{value:new T.Vector2(...clima.foco)}},
      vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform int madeira;uniform vec2 foco;",
        "float ruido(vec2 q){return fract(sin(dot(q,vec2(112.7,209.3)))*43758.5453);}",
        "void main(){vec2 q=(p-foco)*vec2(.93,1.12);float halo=1.-smoothstep(.07,.76,length(q));",
        "float n=ruido(floor(p*vec2(768.,512.)));float f=fract((p.y+sin(12.*p.x+p.y*3.)*.013)*91.);",
        "float detalhe=madeira==1?(sin(f*6.283)*.11+.065*n):.075*n;",
        "gl_FragColor=vec4(mix(a,b,clamp(.16+.59*halo+detalhe,0.,1.)),1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });mats.push(m);return m;
  }
  const sala=acabamento(...clima.sala,false);
  const feltro=acabamento(...clima.superficie,clima.fibra);
  const nogueira=acabamento(...clima.madeira,true);
  const fundo=new T.Mesh(plano,sala),mesa=new T.Mesh(placa,nogueira),painel=new T.Mesh(placa,feltro);
  const contatoMat=new T.ShadowMaterial({color:clima.sombra,opacity:.26});mats.push(contatoMat);
  const contato=new T.Mesh(plano,contatoMat);contato.receiveShadow=true;cena.add(fundo,mesa,painel,contato);
  const peças=new T.InstancedMesh(placa,osso,49),bases=new T.InstancedMesh(placa,ceramica,49);
  const cavidades=new T.InstancedMesh(pino,grafite,49*12),calhas=new T.InstancedMesh(box,grafite,49);
  const sombras=new T.InstancedMesh(placa,sombra,49);
  const clipes=new T.InstancedMesh(pino,metal,16),selecoes=new T.InstancedMesh(placa,ativada,25);
  const malhas=[sombras,bases,peças,cavidades,calhas,clipes,selecoes];peças.castShadow=true;
  for(const m of malhas){m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(m);}
  const o=new T.Object3D();
  function item(m:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,f:number){
    if(w<=0||h<=0||m.count>=m.instanceMatrix.count)return;
    o.position.set(x,-y,z);o.scale.set(w,h,f);o.updateMatrix();m.setMatrixAt(m.count++,o.matrix);
  }
  const perdeu=()=>{tela.style.visibility="hidden";};
  const voltou=()=>{assinatura="";luz();};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  return{
    nivel(nivel:NivelQualidade){atual=nivel;const p=perfilLuzDomino(nivel);nord.definirPerfil({orcamentoPixels:p.pixels,escalaMaxima:p.dpr,sombras:p.sombra>0,mapaSombra:p.sombra||512},cena);pos.definirNivel(nivel);luz();tela.dataset.sombras=String(p.sombra);tela.dataset.qualidade=nivel;},
    redimensionar(w:number,h:number){
      largura=w;altura=h;cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();
      nord.ajustar(w,h);pos.redimensionar(w,h);tela.style.width=w+"px";tela.style.height=h+"px";luz();
      fundo.position.set(w/2,-h/2,-35);fundo.scale.set(w,h,1);
    },
    pintar(area:Retangulo,lista:readonly PecaVisual[],tempo:number,dt:number){
      if(nord.contextoPerdido()||render.getContext().isContextLost())return false;
      if(nord.ajustar(largura,altura,dt*1000))pos.redimensionar(largura,altura);
      const sig=[area.x,area.y,area.w,area.h,...lista.map(p=>[p.x,p.y,p.w,p.h,p.salto].join(","))].join("|");if(sig!==assinatura){assinatura=sig;render.shadowMap.needsUpdate=true;}
      tela.dataset.pos=pos.passos.join(",")||"direto";
      for(const m of malhas)m.count=0;
      mesa.position.set(area.x+area.w/2,-area.y-area.h/2,-22);
      mesa.scale.set(area.w/1.97,area.h/.966,9);
      painel.position.copy(mesa.position);painel.position.z=-16;
      painel.scale.set(Math.max(1,area.w-18)/1.97,Math.max(1,area.h-17)/.966,6);
      contato.position.set(area.x+area.w/2,-area.y-area.h/2,-12.8);contato.scale.set(Math.max(1,area.w-20),Math.max(1,area.h-19),1);
      for(const s of [-1,1])for(const t of [-1,1]){
        const x=area.x+area.w/2+s*(area.w/2-9),y=area.y+area.h/2+t*(area.h/2-10);
        item(clipes,x,y,-12,1.9,1.9,.72);
        item(clipes,x-4.0*s,y,-12,1.25,1.25,.60);
      }
      for(const p of lista){
        const x=p.x+p.w/2,y=p.y+p.h/2,z=p.salto??0;
        item(sombras,x+1.7,y+Math.min(4,p.h*.17),-7,p.w/2,p.h,1);
        if(p.sel){
          const pulso=.8+.2*Math.sin(tempo*6);
          item(selecoes,x,y,z-3.7,p.w/2+1.4*pulso,p.h+2.4*pulso,2.8);
        }
        item(bases,x,y+Math.max(1,p.h*.08),z-1,p.w/2,p.h,5.3);
        item(peças,x,y,z+.4,p.w/2,p.h,6);
        item(calhas,x,y,z+2.99,Math.max(.7,p.h*.026),p.h*.80,.43);
        for(let k=0;k<2;k++){
          const cx=x+(k===0?-.25:.25)*p.w,valor=k===0?p.a:p.b;
          for(const [dx,dy]of PONTOS_DOMINO[valor]??[]){
            const rr=Math.max(.65,p.h*.070);
            item(cavidades,cx+dx*p.h*.215,y+dy*p.h*.215,z+2.93,rr,rr,rr*.20);
          }
        }
      }
      for(const m of malhas)m.instanceMatrix.needsUpdate=true;
      const ok=pos.desenhar();tela.style.visibility=ok?"":"hidden";return ok;
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      malhas.forEach(m=>m.dispose());[box,plano,placa,pino].forEach(g=>g.dispose());mats.forEach(m=>m.dispose());
      sol.shadow.dispose();pos.destruir();nord.destruir();
    },
  };
}
