import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function majestadeDoTrumeau(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:majestade:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.43,.02]);

  type V=[number,number,number];
  const ouro="#b58a52", claro="#e0b679", flor="#914e71", madeira="#3f273d", sombra="#211a31";
  function arco(w:number,h:number) {
    const a=w/2; const s=new T.Shape();
    s.moveTo(-a,0);s.lineTo(-a,.65*h);s.bezierCurveTo(-a,.91*h,-.25*w,.86*h,0,h);
    s.bezierCurveTo(.25*w,.86*h,a,.91*h,a,.65*h);s.lineTo(a,0);s.quadraticCurveTo(0,-h*.055,-a,0);s.closePath();return s;
  }
  for(const s of [-1,0,1]){
    const meio=s===0, w=meio?1.17:.70, h=meio?1.91:1.36, x=s*.824, y=meio?.43:.51, z=meio?.02:.15, rot=-s*.37;
    const painel=artic(c,"painel:"+s,[meio?0:s*.49,y,z]),m=bancadaMob(painel);const v=(u:number,b:number,c:number):V=>[x+u*Math.cos(rot)+c*Math.sin(rot),y+b,z-u*Math.sin(rot)+c*Math.cos(rot)];
    function placa(shape:T.Shape,color:string,depth:number,frente:number,bevel=.02){
      const geom=new T.ExtrudeGeometry(shape,{depth,bevelSize:bevel,bevelThickness:bevel,bevelEnabled:true,bevelSegments:2,curveSegments:9});
      const t=m.malha(geom,color,v(0,0,frente));t.rotation.y=rot;return t;
    }
    placa(arco(w,h),madeira,.143,-.104,.031);
    placa(arco(w*.925,h*.955),ouro,.039,.045,.025);
    placa(arco(w*.820,h*.895),sombra,.009,.093,.009);
    const g=arco(w*.744,h*.876);
    const area=new T.ShapeGeometry(g,11), pos=area.getAttribute("position");
    const rgb:number[]=[];const roxo=new T.Color("#604e8d"),azul=new T.Color("#a4bfde");
    for(let i=0;i<pos.count;i++){
      const t=T.MathUtils.clamp(.38+pos.getX(i)*.62+pos.getY(i)/h*.52,0,1);
      const c=roxo.clone().lerp(azul,t);rgb.push(c.r,c.g,c.b);
    }
    area.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
    const espelho=m.malha(area,"#ffffff",v(0,0,.125));espelho.rotation.y=rot;
    espelho.material.vertexColors=true;espelho.material.metalness=.46;espelho.material.roughness=.27;
    const brilho:[number,number,number][] = [[-.325,.19,.133],[-.326,.44,.133],[.281,.80,.133],[.32,.77,.133]];
    const refl=new T.BufferGeometry();
    refl.setAttribute("position",new T.Float32BufferAttribute(brilho.flatMap(([u,b,c])=>v(u*w,b*h,c)),3));refl.setIndex([0,1,2,0,2,3]);refl.computeVertexNormals();
    const reflexo=m.malha(refl,"#bbc6e2");reflexo.material.side=T.DoubleSide;reflexo.material.transparent=true;reflexo.material.opacity=.19;
    for(const k of [-1,1]){
      const coluna=.458*w*k;
      m.galho(claro,[[...v(coluna,.052,.047),.018],[...v(coluna,.36*h,.050),.023],[...v(coluna,.636*h,.043),.019]],8);
      for(let i=0;i<5;i++){
        const p=v(k*w*(.16+.053*i),h*(.95-.035*i),.066);
        const petala=m.ovo(i%2===0?claro:ouro,p,[.045,.079,.025]);
        petala.rotation.y=rot;petala.rotation.z=k*(.44+.153*i);
      }
      const sapata=v(k*.38*w,.031,.015);
      const mp=bancadaMob(artic(painel,"pe:"+s+":"+k,sapata));mp.galho(madeira,[[...sapata,.082],[...v(k*.464*w,-.18,.16),.073],[...v(k*.523*w,.062-y,.316),.052]],10);
      if(meio) {
        const mb=bancadaMob(artic(painel,"apoio:"+k,v(k*.34*w,.65,-.08)));mb.galho(madeira,[[...v(k*.34*w,.65,-.08),.069],[...v(k*.39*w,.23,-.31),.063],[...v(k*.48*w,.05-y,-.53),.05]],8);
        mb.ovo(ouro,v(k*.49*w,.042-y,-.58),[.083,.042,.093]);
      }
      const b=v(k*.532*w,.052-y,.329);
      mp.ovo(ouro,b,[.091,.052,.108]);
    }
    const cr=bancadaMob(artic(painel,"cristal:"+s,v(0,h*.975,.12)));cr.gema(meio?"#aa6eac":flor,v(0,h*.975,.12),[w*.095,h*.075,.046]);
    if(meio) {
      m.ovo(sombra,v(0,1.15,.122),[.232,.253,.077]);
      m.ovo("#c4c1ce",v(0,1.17,.175),[.195,.193,.072],-.12);
      m.ovo(madeira,v(.027,1.036,.19),[.052,.072,.030]);
      for(const k of [-1,1]) {
        m.ovo(sombra,v(k*.084,1.197,.232),[.048,.021,.021],-.19*k);
        m.ovo("#e2ad75",v(k*.081,1.198,.252),[.022,.010,.009],0,true);
        m.galho(claro,[[...v(k*.036,1.29,.221),.013],[...v(k*.122,1.287,.225),.020],[...v(k*.199,1.414,.185),.027],[...v(k*.268,1.42,.156),.012]],9);
        const coroa=v(k*.117,1.39,.181);m.gema(ouro,coroa,[.045,.089,.031]);
      }
      m.gema(flor,v(0,1.414,.204),[.058,.096,.044]);
    } else {
      for(const b of [.36,.49,.63]){
        const p=v(.06*s,b,.139);
        const a=m.malha(new T.TorusGeometry(.096-(b-.36)*.20,.009,7,24),claro,p);a.rotation.set(.39,rot+.30*s,b*s);
      }
      for(const b of [.21,.56,.86]){
        const p=v(-s*w*.468,b,.015), d=m.malha(new T.CylinderGeometry(.045,.045,.09,10),ouro,p);d.rotation.z=.13*s;
      }
    }
  }
  for(const s of [-1,1]){
    const br=artic(c,"braco:"+s,[s*.47,1.61,.13]),ma=bancadaMob(br),mf=bancadaMob(artic(br,"cotovelo:"+s,[s*.95,1.64,.26]));ma.galho(madeira,[[s*.47,1.61,.13,.092],[s*.95,1.64,.26,.071]],10);mf.galho(madeira,[[s*.95,1.64,.26,.071],[s*1.21,1.42,.40,.061],[s*1.39,1.22,.52,.041]],10);
    ma.galho(claro,[[s*.52,1.661,.175,.025],[s*.95,1.693,.31,.024]],8);mf.galho(claro,[[s*.95,1.693,.31,.024],[s*1.252,1.435,.447,.023],[s*1.401,1.257,.542,.018]],8);
    for(let i=0;i<3;i++)mf.galho(ouro,[[s*1.38,1.237,.53,.032],[s*(1.43+i*.059),1.06+i*.05,.59,.025],[s*(1.54+i*.048),1.076+i*.084,.672,.011]],8);
  }
}
