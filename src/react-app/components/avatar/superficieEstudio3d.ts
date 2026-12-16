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
  bolinhas:`vec2 estampaQ=vec2((vEstudioLocal.x+vEstudioLocal.z*.4)*30.0,vEstudioLocal.y*30.0);
    estampaQ.x+=.5*mod(floor(estampaQ.y),2.0);
    float estampaD=1.0-smoothstep(.17,.21,length(fract(estampaQ)-.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.95,.93,.88),.82),estampaD*vEstampa);`,
  vichy:`vec2 estampaQ=vec2((vEstudioLocal.x+vEstudioLocal.z*.4)*26.0,vEstudioLocal.y*26.0);
    vec2 estampaB=smoothstep(.47,.53,fract(estampaQ));
    float estampaT=(estampaB.x+estampaB.y)*.5;
    vec3 estampaClaro=mix(diffuseColor.rgb,vec3(.96,.95,.92),.86);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(estampaClaro,diffuseColor.rgb,estampaT),vEstampa);`,
  piedPoule:`vec2 estampaP=fract(vec2((vEstudioLocal.x+vEstudioLocal.z*.4)*48.0,vEstudioLocal.y*48.0));
    float estampaX=step(.5,estampaP.x), estampaY=step(.5,estampaP.y);
    float estampaDiag=step(abs(estampaP.x-estampaP.y-.0),.18)*(1.0-estampaY)*estampaX+step(abs(estampaP.x-estampaP.y),.18)*estampaY*(1.0-estampaX);
    float estampaH=clamp(estampaX*estampaY+estampaDiag,0.0,1.0);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(diffuseColor.rgb,vec3(.93,.91,.86),.85),diffuseColor.rgb*.55,estampaH),vEstampa);`,
  floral:`vec2 estampaQ=vec2((vEstudioLocal.x+vEstudioLocal.z*.4)*11.0,vEstudioLocal.y*11.0);
    vec2 estampaC=floor(estampaQ), estampaF=fract(estampaQ)-.5;
    estampaF+=vec2(estudioHash(vec3(estampaC,1.0)),estudioHash(vec3(estampaC,2.0)))*.3-.15;
    float estampaR=length(estampaF), estampaA=atan(estampaF.y,estampaF.x)+estudioHash(vec3(estampaC,3.0))*6.28;
    float estampaPet=1.0-smoothstep(.0,.025,estampaR-.27*(.55+.45*abs(cos(2.5*estampaA))));
    float estampaMiolo=1.0-smoothstep(.06,.08,estampaR);
    vec2 estampaFolha=estampaF-vec2(.33,-.3);
    float estampaVerde=1.0-smoothstep(.0,.02,length(estampaFolha*vec2(1.0,2.2))-.12);
    vec3 estampaPetala=mix(vec3(.97,.78,.82),vec3(.98,.93,.78),estudioHash(vec3(estampaC,4.0)));
    vec3 estampaCor=mix(diffuseColor.rgb,vec3(.36,.52,.33),estampaVerde*.9);
    estampaCor=mix(estampaCor,estampaPetala,estampaPet);
    estampaCor=mix(estampaCor,vec3(.92,.7,.25),estampaMiolo);
    diffuseColor.rgb=mix(diffuseColor.rgb,estampaCor,vEstampa);`,
  tieDye:`vec2 estampaD=vec2(vEstudioLocal.x,vEstudioLocal.y-1.2);
    float estampaS=length(estampaD)*26.0+atan(estampaD.y,estampaD.x)*1.5+estudioNoise(vEstudioLocal*18.0)*2.2;
    vec3 estampaArco=.55+.45*cos(6.2832*(fract(estampaS*.16)+vec3(0.0,.33,.67)));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,estampaArco,.7),vEstampa);`,
  geometrica:`vec2 estampaP=fract(vec2((vEstudioLocal.x+vEstudioLocal.z*.4)*16.0,vEstudioLocal.y*16.0))-.5;
    float estampaL=abs(estampaP.x)+abs(estampaP.y);
    float estampaLinha=1.0-smoothstep(.02,.045,abs(estampaL-.32));
    float estampaMeio=1.0-smoothstep(.1,.12,estampaL);
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.95,.92,.84),max(estampaLinha,estampaMeio)*.85),vEstampa);`,
  listraLarga:`float estampaF=fract(vEstudioLocal.y*9.0);
    float estampaS=smoothstep(.0,.02,estampaF)*(1.0-smoothstep(.48,.5,estampaF));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb,vec3(.95,.94,.9),.85),estampaS*vEstampa);`,
};

/**
 * Trama de cada tecido, por pixel e em metros do corpo: o que se vê de perto (fio, malha, sarja diagonal do jeans,
 * nervuras do tricô, gomos da jaqueta de nylon, poro do couro). `estMicro` é a altura do relevo (0..1), que vira
 * normal mais abaixo; a cor ganha mescla e falhas do fio. Padrões de fio somem quando ficam menores que um pixel.
 */
const TRAMAS_GLSL:Record<string,string>={
  malha:`float tCol=fract(tU*620.0), tRow=fract(tV*780.0+abs(tCol-.5)*1.1);
    estMicro=(smoothstep(.0,.45,tRow)*(1.0-smoothstep(.55,1.0,tRow)))*(.65+.35*sin(tCol*6.2832));
    tCor=1.0+(estudioNoise(vEstudioLocal*vec3(90.0,900.0,90.0))-.5)*.07;`,
  pique:`float tA=sin(tU*1100.0)*sin(tV*1100.0), tB=sin((tU+tV)*780.0);
    estMicro=.5+.32*abs(tA)+.18*tB;
    tCor=1.0+(estudioNoise(vEstudioLocal*600.0)-.5)*.05;`,
  brim:`float tD=fract((tU*1.0+tV*1.6)*520.0);
    estMicro=smoothstep(.15,.45,tD)*(1.0-smoothstep(.55,.85,tD));
    float tSlub=estudioNoise(vec3(tU*2400.0,tV*60.0,0.0));
    float tDesbotado=smoothstep(.45,.8,estudioNoise(vEstudioLocal*vec3(9.0,4.0,9.0)));
    tCor=(.86+.24*tSlub)*(1.0+.18*tDesbotado)+.06*(1.0-estMicro)*estDetail;`,
  sarja:`float tD=fract((tU+tV*1.4)*760.0);
    estMicro=.35+.65*smoothstep(.2,.5,tD)*(1.0-smoothstep(.6,.9,tD));
    tCor=1.0+(estudioNoise(vEstudioLocal*vec3(300.0,30.0,300.0))-.5)*.05;`,
  linho:`estMicro=.5+.22*sin(tU*1500.0)+.22*sin(tV*1500.0);
    float tSlub=estudioNoise(vec3(tU*35.0,tV*1700.0,1.0)), tSlub2=estudioNoise(vec3(tU*1700.0,tV*35.0,2.0));
    tCor=1.0+(tSlub-.5)*.14+(tSlub2-.5)*.1;`,
  tricoline:`estMicro=.5+.25*sin(tU*2200.0)*sin(tV*2200.0);
    tCor=1.0+(estudioNoise(vEstudioLocal*800.0)-.5)*.03;`,
  moletom:`estMicro=estudioNoise(vEstudioLocal*1400.0)*.7+.3*estudioNoise(vEstudioLocal*380.0);
    tCor=1.0+(estudioNoise(vEstudioLocal*vec3(120.0,1200.0,120.0))-.5)*.12;`,
  trico:`estDetail=max(estDetail,.75);
    float tCol=fract(tU*170.0), tRow=fract(tV*240.0+abs(tCol-.5)*1.3);
    float tLaco=smoothstep(.0,.4,tRow)*(1.0-smoothstep(.6,1.0,tRow))*(1.0-smoothstep(.36,.5,abs(tCol-.5)));
    estMicro=tLaco;
    tCor=.80+.26*tLaco+(estudioNoise(vEstudioLocal*700.0)-.5)*.06;`,
  nylon:`estDetail=max(estDetail,.9);
    float tGomo=fract(tV*13.0);
    float tCostura=1.0-smoothstep(.0,.035,min(tGomo,1.0-tGomo));
    estMicro=sin(tGomo*3.1416)*.8+.2*estudioNoise(vEstudioLocal*1500.0);
    tCor=(.88+.14*sin(tGomo*3.1416))*(1.0-.28*tCostura);`,
  couro:`float tPoro=estudioNoise(vEstudioLocal*1800.0), tVinco=estudioNoise(vEstudioLocal*vec3(60.0,220.0,60.0));
    estMicro=.6*tPoro+.4*smoothstep(.35,.65,tVinco);
    tCor=.92+.12*tVinco+(tPoro-.5)*.05;`,
  cetim:`estMicro=.5+.1*sin(tU*3200.0);
    tCor=1.0;`,
  veludo:`estMicro=estudioNoise(vEstudioLocal*2600.0);
    tCor=.9+.16*estudioNoise(vEstudioLocal*vec3(20.0,40.0,20.0));`,
};
/** Tecido típico de cada peça. */
export const TECIDO_DA_PECA:Record<string,string>={camiseta:"malha",regata:"malha",mangaLonga:"malha",polo:"pique",camisaSocial:"tricoline",moletom:"moletom",
  jaqueta:"nylon",vestido:"tricoline",vestidoLongo:"tricoline",macacao:"sarja",calca:"sarja",jeans:"brim",legging:"malha",bermuda:"sarja",short:"brim",
  saia:"tricoline",saiaLonga:"tricoline"};
/** Brilho e maciez de cada tecido (aspereza do material e o brilho aveludado das bordas). */
export const ACABAMENTO_TECIDO:Record<string,{rugosidade:number;sheen:number;sheenRugosidade:number;relevo:number}>={
  malha:{rugosidade:.86,sheen:.55,sheenRugosidade:.8,relevo:.16},pique:{rugosidade:.88,sheen:.5,sheenRugosidade:.8,relevo:.22},
  brim:{rugosidade:.9,sheen:.35,sheenRugosidade:.85,relevo:.26},sarja:{rugosidade:.84,sheen:.4,sheenRugosidade:.75,relevo:.18},
  linho:{rugosidade:.9,sheen:.3,sheenRugosidade:.8,relevo:.2},tricoline:{rugosidade:.74,sheen:.45,sheenRugosidade:.6,relevo:.1},
  moletom:{rugosidade:.93,sheen:.75,sheenRugosidade:.9,relevo:.14},trico:{rugosidade:.95,sheen:.7,sheenRugosidade:.9,relevo:.45},
  nylon:{rugosidade:.42,sheen:.2,sheenRugosidade:.4,relevo:.3},couro:{rugosidade:.5,sheen:.15,sheenRugosidade:.5,relevo:.2},
  cetim:{rugosidade:.3,sheen:.9,sheenRugosidade:.25,relevo:.06},veludo:{rugosidade:.9,sheen:1,sheenRugosidade:.35,relevo:.12},
};

export function superficieEstudio(material:T.MeshStandardMaterial, tipo:"pele"|"tecido"|"couro"|"cabelo", estampa="lisa", tecido?:string) {
  const desenho=ESTAMPAS_GLSL[estampa]??"";
  const trama=tipo==="tecido"?TRAMAS_GLSL[tecido??"malha"]??TRAMAS_GLSL.malha:"";
  const acabamento=tipo==="tecido"?ACABAMENTO_TECIDO[tecido??"malha"]:undefined;
  if(acabamento){material.roughness=acabamento.rugosidade;material.userData.tecido=tecido??"malha";}
  material.userData.estudio=true;
  const escala={pele:530,tecido:680,couro:365,cabelo:430}[tipo];
  const intensidade=acabamento?.relevo??{pele:.10,tecido:.16,couro:.12,cabelo:.14}[tipo];
  const variacao={pele:.044,tecido:.085,couro:.060,cabelo:.044}[tipo];
  material.customProgramCacheKey=()=>`estudio-3d-superficie-v2-${tipo}-${desenho?estampa:"lisa"}-${tipo==="tecido"?tecido??"malha":""}`;
  material.onBeforeCompile=(shader)=>{
    shader.vertexShader=shader.vertexShader
      .replace("#include <common>",`#include <common>\nvarying vec3 vEstudioLocal;\n#ifdef REPOUSO_TRAMA\nattribute vec3 repousoTrama;\n#endif${desenho?"\nattribute float estampa;\nvarying float vEstampa;":""}`)
      .replace("#include <begin_vertex>",`#include <begin_vertex>\n#ifdef REPOUSO_TRAMA\nvEstudioLocal = repousoTrama;\n#else\nvEstudioLocal = position;\n#endif${desenho?"\nvEstampa = estampa;":""}`);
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
        ${trama?`float tU=vEstudioLocal.x+vEstudioLocal.z*.4, tV=vEstudioLocal.y, tCor=1.0;
        ${trama}
        diffuseColor.rgb*=mix(1.0,tCor,.35+.65*estDetail);`:""}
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

/**
 * Prende trama e estampa à pose de repouso: quando a animação move os vértices, o desenho vai junto com o pano
 * em vez de escorregar por cima dele (antes a estampa "nadava" no braço que acenava).
 */
export function fixarTrama(geometria:T.BufferGeometry, material:T.Material){
  const p=geometria.getAttribute("position") as T.BufferAttribute|undefined;
  if(!p)return;
  geometria.setAttribute("repousoTrama",new T.BufferAttribute((p.array as Float32Array).slice(),3));
  material.defines={...material.defines,REPOUSO_TRAMA:""};
  material.needsUpdate=true;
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
