import * as T from "three";

export type EstiloArvoreCampo="folhosa"|"conifera"|"seco";
export type ArvoreCampo={x:number;y:number;z:number;altura:number;giro:number;tom:string;forma:number};
const rnd=(seed:number)=>{
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
};
const TAU=Math.PI*2;

// Geometria local com base em zero: raízes, tronco cônico encurvado, bifurcações
// e folhas em placas pequenas. Três silhuetas por espécie, uma chamada por silhueta.
export function geometriaArvoreCampo(estilo:EstiloArvoreCampo,variante:number,detalharJardim=false,geada=false,brejo=false){
  const r=rnd(4161+variante*6151+estilo.length*7801),v:number[]=[],cs:number[]=[];
  const detalhe=rnd(9811+variante*7607);
  const carvalho=detalharJardim&&estilo==="folhosa";
  const neve=new T.Color("#eef5fa");
  const c=new T.Color(),folha=new T.Color("#b4b4a4"),caule=new T.Color("#79563c");
  const tri=(a:T.Vector3,b:T.Vector3,d:T.Vector3,tom:T.Color)=>{
    for(const p of [a,b,d]){ v.push(p.x,p.y,p.z);cs.push(tom.r,tom.g,tom.b); }
  };
  const xyz=(x:number,y:number,z:number)=>new T.Vector3(x,y,z);
  function madeira(a:T.Vector3,b:T.Vector3,ra:number,rb:number,faces=7){
    const eixo=b.clone().sub(a).normalize(),normal=new T.Vector3(0,0,1).cross(eixo).normalize(),lado=eixo.clone().cross(normal);
    function roda(p:T.Vector3,t:number,r0:number,f:number){return p.clone().addScaledVector(normal,Math.cos(t)*r0*f).addScaledVector(lado,Math.sin(t)*r0*f);}
    const caudas=Array.from({length:faces},()=>.79+r()*.45);
    for(let i=0;i<faces;i++){
      const t=i*TAU/faces,u=(i+1)*TAU/faces;
      const ap=roda(a,t,ra,caudas[i]),an=roda(a,u,ra,caudas[(i+1)%faces]);
      const bp=roda(b,t,rb,caudas[i]),bn=roda(b,u,rb,caudas[(i+1)%faces]);
      c.copy(caule).multiplyScalar(.78+r()*.43);tri(ap,bp,an,c);tri(an,bp,bn,c);
    }
  }
  function copa(o:T.Vector3,rx:number,ry:number,rz:number,viés:number){
    const n=carvalho?11:9,andares=[[-.73,.40],[-.31,.88],[.18,1],[.62,.70],[.95,.22]];
    const aneis=andares.map(([y,r0],andar)=>Array.from({length:n},(_,i)=>{
      const t=(i+(andar%2)*.46)*TAU/n,f=r0*(.77+r()*.42);
      return xyz(o.x+rx*f*Math.cos(t)+y*viés,o.y+ry*(y+(r()-.5)*.27),o.z+rz*f*Math.sin(t));
    }));
    for(let k=0;k<aneis.length;k++)for(let i=0;i<n;i++){
      const a=aneis[k][i],b=aneis[k][(i+1)%n],d=aneis[k+1]?.[i]??xyz(o.x+viés,o.y+ry*1.03,o.z),f=aneis[k+1]?.[(i+1)%n];
      c.copy(folha).multiplyScalar(.55+k*.085+r()*.17);tri(a,b,d,c);if(f)tri(b,f,d,c);
      if(geada&&estilo==="conifera"&&k>=3&&detalhe()>.39){
        const cobrir=(p:T.Vector3,q:T.Vector3)=>p.clone().lerp(q,.10).add(xyz(0,.012+detalhe()*.008,0));
        c.copy(neve).multiplyScalar(.81+detalhe()*.17);
        tri(cobrir(a,d),cobrir(b,d),cobrir(d,a),c);
        if(f&&detalhe()>.27)tri(cobrir(b,d),cobrir(f,d),cobrir(d,a),c);
      }
      if(carvalho&&k>=2&&detalhe()>.51){
        // Rocetas na silhueta, sobre os galhos que já dão volume à copa.
        const broto=a.clone().lerp(b,.31).lerp(d,.21);
        const t=(i+(k%2)*.46)*TAU/n;
        for(let j=0;j<3;j++){
          const aFolha=t+(j-1)*.56;
          const comp=.07+detalhe()*.087,larg=.032+detalhe()*.026;
          const ponta=broto.clone().add(xyz(Math.cos(aFolha)*comp,(detalhe()-.28)*comp,Math.sin(aFolha)*comp));
          const veio=broto.clone().lerp(ponta,.58);veio.y+=.015;
          const esq=veio.clone().add(xyz(-Math.sin(aFolha)*larg,-.012,Math.cos(aFolha)*larg));
          const dir=veio.clone().add(xyz(Math.sin(aFolha)*larg,-.012,-Math.cos(aFolha)*larg));
          c.copy(folha).multiplyScalar(.82+detalhe()*.15);tri(broto,esq,veio,c);tri(esq,ponta,veio,c);
          c.multiplyScalar(.84);tri(broto,veio,dir,c);tri(veio,ponta,dir,c);
        }
      }
      // Ajeita a silhueta com galhinhos de folhas alongadas, não esferas.
      if(k>0&&r()>.26){
        const t=(i+(r()-.5)*.8)*TAU/n,w=.045+r()*.032;
        const bico=a.clone().add(xyz(Math.cos(t)*rx*.34,(r()-.57)*ry*.66,Math.sin(t)*rz*.32));
        const meio=a.clone().lerp(bico,.55);
        const dd=xyz(-Math.sin(t)*w,.02,Math.cos(t)*w);
        c.copy(folha).multiplyScalar(.68+r()*.29);
        tri(a,meio.clone().add(dd),bico,c);tri(a,bico,meio.clone().sub(dd),c);
      }
    }
  }
  const inclina=(r()-.5)*(brejo?.82:.39);
  const centro=[xyz(0,-.028,0),xyz(inclina*.18,.25,.015),xyz(inclina*.42,.51,-.035),xyz(inclina,.82,.018),xyz(inclina*.78,1.07,.026)];
  for(let i=0;i<centro.length-1;i++)madeira(centro[i],centro[i+1],.105-i*.021,.086-i*.021);
  for(let i=0;i<5;i++){
    const t=(i+r()*.61)*TAU/5,d=.25+r()*.13;
    madeira(xyz(0,.09,0),xyz(Math.cos(t)*d,-.018,Math.sin(t)*d),.065,.017,6);
  }
  if(estilo==="conifera"){
    for(let j=0;j<5;j++){
      const nivel=.30+j*.15,ra=.38-j*.058;
      for(let i=0;i<5;i++){
        const t=(i+j*.62)*TAU/5,a=xyz(inclina*nivel,nivel,0),b=xyz(inclina*nivel+Math.cos(t)*ra,nivel-.12,Math.sin(t)*ra);
        madeira(a,b,.027-j*.003,.008,5);
        copa(b.clone().lerp(a,.26),ra*.53,.112,ra*.53,Math.cos(t)*.07);
      }
    }
    copa(centro[4],.10,.19,.11,.03);
  } else {
    for(let i=0;i<7;i++){
      const t=(i+(r()-.5)*.67+variante*.2)*TAU/7,h=.37+r()*.38,d=.22+r()*.34;
      const a=xyz(inclina*.5,h,0),b=xyz(inclina*.78+Math.cos(t)*d*.58,h+.18,Math.sin(t)*d*.58);
      const fim=xyz(inclina*.68+Math.cos(t)*d,h+.32+r()*.13,Math.sin(t)*d);
      madeira(a,b,.065-i*.0055,.039-i*.003,6);madeira(b,fim,.039-i*.003,.010,6);
      for(const k of [-1,1]){
        const f=fim.clone().add(xyz(Math.cos(t+k*.8)*.14,.124,Math.sin(t+k*.8)*.15));
        madeira(b,f,.024,.005,5);
        if(estilo==="folhosa")copa(f,.145+r()*.14,.10+r()*.11,.145+r()*.13,(r()-.5)*.12);
      }
      if(brejo&&estilo==="folhosa"){
        // Ramos caídos dos salgueiros; sem copas soltas sob os galhos.
        for(let j=0;j<3;j++){
          const fio=fim.clone().add(xyz(Math.cos(t+j*.52)*.18,-.24-detalhe()*.13,Math.sin(t+j*.52)*.18));
          madeira(fim,fio,.018,.005,5);
          const meio=fim.clone().lerp(fio,.56);
          for(let k=0;k<5;k++){
            const inicio=meio.clone().lerp(fio,k/5);
            const lado=k%2?1:-1, ponta=inicio.clone().add(xyz(.096*lado,-.13-detalhe()*.09,.062*lado));
            const d=inicio.clone().lerp(ponta,.39).add(xyz(-.025,0,.021));
            const e=inicio.clone().lerp(ponta,.39).add(xyz(.025,0,-.021));
            c.copy(folha).multiplyScalar(.65+detalhe()*.32);tri(inicio,d,ponta,c);tri(inicio,ponta,e,c);
          }
        }
      }
      if(estilo==="folhosa")copa(fim,.21+r()*.12,.15+r()*.135,.20+r()*.14,(r()-.5)*.13);
    }
    if(estilo==="folhosa")copa(centro[4],.27,.23,.28,inclina*.14);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute("color",new T.Float32BufferAttribute(cs,3));
  g.computeVertexNormals();return g;
}
export function montarArvoresCampo(arvores:ArvoreCampo[],estilo:EstiloArvoreCampo,tonalidadeJardim=false,geada=false,brejo=false){
  const grupo=new T.Group(),d=new T.Object3D();
  for(let variante=0;variante<3;variante++){
    const lista=arvores.filter(a=>a.forma===variante);
    if(!lista.length)continue;
    const m=new T.InstancedMesh(geometriaArvoreCampo(estilo,variante,tonalidadeJardim,geada,brejo),
      new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96}),lista.length);
    lista.forEach((a,i)=>{
      d.position.set(a.x,a.y,a.z);d.rotation.y=a.giro;
      d.scale.set(a.altura*.78,a.altura,a.altura*.78);d.updateMatrix();
      m.setMatrixAt(i,d.matrix);m.setColorAt(i,new T.Color(a.tom).lerp(new T.Color("white"),geada?.79:tonalidadeJardim?.26:.49));
    });
    m.computeBoundingSphere();grupo.add(m);
  }
  return grupo;
}

export function pedraIrregularCampo(){
  const g=new T.IcosahedronGeometry(1,1),p=g.getAttribute("position");
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const f=.79+Math.sin(x*13.4+y*26.6-z*28.7)*.15+Math.cos(x*21.8-z*16.7)*.08;
    p.setXYZ(i,x*f,Math.max(-.76,y*f*.87),z*f);
  }
  g.computeVertexNormals();return g;
}
export function touceiraCampo(){
  const r=rnd(6189),v:number[]=[];
  for(let i=0;i<19;i++){
    const a=r()*TAU,d=r()*.69,w=.04+r()*.08,h=.19+r()*.74,x=Math.cos(a)*d,z=Math.sin(a)*d;
    v.push(x-w,0,z,x+w,0,z,x+Math.cos(a)*h*.5,h,z+Math.sin(a)*h*.45);
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g;
}
