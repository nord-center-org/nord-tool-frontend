import * as T from "three";
import { N } from "@/react-app/utils/games/naval";

export type GradeNavalVisual={x:number;y:number;cel:number;gw:number};
export function arranjarGradesNaval(w:number,h:number,k:number):GradeNavalVisual[]{
  if(!k)return [];
  const barra=h<310?43:55,pad=Math.min(13,Math.max(4,w*.023)),gap=Math.min(12,Math.max(4,w*.012));
  const usarH=Math.max(1,h-barra-pad*2);
  let c0=1,cel=0,nota=0;
  for(let c=1;c<=k;c++){
    const l=Math.ceil(k/c),s=Math.max(0,Math.min((w-2*pad-(c-1)*gap)/c/(N+.6),(usarH-(l-1)*gap)/l/(N+1.85)));
    const score=s*(1-.04*(c*l-k)/k);
    if(score>nota){nota=score;c0=c;cel=s;}
  }
  const gw=N*cel,bw=gw+cel*.6,bh=gw+cel*1.85,ls=Math.ceil(k/c0);
  const yy=barra+(h-barra-ls*bh-(ls-1)*gap)/2;
  return Array.from({length:k},(_,i)=>{
    const r=Math.floor(i/c0),c=i%c0,m=Math.min(c0,k-r*c0);
    return{x:(w-m*bw-(m-1)*gap)/2+c*(bw+gap)+cel*.30,y:yy+r*(bh+gap)+cel*1.53,cel,gw};
  });
}

interface MarTema{fundo:readonly string[];casa:string}
export function criarMesaNaval3D(caixa:HTMLElement,hud:HTMLCanvasElement,t:MarTema){
  let gl:T.WebGLRenderer;
  try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=gl.domElement;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,2050);
  cam.position.z=960;gl.toneMapping=T.ACESFilmicToneMapping;
  const sol=new T.DirectionalLight("#eafaff",2.08),contra=new T.DirectionalLight("#82baff",1.29);
  sol.position.set(-8,9,12);contra.position.set(5,-3,8);cena.add(sol,contra,new T.HemisphereLight("#c5e7ff","#243d58",1.3));
  const box=new T.BoxGeometry(),plano=new T.PlaneGeometry(),gem=new T.OctahedronGeometry(1),ring=new T.RingGeometry(.72,1,24);
  const hull=new T.Shape();
  hull.moveTo(-.48,-.13);hull.lineTo(-.35,-.27);hull.lineTo(.31,-.27);hull.lineTo(.49,-.03);
  hull.lineTo(.49,.03);hull.lineTo(.31,.27);hull.lineTo(-.35,.27);hull.lineTo(-.48,.13);hull.closePath();
  const peça=new T.ExtrudeGeometry(hull,{depth:.22,bevelEnabled:true,bevelThickness:.055,bevelSize:.028,bevelSegments:2,steps:1});
  function ondas(a:string,b:string,forte:number){
    return new T.ShaderMaterial({
      uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},relogio:{value:0},f:{value:forte}},
      vertexShader:[
        "varying vec2 p;void main(){p=uv;vec4 q=vec4(position,1.);",
        "#ifdef USE_INSTANCING",
        "q=instanceMatrix*q;",
        "#endif",
        "gl_Position=projectionMatrix*modelViewMatrix*q;}",
      ].join("\n"),
      fragmentShader:[
        "varying vec2 p;uniform vec3 a;uniform vec3 b;uniform float relogio;uniform float f;",
        "void main(){vec2 q=gl_FragCoord.xy*.04;",
        "float v=sin(q.y+sin(q.x*.45+relogio*.46)*.73-relogio*1.08);",
        "float u=sin(q.x*.5+q.y*.92-relogio*.86);",
        "float crista=pow(max(0.,v),16.)*.13+pow(max(0.,u),25.)*.069;",
        "float m=clamp(.26+p.y*.48+v*.045+u*.047+crista*f,0.,1.);",
        "gl_FragColor=vec4(mix(a,b,m)+vec3(.13,.35,.46)*crista*f,1.);",
        "#include <colorspace_fragment>",
        "}",
      ].join("\n"),
    });
  }
  const mar=ondas(t.fundo[1],t.fundo[0],1.08),cri=ondas(t.fundo[1],t.casa,.66);
  const cenário=new T.Mesh(plano,mar);cena.add(cenário);
  const grade=new T.InstancedMesh(plano,cri,8),base=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:"#fff",metalness:.4,roughness:.47}),40);
  const placas=new T.InstancedMesh(box,new T.MeshBasicMaterial({color:"#fff",toneMapped:false}),400);
  const enfeite=new T.InstancedMesh(peça,new T.MeshStandardMaterial({color:"#fff",metalness:.17,roughness:.32}),60);
  const aneis=new T.InstancedMesh(ring,new T.MeshBasicMaterial({color:"#fff",transparent:true,opacity:.87,depthWrite:false,toneMapped:false}),850);
  const marcador=new T.InstancedMesh(gem,new T.MeshStandardMaterial({color:"#fff",metalness:.28,roughness:.43}),850);
  const objetos=[grade,base,placas,enfeite,aneis,marcador];
  for(const o of objetos){o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(o);}
  const d=new T.Object3D(),color=new T.Color();
  let perdido=false;
  const perdeu=(e:Event)=>{e.preventDefault();perdido=true;tela.style.visibility="hidden";};
  const voltou=()=>{perdido=false;};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  function add(o:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,t:number,cor?:string,a=0){
    if(o.count>=o.instanceMatrix.count||w<=0||h<=0)return;
    const i=o.count++;
    d.position.set(x,-y,z);d.scale.set(w,h,t);d.rotation.set(0,0,a);d.updateMatrix();o.setMatrixAt(i,d.matrix);
    if(cor)o.setColorAt(i,color.set(cor));
  }
  return{
    redimensionar(w:number,h:number,dpr:number){
      cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();
      cenário.position.set(w/2,-h/2,-48);cenário.scale.set(w,h,1);
      gl.setPixelRatio(dpr);gl.setSize(w,h);
    },
    iniciar(tempo:number){
      for(const o of objetos)o.count=0;
      mar.uniforms.relogio.value=tempo;cri.uniforms.relogio.value=tempo;
      return !perdido&&!gl.getContext().isContextLost();
    },
    grade(g:GradeNavalVisual,cor:string,viva:boolean){
      const {x,y,gw,cel:s}=g,m=x+gw/2,n=y+gw/2;
      add(base,m,n+2,-16,gw+s*.44,gw+s*.44,3,"#13273b");
      add(base,m,n,-11,gw+s*.34,gw+s*.32,2,"#526f8d");
      add(grade,m,n,-7,gw,gw,1);
      const linha=viva?"#557b9a":"#314e65";
      for(let i=1;i<N;i++){
        add(placas,x+s*i,n,-2,Math.max(.45,s*.033),gw,.45,linha);
        add(placas,m,y+s*i,-2,gw,Math.max(.45,s*.033),.45,linha);
      }
      for(const k of [-1,1]){
        add(placas,m,n+k*(gw/2+s*.065),0,gw+s*.13,Math.max(1,s*.05),.47,cor);
        add(placas,m+k*(gw/2+s*.065),n,0,Math.max(1,s*.05),gw+s*.13,.47,cor);
      }
      for(const u of [-1,1])for(const v of [-1,1]){
        add(marcador,m+u*(gw/2+s*.098),n+v*(gw/2+s*.098),1,s*.083,s*.083,.7,viva?"#96daf6":"#6d7f93");
      }
    },
    peça(x:number,y:number,tam:number,hor:boolean,s:number,sombreada:boolean,cor:string){
      const ang=hor?0:Math.PI/2;
      add(enfeite,x,y,2,s*(tam-.12),s*.94,Math.min(10,s*.34),sombreada?"#425166":cor,ang);
      add(enfeite,x,y-.28,5,s*(tam-.58),s*.58,Math.min(6,s*.21),sombreada?"#61738b":"#b9dce4",ang);
      for(let k=1;k<tam;k++){
        const q=(k-tam/2)*s*.73;
        add(placas,x+(hor?q:0),y+(hor?0:q),8,hor?s*.14:s*.24,hor?s*.24:s*.14,.55,sombreada?"#283849":"#45607a");
      }
    },
    marca(x:number,y:number,s:number,tipo:number,tempo:number){
      if(tipo===1){add(aneis,x,y,12,s*.21,s*.21,1,"#a9e6fa");return;}
      if(tipo===2){
        add(marcador,x,y,12,s*.27,s*.24,Math.min(12,s*.40),"#ff8e62",tempo*.56);
        add(aneis,x,y,13,s*.24,s*.24,1,"#ffe2b0");
      }else add(marcador,x,y,12,s*.17,s*.17,Math.min(8,s*.25),"#ef7190",Math.PI/4);
    },
    pintar(){
      for(const o of objetos){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
      try{gl.render(cena,cam);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      for(const o of objetos){o.dispose();(o.material as T.Material).dispose();}
      [box,plano,gem,ring,peça].forEach(o=>o.dispose());mar.dispose();gl.dispose();tela.remove();
    },
  };
}
