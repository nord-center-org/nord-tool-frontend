import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import * as THREE from "three";
import { criarNordRender, escalaPorOrcamento } from "../../render/nordRender";
import { ControleQualidade, PERFIS, chaveAparelho, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { CLIMAS_COZINHA, fontesClimaCozinha, particulasClimaCozinha, limitesClimaCozinha, pixelsFundoCozinha, LADO_FUNDO_COZINHA } from "./climaCozinha";
import { COR_TIPO, COR_ING, CORES_TIME, desenharCozinha2D, rotulosCozinha } from "./visualCozinha";
import { enquadrarCozinha, layoutCozinha, posicaoCozinhaVisual } from "./cameraCozinha";
import type { Entrada } from "@/react-app/utils/games/bombas";
import {
  ALTURA, LARGURA, RECEITAS, TEMPO, estrelas, novaPartidaCozinha, passoCozinha, pontosCozinha,
  type Componente, type EstadoCozinha, type EventoCozinha, type Item, type ModoCozinha, type TemaCozinha,
} from "@/react-app/utils/games/cozinha";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, folhaDoCorpo, quadroDoCorpo } from "../../central/sprites";

export const TEMAS_COZINHA: Record<TemaCozinha, { nome: string; fundo: string; piso: [string, string]; balcao: string; tampo: string }> = {
  bistro: { nome: "Bistrô", fundo: "#1c1917", piso: ["#e7e5e4", "#d6d3d1"], balcao: "#78350f", tampo: "#d6d3d1" },
  food: { nome: "Food truck", fundo: "#0c4a6e", piso: ["#fde68a", "#fcd34d"], balcao: "#0369a1", tampo: "#e2e8f0" },
  navio: { nome: "Navio", fundo: "#082f49", piso: ["#a16207", "#854d0e"], balcao: "#475569", tampo: "#cbd5e1" },
};
const LARGURA_FOLHA = 128;
const ALTURA_FOLHA = 48 * 7;
const ALT_BALCAO = 0.9;

/** Motor da Chaotic Kitchen (three.js): cozinha vista do alto em ângulo, com balcões, fogões, pia, comida e fogo. */
export function criarMotorCozinha(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoCozinha, tema: TemaCozinha, ganchos: GanchosMotor & {acessibilidade?():{flash:boolean}}): MotorJogo {
  const t = TEMAS_COZINHA[tema];
  const clima=CLIMAS_COZINHA[tema];
  const nord = criarNordRender({ sombras:true, exposicao:clima.exposicao, orcamentoPixels:1_130_000 });
  if (getComputedStyle(caixa).position === "static") caixa.style.position = "relative";
  const overlay = document.createElement("canvas");
  overlay.setAttribute("aria-label", "Chaotic Kitchen");
  const ctx = overlay.getContext("2d")!;
  const estilo = "position:absolute;left:4px;pointer-events:none;border-radius:8px";
  if(nord){nord.tela.style.cssText=estilo;caixa.appendChild(nord.tela);}
  overlay.style.cssText=estilo;caixa.appendChild(overlay);
  const folhas=vagas.map(v=>folhaDoCorpo(v.avatar,`corpo-${JSON.stringify(v.avatar)}`));
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(t.fundo);
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,0.1,200);
  cena.add(new THREE.HemisphereLight(clima.ambiente,clima.solo,clima.hemisferio));
  const sol=new THREE.DirectionalLight(clima.chave,clima.intensidade),recorte=new THREE.DirectionalLight(clima.recorte,clima.preencher);
  sol.position.set(5,20,10);recorte.position.set(18,8,-6);
  cena.add(sol,sol.target,recorte,recorte.target);
  nord?.sombrear(sol,36,1024);
  if(nord){nord.renderer.shadowMap.autoUpdate=false;nord.renderer.shadowMap.needsUpdate=true;}
  const posRender=nord?criarPosNordRender(nord,cena,camera,"media",{cor:clima.cor,vinheta:{forca:.075,suavidade:.55},bloom:{forca:.12,raio:.18,limiar:1.14}}):null;
  let storage:Storage|null=null;try{storage=window.localStorage;}catch{/* perfil sem persistência */}
  const alterarNivel=(nivel:NivelQualidade)=>{
    const perfil=PERFIS[nivel];
    nord?.definirPerfil({...perfil,orcamentoPixels:Math.min(1_130_000,perfil.orcamentoPixels),mapaSombra:Math.min(1024,perfil.mapaSombra)},cena);
    if(nord){nord.renderer.shadowMap.needsUpdate=true;nord.tela.dataset.qualidade=nivel;}
    overlay.dataset.qualidade=nivel;posRender?.definirNivel(nivel);
  };
  const qualidade=new ControleQualidade(storage,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),alterarNivel);
  alterarNivel(qualidade.nivel);
  overlay.dataset.clima=clima.nome;if(nord)nord.tela.dataset.clima=clima.nome;
  const restaurarSombras=()=>{if(nord)nord.renderer.shadowMap.needsUpdate=true;};
  nord?.tela.addEventListener("webglcontextrestored",restaurarSombras);
  const descartaveis: { dispose(): void }[] = [];
  const guardar = <T extends { dispose(): void }>(x: T) => { descartaveis.push(x); return x; };
  const mat = (cor: string, extra: THREE.MeshStandardMaterialParameters = {}) => guardar(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.7, ...extra }));
  if(nord){const textura=guardar(new THREE.DataTexture(pixelsFundoCozinha(t.fundo,clima.fundoBrilho),LADO_FUNDO_COZINHA,LADO_FUNDO_COZINHA,THREE.RGBAFormat));
    textura.colorSpace=THREE.SRGBColorSpace;textura.magFilter=textura.minFilter=THREE.LinearFilter;textura.needsUpdate=true;cena.background=textura;}
  // Uma textura procedural suave, partilhada entre todos os sprites, sem arquivos externos.
  const pixels=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,d=Math.hypot((x-15.5)/15.5,(y-15.5)/15.5);
    pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(255*Math.max(0,1-d)**1.6);}
  const texturaVapor=guardar(new THREE.DataTexture(pixels,32,32,THREE.RGBAFormat));texturaVapor.needsUpdate=true;
  texturaVapor.magFilter=texturaVapor.minFilter=THREE.LinearFilter;
  const nuvens=nord?Array.from({length:40},()=>{
    const m=guardar(new THREE.SpriteMaterial({map:texturaVapor,transparent:true,depthWrite:false,opacity:0,toneMapped:false}));
    const s=new THREE.Sprite(m);s.visible=false;cena.add(s);return s;
  }):[];
  const luzFogao=nord?Array.from({length:3},()=>{const l=new THREE.PointLight(clima.halo,0,3.2,2);cena.add(l);return l;}):[];
  const geoHalo=guardar(new THREE.PlaneGeometry(1.24,1.24));
  const haloes=nord?Array.from({length:8},()=>{
    const m=guardar(new THREE.MeshBasicMaterial({color:clima.halo,map:texturaVapor,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
    const mesh=new THREE.Mesh(geoHalo,m);mesh.rotation.x=-Math.PI/2;mesh.visible=false;cena.add(mesh);return mesh;
  }):[];

  // Pedidos: lista no canto de cima (uma coluna por cozinha no Duelo).
  const painel = document.createElement("div");
  painel.style.cssText = "position:absolute;left:8px;right:8px;top:4px;display:flex;gap:8px;justify-content:space-between;pointer-events:none;font:600 11px system-ui,sans-serif;max-height:36%;overflow:auto";
  caixa.appendChild(painel);

  const fixos = new THREE.Group();
  cena.add(fixos);
  const fixosPorTime=[new THREE.Group(),new THREE.Group()];
  let divisoria:THREE.Mesh|null=null;
  let montado = "";
  function montarCozinha(e: EstadoCozinha) {
    const chave = `${e.largura}`;
    if (chave === montado) return;
    montado = chave;
    if(nord)nord.renderer.shadowMap.needsUpdate=true;
    fixos.clear();fixosPorTime.forEach(g=>{g.clear();fixos.add(g);});divisoria=null;
    const geoPiso = guardar(new THREE.PlaneGeometry(1, 1)), m0 = mat(t.piso[0]), m1 = mat(t.piso[1]);
    const geoBalcao = guardar(new THREE.BoxGeometry(0.98, ALT_BALCAO, 0.98)), mBalcao = mat(t.balcao), mTampo = mat(t.tampo);
    const geoTampo = guardar(new THREE.BoxGeometry(1, 0.06, 1));
    e.celulas.forEach((c, i) => {
      const grupo=fixosPorTime[c.cozinha];
      const x = i % e.largura + 0.5, z = Math.floor(i / e.largura) + 0.5;
      if (c.tipo === "chao") {
        const p = new THREE.Mesh(geoPiso, (Math.floor(x) + Math.floor(z)) % 2 ? m0 : m1);
        p.rotation.x = -Math.PI / 2; p.position.set(x, 0, z); p.receiveShadow=true; grupo.add(p);
        return;
      }
      const b = new THREE.Mesh(geoBalcao, mBalcao); b.position.set(x, ALT_BALCAO / 2, z); b.castShadow=true;b.receiveShadow=true;grupo.add(b);
      const tampo = new THREE.Mesh(geoTampo, COR_TIPO[c.tipo] ? mat(COR_TIPO[c.tipo]!) : c.tipo === "caixa" ? mat("#a16207") : mTampo);
      tampo.position.set(x, ALT_BALCAO + 0.03, z);tampo.receiveShadow=true; grupo.add(tampo);
      if (c.tipo === "caixa") {
        // Caixa aberta com o ingrediente desenhado na tampa.
        const ic = new THREE.Mesh(geoIng[c.caixa!], matIng[c.caixa!]); ic.position.set(x, ALT_BALCAO + 0.2, z); ic.scale.setScalar(1.3); grupo.add(ic);
      } else if (c.tipo === "fogao") {
        const boca = new THREE.Mesh(guardar(new THREE.TorusGeometry(0.28, 0.04, 6, 20)), mat("#9ca3af")); boca.rotation.x = Math.PI / 2; boca.position.set(x, ALT_BALCAO + 0.08, z); grupo.add(boca);
      } else if (c.tipo === "pia") {
        const agua = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.7, 0.05, 0.7)), mat("#0ea5e9", { metalness: 0.4 })); agua.position.set(x, ALT_BALCAO + 0.07, z); grupo.add(agua);
      } else if (c.tipo === "entrega") {
        const seta = new THREE.Mesh(guardar(new THREE.ConeGeometry(0.25, 0.4, 4)), mat("#bbf7d0", { emissive: "#16a34a" })); seta.position.set(x, ALT_BALCAO + 0.5, z); seta.rotation.x = Math.PI; grupo.add(seta);
      } else if (c.tipo === "lixeira") {
        const l = new THREE.Mesh(guardar(new THREE.CylinderGeometry(0.3, 0.25, 0.3, 14)), mat("#111827")); l.position.set(x, ALT_BALCAO + 0.15, z); grupo.add(l);
      }
    });
    // Divisória do Duelo.
    if (e.cozinhas === 2) {
      const d = new THREE.Mesh(guardar(new THREE.BoxGeometry(0.1, 1.6, ALTURA)), mat("#f8fafc", { emissive: "#64748b" }));
      d.position.set(e.largura / 2, 0.8, ALTURA / 2);d.castShadow=true; fixos.add(d);divisoria=d;
    }
  }

  // Comida e utensílios (reaproveitados quadro a quadro).
  const geoIng: Record<string, THREE.BufferGeometry> = {
    tomate: guardar(new THREE.SphereGeometry(0.16, 12, 8)), alface: guardar(new THREE.SphereGeometry(0.18, 8, 6)),
    carne: guardar(new THREE.BoxGeometry(0.3, 0.14, 0.26)), pao: guardar(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 12)),
    sopa: guardar(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14)),
  };
  const matIng: Record<string, THREE.Material> = Object.fromEntries(Object.entries(COR_ING).map(([k, c]) => [k, mat(c)]));
  const matFrito = mat("#78350f"), matQueimado = mat("#0a0a0a");
  const geoPrato = guardar(new THREE.CylinderGeometry(0.32, 0.26, 0.06, 18)), matPrato = mat("#f8fafc"), matSujo = mat("#a8a29e");
  const geoPanela = guardar(new THREE.CylinderGeometry(0.3, 0.26, 0.3, 16)), matPanela = mat("#9ca3af", { metalness: 0.6 });
  const geoFrigideira = guardar(new THREE.CylinderGeometry(0.32, 0.3, 0.08, 16)), matFrigideira = mat("#1f2937", { metalness: 0.5 });
  const geoCabo = guardar(new THREE.BoxGeometry(0.35, 0.04, 0.06));
  const geoExtintor = guardar(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 12)), matExtintor = mat("#dc2626");
  const geoBarra = guardar(new THREE.PlaneGeometry(0.7, 0.1));
  const matBarraFundo = guardar(new THREE.MeshBasicMaterial({ color: "#111827" })), matBarraVerde = guardar(new THREE.MeshBasicMaterial({ color: "#22c55e" })), matBarraAlerta = guardar(new THREE.MeshBasicMaterial({ color: "#f97316" }));
  const geoFogo = guardar(new THREE.ConeGeometry(0.3, 0.8, 7)), matFogo = guardar(new THREE.MeshBasicMaterial({ color: "#f97316", transparent: true, opacity: 0.85 })), matFogo2 = guardar(new THREE.MeshBasicMaterial({ color: "#fde047", transparent: true, opacity: 0.9 }));
  const piscinas = new Map<string, { lista: THREE.Mesh[]; usados: number }>();
  const dinamicos = new THREE.Group();
  cena.add(dinamicos);
  function peca(chave: string, geo: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh {
    let p = piscinas.get(chave);
    if (!p) { p = { lista: [], usados: 0 }; piscinas.set(chave, p); }
    if (p.usados >= p.lista.length) { const nova = new THREE.Mesh(geo, m); dinamicos.add(nova); p.lista.push(nova); }
    const mesh = p.lista[p.usados++];
    mesh.visible = true; mesh.material = m; mesh.scale.set(1, 1, 1); mesh.rotation.set(0, 0, 0);
    return mesh;
  }
  function barra(x: number, y: number, z: number, f: number, alerta = false) {
    const fundo = peca("barraF", geoBarra, matBarraFundo); fundo.position.set(x, y, z); fundo.quaternion.copy(camera.quaternion);
    const cheia = peca("barraC", geoBarra, alerta ? matBarraAlerta : matBarraVerde);
    cheia.quaternion.copy(camera.quaternion); cheia.scale.set(Math.max(0.01, Math.min(1, f)), 0.8, 1);
    cheia.position.set(x, y, z).add(new THREE.Vector3(-(1 - Math.min(1, f)) * 0.35, 0, 0.001).applyQuaternion(camera.quaternion));
  }
  function componente(c: Componente, x: number, y: number, z: number, k: number) {
    const m = peca(`c-${c}`, geoIng[c], c === "carne" ? matFrito : matIng[c]);
    m.position.set(x + (k % 2 ? 0.08 : -0.08), y + 0.06 + k * 0.07, z);
    m.scale.set(0.8, c === "pao" || c === "carne" || c === "sopa" ? 0.6 : 0.4, 0.8);
  }
  function desenharItem(it: Item, x: number, y: number, z: number) {
    if (it.k === "ing") {
      const m = peca(`i-${it.ing}`, geoIng[it.ing], matIng[it.ing]);
      m.position.set(x, y + 0.12, z);
      if (it.corte >= 1) m.scale.set(1.2, 0.4, 1.2);
      if (it.corte > 0 && it.corte < 1) barra(x, y + 0.6, z, it.corte);
    } else if (it.k === "prato") {
      const m = peca("prato", geoPrato, matPrato); m.position.set(x, y + 0.03, z);
      it.itens.forEach((c, k) => componente(c, x, y, z, k));
    } else if (it.k === "sujos") {
      for (let k = 0; k < Math.min(6, it.n); k++) { const m = peca("sujo", geoPrato, matSujo); m.position.set(x, y + 0.03 + k * 0.07, z); }
    } else if (it.k === "extintor") {
      const m = peca("extintor", geoExtintor, matExtintor); m.position.set(x, y + 0.25, z);
    } else {
      const panela = it.k === "panela";
      const m = peca(it.k, panela ? geoPanela : geoFrigideira, panela ? matPanela : matFrigideira); m.position.set(x, y + (panela ? 0.15 : 0.04), z);
      const cabo = peca("cabo", geoCabo, matFrigideira); cabo.position.set(x + 0.45, y + (panela ? 0.25 : 0.06), z);
      const topo = y + (panela ? 0.3 : 0.1);
      if (it.queimado) { const q = peca("queimado", geoIng.sopa, matQueimado); q.position.set(x, topo, z); }
      else if (panela && it.tomates) {
        if (it.tomates >= 3 && it.coz > 0) { const s = peca("sopa", geoIng.sopa, matIng.sopa); s.position.set(x, topo - 0.02, z); }
        else for (let k = 0; k < it.tomates; k++) { const s = peca("i-tomate", geoIng.tomate, matIng.tomate); s.scale.set(0.7, 0.4, 0.7); s.position.set(x - 0.1 + k * 0.1, topo - 0.02, z); }
      } else if (!panela && it.carne) { const c = peca("c-carne", geoIng.carne, it.coz >= 1 ? matFrito : matIng.carne); c.position.set(x, topo, z); }
      const temComida = panela ? it.tomates >= 3 : it.carne;
      if (temComida && !it.queimado) {
        if (it.coz < 1) barra(x, y + 0.8, z, it.coz);
        else if (Math.sin(tempo * 12) > 0) barra(x, y + 0.8, z, (it.coz - 1) / 0.8, true);
      }
    }
  }

  // Cozinheiros: avatar de corpo inteiro com touca branca, anel da cor (no Duelo, do time).
  const geoTouca = guardar(new THREE.CylinderGeometry(0.22, 0.18, 0.3, 12)), matTouca = mat("#ffffff");
  const geoAnel = guardar(new THREE.RingGeometry(0.32, 0.42, 20));
  const cozinheiros = vagas.map((_, i) => {
    const textura = guardar(new THREE.CanvasTexture(folhas[i]));
    textura.magFilter = textura.minFilter = THREE.NearestFilter; textura.colorSpace = THREE.SRGBColorSpace;
    const corpo = new THREE.Mesh(guardar(new THREE.PlaneGeometry(0.9, 1.35)), guardar(new THREE.MeshBasicMaterial({ map: textura, transparent: true, alphaTest: 0.5 })));
    const touca = new THREE.Mesh(geoTouca, matTouca);
    const anel = new THREE.Mesh(geoAnel, guardar(new THREE.MeshBasicMaterial({ color: modo === "duelo" ? CORES_TIME[i % 2] : CORES_JOGADORES[i % 8], side: THREE.DoubleSide })));
    anel.rotation.x = -Math.PI / 2;
    cena.add(corpo, touca, anel);
    return { corpo, touca, anel, textura, x: 0, z: 0 };
  });

  const geoFaisca = guardar(new THREE.BoxGeometry(0.08, 0.08, 0.08));
  const faiscas: { m: THREE.Mesh; p: THREE.Vector3; time:number; v: THREE.Vector3; t: number }[] = [];
  const faisca = (x: number, y: number, z: number, cor: string, n: number, forca: number) => {
    if(!nord || nord.contextoPerdido()) return;
    while(faiscas.length+n>160){const f=faiscas.shift()!;cena.remove(f.m);(f.m.material as THREE.Material).dispose();}
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(geoFaisca, new THREE.MeshBasicMaterial({ color: cor }));
      m.position.set(x, y, z); cena.add(m);
      faiscas.push({ m, p:m.position.clone(),time:x>=LARGURA?1:0, v: new THREE.Vector3((Math.random() - 0.5) * forca, Math.random() * forca, (Math.random() - 0.5) * forca), t: 0 });
    }
  };

  const limparFaiscas=()=>faiscas.splice(0).forEach(f=>{cena.remove(f.m);(f.m.material as THREE.Material).dispose();});
  let estado: EstadoCozinha | null = null;
  let pendentes: unknown[] = [];
  let tempo = 0;
  const entregasVisuais:{x:number;z:number;pontos:number;gorjeta:number;t:number}[]=[];

  function efeitosDoPasso(e: EstadoCozinha) {
    for (const ev of e.eventos as EventoCozinha[]) {
      const humano = "jogador" in ev && !vagas[ev.jogador]?.bot;
      if (ev.tipo === "pegou" || ev.tipo === "soltou") { if (humano) som.clique(); }
      else if (ev.tipo === "juntou") { som.colocar(); faisca(ev.x, ALT_BALCAO + 0.3, ev.z, "#fef3c7", 4, 1.5); }
      else if (ev.tipo === "corte") { if (humano && Math.random() < 0.5) som.bloco(); if (ev.pronto) faisca(ev.x, ALT_BALCAO + 0.3, ev.z, "#bbf7d0", 6, 2); }
      else if (ev.tipo === "lavou") { som.moeda(); faisca(ev.x, ALT_BALCAO + 0.3, ev.z, "#7dd3fc", 8, 2); }
      else if (ev.tipo === "entrega") {
        som.powerup(); if (humano) ganchos.vibrarLocal(ev.jogador, 60);
        const chef=e.cozinheiros[ev.jogador];
        if(chef){if(entregasVisuais.length>=12)entregasVisuais.shift();
          entregasVisuais.push({x:chef.x,z:chef.z,pontos:ev.pontos,gorjeta:Math.max(0,ev.pontos-RECEITAS[ev.receita].base),t:0});}
      }
      else if (ev.tipo === "errado") { som.morte(); if (humano) ganchos.vibrarLocal(ev.jogador, 150); }
      else if (ev.tipo === "venceu") som.alerta();
      else if (ev.tipo === "pedido") som.contagem(false);
      else if (ev.tipo === "pronto") som.escudo();
      else if (ev.tipo === "queimou") { som.maldicao(); faisca(ev.x, ALT_BALCAO + 0.4, ev.z, "#1f2937", 10, 2); }
      else if (ev.tipo === "fogo") som.explosao(1);
      else if (ev.tipo === "extintor") faisca(ev.x, ALT_BALCAO + 0.4, ev.z, "#f8fafc", 5, 2.5);
      else if (ev.tipo === "apagou") som.arremesso();
    }
  }

  function atualizarPainel(e: EstadoCozinha) {
    const colunas: string[] = [];
    for (let k = 0; k < e.cozinhas; k++) {
      const cartoes = e.pedidos.filter(p => p.cozinha === k).sort((a, b) => a.prazo - b.prazo).map(p => {
        const r = RECEITAS[p.receita], f = Math.max(0, (p.prazo - e.passo) / r.prazo);
        const cor = f > 0.5 ? "#22c55e" : f > 0.25 ? "#eab308" : "#ef4444";
        const pontinhos = r.itens.map(c => `<span title="${c}" aria-label="${c}" style="display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:2px;background:${COR_ING[c]}"></span>`).join("");
        return `<div style="background:rgba(15,23,42,.85);color:#fff;border-radius:6px;padding:3px 5px;min-width:0;flex:1 1 64px;max-width:130px"><div>${r.nome}</div><div>${pontinhos}</div><div style="height:4px;background:#334155;border-radius:2px;margin-top:3px"><div style="height:4px;width:${Math.round(f * 100)}%;background:${cor};border-radius:2px"></div></div></div>`;
      }).join("");
      const titulo = e.cozinhas === 2 ? `<div style="color:${CORES_TIME[k]};text-shadow:0 1px 2px #000">${k ? "Azul" : "Vermelho"} · ${e.pontos[k]} pts${e.combo[k] > 1 ? ` · combo ×${e.combo[k]}` : ""}</div>` : `<div style="color:#fff;text-shadow:0 1px 2px #000">${e.pontos[0]} / ${e.meta} pts · ${"★".repeat(estrelas(e))}${"☆".repeat(3 - estrelas(e))}${e.combo[0] > 1 ? ` · combo ×${e.combo[0]}` : ""}</div>`;
      colunas.push(`<div style="display:flex;flex:1;min-width:0;flex-direction:column;gap:3px;${k ? "align-items:flex-end" : ""}">${titulo}<div style="display:flex;gap:4px;flex-wrap:wrap;width:100%">${cartoes}</div></div>`);
    }
    const html = colunas.join("");
    if (painel.innerHTML !== html) painel.innerHTML = html;
  }

  let w=1,h=1, enquadramento="",empilhado=false;
  function redimensionar() {
    const topo=Math.min(Math.round(caixa.clientHeight*.36),painel.offsetHeight)+8;
    w=Math.max(1,caixa.clientWidth-8);h=Math.max(1,caixa.clientHeight-topo-4);
    const dpr=escalaPorOrcamento(w,h,window.devicePixelRatio||1);
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(overlay.width!==cw)overlay.width=cw;if(overlay.height!==ch)overlay.height=ch;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    for(const tela of [overlay,nord?.tela])if(tela){tela.style.top=`${topo}px`;tela.style.width=`${w}px`;tela.style.height=`${h}px`;}
    if(nord?.ajustar(w,h))posRender?.redimensionar(w,h);
    const chave=estado?`${estado.largura}/${w}/${h}`:"";
    if(estado && chave!==enquadramento){
      const l=layoutCozinha(estado.largura,w,h);empilhado=l.empilhado;
      enquadrarCozinha(camera,l.largura,w/h,l.altura);enquadramento=chave;
      const cx=l.largura/2,cz=l.altura/2;
      sol.position.set(cx-8,18,cz+10);sol.target.position.set(cx,0,cz);
      recorte.position.set(cx+9,8,cz-8);recorte.target.position.set(cx,0,cz);
      if(nord){nord.sombrear(sol,Math.max(l.largura,l.altura)*1.55,Math.min(1024,PERFIS[qualidade.nivel].mapaSombra));nord.renderer.shadowMap.needsUpdate=true;}
    }
    painel.style.pointerEvents=painel.scrollHeight>painel.clientHeight?"auto":"none";
  }
  redimensionar();
  const observador=new ResizeObserver(redimensionar);observador.observe(caixa);
  const guardarAnteriores = (e: EstadoCozinha) => e.cozinheiros.forEach((c, i) => { if (cozinheiros[i]) { cozinheiros[i].x = c.x; cozinheiros[i].z = c.z; } });
  const DIR: Record<string, [number, number]> = { cima: [0, -1], baixo: [0, 1], esquerda: [-1, 0], direita: [1, 0] };

  return {
    slot: criarSlotNativo("cozinha", [modo==="solo"?"coop":modo, tema], vagas, () => ({ estado, tempo }), novo => { estado = novo.estado; tempo = novo.tempo; pendentes = []; limparFaiscas(); entregasVisuais.length=0; if(estado){montarCozinha(estado);guardarAnteriores(estado);} }),
    iniciarRodada() {
      estado = novaPartidaCozinha({ modo, tema, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
      pendentes = [];
      limparFaiscas();entregasVisuais.length=0;
      montarCozinha(estado);
      guardarAnteriores(estado);
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      guardarAnteriores(e);
      if (!e.terminado) { passoCozinha(e, entradas); efeitosDoPasso(e); if (pendentes.length < 400) pendentes.push(...e.eventos); }
      return e.terminado ? { vencedor: e.vencedor, time: e.timeVencedor, pontos: pontosCozinha(e) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      atualizarPainel(e);
      redimensionar();
      qualidade.registrar(dt*1000,!document.hidden);
      if(nord?.ajustar(w,h,dt*1000))posRender?.redimensionar(w,h);
      const reduzido=!!ganchos.acessibilidade?.().flash||window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fontes=fontesClimaCozinha(e),efeitos=particulasClimaCozinha(fontes,qualidade.nivel,tempo,reduzido);
      overlay.dataset.efeitos=String(efeitos.length);
      const pos=e.cozinheiros.map((s,i)=>{
        const o=cozinheiros[i],a=fase==="jogando"?alfa:1;
        return {x:o?o.x+(s.x-o.x)*a:s.x,z:o?o.z+(s.z-o.z)*a:s.z,andando:!!o&&Math.hypot(s.x-o.x,s.z-o.z)>.001};
      });
      ctx.clearRect(0,0,w,h);
      fixosPorTime[1].position.set(empilhado?-LARGURA:0,0,empilhado?ALTURA+.6:0);
      if(divisoria)divisoria.visible=!empilhado;
      const moverVisual=(m:THREE.Object3D)=>{const p=posicaoCozinhaVisual(m.position.x,m.position.z,empilhado);m.position.x=p.x;m.position.z=p.z;};
      if(nord&&!nord.contextoPerdido()){
      nuvens.forEach((s,i)=>{
        const a=efeitos[i];s.visible=!!a;if(!a)return;
        s.position.set(a.x,a.y,a.z);moverVisual(s);s.scale.setScalar(a.raio*3);
        s.material.color.set(a.tipo==="vapor"?clima.vapor:clima.fumaca);s.material.opacity=a.opacidade;
      });
      const todosFogos=fontes.filter(f=>f.tipo==="fogo"),limites=limitesClimaCozinha(qualidade.nivel);
      const fogos=todosFogos.slice(0,limites.luzes),halosAtivos=todosFogos.slice(0,qualidade.nivel==="baixa"?2:8);
      haloes.forEach((s,i)=>{const f=halosAtivos[i];s.visible=!!f;if(f){s.position.set(f.x,.97,f.z);moverVisual(s);s.material.opacity=.28*f.intensidade;}});
      luzFogao.forEach((l,i)=>{const f=fogos[i];l.intensity=f?1.7*f.intensidade:0;if(f){l.position.set(f.x,1.5,f.z);moverVisual(l);}});
      nord.tela.dataset.luzes=String(fogos.length);nord.tela.dataset.efeitos=String(efeitos.length);
      for (const p of piscinas.values()) p.usados = 0;
      e.celulas.forEach((c, i) => {
        const x = i % e.largura + 0.5, z = Math.floor(i / e.largura) + 0.5, y = ALT_BALCAO + 0.06;
        if (c.item) desenharItem(c.item, x, y, z);
        if (c.tipo === "pilha") for (let k = 0; k < Math.min(8, c.pratos); k++) { const m = peca("prato", geoPrato, matPrato); m.position.set(x, y + 0.03 + k * 0.07, z); }
        if ((c.tipo === "pia" || c.tipo === "retorno") && c.pratos) {
          for (let k = 0; k < Math.min(6, c.pratos); k++) { const m = peca("sujo", geoPrato, matSujo); m.position.set(x, y + 0.03 + k * 0.07, z); }
          if (c.tipo === "pia" && c.lavagem > 0) barra(x, y + 0.7, z, c.lavagem / 80);
        }
        if (c.fogo > 0) {
          for (let k = 0; k < 3; k++) {
            const f = peca(`fogo${k % 2}`, geoFogo, k % 2 ? matFogo2 : matFogo);
            const s = (reduzido?.82:(0.72 + 0.28 * Math.abs(Math.sin(tempo * 7 + k * 2 + i)))) * (0.5 + c.fogo / 200);
            f.scale.set(s * (k ? 0.6 : 1), s * (k ? 0.7 : 1), s * (k ? 0.6 : 1));
            f.position.set(x + (k - 1) * 0.18, y + 0.35 * s, z + (k === 1 ? 0.1 : -0.05));
          }
        }
      });
      e.cozinheiros.forEach((s, i) => {
        const o = cozinheiros[i];
        if (!o) return;
        const {x,z,andando}=pos[i];
        const comemora = fase !== "jogando" && fase !== "contagem" && (vencedor === i || (modo !== "duelo" && vencedor !== null));
        const pulo = comemora ? Math.abs(Math.sin(tempo * 7 + i)) * 0.35 : 0;
        o.corpo.position.set(x, 0.7 + pulo, z); o.corpo.quaternion.copy(camera.quaternion);
        o.touca.position.set(x, 1.5 + pulo, z);
        o.anel.position.set(x, 0.02, z);
        moverVisual(o.corpo);moverVisual(o.touca);moverVisual(o.anel);
        const dir = s.dir;
        o.corpo.scale.x=dir==="esquerda"?-1:1;
        const r = quadroDoCorpo(dir === "cima" ? "cima" : dir === "baixo" ? "baixo" : "lado", andando?"andando":"parado", tempo);
        o.textura.offset.set(r.sx / LARGURA_FOLHA, 1 - (r.sy + r.h) / ALTURA_FOLHA);
        o.textura.repeat.set(r.w / LARGURA_FOLHA, r.h / ALTURA_FOLHA);
        if (s.mao) { const [dx, dz] = DIR[s.dir]; desenharItem(s.mao, x + dx * 0.35, 0.85, z + dz * 0.35 + 0.05); }
      });
      for (const p of piscinas.values()) {for(let k=0;k<p.usados;k++)moverVisual(p.lista[k]);for(let k=p.usados;k<p.lista.length;k++)p.lista[k].visible=false;}
      }
      for (let k = faiscas.length - 1; k >= 0; k--) {
        const f = faiscas[k];
        f.t += dt; f.v.y -= 6 * dt; f.p.addScaledVector(f.v, dt);f.m.position.copy(f.p);if(empilhado&&f.time===1){f.m.position.x-=LARGURA;f.m.position.z+=ALTURA+.6;}
        if (f.t > 0.6) { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); faiscas.splice(k, 1); }
      }
      const visual=!!posRender?.desenhar();
      if(nord)nord.tela.style.visibility=visual?"visible":"hidden";
      overlay.dataset.visual=visual?"3d":"2d";overlay.dataset.cozinheiros=String(e.cozinheiros.length);overlay.dataset.layout=empilhado?"empilhado":"lado";
      const proj=visual?(x:number,z:number)=>{
        const pos=posicaoCozinhaVisual(x,z,empilhado);const p=new THREE.Vector3(pos.x,1.93,pos.z).project(camera);
        return{x:(p.x+1)*w/2,y:(1-p.y)*h/2};
      }:desenharCozinha2D(ctx,e,t,folhas,pos,w,h,tempo,clima,fontes,efeitos);
      rotulosCozinha(ctx,e,vagas,pos,w,h,proj);
      ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.font="bold 12px system-ui,sans-serif";
      for(let i=entregasVisuais.length-1;i>=0;i--){
        const m=entregasVisuais[i];m.t+=dt;if(m.t>1.5){entregasVisuais.splice(i,1);continue;}
        const p=proj(m.x,m.z),x=Math.max(40,Math.min(w-40,p.x)),y=Math.max(8,p.y-14-m.t*14);
        ctx.globalAlpha=Math.min(1,(1.5-m.t)*3);ctx.lineWidth=3;ctx.strokeStyle="#111827";
        const texto=`+${m.pontos} pts${m.gorjeta? ` (+${m.gorjeta} bônus)`:""}`;
        ctx.strokeText(texto,x,y,Math.min(w-4,130));ctx.fillStyle="#fef08a";ctx.fillText(texto,x,y,Math.min(w-4,130));
      }ctx.restore();
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      return {
        tempo: Math.max(0, Math.ceil((TEMPO - e.passo) / 60)),
        alerta: TEMPO - e.passo < 20 * 60,
        jogadores: e.cozinheiros.map(c => ({
          vivo: true,
          texto: `${c.entregas} 🍽 · ${c.pontos} pts${e.cozinhas === 2 ? ` · ${c.time ? "azul" : "vermelho"}` : ""}`,
        })),
      };
    },
    redimensionar,
    quadro() { return estado ? serializar({ ...estado, eventos: [] }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoCozinha | null;
      if (!e || !Array.isArray(e.cozinheiros) || !Array.isArray(e.celulas)) return;
      if (estado) guardarAnteriores(estado); else guardarAnteriores(e);
      estado = e;
      e.eventos = eventos.map(x => desserializar(x)) as EventoCozinha[];
      montarCozinha(e);
      efeitosDoPasso(e);
    },
    destruir() {
      limparFaiscas();
      nord?.tela.removeEventListener("webglcontextrestored",restaurarSombras);posRender?.destruir();sol.shadow.map?.dispose();
      descartaveis.forEach(d => d.dispose());
      observador.disconnect();
      nord?.destruir();
      overlay.remove();
      painel.remove();
    },
  };
}
