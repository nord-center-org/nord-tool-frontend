import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function piscoDaFigueira(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:pisco:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.48,.015]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.66,.19]),mh=bancadaMob(h),ca=artic(c,"cauda",[0,.582,-.25]);

  const musgo="#5b7252", escuro="#35473f", folha="#85905c", vinho="#894656", figo="#b56568", palha="#d6ac78";
  const peito = m.ovo(musgo,[0,.48,.015],[.345,.395,.45],.17);
  peito.material.roughness=.84;
  m.ovo(figo,[0,.485,.246],[.282,.315,.292],-.22);
  m.ovo("#c27869",[0,.458,.366],[.217,.239,.183],-.17);
  const coroa=new T.SphereGeometry(1,24,18), vertices=coroa.getAttribute("position"), cores:number[]=[];
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
    const sobrancelha=Math.exp(-((y-.12-.07*Math.cos(5*x))**2)*89)*T.MathUtils.smoothstep(z,.12,.62);
    const frente=T.MathUtils.smoothstep(z,.64,.91)*(1-T.MathUtils.smoothstep(y,.08,.33));
    const tom=new T.Color(musgo).lerp(new T.Color(vinho),sobrancelha*.86).lerp(new T.Color("#66566a"),frente*.95);
    cores.push(tom.r,tom.g,tom.b);
  }
  coroa.setAttribute("color",new T.Float32BufferAttribute(cores,3));
  const cabeca=mh.malha(coroa,"#fff",[0,.794,.19]);cabeca.scale.set(.264,.217,.251);cabeca.rotation.x=-.15;
  cabeca.material.vertexColors=true;
  for(const s of [-1,1]){
    mh.ovo(escuro,[s*.193,.746,.368],[.082,.087,.057]);
    mh.olho(s*.214,.767,.406,.048,"#f2b272");
    mh.galho(palha,[[s*.138,.805,.403,.015],[s*.181,.837,.373,.021],[s*.242,.826,.287,.016],[s*.244,.809,.249,.009]],8);
    const a=artic(c,"asa:"+s,[s*.257,.496,-.149]),ma=bancadaMob(a);const asa=ma.ovo(musgo,[s*.257,.496,-.149],[.14,.234,.389],-.31);asa.rotation.z=s*.19;
    for(let i=0;i<5;i++){
      const x=s*(.315-.015*i);
      const pena=bancadaMob(artic(a,"pena:"+s+":"+i,[x,.443+i*.066,-.09])).ovo(i%2?folha:escuro,[x,.443+i*.066,-.231-i*.017],[.064,.063,.28-i*.013],-.31+i*.035);
      pena.rotation.z=-s*.15;
    }
    const mp=bancadaMob(artic(c,"perna:"+s,[s*.141,.267,.027]));mp.galho("#8d654e",[[s*.141,.267,.027,.042],[s*.151,.148,-.037,.029],[s*.157,.045,.022,.024]],9);
    for(let i=-1;i<=1;i++){
      const x=s*.157+i*.061;
      mp.galho("#84573f",[[s*.157,.048,.022,.026],[x,.033,.133,.019],[x+i*.021,.016,.201-.022*Math.abs(i),.014]],7);
    }
    mp.galho("#84573f",[[s*.157,.05,.022,.021],[s*.162,.031,-.063,.018],[s*.176,.015,-.121,.015]],7);
  }
  for(let i=-2;i<=2;i++){
    const pena=bancadaMob(artic(ca,"rabo:"+i,[i*.083,.582,-.25])).ovo(i%2?folha:escuro,[i*.083,.582+Math.abs(i)*.029,-.498],[.082,.043,.308],.42+i*.02);
    pena.rotation.y=-.17*i;
  }
  const bico=mh.malha(new T.ConeGeometry(.069,.214,10),"#52403f",[0,.724,.523]);
  bico.rotation.x=1.75;bico.scale.z=.59;
  mh.galho("#9d734c",[[-.043,.716,.466,.008],[0,.70,.608,.007],[.043,.716,.466,.008]],7);
  const semente=new T.SphereGeometry(1,7,5);
  for(let j=0;j<5;j++) for(let i=-2;i<=2;i++){
    const x=i*(.049+j*.005)+(j%2===0?.008:-.013), y=.352+j*.061;
    const z=.366+.178*Math.sqrt(Math.max(0,1-(x/.217)**2-((y-.458)/.239)**2))-.013;
    const ponto=m.malha(semente,(j+i)%3===0?palha:vinho,[x,y,z]);ponto.scale.set(.013,.022,.014);ponto.rotation.x=(i+j)*.17;
  }
}
