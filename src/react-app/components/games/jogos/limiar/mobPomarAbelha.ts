import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function abelhaDaFlorada(g0:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:abelha:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g0,"corpo",[0,1.202,.031]),m=bancadaMob(c),h=artic(c,"cabeca",[0,1.221,.276]),mh=bancadaMob(h),ma=bancadaMob(artic(c,"abdomen",[0,1.202,-.19])),fl=artic(c,"flor",[0,1.398,.029]),mf=bancadaMob(fl);

  const lenho="#453143", mel="#c99253", listras="#79443a", rosa="#dab698", musgo="#7d8e54";
  const geo=new T.SphereGeometry(1,30,22);
  const ps=geo.getAttribute("position"), cores:number[]=[];
  for(let i=0;i<ps.count;i++){
    const t=ps.getZ(i),x=ps.getX(i);
    const onda=Math.cos((t+.033*Math.cos(x*8))*Math.PI*3.7);
    const cor=new T.Color(mel).lerp(new T.Color(listras),T.MathUtils.smoothstep(onda,.03,.37)*.94);
    cor.multiplyScalar(.916+Math.sin(ps.getY(i)*33+t*12)*.065);
    cores.push(cor.r,cor.g,cor.b);
  }
  geo.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  const abd=ma.malha(geo,"#fff",[0,1.127,-.427]);abd.scale.set(.32,.325,.48);abd.rotation.x=.21;abd.material.vertexColors=true;
  m.ovo(mel,[0,1.202,.031],[.277,.28,.327],-.15);
  mh.ovo(lenho,[0,1.221,.276],[.255,.218,.202],-.10);
  for(const s of [-1,1]){
    mh.ovo("#6e5069",[s*.159,1.274,.422],[.10,.113,.074],-.1);
    mh.ovo("#c9af88",[s*.178,1.298,.473],[.019,.021,.012],0,true);
    const mt=bancadaMob(artic(h,"antena:"+s,[s*.107,1.375,.345]));mt.galho(lenho,[[s*.107,1.375,.345,.028],[s*.164,1.511,.377,.021],[s*.246,1.566,.435,.010]],8);
    mt.ovo(rosa,[s*.248,1.569,.438],[.029,.025,.025]);
    for(let i=0;i<3;i++){
      const z=.206-i*.208,y=1.099-i*.046,x=s*(.33+.055*i);
      const mp=bancadaMob(artic(c,"pata:"+s+":"+i,[s*.147,y,z]));mp.galho(lenho,[[s*.147,y,z,.051],[x,y-.132,z+.027,.038],[x+s*.073,y-.316,z+.159,.017],[x+s*.037,y-.377,z+.239,.012]],8);
      if(i===2){
        mp.ovo("#dab368",[x+s*.023,y-.134,z+.005],[.115,.135,.12]);
        for(let j=0;j<3;j++){
          const t=j*2*Math.PI/3;
          mp.ovo(rosa,[x+s*.102,y-.134+.067*Math.cos(t),z+.068*Math.sin(t)],[.031,.043,.040]);
        }
      }
    }
    for(let k=0;k<2;k++){
      const a=new T.Shape();
      a.moveTo(0,0);a.bezierCurveTo(.13,.153,.39,.393,.69,.459);
      a.bezierCurveTo(.981,.486,1.098,.318,.987,.201);a.bezierCurveTo(.782,-.01,.385,-.009,0,0);
      const g=new T.ShapeGeometry(a,17);
      g.scale(s*(k===0?.994:.77),k===0?.87:.68,1);
      const as=bancadaMob(artic(c,"asa:"+s+":"+k,[s*.127,1.318,-.019-k*.142]));const asa=as.malha(g,k===0?"#bbd8cc":"#d3bebe",[s*.127,1.318,-.019-k*.142]);
      asa.rotation.x=-.87-k*.15;asa.rotation.z=s*(.21-k*.35);
      asa.material.side=T.DoubleSide;asa.material.transparent=true;asa.material.opacity=k===0?.66:.57;asa.material.depthWrite=false;
      asa.updateMatrix();
      const local=(x:number,y:number)=>new T.Vector3(x*s*(k===0?.994:.77),y*(k===0?.87:.68),.011).applyMatrix4(asa.matrix).toArray() as [number,number,number];
      for(const [p,x,y] of [[.31,.88,.316],[.23,.846,.153],[.095,.56,.064],[.33,.59,.415]]){
        as.galho("#969e90",[[...local(.028,.009),.006],[...local(.34,p*.61),.008],[...local(x,y),.003]],6);
      }
    }
  }
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    bancadaMob(artic(fl,"petala:"+j,[.065*Math.cos(a),1.351,.032+.065*Math.sin(a)])).ovo(rosa,[.144*Math.cos(a),1.351+.04*Math.sin(a),.032+.137*Math.sin(a)],[.069,.033,.071],-.24+j*.16);
  }
  mf.ovo(musgo,[0,1.398,.029],[.064,.057,.065]);
}
