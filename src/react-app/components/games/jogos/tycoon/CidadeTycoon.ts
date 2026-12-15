import * as T from "three";
import type { EstadoTycoon } from "@/react-app/utils/games/tycoon";
import { BAIRROS_TY, CORES_TY, centroTy, type PlantaTy, type PontoTy } from "./MapaTycoon";

export type PeaoTy = PontoTy & { id:number; pos:number; pulso:number; falido:boolean };
export function criarCidadeTycoon(box:HTMLElement,hud:HTMLCanvasElement){
  let render:T.WebGLRenderer;
  try{render=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=render.domElement;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");box.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,2200);
  cena.background=new T.Color("#0a1725");cam.position.z=920;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.10;
  const luz=new T.DirectionalLight("#ffe1bc",2.2),frio=new T.DirectionalLight("#95c9ff",1.15);
  luz.position.set(-4,6,10);frio.position.set(5,-3,5);
  cena.add(luz,frio,new T.HemisphereLight("#c8deff","#2d281d",1.38));
  const cubo=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,4),copa=new T.SphereGeometry(1,9,7);
  const disco=new T.CylinderGeometry(1,1,1,20),pino=new T.ConeGeometry(1,1,16);
  for(const geo of [cone,disco,pino])geo.rotateX(Math.PI/2);
  const geos=[cubo,cone,copa,disco,pino];
  const base=new T.MeshStandardMaterial({color:"#fff",metalness:.20,roughness:.54});
  const fosco=new T.MeshBasicMaterial({color:"#fff",toneMapped:false});
  const sólidos=new T.InstancedMesh(cubo,base,540), placas=new T.InstancedMesh(cubo,fosco,325);
  const telhados=new T.InstancedMesh(cone,base,72), copas=new T.InstancedMesh(copa,base,54);
  const pés=new T.InstancedMesh(disco,base,60), peões=new T.InstancedMesh(pino,base,16);
  const malhas=[sólidos,placas,telhados,copas,pés,peões];
  for(const m of malhas){m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;cena.add(m);}
  const o=new T.Object3D(),tone=new T.Color();
  function inst(m:T.InstancedMesh,x:number,y:number,z:number,a:number,b:number,c:number,cor:string){
    if(m.count>=m.instanceMatrix.count)return;
    const i=m.count++;
    o.position.set(x,-y,z);o.scale.set(a,b,c);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,tone.set(cor));
  }
  let perdido=false;
  const perdeu=(ev:Event)=>{ev.preventDefault();perdido=true;tela.style.visibility="hidden";};
  const voltou=()=>{perdido=false;};tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  function prédio(x:number,y:number,s:number,andar:number,cor:string){
    const h=.20+andar*.075,dx=s*h*.19,dy=s*h*.31;
    inst(sólidos,x,y,1,s*.59,s*.63,s*h,cor);
    inst(sólidos,x+dx,y-dy,4,s*.54,s*.58,s*h,cor);
    inst(placas,x+dx,y-dy,8,s*.35,s*.32,.2,"#d5e4dd");
    for(let i=0;i<3;i++)inst(placas,x+s*(i-1)*.132,y+s*.288,8,s*.067,s*.07,.2,"#34596d");
    inst(telhados,x+dx,y-dy,12,s*.30,s*.28,s*.11,cor);
  }
  return {
    redimensionar(w:number,h:number,dpr:number){
      cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();render.setPixelRatio(dpr);render.setSize(w,h);
    },
    pintar(p:PlantaTy,e:EstadoTycoon,ps:PeaoTy[],destaque:number,tempo:number){
      if(perdido||render.getContext().isContextLost())return false;
      for(const m of malhas)m.count=0;
      const s=p.s,l=s*11;
      inst(sólidos,p.cx,p.cy+s*.23,-28,l+s*.45,l+s*.43,s*.35,"#152638");
      inst(sólidos,p.cx,p.cy,-18,l+s*.22,l+s*.24,s*.35,"#3b586b");
      inst(placas,p.cx,p.cy,-8,l,l,.36,"#172b37");
      const centro=(a:number,b:number)=>({x:p.x+(a+.5)*s,y:p.y+(b+.5)*s});
      const quadra=(x:number,y:number,larg:number,alt:number,cor:string)=>inst(placas,x,y,-4,larg,alt,.30,cor);
      for(let k=1;k<10;k++){
        for(const r of [2,5,8]){
          const v=centro(k,r),u=centro(r,k);
          quadra(v.x,v.y,s,s*.24,"#263d4d");quadra(u.x,u.y,s*.24,s,"#263d4d");
          if(k%3!==0){
            inst(placas,v.x,v.y,-2,s*.42,s*.021,.10,"#6e817d");
            inst(placas,u.x,u.y,-2,s*.021,s*.42,.10,"#6e817d");
          }
        }
      }
      for(let j=1;j<10;j++)for(let i=1;i<10;i++){
        if(i%3===2||j%3===2)continue;
        const v=centro(i,j);
        if((i<4||i>6)&&(j<4||j>6)){
          quadra(v.x,v.y,s*.87,s*.88,(i+j)%3===0?"#294f45":"#304655");
          if((i+j)%3===0){
            inst(pés,v.x,v.y+s*.10,2,s*.12,s*.12,s*.2,"#304b3c");
            inst(copas,v.x+s*.09,v.y-s*.10,9,s*.22,s*.22,s*.27,"#5b9b73");
          } else prédio(v.x,v.y,s*.92,1+(i*3+j*7)%5,BAIRROS_TY[(i+j*2)%10]);
        }
      }
      const plaza=centro(5,5);
      inst(sólidos,plaza.x,plaza.y,-.5,s*4.75,s*2.12,.8,"#274650");
      inst(placas,plaza.x,plaza.y,1,s*4.69,s*2.06,.4,"#112d3a");
      for(const a of [-1,1]){
        inst(placas,plaza.x,plaza.y+a*s*.94,4,s*4.42,s*.04,.4,"#8acfc1");
        inst(pés,plaza.x+a*s*2.12,plaza.y,4,s*.11,s*.11,.6,"#e6c07c");
      }
      for(const lote of e.lotes){
        const {x,y}=centroTy(lote.id,p),foco=lote.id===destaque;
        const dono=lote.dono===null?null:CORES_TY[lote.dono%8];
        const tex=lote.hipotecado?"#83909d":BAIRROS_TY[lote.grupo%BAIRROS_TY.length];
        inst(sólidos,x,y,-.6,s*.94,s*.94,s*.13,foco?"#f8ddb7":"#244052");
        inst(placas,x,y,5,s*.88,s*.87,.50,lote.hipotecado?"#929bac":"#d9e8e6");
        inst(placas,x,y-s*.30,6,s*.81,s*.18,.25,dono??tex);
        if(lote.casas>0&&!lote.hipotecado)for(let j=0;j<Math.min(lote.casas,5);j++){
          const ox=x+(j-(Math.min(lote.casas,5)-1)/2)*s*.108;
          inst(sólidos,ox,y-s*.299,7,s*.079,s*.113,s*.10,dono??tex);
          inst(telhados,ox,y-s*.326,9,s*.059,s*.067,s*.063,"#29394f");
        }
      }
      for(const b of ps){
        if(b.falido)continue;
        const cor=CORES_TY[b.id%8],r=s*.097,py=b.y-b.pulso;
        inst(pés,b.x,b.y,15,r*1.08,r*.85,.42,"#263749");
        inst(pés,b.x,py,17,r,r*.91,s*.073,cor);
        inst(peões,b.x,py-r*.34,19,r*.57,r*.70,s*.18,cor);
        inst(copas,b.x,py-r*.52,21,r*.55,r*.53,r*.51,cor);
        if(b.id===e.turno){const q=.95+.05*Math.sin(tempo*6);inst(pés,b.x,b.y,14,r*1.31*q,r*1.15*q,.44,"#ffe5a4");}
      }
      for(const m of malhas){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}
      try{render.render(cena,cam);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      malhas.forEach(m=>m.dispose());geos.forEach(g=>g.dispose());base.dispose();fosco.dispose();render.dispose();tela.remove();
    },
  };
}
