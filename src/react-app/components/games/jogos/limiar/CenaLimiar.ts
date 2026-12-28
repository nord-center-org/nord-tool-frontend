import * as T from "three";
import { ALTURA_LIMIAR as H,LARGURA_LIMIAR as W,type EstadoLimiar,type BiomaLimiar } from "@/react-app/utils/games/limiar";
import { COR_EL } from "@/react-app/utils/games/cartasLimiar";

export const PALETA_LIMIAR = {
  jardim:{nome:"Jardim das Ruínas",preto:"#101f23",fundo:"#203d37",piso:"#62706a",escuro:"#2a3a3d",luz:"#89e5b3",ouro:"#ffd698"},
  geada:{nome:"Estufas de Geada",preto:"#131c2b",fundo:"#24465a",piso:"#466b7a",escuro:"#2d3c5c",luz:"#9eeaff",ouro:"#b5ddff"},
  eclipse:{nome:"Ruínas do Eclipse",preto:"#21182a",fundo:"#423445",piso:"#62566d",escuro:"#322842",luz:"#e0a3ed",ouro:"#ffb68e"},
} as const;

export function criarCenaLimiar(palco:HTMLElement,hud:HTMLCanvasElement,bioma:BiomaLimiar,cores:readonly string[]){
  let gl:T.WebGLRenderer;try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}catch{return null;}
  const tela=gl.domElement;tela.setAttribute("aria-hidden","true");tela.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden";palco.insertBefore(tela,hud);
  const p=PALETA_LIMIAR[bioma],cena=new T.Scene(),cam=new T.OrthographicCamera(0,W,0,-H,.1,50);
  // Vista fixa em três quartos, sem girar os eixos dos controles.
  cam.position.set(W/2,-H/2-25,24);
  cam.lookAt(W/2,-H/2,0);
  cam.updateMatrixWorld();
  cena.background=new T.Color(p.preto);
  const proj=new T.Vector3();
  function enquadrar(w:number,h:number){
    const aspect=w/h, vertical=H*.5*Math.cos(Math.atan2(25,24))+2.05;
    const meioX=Math.max(W*.5+.8,vertical*aspect),meioY=meioX/aspect;
    cam.left=-meioX;cam.right=meioX;cam.bottom=-meioY;cam.top=meioY;
    cam.updateProjectionMatrix();
  }
  const sol=new T.DirectionalLight("#fff2d5",2.35),rim=new T.DirectionalLight("#8cdbdf",1.5);
  sol.position.set(-10,9,12);rim.position.set(6,-8,5);
  cena.add(sol,rim,new T.HemisphereLight("#d0e8fb","#53474d",1.45));
  gl.toneMapping=T.ACESFilmicToneMapping;
  const esfera=new T.SphereGeometry(1,12,9), dodeca=new T.DodecahedronGeometry(1), cubo=new T.BoxGeometry(), anel=new T.TorusGeometry(1,.056,7,36), disco=new T.CircleGeometry(1,30), oct=new T.OctahedronGeometry(1);
  const forma=new T.Shape();
  forma.moveTo(-.45,-.37);forma.lineTo(-.35,-.45);forma.lineTo(.35,-.45);forma.lineTo(.45,-.37);forma.lineTo(.45,.37);forma.lineTo(.35,.45);forma.lineTo(-.35,.45);forma.lineTo(-.45,.37);forma.closePath();
  const pedra=new T.ExtrudeGeometry(forma,{depth:.125,bevelEnabled:true,bevelSegments:1,bevelThickness:.056,bevelSize:.037,steps:1});
  const geometrias=[esfera,dodeca,cubo,anel,disco,oct,pedra],materiais:T.Material[]=[],lotes:T.InstancedMesh[]=[];
  function metal(cor:string,emissive=0,metalness=.12){
    const m=new T.MeshStandardMaterial({color:cor,roughness:metalness>.45?.44:.72,metalness,emissive:cor,emissiveIntensity:emissive});materiais.push(m);return m;
  }
  function plano(cor:string,op:number){
    const m=new T.MeshBasicMaterial({color:cor,transparent:true,opacity:op,depthWrite:false,toneMapped:false});materiais.push(m);return m;
  }
  function mesh(g:T.BufferGeometry,m:T.Material,pai:T.Object3D,x:number,y:number,z:number,a:number,b:number,c:number){
    const o=new T.Mesh(g,m);pai.add(o);o.position.set(x,-y,z);o.scale.set(a,b,c);return o;
  }
  function lote(g:T.BufferGeometry,m:T.Material,n:number){
    const o=new T.InstancedMesh(g,m,n);o.count=0;o.frustumCulled=false;lotes.push(o);cena.add(o);return o;
  }
  const d=new T.Object3D(), cor=new T.Color();
  function inst(o:T.InstancedMesh,x:number,y:number,z:number,a:number,b:number,c:number,tom?:string,rot=0){
    if(o.count>=o.instanceMatrix.count)return;
    d.position.set(x,-y,z);d.rotation.set(0,0,rot);d.scale.set(a,b,c);d.updateMatrix();
    const i=o.count++;o.setMatrixAt(i,d.matrix);if(tom)o.setColorAt(i,cor.set(tom));
  }
  function sync(o:T.InstancedMesh){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
  const escuro=metal(p.escuro,.08),bloco=metal(p.fundo,.08,.23),dourado=metal(p.ouro,.4,.48),vagaLuz=metal(p.luz,.76,.31);
  const neutro=metal("#ffffff"),neutroEmite=metal("#ffffff",.32),solo=metal(p.preto);
  mesh(cubo,solo,cena,W/2,H/2,-1.12,W,H,.47);
  const azulejo=lote(pedra,neutro,W*H);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=x+y*W;
    const trilha=Math.abs(x-W/2+.5)<2.4||Math.abs(y-H/2+.5)<1.6;
    const borda=Math.min(x,y,W-x-1,H-y-1)<2;
    const corPiso=bioma==="jardim"?(trilha?"#8d8470":borda?"#556646":p.piso):p.piso;
    const c=cor.set(corPiso).multiplyScalar(.78+(i*91%19)*.023).getHexString();
    inst(azulejo,x+.5,y+.5,-.84,.965,.965,1,"#"+c,(i%5===0?.016:0));
  }
  sync(azulejo);
  for(const y of [.16,H-.16])mesh(cubo,dourado,cena,W/2,y,-.40,W,.096,.20);
  for(const x of [.16,W-.16])mesh(cubo,dourado,cena,x,H/2,-.40,.096,H,.20);
  mesh(anel,bloco,cena,W/2,H/2,-.54,3.95,3.95,.16);
  mesh(anel,bloco,cena,W/2,H/2,-.54,3.32,3.32,.16);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,r=3.95;
    mesh(oct,vagaLuz,cena,W/2+Math.cos(a)*r,H/2+Math.sin(a)*r,-.43,.105,.105,.065);
  }
  for(const [x,y] of [[.64,.67],[W-.64,.67],[.64,H-.67],[W-.64,H-.67]]){
    mesh(pedra,escuro,cena,x,y,-.35,.89,.9,1.45);
    mesh(anel,dourado,cena,x,y,.26,.39,.39,.48);
    mesh(oct,vagaLuz,cena,x,y,.32,.24,.28,.3);
  }
  const debris=lote(dodeca,neutro,114);
  for(let i=0;i<114;i++){
    const pz=i%2?i*77%270/10+.5:i*49%170/10+.41;
    const x=i%2?pz:i%4===0?.36:W-.36,y=i%2?(i%4===1?.43:H-.43):pz;
    inst(debris,x,y,-.25,.08+(i*13%10)*.017,.07+(i*11%8)*.016,.12,i%3?p.escuro:p.luz,i*.17);
  }
  sync(debris);
  if(bioma==="jardim"){
    // Vergas e pilares estão fora da superfície jogável; nada esconde as criaturas.
    const granito=lote(pedra,neutro,85),musgo=lote(dodeca,neutro,98),erva=lote(oct,neutro,62);
    const tons=["#52665b","#647568","#758479","#455851"];
    for(let i=0;i<28;i++){
      const x=.55+i*.98, de=i%9===4||i%9===5?1:2;
      for(let j=0;j<de;j++)inst(granito,x,-.15,-.28+j*.29,.94,.61,1.9,tons[(i+j)%4],(i%3-1)*.06);
      if(i%3!==0)inst(musgo,x,-.16,-.08+de*.29,.42,.23,.085,i%2?"#617848":"#77974c",i*.2);
    }
    for(const centro of [4.2,14,23.8]){
      for(const lado of [-1,1])for(let n=0;n<4;n++)inst(granito,centro+lado*.83,-.55,-.23+n*.32,.49,.53,2.2,tons[n],.03*lado);
      for(let i=0;i<7;i++){
        const a=i*Math.PI/6;
        inst(granito,centro+Math.cos(a)*.82,-.55,.80+Math.sin(a)*.62,.44,.52,1.75,tons[i%4],Math.cos(a)*.40);
      }
    }
    for(let i=0;i<57;i++){
      const x=.5+(i*97%265)/10,y=i%2?H-.46+i%3*.16:.23+i%3*.14;
      const cor=i%7===0?"#d8b56a":i%3===0?"#84a76a":"#486c46";
      inst(erva,x,y,-.28+(i%5)*.043,.13+i%4*.066,.24+i%7*.06,.48,cor,i*1.91);
      if(i%2)inst(musgo,x,y,-.40,.31,.23,.14,"#56754c",i*.43);
    }
    for(const [x,y] of [[1.4,1.2],[26.4,1.2],[1.3,16.8],[26.5,17.0]]){
      inst(granito,x,y,-.36,.8,.62,1.5,"#858773",.1);
      inst(granito,x,y-.18,-.15,.6,.6,2.1,"#5f7764",.2);
      inst(musgo,x+.14,y-.03,-.02,.36,.31,.18,"#8a984d");
    }
    [granito,musgo,erva].forEach(sync);
  }
  const pedrasParede=lote(dodeca,neutro,30), lagos=lote(disco,plano(p.luz,.43),16), lagoBorda=lote(anel,vagaLuz,16);
  const sombra=lote(disco,plano("#08121a",.38),128),simbolos=lote(pedra,neutro,400);
  const membros=lote(esfera,neutro,380),brasões=lote(oct,neutroEmite,380),ameacas=lote(anel,neutroEmite,260);
  const pulsos=lote(esfera,neutroEmite,320),efeitos=lote(anel,neutroEmite,120);
  const dinâmicos=[pedrasParede,lagos,lagoBorda,sombra,simbolos,membros,brasões,ameacas,pulsos,efeitos];
  let perdido=false,morto=false,w0=0,h0=0,q0=0;
  function esconder(){tela.style.visibility="hidden";}
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;esconder();};const voltou=()=>{perdido=false;};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  const rosto=["#e1b89d","#9a674f","#deb28b","#875741"];
  const braço=(x:number,y:number,z:number,tx:number,ty:number,tz:number,tom:string,largura=.095)=>{
    const dx=tx-x,dy=ty-y,dz=tz-z;
    const len=Math.hypot(dx,dy,dz);
    if(len<.001)return;
    d.position.set((x+tx)/2,-(y+ty)/2,(z+tz)/2);
    d.quaternion.setFromUnitVectors(eixo,vet.set(dx/len,-dy/len,dz/len));
    d.scale.set(largura,len*.65,largura);d.updateMatrix();
    if(membros.count>=membros.instanceMatrix.count)return;
    const i=membros.count++;membros.setMatrixAt(i,d.matrix);membros.setColorAt(i,cor.set(tom));
  };
  const eixo=new T.Vector3(0,1,0),vet=new T.Vector3();
  const eliminados=new Map<number,{x:number;y:number;cor:string;t:number}>();
  let presentes=new Map<number,{x:number;y:number;cor:string}>(),passoAnterior=-1,andarAnterior=-1;
  function corMonstro(tipo:string){return tipo==="colosso"?"#8d4569":tipo==="vigia"?"#6c6090":tipo==="vesper"?"#43a49f":"#7b984f";}
  return {
    desenhar(e:EstadoLimiar,t:number,w:number,h:number,dpr:number,fx:readonly {x:number;y:number;r:number;c:string;t:number}[]){
      if(perdido||morto||gl.getContext().isContextLost()||w<1||h<1){esconder();return false;}
      const q=Math.min(1.45,dpr,Math.sqrt(1_130_000/(w*h)));
      if(w0!==w||h0!==h||q0!==q){w0=w;h0=h;q0=q;enquadrar(w,h);gl.setPixelRatio(q);gl.setSize(w,h,false);}
      if(passoAnterior>e.passo||andarAnterior!==e.andar){presentes.clear();eliminados.clear();}
      if(passoAnterior!==e.passo){
        const novos=new Map(e.monstros.map(m=>[m.id,{x:m.x,y:m.y,cor:corMonstro(m.tipo)}]));
        for(const [id,m] of presentes)if(!novos.has(id)&&eliminados.size<28)eliminados.set(id,{...m,t});
        presentes=novos;passoAnterior=e.passo;andarAnterior=e.andar;
      }
      dinâmicos.forEach(o=>o.count=0);
      for(const b of e.barreiras){
        if(b.tipo==="lago"){
          inst(lagos,b.x,b.y,-.23,b.r,b.r,1);
          inst(lagoBorda,b.x,b.y,-.16,b.r,b.r,.14);
          for(let i=0;i<3;i++)inst(ameacas,b.x,b.y,-.10,b.r*(.25+(t*.21+i/3)%1*.62),b.r*(.25+(t*.21+i/3)%1*.62),.3,p.luz);
        }else{
          inst(sombra,b.x,b.y+.14,-.16,b.r,b.r*.83,1);
          for(let i=0;i<4;i++){
            const a=i*Math.PI/2+.61;
            inst(pedrasParede,b.x+Math.cos(a)*b.r*.39,b.y+Math.sin(a)*b.r*.39,-.025,b.r*.59,b.r*.53,.47,p.escuro,a*.61);
          }
          inst(brasões,b.x+.04,b.y-.11,.43,b.r*.30,b.r*.29,.31,p.luz,t*.31);
        }
      }
      for(const m of e.monstros){
        const col=m.tipo==="colosso"?1.84:m.tipo==="vigia"?1.25:m.tipo==="vesper"?.83:1;
        const c=m.tipo==="colosso"?"#8d4569":m.tipo==="vigia"?"#6c6090":m.tipo==="vesper"?"#43a49f":"#7b984f",ac=m.tipo==="colosso"?"#ff86aa":m.tipo==="vigia"?"#d9a9ff":m.tipo==="vesper"?"#d0fff1":"#ded781";
        const mover=Math.sin(t*9+m.id)*.07*col;
        inst(sombra,m.x,m.y+.17,-.07,.43*col,.30*col,.8);
        inst(simbolos,m.x,m.y,.12,.70*col,.64*col,.48,c,mover);
        inst(membros,m.x,m.y-.24-mover,.48,.25*col,.25*col,.18,c);
        inst(brasões,m.x,m.y+.06,.58,.125*col,.17*col,.07,ac,t*.8);
        for(const j of [-1,1]){
          inst(membros,m.x+j*.34*col,m.y+.10+j*mover,.26,.14*col,.24*col,.16,c,j*.35);
          inst(brasões,m.x+j*.104*col,m.y-.29-mover,.64,.057*col,.048*col,.036,ac);
        }
        if(m.tipo==="colosso"||m.frio>e.passo)inst(ameacas,m.x,m.y,.07,.79*col,.73*col,.65,m.frio>e.passo?"#afe6ff":"#ff7d9d");
      }
      for(const [id,m] of eliminados){
        const f=(t-m.t)/.43;
        if(f>=1){eliminados.delete(id);continue;}
        inst(simbolos,m.x,m.y+.13*f,.09-.13*f,.69*(1-f*.35),.58,.46*(1-f),m.cor,f*1.18);
        inst(efeitos,m.x,m.y,-.20,.31+f*.46,.30+f*.33,.45,p.ouro);
      }
      for(const j of e.jogadores){
        const c=cores[j.id%8]??"#9bdef0",x=j.x,y=j.y;
        inst(sombra,x,y,-.29,.41,.33,1);
        if(j.hp<=0){
          inst(simbolos,x,y,-.16,.62,.25,.18,"#68737a",.62);
          inst(membros,x+.27,y-.17,-.09,.16,.145,.12,rosto[j.id%4]);
          if(j.resgate>0){
            const k=Math.min(1,j.resgate/110),r=.38+Math.sin(t*6)*.06;
            inst(efeitos,x,y,-.03,r,r,.55,"#9af0bf");
            for(let n=0;n<8;n++){
              if(n/8>k)break;
              const a=n*Math.PI/4+t*2;
              inst(brasões,x+Math.cos(a)*r,y+Math.sin(a)*r,.2+k*.5,.055,.055,.12,"#ceffcd");
            }
          }
          continue;
        }
        const f=j.estáAndando?Math.sin(t*19+j.id):0;
        const z=j.estáAndando?Math.abs(f)*.065:Math.sin(t*4+j.id)*.027;
        const tiro=e.passo-(j.sinal??0);
        const estalo=j.sinal&&tiro>=0&&tiro<12?1-tiro/12:0;
        const caindo=(j.dashAte??0)>e.passo;
        const mx=j.miraX??1,my=j.miraY??0,nx=-my,ny=mx;
        const frente=(d:number,l:number)=>({x:x+mx*d+nx*l,y:y+my*d+ny*l});
        for(const lado of [-1,1]){
          const quadril=frente(0,lado*.12),pé=frente(lado*f*.17,lado*.14);
          braço(quadril.x,quadril.y,.23+z,pé.x,pé.y,-.23+Math.max(0,lado*f)*.10,"#26352e",.105);
          inst(simbolos,pé.x,pé.y,-.23,.135,.205,.18,"#3d3429",Math.atan2(-my,mx)-Math.PI/2);
        }
        inst(membros,x,y,.35+z,.21,.22,.44,c);
        inst(simbolos,x,y,.26+z,.28,.24,.21,"#4a362b");
        const costas=frente(-.18,.13),aljava=frente(-.20,.24);
        braço(costas.x,costas.y,.21+z,aljava.x,aljava.y,.81+z,"#5c4934",.078);
        inst(membros,x,y,.79+z,.19,.19,.23,c);
        const face=frente(.13,0);
        inst(membros,face.x,face.y,.76+z,.132,.125,.145,rosto[j.id%4]);
        const ombroA=frente(0,-.18),ombroB=frente(0,.18);
        const maoA=frente(.45+estalo*.10,-.07),maoB=frente(.13-estalo*.15,.10);
        braço(ombroA.x,ombroA.y,.52+z,maoA.x,maoA.y,.51+z,c);
        braço(ombroB.x,ombroB.y,.52+z,maoB.x,maoB.y,.54+z,c);
        inst(membros,maoA.x,maoA.y,.51+z,.077,.072,.073,rosto[j.id%4]);
        inst(membros,maoB.x,maoB.y,.54+z,.071,.071,.071,rosto[j.id%4]);
        const b1=frente(.31+estalo*.10,-.07);
        braço(b1.x,b1.y,.82+z,maoA.x,maoA.y,.51+z,"#e1b574",.034);
        braço(maoA.x,maoA.y,.51+z,b1.x,b1.y,.20+z,"#e1b574",.034);
        braço(b1.x,b1.y,.82+z,maoB.x,maoB.y,.54+z,"#f8e8b8",.011);
        braço(maoB.x,maoB.y,.54+z,b1.x,b1.y,.20+z,"#f8e8b8",.011);
        if(caindo)inst(efeitos,x,y,-.19,.55,.49,.24,"#c8f5e2");
        if(j.escudo>0)inst(ameacas,x,y,-.11,.55,.55,.55,"#97eee2");
        (j.órbitas??[]).forEach((f,i)=>{
          const a=e.passo*.047+i*Math.PI*2/Math.max(1,j.órbitas.length);
          inst(brasões,x+Math.cos(a)*1.32,y-Math.sin(a)*1.32,.17,.145,.145,.135,f==="prisma"?"#ffe5a3":f==="cura"?"#94f1b4":COR_EL[f],t*1.5);
        });
      }
      for(const p0 of e.pulsos){
        const a=Math.atan2(-p0.vy,p0.vx),c=p0.inimigo?"#fd93a0":p0.elementos[0]?COR_EL[p0.elementos[0]]:"#fce5a2";
        inst(pulsos,p0.x,p0.y,.66,(p0.r??.12)*(p0.inimigo?1.35:2.3),p0.r??.12,.10,c,a);
      }
      for(const it of e.itens){
        inst(brasões,it.x,it.y+Math.sin(t*4+it.id)*.07,.32,.14,.18,.15,it.tipo==="coração"?"#9bf3a9":"#e9a9fc",t*1.7);
        inst(ameacas,it.x,it.y,.06,.25,.25,.25,it.tipo==="coração"?"#9bf3a9":"#e9a9fc");
      }
      for(const k of fx){
        const r=Math.max(.14,k.r*Math.min(1.25,.42+k.t*3.4));
        inst(efeitos,k.x,k.y,.73,r,r,.6,k.c,t*.9);
      }
      dinâmicos.forEach(sync);
      try{gl.render(cena,cam);tela.style.visibility="";return true;}catch{esconder();return false;}
    },
    ponto(x:number,y:number,z:number,w:number,h:number){
      proj.set(x,-y,z).project(cam);
      return {x:(proj.x*.5+.5)*w,y:(.5-proj.y*.5)*h};
    },
    esconder,
    destruir(){if(morto)return;morto=true;tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);lotes.forEach(o=>o.dispose());geometrias.forEach(g=>g.dispose());materiais.forEach(m=>m.dispose());gl.dispose();gl.forceContextLoss();tela.remove();},
  };
}
