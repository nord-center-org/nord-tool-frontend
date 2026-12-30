import * as T from "three";
import { bancadaMob } from "./malhasBestiario.ts";

export function javaliDoMarmeleiro(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="pomar:javali:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.673,-.15]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.69,.37]),mh=bancadaMob(h),mt=bancadaMob(artic(c,"cauda",[0,.574,-.766]));

  const pelo="#766048", baixo="#5b463a", cerda="#846342", velho="#624b3e", folha="#798448", fruta="#dab569";
  const corpo=m.ovo(pelo,[0,.673,-.15],[.42,.397,.73],-.13);
  corpo.material.roughness=.90;
  m.ovo(baixo,[0,.490,-.22],[.392,.22,.668],-.04);
  mh.ovo(pelo,[0,.69,.37],[.403,.355,.374],.29);
  mh.ovo(pelo,[0,.676,.63],[.319,.27,.361],.35);
  mh.ovo(baixo,[0,.551,.84],[.224,.138,.305],.15);
  const placa=mh.ovo("#9a7469",[0,.558,1.09],[.186,.103,.053],-.12);
  placa.material.roughness=.94;
  for(const s of [-1,1]){
    mh.ovo("#49313b",[s*.07,.57,1.134],[.033,.025,.010],s*.2);
    mh.olho(s*.226,.755,.837,.041,"#b89358");
    mh.galho(velho,[[s*.143,.815,.766,.061],[s*.214,.842,.752,.061],[s*.267,.805,.727,.044]],8);
    mh.galho("#d1c2a6",[[s*.192,.482,.987,.064],[s*.257,.468,1.054,.047],[s*.31,.51,1.079,.027],[s*.314,.586,1.07,.013]],11);
    const mo=bancadaMob(artic(h,"orelha:"+s,[s*.19,.896,.659]));mo.galho(velho,[[s*.19,.896,.659,.110],[s*.252,1.028,.643,.085],[s*.312,1.109,.667,.018]],10);
    mo.folha("#936e69",[s*.203,.94,.732],[s*.281,1.03,.706],[s*.306,1.097,.682],.042,pelo);
    for(let i=0;i<2;i++){
      const z=i===0?.284:-.578,x=s*(i===0?.282:.29);
      const u=artic(c,"coxa:"+s+":"+i,[x,.51,z]),mu=bancadaMob(u),ml=bancadaMob(artic(u,"joelho:"+s+":"+i,[x+s*.034,.313,z+(i===0?.010:-.113)]));mu.ovo(pelo,[x,.542,z],[i===0?.152:.172,.258,.22]);
      mu.galho(baixo,[[x,.51,z,.106],[x+s*.034,.313,z+(i===0?.010:-.113),.087]],10);ml.galho(baixo,[[x+s*.034,.313,z+(i===0?.010:-.113),.087],[x+s*.043,.097,z+.051,.069]],10);mu.ovo(baixo,[x+s*.034,.313,z+(i===0?.010:-.113)],[.087,.087,.087]);
      for(const casco of [-1,1])ml.ovo("#42333c",[x+s*.043+casco*.042,.058,z+.087],[.043,.058,.107]);
    }
  }
  // Cerdas do pesco?o se sobrep?em como pequenas escamas secas.
  for(let i=0;i<12;i++){
    const t=i/11,z=-.56+t*1.18,y=.964+.108*Math.sin(t*Math.PI);
    const mc=bancadaMob(artic(c,"crina:"+i,[0,y-.061,z+.067]));for(const s of [-1,0,1]){
      const x=s*(.085+.035*Math.sin(t*4));
      const q=y-.038*Math.abs(s),flanco=s*.045;
      mc.galho((i+s)%4===0?velho:cerda,[[x,q-.061,z+.067,.039],[x+flanco*.16,q+.041,z-.032,.035],[x+flanco*.7,q+.095-.031*Math.abs(s),z-.128,.020],[x+flanco,q+.051,z-.196,.004]],6);
    }
  }
  for(const s of [-1,1]){
    const z=s===1?-.47:-.29;
    const mr=bancadaMob(artic(c,"ramo:"+s,[s*.20,.835,z]));mr.galho("#684c35",[[s*.20,.835,z,.04],[s*.326,.94,z-.10,.029],[s*.358,1.069,z-.18,.022],[s*.39,1.13,z-.16,.010]],8);
    for(let i=0;i<3;i++) {
      const x=s*(.30+.035*i), y=.927+i*.073, w=z-.092-i*.04;
      mr.folha(i%2?folha:"#617347",[x,y,w],[x+s*.073,y+.05,w-.02],[x+s*.159,y+.088,w-.09],.059,"#aa9b55");
      if(i%2===0){
        mr.ovo(fruta,[x+s*.015,y-.062,w+.035],[.061,.071,.065],.11);
        mr.ovo("#896438",[x+s*.017,y-.124,w+.039],[.017,.009,.018]);
      }
    }
  }
  mt.galho(baixo,[[0,.574,-.766,.04],[-.075,.491,-.916,.033],[-.169,.416,-.955,.024],[-.232,.438,-.91,.014]],8);
}
