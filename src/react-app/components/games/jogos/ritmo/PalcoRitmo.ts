import * as T from "three";

export type PistaVisual = {x:number;y:number;w:number;h:number};
const PROPORCAO=.69;

/** Melhor uso de área em 1–8 pistas; nenhuma pista fica fora da área visível. */
export function arranjarPistasRitmo(w:number,h:number,n:number):PistaVisual[]{
  if(!n)return [];
  const gap=Math.max(3,Math.min(11,Math.min(w,h)*.016));
  let col=1,bw=0,bh=0,ok=0;
  for(let c=1;c<=n;c++){
    const l=Math.ceil(n/c),hh=Math.max(0,Math.min((h-(l+1)*gap)/l,(w-(c+1)*gap)/(c*PROPORCAO))),ww=hh*PROPORCAO;
    const nota=ww*hh*(1-.055*(c*l-n)/n);
    if(nota>ok){ok=nota;col=c;bw=ww;bh=hh;}
  }
  const linhas=Math.ceil(n/col),y=(h-bh*linhas-gap*(linhas-1))/2;
  return Array.from({length:n},(_,i)=>{
    const r=Math.floor(i/col),c=i%col,quantas=Math.min(col,n-r*col);
    return {x:(w-(quantas*bw+(quantas-1)*gap))/2+c*(bw+gap),y:y+r*(bh+gap),w:bw,h:bh};
  });
}

export function posicaoTrilha(x:number,y:number,w:number,h:number,col:number,py:number){
  const escala=.65+.33*Math.max(0,Math.min(1,(py-y)/Math.max(1,h))),larg=w*.25*escala;
  return {x:x+w/2+(col-1.5)*larg,larg};
}

export function criarPalcoRitmo(caixa:HTMLElement,hud:HTMLCanvasElement){
  let gl:T.WebGLRenderer;
  try{gl=new T.WebGLRenderer({antialias:true,powerPreference:"low-power"});}
  catch{return null;}
  const tela=gl.domElement;tela.style.cssText=hud.style.cssText;tela.setAttribute("aria-hidden","true");caixa.insertBefore(tela,hud);
  const cena=new T.Scene(),cam=new T.OrthographicCamera(0,1,0,-1,.1,2050);
  cam.position.z=1000;gl.toneMapping=T.ACESFilmicToneMapping;
  const frente=new T.DirectionalLight("#f3eeff",2.10),lado=new T.DirectionalLight("#84d6ff",1.30);
  frente.position.set(-8,5,12);lado.position.set(4,-5,6);
  cena.add(frente,lado,new T.HemisphereLight("#cfe7ff","#212145",1.4));
  const cubo=new T.BoxGeometry(),oct=new T.OctahedronGeometry(1),plano=new T.PlaneGeometry();
  const radial=new T.CylinderGeometry(1,1,1,23);radial.rotateX(Math.PI/2);
  const ring=new T.RingGeometry(.79,1,30);
  const pistaGeo=new T.BufferGeometry();
  pistaGeo.setAttribute("position",new T.Float32BufferAttribute([-.325,0,0,.325,0,0,-.49,-1,0,.49,-1,0],3));
  pistaGeo.setIndex([0,2,1,1,2,3]);pistaGeo.computeVertexNormals();
  const face=new T.MeshStandardMaterial({color:"#fff",metalness:.28,roughness:.32});
  const flat=new T.MeshBasicMaterial({color:"#fff",toneMapped:false});
  const borda=new T.MeshStandardMaterial({color:"#fff",metalness:.09,roughness:.64});
  const halo=new T.MeshBasicMaterial({color:"#ffffff",opacity:.32,transparent:true,depthWrite:false,toneMapped:false});
  const gradiente=new T.ShaderMaterial({
    vertexShader:"varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:[
      "varying vec2 p;void main(){vec2 q=(p-.5)*vec2(1.12,.88);float r=1.-smoothstep(.04,.72,length(q));",
      "float beams=pow(max(0.,sin(22.*p.x+2.*sin(7.*p.y))),12.)*smoothstep(.12,.8,p.y);",
      "gl_FragColor=vec4(vec3(.008,.012,.029)+r*vec3(.027,.034,.080)+beams*vec3(.009,.013,.038),1.);",
      "#include <colorspace_fragment>",
      "}",
    ].join("\n"),
  });
  const fundo=new T.Mesh(plano,gradiente);cena.add(fundo);
  const base=new T.InstancedMesh(cubo,borda,180),trilhas=new T.InstancedMesh(pistaGeo,flat,8),riscos=new T.InstancedMesh(cubo,flat,2000);
  const tampas=new T.InstancedMesh(radial,face,600),gemas=new T.InstancedMesh(oct,face,600),aneis=new T.InstancedMesh(ring,halo,42);
  const objetos=[base,trilhas,riscos,tampas,gemas,aneis];
  for(const o of objetos){o.count=0;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);cena.add(o);}
  const m=new T.Object3D(),cor=new T.Color();
  let perdida=false;
  const perdeu=(ev:Event)=>{ev.preventDefault();perdida=true;tela.style.visibility="hidden";};
  const voltou=()=>{perdida=false;};
  tela.addEventListener("webglcontextlost",perdeu);tela.addEventListener("webglcontextrestored",voltou);
  function add(obj:T.InstancedMesh,x:number,y:number,z:number,sx:number,sy:number,sz:number,c:string,ang=0){
    if(sx<=0||sy<=0||obj.count>=obj.instanceMatrix.count)return;
    const i=obj.count++;
    m.position.set(x,-y,z);m.scale.set(sx,sy,sz);m.rotation.set(0,0,ang);
    m.updateMatrix();obj.setMatrixAt(i,m.matrix);obj.setColorAt(i,cor.set(c));
  }
  function segmento(x:number,y:number,xx:number,yy:number,esp:number,cor:string){
    const dx=xx-x,dy=yy-y;
    add(riscos,(x+xx)/2,(y+yy)/2,1,Math.hypot(dx,dy),esp,.28,cor,-Math.atan2(dy,dx));
  }
  return{
    redimensionar(w:number,h:number,dpr:number){
      cam.right=w;cam.bottom=-h;cam.updateProjectionMatrix();
      fundo.position.set(w/2,-h/2,-40);fundo.scale.set(w,h,1);
      gl.setPixelRatio(dpr);gl.setSize(w,h);
    },
    iniciar(){for(const o of objetos)o.count=0;return !perdida&&!gl.getContext().isContextLost();},
    trilha(x:number,y:number,w:number,h:number,show:boolean,tempo:number){
      add(base,x+w/2,y+h/2,-14,w,h,2,"#121b33");
      add(base,x+w/2,y+h/2,-11,w*.984,h*.976,.8,"#091325");
      add(trilhas,x+w/2,y,-7,w,h,1,show?"#174070":"#1b2045");
      const contorno=show?"#78e5f4":"#566fb2";
      segmento(x+w*.175,y,x+w*.01,y+h,Math.max(.7,w*.011),contorno);
      segmento(x+w*.825,y,x+w*.99,y+h,Math.max(.7,w*.011),contorno);
      for(let lane=1;lane<4;lane++){
        const q=lane/4-.5;
        segmento(x+w*(.5+.65*q),y,x+w*(.5+.98*q),y+h,Math.max(.5,w*.006),"#414e80");
      }
      const t=.5+.5*Math.sin(tempo*2.3);
      for(const s of [-1,1])for(let k=0;k<4;k++){
        const px=x+w*(.5+s*.43),py=y+h*(.055+k*.044);
        add(tampas,px,py,2,w*.023,w*.021,.9,(k+t*2)%2>1?"#83e0ed":"#314b77");
      }
    },
    receptor(x:number,y:number,r:number,c:string,aceso:boolean){
      add(tampas,x,y,2,r,r,r*.13,c);
      add(tampas,x,y,4,r*.79,r*.79,r*.125,aceso?c:"#122037");
      if(aceso)add(aneis,x,y,6,r*1.4,r*1.4,1,c);
    },
    nota(x:number,y:number,r:number,lane:number,c:string){
      add(tampas,x,y+r*.10,7,r,r*.91,r*.28,"#172445");
      if(lane===1||lane===2)add(gemas,x,y,10,r*.95,r*.92,r*.44,c,lane===1?Math.PI/4:0);
      else add(tampas,x,y,10,r,r*.87,r*.45,c);
    },
    pintar(){
      for(const o of objetos){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;}
      try{gl.render(cena,cam);tela.style.visibility="";return true;}
      catch{tela.style.visibility="hidden";return false;}
    },
    destruir(){
      tela.removeEventListener("webglcontextlost",perdeu);tela.removeEventListener("webglcontextrestored",voltou);
      objetos.forEach(o=>o.dispose());[cubo,oct,plano,radial,ring,pistaGeo].forEach(g=>g.dispose());
      [face,flat,borda,halo,gradiente].forEach(g=>g.dispose());gl.dispose();tela.remove();
    },
  };
}
