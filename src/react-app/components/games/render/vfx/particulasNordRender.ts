import * as T from "three";
import { FLOATS_POR_PARTICULA, LIMITE_POR_NIVEL, PRESETS, SistemaParticulas, type NivelQualidade, type Preset } from "../../../../utils/games/mundo/particulas.ts";
import { criarEffekseerNord, type CarregarEffekseerNord, type CarregarEfeitoNord, type EfeitoNord, type FontesNord } from "./effekseerNord.ts";
const seguro = (n: NivelQualidade): NivelQualidade => n === 1 || n === 2 || n === 3 ? n : 0;
/** Adaptador visual: exatamente um caminho por evento. O jogo nao consulta o resultado para simular dano. */
export function criarParticulasNordRender(renderer: T.WebGLRenderer, cena: T.Scene, fontes: FontesNord, carregar: CarregarEffekseerNord, inicial: NivelQualidade = 0, semente = 1, carregarEfeito?:CarregarEfeitoNord, opcoes:{nativo?:boolean;opacidadeMax?:number;escalaNativa?:number}={}) {
  let nivel = seguro(inicial), morto = false,nativo=opcoes.nativo!==false;
  const opacidade=Number.isFinite(opcoes.opacidadeMax)?Math.max(0,Math.min(1,opcoes.opacidadeMax!)):1;
  let cpu = new SistemaParticulas(nivel, semente);const efk = criarEffekseerNord(renderer, fontes, carregar, carregarEfeito,opcoes.escalaNativa);
  const max = LIMITE_POR_NIVEL[3];
  const dados = new Float32Array(max * FLOATS_POR_PARTICULA), posicoes = new Float32Array(max * 3), cores = new Float32Array(max * 3), tamanhos = new Float32Array(max), opacidades = new Float32Array(max);
  const geo = new T.BufferGeometry();
  const atributo=(a:Float32Array,n:number)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage);
  const pos = atributo(posicoes,3), cor = atributo(cores,3), tam = atributo(tamanhos,1), op = atributo(opacidades,1);
  geo.setAttribute("position",pos);geo.setAttribute("aCor",cor);geo.setAttribute("aTam",tam);geo.setAttribute("aOp",op);geo.setDrawRange(0,0);
  const material = new T.ShaderMaterial({ transparent:true,depthWrite:false,uniforms:{altura:{value:1}},
    vertexShader:`attribute vec3 aCor;attribute float aTam;attribute float aOp;uniform float altura;varying vec3 vCor;varying float vOp;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=projectionMatrix[2][3]<-.5?max(.1,-mv.z):1.;gl_PointSize=clamp(aTam*altura*projectionMatrix[1][1]*.5/d,1.,64.);gl_Position=projectionMatrix*mv;vCor=aCor;vOp=aOp;}`,
    fragmentShader:`varying vec3 vCor;varying float vOp;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(vCor,vOp*(1.-smoothstep(.4,1.,d)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const pontos = new T.Points(geo,material);pontos.name="NordParticlesFallback";pontos.frustumCulled=false;cena.add(pontos);
  const buffer = new T.Vector2();
  function mudarNivel(n:NivelQualidade){if(morto)return; nivel=seguro(n);cpu.mudarNivel(nivel);efk.mudarNivel(nativo?nivel:0);}
  function preparar(n:NivelQualidade=nivel){if(morto)return Promise.resolve();mudarNivel(n);return efk.preparar(nativo?nivel:0);}
  function disparar(nome:EfeitoNord,origem:[number,number,number],preset?:Preset,permitirNativo=true):"effekseer"|"fallback"|null {
    if(morto||!Object.hasOwn(PRESETS,nome)||!origem.every(Number.isFinite))return null;
    if(nativo&&permitirNativo&&efk.disparar(nome,origem))return "effekseer";
    return cpu.disparar(preset??PRESETS[nome],origem,nivel)>0?"fallback":null;
  }
  function passo(dt:number){if(morto)return;cpu.passo(dt);efk.passo(dt);const n=cpu.escrever(dados);
    for(let i=0;i<n;i++){const o=i*FLOATS_POR_PARTICULA,j=i*3;posicoes[j]=dados[o];posicoes[j+1]=dados[o+1];posicoes[j+2]=dados[o+2];tamanhos[i]=dados[o+3];opacidades[i]=dados[o+4]*opacidade;cores[j]=dados[o+5];cores[j+1]=dados[o+6];cores[j+2]=dados[o+7];}
    pos.needsUpdate=cor.needsUpdate=tam.needsUpdate=op.needsUpdate=true;geo.setDrawRange(0,n);material.uniforms.altura.value=renderer.getDrawingBufferSize(buffer).y;
  }
  /** Chamar depois de renderer.render; o fallback ja foi desenhado como Points da cena. */
  function desenhar(camera:T.Camera){return !morto&&efk.desenhar(camera);}
  return {preparar,mudarNivel,disparar,passo,desenhar, definirNativo(v:boolean){if(morto)return;nativo=v;efk.mudarNivel(v?nivel:0);}, limpar(){if(morto)return;cpu=new SistemaParticulas(nivel,semente);efk.limpar();geo.setDrawRange(0,0);},get estado(){return efk.estado;},get disponiveis(){return efk.disponiveis;},get ativos(){return efk.ativos;},get particulasFallback(){return cpu.quantidade;},destruir(){if(morto)return;morto=true;efk.destruir();pontos.removeFromParent();geo.dispose();material.dispose();}};
}