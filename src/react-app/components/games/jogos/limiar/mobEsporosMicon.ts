import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
const chão="#5e4a59", caule="#b88f97", aro="#eed1b8";
function capuz(m:BancadaMob){
  const g=new T.BufferGeometry(),pos:number[]=[],cor:number[]=[],ix:number[]=[];
  const n=48,aneis=[[.021,1.006],[.088,.986],[.170,.913],[.231,.811],[.278,.675],[.315,.592],[.281,.574],[.174,.612],[.073,.674],[.024,.680]];
  const topo=new T.Color("#ab647e"), base=new T.Color("#d4afaa"), vinho=new T.Color("#4e394b");
  aneis.forEach(([r,y],i)=>{
    for(let j=0;j<=n;j++){
      const a=j/n*Math.PI*2,k=i>3?(i<8?1:.24):i*.11;
      const l=r*(1+.071*Math.cos(4*a+.33)+.034*Math.sin(11*a)*k);
      pos.push(Math.cos(a)*l+.046*(y-.59),y+.069*Math.cos(a-.8)*r+.024*Math.sin(a*9)*k,Math.sin(a)*l*.92);
      const c=(i>=6?base:topo).clone().lerp(vinho,.10+.18*Math.sin(a*8+i*.8)**2).lerp(base,i===5?.33:Math.max(0,1-i/5)*.155);
      if(i>0&&i<6){
        const pontos=[[-.22,2.4],[.70,3.4],[1.80,2.8],[2.62,4.1],[3.86,2.1],[4.54,4.0],[5.50,3.2]];
        const mancha=Math.max(...pontos.map(([ang,altura])=>{
          const d=Math.atan2(Math.sin(a-ang),Math.cos(a-ang));
          return Math.exp(-((d/.19)**2+((i-altura)/.63)**2));
        }));
        c.lerp(base,mancha*.94);
      }
      cor.push(c.r,c.g,c.b);
      if(i&&j){const b=i*(n+1)+j;ix.push(b-n-2,b-n-1,b,b-n-2,b,b-1);}
    }
  });
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(cor,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#f1dbda");
  for(let k=0;k<21;k++){
    const a=k/21*Math.PI*2,d=(r:number,y:number,w:number):[number,number,number,number]=>[Math.cos(a)*r,y,Math.sin(a)*r*.92,w];
    m.galho(k%3?"#b98a93":"#edc3af",[d(.074,.661,.007),d(.155,.626,.007),d(.237,.591,.007),d(.284,.576,.003)],5);
  }
}
export function miconSaia(g:T.Group){
 const junta=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="esporos:micon:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=junta(g,"corpo",[0,.248,.017]),m=bancadaMob(c),cap=junta(c,"capuz",[.015,.693,.005]);
  m.galho(caule,[[0,.248,.017,.099],[.024,.409,.012,.126],[.006,.528,.015,.107],[.015,.693,.005,.085]],12);
  capuz(bancadaMob(cap));
  for(const s of [-1,1]){
    m.olho(s*.065,.477,.122,.022,"#f0baa1");
    const ma=bancadaMob(junta(c,"braco:"+s,[s*.102,.448,.005]));ma.galho(chão,[[s*.102,.448,.005,.039],[s*.151,.397,.049,.034],[s*.175,.326,.105,.026],[s*.187,.287,.122,.018]],8);
    for(let j=0;j<3;j++)ma.galho(caule,[[s*(.172+j*.016),.287,.125,.010],[s*(.174+j*.023),.257,.141+j*.006,.007],[s*(.168+j*.025),.239,.152+j*.013,.003]],4);
    const mp=bancadaMob(junta(c,"perna:"+s,[s*.052,.280,.017]));mp.galho(chão,[[s*.052,.280,.017,.047],[s*.065,.162,-.035,.039],[s*.083,.065,.010,.031],[s*.108,.034,.083,.026]],9);
    mp.ovo("#967785",[s*.111,.032,.092],[.061,.031,.070]);
  }
  m.galho(aro,[[-.095,.363,.073,.012],[-.059,.331,.108,.014],[.011,.322,.124,.015],[.089,.345,.078,.012]],7);
  m.galho("#9a5878",[[-.017,.323,.126,.013],[-.031,.267,.136,.014],[-.048,.207,.114,.006]],5);

}
