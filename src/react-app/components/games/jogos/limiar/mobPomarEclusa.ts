import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function caranguejoDaEclusa(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:eclusa:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.409,-.025]),m=bancadaMob(c),mw=bancadaMob(artic(c,"volante",[0,.909,-.20]));

  const pedra="#7c8576", umido="#536c64", metal="#5b695b", lenho="#695441", claro="#b09864";
  function barra(x:number,y:number,z:number,w:number,h:number,d:number,c:string){
    return m.malha(new T.BoxGeometry(w,h,d),c,[x,y,z]);
  }
  m.rocha(pedra,[0,.515,-.073],[.65,.276,.432],.12);
  m.ovo(umido,[0,.409,-.025],[.605,.23,.448]);
  for(let n=-3;n<=3;n++){
    const w=.168 - Math.abs(n)*.008;
    const b=barra(n*.163,.639-.014*Math.abs(n),-.139,w,.212,.422,n%3===0?lenho:"#886c4d");
    b.rotation.z=n*Math.PI*.027;
    for(let j=0;j<2;j++){
      const x=n*.163-.04+j*.062;
      m.galho(j%2?lenho:claro,[[x,.751-.027*Math.abs(n),-.331,.006],[x+.012,.751-.025*Math.abs(n),-.18,.005],[x-.008,.749-.026*Math.abs(n),.058,.005]],5);
    }
  }
  for(const z of [-.316,.048]){
    barra(0,.696,z,1.10,.054,.075,metal);
    for(let i=-3;i<=3;i++){
      const prego=m.malha(new T.CylinderGeometry(.024,.026,.017,8),claro,[i*.154,.734-.004*Math.abs(i),z]);
      prego.material.roughness=.65;
    }
  }
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(.818+.105*Math.sin(i*Math.PI/3)),z=.201-i*.196;
      const u=artic(c,"coxa:"+s+":"+i,[s*.444,.439,z]),mu=bancadaMob(u),ml=bancadaMob(artic(u,"perna:"+s+":"+i,[x,.449,z-.04]));mu.galho(umido,[[s*.444,.439,z,.092],[s*.64,.559,z+.045,.083],[x,.449,z-.04,.082]],9);ml.galho(umido,[[x,.449,z-.04,.082],[x+s*.088,.187,z-.095,.057],[x+s*.13,.049,z-.137,.035]],9);
      mu.rocha(pedra,[x,.445,z-.04],[.115,.088,.094],s*.1);
      ml.ovo(metal,[x+s*.132,.041,z-.131],[.056,.041,.077]);
    }
    const x=s*(s===1?.916:.823),y=s===1?.477:.37;
    const br=artic(c,"braco:"+s,[s*.444,.482,.232]),ma=bancadaMob(br),pin=artic(br,"pinca:"+s,[x,y,.566]),mp=bancadaMob(pin);ma.galho(umido,[[s*.444,.482,.232,.113],[s*.665,.456,.403,.10],[x,y,.566,.117]],10);
    mp.rocha(pedra,[x,y,.590],[.179,.15,.201],s*.15);
    bancadaMob(artic(pin,"dedo:"+s+":1",[x+s*.105,y+.022,.629])).galho(pedra,[[x+s*.105,y+.022,.629,.114],[x+s*.183,y+.052,.759,.088],[x+s*.120,y+.056,.923,.063],[x+s*.032,y+.049,.975,.018]],10);
    bancadaMob(artic(pin,"dedo:"+s+":-1",[x-s*.088,y-.027,.634])).galho(pedra,[[x-s*.088,y-.027,.634,.088],[x-s*.175,y-.026,.748,.066],[x-s*.144,y-.007,.868,.038],[x-s*.040,y+.009,.916,.012]],9);
    const mo=bancadaMob(artic(c,"olho:"+s,[s*.142,.549,.23]));mo.galho(umido,[[s*.142,.549,.23,.065],[s*.225,.646,.365,.040],[s*.246,.682,.421,.046]],9);
    mo.olho(s*.247,.684,.453,.045,"#d9b467");
  }
  const eixo=m.malha(new T.CylinderGeometry(.043,.043,.29,12),metal,[0,.78,-.116]);eixo.rotation.x=.48;
  const roda=mw.malha(new T.TorusGeometry(.156,.022,9,25),claro,[0,.909,-.20]);roda.rotation.set(1.07,0,.19);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    const b: [number,number,number]=[Math.cos(a)*.155,.909+Math.sin(a)*.076,-.2+Math.sin(a)*.136];
    mw.galho(metal,[[0,.909,-.20,.015],[...b,.013]],6);
  }
  mw.ovo(claro,[0,.909,-.2],[.033,.044,.033]);
  for(const [x,y,z] of [[-.431,.689,-.24],[.36,.727,-.13],[.494,.684,.058],[-.517,.623,.05],[-.464,.671,-.181]]){
    m.folha("#748742",[x,y,z],[x+.044,y+.035,z+.031],[x+.10,y+.058,z+.06],.031,"#a3a365");
  }
}
