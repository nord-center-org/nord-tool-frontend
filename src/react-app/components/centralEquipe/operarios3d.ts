import { lerExibicaoAvatar } from "@/react-app/hooks/useExibicaoAvatar";
import { montarAvatarPlano } from "../avatar/avatarPlanoMaquete";
import * as T from "three";
import { ACESSO, ALTO, avancarCanteiro, criarCanteiro, type Funcao, type NomeAcao } from "@/react-app/utils/centralEquipe/iaOperarios";
import { avatarPadrao } from "@/react-app/utils/avatar";
import { converterAvatarEmBase } from "../avatar/apresentarAvatar3d";
import { vestirAvatarNaMaquete } from "./avatarNordToolEscritorio";
import { criarOperario3d, type Estilo, type Trabalho } from "./personagemEscritorio3d";

/**
 * Operários do canteiro na cena: o mesmo boneco detalhado da equipe (rosto, cabelo, colete, botas, passada), mas
 * pessoas novas, cada uma com sua aparência, e capacete na cor da função. Andam, sobem a torre pela escada ou pela
 * cremalheira, carregam blocos e trabalham conforme decide a IA de cada um (iaOperarios.ts). Um balão mostra o que
 * cada um resolveu fazer.
 */
const CHAO = -.72;
const CAPACETE: Record<Funcao, number> = { pedreiro: 0xf2c230, servente: 0xf5f1e8, armador: 0x1e88e5, carpinteiro: 0x43a047, encarregado: 0xc62828 };
// Pessoas do canteiro (não são da equipe da engenharia): cada uma com pele, cabelo, barba e roupa próprias.
const APARENCIA: Estilo[] = [
  { pele: 0x8d5a3b, cabelo: 0x1a1412, manga: 0x6d7f8c, jeans: 0x3a4a5e, bota: 0x3b2a1e, penteado: "curto", barba: true },
  { pele: 0xc68863, cabelo: 0x8f8d8a, manga: 0xa33b2f, jeans: 0x4b5563, bota: 0x4a3222, penteado: "curto", barba: true },
  { pele: 0xe0ac85, cabelo: 0x5a3a22, manga: 0x2f6a8f, jeans: 0x6b7280, bota: 0x2a2522, penteado: "espetado" },
  { pele: 0x6e4a33, cabelo: 0x111111, manga: 0xf3f1ea, jeans: 0x334155, bota: 0x3b2a1e, penteado: "curto" },
  { pele: 0xb07a55, cabelo: 0x2a1d17, manga: 0x3f6e3a, jeans: 0x2b3a4a, bota: 0x4a3222, penteado: "topete", mangaLonga: true },
  { pele: 0xd9a27c, cabelo: 0xb8862f, manga: 0x7b5a3a, jeans: 0x445566, bota: 0x5d3d27, penteado: "curto", barba: true },
  { pele: 0xc99572, cabelo: 0xd7d4cf, manga: 0x1f4e79, jeans: 0x3a3f47, bota: 0x2a2522, penteado: "curto", mangaLonga: true },
  { pele: 0x9c6644, cabelo: 0x1c1410, manga: 0xe0a030, jeans: 0x3f5f86, bota: 0x4a3222, penteado: "espetado" },
  { pele: 0x7a4f35, cabelo: 0x0f0d0c, manga: 0x8c2f2f, jeans: 0x4b5563, bota: 0x3b2a1e, penteado: "curto", barba: true, mangaLonga: true },
  { pele: 0xe8b993, cabelo: 0x6b4423, manga: 0x4a6b8a, jeans: 0x2b3a4a, bota: 0x5d3d27, penteado: "topete" },
];
const ICONE: Record<NomeAcao, string> = {
  buscarBlocos: "🧱", entregarBlocos: "🧱", assentar: "🏗️", betoneira: "🪣", armarFerro: "🔩", montarForma: "🔨",
  ferramenta: "🧰", beberAgua: "💧", descansar: "☕", conversar: "💬", buscarAco: "🔩", entregarAco: "🔩", buscarForma: "🪵",
  entregarForma: "🪵", amarrarCarga: "🪝", vibrarConcreto: "〰️", organizarEstoque: "📦", inspecionar: "📋",
};
const PASSADA = .97; // metros por ciclo de passo3d
/** Gesto e ferramenta de cada ação enquanto o operário está no posto. */
const GESTO: Partial<Record<NomeAcao, Trabalho>> = {
  assentar: "assentar", betoneira: "pa", armarFerro: "amarrar", montarForma: "martelar", vibrarConcreto: "vibrar",
  inspecionar: "prancheta", amarrarCarga: "amarrar", organizarEstoque: "assentar", beberAgua: "beber", ferramenta: "amarrar",
  buscarBlocos: "assentar", buscarAco: "amarrar", buscarForma: "assentar",
};
/** Ferramentas na mão direita (no espaço do tronco), uma por gesto. */
function ferramentas() {
  const mat = (cor: number, r = .6) => new T.MeshStandardMaterial({ color: cor, roughness: r });
  const g = (filhos: [T.BufferGeometry, number, [number, number, number], [number, number, number]?][]) => {
    const grupo = new T.Group();
    for (const [geo, cor, pos, rot] of filhos) { const m = new T.Mesh(geo, mat(cor)); m.position.set(...pos); if (rot) m.rotation.set(...rot); grupo.add(m); }
    grupo.visible = false; return grupo;
  };
  return {
    martelar: g([[new T.CylinderGeometry(.012, .012, .3, 6), 0x8a5a2b, [0, .1, 0]], [new T.BoxGeometry(.1, .03, .03), 0x3c3f42, [0, .25, 0]]]),
    pa: g([[new T.CylinderGeometry(.014, .014, 1.1, 6), 0x9c7a4a, [0, .1, .05], [.9, 0, 0]], [new T.BoxGeometry(.22, .02, .26), 0x5d666e, [0, -.3, .5], [.9, 0, 0]]]),
    prancheta: g([[new T.BoxGeometry(.2, .26, .012), 0x8a5a2b, [-.04, .02, .02], [-.6, 0, 0]], [new T.BoxGeometry(.17, .21, .004), 0xf5f1e8, [-.04, .02, .03], [-.6, 0, 0]]]),
    vibrar: g([[new T.CylinderGeometry(.025, .025, 1, 8), 0x1f2328, [0, -.35, .25], [.7, 0, 0]], [new T.CylinderGeometry(.04, .04, .35, 8), 0x9aa3a8, [0, -.8, .55], [.4, 0, 0]]]),
    beber: g([[new T.CylinderGeometry(.03, .025, .09, 10), 0xf5f1e8, [0, .03, 0]]]),
    amarrar: g([[new T.CylinderGeometry(.006, .006, .2, 5), 0x8a8f94, [0, .05, 0], [0, 0, 1.2]]]),
    assentar: g([[new T.BoxGeometry(.12, .015, .2), 0x9aa3a8, [0, -.02, .06]]]),
  } satisfies Record<Trabalho, T.Group>;
}

function balao() {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const textura = new T.CanvasTexture(c); textura.colorSpace = T.SRGBColorSpace;
  const s = new T.Sprite(new T.SpriteMaterial({ map: textura, depthTest: false, transparent: true }));
  s.scale.set(.5, .5, 1); s.renderOrder = 10;
  return s;
}
function desenharBalao(s: T.Sprite, icone: string) {
  const textura = (s.material as T.SpriteMaterial).map as T.CanvasTexture;
  const c = textura.image as HTMLCanvasElement, ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.arc(32, 28, 26, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(26, 50); ctx.lineTo(32, 62); ctx.lineTo(38, 50); ctx.fill();
  ctx.font = "32px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(icone, 32, 30);
  textura.needsUpdate = true;
}

/** Cabine da cremalheira: acompanha quem está nela e volta ao térreo vazia. */
function cabine(cena: T.Object3D) {
  const g = new T.Group(); cena.add(g);
  const tela = new T.MeshStandardMaterial({ color: 0xf2c230, roughness: .6, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false });
  const chapa = new T.MeshStandardMaterial({ color: 0x5d666e, roughness: .7 });
  const piso = new T.Mesh(new T.BoxGeometry(1.4, .08, 1.4), chapa); piso.castShadow = true; g.add(piso);
  const teto = new T.Mesh(new T.BoxGeometry(1.4, .05, 1.4), chapa); teto.position.y = 2.2; g.add(teto);
  for (const [x, z, w, d] of [[0, -.7, 1.4, .02], [-.7, 0, .02, 1.4], [.7, 0, .02, 1.4]] as const) {
    const parede = new T.Mesh(new T.BoxGeometry(w, 2.2, d), tela); parede.position.set(x, 1.1, z); g.add(parede);
  }
  g.position.set(ACESSO.elevadorX, CHAO, ACESSO.elevadorZ);
  return g;
}

/**
 * Alvenaria subindo na fachada do 3º pavimento: cada bloco assentado pela IA aparece na parede, vão por vão,
 * fiada por fiada (blocos de 39×19 com junta de 1 cm, juntas desencontradas).
 */
function paredeEmObra(cena: T.Object3D) {
  const vaos = [[3.65, 6.35], [6.65, 9.35], [9.65, 12.35]], fiadas = 13, z = -13.5;
  const posicoes: T.Vector3[] = [];
  for (const [x0, x1] of vaos) for (let f = 0; f < fiadas; f++) {
    const desloca = f % 2 ? .2 : 0;
    for (let x = x0 + desloca; x + .39 <= x1 + .001; x += .4) posicoes.push(new T.Vector3(x + .195, CHAO + ALTO + .09 + .1 + f * .2, z));
  }
  const malha = new T.InstancedMesh(new T.BoxGeometry(.39, .19, .14), new T.MeshStandardMaterial({ color: 0xd2cfca, roughness: .95 }), posicoes.length);
  const m = new T.Matrix4(), cor = new T.Color();
  posicoes.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); malha.setMatrixAt(i, m); malha.setColorAt(i, cor.setHSL(.08, .04, .78 + ((i * 37) % 7) * .012)); });
  malha.count = 0; malha.castShadow = true; malha.receiveShadow = true; cena.add(malha);
  return (assentados: number) => { malha.count = Math.min(posicoes.length, assentados % (posicoes.length + 30)); };
}

/** Coloca a turma no canteiro; devolve a função que avança a IA e a animação a cada quadro. */
export function montarOperarios(cena: T.Object3D) {
  const canteiro = criarCanteiro(Math.floor(Date.now() / 86_400_000));
  const elevador = cabine(cena);
  const parede = paredeEmObra(cena);
  canteiro.assentados = 40; // o serviço já vinha andando
  const em2d=lerExibicaoAvatar()==="2d";
  let vivo=true;
  const avatares:Awaited<ReturnType<typeof vestirAvatarNaMaquete>>[]=[];
  const corCapacete = {pedreiro:"amarelo",servente:"branco",armador:"azul",carpinteiro:"verde",encarregado:"vermelho"} as const;
  const bonecos = canteiro.operarios.map((op, i) => {
    const pessoa = criarOperario3d(cena, APARENCIA[i % APARENCIA.length], CAPACETE[op.funcao]);
    const preset={...avatarPadrao(i+11,op.funcao),capacete:true,corCapacete:corCapacete[op.funcao],estiloRoupa:"obra",calcado:"botina",tracos:"masculino"} as const;
    const plano=em2d?montarAvatarPlano(pessoa.grupo,preset):undefined;
    if(plano)pessoa.grupo.traverse(o=>{if(o instanceof T.Mesh)o.visible=false;});
    if(!plano)void vestirAvatarNaMaquete(pessoa,converterAvatarEmBase(preset),()=>!vivo).then(a=>{if(a){if(vivo)avatares[i]=a;else a.dispose();}}).catch(e=>{if(import.meta.env.DEV)console.warn("Avatar do operário indisponível",e);});
    // Cargas no colo/ombro: bloco, feixe de barras (no ombro, comprido) e chapa de forma.
    const bloco = new T.Mesh(new T.BoxGeometry(.39, .19, .14), new T.MeshStandardMaterial({ color: 0xc9c6c2, roughness: .9 }));
    bloco.position.set(0, .2, .26);
    const aco = new T.Group(); aco.position.set(.18, .62, .02);
    for (let k = 0; k < 5; k++) {
      const barra = new T.Mesh(new T.CylinderGeometry(.008, .008, 3.2, 5), new T.MeshStandardMaterial({ color: 0x8a4b2a, roughness: .7 }));
      barra.rotation.x = Math.PI / 2; barra.rotation.z = .08; barra.position.set((k % 3) * .018, Math.floor(k / 3) * .018, .4); aco.add(barra);
    }
    const chapa = new T.Mesh(new T.BoxGeometry(.02, .6, 1.2), new T.MeshStandardMaterial({ color: 0x8f3a22, roughness: .5 }));
    chapa.position.set(.28, .25, .05);
    const carga = new T.Group(); carga.add(bloco, aco, chapa); pessoa.tronco.add(carga);
    for (const m of [bloco, aco, chapa]) m.visible = false;
    const b = balao(); b.position.y = 2.15; pessoa.grupo.add(b);
    const kit = ferramentas();
    for (const f of Object.values(kit)) pessoa.tronco.add(f);
    return { pessoa, plano, carga: { bloco, aco, chapa }, balao: b, icone: "", kit };
  });
  let relogio = 0;
  const posicionar = (dtMs: number) => {
    let alturaCabine = -1;
    canteiro.operarios.forEach((op, i) => {
      const { pessoa, carga, balao: bal } = bonecos[i];
      const conversa = op.fase === "fazendo" && op.acao === "conversar";
      const trabalho = op.fase === "fazendo" && !op.carga ? GESTO[op.acao] : undefined;
      const pose = {
        ponto: { x: 0, y: 0 }, mundo: { x: op.x, z: op.z }, verso: false, espelhar: false, quadro: 0,
        momento: op.andando ? "andando" : conversa ? "falando" : "olhando",
        fase: op.passos / PASSADA, passada: 1, direcao: op.rumo, trabalho,
      } as const;
      pessoa.atualizar(pose, relogio, dtMs, i + 6, new T.Vector3(op.x + Math.sin(op.rumo) * 5, 1.6, op.z + Math.cos(op.rumo) * 5));
      pessoa.grupo.position.y = CHAO + op.y;
      bonecos[i].plano?.atualizar(relogio/1000,op.andando);
      avatares[i]?.anima(pose,relogio,i,!!trabalho||!!op.carga);
      const { kit } = bonecos[i], maoDireita = pessoa.juntas.bracos.find(b => b.lado === 1)?.mao;
      for (const [nome, f] of Object.entries(kit)) {
        f.visible = nome === trabalho;
        if (f.visible && maoDireita) f.position.copy(maoDireita);
      }
      carga.bloco.visible = op.carga === "blocos"; carga.aco.visible = op.carga === "aco"; carga.chapa.visible = op.carga === "forma";
      if (op.noElevador) alturaCabine = Math.max(alturaCabine, op.y);
      const icone = ICONE[op.acao];
      if (icone !== bonecos[i].icone) { bonecos[i].icone = icone; desenharBalao(bal, icone); }
      bal.visible = op.fase === "fazendo" || op.carregando;
    });
    // Sem ninguém dentro, a cabine desce devagar até o térreo.
    const alvo = alturaCabine >= 0 ? alturaCabine : 0;
    const atual = elevador.position.y - CHAO;
    elevador.position.y = CHAO + (alturaCabine >= 0 ? alvo : Math.max(0, atual - .9 * dtMs / 1000));
    elevador.position.y = Math.min(elevador.position.y, CHAO + ALTO);
  };
  posicionar(0);
  return {
    canteiro,
    dispose(){vivo=false;avatares.forEach(a=>a?.dispose());bonecos.forEach(b=>b.plano?.dispose());},
    atualizar(dtMs: number) {
      if (dtMs <= 0) return;
      relogio += dtMs;
      avancarCanteiro(canteiro, Math.min(.1, dtMs / 1000));
      parede(canteiro.assentados);
      posicionar(dtMs);
    },
  };
}
