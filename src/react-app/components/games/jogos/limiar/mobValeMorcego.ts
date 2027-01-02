import * as T from "three";
import {bancadaMob} from "./malhasBestiario.ts";
export function morcegoDeEscapula(g:T.Group){const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="vale:morcego:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};const c=artic(g,"corpo",[0,1.12,0]),m=bancadaMob(c),h=artic(c,"cabeca",[0,1.25,.14]),hm=bancadaMob(h);
  type V=[number,number,number];
  const osso="#d2b998", friso="#ae866a", sombra="#4f3843", asa="#916f60", ocre="#d3966d";
  m.ovo(sombra,[.013,1.148,-.006],[.226,.314,.222],.17);
  m.ovo(friso,[.012,.954,.072],[.166,.171,.16]);
  hm.ovo(osso,[0,1.377,.198],[.185,.168,.175],-.12);
  hm.ovo(friso,[0,1.289,.28],[.121,.078,.140],.12);
  hm.ovo(sombra,[0,1.322,.416],[.052,.041,.022]);
  for(const s of [-1,1]){
    const k=(x:number,y:number,z:number):V=>[s*x,y,z];
    const e=bancadaMob(artic(h,"orelha:"+s,k(.12,1.43,.15)));const o=e.ovo(osso,k(.127,1.511,.150),[.064,.139,.067],-.10);o.rotation.z=-s*.31;
    e.folha("#b18276",k(.114,1.485,.194),k(.180,1.568,.183),k(.192,1.636,.157),.041,friso);
    hm.ovo(sombra,k(.109,1.402,.319),[.064,.058,.03]);
    hm.olho(s*.108,1.402,.343,.033,ocre);
    const wing=artic(c,"asa:"+s,k(.147,1.30,.055)),wm=bancadaMob(wing);wm.galho(friso,[[...k(.147,1.30,.055),.070],[...k(.431,1.445,.053),.064],[...k(.697,1.712,-.04),.046],[...k(.804,1.802,-.039),.028]],9);
    const raiz=k(.743,1.73,-.013);
    const pontas=[k(1.53,1.667,-.33),k(1.36,1.335,-.459),k(1.12,.995,-.444),k(.722,.871,-.309),k(.332,.899,-.114),k(.123,1.105,.059)];
    for(let i=0;i<pontas.length-1;i++){
      const a=pontas[i],b=pontas[i+1],mid:V=[(a[0]+b[0])*.5,(a[1]+b[1])*.5+.075+Math.sin(i*2)*.017,(a[2]+b[2])*.5+.048];
      const vx:number[]=[],idx:number[]=[];
      const n=8,rings=6;
      for(let j=0;j<=rings;j++)for(let l=0;l<=n;l++){
        const u=l/n,t=j/rings,y=(1-u)**2,x=2*u*(1-u),z=u*u;
        const lato=a.map((v,k)=>v*y+mid[k]*x+b[k]*z);
        const v=raiz.map((v,k)=>v*(1-t)+lato[k]*t);v[2]+=.069*Math.sin(t*Math.PI)*Math.sin(u*Math.PI);
        vx.push(...v);
        if(j<rings&&l<n){const k=j*(n+1)+l;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);}
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vx,3));g.setIndex(idx);g.computeVertexNormals();
      wm.malha(g,i%2?asa:"#856259").material.side=T.DoubleSide;
      const curva=raiz.map((rx,k)=>(rx+a[k])*.5+(k===2?.017:0)) as V;
      wm.galho(i%2?friso:osso,[[...raiz,.027],[...curva,.020],[...a,.008]],8);
    }
    wm.galho(osso,[[...k(.803,1.785,-.036),.029],[...k(.877,1.904,-.062),.023],[...k(.939,1.881,-.085),.010]],8);
    const l=bancadaMob(artic(c,"perna:"+s,k(.108,.935,.09)));l.galho(friso,[[...k(.108,.935,.09),.039],[...k(.142,.788,-.066),.029],[...k(.163,.716,-.015),.018]],8);
    l.galho(osso,[[...k(.163,.716,-.015),.024],[...k(.194,.664,.033),.018],[...k(.219,.686,.072),.012]],7);
    bancadaMob(artic(c,"garra:"+s,k(.042,1.218,.189))).galho(osso,[[...k(.042,1.218,.189),.026],[...k(.157,1.199,.142),.032],[...k(.139,1.044,.151),.023]],8);
  }
  bancadaMob(artic(c,"cauda",[0,.904,-.106])).galho(friso,[[0,.904,-.106,.053],[-.052,.782,-.229,.040],[-.134,.726,-.324,.018]],9);
}
