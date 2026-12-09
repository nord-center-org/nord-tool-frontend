import * as T from "three";

/** Microgeometria em coordenadas locais: não desliza ao girar nem depende de texturas externas. */
/**
 * Estampa do tecido calculada por pixel (a malha da roupa tem arestas de ~3 cm: pintar por vértice vira borrão).
 * Respeita o atributo `estampa` (0 = área sem estampa, como colete e barra).
 */
const ESTAMPAS_GLSL:Record<string,string>={
  listrada:`float estampaF=fract(vEstudioLocal.y*52.0);
    float estampaS=smoothstep(.02,.1,estampaF)*(1.0-smoothstep(.45,.53,estampaF));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.85+.08,estampaS*.55*vEstampa);`,
  xadrez:`vec2 estampaQ=vec2((vEstudioLocal.x+vEstudioLocal.z*.35)*13.0,vEstudioLocal.y*13.0);
    vec2 estampaB=smoothstep(.46,.54,abs(fract(estampaQ)-.5)*2.0);
    vec2 estampaL=1.0-smoothstep(.0,.06,abs(fract(estampaQ*3.0)-.5)*2.0);
    vec3 estampaC=diffuseColor.rgb*(1.0-.30*estampaB.x-.30*estampaB.y);
    estampaC=mix(estampaC,diffuseColor.rgb*1.7+.12,max(estampaL.x*estampaB.y,estampaL.y*estampaB.x)*.55);
    diffuseColor.rgb=mix(diffuseColor.rgb,estampaC,vEstampa);`,
  riscas:`float estampaR=1.0-smoothstep(.05,.16,abs(fract((vEstudioLocal.x+vEstudioLocal.z*.4)*75.0)-.5)*2.0);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.9+.15,estampaR*.6*vEstampa);`,
  camuflada:`float estampaN=estudioNoise(vEstudioLocal*21.0)+.5*estudioNoise(vEstudioLocal*47.0);
    vec3 estampaCam=estampaN>.95?vec3(.21,.25,.15):estampaN>.7?vec3(.36,.35,.23):vec3(.15,.13,.09);
    diffuseColor.rgb=mix(diffuseColor.rgb,estampaCam*(.85+.3*estudioNoise(vEstudioLocal*300.0)),.85*vEstampa);`,
};

export function superficieEstudio(material:T.MeshStandardMaterial, tipo:"pele"|"tecido"|"couro"|"cabelo", estampa="lisa") {
  const desenho=ESTAMPAS_GLSL[estampa]??"";
  const escala={pele:530,tecido:680,couro:365,cabelo:430}[tipo];
  const intensidade={pele:.10,tecido:.16,couro:.12,cabelo:.14}[tipo];
  const variacao={pele:.044,tecido:.085,couro:.060,cabelo:.044}[tipo];
  material.customProgramCacheKey=()=>`estudio-3d-superficie-v1-${tipo}-${desenho?estampa:"lisa"}`;
  material.onBeforeCompile=(shader)=>{
    shader.vertexShader=shader.vertexShader
      .replace("#include <common>",`#include <common>\nvarying vec3 vEstudioLocal;${desenho?"\nattribute float estampa;\nvarying float vEstampa;":""}`)
      .replace("#include <begin_vertex>",`#include <begin_vertex>\nvEstudioLocal = position;${desenho?"\nvEstampa = estampa;":""}`);
    shader.fragmentShader=shader.fragmentShader.replace("#include <common>",`
      #include <common>
      varying vec3 vEstudioLocal;
      ${desenho?"varying float vEstampa;":""}
      float estudioHash(vec3 p) {
        p = fract(p * vec3(.1031,.1099,.1379));
        p += dot(p,p.yzx+19.19);
        return fract((p.x+p.y)*p.z);
      }
      float estudioNoise(vec3 p) {
        vec3 i=floor(p), u=fract(p);
        u=u*u*(3.0-2.0*u);
        return mix(mix(mix(estudioHash(i),estudioHash(i+vec3(1,0,0)),u.x),
          mix(estudioHash(i+vec3(0,1,0)),estudioHash(i+vec3(1,1,0)),u.x),u.y),
          mix(mix(estudioHash(i+vec3(0,0,1)),estudioHash(i+vec3(1,0,1)),u.x),
          mix(estudioHash(i+vec3(0,1,1)),estudioHash(i+vec3(1,1,1)),u.x),u.y),u.z);
      }`)
      .replace("#include <color_fragment>",`
        #include <color_fragment>
        ${desenho}
        vec3 estP = vEstudioLocal * ${escala.toFixed(1)};
        float estFootprint=max(length(dFdx(estP)),length(dFdy(estP)));
        float estDetail=1.0-smoothstep(.35,1.2,estFootprint);
        float estMicro=estudioNoise(estP);
        ${tipo==="tecido"?"estMicro = .5*estMicro + .5*sin((estP.x+estP.z)*3.1)*sin(estP.y*3.1)*.42+.21;":""}
        ${tipo==="cabelo"?"estMicro = estudioNoise(estP*vec3(2.0,.12,2.0));":""}
        float estMottle=estudioNoise(estP*.11)-.5;
        diffuseColor.rgb *= 1.0 + ((estMicro-.5)*estDetail+estMottle*.62)*${variacao};
        ${tipo==="pele"?"diffuseColor.rgb *= vec3(1.0 + estMottle*.11,1.0 - estMottle*.025,1.0 - estMottle*.065);":""}
      `)
      .replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (estMicro-.5)*estDetail*.14 + estMottle*.10,.22,1.0);
      `)
      .replace("#include <normal_fragment_maps>",`
        #include <normal_fragment_maps>
        vec3 estDx=dFdx(vViewPosition), estDy=dFdy(vViewPosition);
        float estSlope=max(length(estDx),length(estDy))*${intensidade};
        vec3 estA=cross(estDy,normal), estB=cross(normal,estDx);
        float estDen=dot(estDx,estA);
        vec3 estGrad=(dFdx(estMicro)*estA+dFdy(estMicro)*estB)*estSlope;
        normal=normalize(normal*max(abs(estDen),1e-8) + sign(estDen)*estGrad*estDetail);
      `);
  };
  return material;
}

/** Anatomia radial em malha única, com limbo e fibras pela cor dos vértices. */
export function irisEstudio(base:T.Color,rx:number,ry:number) {
  const p:number[]=[], colors:number[]=[], ix:number[]=[];
  const n=64, rings=[.00,.24,.38,.46,.52,.61,.70,.81,.90,.96,1.0];
  const escura=base.clone().multiplyScalar(.28), clara=base.clone().lerp(new T.Color("#c1ad79"),.20);
  const tmp=new T.Color();
  rings.forEach((r,j)=>{
    for(let k=0;k<=n;k++){
      const th=k/n*Math.PI*2;
      p.push(Math.cos(th)*rx*r,Math.sin(th)*ry*r,.0016*(1-r*r));
      const fibra=.45+.20*Math.sin(23*th+j*.73)+.14*Math.sin(37*th-j*.18)+.08*Math.sin(59*th);
      tmp.copy(base).lerp(clara,fibra).lerp(escura,j>=8?(j-7)*.30:Math.max(0,.31-fibra));
      if(j<3)tmp.set("#161414");
      colors.push(tmp.r,tmp.g,tmp.b);
      if(j<rings.length-1&&k<n){const q=j*(n+1)+k;ix.push(q,q+n+1,q+n+2,q,q+n+2,q+1);}
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(p,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
