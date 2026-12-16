import * as T from "three";
import type { BolaArk, EstadoArk } from "@/react-app/utils/games/arkanoid";

export const CORES_ARK=["#38bdf8","#fb7185","#fbbf24","#a78bfa","#34d399","#fb923c","#f472b6","#a3e635"];
export interface PainelArk {x:number;y:number;w:number;h:number}
type Pos = {x:number;y:number};
const PROPORCAO=.73;

/** Premia a maior área legível sem cortar uma vaga: um campo por jogador, mesmo em retrato. */
export function distribuirArk(w:number,h:number,n:number):PainelArk[]{
  if(n<1)return [];
  const gap=Math.max(3,Math.min(13,w*.017)), pad=Math.max(4,Math.min(14,w*.025));
  const largura=Math.max(1,w-2*pad),altura=Math.max(1,h-2*pad);
  let melhor=0,ncol=1,bw=1,bh=1;
  for(let c=1;c<=n;c++){
    const l=Math.ceil(n/c);
    const maxW=(largura-gap*(c-1))/c,maxH=(altura-gap*(l-1))/l;
    if(maxW<1||maxH<1)continue;
    const hh=Math.min(maxH,maxW/PROPORCAO),ww=hh*PROPORCAO;
    const nota=ww*hh*(1-.065*(l*c-n)/Math.max(1,n));
    if(nota>melhor){melhor=nota;ncol=c;bw=ww;bh=hh;}
  }
  const lin=Math.ceil(n/ncol),totalH=lin*bh+(lin-1)*gap,y0=(h-totalH)/2;
  return Array.from({length:n},(_,i)=>{
    const r=Math.floor(i/ncol),c=i%ncol,quantos=Math.min(ncol,n-r*ncol);
    const totalW=quantos*bw+(quantos-1)*gap;
    return {x:(w-totalW)/2+c*(bw+gap),y:y0+r*(bh+gap),w:bw,h:bh};
  });
}

export function bolaVisualArk(b:BolaArk,antes:BolaArk|undefined,alfa:number):Pos {
  if(!antes||antes.presa!==b.presa||Math.abs(antes.x-b.x)+Math.abs(antes.y-b.y)>.055)return b;
  return {x:T.MathUtils.lerp(antes.x,b.x,alfa),y:T.MathUtils.lerp(antes.y,b.y,alfa)};
}
export const corBlocoArk=(y:number,p:number,hp:number,ind:boolean) => ind?"#5f7191":hp>1?"#f8a663":CORES_ARK[(Math.floor(y*100)+p)%CORES_ARK.length];

export function criarCenaArkanoid(caixa:HTMLElement,hud:HTMLCanvasElement) {
  let render:T.WebGLRenderer;
  try{render=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=render.domElement; tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  render.outputColorSpace=T.SRGBColorSpace;render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.16;
  const scene=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,2500);
  cam.position.z=1100;
  const frontal=new T.DirectionalLight("#f9dfca",2.62),lado=new T.DirectionalLight("#75c5ff",1.54);
  frontal.position.set(-3,8,10);lado.position.set(12,-4,5);
  scene.add(frontal,lado,new T.HemisphereLight("#d5edff","#24284a",1.49));
  const caixaGeo=new T.BoxGeometry(1,1,1),esfera=new T.SphereGeometry(1,18,11),estilhaço=new T.OctahedronGeometry(1);
  const disco=new T.CircleGeometry(1,32),plano=new T.PlaneGeometry(1,1);
  const shape=new T.Shape();
  shape.moveTo(-.5,-.36);shape.lineTo(-.43,-.48);shape.lineTo(.43,-.48);shape.lineTo(.5,-.36);
  shape.lineTo(.5,.36);shape.lineTo(.43,.48);shape.lineTo(-.43,.48);shape.lineTo(-.5,.36);shape.closePath();
  const prisma=new T.ExtrudeGeometry(shape,{depth:.48,bevelEnabled:true,bevelSegments:2,bevelThickness:.055,bevelSize:.048,steps:1});
  const geos=[caixaGeo,esfera,estilhaço,disco,plano,prisma];
  const mats=new Set<T.Material>();
  const mat=(cor:string,metal=0,em=0)=>{
    const m=new T.MeshStandardMaterial({color:cor,metalness:metal,roughness:metal?.37:.68,emissive:cor,emissiveIntensity:em});mats.add(m);return m;
  };
  function obj(geo:T.BufferGeometry,m:T.Material,p:T.Object3D,x:number,y:number,z:number,a:number,b:number,c:number){
    const o=new T.Mesh(geo,m);o.position.set(x,-y,z);o.scale.set(a,b,c);p.add(o);return o;
  }
  const fundo=new T.ShaderMaterial({
    vertexShader:"varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:[
      "varying vec2 p;",
      "void main(){vec2 q=(p-.5)*vec2(1.4,1.);float r=1.-smoothstep(.12,.82,length(q));",
      "float wave=.0185*(1.+sin((p.y+p.x*.48)*315.));",
      "vec3 c=vec3(.008,.014,.036)+r*vec3(.026,.046,.087)+wave*vec3(.44,.52,1.);",
      "gl_FragColor=vec4(c,1.);",
      "#include <colorspace_fragment>",
      "}",
    ].join("\n"),
  });
  mats.add(fundo);
  const fundoMesh=obj(plano,fundo,scene,0,0,-35,1,1,1);
  const estatico=new T.Group(),pecas=new T.Group();scene.add(estatico,pecas);
  const piso=mat("#162844",.25),linha=mat("#214365",.22,.12),metal=mat("#59718b",.56);
  const escuro=mat("#1b243b",.5),base=mat("#333e59",.43),luz=mat("#a4f0ff",.33,.58);
  const dourado=mat("#fbf5bf",.27,.57);
  const placaBase=mat("#ffffff",.29,.0);
  const reforço=mat("#edf5ff",.61,.10);
  const vidro=new T.MeshBasicMaterial({color:"#baf3ff",transparent:true,opacity:.18,depthWrite:false});
  mats.add(vidro);
  const tons=CORES_ARK.map(c=>mat(c,.38,.39));
  const cubos=new T.InstancedMesh(prisma,placaBase,8*45);
  const dentes=new T.InstancedMesh(caixaGeo,reforço,8*45*2);
  cubos.count=0;dentes.count=0;cubos.frustumCulled=false;dentes.frustumCulled=false;
  pecas.add(cubos,dentes);
  const dummy=new T.Object3D(), cor=new T.Color();
  const colocar=(m:T.InstancedMesh,i:number,x:number,y:number,z:number,sx:number,sy:number,sz:number)=>{
    dummy.position.set(x,-y,z); dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
  };
  const blocosPartidos:Array<{o:T.Mesh;resto:number;vx:number;vy:number;dx:number;dy:number}>=Array.from({length:96},()=>{
    const o=obj(estilhaço,luz,pecas,0,0,4,1,1,1);o.visible=false;
    return {o,resto:0,vx:0,vy:0,dx:0,dy:0};
  });
  let cursorP=0;
  const colecao=new Map<string,number>();
  function quebrar(x:number,y:number,s:number,i:number,num:number){
    for(let k=0;k<num;k++){
      const p=blocosPartidos[cursorP++%blocosPartidos.length],a=k*Math.PI*2/num+.2*i;
      p.resto=.22+.051*(k%3);p.vx=Math.cos(a)*s*3.7;p.vy=Math.sin(a)*s*4.4;p.dx=x;p.dy=y;
      p.o.material=tons[i%8];p.o.visible=true;p.o.scale.setScalar(s*.31);p.o.position.set(x,-y,3);
    }
  }
  const grades:T.InstancedMesh[]=[];
  let telas:PainelArk[]=[],w=1,h=1;
  let falhou=false,modelo="";
  const barras=Array.from({length:8},(_,i)=>{
    const raiz=new T.Group();pecas.add(raiz);
    obj(prisma,metal,raiz,0,0,0,1,1,1);
    obj(caixaGeo,tons[i],raiz,0,-.17,.42,.93,.20,.23);
    for(const d of [-1,1])obj(caixaGeo,luz,raiz,d*.37,.06,.56,.11,.30,.18);
    return raiz;
  });
  type Bolinha={nucleo:T.Mesh;halo:T.Mesh;trilha:T.Mesh[];historico:Pos[];idade:number};
  const bolaPorCanal:Array<Bolinha[]>=Array.from({length:8},()=>[]);
  function construirBola(){
    const nucleo=obj(esfera,dourado,pecas,0,0,9,1,1,1),halo=obj(disco,vidro,pecas,0,0,7,1,1,1);
    const trilha=Array.from({length:6},(_,i)=>obj(esfera,i%2?luz:dourado,pecas,0,0,3,1,1,1));
    return {nucleo,halo,trilha,historico:[],idade:0};
  }
  function montar(ids:number[]){
    const n=ids.length;
    telas=distribuirArk(w,h,n);estatico.clear();grades.splice(0).forEach(m=>m.dispose());
    const linhas:T.Mesh<T.BufferGeometry,T.Material>[]=[];
    for(const [i,b] of telas.entries()){
      const s=Math.max(1,b.w*.016);
      const tom=tons[ids[i]%8];
      const {x,y,w:ww,h:hh}=b;
      obj(caixaGeo,escuro,estatico,x+ww/2,y+hh/2,-9,ww+2*s,hh+2*s,6);
      obj(caixaGeo,piso,estatico,x+ww/2,y+hh/2,-5,ww,hh,.74);
      obj(caixaGeo,base,estatico,x+ww/2,y+hh*.945,-3.8,ww*.997,hh*.076,.78);
      for(const d of [-1,1]){
        const x2=x+(d===1?ww:0);
        obj(caixaGeo,metal,estatico,x2,y+hh/2,-1,Math.max(2,s),hh,1.6);
        obj(caixaGeo,tom,estatico,x2+d*s*.47,y+hh*.52,0,Math.max(1,s*.44),hh*.87,.8);
      }
      obj(caixaGeo,tom,estatico,x+ww*.5,y+.010*hh,0,ww*.89,Math.max(1.3,hh*.007),1.2);
      for(let k=1;k<6;k++){
        const x2=x+ww*k/6;
        linhas.push(obj(caixaGeo,linha,estatico,x2,y+hh*.5,-4.1,Math.max(.6,s*.23),hh*.87,.12));
      }
      for(let k=1;k<12;k++){
        linhas.push(obj(caixaGeo,linha,estatico,x+ww/2,y+hh*k/12,-4.2,ww*.99,Math.max(.7,s*.20),.11));
      }
      for(const d of [-1,1])for(const r of [-1,1]){
        const x3=x+(d===1?ww-s*1.91:s*1.91),y3=y+(r===1?hh-s*1.94:s*1.94);
        obj(caixaGeo,tom,estatico,x3,y3,.2,s*2.42,s*.49,.6);
      }
    }
    if(linhas.length){
      const lote=new T.InstancedMesh(caixaGeo,linha,linhas.length);
      linhas.forEach((o,i)=>{o.updateMatrix();lote.setMatrixAt(i,o.matrix);estatico.remove(o);});
      lote.instanceMatrix.needsUpdate=true;estatico.add(lote);grades.push(lote);
    }
  }
  function reiniciar(){
    colecao.clear();
    blocosPartidos.forEach(p=>{p.resto=0;p.o.visible=false;});
    bolaPorCanal.flat().forEach(a=>{a.historico.length=0;a.idade=0;a.trilha.forEach(o=>{o.visible=false;});});
  }
  const perda=(ev:Event)=>{ev.preventDefault();falhou=true;tela.style.display="none";};
  tela.addEventListener("webglcontextlost",perda);
  return {
    redimensionar(largura:number,altura:number){
      if(falhou)return;
      w=largura;h=altura;modelo="";
      cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();
      fundoMesh.position.set(w/2,-h/2,-35);fundoMesh.scale.set(w,h,1);
      render.setPixelRatio(Math.min(w<540?1.35:1.55,window.devicePixelRatio||1));render.setSize(w,h);
    },
    reiniciar,
    desenhar(e:EstadoArk,antes:EstadoArk|null,alfa:number,dt:number){
      if(falhou)return false;
      const ids=e.jogadores.map(p=>p.id),k=ids.join(",");
      if(modelo!==k){montar(ids);modelo=k;reiniciar();}
      const d=Math.max(0,Math.min(dt,.065));
      let n=0,nDentes=0;
      for(const [i,p] of e.jogadores.entries()){
        const b=telas[i], previous=antes?.jogadores[i];
        const vol=Math.max(1,Math.min(b.w,b.h)), xR=b.x,yR=b.y;
        const raq=typeof previous?.paddle==="number"?T.MathUtils.lerp(previous.paddle,p.paddle,alfa):p.paddle;
        const barra=barras[p.id];barra.visible=p.vivo;barra.position.set(xR+raq*b.w,-(yR+b.h*.919),3.15);
        barra.scale.set(p.largura*b.w*.910,b.h*.016,3.4);
        p.blocos.forEach((o,j)=>{
          const chave=i+"/"+j,antesHp=colecao.get(chave);
          const x=xR+o.x*b.w,y=yR+o.y*b.h;
          if(antesHp!==undefined&&o.hp<antesHp)quebrar(x,y,Math.min(12,b.w*.021),i,o.hp===0?8:4);
          colecao.set(chave,o.hp);
          if(o.hp===0&&!o.indestrutivel)return;
          if(n>=cubos.instanceMatrix.count)return;
          const xdif=b.w*.079,ydif=b.h*.029;
          colocar(cubos,n,x,y,1.12,xdif,ydif,Math.min(7,vol*.034));
          cor.set(corBlocoArk(o.y,p.id,o.hp,o.indestrutivel));cubos.setColorAt(n,cor);n++;
          if(o.hp>1||o.indestrutivel){
            const total=o.indestrutivel?2:1;
            for(let z=0;z<total&&nDentes<dentes.instanceMatrix.count;z++){
              colocar(dentes,nDentes++,x+(z-(total-1)/2)*xdif*.28,y-ydif*.23,5.3,xdif*.16,ydif*.10,.4);
            }
          }
        });
        const bx=bolaPorCanal[i],raio=Math.max(2.2,Math.min(8.5,vol*.018));
        p.bolas.forEach((r,j)=>{
          bx[j]??=construirBola();
          const a=bx[j],v=bolaVisualArk(r,previous?.bolas[j],alfa);
          const x=xR+v.x*b.w,y=yR+v.y*b.h;
          const mostrar=p.vivo&&v.y<=1.005;
          a.nucleo.visible=mostrar;a.halo.visible=mostrar;
          a.nucleo.position.set(x,-y,7.6);a.nucleo.scale.setScalar(raio);
          a.halo.position.set(x,-y,7.01);a.halo.scale.setScalar(raio*1.66);
          if(r.presa||!mostrar||a.historico.length&&Math.hypot(a.historico[0].x-x,a.historico[0].y-y)>b.h*.11)a.historico.length=0;
          a.idade+=d;
          if(!r.presa&&mostrar&&a.idade>.021){a.historico.unshift({x,y});a.historico.length=Math.min(6,a.historico.length);a.idade=0;}
          a.trilha.forEach((o,k)=>{
            const q=a.historico[k];
            o.visible=!!q&&mostrar&&!r.presa;
            if(q){o.position.set(q.x,-q.y,6.4-k*.1);o.scale.setScalar(raio*Math.max(.13,.45-k*.052));}
          });
        });
        for(let q=p.bolas.length;q<bx.length;q++){
          const a=bx[q];a.nucleo.visible=false;a.halo.visible=false;a.trilha.forEach(o=>{o.visible=false;});a.historico.length=0;
        }
      }
      for(let i=0;i<barras.length;i++)if(!ids.includes(i))barras[i].visible=false;
      for(let i=e.jogadores.length;i<bolaPorCanal.length;i++){
        bolaPorCanal[i].forEach(b=>{b.nucleo.visible=false;b.halo.visible=false;b.trilha.forEach(o=>{o.visible=false;});});
      }
      cubos.count=n;cubos.instanceMatrix.needsUpdate=true;if(cubos.instanceColor)cubos.instanceColor.needsUpdate=true;
      dentes.count=nDentes;dentes.instanceMatrix.needsUpdate=true;
      for(const a of blocosPartidos){
        if(a.resto<=0){a.o.visible=false;continue;}
        a.resto-=d;a.dx+=a.vx*d;a.dy+=a.vy*d;
        a.o.position.set(a.dx,-a.dy,6.5);a.o.rotation.y+=d*9;a.o.scale.multiplyScalar(Math.exp(-d*3.9));
      }
      render.render(scene,cam);return true;
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perda);
      grades.forEach(m=>m.dispose());cubos.dispose();dentes.dispose();
      geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());render.dispose();render.forceContextLoss();tela.remove();
    },
  };
}
