import * as T from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";
import {bancadaMob} from "./malhasBestiario.ts";
const ferro="#4d5c70",zinco="#86939f",breu="#313d50",latão="#ab8565";
export function carcereiroFerrolho(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="trovao:carcereiro:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.828,-.017]),m=bancadaMob(c);
 const mf=bancadaMob(junta(c,"fechadura",[0,.88,.271]));

  const chapa=new RoundedBoxGeometry(.58,.66,.35,4,.048),p=chapa.getAttribute("position"),rgb:number[]=[];
  const aço=new T.Color("#68778b"),bebida=new T.Color("#5f493f");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const c=aço.clone().lerp(bebida,.16+.27*Math.max(0,Math.sin(x*28+y*21+z*9)*Math.sin(y*57-z*23))+.16*Math.min(1,(x/.29)**4));
    rgb.push(c.r,c.g,c.b);
  }
  chapa.setAttribute("color",new T.Float32BufferAttribute(rgb,3));
  m.malha(chapa,"#dbe4ef",[0,.828,-.017]);
  m.malha(new RoundedBoxGeometry(.489,.531,.091,3,.032),breu,[0,.827,.173]);
  m.galho(zinco,[[-.194,1.101,-.035,.057],[-.182,1.262,-.032,.053],[-.136,1.427,-.027,.050],[0,1.478,-.024,.052],[.151,1.412,-.034,.051],[.193,1.214,-.035,.052],[.203,1.095,-.034,.054]],12);
  m.malha(new RoundedBoxGeometry(.445,.266,.035,3,.022),ferro,[0,.786,.232]);
  m.malha(new T.BoxGeometry(.084,.086,.022),breu,[0,.843,.261]);
  m.ovo(breu,[0,.880,.270],[.068,.050,.017]);
  const fechadura=mf.malha(new T.TorusGeometry(.072,.010,6,22),latão,[0,.88,.271]);fechadura.scale.y=.77;
  m.galho("#9badbd",[[-.147,.976,.233,.009],[-.054,.974,.239,.010],[.045,.974,.239,.009],[.150,.979,.234,.008]],6);
  for(const s of [-1,1]){
    for(const y of [.626,.738,.954,1.067]){
      const o=m.malha(new T.CylinderGeometry(.022,.024,.022,8),latão,[s*.237,y,.217]);o.rotation.x=Math.PI/2;
    }
    m.olho(s*.088,1.009,.232,.040,"#b4d9f2");
    const a=junta(c,"ombro:"+s,[s*.309,.972,.004]),ma=bancadaMob(a),mb=bancadaMob(junta(a,"cotovelo:"+s,[s*.449,.673,.079]));ma.ovo(ferro,[s*.320,.966,.002],[.091,.093,.104]);
    ma.galho(breu,[[s*.309,.972,.004,.075],[s*.401,.823,.012,.067],[s*.449,.673,.079,.057]],9);mb.galho(breu,[[s*.449,.673,.079,.057],[s*.461,.641,.102,.057],[s*.475,.479,.156,.047]],9);
    ma.ovo(zinco,[s*.449,.673,.079],[.079,.071,.078],-.09);
    mb.malha(new RoundedBoxGeometry(.193,.153,.142,3,.029),ferro,[s*.472,.475,.159]).rotation.z=s*.22;
    for(let j=0;j<3;j++)mb.galho(zinco,[[s*(.411+j*.059),.441,.179,.026],[s*(.418+j*.052),.386,.213,.022],[s*(.429+j*.051),.379,.186,.011]],6);
    const u=junta(c,"coxa:"+s,[s*.152,.548,.001]),mu=bancadaMob(u),ml=bancadaMob(junta(u,"joelho:"+s,[s*.195,.371,-.032]));mu.galho(ferro,[[s*.152,.548,.001,.097],[s*.195,.371,-.032,.083]],10);mu.ovo(ferro,[s*.195,.371,-.032],[.083,.083,.083]);ml.galho(ferro,[[s*.195,.371,-.032,.083],[s*.202,.159,.071,.070],[s*.217,.063,.091,.058]],10);
    ml.malha(new RoundedBoxGeometry(.169,.113,.235,3,.025),breu,[s*.214,.061,.143]);
    for(let j=0;j<3;j++)ml.galho(latão,[[s*(.158+j*.055),.095,.186,.010],[s*(.158+j*.055),.064,.247,.007]],4);
    for(let j=0;j<3;j++){
      const o=bancadaMob(junta(a,"argola:"+s+":"+j,[s*(.309+j*.028),.788-j*.071,.181+j*.022])).malha(new T.TorusGeometry(.049,.010,5,17),j%2?latão:zinco,[s*(.309+j*.028),.788-j*.071,.181+j*.022]);o.rotation.set(.13,j%2?.79:0,s*.20);
    }
  }
}
