import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import * as THREE from "three";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { Entrada } from "@/react-app/utils/games/bombas";
import {
  ALTURA_CAMADA, CAI_APOS, alturaDaCamada, camadaDoJogador, novaPartidaHex, passoHex, segundosRestantesHex, type EstadoHex, type EventoHex, type ModoHex,
} from "@/react-app/utils/games/hexagonos";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, folhaDoCorpo, quadroDoCorpo } from "../../central/sprites";
import { criarNordRender, escalaPorOrcamento } from "../../render/nordRender";
import { ControleQualidade, chaveAparelho, PERFIS, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { CLIMAS_SPLEF, contrastePisoSplef, pixelsClimaSplef, TAM_FUNDO_SPLEF } from "./luzSplef";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { cameraCompartilhadaHex, camadaMaisBaixaHex, camadaVisivelHex, desenharMapaHex, desenharRotulosHex, sobreposicoesHex, type MarcaHex } from "./visualHexagonos";

/** Cenários: cores das camadas, do céu e da névoa (tudo gerado por código). */
export const CENARIOS_HEX = {
  neon: { nome: "Neon", camadas: ["#7c3aed", "#db2777", "#0891b2"], ceu: "#0b0820", nevoa: "#1e1038" },
  lava: { nome: "Vulcão", camadas: ["#f97316", "#dc2626", "#7c2d12"], ceu: "#1a0606", nevoa: "#3b0a0a" },
  gelo: { nome: "Gelo", camadas: ["#38bdf8", "#a5f3fc", "#6366f1"], ceu: "#06121f", nevoa: "#0c2a44" },
} as const;
export type CenarioHex = keyof typeof CENARIOS_HEX;

const LARGURA_FOLHA = 128;
const ALTURA_FOLHA = 48 * 7;

/**
 * Motor 3D do Splef Paf (three.js): pisos hexagonais em instâncias que brilham e despencam, avatares de
 * corpo inteiro como sprites voltados para a câmera (no estilo pixel do NordTool), sombra, câmera que acompanha a
 * camada em jogo e partículas. As regras ficam em utils/games/hexagonos.ts.
 */
export function criarMotorHexagonos(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoHex, cenario: CenarioHex, ganchos: GanchosMotor): MotorJogo {
  const tema = CENARIOS_HEX[cenario],clima=CLIMAS_SPLEF[cenario];
  const nord = criarNordRender({ antialias: true, sombras: false, powerPreference: "low-power", orcamentoPixels: 1_130_000, exposicao:clima.exposicao });
  const tela = nord?.tela;
  if (nord && tela) {
    tela.setAttribute("aria-label", "Arena 3D do Splef Paf"); tela.dataset.renderer="hex";
    tela.className = "rounded-lg shadow-2xl ring-1 ring-white/10"; caixa.appendChild(tela);
  }
  const hud=document.createElement("canvas"),ctxHud=hud.getContext("2d");
  hud.setAttribute("aria-label","Arena do Splef Paf, visão 2D");
  hud.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:none";
  caixa.appendChild(hud);
  let largura=1,altura=1,dprHud=1,desmontado=false;

  const cena = new THREE.Scene();
  const fundo=new THREE.DataTexture(pixelsClimaSplef(cenario),TAM_FUNDO_SPLEF,TAM_FUNDO_SPLEF,THREE.RGBAFormat);
  fundo.colorSpace=THREE.SRGBColorSpace;fundo.magFilter=THREE.LinearFilter;fundo.minFilter=THREE.LinearFilter;fundo.needsUpdate=true;
  cena.background = fundo; cena.fog = new THREE.Fog(clima.nevoa, 18, 60);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  cena.add(new THREE.HemisphereLight(clima.ambiente,clima.terra,clima.preenchimento));
  const sol = new THREE.DirectionalLight(clima.sol,clima.forca),recorte=new THREE.DirectionalLight(clima.recorte,1.5);
  sol.position.set(6,14,8);recorte.position.set(-10,8,-12);cena.add(sol,recorte);
  const posRender=nord?criarPosNordRender(nord,cena,camera,"media",{cor:"neutro",vinheta:{forca:.055,suavidade:.5},bloom:{forca:.12,raio:.2,limiar:.97}}):null;
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* opcional */}
  let nivel:NivelQualidade="media";
  const aplicarNivel=(n:NivelQualidade)=>{nivel=n;const perfil=PERFIS[n];nord?.definirPerfil({...perfil,sombras:false,orcamentoPixels:Math.min(1_130_000,perfil.orcamentoPixels)},cena);posRender?.definirNivel(n);if(tela){tela.dataset.qualidade=n;tela.dataset.clima=clima.nome;}};
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  aplicarNivel(qualidade.nivel);
  const reduzir=window.matchMedia("(prefers-reduced-motion: reduce)");

  // Estrelas ao fundo (pontos gerados por código).
  const estrelasGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(600 * 3);
  for (let i = 0; i < 600; i++) {
    const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 40;
    pos.set([Math.cos(a) * r, -20 + Math.random() * 50, Math.sin(a) * r - 20], i * 3);
  }
  estrelasGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const estrelasMat=new THREE.PointsMaterial({color:0xffffff,size:.12,transparent:true,opacity:.7});
  cena.add(new THREE.Points(estrelasGeo,estrelasMat));

  const geoHex = new THREE.CylinderGeometry(0.97, 0.97, 0.42, 6);
  const matHex = new THREE.MeshStandardMaterial({ roughness: 0.58, metalness: 0.08, emissive: new THREE.Color("#38294b"), emissiveIntensity:.18 });
  const geoSombra = new THREE.CircleGeometry(0.36, 20);
  const geoAnel = new THREE.RingGeometry(0.36, 0.46, 24);
  const geoFaisca = new THREE.BoxGeometry(0.12, 0.12, 0.12);

  let estado: EstadoHex | null = null;
  let pendentes: unknown[] = [];
  function efeitosDoPasso(e: EstadoHex) {
    let pisadas = 0;
    for (const ev of e.eventos) {
      if (ev.tipo === "pisou") pisadas++;
      tratar(ev);
    }
    if (pisadas && Math.random() < 0.3) som.bloco();
  }
  // Uma malha por camada (para apagar as de cima quando o jogo desce) e o endereço de cada piso nelas.
  let camadasMesh: THREE.InstancedMesh[] = [];
  let enderecos: { camada: number; local: number }[] = [];
  const anteriores: { x: number; y: number; z: number }[] = [];
  const jogadores: { corpo: THREE.Mesh; textura: THREE.CanvasTexture; sombra: THREE.Mesh; anel: THREE.Mesh }[] = [];
  const faiscas: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = [];
  let tremor = 0;
  let tempo = 0;
  let alvoY=0,distCamera=0;
  const projecao=new THREE.Vector3();
  const cor = new THREE.Color();
  const matriz = new THREE.Matrix4();
  const base = tema.camadas.map(c => new THREE.Color(c));
  const aviso = new THREE.Color(clima.alerta);

  // Avatares: a folha de sprites do corpo inteiro vira textura de um plano que sempre olha para a câmera.
  vagas.forEach((v, i) => {
    const folha = folhaDoCorpo(v.avatar, `corpo-${JSON.stringify(v.avatar)}`);
    const textura = new THREE.CanvasTexture(folha);
    textura.magFilter = THREE.NearestFilter;
    textura.minFilter = THREE.NearestFilter;
    textura.colorSpace = THREE.SRGBColorSpace;
    textura.repeat.set(32 / LARGURA_FOLHA, 48 / ALTURA_FOLHA);
    const corpo = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.65), new THREE.MeshBasicMaterial({ map: textura, transparent: true, alphaTest: 0.5, depthTest:false, depthWrite:false }));
    const sombra = new THREE.Mesh(geoSombra, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.4, depthWrite: false }));
    sombra.rotation.x = -Math.PI / 2;
    const anel = new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: CORES_JOGADORES[i], transparent: true, opacity: 0.95, depthWrite: false }));
    anel.rotation.x = -Math.PI / 2;
    corpo.userData.hexVaga=i; corpo.renderOrder=3;
    cena.add(corpo,sombra,anel);
    jogadores.push({corpo,textura,sombra,anel});
  });

  function montarPisos(e: EstadoHex) {
    camadasMesh.forEach(m => { cena.remove(m); (m.material as THREE.Material).dispose(); m.dispose(); });
    const contagem = Array.from({ length: e.camadas }, (_, k) => e.pisos.filter(p => p.camada === k).length);
    camadasMesh = contagem.map(n => {
      const m = new THREE.InstancedMesh(geoHex, matHex.clone(), n);
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      cena.add(m);
      return m;
    });
    const proximo = contagem.map(() => 0);
    enderecos = e.pisos.map(p => {
      const local = proximo[p.camada]++;
      matriz.makeTranslation(p.x, alturaDaCamada(p.camada) - 0.21, p.z);
      camadasMesh[p.camada].setMatrixAt(local, matriz);
      camadasMesh[p.camada].setColorAt(local, base[p.camada % base.length]);
      return { camada: p.camada, local };
    });
  }

  function faisca(x: number, y: number, z: number, corHex: string, n: number, forca: number) {
    if(!nord||nord.contextoPerdido()||nivel==="baixa"||reduzir.matches)return;
    for (let k = 0; k < n && faiscas.length<240; k++) {
      const m = new THREE.Mesh(geoFaisca, new THREE.MeshBasicMaterial({ color: corHex }));
      m.position.set(x, y, z);
      cena.add(m);
      faiscas.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * forca, Math.random() * forca, (Math.random() - 0.5) * forca), t: 0 });
    }
  }

  function tratar(ev: EventoHex) {
    const e = estado!;
    switch (ev.tipo) {
      case "caiu": {
        const p = e.pisos[ev.piso];
        faisca(p.x, alturaDaCamada(p.camada), p.z, tema.camadas[p.camada % 3], 3, 3);
        break;
      }
      case "dash": som.chute(); ganchos.vibrarLocal(ev.jogador, 20); break;
      case "pulo": som.arremesso(); break;
      case "empurrao": som.explosao(1); tremor = Math.min(0.6, tremor + 0.35); faisca(ev.x, ev.y + 0.8, ev.z, "#fde047", 10, 5); break;
      case "morte": som.morte(); ganchos.morte(ev.jogador); break;
      case "borda": som.alerta(); break;
      default: break;
    }
  }

  function limparFaiscas(){for(const f of faiscas.splice(0)){cena.remove(f.m);(f.m.material as THREE.Material).dispose();}}
  const perda=()=>limparFaiscas();tela?.addEventListener("webglcontextlost",perda);
  function redimensionar(dt?:number) {
    const w=Math.max(1,caixa.clientWidth-8),h=Math.max(1,caixa.clientHeight-8),q=escalaPorOrcamento(w,h,window.devicePixelRatio||1,2_000_000,2);
    if(w!==largura||h!==altura||q!==dprHud){largura=w;altura=h;dprHud=q;hud.width=Math.max(1,Math.round(w*q));hud.height=Math.max(1,Math.round(h*q));hud.style.width=w+"px";hud.style.height=h+"px";}
    if(nord&&!nord.contextoPerdido()&&nord.ajustar(w,h,dt===undefined?undefined:dt*1000))posRender?.redimensionar(w,h);
    if(tela){tela.style.width=w+"px";tela.style.height=h+"px";}
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  redimensionar();
  function apresentar(e:EstadoHex,em3d:boolean,marcas:MarcaHex[]=[],fora=0){
    if(tela)tela.style.display=em3d?"block":"none";
    hud.dataset.visual=em3d?"3d":"2d";hud.setAttribute("aria-hidden",String(em3d));
    if(!ctxHud)return;
    ctxHud.setTransform(dprHud,0,0,dprHud,0,0);ctxHud.clearRect(0,0,largura,altura);
    const r=em3d?{rotulos:desenharRotulosHex(ctxHud,marcas,largura,altura,vagas,CORES_JOGADORES),marcas}:desenharMapaHex(ctxHud,e,largura,altura,tema,vagas,CORES_JOGADORES);
    hud.dataset.rotulos=String(r.rotulos.length);hud.dataset.vivos=String(e.jogadores.filter(j=>j.vivo).length);hud.dataset.fora=String(fora);hud.dataset.sobreposicoes=String(sobreposicoesHex(r.rotulos));
  }

  return {
    slot: criarSlotNativo("hexagonos", [modo, cenario], vagas, () => ({ estado, tempo, tremor }), novo => {
      estado=novo.estado;tempo=novo.tempo;tremor=novo.tremor;pendentes=[];limparFaiscas();
      anteriores.length=0;if(estado){montarPisos(estado);estado.jogadores.forEach(j=>anteriores.push({x:j.x,y:j.y,z:j.z}));}
      alvoY=0;distCamera=0;
    }),
    iniciarRodada() {
      estado = novaPartidaHex({ modo, jogadores: vagas.map((v,i) => ({ nome: nomeDaVagaJogo(vagas,i), bot: v.bot })) });
      montarPisos(estado);
      pendentes = [];
      anteriores.length = 0;
      estado.jogadores.forEach(j => anteriores.push({ x: j.x, y: j.y, z: j.z }));
      limparFaiscas(); alvoY=0;distCamera=0;
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      e.jogadores.forEach((j, i) => { anteriores[i] = { x: j.x, y: j.y, z: j.z }; });
      passoHex(e, entradas);
      efeitosDoPasso(e);
      if (pendentes.length < 400) pendentes.push(...e.eventos);
      return e.terminado ? { vencedor: e.vencedor } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e || desmontado) return;
      tempo += dt;if(nord&&!nord.contextoPerdido())qualidade.registrar(dt*1000,!document.hidden);redimensionar(dt);
      if(!nord||nord.contextoPerdido()){limparFaiscas();apresentar(e,false);return;}
      if(!camadasMesh.length)montarPisos(e);
      // Pisos: brilham ao serem pisados (piscando mais rápido perto de cair) e despencam girando.
      e.pisos.forEach((p, i) => {
        const y0 = alturaDaCamada(p.camada) - 0.21;
        if (p.caiuEm !== null) {
          const t = (e.passo - p.caiuEm) / 60;
          if (t > 1.4) { matriz.makeScale(0, 0, 0); camadasMesh[enderecos[i].camada].setMatrixAt(enderecos[i].local, matriz); return; }
          matriz.makeRotationY(t * 3).setPosition(p.x, y0 - t * t * 9, p.z);
          camadasMesh[enderecos[i].camada].setMatrixAt(enderecos[i].local, matriz);
          return;
        }
        if (p.pisadoEm !== null) {
          const falta = Math.max(0, CAI_APOS - (e.passo - p.pisadoEm)) / CAI_APOS;
          cor.copy(base[p.camada % base.length]).lerp(aviso,contrastePisoSplef(e.passo-p.pisadoEm,tempo,nivel!=="baixa"&&!reduzir.matches));
          const treme = reduzir.matches?0:(1 - falta) * 0.04;
          matriz.makeTranslation(p.x + (Math.random() - 0.5) * treme, y0 - (1 - falta) * 0.06, p.z + (Math.random() - 0.5) * treme);
        } else {
          cor.copy(base[p.camada % base.length]);
          matriz.makeTranslation(p.x, y0, p.z);
        }
        camadasMesh[enderecos[i].camada].setMatrixAt(enderecos[i].local, matriz);
        camadasMesh[enderecos[i].camada].setColorAt(enderecos[i].local, cor);
      });
      // Enquadra todos os vivos, mesmo em camadas diferentes; camada superior
      // translúcida não escreve profundidade sobre jogadores de baixo.
      const profunda=camadaMaisBaixaHex(e);
      camadasMesh.forEach((m,k)=>{
        m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;
        const mat=m.material as THREE.MeshStandardMaterial,alvo=k<profunda?.16:1;
        mat.opacity=alvo<1?Math.min(.19,mat.opacity):(mat.opacity+(1-mat.opacity)*Math.min(1,dt*4));
        const transparente=mat.opacity<.99;
        if(transparente!==mat.transparent){mat.transparent=transparente;mat.depthWrite=!transparente;mat.needsUpdate=true;}
      });
      const inter=e.jogadores.filter(j=>j.vivo).map(j=>{const a=anteriores[j.id]??j;return {x:a.x+(j.x-a.x)*alfa,y:a.y+(j.y-a.y)*alfa,z:a.z+(j.z-a.z)*alfa};});
      const ideal=cameraCompartilhadaHex(e,camera.aspect,undefined,inter);
      alvoY+= (ideal.alvo-alvoY)*Math.min(1,dt*3);
      const enquadre=cameraCompartilhadaHex(e,camera.aspect,alvoY,inter);
      distCamera=Math.max(enquadre.dist,distCamera+(enquadre.dist-distCamera)*Math.min(1,dt*3));
      tremor=Math.max(0,tremor-dt*1.5);
      camera.position.set((Math.random()-.5)*tremor,alvoY+distCamera*Math.SQRT1_2+(Math.random()-.5)*tremor,distCamera*Math.SQRT1_2);
      camera.lookAt(0,alvoY,0);camera.far=Math.max(200,distCamera*3+50);camera.updateProjectionMatrix();camera.updateMatrixWorld();
      if(cena.fog instanceof THREE.Fog){cena.fog.near=Math.max(12,distCamera-4);cena.fog.far=distCamera+48;}
      const marcas:MarcaHex[]=[];let fora=0;

      // Jogadores (interpolados entre os passos), sombra no piso de baixo e anel da cor da vaga.
      e.jogadores.forEach((j, i) => {
        const o = jogadores[i];
        const visivel = j.vivo;
        o.corpo.visible = o.sombra.visible = o.anel.visible = visivel;
        if (!visivel) return;
        const a = anteriores[i] ?? j;
        const x = a.x + (j.x - a.x) * alfa, y = a.y + (j.y - a.y) * alfa, z = a.z + (j.z - a.z) * alfa;
        const comemora = fase !== "jogando" && fase !== "contagem" && vencedor === i;
        const dir = j.direcao === "cima" ? "cima" : j.direcao === "baixo" ? "baixo" : "lado";
        const r = quadroDoCorpo(dir, comemora ? "vitoria" : j.andando ? "andando" : "parado", tempo + i * 0.37);
        const espelha = j.direcao === "esquerda" && !comemora;
        o.textura.offset.set((espelha ? r.sx + r.w : r.sx) / LARGURA_FOLHA, 1 - (r.sy + r.h) / ALTURA_FOLHA);
        o.textura.repeat.set((espelha ? -r.w : r.w) / LARGURA_FOLHA, r.h / ALTURA_FOLHA);
        const pulo = comemora ? Math.abs(Math.sin(tempo * 7)) * 0.3 : 0;
        o.corpo.position.set(x, y + 0.82 + pulo, z);
        o.corpo.quaternion.copy(camera.quaternion);
        const v=projecao.set(x,y+1.77+pulo,z).project(camera);
        if(Math.abs(v.x)>1||Math.abs(v.y)>1||v.z<-1||v.z>1)fora++;
        marcas.push({id:j.id,x:Math.max(4,Math.min(largura-4,(v.x*.5+.5)*largura)),y:Math.max(4,Math.min(altura-4,(-v.y*.5+.5)*altura)),camada:camadaVisivelHex(e,j.y),dash:e.passo>=j.dashPronto,caindo:!j.noChao&&j.vy<0});
        const chao = alturaDaCamada(Math.min(e.camadas - 1, camadaDoJogador(j))) + 0.01;
        const alturaAcima = Math.max(0, y - chao);
        o.sombra.position.set(x, chao, z);
        o.sombra.scale.setScalar(Math.max(0.3, 1 - alturaAcima / ALTURA_CAMADA));
        o.anel.position.set(x, chao + 0.005, z);
      });

      // Faíscas com gravidade.
      for (let k = faiscas.length - 1; k >= 0; k--) {
        const f = faiscas[k];
        f.t += dt;
        f.v.y -= 12 * dt;
        f.m.position.addScaledVector(f.v, dt);
        f.m.rotation.x += dt * 6;
        if (f.t > 1.2) { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); faiscas.splice(k, 1); }
      }
      const em3d=posRender?.desenhar()??nord.desenhar(cena,camera);apresentar(e,em3d,marcas,em3d?fora:0);
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      const restante = segundosRestantesHex(e);
      return {
        tempo: restante,
        alerta: e.jogadores.length === 1 ? false : restante <= 20,
        jogadores: e.jogadores.map(j => ({
          vivo: j.vivo,
          texto: j.vivo ? `${e.camadas > 1 ? `camada ${camadaVisivelHex(e,j.y) + 1}` : "na arena"}${e.passo >= j.dashPronto ? " · ⚡" : ""}` : "caiu",
        })),
      };
    },
    redimensionar,
    quadro() {
      return estado ? serializar({ ...estado, jogadores:estado.jogadores.map(j=>({...j,nome:nomeDaVagaJogo(vagas,j.id)})), eventos: [] }) : null;
    },
    tirarEventos() {
      const l = pendentes.map(x => serializar(x));
      pendentes = [];
      return l;
    },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoHex | null;
      if (!e || !Array.isArray(e.pisos) || !Array.isArray(e.jogadores)) return;
      // Rodada nova (ou o primeiro quadro): monta o piso de novo.
      if (!estado || estado.pisos.length !== e.pisos.length || e.passo < estado.passo) { montarPisos(e); anteriores.length = 0; }
      e.jogadores.forEach((j, i) => { const a = estado?.jogadores[i]; anteriores[i] = a ? { x: a.x, y: a.y, z: a.z } : { x: j.x, y: j.y, z: j.z }; });
      estado = e;
      e.eventos = eventos.map(x => desserializar(x)) as EstadoHex["eventos"];
      efeitosDoPasso(e);
    },
    destruir() {
      if(desmontado)return;desmontado=true;tela?.removeEventListener("webglcontextlost",perda);limparFaiscas();
      camadasMesh.forEach(m=>{(m.material as THREE.Material).dispose();m.dispose();});
      geoHex.dispose();matHex.dispose();geoSombra.dispose();geoAnel.dispose();geoFaisca.dispose();estrelasGeo.dispose();estrelasMat.dispose();
      jogadores.forEach(o=>{o.textura.dispose();o.corpo.geometry.dispose();(o.corpo.material as THREE.Material).dispose();(o.sombra.material as THREE.Material).dispose();(o.anel.material as THREE.Material).dispose();});
      fundo.dispose();posRender?.destruir();nord?.destruir();nord?.renderer.forceContextLoss();hud.remove();
    },
  };
}
