import * as T from "three";
import {bancadaMob,type BancadaMob} from "./malhasBestiario.ts";
type V=[number,number,number];
const rocha="#3b6668", limo="#5e8880", rosa="#da8a8b", nacre="#e9c5b5";
function concha(m:BancadaMob,centro:V,alta:boolean){
  const ps:number[]=[],cc:number[]=[],ix:number[]=[];
  const cor=new T.Color(alta?"#ac748f":"#7f9b9b"),claro=new T.Color("#ead6b3"),esc=new T.Color("#516776");
  const aros=38,rings=20,stride=rings+1;
  for(let j=0;j<=aros;j++)for(let i=0;i<=rings;i++){
    const a=-1.30+j/aros*2.60,r=i/rings,corr=.5+.5*Math.cos(a*28-.6),d=(.045+.674*r)*(1+.030*corr*r);
    const x=Math.sin(a)*d*(alta?1.05:1.09),y=(alta?.97:-.47)*Math.cos(a)*d+.070*Math.sin(a*2)*r*r;
    const z=(alta?-.28:.43)*r+.072*Math.sin(r*Math.PI)+.028*corr*r;
    ps.push(x,y,z);
    const c=cor.clone().lerp(claro,.28+.22*corr+.23*r).lerp(esc,.18*Math.sin(r*47+a*.6)**2+.17*(1-r));cc.push(c.r,c.g,c.b);
    if(i&&j){const o=j*stride+i;ix.push(o-stride-1,o-stride,o,o-stride-1,o,o-1);}
  }
  const n=ps.length/3,indices=ix.length;
  for(let k=0;k<n;k++){const r=(k%stride)/rings;ps.push(ps[3*k],ps[3*k+1]-(alta?0:.035*(1-.55*r)),ps[3*k+2]-(alta?.052*(1-.54*r):0));cc.push(cc[3*k]*.71,cc[3*k+1]*.75,cc[3*k+2]*.83);}
  for(let k=0;k<indices;k+=3)ix.push(ix[k]+n,ix[k+2]+n,ix[k+1]+n);
  function solda(a:number,b:number){ix.push(a,b,b+n,a,b+n,a+n);}
  for(let k=0;k<aros;k++){solda(k*stride+rings,(k+1)*stride+rings);solda((k+1)*stride,k*stride);}
  for(let k=0;k<rings;k++){solda(k,k+1);solda(aros*stride+k+1,aros*stride+k);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(ps,3));g.setAttribute("color",new T.Float32BufferAttribute(cc,3));g.setIndex(ix);g.computeVertexNormals();m.malha(g,"#fff4e3",centro);
  const borda=Array.from({length:23},(_,j):[number,number,number,number]=>{
    const a=-1.30+j/22*2.60,q=.719*(1+.030*(.5+.5*Math.cos(a*28-.6)));
    return [centro[0]+Math.sin(a)*q*(alta?1.05:1.09),centro[1]+(alta?.97:-.47)*Math.cos(a)*q+.070*Math.sin(a*2),centro[2]+(alta?-.28:.43)+.028*(.5+.5*Math.cos(a*28-.6)),.012];
  });
  m.galho(nacre,borda,6);
}
export function matriarcaDoRecife(g:T.Group){
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="recife:matriarca:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.337,-.120]),m=bancadaMob(c),mh=bancadaMob(artic(c,"superior",[0,.603,-.045])),ml=bancadaMob(artic(c,"inferior",[0,.603,-.045])),mp=bancadaMob(artic(c,"perola",[0,.655,.282]));

  m.ovo(rocha,[0,.337,-.120],[.435,.313,.322],-.16);
  concha(mh,[0,.603,-.045],true);concha(ml,[0,.603,-.045],false);
  m.ovo("#6b576e",[0,.464,.065],[.388,.130,.300]);
  const perola=mp.ovo("#e5c5b4",[0,.655,.282],[.152,.161,.140]);perola.material.roughness=.28;perola.material.metalness=.12;
  bancadaMob(artic(c,"palpo:-1",[-.180,.547,.218])).galho("#a9ccc1",[[-.180,.547,.218,.026],[-.221,.625,.264,.030],[-.189,.738,.297,.032],[-.110,.809,.300,.010]],8);
  bancadaMob(artic(c,"palpo:1",[.180,.547,.218])).galho("#a9ccc1",[[.180,.547,.218,.026],[.221,.625,.264,.030],[.189,.738,.297,.032],[.110,.809,.300,.010]],8);
  for(const s of [-1,1]){
    m.olho(s*.246,.494,.284,.041,"#ffc8a2");
    for(let k=0;k<3;k++){
      const z=.24-k*.277;
      const mt=bancadaMob(artic(c,"pata:"+s+":"+k,[s*.25,.321,z-.040]));mt.galho(rocha,[[s*.25,.321,z-.040,.129],[s*.449,.217,z-.031,.101],[s*.524,.095,z+.055,.088],[s*.556,.067,z+.137,.061]],10);
      mt.rocha(limo,[s*.485,.149,z],[.132,.086,.116],k*.11);
      mt.ovo(rocha,[s*.553,.062,z+.133],[.110,.062,.123],-.09);
      for(let j=0;j<3;j++)mt.galho(nacre,[[s*.531+j*.024,.070,z+.204,.016],[s*.536+j*.023,.025,z+.243,.008]],5);
    }
    for(let j=0;j<(s===1?3:2);j++){
      const x=s*(.343+.080*j), z=-.264+.074*j, h=.64-.06*j;
      const mc=bancadaMob(artic(c,"coral:"+s+":"+j,[x,.284,z]));mc.galho("#955b74",[[x,.284,z,.043],[x+s*.051,.493,z-.015,.036],[x+s*.082,h+.158,z-.103,.015]],7);
      for(let k=1;k<=3;k++){
        const y=.374+k*(.096-j*.007);
        mc.galho(rosa,[[x+s*.041,y,z-.030,.027],[x+s*(.116+k*.018),y+.051,z-.064,.018],[x+s*(.162+k*.016),y+.101,z-.103,.004]],7);
        m.galho(nacre,[[x+s*(.097+k*.018),y+.037,z-.053,.015],[x+s*(.128+k*.020),y+.112,z-.061,.006]],5);
      }
    }
  }
}
