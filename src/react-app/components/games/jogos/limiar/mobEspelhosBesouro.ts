import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { bancadaMob } from "./malhasBestiario.ts";

export function carunchoDoAparador(g:T.Group) {
 const artic=(pai:T.Group,n:string,p:[number,number,number])=>{const j=new T.Group(),q=new T.Group();j.name="espelhos:caruncho:"+n;j.position.set(...p);q.position.copy(j.position).negate();j.add(q);pai.add(j);return q;};
 const c=artic(g,"corpo",[0,.42,-.07]),m=bancadaMob(c),h=artic(c,"cabeca",[0,.43,.62]),mh=bancadaMob(h);

  const noz = "#4c292a", raiz = "#22172b", filete = "#bc8d4b";
  const vidros = ["#82a5ca", "#9b8eb5", "#ced9e6", "#5c718c", "#a3c1cc"];
  m.ovo(raiz, [0,.42,-.07], [.65,.33,.85]);
  mh.ovo(noz, [0,.43,.62], [.43,.25,.39], -.17);

  const curvas = [-.63,-.14,.33];
  for(const s of [-1,1]) { const paineis=new Map<string,T.BufferGeometry[]>(),me=bancadaMob(artic(c,"elitro:"+s,[s*.023,.41,.59]));
    for(const [i,z] of curvas.entries()) {
      const x = s*(.86 + (i===1?.15:0));
      const ponta: [number,number,number] = [x+s*.15,.04,z-.12];
      const u=artic(c,"coxa:"+s+":"+i,[s*.39,.43,z]),mu=bancadaMob(u),ml=bancadaMob(artic(u,"perna:"+s+":"+i,[x,.28,z+.11]));mu.galho(noz,[[s*.39,.43,z,.12],[s*.64,.43,z+.12,.094],[x,.28,z+.11,.092]],8);ml.galho(noz,[[x,.28,z+.11,.092],[x,.08,z+.02,.06],[...ponta,.031]],8);
      mu.ovo(filete,[x,.28,z+.11],[.096,.079,.087]);
      ml.ovo(raiz,[ponta[0],.041,ponta[2]],[.108,.041,.068]);
    }
    // ?litros de marchetaria: pain?is de espelho facetados sobre uma casca ?nica.
    const ponto = (u:number,v:number) => {
      const a = Math.PI*.93*v, b = .25+u*1.45;
      return [s*(.023 + .66*Math.sin(a)*Math.sin(b)), .41+.53*Math.sin(a)*Math.cos(b), .59-1.47*(1-Math.cos(a))*.5] as [number,number,number];
    };
    const linhas=7,colunas=7;
    for(let j=0;j<linhas;j++) for(let i=0;i<colunas;i++) {
      const u=.95*i/colunas,v=.056+.927*j/linhas, du=.95/colunas,dv=.927/linhas;
      const painel = (borda:number, eleva:number, cor:string) => {
        const a=ponto(u+borda*du,v+borda*dv), b=ponto(u+(1-borda)*du,v+borda*dv);
        const c=ponto(u+(1-borda)*du,v+(1-borda)*dv), d=ponto(u+borda*du,v+(1-borda)*dv);
        const centro=ponto(u+du*.50,v+dv*.48); centro[1]+=.014+eleva;
        const g=new T.BufferGeometry();
        for(const p of [a,b,c,d]) p[1]+=eleva;
        g.setAttribute("position",new T.Float32BufferAttribute([...a,...b,...c,...d,...centro],3));
        g.setIndex(s===1?[0,1,4,1,2,4,2,3,4,3,0,4]:[1,0,4,2,1,4,3,2,4,0,3,4]);g.computeVertexNormals();
        const lote=paineis.get(cor) ?? []; lote.push(g); paineis.set(cor,lote);
      };
      painel(0,0,filete); painel(.09,.008,vidros[(i*7+j*3+(s===1?2:0))%vidros.length]);
    }
    bancadaMob(artic(h,"mandibula:"+s,[s*.22,.53,.83])).galho(filete,[[s*.22,.53,.83,.057],[s*.34,.63,1.01,.039],[s*.45,.60,1.17,.025],[s*.40,.55,1.23,.014]],9);
    mh.ovo(raiz,[s*.15,.39,.94],[.17,.09,.14],.24);
    mh.olho(s*.155,.51,.9,.041,"#f2cb87");
  for(const [cor,lote] of paineis) {
    const vidro=me.malha(mergeGeometries(lote),cor,[0,0,0]); vidro.material.side=T.DoubleSide;
    vidro.material.metalness=cor===filete?.23:.48; vidro.material.roughness=cor===filete?.50:.24;
    lote.forEach(g=>g.dispose());
  }
  }
  m.galho(filete,[[0,.47,.66,.042],[0,.75,.34,.045],[0,.96,-.07,.037],[0,.80,-.59,.035],[0,.57,-.85,.025]],10);
  m.gema("#e5a868",[0,.54,.97],[.052,.073,.029]);
}
