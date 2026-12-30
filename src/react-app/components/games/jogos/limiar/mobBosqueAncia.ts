import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const líquen="#7f9a7d",casca="#70654c", amarelo="#b9b083", escuro="#39473d";
function pedraTeto(m:BancadaMob){
  const g=new T.DodecahedronGeometry(1,1),p=g.getAttribute("position"),rgb:number[]=[];
  const b=new T.Color("#4b6966"),alto=new T.Color("#97a178");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.069*Math.cos(x*19+y*15+z*7);
    p.setXYZ(i,x*.88*k,1.755+y*.164+.056*Math.sin(x*3+z*8),z*.468*k);
    const c=b.clone().lerp(alto,.19+Math.max(0,y*.35)+.22*Math.sin(z*22+x*11)**2);
    rgb.push(c.r,c.g,c.b);
  }
  g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();m.malha(g,"#e7eadb");
}
function saia(c:T.Group,s:number){
  for(let i=0;i<9;i++){
    const x=s*(.127+i*.074),y=1.349-.043*Math.abs(i-3),z=-.041+.162*Math.sin(i*.77);
    const j=new T.Group(),q=new T.Group();j.name="bosque:ancia:saia:"+s+":"+i;j.position.set(s*.201,1.467,z-.013);q.position.copy(j.position).negate();j.add(q);c.add(j);const m=bancadaMob(q);
    m.galho(casca,[[s*.201,1.467,z-.013,.038],[x,y,z,.041],[x+s*.047,y-.171,z+.019,.030],[x+s*.078,y-.485-.051*Math.cos(i*3),z+.084,.009]],7);
    for(let j=0;j<2;j++){
      const y2=y-.149-j*.161,x2=x+s*.045*(j+1),z2=z+.032*j;
      m.folha(i%3===0?"#a8b185":líquen,[x2,y2,z2],[x2+s*.112,y2-.06,z2+.044],[x2+s*.188,y2-.155,z2+.07],.063-j*.019,amarelo);
    }
  }
}
export function anciaDaLaje(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="bosque:ancia:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const teto=junta(g,"laje",[0,1.755,0]),c=junta(g,"corpo",[0,1.693,-.024]),m=bancadaMob(c);
  pedraTeto(bancadaMob(teto));
  m.galho(casca,[[0,1.693,-.024,.223],[.076,1.466,-.053,.231],[.036,1.218,-.060,.246],[0,.975,-.041,.241],[-.043,.738,-.011,.182],[-.061,.538,.013,.081]],16);
  m.ovo(escuro,[.010,1.051,.143],[.219,.193,.112],-.09);
  m.galho(casca,[[-.224,1.105,.141,.059],[-.180,1.201,.190,.054],[-.052,1.225,.225,.042],[.077,1.235,.211,.046],[.205,1.152,.167,.049]],9);
  m.galho("#8f805d",[[-.163,.988,.203,.018],[-.077,.951,.239,.025],[.048,.937,.241,.022],[.174,.981,.218,.016]],8);
  for(const s of [-1,1]){
    saia(c,s);
    m.olho(s*.087,1.113,.238,.041,"#c1ce8b");
    for(let j=0;j<3;j++){
      const x=s*(.071+j*.035);
      m.galho("#8e7c5f",[[x+.021,1.547,.145,.009],[x+.063,1.424,.164,.012],[x+.041,1.275,.146,.008]],5);
    }
    const r=junta(c,"ancora:"+s,[s*.156,1.405,-.095]),mr=bancadaMob(r);mr.galho(casca,[[s*.156,1.405,-.095,.093],[s*.476,1.588,-.102,.073],[s*.684,1.656,-.112,.054],[s*.738,1.765,-.115,.029],[s*.653,1.874,-.092,.013]],9);
    mr.galho("#8d855f",[[s*.158,1.560,.012,.066],[s*.315,1.664,.163,.053],[s*.495,1.759,.259,.041],[s*.652,1.836,.259,.022]],8);
    const a=junta(c,"braco:"+s,[s*.171,1.022,.027]),b=junta(a,"cotovelo:"+s,[s*.294,.843,.148]),ma=bancadaMob(a),mb=bancadaMob(b);ma.galho(escuro,[[s*.171,1.022,.027,.077],[s*.294,.843,.148,.068]],10);mb.ovo(escuro,[s*.294,.843,.148],[.070,.070,.070]);mb.galho(escuro,[[s*.294,.843,.148,.068],[s*.438,.730,.277,.060],[s*.505,.605,.332,.044]],10);
    for(let j=0;j<3;j++)mb.galho(casca,[[s*(.467+j*.040),.626,.329,.030],[s*(.496+j*.044),.561,.416,.019],[s*(.469+j*.043),.461-.017*j,.441,.006]],7);
  }
  for(let j=0;j<5;j++){
    const x=(j-2)*.072,z=-.044+.028*j;
    bancadaMob(junta(c,"raiz:"+j,[x,.771,z])).galho(casca,[[x,.771,z,.070],[x*.64,.592,z+.019,.055],[x*1.48,.404,z+.118,.036],[x*2.12,.327+.03*Math.cos(j*3),z+.186,.008]],8);
  }
}
