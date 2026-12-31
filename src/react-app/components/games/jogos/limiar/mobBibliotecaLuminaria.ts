import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const cobre="#a77744",escuro="#3d3b2d",broto="#757854";
type D=[number,number,number,number];

function lampiao(m:BancadaMob,lanterna:BancadaMob){
  const centro:[number,number,number]=[0,.936,.162];
  m.galho(escuro,[[0,.58,-.216,.076],[-.048,.773,-.235,.056],[-.046,1.147,-.164,.041],[-.009,1.317,-.003,.032],[0,1.288,.161,.021],[0,1.205,.163,.014]],9);
  m=lanterna;const g=new T.LatheGeometry([new T.Vector2(.064,0),new T.Vector2(.135,.031),new T.Vector2(.178,.106),new T.Vector2(.165,.176),new T.Vector2(.091,.216),new T.Vector2(.024,.237)],22);
  m.malha(g,cobre,[0,1.030,.162]).material.roughness=.51;
  const vidro=new T.MeshPhysicalMaterial({color:"#d79f4c",transparent:true,opacity:.27,roughness:.40,metalness:0,side:T.DoubleSide,depthWrite:false});
  const casulo=m.malha(new T.LatheGeometry([new T.Vector2(.065,-.103),new T.Vector2(.108,-.080),new T.Vector2(.134,-.004),new T.Vector2(.135,.052),new T.Vector2(.104,.092)],22),"#ceab5d",centro);
  casulo.material=vidro;
  m.gema("#fbc96e",[0,.937,.162],[.047,.058,.047]).name="biblioteca:luminaria:gema";
  for(let i=0;i<6;i++){
    const a=i/6*2*Math.PI, r=(l:number,y:number):D=>[l*Math.cos(a),y,.162+l*Math.sin(a),.011];
    m.galho(cobre,[r(.105,1.042),r(.131,.950),r(.105,.865),r(.055,.833)],7);
  }
  const g2=new T.LatheGeometry([new T.Vector2(.023,0),new T.Vector2(.06,.031),new T.Vector2(.105,.047),new T.Vector2(.086,.081)],18);
  m.malha(g2,cobre,[0,.793,.162]);
  const a=m.malha(new T.TorusGeometry(.117,.012,6,24),cobre,[0,1.037,.162]);a.rotation.x=Math.PI/2;
  const b=m.malha(new T.TorusGeometry(.056,.012,6,18),cobre,[0,1.231,.162]);b.rotation.y=.22;
}
export function luminariaMargem(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:luminaria:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.385,-.047]),m=bancadaMob(c),haste=junta(c,"haste",[0,.58,-.216]),lanterna=junta(haste,"lanterna",[0,1.205,.163]);
  m.ovo("#514731",[0,.385,-.047],[.232,.201,.304],.11);
  m.ovo("#635c3c",[0,.46,-.121],[.205,.212,.249],-.19);
  m.ovo("#514731",[0,.356,.213],[.171,.119,.204],-.16);
  lampiao(bancadaMob(haste),bancadaMob(lanterna));
  for(const s of [-1,1]){
    m.olho(s*.101,.39,.362,.028,"#f3ba63");
    for(let k=0;k<3;k++){
      const z=.173-k*.172, x=.292+k*.036;
      const p:[number,number,number]=[s*.151,.431,z],q:[number,number,number]=[s*x,.304,z-.036],a=junta(c,"pata:"+s+":"+k,p),b=junta(a,"joelho:"+s+":"+k,q),ma=bancadaMob(a),mb=bancadaMob(b);
      ma.galho(escuro,[[...p,.060],[...q,.049]],9);mb.galho(escuro,[[...q,.049],[s*(x+.047),.158,z+.024,.033],[s*(x+.072),.017,z+.121,.018],[s*(x+.112),.011,z+.158,.005]],9);
      ma.galho("#a18b5a",[[s*.177,.450,z,.012],[s*x,.33,z-.027,.014]],5);mb.galho("#a18b5a",[[s*x,.33,z-.027,.014],[s*(x+.045),.177,z+.027,.009]],5);
      bancadaMob(junta(c,"folha:"+s+":"+k,[s*.105,.593-k*.023,z-.055])).folha(broto,[s*.105,.593-k*.023,z-.055],[s*.202,.66-k*.02,z-.10],[s*.281,.619-k*.01,z-.13],.051,"#a49d63");
    }
    bancadaMob(junta(c,"antena:"+s,[s*.055,.389,.346])).galho("#8c7448",[[s*.055,.389,.346,.019],[s*.151,.394,.408,.018],[s*.209,.333,.472,.010],[s*.244,.341,.501,.005]],6);
  }
}
