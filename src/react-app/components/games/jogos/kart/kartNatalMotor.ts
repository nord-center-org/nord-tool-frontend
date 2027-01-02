import {AntecipacaoGiro} from "@/react-app/utils/games/antecipacaoGiro";
import { criarSlotNativo } from "../../comum/estadoSlotNativo";
import * as THREE from "three";
import type { Entrada } from "@/react-app/utils/games/bombas";
import { PISTAS_KART_IDS, chaoEm, pontoDoLooping, posicaoMovel, estadoGeiser, projetar, type PistaKart } from "@/react-app/utils/games/kartNatalPistas";
import { DESEMPENHO_KART, ITENS_KART, VOLTAS, escolherModeloKart, novaPartidaKart, classificacao, type EstadoKart, type EventoKart, type ItemKart, type ModoKart } from "@/react-app/utils/games/kartNatalEstado";
import { RAIO_EXPLOSAO, alturaMissil } from "@/react-app/utils/games/kartNatalItens";
import { passoKart, pontosKart } from "@/react-app/utils/games/kartNatalSimulacao";
import { desserializar, serializar } from "@/react-app/utils/games/espelho";
import type { FasePartida, GanchosMotor, MotorJogo, VagaJogo } from "../../comum/MolduraPartida";
import { som } from "../../audio/sintetizador";
import { CORES_JOGADORES } from "../../central/sprites";
import { criarTelaDividida, type ExtraTela } from "../../comum/telaDividida3d";
import { MODELOS_KART, criarFabricaKarts, type ModeloKart } from "./modelosKart";
import { PISTAS_KART, DESCRICAO_PISTA, miniaturaPista, texturaCaixa, PISTA_ALEATORIA, PISTA_ALEATORIA_COPA, sortearPista, miniaturaAleatoria, COR_ITEM, ICONE_ITEM, NOME_ITEM, COR_DRIFT, saida, vaiVem } from "./kartNatalTema";
import { criarCenarioKartNatal } from "./kartNatalCenario";
import { criarCacheApoioKart, type ApoioKart } from "./kartNatalApoio";
import { VERSAO_QUADRO_KART, quadroKartCompativel } from "./kartNatalEspelho";
export function criarMotorKart(caixa: HTMLDivElement, vagas: VagaJogo[], modo: ModoKart, pistaPedida: string, ganchos: GanchosMotor): MotorJogo {
  const sorteada = pistaPedida === PISTA_ALEATORIA || pistaPedida === PISTA_ALEATORIA_COPA || !PISTAS_KART_IDS.includes(pistaPedida as PistaKart);
  const naCopa = pistaPedida === PISTA_ALEATORIA_COPA;
  const pistaInicial: PistaKart = sorteada ? sortearPista() : pistaPedida as PistaKart;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute("aria-label", "Pista do Nord Kart");
  caixa.appendChild(renderer.domElement);
  const avisoVersao = document.createElement("div");
  avisoVersao.setAttribute("role","status"); avisoVersao.setAttribute("aria-live","polite");
  avisoVersao.style.cssText = "position:absolute;inset:0;z-index:20;background:#111d;display:none;align-items:center;justify-content:center;text-align:center;padding:24px;color:#fff;font:700 15px system-ui";
  avisoVersao.textContent = "Esta partida usa outra versão do Kart. Peça ao anfitrião para atualizar o NordTool e iniciar uma nova partida.";
  caixa.appendChild(avisoVersao);
  const cena = new THREE.Scene();
  const descartaveis: { dispose(): void }[] = [];
  const guardar = <T extends { dispose(): void }>(x: T) => { descartaveis.push(x); return x; };

  const cenario = criarCenarioKartNatal(cena, modo, pistaInicial, guardar);
  const { montarCenario } = cenario;

  // ------------------------------------------------------------ itens
  const geoCaixa = guardar(new THREE.BoxGeometry(1.2, 1.2, 1.2));
  const texCaixa = guardar(texturaCaixa(false)), texFalsa = guardar(texturaCaixa(true));
  const matCaixa = guardar(new THREE.MeshStandardMaterial({ map: texCaixa, emissiveMap: texCaixa, emissive: "#ffffff", emissiveIntensity: 0.45, transparent: true, opacity: 0.82, roughness: 0.15, metalness: 0.2 }));
  const matFalsa = guardar(new THREE.MeshStandardMaterial({ map: texFalsa, emissiveMap: texFalsa, emissive: "#ffffff", emissiveIntensity: 0.35, transparent: true, opacity: 0.88, roughness: 0.2 }));
  const geoNucleo = guardar(new THREE.IcosahedronGeometry(0.32, 0)), matNucleo = guardar(new THREE.MeshBasicMaterial({ color: "#fffbeb" }));
  const geoAnel = guardar(new THREE.TorusGeometry(0.95, 0.07, 6, 28)), matAnel = guardar(new THREE.MeshBasicMaterial({ color: "#fde68a", transparent: true, opacity: 0.7 }));
  /** Caixa de item: cubo de cristal com "?", núcleo brilhante dentro e anel girando no chão. */
  const novaCaixa = (falsa: boolean) => {
    const g = new THREE.Group();
    const cubo = new THREE.Mesh(geoCaixa, falsa ? matFalsa : matCaixa); g.add(cubo);
    if (!falsa) { g.add(new THREE.Mesh(geoNucleo, matNucleo)); const anel = new THREE.Mesh(geoAnel, matAnel); anel.rotation.x = Math.PI / 2; anel.position.y = -1.0; anel.name = "anel"; g.add(anel); }
    cena.add(g);
    return g;
  };
  let caixas: THREE.Group[] = [];
  let apoioCaixas: ApoioKart[] = [];
  let caixaViva: boolean[] = [];
  // Míssil: corpo, ponta, aletas e chama.
  const matMissil = guardar(new THREE.MeshStandardMaterial({ color: "#ef4444", emissive: "#7f1d1d", emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.3 }));
  const matPonta = guardar(new THREE.MeshStandardMaterial({ color: "#f8fafc", metalness: 0.6, roughness: 0.2 }));
  const matChamaM = guardar(new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.85 }));
  const geoCorpoM = guardar(new THREE.CylinderGeometry(0.22, 0.22, 1.0, 10)), geoPontaM = guardar(new THREE.ConeGeometry(0.22, 0.45, 10)), geoAleta = guardar(new THREE.BoxGeometry(0.3, 0.04, 0.5));
  const geoChamaM = guardar(new THREE.ConeGeometry(0.18, 0.6, 8));
  const novoMissil = () => {
    const g = new THREE.Group();
    const corpo = new THREE.Mesh(geoCorpoM, matMissil); corpo.rotation.z = -Math.PI / 2; g.add(corpo);
    const ponta = new THREE.Mesh(geoPontaM, matPonta); ponta.rotation.z = -Math.PI / 2; ponta.position.x = 0.72; g.add(ponta);
    for (let k = 0; k < 4; k++) { const a = new THREE.Mesh(geoAleta, matMissil); a.position.x = -0.42; a.rotation.x = (k * Math.PI) / 2; a.translateZ(0.25); g.add(a); }
    const chama = new THREE.Mesh(geoChamaM, matChamaM); chama.rotation.z = Math.PI / 2; chama.position.x = -0.8; g.add(chama);
    cena.add(g);
    return g;
  };
  // Bomba: esfera escura com faixa e pavio aceso que pisca mais rápido perto de explodir.
  const geoBomba = guardar(new THREE.SphereGeometry(0.55, 18, 14)), matBomba = guardar(new THREE.MeshStandardMaterial({ color: "#1e1b4b", roughness: 0.35, metalness: 0.4 }));
  const geoFaixaB = guardar(new THREE.TorusGeometry(0.55, 0.07, 6, 24)), matFaixaB = guardar(new THREE.MeshStandardMaterial({ color: "#a855f7", emissive: "#a855f7", emissiveIntensity: 0.6 }));
  const geoPavio = guardar(new THREE.SphereGeometry(0.16, 8, 6)), matPavio = guardar(new THREE.MeshBasicMaterial({ color: "#fde047" }));
  const novaBomba = () => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geoBomba, matBomba));
    const f = new THREE.Mesh(geoFaixaB, matFaixaB); f.rotation.x = Math.PI / 2; g.add(f);
    const p = new THREE.Mesh(geoPavio, matPavio); p.position.y = 0.66; p.name = "pavio"; g.add(p);
    cena.add(g);
    return g;
  };
  // Explosões: esfera que cresce e some; aura do fantasma.
  const geoExplosao = guardar(new THREE.SphereGeometry(1, 20, 14));
  const explosoes: { m: THREE.Mesh; t: number; raio: number }[] = [];
  const explosao = (x: number, y: number, z: number, raio: number) => {
    const m = new THREE.Mesh(geoExplosao, new THREE.MeshBasicMaterial({ color: "#fb923c", transparent: true, opacity: 0.9, depthWrite: false }));
    m.position.set(x, y + 0.5, z); cena.add(m); explosoes.push({ m, t: 0, raio });
  };
  const matAura = guardar(new THREE.MeshBasicMaterial({ color: "#e0e7ff", transparent: true, opacity: 0.18, depthWrite: false }));
  // Clarão do raio na tela.
  const clarao = document.createElement("div");
  clarao.style.cssText = "position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle,#fffbeb,#facc15aa 60%,transparent);opacity:0;transition:opacity .45s";
  caixa.appendChild(clarao);
  /** Roleta do quadro de poder: até quando ela gira, por jogador. */
  const roleta: number[] = vagas.map(() => 0);
  const geoOleo = guardar(new THREE.CircleGeometry(1.2, 20)), matOleo = guardar(new THREE.MeshBasicMaterial({ color: "#0a0a0a", transparent: true, opacity: 0.8 }));
  const geoBalao = guardar(new THREE.SphereGeometry(0.45, 14, 10));
  const geoAlvo = guardar(new THREE.SphereGeometry(0.8, 16, 12)), matAlvo = guardar(new THREE.MeshStandardMaterial({ color: "#fde047", emissive: "#ca8a04", emissiveIntensity: 0.4 }));
  const geoSombra = guardar(new THREE.CircleGeometry(1.3, 16)), matSombra = guardar(new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.38, depthWrite: false }));
  const reserva = { misseis: [] as THREE.Object3D[], oleos: [] as THREE.Object3D[], alvos: [] as THREE.Object3D[], bombas: [] as THREE.Object3D[], falsas: [] as THREE.Object3D[] };
  const usar = <T extends THREE.Object3D>(lista: T[], n: number, criar: () => T) => {
    while (lista.length < n) { const m = criar(); if (!m.parent) cena.add(m); lista.push(m); }
    lista.forEach((m, i) => { m.visible = i < n; });
    return lista;
  };
  const cacheApoio = criarCacheApoioKart(), eixoZ = new THREE.Vector3(0, 0, 1), normalApoio = new THREE.Vector3();
  const apoioEm = (x:number,z:number) => cacheApoio(modo === "gp" ? cenario.P : null,x,z);
  const orientarSolo = (o:THREE.Object3D,a:ApoioKart) => o.quaternion.setFromUnitVectors(eixoZ,normalApoio.set(a.nx,a.ny,a.nz));
  const montarCaixas = (e: EstadoKart) => {
    caixas.forEach(c => cena.remove(c));
    caixas = e.caixas.map(() => novaCaixa(false));
    apoioCaixas = e.caixas.map(c => apoioEm(c.x, c.z));
    caixaViva = e.caixas.map(() => true);
  };

  // ------------------------------------------------------------ karts e pilotos 3D
  const fabrica = criarFabricaKarts(guardar);
  const geoEscudo = guardar(new THREE.SphereGeometry(1.8, 16, 12)), matEscudo = guardar(new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.25, depthWrite: false }));
  const geoFaisca = guardar(new THREE.BoxGeometry(0.16, 0.16, 0.16));
  let estado: EstadoKart | null = null;
  const karts = vagas.map((_v, i) => {
    const cor = CORES_JOGADORES[i % 8];
    const pintura = guardar(new THREE.MeshStandardMaterial({ color: cor, roughness: 0.28, metalness: 0.45 }));
    const detalhe = guardar(new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).offsetHSL(0, 0, -0.22), roughness: 0.4, metalness: 0.3 }));
    const g = new THREE.Group();
    g.rotation.order = "YZX";
    const modelo = fabrica.montar(MODELOS_KART[i % MODELOS_KART.length].id, pintura, detalhe);
    g.add(modelo.g);
    const escudo = new THREE.Mesh(geoEscudo, matEscudo); escudo.position.y = 0.8; g.add(escudo);
    const aura = new THREE.Mesh(geoEscudo, matAura); aura.position.y = 0.8; aura.scale.setScalar(1.15); g.add(aura);
    const baloes = [0, 1, 2].map(k => { const b = new THREE.Mesh(geoBalao, guardar(new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 0.25 }))); b.position.set(-1.0, 2.2 + k * 0.15, (k - 1) * 0.55); g.add(b); return b; });
    const sombra = new THREE.Mesh(geoSombra, matSombra); sombra.rotation.x = -Math.PI / 2;
    cena.add(g, sombra);
    return { g, modelo, pintura, detalhe, escudo, aura, baloes, sombra, escala: 1, x: 0, z: 0, y: 0, ang: 0, trilho: -1, giroAte: 0, giroIni: 0, giroDur: 1, truqueIni: -1, eraTruque: false };
  });
  const trocarKart = (i: number, id: string) => {
    const k = karts[i];
    if (!k) return;
    k.g.remove(k.modelo.g);
    k.modelo = fabrica.montar(id as ModeloKart, k.pintura, k.detalhe);
    k.g.add(k.modelo.g);
    if (estado) escolherModeloKart(estado, i, id);
  };
  const barra = (rotulo: string, v: number) => `<div style="display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;justify-content:center"><span style="width:70px;text-align:right;opacity:.85">${rotulo}</span><span style="width:90px;height:7px;border-radius:9px;background:rgba(255,255,255,.18);overflow:hidden"><span style="display:block;height:100%;width:${Math.round(((v - 0.82) / 0.4) * 100)}%;background:#facc15"></span></span></div>`;
  const tela = criarTelaDividida({
    caixa, renderer, vagas, opcoes: MODELOS_KART, titulo: "Escolha seu kart", fov: 64, aoEscolher: trocarKart,
    // Quem não entrou na garagem corre como bot.
    aoLargar: participa => { if (estado) participa.forEach((p, i) => { const k = estado!.karts[i]; if (k && !p && !k.bot) k.bot = "medio"; }); },
    ficha: id => { const d = DESEMPENHO_KART[id as ModeloKart]; return d ? `<div style="margin:6px 0;display:grid;gap:3px">${barra("Velocidade", d.velocidade)}${barra("Aceleração", d.aceleracao)}${barra("Curva", d.curva)}</div>` : ""; },
    cenario: modo === "gp" && !naCopa ? {
      opcoes: [{ id: PISTA_ALEATORIA, nome: "Aleatória", descricao: "Sorteia uma das 8 pistas", cor: "#a855f7" },
        ...PISTAS_KART_IDS.map(id => ({ id, nome: PISTAS_KART[id].nome, descricao: DESCRICAO_PISTA[id], cor: PISTAS_KART[id].barreira[0] }))],
      atual: sorteada ? PISTA_ALEATORIA : pistaInicial, titulo: "Escolha a pista",
      aoEscolher: id => trocarPista(id === PISTA_ALEATORIA ? sortearPista() : id as PistaKart),
      miniatura: id => id === PISTA_ALEATORIA ? miniaturaAleatoria() : miniaturaPista(id as PistaKart),
    } : undefined,
  });

  const faiscas: { m: THREE.Mesh; v: THREE.Vector3; t: number }[] = [];
  const faisca = (x: number, y: number, z: number, cor: string, n: number, forca: number) => {
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(geoFaisca, new THREE.MeshBasicMaterial({ color: cor }));
      m.position.set(x, y + 0.5, z); cena.add(m);
      faiscas.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * forca, Math.random() * forca, (Math.random() - 0.5) * forca), t: 0 });
    }
  };

  let pendentes: unknown[] = [];
  let tempo = 0;

  function efeitosDoPasso(e: EstadoKart) {
    for (const ev of e.eventos as EventoKart[]) {
      const humano = "jogador" in ev && !vagas[ev.jogador]?.bot;
      const k = "jogador" in ev ? e.karts[ev.jogador] : null;
      const tremer = (forca: number) => { const v = tela.vistas.find(x => "jogador" in ev && x.i === ev.jogador); if (v) v.tremor = forca; };
      if (ev.tipo === "caixa") { som.moeda(); roleta[ev.jogador] = tempo + 0.9; if (humano) ganchos.vibrarLocal(ev.jogador, 30); }
      else if (ev.tipo === "explosao") { som.explosao(1.2); explosao(ev.x, ev.y, ev.z, RAIO_EXPLOSAO); faisca(ev.x, ev.y, ev.z, "#fb923c", 22, 9); faisca(ev.x, ev.y, ev.z, "#fde047", 12, 7); }
      else if (ev.tipo === "raio") { som.explosao(0.8); clarao.style.transition = "none"; clarao.style.opacity = "0.85"; requestAnimationFrame(() => { clarao.style.transition = "opacity .45s"; clarao.style.opacity = "0"; }); }
      else if (ev.tipo === "falsa") som.bloco();
      else if (ev.tipo === "usou") { if (ev.item === "fantasma") som.escudo(); else if (ev.item === "turbo" || ev.item === "turboTriplo") som.powerup(); else som.arremesso(); }
      else if (ev.tipo === "turbo" && k) { som.powerup(); faisca(k.x, k.y, k.z, COR_DRIFT[ev.nivel], 12, 5); }
      else if (ev.tipo === "faixa" && k) { if (humano) som.powerup(); faisca(k.x, k.y, k.z, "#67e8f9", 10, 4); }
      else if (ev.tipo === "salto") { if (humano) som.arremesso(); }
      else if (ev.tipo === "truque" && k) { if (humano) som.clique(); faisca(k.x, k.y + 1, k.z, "#fde047", 10, 4); }
      else if (ev.tipo === "pouso" && k) { if (ev.truque) { som.powerup(); faisca(k.x, k.y, k.z, "#fde047", 14, 5); } else if (humano) som.bloco(); }
      else if (ev.tipo === "caiu") { if (humano) { som.morte(); ganchos.vibrarLocal(ev.jogador, 200); } }
      else if (ev.tipo === "looping") { if (humano) som.powerup(); }
      else if (ev.tipo === "giro") { som.explosao(1); faisca(ev.x, k?.y ?? 0, ev.z, "#fb923c", 14, 6); if (humano) ganchos.vibrarLocal(ev.jogador, 150); tremer(0.5); }
      else if (ev.tipo === "escudo") som.escudo();
      else if (ev.tipo === "balao") { som.chute(); faisca(ev.x, 0, ev.z, CORES_JOGADORES[ev.jogador % 8], 16, 7); }
      else if (ev.tipo === "fora") { som.morte(); ganchos.morte(ev.jogador); }
      else if (ev.tipo === "alvo") { som.moeda(); faisca(ev.x, 0, ev.z, "#fde047", 16, 7); }
      else if (ev.tipo === "volta") { if (humano) som.contagem(ev.volta >= VOLTAS); }
      else if (ev.tipo === "chegou") { if (humano) som.vitoria(); }
      else if (ev.tipo === "batida") { if (Math.random() < 0.3) som.bloco(); }
    }
  }

  const antecipacao = new AntecipacaoGiro(), privada=vagas.findIndex(v=>v.privada);
  const guardarAnteriores = (e: EstadoKart) => e.karts.forEach((k, i) => { if (karts[i]) Object.assign(karts[i], { x: k.x, z: k.z, y: k.y ?? 0, ang: k.ang, trilho: k.trilho ?? -1 }); });
  const novaPartida = (id: PistaKart) => {
    antecipacao.zerar();
    estado = novaPartidaKart({ modo, pista: id, semente: (Math.random() * 1e9) | 0, jogadores: vagas.map(v => ({ bot: v.bot })) });
    tela.escolhas.forEach((m, i) => escolherModeloKart(estado!, i, m));
    guardarAnteriores(estado);
    montarCaixas(estado);
  };
  /** P1 trocou a pista na garagem: refaz o cenário e o grid. */
  function trocarPista(id: PistaKart) {
    if (modo !== "gp") return;
    if (cenario.pistaMontada !== id) montarCenario(id);
    if (estado && estado.pista !== id) novaPartida(id);
  }

  /** Quadro do poder no canto da tela: roleta ao pegar a caixa, depois o ícone, o nome e as cargas. */
  function quadroDoPoder(e: EstadoKart, i: number) {
    const k = e.karts[i];
    const girando = tempo < roleta[i];
    const it: ItemKart | null = girando ? ITENS_KART[Math.floor(tempo * 14) % ITENS_KART.length] : k.item;
    const cor = it ? COR_ITEM[it] : "#475569";
    const icone = it ? ICONE_ITEM[it] : "";
    const cargas = !girando && it === "turboTriplo" ? (k.cargas > 0 ? k.cargas : 3) : 0;
    const selo = cargas ? `<span style="position:absolute;right:-6px;bottom:-6px;font-weight:900;font-size:13px;padding:1px 7px;border-radius:999px;background:#0f172a;border:2px solid ${cor}">×${cargas}</span>` : "";
    const nome = it && !girando ? `<div style="margin-top:4px;font-weight:900;font-size:11px;letter-spacing:.06em;text-transform:uppercase;text-shadow:0 2px 0 #0009">${NOME_ITEM[it]}</div><div style="font-size:10px;opacity:.75">B usa</div>` : "";
    return `<div style="display:flex;flex-direction:column;align-items:center"><div style="position:relative;width:62px;height:62px;border-radius:16px;display:grid;place-items:center;font-size:34px;background:radial-gradient(circle at 35% 30%,${cor}55,rgba(2,6,23,.85) 70%);border:3px solid ${cor};box-shadow:${it ? `0 0 16px ${cor}88` : "none"};opacity:${it || girando ? 1 : 0.55}">${icone}${selo}</div>${nome}</div>`;
  }

  function redimensionar() { tela.redimensionar(); }
  redimensionar();
  const frente = new THREE.Vector3(), tremorV = new THREE.Vector3();
  montarCenario(pistaInicial);

  return {
    // A geometria de cinco pistas foi corrigida: slots natal-v1 ficam guardados, sem restaurar posições incompatíveis.
    slot: criarSlotNativo("kart", [modo, pistaPedida, "natal-v2"], vagas,
      () => ({ estado, tempo, extra: tela.extra() }),
      novo => {
        antecipacao.zerar();estado = novo.estado; tempo = novo.tempo; pendentes = [];
        tela.aplicarExtra(novo.extra);
        if (estado) {
          if (modo === "gp" && cenario.pistaMontada !== estado.pista) montarCenario(estado.pista);
          guardarAnteriores(estado);
          montarCaixas(estado);
        }
      }),
    start(indice: number) { return tela.entrar(indice); },
    iniciarRodada() {
      avisoVersao.style.display = "none";
      pendentes = [];
      faiscas.splice(0).forEach(f => { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); });
      explosoes.splice(0).forEach(x => { cena.remove(x.m); (x.m.material as THREE.Material).dispose(); });
      roleta.fill(0);
      tela.iniciar();
      novaPartida(cenario.pistaAtual);
    },
    passo(entradas: Entrada[]) {
      const e = estado;
      if (!e) return null;
      guardarAnteriores(e);
      if (tela.passo(entradas)) return null;
      if (!e.terminado) { passoKart(e, entradas); efeitosDoPasso(e); if (pendentes.length < 400) pendentes.push(...e.eventos); }
      return e.terminado ? { vencedor: e.vencedor, pontos: pontosKart(e) } : null;
    },
    desenhar(alfa: number, dt: number, fase: FasePartida, vencedor: number | null) {
      const e = estado;
      if (!e) return;
      if (modo === "gp" && cenario.pistaMontada !== e.pista) { montarCenario(e.pista); montarCaixas(e); }
      tempo += dt;
      cenario.faixas.forEach(t => { t.offset.y = -tempo * 2.5; });
      cenario.bandeiras.forEach((b, k) => { b.rotation.x = Math.sin(tempo * 3 + k) * 0.15; });
      if (cenario.liquido) cenario.liquido.position.y = -1.6 + Math.sin(tempo * 0.8) * 0.08;
      if (modo === "gp") {
        const passo = e.passo + alfa;
        for (const mv of cenario.moveis) {
          const q = posicaoMovel(cenario.P, mv.a, passo), qa = posicaoMovel(cenario.P, mv.a, passo - 1);
          const i = mv.a.idx, chaoY = cenario.P.alturas[i];
          mv.obj.position.set(q.x, chaoY + (mv.gira === 2 ? Math.sin(tempo * 1.5 + i) * 0.4 : 0), q.z);
          const vx = q.x - qa.x, vz = q.z - qa.z, vel = Math.hypot(vx, vz);
          if (vel > 1e-4) mv.obj.rotation.y = -Math.atan2(vz, vx);
          if (mv.gira === 1) mv.obj.children[0].rotation.z -= vel / Math.max(0.5, mv.a.raio);
          if (mv.gira === 2) mv.obj.children[0].rotation.set(tempo * 0.7, tempo * 0.5, 0);
        }
        for (const g of cenario.geiseres) {
          const est = estadoGeiser(g.a, e.passo);
          const altura = est === 2 ? 6 + Math.sin(tempo * 20) * 0.4 : 0.01;
          g.coluna.visible = est === 2;
          g.coluna.scale.set(1, altura, 1); g.coluna.position.y = g.y + altura / 2;
          g.bolhas.visible = est >= 1;
          const pulso = est === 1 ? 0.5 + Math.abs(Math.sin(tempo * 12)) * 0.5 : 1.2;
          g.bolhas.scale.set(pulso, pulso * 0.5, pulso);
          if (est === 2 && Math.random() < 0.5) faisca(g.x, g.y + altura, g.z, "#ffffff", 1, 3);
        }
        cenario.brilhos.forEach((b, k) => { b.emissiveIntensity = 1.1 + Math.sin(tempo * 3 + k) * 0.5; });
      }
      if (caixas.length !== e.caixas.length) montarCaixas(e);
      e.caixas.forEach((c, i) => {
        const g = caixas[i], viva = e.passo >= c.voltaEm, a = apoioCaixas[i], y = a.y + 1.25;
        // Pegou: estouro colorido; volta crescendo do nada.
        if (a.valido && caixaViva[i] && !viva) ["#f472b6", "#facc15", "#4ade80", "#38bdf8"].forEach(cor => faisca(a.x, y - 0.5, a.z, cor, 5, 6));
        caixaViva[i] = viva;
        const cresce = viva ? Math.min(1, (e.passo - c.voltaEm) / 25) : 0;
        g.visible = a.valido && cresce > 0;
        g.scale.setScalar(saida(cresce) * (1 + Math.sin(tempo * 4 + i) * 0.04));
        g.position.set(a.x, y + Math.sin(tempo * 2.5 + i) * 0.18, a.z);
        g.children[0].rotation.set(tempo * 0.7 + i, tempo * 1.1, 0.4);
        g.children[1]?.rotation.set(tempo * 2, tempo * 3, 0);
        const anel = g.getObjectByName("anel"); if (anel) { orientarSolo(anel,a); anel.rotateZ(tempo*2); anel.position.y = -1.0 - Math.sin(tempo * 2.5 + i) * 0.18; }
      });
      usar(reserva.misseis, e.misseis.length, novoMissil).forEach((m, i) => {
        const s = e.misseis[i]; if (!s) return;
        m.position.set(s.x, alturaMissil(e, s) + 0.7, s.z); m.rotation.set(Math.sin(tempo * 12) * 0.3, -s.ang, 0);
        if (Math.random() < 0.5) faisca(s.x - Math.cos(s.ang) * 0.9, alturaMissil(e, s) + 0.3, s.z - Math.sin(s.ang) * 0.9, "#fdba74", 1, 1);
      });
      usar(reserva.bombas, e.bombas.length, novaBomba).forEach((m, i) => {
        const b = e.bombas[i]; if (!b) return;
        m.position.set(b.x, b.y + 0.55, b.z); m.rotation.set(tempo * 5, 0, tempo * 3);
        const p = m.getObjectByName("pavio"); if (p) p.visible = b.pavio < 0 || Math.sin(tempo * (b.pavio < 15 ? 40 : 18)) > 0;
      });
      usar(reserva.falsas, e.falsas.length, () => novaCaixa(true)).forEach((m, i) => {
        const f = e.falsas[i]; if (!f) return;
        const a = apoioEm(f.x,f.z); m.visible=a.valido; m.position.set(a.x, a.y + 1.25 + Math.sin(tempo * 2.5 + i) * 0.18, a.z); m.children[0].rotation.set(tempo * 0.7, tempo * 1.1, 0.4);
      });
      for (let k = explosoes.length - 1; k >= 0; k--) {
        const x = explosoes[k]; x.t += dt;
        const t = x.t / 0.45, mat = x.m.material as THREE.MeshBasicMaterial;
        x.m.scale.setScalar(x.raio * saida(t)); mat.opacity = 0.9 * (1 - t); mat.color.setHSL(0.08 - t * 0.06, 1, 0.55 + 0.2 * (1 - t));
        if (t >= 1) { cena.remove(x.m); mat.dispose(); explosoes.splice(k, 1); }
      }
      usar(reserva.oleos, e.oleos.length, () => new THREE.Mesh(geoOleo, matOleo)).forEach((m, i) => { const o = e.oleos[i]; if (o) { const a=apoioEm(o.x,o.z); m.visible=a.valido; m.position.set(a.x+a.nx*0.1,a.y+0.05+a.ny*0.1,a.z+a.nz*0.1); orientarSolo(m,a); } });
      usar(reserva.alvos, e.alvos.length, () => new THREE.Mesh(geoAlvo, matAlvo)).forEach((m, i) => { const a = e.alvos[i]; if (a) m.position.set(a.x, 1.4 + Math.sin(tempo * 2 + i) * 0.3, a.z); });

      e.karts.forEach((k, i) => {
        const o = karts[i];
        const visivel = !k.fora;
        o.g.visible = o.sombra.visible = visivel;
        if (!visivel) {if(i===privada){antecipacao.zerar();renderer.domElement.dataset.giroVisual="0";}return;}
        let da = k.ang - o.ang; da = Math.atan2(Math.sin(da), Math.cos(da));
        const noTrilho = (k.trilho ?? -1) >= 0;
        const interp = (o.trilho >= 0) === noTrilho ? alfa : 1;
        let x = o.x + (k.x - o.x) * interp, z = o.z + (k.z - o.z) * interp, y = o.y + ((k.y ?? 0) - o.y) * interp;
        const adiantado=i===privada?antecipacao.atualizar(ganchos.direcaoVisual?.(),dt,.042,fase==="jogando"&&avisoVersao.style.display!=="flex"&&!e.terminado&&!tela.naGaragem&&!tela.naLargada&&!ganchos.acessibilidade?.().movimento&&(ganchos.entradaAtiva?.()??true)&&!noTrilho&&!k.noAr&&k.giroAte<=e.passo&&!k.fora&&k.caiuAte<=e.passo&&Math.abs(k.drift)<.01):0;
        const ang = o.ang + da * interp+adiantado;
        if(i===privada)renderer.domElement.dataset.giroVisual=String(adiantado);
        let inclinacao = 0, rolagem = 0;
        if (modo === "gp") {
          if (noTrilho) inclinacao = Math.PI * 2 * (o.trilho >= 0 ? o.trilho + (k.trilho - o.trilho) * alfa : k.trilho);
          else {
            if (k.noAr) inclinacao = Math.max(-0.5, Math.min(0.5, Math.atan2(k.vy, Math.max(0.05, k.vel)) * 0.7));
            else inclinacao = Math.atan2(cenario.P.alturas[(k.idx + 2) % cenario.N] - cenario.P.alturas[(k.idx - 2 + cenario.N) % cenario.N], 4);
            const pr = projetar(cenario.P, k.idx, x, z, y);
            x = pr.x; y = pr.y; z = pr.z; rolagem = pr.rolagem;
          }
        }
        // Giro de 360° quando atingido: uma volta só, que desacelera, e o kart termina olhando para a frente.
        if (k.giroAte > e.passo && o.giroAte !== k.giroAte) { o.giroAte = k.giroAte; o.giroIni = tempo; o.giroDur = Math.max(0.6, (k.giroAte - e.passo) / 60); }
        const giro = o.giroAte > 0 && tempo - o.giroIni < o.giroDur ? saida((tempo - o.giroIni) / o.giroDur) * Math.PI * 2 : 0;
        // Manobra no ar: um parafuso completo.
        if (k.truque && !o.eraTruque) o.truqueIni = tempo;
        o.eraTruque = !!k.truque;
        const parafuso = o.truqueIni >= 0 && tempo - o.truqueIni < 0.5 ? vaiVem((tempo - o.truqueIni) / 0.5) * Math.PI * 2 : 0;
        const comemora = fase !== "jogando" && fase !== "contagem" && vencedor === i;
        o.g.position.set(x, y + (comemora ? Math.abs(Math.sin(tempo * 6)) * 0.35 : 0), z);
        o.g.rotation.set(-rolagem + parafuso + (k.caiuAte > 0 ? tempo * 4 : 0), -ang - giro + k.drift * 0.3, inclinacao);
        o.escudo.visible = e.passo < k.escudoAte;
        const fantasma = e.passo < (k.fantasmaAte ?? 0);
        o.aura.visible = fantasma;
        o.modelo.g.visible = !fantasma || Math.sin(tempo * 30) > -0.3;
        o.escala += ((e.passo < (k.encolhidoAte ?? 0) ? 0.6 : 1) - o.escala) * Math.min(1, dt * 8);
        o.g.scale.setScalar(o.escala);
        o.modelo.chamas.forEach(c => { c.visible = e.passo < k.turboAte; c.scale.y = 0.4 + Math.random() * 0.5; });
        o.modelo.capacete.rotation.y = k.drift * -0.25;
        o.baloes.forEach((b, j) => { b.visible = e.modo === "baloes" && j < k.baloes; b.position.y = 2.2 + j * 0.15 + Math.sin(tempo * 3 + j + i) * 0.1; });
        const chao = modo === "gp" ? chaoEm(cenario.P, k.idx, k.x, k.z) : 0;
        const chaoTela = modo === "gp" ? projetar(cenario.P, k.idx, x, z, chao).y : 0;
        o.sombra.visible = chao > -50 && !noTrilho && k.caiuAte === 0;
        o.sombra.position.set(x, chaoTela + 0.13, z);
        o.sombra.scale.setScalar(Math.max(0.4, 1 - Math.max(0, y - chaoTela) * 0.08));
        frente.set(Math.cos(ang), 0, Math.sin(ang));
        if (k.drift !== 0 && Math.random() < 0.6) {
          const nivel = k.carga >= 150 ? 3 : k.carga >= 90 ? 2 : k.carga >= 40 ? 1 : 0;
          faisca(x - frente.x * 1.1 + frente.z * 0.7 * k.drift, y - 0.3, z - frente.z * 1.1 - frente.x * 0.7 * k.drift, COR_DRIFT[nivel], 1, 2);
        }
        if (e.passo < k.turboAte && Math.random() < 0.6) faisca(x - frente.x * 1.5, y, z - frente.z * 1.5, "#f97316", 1, 1.5);
      });

      // Câmeras: rumo e altura suavizados; no fosso usa a borda da rampa (não mergulha no buraco); no looping, entra e
      // sai devagar da vista lateral; garagem gira em volta do kart. O tremor só entra na hora de desenhar.
      for (const v of tela.vistas) {
        const o = karts[v.i], k = e.karts[v.i];
        if (!o || !k) continue;
        v.tremor = Math.max(0, v.tremor - dt * 2.5);
        const gp = o.g.position;
        const vv = v as typeof v & { loopEm?: number };
        if (tela.naGaragem) {
          const a = tempo * 0.5 + v.i;
          v.base.set(gp.x + Math.cos(a) * 4.6, gp.y + 1.7, gp.z + Math.sin(a) * 4.6);
          v.olharSuave.set(gp.x, gp.y + 0.7, gp.z);
          v.pronta = false;
        } else {
          const noLoop = modo === "gp" && (k.trilho ?? -1) >= 0 && !!cenario.P.looping;
          if (noLoop) vv.loopEm = tempo;
          const transicao = vv.loopEm !== undefined && tempo - vv.loopEm < 1.6;
          if (!v.pronta) v.rumo = k.ang;
          else { const d = Math.atan2(Math.sin(k.ang - v.rumo), Math.cos(k.ang - v.rumo)); v.rumo += d * Math.min(1, dt * (noLoop ? 1.5 : 5)); }
          let ref = 0;
          if (modo === "gp") {
            const chao = chaoEm(cenario.P, k.idx, k.x, k.z);
            const chaoReal = chao < -50 ? (cenario.P.rampa?.base ?? 0) : projetar(cenario.P, k.idx, gp.x, gp.z, chao).y;
            ref = k.caiuAte > 0 ? (cenario.P.rampa?.base ?? 0) : Math.max(chaoReal, Math.min(gp.y, chaoReal + 3));
          }
          if (noLoop) {
            const L = cenario.P.looping!, q = pontoDoLooping(cenario.P, 0.5), t0 = cenario.P.tangentes[L.ini];
            v.pos.set(q.x - Math.sin(t0) * 24, L.base + L.raio * 0.9, q.z + Math.cos(t0) * 24);
            v.olhar.copy(gp);
          } else {
            v.pos.set(gp.x - Math.cos(v.rumo) * 9.5, ref + 4.0, gp.z - Math.sin(v.rumo) * 9.5);
            v.olhar.set(gp.x + Math.cos(v.rumo) * 8, ref + 1.3, gp.z + Math.sin(v.rumo) * 8);
          }
          if (!v.pronta) { v.base.copy(v.pos); v.olharSuave.copy(v.olhar); v.pronta = true; }
          else {
            const vel = noLoop ? 1.6 : transicao ? 2.2 : 8;
            v.base.lerp(v.pos, Math.min(1, dt * vel));
            v.olharSuave.lerp(v.olhar, Math.min(1, dt * (noLoop || transicao ? 4 : 10)));
          }
        }
        v.camera.position.copy(v.base);
        if (v.tremor > 0.02) v.camera.position.add(tremorV.set(Math.sin(tempo * 61) * v.tremor * 0.4, Math.cos(tempo * 53) * v.tremor * 0.4, 0));
        v.camera.lookAt(v.olharSuave);
      }
      const cm = tela.cameraMapa;
      const dist = (cenario.extensao / (2 * Math.tan((cm.fov * Math.PI) / 360) * Math.min(1, cm.aspect))) * 0.9;
      cm.position.set(cenario.centro.x, dist * 0.85, cenario.centro.z + dist * 0.45);
      cm.lookAt(cenario.centro.x, 0, cenario.centro.z + 2);

      for (let k = faiscas.length - 1; k >= 0; k--) {
        const f = faiscas[k];
        f.t += dt; f.v.y -= 9 * dt; f.m.position.addScaledVector(f.v, dt);
        if (f.t > 0.8) { cena.remove(f.m); (f.m.material as THREE.Material).dispose(); faiscas.splice(k, 1); }
      }
      tela.renderizar(cena, () => {});
      const pos = classificacao(e);
      tela.textos(
        i => {
          const k = e.karts[i];
          const item = "";
          if (e.modo === "gp") return k.posicao ? `🏁 Chegou em ${k.posicao}º` : `Volta ${Math.min(VOLTAS, k.volta + 1)}/${VOLTAS}${item}`;
          return e.karts.length === 1 ? `🎈 ${k.estouros}/10${item}` : `${"🎈".repeat(Math.max(0, k.baloes)) || "fora"}${item}`;
        },
        i => (e.modo === "gp" && e.karts.length > 1 ? `${pos[i]}º` : ""),
        i => quadroDoPoder(e, i),
      );
    },
    placar() {
      const e = estado;
      if (!e) return { tempo: 0, jogadores: [] };
      const pos = classificacao(e);
      const restante = e.modo === "gp" ? Math.floor(e.passo / 60) : Math.max(0, Math.ceil((e.meta - e.passo) / 60));
      return {
        tempo: restante,
        jogadores: e.karts.map(k => ({
          vivo: !k.fora,
          texto: e.modo === "gp"
            ? `${k.posicao ? `🏁 ${k.posicao}º` : `${pos[k.id]}º · volta ${Math.min(VOLTAS, k.volta + 1)}/${VOLTAS}`}${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}`
            : e.karts.length === 1 ? `🎈 ${k.estouros}/10${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}` : `${"🎈".repeat(Math.max(0, k.baloes))}${k.fora ? "fora" : ""}${k.item ? ` · ${ICONE_ITEM[k.item]}` : ""}`,
        })),
      };
    },
    redimensionar,
    quadro() { return estado ? serializar({ ...estado, versaoKart: VERSAO_QUADRO_KART, eventos: [], extra: tela.extra() }) : null; },
    tirarEventos() { const l = pendentes.map(x => serializar(x)); pendentes = []; return l; },
    aplicar(s: unknown, eventos: unknown[]) {
      const recebido = desserializar(s);
      if (!quadroKartCompativel(recebido,modo,vagas.length)) { antecipacao.zerar();renderer.domElement.dataset.giroVisual="0";avisoVersao.style.display = "flex"; return; }
      avisoVersao.style.display = "none";
      const e = recebido as EstadoKart & { extra?: ExtraTela };
      if(!estado||e.passo<estado.passo||e.pista!==estado.pista)antecipacao.zerar();
      guardarAnteriores(estado ?? e);
      estado = e;
      tela.aplicarExtra(e.extra);
      e.eventos = eventos.map(x => desserializar(x)) as EventoKart[];
      efeitosDoPasso(e);
    },
    destruir() {
      faiscas.forEach(f => (f.m.material as THREE.Material).dispose());
      explosoes.forEach(x => (x.m.material as THREE.Material).dispose());
      avisoVersao.remove(); clarao.remove();
      cenario.destruir();
      descartaveis.forEach(d => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
      tela.destruir();
    },
  };
}
