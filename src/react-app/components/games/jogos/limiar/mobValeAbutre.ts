import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";

export function abutreDosOssarios(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:abutre:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,.68,-.06]),m=bancadaMob(c),h=artic(c,"pescoco",[.044,.921,.103]),hm=bancadaMob(h);
  const castanho="#684e45", cru="#ad8d70", pena="#775b56", mascara="#c6a78f", luto="#483846";
  m.ovo(castanho,[0,.69,-.106],[.28,.425,.302],.27);
  m.ovo(pena,[.014,.708,.105],[.253,.284,.217],-.31);
  hm.galho("#998077",[[.044,.921,.103,.156],[.064,1.075,.156,.124],[.044,1.224,.285,.095],[-.015,1.276,.382,.091]],11);
  hm.ovo(mascara,[-.012,1.273,.368],[.134,.111,.169],-.06);
  hm.galho(cru,[[-.01,1.269,.482,.068],[-.012,1.24,.569,.051],[-.015,1.191,.583,.029],[-.016,1.153,.566,.013]],10);
  hm.ovo(luto,[-.018,1.23,.475],[.067,.024,.069]);
  const plume=new T.SphereGeometry(1,11,9);
  const voo=plume.clone(),pv=voo.getAttribute("position");
  for(let i=0;i<pv.count;i++){
    const z=pv.getZ(i), q=.61+.34*z;
    pv.setX(i,pv.getX(i)*q);pv.setY(i,pv.getY(i)*q+z*z*.052);
  }
  voo.computeVertexNormals();
  for(let i=0;i<12;i++) {
    const a=i*2*Math.PI/12;
    const t=hm.malha(plume,i%3===0?mascara:cru,[.045+Math.cos(a)*.156,.996+.042*Math.sin(a),.119+Math.sin(a)*.171]);
    t.scale.set(.052,.11,.055);
    t.rotation.z=-.28*Math.cos(a);t.rotation.x=.51*Math.sin(a);
  }
  for(const s of [-1,1]){
    hm.olho(-.015+s*.102,1.289,.454,.034,"#cc8a5f");
    const wing=artic(c,"asa:"+s,[s*.130,.939,-.055]),wm=bancadaMob(wing);wm.galho(castanho,[[s*.130,.939,-.055,.13],[s*.393,.998,-.109,.115],[s*.568,1.064,-.197,.061]],10);
    const ombro=wm.ovo(castanho,[s*.418,.95,-.232],[.275,.122,.263],.17);ombro.rotation.y=s*.24;
    for(let i=0;i<8;i++){
      const a=i/7, x=s*(.446+.046*i),y=1.031-.052*i+.012*Math.cos(i*3.11),z=-.2-i*.038+.018*Math.sin(i*1.6);
      const pp=artic(wing,"pena:"+s+":"+i,[x,y,z+.15]),pm=bancadaMob(pp);const f=pm.malha(voo,i%3===1?pena:luto,[x,y,z]);
      f.scale.set(.108,.034,.382-.024*i);
      f.rotation.set(.23+a*.10,s*(.68-a*.36),s*(a*.25-.12));
      const k=pm.malha(voo,i%3===1?cru:castanho,[x-s*.111,y+.044,z+.16]);
      k.scale.set(.093,.032,.241-.011*i);
      k.rotation.set(.37,s*.39,s*.10);
    }
    const l=bancadaMob(artic(c,"perna:"+s,[s*.146,.393,.017]));l.galho("#86685b",[[s*.146,.393,.017,.059],[s*.173,.191,-.083,.044],[s*.170,.088,.022,.038]],9);
    for(let i=-1;i<=1;i++){
      l.galho(luto,[[s*.17,.082,.019,.036],[s*.17+i*.048,.039,.12,.026],[s*.17+i*.061,.014,.197-Math.abs(i)*.019,.014]],8);
    }
    for(let k=0;k<3;k++){
      const tm=bancadaMob(artic(c,"cauda:"+s+":"+k,[s*(.038+.056*k),.470+.029*k,-.40]));const v=tm.malha(plume,k%2?castanho:luto,[s*(.038+.056*k),.470+.029*k,-.497-.041*k]);
      v.scale.set(.078,.039,.24-.017*k);v.rotation.x=.48;v.rotation.y=-s*.19;
    }
  }
  const fio=m.malha(new T.TorusGeometry(.116,.014,8,22),cru,[.028,.986,.181]);fio.rotation.x=Math.PI/2;
  const am=bancadaMob(artic(c,"amuleto",[.011,.978,.288]));am.galho(cru,[[.011,.978,.288,.017],[.00,.876,.308,.015],[.015,.810,.329,.015]],8);
  am.gema("#bd876b",[.015,.772,.340],[.065,.074,.05]).name="vale:abutre:gema";
  am.galho(mascara,[[-.055,.801,.329,.024],[-.044,.753,.368,.023],[.025,.727,.382,.023],[.068,.755,.365,.019]],8);
}
