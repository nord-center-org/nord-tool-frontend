import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import * as THREE from "three";
import type { Entrada } from "@/react-app/utils/games/bombas";
import {
  ENTREGAS_SOLO, PASSO_QUADRA, POSTOS, QUADRAS, RAIO_DERBY, RUA, TAMANHO, centro, novaPartidaCaos, passoCaos, pontosCaos,
  type Carro, type CidadeCaos, type EstadoCaos, type EventoCaos, type ModoCaos,
} from "@/react-app/utils/games/caos";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES, folhaDoCorpo, quadroDoCorpo } from "../../central/sprites";
import { nomeDaVagaJogo } from "@/react-app/utils/games/nomesPartida";
import { MODELOS_CARRO, criarFabricaCarros, geometriaPredio, texturaFachada, type ModeloCarro } from "./modelosCaos";

export const CIDADES_CAOS: Record<CidadeCaos, { nome: string; ceu: string; chao: string; asfalto: string; predios: string[]; noite: boolean }> = {
  centro: { nome: "Centro", ceu: "#93c5fd", chao: "#9ca3af", asfalto: "#374151", predios: ["#e5e7eb", "#cbd5e1", "#fde68a", "#fca5a5"], noite: false },
  porto: { nome: "Porto", ceu: "#a5b4fc", chao: "#78716c", asfalto: "#44403c", predios: ["#b45309", "#57534e", "#0e7490", "#a8a29e"], noite: false },
  noite: { nome: "Cidade à noite", ceu: "#0b1020", chao: "#1f2937", asfalto: "#111827", predios: ["#1e293b", "#312e81", "#3b0764", "#0f172a"], noite: true },
};
const LARGURA_FOLHA = 128;
const ALTURA_FOLHA = 48 * 7;

/** Motor do Fast and Furious (three.js): cidade em grade com prédios, praças, carros, viaturas, encomendas e postos. */
export function criarMotorCaos(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoCaos, cidade: CidadeCaos, ganchos: GanchosMotor): MotorJogo {
  const tema = CIDADES_CAOS[cidade];
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("aria-label", "Cidade do Apex Run");
  renderer.domElement.style.cssText = "position:absolute;inset:0;display:block";
  caixa.appendChild(renderer.domElement);
  const cena = new THREE.Scene();
  cena.background = new THREE.Color(tema.ceu);
  cena.fog = new THREE.Fog(tema.ceu, 80, 260);
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);
  cena.add(new THREE.HemisphereLight(tema.noite ? 0x6366f1 : 0xffffff, 0x334155, tema.noite ? 0.7 : 1.15));
  const sol = new THREE.DirectionalLight(0xffffff, tema.noite ? 0.4 : 1.2);
  sol.position.set(60, 120, 40);
  cena.add(sol);
  const descartaveis: { dispose(): void }[] = [];
  const guardar = <T extends { dispose(): void }>(x: T) => { descartaveis.push(x); return x; };

  // Chão (calçadas), ruas e prédios/praças são montados por rodada (a cidade é sorteada).
  const chao = new THREE.Mesh(guardar(new THREE.PlaneGeometry(TAMANHO + 80, TAMANHO + 80)), guardar(new THREE.MeshStandardMaterial({ color: tema.chao, roughness: 1 })));
  chao.rotation.x = -Math.PI / 2; chao.position.set(TAMANHO / 2, -0.01, TAMANHO / 2);
  cena.add(chao);
  const matRua = guardar(new THREE.MeshStandardMaterial({ color: tema.asfalto, roughness: 0.95 }));
  for (let k = 0; k <= QUADRAS; k++) {
    for (const vertical of [true, false]) {
      const r = new THREE.Mesh(guardar(new THREE.PlaneGeometry(vertical ? RUA : TAMANHO + RUA, vertical ? TAMANHO + RUA : RUA)), matRua);
      r.rotation.x = -Math.PI / 2;
      r.position.set(vertical ? k * PASSO_QUADRA : TAMANHO / 2, 0.01, vertical ? TAMANHO / 2 : k * PASSO_QUADRA);
      cena.add(r);
    }
  }
  const grupoCidade = new THREE.Group();
  cena.add(grupoCidade);
  const geoCaixa = guardar(new THREE.BoxGeometry(1, 1, 1));
  const matsPredio = tema.predios.map((c, k) => {
    const fachada = texturaFachada(c, tema.noite, 97 + k * 31, guardar);
    const lado = guardar(new THREE.MeshStandardMaterial({ map: fachada, roughness: 0.75, emissive: tema.noite ? "#ffffff" : "#000000", emissiveMap: tema.noite ? fachada : null, emissiveIntensity: tema.noite ? 0.55 : 0 }));
    const topo = guardar(new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.7), roughness: 0.9 }));
    return [lado, lado, topo, topo, lado, lado];
  });
  const matCalcada = guardar(new THREE.MeshStandardMaterial({ color: tema.noite ? "#374151" : "#d6d3d1", roughness: 0.95 }));
  const matFaixa = guardar(new THREE.MeshBasicMaterial({ color: tema.noite ? "#facc15" : "#f8fafc" }));
  const matPoste = guardar(new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.5, metalness: 0.6 }));
  const matLampada = guardar(new THREE.MeshStandardMaterial({ color: "#fef3c7", emissive: "#fde68a", emissiveIntensity: tema.noite ? 2 : 0.4 }));
  const matTronco = guardar(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 1 }));
  const geoTronco = guardar(new THREE.CylinderGeometry(0.22, 0.3, 1.4, 6));
  const geoCopa = guardar(new THREE.IcosahedronGeometry(1.3, 0));
  const geoPoste = guardar(new THREE.CylinderGeometry(0.1, 0.12, 5, 6));
  const geoLampada = guardar(new THREE.SphereGeometry(0.35, 8, 6));
  // Faixas tracejadas no meio das ruas (uma malha instanciada para todas).
  {
    const n = (QUADRAS + 1) * 2 * Math.ceil((TAMANHO + RUA) / 4);
    const faixas = new THREE.InstancedMesh(guardar(new THREE.PlaneGeometry(1.6, 0.18)), matFaixa, n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), um = new THREE.Vector3(1, 1, 1);
    let k = 0;
    for (let r = 0; r <= QUADRAS; r++) for (const vertical of [true, false]) for (let t = -RUA / 2; t < TAMANHO + RUA / 2 && k < n; t += 4) {
      const naCruz = ((t % PASSO_QUADRA) + PASSO_QUADRA) % PASSO_QUADRA < RUA / 2 + 0.8 || ((t % PASSO_QUADRA) + PASSO_QUADRA) % PASSO_QUADRA > PASSO_QUADRA - RUA / 2 - 0.8;
      if (naCruz) continue;
      e3.set(-Math.PI / 2, 0, vertical ? Math.PI / 2 : 0); q.setFromEuler(e3);
      m4.compose(new THREE.Vector3(vertical ? r * PASSO_QUADRA : t, 0.02, vertical ? t : r * PASSO_QUADRA), q, um);
      faixas.setMatrixAt(k++, m4);
    }
    faixas.count = k;
    cena.add(faixas);
  }
  const matPraca = guardar(new THREE.MeshStandardMaterial({ color: "#4d7c0f", roughness: 1 }));
  const matArvore = guardar(new THREE.MeshStandardMaterial({ color: "#166534" }));
  function montarCidade(e: EstadoCaos) {
    grupoCidade.children.forEach(o => { const m = o as THREE.Mesh; if (m.userData.propria) m.geometry.dispose(); });
    grupoCidade.clear();
    // Calçada elevada em cada quadra e postes nas esquinas.
    for (let i = 0; i < QUADRAS; i++) for (let j = 0; j < QUADRAS; j++) {
      const m = new THREE.Mesh(geoCaixa, matCalcada);
      m.scale.set(PASSO_QUADRA - RUA, 0.22, PASSO_QUADRA - RUA);
      m.position.set(i * PASSO_QUADRA + PASSO_QUADRA / 2, 0.11, j * PASSO_QUADRA + PASSO_QUADRA / 2);
      grupoCidade.add(m);
      if (modo !== "derby") {
        const px = i * PASSO_QUADRA + RUA / 2 + 0.6, pz = j * PASSO_QUADRA + RUA / 2 + 0.6;
        const poste = new THREE.Mesh(geoPoste, matPoste); poste.position.set(px, 2.5, pz);
        const luz = new THREE.Mesh(geoLampada, matLampada); luz.position.set(px, 5.1, pz);
        grupoCidade.add(poste, luz);
      }
    }
    e.predios.forEach((p, k) => {
      const m = new THREE.Mesh(geometriaPredio(p.x1 - p.x0, p.altura, p.z1 - p.z0), matsPredio[k % matsPredio.length]);
      m.userData.propria = true;
      m.position.set((p.x0 + p.x1) / 2, p.altura / 2, (p.z0 + p.z1) / 2);
      grupoCidade.add(m);
    });
    e.pracas.forEach((praca, k) => {
      if (!praca) return;
      const i = k % QUADRAS, j = Math.floor(k / QUADRAS);
      const m = new THREE.Mesh(geoCaixa, matPraca);
      m.scale.set(PASSO_QUADRA - RUA, 0.1, PASSO_QUADRA - RUA);
      m.position.set(i * PASSO_QUADRA + PASSO_QUADRA / 2, 0.03, j * PASSO_QUADRA + PASSO_QUADRA / 2);
      grupoCidade.add(m);
      if (modo !== "derby") for (const [dx, dz] of [[-4, -4], [4, 4], [4, -4], [-4, 4]]) {
        const tronco = new THREE.Mesh(geoTronco, matTronco); tronco.position.set(m.position.x + dx, 0.75, m.position.z + dz);
        const copa = new THREE.Mesh(geoCopa, matArvore); copa.position.set(m.position.x + dx, 2.2, m.position.z + dz); copa.rotation.y = dx + dz;
        grupoCidade.add(tronco, copa);
      }
    });
    if (modo === "derby") {
      const anel = new THREE.Mesh(guardar(new THREE.TorusGeometry(RAIO_DERBY + 1, 0.8, 8, 64)), guardar(new THREE.MeshStandardMaterial({ color: "#f59e0b", emissive: "#b45309" })));
      anel.rotation.x = Math.PI / 2; anel.position.set(centro.x, 0.6, centro.z);
      grupoCidade.add(anel);
    }
  }

  // Carros: carroceria e cabine; jogadores na cor da vaga com o avatar, viatura com sirene, sucata enferrujada.
  const matPolicia = guardar(new THREE.MeshStandardMaterial({ color: "#f8fafc" })), matSucata = guardar(new THREE.MeshStandardMaterial({ color: "#78350f", roughness: 1 }));
  const geoSirene = guardar(new THREE.BoxGeometry(0.3, 0.2, 0.9));
  const matAzul = guardar(new THREE.MeshBasicMaterial({ color: "#3b82f6" })), matVermelho = guardar(new THREE.MeshBasicMaterial({ color: "#ef4444" }));
  const fabricaCarros = criarFabricaCarros(guardar);
  const montarCarro = (mat: THREE.Material, modelo: ModeloCarro = "hatch") => {
    const g = fabricaCarros.montar(modelo, mat);
    cena.add(g);
    return g;
  };
  const pinturas = vagas.map((_v, i) => guardar(new THREE.MeshStandardMaterial({ color: CORES_JOGADORES[i % 8], roughness: 0.3, metalness: 0.45 })));
  const jogadores = vagas.map((v, i) => {
    const g = montarCarro(pinturas[i], MODELOS_CARRO[i % MODELOS_CARRO.length].id);
    const textura = guardar(new THREE.CanvasTexture(folhaDoCorpo(v.avatar, `corpo-${JSON.stringify(v.avatar)}`)));
    textura.magFilter = textura.minFilter = THREE.NearestFilter; textura.colorSpace = THREE.SRGBColorSpace;
    const r = quadroDoCorpo("baixo", "parado", 0);
    textura.offset.set(r.sx / LARGURA_FOLHA, 1 - (r.sy + r.h) / ALTURA_FOLHA); textura.repeat.set(r.w / LARGURA_FOLHA, r.h / ALTURA_FOLHA);
    const piloto = new THREE.Mesh(guardar(new THREE.PlaneGeometry(1.1, 1.65)), guardar(new THREE.MeshBasicMaterial({ map: textura, transparent: true, alphaTest: 0.5 })));
    cena.add(piloto);
    return { g, piloto, x: 0, z: 0, ang: 0, modelo: MODELOS_CARRO[i % MODELOS_CARRO.length].id as ModeloCarro };
  });
  const outros = new Map<number, { g: THREE.Group; sirene?: THREE.Mesh[] }>();
  const marcadores = { encomendas: [] as THREE.Mesh[], destinos: [] as THREE.Mesh[], postos: [] as THREE.Mesh[] };
  const geoEncomenda = guardar(new THREE.BoxGeometry(1.2, 1.2, 1.2)), matEncomenda = guardar(new THREE.MeshStandardMaterial({ color: "#f59e0b", emissive: "#b45309", emissiveIntensity: 0.6 }));
  const geoAnel = guardar(new THREE.TorusGeometry(3, 0.3, 8, 32));
  const matDestino = guardar(new THREE.MeshBasicMaterial({ color: "#22c55e" })), matPosto = guardar(new THREE.MeshBasicMaterial({ color: "#a855f7" })), matPostoProx = guardar(new THREE.MeshBasicMaterial({ color: "#facc15" }));
  const usar = (lista: THREE.Mesh[], n: number, criar: () => THREE.Mesh) => {
    while (lista.length < n) { const m = criar(); cena.add(m); lista.push(m); }
    lista.forEach((m, i) => { m.visible = i < n; });
    return lista;
  };
  // Marcas de derrapagem e fumaça.
  const geoMarca = guardar(new THREE.PlaneGeometry(0.5, 0.5)), matMarca = guardar(new THREE.MeshBasicMaterial({ color: "#0a0a0a", transparent: true, opacity: 0.5, depthWrite: false }));
  const marcas: THREE.Mesh[] = [];
  let proximaMarca = 0;
  const geoFumaca = guardar(new THREE.SphereGeometry(0.4, 6, 5));
  const fumacas: { m: THREE.Mesh; t: number; v: THREE.Vector3 }[] = [];
  const fumaca = (x: number, z: number, cor: string, n: number, forca: number) => {
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(geoFumaca, new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.8 }));
      m.position.set(x, 0.6, z); cena.add(m);
      fumacas.push({ m, t: 0, v: new THREE.Vector3((Math.random() - 0.5) * forca, Math.random() * forca, (Math.random() - 0.5) * forca) });
    }
  };

  // Câmera: atrás do próprio carro no celular ou com uma pessoa só; senão, a cidade (ou a arena do derby) de cima.
  // Tela dividida: uma câmera atrás do carro de cada pessoa (até 4); no celular, só a do dono.
  // Sem pessoas (só bots), divide entre os bots, como uma transmissão.
  const minhas = vagas.map((v, i) => ({ v, i })).filter(({ v }) => v.privada);
  const pessoas = vagas.map((v, i) => ({ v, i })).filter(({ v }) => !v.bot);
  const alvos = (minhas.length === 1 ? [minhas[0].i] : pessoas.length ? pessoas.map(x => x.i) : vagas.map((_v, i) => i)).slice(0, 4);
  const vistas = alvos.map(i => ({ i, camera: new THREE.PerspectiveCamera(62, 1, 0.1, 600), pos: new THREE.Vector3(), olhar: new THREE.Vector3(), tremor: 0, pronta: false, ret: { x: 0, y: 0, w: 1, h: 1 } }));
  const temMapa = vistas.length === 3;
  const retMapa = { x: 0, y: 0, w: 1, h: 1 };
  // Camada de textos por cima do 3D (nome de cada tela, garagem e largada).
  const camada = document.createElement("div");
  camada.style.cssText = "position:absolute;inset:0;pointer-events:none;font-family:system-ui,sans-serif;color:#fff";
  caixa.appendChild(camada);
  const rotulos = vistas.map(v => {
    const d = document.createElement("div");
    d.style.cssText = "position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:10px;box-sizing:border-box";
    d.innerHTML = `<span data-nome style="align-self:flex-start;font-weight:900;font-size:15px;padding:4px 10px;border-radius:999px;background:rgba(2,6,23,.7);border:2px solid ${CORES_JOGADORES[v.i % 8]}"></span><div data-garagem style="text-align:center;margin-top:auto;margin-bottom:4px"></div><span data-info style="align-self:flex-start;font-weight:800;font-size:13px;padding:3px 9px;border-radius:8px;background:rgba(2,6,23,.6)"></span>`;
    camada.appendChild(d);
    return d;
  });
  const largadaEl = document.createElement("div");
  largadaEl.style.cssText = "position:absolute;inset:0;display:none;place-items:center;font-weight:900;font-size:min(22vw,180px);color:#facc15;text-shadow:0 6px 0 #0008";
  camada.appendChild(largadaEl);
  if (vistas.length > 1) {
    const linhas = document.createElement("div");
    linhas.style.cssText = "position:absolute;inset:0";
    linhas.innerHTML = vistas.length === 2 ? `<div style="position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:#020617"></div>`
      : `<div style="position:absolute;left:50%;top:0;bottom:0;width:4px;margin-left:-2px;background:#020617"></div><div style="position:absolute;top:50%;left:0;right:0;height:4px;margin-top:-2px;background:#020617"></div>`;
    camada.prepend(linhas);
  }

  // Garagem: antes da largada cada pessoa escolhe o carro (← → troca, A confirma, B volta); bots escolhem sozinhos.
  const garagem = { ativa: false, pronto: vagas.map(() => true), espera: 0, largada: 0 };
  const antesEntrada = vagas.map(() => ({ dir: null as string | null, a: false, b: false }));
  function trocarModelo(i: number, modelo: ModeloCarro) {
    const j = jogadores[i];
    if (!j || j.modelo === modelo) return;
    cena.remove(j.g);
    j.g = montarCarro(pinturas[i], modelo);
    j.modelo = modelo;
  }
  const nomeModelo = (m: ModeloCarro) => MODELOS_CARRO.find(x => x.id === m)?.nome ?? m;

  let estado: EstadoCaos | null = null;
  let pendentes: unknown[] = [];
  let tempo = 0, tremor = 0;

  function efeitosDoPasso(e: EstadoCaos) {
    for (const ev of e.eventos as EventoCaos[]) {
      if (ev.tipo === "batida") { if (ev.forca > 0.3) { som.bloco(); fumaca(ev.x, ev.z, "#9ca3af", 4, 3); } }
      else if (ev.tipo === "dano") { if (!vagas[ev.jogador]?.bot) ganchos.vibrarLocal(ev.jogador, 60); const v = vistas.find(x => x.i === ev.jogador); if (v) v.tremor = 0.4; }
      else if (ev.tipo === "destruido") { som.explosao(2); fumaca(ev.x, ev.z, "#f97316", 16, 6); fumaca(ev.x, ev.z, "#1f2937", 12, 4); ganchos.morte(ev.jogador); }
      else if (ev.tipo === "preso") { som.alerta(); ganchos.morte(ev.jogador); }
      else if (ev.tipo === "estrela") som.alerta();
      else if (ev.tipo === "pegou") { som.moeda(); if (!vagas[ev.jogador]?.bot) ganchos.vibrarLocal(ev.jogador, 30); }
      else if (ev.tipo === "entregou") som.powerup();
      else if (ev.tipo === "posto") som.moeda();
      else if (ev.tipo === "chegou") { if (!vagas[ev.jogador]?.bot) som.vitoria(); }
      else if (ev.tipo === "nitro") { const c = e.carros[ev.jogador]; fumaca(c.x - Math.cos(c.ang) * 1.4, c.z - Math.sin(c.ang) * 1.4, "#38bdf8", 2, 1); }
    }
  }

  function redimensionar() {
    const w = Math.max(1, caixa.clientWidth), h = Math.max(1, caixa.clientHeight);
    renderer.setSize(w, h);
    const n = vistas.length, meio = 2;
    const rets = n <= 1 ? [{ x: 0, y: 0, w, h }] : n === 2 ? [{ x: 0, y: 0, w: w / 2 - meio, h }, { x: w / 2 + meio, y: 0, w: w / 2 - meio, h }]
      : [0, 1, 2, 3].map(k => ({ x: (k % 2) * (w / 2 + meio), y: Math.floor(k / 2) * (h / 2 + meio), w: w / 2 - meio, h: h / 2 - meio }));
    vistas.forEach((v, k) => {
      v.ret = rets[k];
      v.camera.aspect = v.ret.w / v.ret.h; v.camera.updateProjectionMatrix();
      Object.assign(rotulos[k].style, { left: `${v.ret.x}px`, top: `${v.ret.y}px`, width: `${v.ret.w}px`, height: `${v.ret.h}px` });
    });
    if (temMapa) Object.assign(retMapa, rets[3]);
    const r = temMapa ? retMapa : { w, h };
    camera.aspect = r.w / r.h;
    camera.updateProjectionMatrix();
  }
  redimensionar();
  const guardarAnteriores = (e: EstadoCaos) => e.carros.forEach((c, i) => Object.assign(jogadores[i], { x: c.x, z: c.z, ang: c.ang }));
  const posicionar = (g: THREE.Object3D, c: Carro, x: number, z: number, ang: number) => {
    g.visible = !c.fora || c.papel === "sucata";
    g.position.set(x, 0, z);
    g.rotation.set(0, -ang, c.fora ? 0.6 : 0);
  };

  return {
    slot: criarSlotNativo("caos", [modo, cidade], vagas, () => ({ estado, tempo, tremor }), novo => { estado = novo.estado; tempo = novo.tempo; tremor = novo.tremor; pendentes = []; }),
    iniciarRodada() {
      estado = novaPartidaCaos({ modo, cidade, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
      pendentes = [];
      montarCidade(estado);
      guardarAnteriores(estado);
      outros.forEach(o => cena.remove(o.g)); outros.clear();
      vistas.forEach(v => { v.pronta = false; });
      garagem.ativa = vagas.some(v => !v.bot);
      garagem.pronto = vagas.map(v => !!v.bot);
      garagem.espera = 0; garagem.largada = 0;
      vagas.forEach((v, i) => { if (v.bot) trocarModelo(i, MODELOS_CARRO[Math.floor(Math.random() * MODELOS_CARRO.length)].id); });
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      guardarAnteriores(e);
      if (garagem.ativa) {
        garagem.espera++;
        vagas.forEach((v, i) => {
          if (v.bot) return;
          const en = entradas[i] ?? { direcao: null, a: false, b: false }, ant = antesEntrada[i];
          const dir = en.direcao ?? (en.eixoX !== undefined && Math.abs(en.eixoX) > 0.6 ? (en.eixoX > 0 ? "direita" : "esquerda") : null);
          if (!garagem.pronto[i] && dir !== ant.dir && (dir === "esquerda" || dir === "direita")) {
            const k = MODELOS_CARRO.findIndex(m => m.id === jogadores[i].modelo);
            trocarModelo(i, MODELOS_CARRO[(k + (dir === "direita" ? 1 : MODELOS_CARRO.length - 1)) % MODELOS_CARRO.length].id);
            som.clique();
          }
          if (en.a && !ant.a && !garagem.pronto[i]) { garagem.pronto[i] = true; som.moeda(); }
          else if (en.b && !ant.b && garagem.pronto[i]) garagem.pronto[i] = false;
          antesEntrada[i] = { dir, a: en.a, b: en.b };
        });
        if (garagem.pronto.every(Boolean) || garagem.espera > 30 * 60) { garagem.ativa = false; garagem.largada = 3 * 60; som.contagem(); }
        return null;
      }
      if (garagem.largada > 0) {
        garagem.largada--;
        if (garagem.largada > 0 && garagem.largada % 60 === 0) som.contagem();
        return null;
      }
      if (!e.terminado) { passoCaos(e, entradas); efeitosDoPasso(e); if (pendentes.length < 400) pendentes.push(...e.eventos); }
      return e.terminado ? { vencedor: e.vencedor, pontos: pontosCaos(e) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      tempo += dt;
      e.carros.forEach((c, i) => {
        const o = jogadores[i];
        let da = c.ang - o.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        const x = o.x + (c.x - o.x) * alfa, z = o.z + (c.z - o.z) * alfa, ang = o.ang + da * alfa;
        posicionar(o.g, c, x, z, ang);
        o.g.visible = true;
        const comemora = fase !== "jogando" && fase !== "contagem" && vencedor === i;
        o.piloto.visible = !c.fora && !garagem.ativa;
        o.piloto.position.set(x, 2.3 + (comemora ? Math.abs(Math.sin(tempo * 7)) * 0.5 : 0), z);
        if (c.derrapando && !c.fora) {
          let m = marcas[proximaMarca];
          if (!m) { m = new THREE.Mesh(geoMarca, matMarca); m.rotation.x = -Math.PI / 2; cena.add(m); marcas.push(m); }
          m.position.set(x - Math.cos(ang) * 1, 0.03, z - Math.sin(ang) * 1);
          proximaMarca = (proximaMarca + 1) % 400;
          if (Math.random() < 0.3) fumaca(x, z, "#d1d5db", 1, 1);
        }
      });
      for (const c of e.cidadaos) {
        let o = outros.get(c.id);
        if (!o) {
          const g = montarCarro(c.papel === "policia" ? matPolicia : matSucata, c.papel === "policia" ? "muscle" : "picape");
          const sirene = c.papel === "policia" ? [matAzul, matVermelho].map((m, k) => { const s = new THREE.Mesh(geoSirene, m); s.position.set(-0.3, 1.22, k ? -0.25 : 0.25); g.add(s); return s; }) : undefined;
          o = { g, sirene };
          outros.set(c.id, o);
        }
        posicionar(o.g, c, c.x, c.z, c.ang);
        if (o.sirene) { const liga = Math.sin(tempo * 12) > 0; o.sirene[0].visible = liga; o.sirene[1].visible = !liga; }
      }
      const livres = e.encomendas.filter(k => k.com === null);
      usar(marcadores.encomendas, livres.length, () => new THREE.Mesh(geoEncomenda, matEncomenda)).forEach((m, i) => { const k = livres[i]; if (k) { m.position.set(k.x, 1 + Math.sin(tempo * 3 + i) * 0.3, k.z); m.rotation.y = tempo; } });
      const levando = e.encomendas.filter(k => k.com !== null);
      usar(marcadores.destinos, levando.length, () => { const m = new THREE.Mesh(geoAnel, matDestino); m.rotation.x = Math.PI / 2; return m; }).forEach((m, i) => { const k = levando[i]; if (k) m.position.set(k.dx, 0.4, k.dz); });
      const proximos = new Set(e.carros.filter(c => c.posto < POSTOS).map(c => c.posto));
      usar(marcadores.postos, e.postos.length, () => new THREE.Mesh(geoAnel, matPosto)).forEach((m, i) => {
        const p = e.postos[i]; if (!p) return;
        m.position.set(p.x, 3, p.z); m.rotation.y = tempo;
      });
      // Câmeras de perseguição (na garagem, giram em volta do carro escolhido).
      for (const v of vistas) {
        const o = jogadores[v.i], c = e.carros[v.i];
        if (!o || !c) continue;
        v.tremor = Math.max(0, v.tremor - dt * 1.5);
        if (garagem.ativa) {
          const a = tempo * 0.6 + v.i;
          v.pos.set(o.g.position.x + Math.cos(a) * 6.5, 3.2, o.g.position.z + Math.sin(a) * 6.5);
          v.olhar.set(o.g.position.x, 1.6, o.g.position.z);
          v.camera.position.copy(v.pos);
        } else {
          v.pos.set(o.g.position.x - Math.cos(c.ang) * 9, 4.6, o.g.position.z - Math.sin(c.ang) * 9);
          if (!v.pronta) { v.camera.position.copy(v.pos); v.pronta = true; } else v.camera.position.lerp(v.pos, Math.min(1, dt * 5));
          v.olhar.set(o.g.position.x + Math.cos(c.ang) * 7, 1, o.g.position.z + Math.sin(c.ang) * 7);
        }
        v.camera.lookAt(v.olhar);
        if (v.tremor > 0) v.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * v.tremor, (Math.random() - 0.5) * v.tremor, 0));
      }
      if (temMapa || vistas.length === 0) {
        const ext = modo === "derby" ? RAIO_DERBY * 2.3 : TAMANHO + 10, alvo = modo === "derby" ? centro : { x: TAMANHO / 2, z: TAMANHO / 2 };
        const d = (ext / (2 * Math.tan((camera.fov * Math.PI) / 360) * Math.min(1, camera.aspect))) * 0.8;
        camera.position.set(alvo.x, d * 0.95, alvo.z + d * 0.2);
        camera.lookAt(alvo.x, 0, alvo.z + 1);
      }
      for (let k = fumacas.length - 1; k >= 0; k--) {
        const f = fumacas[k];
        f.t += dt; f.m.position.addScaledVector(f.v, dt); f.m.scale.setScalar(1 + f.t * 2);
        (f.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - f.t);
        if (f.t > 0.8) { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); fumacas.splice(k, 1); }
      }
      // Uma passada por tela: os postos e o piloto se ajustam ao dono de cada câmera.
      const altura = renderer.domElement.clientHeight;
      renderer.setScissorTest(vistas.length > 1 || temMapa);
      const desenharVista = (cam: THREE.PerspectiveCamera, r: { x: number; y: number; w: number; h: number }, dono: number) => {
        marcadores.postos.forEach((m, i) => {
          if (i >= e.postos.length) return;
          const alvo = dono >= 0 ? e.carros[dono].posto === i : proximos.has(i);
          m.material = alvo ? matPostoProx : matPosto;
          m.scale.setScalar(alvo ? 1.25 : 0.7);
          m.visible = dono >= 0 ? e.carros[dono].posto <= i : true;
        });
        jogadores.forEach(j => j.piloto.quaternion.copy(cam.quaternion));
        renderer.setViewport(r.x, altura - r.y - r.h, r.w, r.h);
        renderer.setScissor(r.x, altura - r.y - r.h, r.w, r.h);
        renderer.render(cena, cam);
      };
      if (vistas.length === 0) desenharVista(camera, { x: 0, y: 0, w: renderer.domElement.clientWidth, h: altura }, -1);
      vistas.forEach(v => desenharVista(v.camera, v.ret, v.i));
      if (temMapa) desenharVista(camera, retMapa, -1);
      renderer.setScissorTest(false);
      // Textos de cada tela.
      vistas.forEach((v, k) => {
        const d = rotulos[k], c = e.carros[v.i];
        (d.querySelector("[data-nome]") as HTMLElement).textContent = nomeDaVagaJogo(vagas, v.i);
        const info = d.querySelector("[data-info]") as HTMLElement;
        info.style.display = garagem.ativa ? "none" : "";
        info.textContent = garagem.ativa ? "" : modo === "corrida" ? (c.tempo !== null ? `🏁 ${Math.floor(c.tempo / 60)}s` : `Posto ${Math.min(POSTOS, c.posto + 1)}/${POSTOS}`) : modo === "derby" ? `🔧 ${Math.round(c.lataria)}%` : `${Math.round(c.pontos)} pts`;
        const g = d.querySelector("[data-garagem]") as HTMLElement;
        if (garagem.ativa && !vagas[v.i]?.bot) {
          const pronto = garagem.pronto[v.i];
          g.innerHTML = `<div style="font-weight:800;font-size:13px;letter-spacing:.12em;text-transform:uppercase;opacity:.8">Escolha seu carro</div><div style="font-weight:900;font-size:clamp(20px,4vw,40px);text-shadow:0 3px 0 #0008">${pronto ? "" : "◀ "}${nomeModelo(jogadores[v.i].modelo)}${pronto ? "" : " ▶"}</div><div style="font-weight:800;font-size:14px;padding:4px 12px;border-radius:999px;background:${pronto ? "#16a34a" : "rgba(2,6,23,.7)"}">${pronto ? "Pronto! B troca" : "← → troca · A confirma"}</div>`;
        } else g.innerHTML = "";
      });
      if (garagem.largada > 0) { largadaEl.style.display = "grid"; largadaEl.textContent = String(Math.ceil(garagem.largada / 60)); }
      else largadaEl.style.display = "none";
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      const solo = e.carros.length === 1;
      const restante = modo === "corrida" ? Math.floor(e.passo / 60) : Math.max(0, Math.ceil((e.meta - e.passo) / 60));
      return {
        tempo: restante,
        alerta: modo !== "corrida" && e.meta - e.passo < 20 * 60,
        jogadores: e.carros.map(c => ({
          vivo: !c.fora,
          texto: modo === "fuga" ? (c.fora ? "preso" : `${"⭐".repeat(e.estrelas)} · ${Math.round(c.pontos)} pts`)
            : modo === "entregas" ? `📦 ${c.entregas}${solo ? `/${ENTREGAS_SOLO}` : ""}${c.carga !== null ? " · levando" : ""} · ${Math.round(c.pontos)} pts`
            : modo === "derby" ? (c.fora ? "destruído" : `🔧 ${Math.round(c.lataria)}%`)
            : c.tempo !== null ? `🏁 ${Math.floor(c.tempo / 60)}s` : `posto ${c.posto + 1}/${POSTOS}`,
        })),
      };
    },
    redimensionar,
    quadro() { return estado ? serializar({ ...estado, eventos: [], extra: { garagem: { ...garagem }, modelos: jogadores.map(j => j.modelo) } }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const e = desserializar(s) as EstadoCaos | null;
      if (!e || !Array.isArray(e.carros) || !Array.isArray(e.predios)) return;
      const novaCidade = !estado || estado.predios.length !== e.predios.length || e.passo < estado.passo;
      guardarAnteriores(estado && !novaCidade ? estado : e);
      estado = e;
      // Garagem e carros escolhidos vêm junto com o estado (celulares espelhando a TV).
      const extra = (e as unknown as { extra?: { garagem?: typeof garagem; modelos?: ModeloCarro[] } }).extra;
      if (extra?.garagem) Object.assign(garagem, extra.garagem);
      extra?.modelos?.forEach((m, i) => { if (MODELOS_CARRO.some(x => x.id === m)) trocarModelo(i, m); });
      if (novaCidade) { montarCidade(e); outros.forEach(o => cena.remove(o.g)); outros.clear(); }
      e.eventos = eventos.map(x => desserializar(x)) as EventoCaos[];
      efeitosDoPasso(e);
    },
    destruir() {
      fumacas.forEach(f => (f.m.material as THREE.Material).dispose());
      descartaveis.forEach(d => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      camada.remove();
    },
  };
}
