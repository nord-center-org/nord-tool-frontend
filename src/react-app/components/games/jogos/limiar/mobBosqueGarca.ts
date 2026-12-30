import {Group} from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
type V=[number,number,number];
const folha="#708d78", madeiro="#576859",pena="#a6af93",bico="#b8ae76";
function pluma(m:BancadaMob,s:number,i:number){
  const x=.13+i*.012,y=1.029-i*.044,z=.095-i*.067;
  const a:V=[s*x,y,z], b:V=[s*(x+.088),y-.066,z-.182], c:V=[s*(x+.105),y-.267,z-.481+.036*i];
  m.folha(i%3?folha:pena,a,b,c,.087-.006*i,"#c0c5a0");
}
export function garcaGalho(g:Group){
 const junta=(pai:Group,n:string,p:V)=>{const j=new Group(),q=new Group();j.name="bosque:garca:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.930,-.103]),m=bancadaMob(c),neck=junta(c,"pescoco",[0,.994,.083]),n2=junta(neck,"pescoco2",[.014,1.233,.327]),head=junta(n2,"cabeca",[.049,1.571,.293]),mh=bancadaMob(head);
  m.ovo("#728d7e",[0,.930,-.103],[.255,.232,.326],-.22);
  m.ovo(pena,[0,.943,.106],[.195,.239,.215],-.18);
  bancadaMob(neck).galho(pena,[[0,.994,.083,.131],[.012,1.111,.242,.108],[.014,1.233,.327,.086]],11);const mn=bancadaMob(n2);mn.ovo(pena,[.014,1.233,.327],[.087,.089,.087]);mn.galho(pena,[[.014,1.233,.327,.086],[.037,1.424,.256,.065],[.049,1.571,.293,.062]],11);
  mh.ovo("#777f6a",[.050,1.597,.322],[.116,.104,.153],.17);
  mh.galho(bico,[[.051,1.589,.419,.069],[.078,1.573,.530,.044],[.109,1.551,.674,.025],[.128,1.523,.779,.005]],9);
  mh.galho("#62583d",[[.049,1.565,.420,.008],[.079,1.546,.549,.010],[.106,1.534,.671,.006],[.126,1.523,.777,.001]],5);
  for(const s of [-1,1]){
    mh.olho(.051+s*.093,1.627,.407,.027,"#eadb8a");
    mh.galho(madeiro,[[.051+s*.076,1.670,.328,.021],[.056+s*.112,1.705,.221,.016],[.078+s*.148,1.700,.162,.006]],6);
    const a=junta(c,"asa:"+s,[s*.13,1.029,.095]);for(let i=0;i<7;i++)pluma(bancadaMob(junta(a,"pena:"+s+":"+i,[s*(.13+i*.012),1.029-i*.044,.095-i*.067])),s,i);
    for(let i=0;i<4;i++){
      const x=.07+i*.053,y=1.108-i*.032;
      bancadaMob(junta(a,"cobertura:"+s+":"+i,[s*x,y,.044])).folha(i%2?pena:folha,[s*x,y,.044],[s*(x+.107),y-.019,-.138],[s*(x+.134),y-.164,-.269],.062,"#c1be91");
    }
    const z=s>0?.116:-.055;
    const l=junta(c,"coxa:"+s,[s*.112,.816,-.017]),k=junta(l,"joelho:"+s,[s*.114,.394,z-.153]),pe=bancadaMob(junta(k,"pe:"+s,[s*.131,.071,z+.044])),ml=bancadaMob(l),mk=bancadaMob(k);
    ml.galho(madeiro,[[s*.112,.816,-.017,.059],[s*.125,.615,z-.041,.040],[s*.114,.394,z-.153,.027]],9);mk.galho(madeiro,[[s*.114,.394,z-.153,.027],[s*.131,.071,z+.044,.023]],9);
    mk.ovo("#7d8669",[s*.115,.393,z-.152],[.038,.047,.039]);
    for(let j=-1;j<=1;j++)pe.galho("#9e9367",[[s*.131,.071,z+.030,.014],[s*.155+j*.052,.032,z+.125,.013],[s*.158+j*.081,.011,z+.199-.022*Math.abs(j),.005]],6);
  }
  for(let j=-2;j<=2;j++)bancadaMob(junta(c,"cauda:"+j,[j*.037,.915,-.235])).folha(madeiro,[j*.037,.915,-.235],[j*.056,.832,-.406],[j*.059,.720,-.585+Math.abs(j)*.035],.038,"#97a387");
}
