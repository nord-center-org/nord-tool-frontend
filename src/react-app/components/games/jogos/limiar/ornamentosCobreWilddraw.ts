import { baseSolidaJardim, limiteVisualJardim } from "./barrancoJardimWilddraw.ts";
import type { CampoPartidaWilddraw } from "./campoPartidaWilddraw.ts";

const familias=["torre-do-montacargas","guindaste-de-contrapesos","galeria-em-degraus"] as const;
const madeira="#645043",madeiraClara="#987754",cobre="#b27c52",patina="#537b69",ferro="#3d413d",pedra="#795b48",escura="#55463e";
type P=[number,number,number];
type Barra={a:P;b:P;w:number;d:number;cor:string;tipo:"viga"|"cabo"|"tambor"|"chapa"};

export function estruturasDasFalesias(c:CampoPartidaWilddraw){
  const a=c.acaso,barras:Barra[]=[],bases:{x:number;y:number;rx:number;ry:number;tipo:typeof familias[number]}[]=[];
  function barra(a:P,b:P,w:number,d:number,cor:string,tipo:Barra["tipo"]="viga"){
    barras.push({a,b,w,d,cor,tipo});
  }
  for(const [i,lado] of [-1,1].entries()){
    const n=74450+i*421,tipo=familias[(Math.floor(a(74449)*3)+i)%3];
    const rx=tipo==="torre-do-montacargas"?2.32:3.55,ry=1.36;
    const locais=[5.9,10,14,18,22.2],j=Math.floor(a(n)*locais.length);
    let escolhido:{x:number;y:number}|undefined;
    for(const d of [1.42,2.37]){
      const y=(i?18:0)+lado*d;
      const x=locais.slice(j).concat(locais.slice(0,j)).map(s=>s+(a(n+3)-.5)*.77).find(x=>
        [-1,-.66,-.33,0,.33,.66,1].every(u=>[-1,-.5,0,.5,1].every(v=>
          (i?y+v*ry>18:y+v*ry<0)&&limiteVisualJardim(c,x+u*rx,y+v*ry)>.25)));
      if(x!==undefined){escolhido={x,y};break;}
    }
    if(!escolhido)continue;
    const {x,y}=escolhido,F=-lado,H=1.68+a(n+8)*.37;
    bases.push({x,y,rx,ry,tipo});
    const h=(u:number,v:number)=>baseSolidaJardim(c,x+u,y+v*F);
    const z=Math.max(...[-.82,-.41,0,.41,.82].flatMap(u=>[-.79,0,.79].map(v=>h(u*rx,v*ry))))+.035;
    const ponto=([u,v,q]:P):P=>[x+u,y+v*F,z+q];
    const viga=(p:P,q:P,w:number,d:number,cor:string,classe:Barra["tipo"]="viga")=>barra(ponto(p),ponto(q),w,d,cor,classe);
    const fundar=(u:number,v:number,ate:number,w=.29)=>{
      const fundo=h(u,v)-z;
      viga([u,v,fundo-.12],[u,v,fundo+.12],w+.14,w+.14,pedra);
      viga([u,v,fundo-.015],[u,v,ate],w,w,madeira);
    };
    function caixa(u:number,v:number,baixo:number,w:number,d:number,altura:number,tom:string){
      viga([u,v,baixo],[u,v,baixo+altura],w,d,tom,"chapa");
    }
    if(tipo==="torre-do-montacargas"){
      const u=1.38+a(n+28)*.22,largura=.69;
      for(const s of [-1,1])for(const t of [-1,1])fundar(s*u,t*largura,H,.245);
      for(const t of [-1,1]){
        for(const q of [.29,.95,H-.09])viga([-u,t*largura,q],[u,t*largura,q],.222,.13,q>.95?cobre:madeiraClara);
        for(const s of [-1,1])viga([s*u,t*largura,.26],[s*u*.47,t*largura,H-.27],.143,.102,madeira);
      }
      for(let k=0;k<6;k++)caixa(0,(k-2.5)*.25,H-.05,3.37,.235,.092,k%2?madeiraClara:madeira);
      // Cabine gradeada e contrapesos expostos, como o peitoral do Titã.
      const suspenso=.35+a(n+30)*.32;
      caixa(0,.12,suspenso-.095,1.42,1.03,.095,cobre);
      caixa(0,.12,suspenso+.66,1.43,1.03,.087,patina);
      for(const lado of [-1,1])for(let j=0;j<5;j++){
        const u=(j-2)*.33,v=.12+lado*.51;
        viga([u,v,suspenso],[u,v,suspenso+.66],j%4===0?.092:.042,.063,j%4===0?cobre:ferro);
      }
      for(const s of [-1,1]){
        const u=s*1.22;
        viga([u,.40,H-.21],[u,.40,.36],.023,.023,ferro,"cabo");
        caixa(u,.40,.25+s*.10,.30,.38,.31,patina);
      }
      viga([0,.1,H],[0,.1,suspenso+.74],.026,.026,ferro,"cabo");
      viga([-.34,.1,H+.12],[.34,.1,H+.12],.29,.29,cobre,"tambor");
    }else if(tipo==="guindaste-de-contrapesos"){
      const s=a(n+27)<.5?1:-1,p=-s*.72,pico=H+.05;
      for(const L of [-1,1]){
        fundar(p+L*.78,.69,.23);
        fundar(p+L*.69,-.57,.17);
        viga([p+L*.78,.69,.15],[p,-.08,pico],.22,.17,madeira);
        viga([p+L*.69,-.57,.13],[p,-.08,pico],.21,.17,madeiraClara);
      }
      viga([p-s*1.21,-.08,pico-.32],[s*2.70,.12,pico+.44],.24,.20,madeiraClara);
      viga([p,-.08,pico-.57],[s*2.41,.11,pico+.34],.137,.117,patina);
      for(let k=0;k<4;k++){
        const u=p+(s*2.42-p)*k/4;
        viga([u,.05,pico-.57+k*.24],[u+s*.49,.05,pico+.14+k*.063],.088,.088,madeira);
      }
      for(const L of [-1,1]){
        viga([p+L*.30,.14,pico-.20],[p+L*.30,.59,pico-.20],.28,.26,patina,"tambor");
        viga([p-s*.91+L*.19,-.10,pico-.31],[p-s*.91+L*.19,-.10,.56],.025,.025,ferro,"cabo");
        caixa(p-s*.91+L*.19,-.10,.33+L*.071,.28,.42,.25,cobre);
      }
      const u=s*2.62,gancho=.44+a(n+31)*.31;
      viga([u,.105,pico+.41],[u,.105,gancho+.26],.024,.024,ferro,"cabo");
      viga([u,.105,gancho+.26],[u,.105,gancho+.03],.081,.081,cobre);
      viga([u,.105,gancho+.038],[u+s*.20,.105,gancho+.08],.078,.079,cobre);
      viga([u+s*.20,.105,gancho+.075],[u+s*.23,.105,gancho+.21],.072,.071,patina);
    }else{
      const s=a(n+24)<.5?1:-1;
      // Cornijas em rampas abertas, com lâminas de cobre à maneira do Condor e do Porco-espinho.
      for(let k=0;k<3;k++){
        const u=s*(k-1)*1.77,q=.29+k*(.34+a(n+37)*.09),v=k%2?.26:-.05;
        for(const D of [-1,1]){
          fundar(u+D*.71,v-.61,q,.188);fundar(u+D*.71,v+.61,q,.188);
          viga([u+D*.71,v-.60,.16],[u-D*.72,v+.60,q-.07],.097,.101,madeira);
        }
        for(let j=0;j<7;j++)caixa(u+(j-3)*.226,v,q-.033,.218,1.36,.104,j%3?madeiraClara:madeira);
        for(const D of [-1,1]){
          viga([u-.75,v-D*.64,q+.028],[u+.77,v-D*.64,q+.028],.087,.083,patina);
          for(let j=0;j<3;j++){
            const xx=u+(j-1)*.50;
            viga([xx,v-D*.58,q+.035],[xx-s*.25,v-D*.82,q+.28+.14*j],.145,.067,j%2?patina:cobre);
          }
        }
        if(k<2){
          const delta=.34+a(n+37)*.09;
          for(const t of [-1,1])viga([u+s*.69,v+t*.27,q-.072],[u+s*1.05,v+.23+t*.27,q+delta-.082],.092,.085,madeira);
        }
        if(k<2)for(let j=1;j<=3;j++){
          const d=j/4;
          caixa(u+s*(.72+d*.36),v-.10+d*.30,q+d*(.34+a(n+37)*.09),.172,.69,.101,escura);
        }
      }
    }
  }
  return {barras,bases};
}

export function pisoDasFalesias(c:CampoPartidaWilddraw){
  const itens:{x:number;y:number;h:number;w:number;d:number;cor:string;giro:number}[]=[];
  const a=c.acaso;
  if(!c.aberto)for(const t of c.pontes){
    const ponto=(u:number,v:number)=>{
      const k=t+u,b=c.horizontal?-c.secao(k,0).banda:-c.secao(0,k).banda;
      return c.horizontal?{x:k,y:b+v}:{x:b+v,y:k};
    };
    const n=Math.ceil((c.margem+.24)/.27);
    for(let j=-n;j<=n;j++)for(let k=-2;k<=2;k++){
      const p=ponto(k*.697,j*.27),lados=[-.345,.345].flatMap(du=>[-.133,.133].map(dv=>ponto(k*.697+du,j*.27+dv)));
      const h=Math.min(c.altura(p.x,p.y),...lados.map(p=>c.altura(p.x,p.y)));
      itens.push({...p,h:h+.026,w:c.horizontal?.71:.279,d:c.horizontal?.279:.71,cor:Math.abs(k)===2&&j%4===0?patina:j%3?madeiraClara:madeira,giro:0});
    }
  }
  const pedacos:{x:number;y:number;h:number;w:number;d:number;cor:string;giro:number}[]=[];
  for(let i=0;i<124&&pedacos.length<19;i++){
    const n=75700+i*11,x=1.3+25.4*a(n),y=1.3+15.3*a(n+1),raio=.55;
    const h=c.solo(x,y,raio);
    if(h===undefined||c.classe(x,y)!=="terra"||limiteVisualJardim(c,x,y)<raio+.13||pedacos.some(p=>Math.hypot(x-p.x,y-p.y)<2.1))continue;
    const menor=Math.min(h,c.altura(x-.25,y-.19),c.altura(x+.25,y+.19));
    pedacos.push({x,y,h:menor+.005,w:.34+.34*a(n+6),d:.24+.13*a(n+8),cor:i%2?patina:cobre,giro:a(n+7)*Math.PI*2});
  }
  return {itens,pedacos};
}
