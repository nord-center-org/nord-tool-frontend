import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";

const pano="#524453",ouro="#ab8b5f", madeira="#594032";
function casaco(m:BancadaMob){
  const g=new T.BufferGeometry(),p:number[]=[],ix:number[]=[],cor:number[]=[];
  const níveis=[[.043,.36,.24],[.20,.35,.235],[.47,.285,.204],[.72,.235,.162],[.95,.268,.146],[1.18,.340,.192],[1.31,.205,.139],[1.39,.132,.103]];
  const roxo=new T.Color("#645164"),escuro=new T.Color("#332d42"),barra=new T.Color("#b09672"),n=38;
  for(let i=0;i<níveis.length;i++){
    const [y,rx,rz]=níveis[i];
    for(let j=0;j<=n;j++){
      const a=(j/n*2-1)*Math.PI,s=.027*Math.sin(a*8+i*.53)+.014*Math.sin(a*13-i*.47);
      const abertura=Math.exp(-((a-.19)**2)*10)*Math.max(0,1-i*.16);
      p.push(Math.sin(a)*(rx+s)+i*.008,y+abertura*.088+((i===0)?(.035*Math.cos(a*5)+.028*Math.sin(a*9)):0),Math.cos(a)*(rz+s*.73)-i*.011);
      const c=roxo.clone().lerp(escuro,.23+.33*Math.sin(a*8+i*.53)**2).lerp(barra,(i===0?.52:.04)*(.4+.6*Math.cos(a*7)**2));
      cor.push(c.r,c.g,c.b);
      if(i&&j){const k=i*(n+1)+j;ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);}
    }
  }
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(cor,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#f4e5db").name="biblioteca:indexador:casaco";
}
function venda(m:BancadaMob){
  m.ovo(pano,[.059,1.482,-.116],[.242,.289,.244],.15);
  m.ovo("#32282c",[.060,1.494,.084],[.153,.175,.090],.08);
  m.ovo("#a27f63",[.058,1.449,.134],[.099,.104,.098],.08);
  m.galho("#b69976",[[-.067,1.531,.141,.035],[-.007,1.513,.204,.042],[.061,1.513,.229,.047],[.127,1.525,.208,.042],[.179,1.549,.168,.030]],8);
  m.galho("#4c3842",[[-.129,1.448,.129,.026],[-.123,1.588,.14,.022],[-.037,1.694,.105,.021],[.069,1.744,.062,.017],[.206,1.642,.105,.022],[.226,1.465,.107,.021]],7);
  m.galho(ouro,[[.006,1.481,.229,.004],[.05,1.485,.246,.005],[.112,1.494,.232,.004]],5);
}
export function indexadorCego(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="biblioteca:indexador:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.72,0]),m=bancadaMob(c),bra=junta(c,"bracos",[0,1.18,-.022]),mb=bancadaMob(bra);
  casaco(m);venda(bancadaMob(junta(c,"cabeca",[.059,1.31,-.116])));
  for(const s of [-1,1]){
    const mp=bancadaMob(junta(c,"pe:"+s,[s*.155,.053,.109]));mp.ovo(madeira,[s*.155,.053,.109],[.100,.052,.165],-.02);
    mb.galho("#66545f",[[s*.262,1.18,-.022,.114],[s*.331,1.032,.066,.102],[s*.329,.887,.172,.081],[s*.271,.930,.292,.064]],10);
    mb.galho(ouro,[[s*.264,.939,.259,.011],[s*.285,.965,.286,.013],[s*.333,.928,.304,.012]],6);
    mb.ovo("#a38065",[s*.241,.936,.336],[.070,.050,.065]);
    for(let j=0;j<4;j++)mb.galho("#b69779",[[s*(.197+j*.024),.947,.364,.012],[s*(.198+j*.025),.918,.396,.011],[s*(.203+j*.026),.892,.393,.007]],5);
  }
  const geom=new T.CylinderGeometry(.107,.105,.494,19);
  const mr=bancadaMob(junta(bra,"rolo",[0,.936,.342]));const rolo=mr.malha(geom,"#d8b98c",[0,.936,.342]);rolo.rotation.z=Math.PI/2;
  for(const s of [-1,1]){
    const a=mr.malha(new T.CylinderGeometry(.114,.113,.023,19),madeira,[s*.258,.936,.342]);a.rotation.z=Math.PI/2;
    const aro=mr.malha(new T.TorusGeometry(.108,.008,5,18),ouro,[s*.265,.936,.342]);aro.rotation.y=Math.PI/2;
  }
  mr.galho("#8f6751",[[.046,1.013,.406,.023],[.048,.939,.455,.022],[.055,.858,.411,.020]],6);
  m.galho("#916c62",[[-.191,1.215,.09,.040],[-.114,1.153,.127,.043],[.001,1.125,.146,.047],[.132,1.158,.127,.043],[.208,1.234,.067,.032]],8);
  for(let i=0;i<12;i++){
    const x=-.16+i*.029,y=1.146+.07*(x/.17)**2;
    m.galho("#d3a670",[[x,y+.009,.170,.004],[x+.015,y-.016,.174,.003]],4);
  }
  const retalho=new T.PlaneGeometry(.129,.162,9,12), pos=retalho.getAttribute("position");
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i);pos.setXYZ(i,x+(1-y/.083)*.012,y,.025*Math.sin(y*20+x*10)+.009*Math.cos(x*38));
  }
  retalho.computeVertexNormals();const folha=mb.malha(retalho,"#dcb98a",[-.095,.810,.428]);folha.name="biblioteca:indexador:folha";
  for(let j=0;j<6;j++){
    const y=.39+j*.101,x=.128+.043*Math.sin(j*.73);
    m.galho(ouro,[[x,y,.193,.005],[x+.018,y+.028,.197,.005],[x+.037,y+.012,.199,.004]],4);
  }
}
