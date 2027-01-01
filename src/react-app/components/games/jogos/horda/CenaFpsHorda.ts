import * as T from "three";
import { ALTURA_ALVO, BANCADAS, OLHOS_HORDA, PAREDES, PORTAS, TABUAS_MAX, type EstadoHorda } from "@/react-app/utils/games/horda";
import type { CenarioHorda } from "./motorHorda";
import { criarNordRender } from "../../render/nordRender";
import { ControleQualidade, chaveAparelho, PERFIS, type NivelQualidade } from "../../render/qualidadeNordRender";
import { criarPosNordRender } from "../../render/posNordRender";
import { LUZ_HORDA, quadroLuzHorda, pixelsBrumaHorda, BRUMA_W, BRUMA_H } from "./luzHorda";

const TEMAS = {
  bairro: { céu: "#263c5a", névoa: "#253545", solo: "#394835", piso: "#514738", parede: "#655748", teto: "#353537", acento: "#ffc176" },
  fazenda: { céu: "#462b44", névoa: "#43323d", solo: "#4c4a34", piso: "#6a4d34", parede: "#70504a", teto: "#432e35", acento: "#ffce83" },
  hospital: { céu: "#263b55", névoa: "#263b4c", solo: "#354650", piso: "#52677a", parede: "#647b80", teto: "#344954", acento: "#74e9e7" },
};
const LUZ = { normal: "#c1f978", corredor: "#d9ffff", bruto: "#ffbc59", chefe: "#ff758a" };
const COR = { normal: "#78885e", corredor: "#58877e", bruto: "#887552", chefe: "#7b4c69" };
const FIBRA = { normal: "#314451", corredor: "#295b58", bruto: "#604354", chefe: "#3b344e" };
type Pos = { x: number; y: number };

export function criarCenaFpsHorda(pai: HTMLElement, antesDe: HTMLCanvasElement, cenario: CenarioHorda, cores: readonly string[]) {
  const clima=LUZ_HORDA[cenario];
  const nord=criarNordRender({powerPreference:"low-power",antialias:true,exposicao:clima.exposicao,sombras:true});
  if(!nord)return null;
  const tela = nord.tela;
  tela.dataset.clima=clima.clima;
  tela.setAttribute("aria-hidden", "true");
  tela.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;visibility:hidden";
  pai.insertBefore(tela, antesDe);
  const tema = TEMAS[cenario], mundo = new T.Scene();
  mundo.background = new T.Color(clima.ceu);
  const nevoa=new T.FogExp2(clima.nevoa,clima.densidade); mundo.fog=nevoa;
  const cam = new T.PerspectiveCamera(64, 1, .055, 66);
  const céu = new T.HemisphereLight(clima.ambiente,clima.terra,clima.ambienteForca);
  const lua = new T.DirectionalLight(clima.lua,clima.luaForca);
  lua.position.set(9,18,-3); lua.target.position.set(18,0,11);
  nord.sombrear(lua,42,1024); lua.shadow.normalBias=.035;
  const recorte = new T.DirectionalLight(clima.recorte,.64);recorte.position.set(29,8,21);recorte.target.position.set(18,1,11);
  mundo.add(céu,lua,lua.target,recorte,recorte.target);
  const luz = new T.SpotLight(clima.lanterna,46,16,.50,.68,1.8);
  const alvo = new T.Object3D(), dentro = new T.PointLight(clima.interior,clima.interiorForca,12,1.8);
  dentro.position.set(18, 2.30, 11); luz.target = alvo;
  mundo.add(luz, alvo, dentro);
  let armazenamento:Storage|null=null;
  try{armazenamento=window.localStorage;}catch{/* perfil local opcional */}
  const pos=criarPosNordRender(nord,mundo,cam,"media",{cor:"neutro",vinheta:{forca:.09,suavidade:.44},bloom:{forca:.19,raio:.28,limiar:.94}});
  let w0=1,h0=1;
  const aplicarNivel=(nivel:NivelQualidade)=>{
    const p=PERFIS[nivel];
    // Limitar custo do pós e mapa de sombras desta cena; sombras dinâmicas ficam no contato procedural.
    nord.definirPerfil({...p,orcamentoPixels:Math.min(p.orcamentoPixels,1_130_000),mapaSombra:Math.min(p.mapaSombra,1024)},mundo);
    pos.definirNivel(nivel);tela.dataset.qualidade=nivel;
  };
  const qualidade=new ControleQualidade(armazenamento,chaveAparelho(navigator.userAgent,screen.width,screen.height,window.devicePixelRatio||1),aplicarNivel);
  aplicarNivel(qualidade.nivel);
  const geos: T.BufferGeometry[] = [new T.BoxGeometry(), new T.DodecahedronGeometry(1), new T.SphereGeometry(1, 12, 8), new T.CylinderGeometry(1, 1, 1, 12), new T.TorusGeometry(1, .045, 6, 32), new T.ConeGeometry(1, 1, 8)];
  const [box, poly, sp, cil, ring, cone] = geos;
  const mats: T.Material[] = [], textures: T.Texture[] = [], letreiros: T.Sprite[] = [];
  // Bruma rente ao chão, fora da casa: textura própria criada uma vez, dois recortes e quatro faixas baixas.
  const geoBruma=new T.PlaneGeometry(1,1);geos.push(geoBruma);
  const matsBruma=([0,1] as const).map(v=>{
    const tex=new T.DataTexture(pixelsBrumaHorda(cenario,v),BRUMA_W,BRUMA_H,T.RGBAFormat);
    tex.colorSpace=T.SRGBColorSpace;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;textures.push(tex);
    const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:cenario==="fazenda"?.36:.24,depthWrite:false,side:T.DoubleSide});
    mats.push(mat);return mat;
  });
  const brumas=[[6,4],[29,17],[5,16],[29,4]].map(([x,z],i)=>{
    const b=new T.Mesh(geoBruma,matsBruma[i%2]);b.position.set(x,.18+i*.04,z);
    b.rotation.x=-Math.PI/2;b.rotation.z=i*.71;
    b.scale.set(cenario==="fazenda"?13:10,cenario==="hospital"?3.5:6,1);mundo.add(b);return {b,x,z};
  });
  const dummy = new T.Object3D(), col = new T.Color();
  function metal(color: string, luz = 0, metalness = .18) {
    const m = new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: luz, metalness, roughness: .68 });
    mats.push(m); return m;
  }
  const pedra = metal(tema.parede), solo = metal(tema.solo), piso = metal(tema.piso, .03), forro = metal(tema.teto);
  const escuro = metal("#1b2530", 0, .42), borda = metal(tema.acento, .30, .52);
  const alum = metal("#aeb5b4", 0, .60), tábua = metal("#94704d"), luzFria = metal("#75e5e4", 1.45), luzQuente = metal(tema.acento, 1.2);
  const sombra = new T.MeshBasicMaterial({ color: "#14151e", transparent: true, opacity: .26, depthWrite: false }); mats.push(sombra);
  function mesh(g: T.BufferGeometry, m: T.Material, x: number, y: number, z: number, a: number, b: number, c: number, parent = mundo as T.Object3D) {
    const o = new T.Mesh(g, m); parent.add(o); o.position.set(x, y, z); o.scale.set(a, b, c);
    // Sombra direcional só da estrutura estática; piso/parede recebem sem multiplicar o custo da horda.
    if(parent===mundo){o.receiveShadow=true;o.castShadow=b>1.4&&a<18&&c<18;}
    return o;
  }
  const grupos: T.InstancedMesh[] = [];
  function lote(g: T.BufferGeometry, m: T.Material, n: number) {
    const o = new T.InstancedMesh(g, m, n); o.count = 0; o.frustumCulled = false; grupos.push(o); mundo.add(o); return o;
  }
  function inst(o: T.InstancedMesh, x: number, y: number, z: number, a: number, b: number, c: number, giro = 0, inclina = 0, cor?: string) {
    if (o.count >= o.instanceMatrix.count) return;
    dummy.position.set(x, y, z); dummy.rotation.set(0, giro, inclina, "YXZ"); dummy.scale.set(a,b,c); dummy.updateMatrix();
    const i = o.count++; o.setMatrixAt(i, dummy.matrix);
    if (cor) o.setColorAt(i, col.set(cor));
  }
  function aplicar(o: T.InstancedMesh) { o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; }
  mesh(box, solo, 18, -.16, 11, 84, .28, 68);
  mesh(box, forro, 18, 3.33, 11, 12.4, .29, 8.4);
  const neutro = metal("#ffffff", 0, .10), telhas = lote(box, neutro, 280);
  for (let i = 0; i < 96; i++) {
    const x = 12.5 + i % 12, z = 7.5 + Math.floor(i / 12);
    const tom = col.set(tema.piso).multiplyScalar(.82 + ((i * 31) % 17) / 55).getHexString();
    inst(telhas, x, -.015, z, .982, .057, .982, 0, 0, "#" + tom);
  }
  for (let i = 0; i < 126; i++) {
    const x = ((i * 99) % 433) / 10 - 3, z = ((i * 73) % 289) / 10 - 3;
    if (x > 11.15 && x < 24.85 && z > 6 && z < 16) continue;
    inst(telhas, x, -.013, z, .18 + (i % 5) * .11, .029, .24 + (i % 6) * .12, i * .618, 0, i % 3 ? tema.solo : tema.piso);
  }
  aplicar(telhas);
  for (const [a, b, c, d] of PAREDES) {
    const X = (a + c) / 2, Z = (b + d) / 2, W = c - a, D = d - b;
    mesh(box, pedra, X, 1.60, Z, W, 3.2, D);
    for (const y of [.15, 1.12, 2.73, 3.09]) mesh(box, y === 1.12 ? piso : escuro, X, y, Z, W + .025, y === 1.12 ? .055 : .12, D + .025);
    const horiz = W > D;
    for (let k = 1; k <= 4; k++) {
      const f = k / 5;
      mesh(box, cenario === "hospital" ? alum : forro, horiz ? a + W * f : X, 1.82, horiz ? Z : b + D * f, horiz ? .042 : W + .024, .77, horiz ? D + .024 : .042);
    }
  }
  const portas = PORTAS.map(p => {
    const raiz = new T.Group(); raiz.position.set(p.x, 0, p.y); raiz.rotation.y = p.eixo === "v" ? Math.PI / 2 : 0; mundo.add(raiz);
    for (const side of [-1, 1]) {
      mesh(box, escuro, 1.08 * side, 1.64, 0, .16, 3.25, .52, raiz);
      mesh(box, luzFria, 1.08 * side, 2.45, 0, .19, .16, .54, raiz);
    }
    mesh(box, pedra, 0, 2.91, 0, 2.24, .61, .44, raiz);
    mesh(box, luzQuente, 0, 2.59, 0, .65, .065, .52, raiz);
    return Array.from({ length: TABUAS_MAX }, (_, i) => {
      const o = mesh(box, tábua, 0, .145 + i * .145, 0, 2.08, .109, .155, raiz);
      o.rotation.z = .024 * (i % 3 - 1); return o;
    });
  });
  for (const [x,z] of [[14,8.3],[22,8.3],[14,13.7],[22,13.7],[18,11]]) {
    mesh(box, escuro, x, 3.08, z, 1.42, .12, .32);
    mesh(box, luzQuente, x, 3, z, 1.24, .065, .20);
  }
  const marcas = { arma: "#fccc7b", vida: "#6ff1ad", dano: "#77e3fa" };
  for (const b of BANCADAS) {
    const m = metal(marcas[b.tipo], 1.20);
    // Balizas holográficas baixas: sem colisão extra em relação ao mapa clássico.
    mesh(cil, escuro, b.x, .09, b.y, .62, .18, .62);
    mesh(ring, m, b.x, .20, b.y, .54, .54, .54).rotation.x = Math.PI / 2;
    mesh(poly, m, b.x, .53, b.y, .21, .27, .21);
    mesh(cil, m, b.x, .20, b.y, .10, .17, .10);
  }
  // Placas procedurais com pictogramas, não dependem de rede ou fontes externas.
  function placa(x: number, y: number, z: number, linha: string, sub: string, brilho: string, largura = 2.65) {
    const bitmap = document.createElement("canvas"); bitmap.width = 512; bitmap.height = 144;
    const ctx = bitmap.getContext("2d"); if (!ctx) return;
    ctx.fillStyle = "#101d2a"; ctx.fillRect(0,0,512,144);
    ctx.strokeStyle = brilho; ctx.lineWidth = 4; ctx.strokeRect(5,5,502,134);
    ctx.fillStyle = brilho; ctx.fillRect(26,23,10,96); ctx.fillRect(469,23,10,96);
    ctx.textAlign = "center"; ctx.fillStyle = "#e6f9f5"; ctx.font = "900 43px system-ui";
    ctx.fillText(linha,256,72,403); ctx.fillStyle=brilho; ctx.font = "700 24px system-ui"; ctx.fillText(sub,256,111,406);
    const tex = new T.CanvasTexture(bitmap); tex.colorSpace = T.SRGBColorSpace; textures.push(tex);
    const mat = new T.SpriteMaterial({ map:tex, fog:true, depthWrite:false }); mats.push(mat);
    const spr = new T.Sprite(mat); spr.position.set(x,y,z); spr.scale.set(largura,largura*.28125,1);
    letreiros.push(spr); mundo.add(spr);
  }
  const setor = cenario === "bairro" ? ["VIGÍLIA", "SETOR 01  /  BAIRRO"] : cenario === "fazenda" ? ["ARMAZÉM", "SETOR 02  /  COLHEITA"] : ["TRIAGEM", "SETOR 03  /  HOSPITAL"];
  placa(18,2.54,7.35,setor[0],setor[1],tema.acento);
  for (const b of BANCADAS) {
    const nome = { arma:"MÓDULOS",vida:"TRIAGEM",dano:"AMPLIFICADOR" }[b.tipo];
    placa(b.x,1.02,b.y,nome,"SUPRIMENTOS",marcas[b.tipo],.94);
  }
  const spawn = mesh(ring, luzFria, 18, .04, 11, .96, .96, .96);
  spawn.rotation.x = Math.PI / 2;
  // Volumes no horizonte: define cada lugar sem alterar colisões.
  const longe = lote(box, neutro, 200);
  for (let i = 0; i < 28; i++) {
    const x = 1.47 * i - 1.5, z = i % 2 ? -2.3 : 24.1, H = 1.4 + (i * 43 % 13) * .27;
    if (cenario === "fazenda") {
      inst(longe, x, .81, z, .18, 1.62, .20, 0, 0, tema.parede);
      inst(longe, x + .75, .82, z, 1.47, .09, .09, 0, 0, tema.piso);
      inst(longe, x + .75, 1.23, z, 1.47, .09, .09, 0, 0, tema.piso);
    } else {
      inst(longe, x, H / 2, z, 1.35, H, 1.75, 0, 0, tema.teto);
      if (i % 3 === 0) for (const side of [-1,1]) inst(longe,x + side * .3, H * .71, z + (z < 0 ? .89 : -.89), .21, .30, .04, 0,0, tema.acento);
    }
  }
  aplicar(longe);
  for (const [x,z] of [[3,-.3],[18,-.3],[32,-.3],[3,22.3],[18,22.3],[32,22.3]]) {
    mesh(cil, escuro, x, 1.46, z, .095, 2.92, .095);
    mesh(box, escuro, x, 2.88, z, .58, .14, .31);
    mesh(box, luzFria, x, 2.79, z, .52, .07, .24);
    if (cenario === "fazenda") for (const side of [-1,1]) mesh(cone, solo, x + side * 1.2, 2.06, z + (z < 0 ? -1.3 : 1.3), .78, 3.0, .78);
  }

  const cascos = lote(poly, neutro, 1000), olhos = lote(sp, metal("#ffffff", .9), 220);
  const técnicos = lote(box, neutro, 520), sombras = lote(sp, sombra, 96);
  const cargas = lote(poly, metal("#ffffff", .44), 64), centelhas = lote(sp, metal("#fbdf9c", 1.1), 270);
  const dinâmicos = [cascos, olhos, técnicos, sombras, cargas, centelhas];
  const posZ = new Map<number, Pos>();
  const últimoZ = new Map<number, Pos>();
  const posJ = new Map<number, Pos>();
  const últimoJ = new Map<number, Pos>();
  let tick = -1;
  function guardar(e: EstadoHorda) {
    if (tick === e.passo) return;
    if (e.passo < tick) { últimoZ.clear(); últimoJ.clear(); }
    posZ.clear(); posJ.clear();
    for (const z of e.zumbis) if (últimoZ.has(z.id)) posZ.set(z.id, últimoZ.get(z.id)!);
    for (const j of e.jogadores) if (últimoJ.has(j.id)) posJ.set(j.id, últimoJ.get(j.id)!);
    últimoZ.clear(); últimoJ.clear();
    for (const z of e.zumbis) últimoZ.set(z.id, { x:z.x, y:z.y });
    for (const j of e.jogadores) últimoJ.set(j.id, { x:j.x, y:j.y });
    tick = e.passo;
  }
  function interp(j: Pos, p: Pos | undefined, a: number) {
    if (!p || Math.hypot(j.x - p.x, j.y - p.y) > 1) return j;
    return { x: T.MathUtils.lerp(p.x, j.x, a), y: T.MathUtils.lerp(p.y, j.y, a) };
  }
  function figura(pos: Pos, giro: number, S: number, t: number, roupa: string, rosto: string, luz: string, marcha: number, tipo: string) {
    const caído = tipo === "caido";
    const zumbi = ["normal","corredor","bruto","chefe"].includes(tipo);
    const h = caído ? .28 : 1, r = tipo === "chefe" || tipo === "bruto" ? 1.23 : tipo === "corredor" ? .76 : .95;
    const s = Math.sin(giro), c = Math.cos(giro), passo = Math.sin(t) * marcha;
    const bob = Math.abs(passo) * .039;
    const ataque = zumbi ? Math.max(0,Math.sin(t*.44+.65)) * (.11 + marcha*.10) : 0;
    const peça = (l: T.InstancedMesh, x: number, y: number, z: number, a: number, b: number, u: number, cor: string, f = 0) =>
      inst(l, pos.x + S * (x * c + z * s), (y + bob) * S * h, pos.y + S * (-x * s + z * c), a * S, b * S * h, u * S, giro, f, cor);
    inst(sombras,pos.x,.025,pos.y,.39*S,.014,.28*S);
    peça(cascos,0,.92,0,.29*r,.44,.22,roupa,-passo*.08);
    peça(técnicos,0,.64,0,.39*r,.12,.31,"#253242");
    peça(cascos,0,1.44,.035+passo*.04,.225,.245,.207,rosto,.10+passo*.12);
    if (!zumbi) {
      peça(cascos,0,1.51,.012,.257,.205,.24,roupa);
      peça(técnicos,0,1.50,.188,.311,.081,.085,"#bfd9e5");
    } else {
      peça(cascos,.014,1.316,.149,.167,.091,.125,rosto,-.15);
      peça(técnicos,0,1.363,.239,.182,.051,.048,"#252338");
      peça(técnicos,-.08,.97,.212,.047,.263,.054,luz,-.29);
      peça(técnicos,.036,.867,.221,.042,.137,.059,luz,.38);
      if(tipo==="corredor"){
        peça(cascos,-.13,1.595,-.03,.095,.144,.125,roupa,-.30);
        peça(cascos,.13,1.626,-.025,.080,.145,.106,roupa,.37);
      }
      if(tipo==="bruto"||tipo==="chefe"){
        peça(cascos,-.16,1.59,-.05,.084,.13,.105,roupa,-.35);
        peça(cascos,.15,1.61,-.043,.082,.148,.112,roupa,.36);
        peça(cascos,0,1.57,-.12,.189,.141,.118,rosto,.03);
      }
    }
    if (tipo === "chefe" || tipo === "bruto") for (const lado of [-1,1]) peça(cascos,lado*.30,1.22,-.09,.30,.23,.32,rosto,lado*.19);
    for (const lado of [-1,1]) {
      const a = passo * lado;
      peça(olhos,lado*.085,1.47,.207,.032,.023,.035,luz);
      peça(cascos,lado*.135,.38,.11*a,.100,.29,.108,roupa,lado*a*.12);
      peça(técnicos,lado*.14,.101,.16*a+.06,.19,.16,.31,"#252837");
      peça(cascos,lado*.34*r,1.11,.03,.135,.18,.15,roupa,lado*.09);
      peça(cascos,lado*.42*r,zumbi ? .94 : .83,zumbi ? .20+.115*a+ataque : .077*a,.105,.23,zumbi ? .23 : .14,roupa,lado*.12);
      peça(cascos,lado*.43*r,zumbi ? .91 : .64,zumbi ? .39+.11*a+ataque : .12*a,.083,.093,.105,rosto,lado*.10);
    }
    if (tipo === "chefe") peça(cargas,0,1.02,.25,.18,.30,.14,luz);
  }
  const direcao = (x: number, y: number) => Math.atan2(x, y);
  const auxiliares = new T.Group();
  cam.add(auxiliares); mundo.add(cam);
  const corpo = mesh(poly, metal("#24394a", 0, .46), .315, -.32, -.67, .14, .12, .26, auxiliares);
  mesh(poly, alum, .12, .023, -.04, .19, .12, .15, corpo);
  const núcleo = mesh(poly, luzFria, .02, .14, -.71, .30, .46, .32, corpo);
  mesh(ring, borda, .02, .11, -.63, .45, .42, .55, corpo);
  mesh(poly, escuro, .52, -.36, -.49, .22, .115, .24, auxiliares);
  mesh(poly, escuro, .12, -.35, -.57, .17, .097, .18, auxiliares);
  let morto = false, altura = OLHOS_HORDA, ultimoT=0;
  function esconder() { tela.style.visibility = "hidden"; }
  function desenhar(e: EstadoHorda, vaga: number, t: number, a: number, w: number, h: number, _dpr: number, disparo: number, ferido: number) {
    if (morto || nord!.contextoPerdido() || !e.jogadores.length || w < 2 || h < 2) { esconder(); return false; }
    const dt=Math.max(0,Math.min(1000,(t-ultimoT)*1000)); ultimoT=t;
    qualidade.registrar(dt,!document.hidden);
    if(w0!==w||h0!==h){w0=w;h0=h;cam.aspect=w/h;cam.fov=w<h?77:63;cam.updateProjectionMatrix();}
    if(nord!.ajustar(w,h,dt))pos.redimensionar(w,h);
    guardar(e);
    const j = e.jogadores[vaga] ?? e.jogadores[0];
    const o = interp(j, posJ.get(j.id), a);
    const anterior = posJ.get(j.id) ?? j;
    const marcha = Math.min(1, Math.hypot(j.x - anterior.x, j.y - anterior.y) * 10);
    const pitch = j.elevação ?? -.07;
    const xi = j.mira.x, yi = j.mira.y;
    altura += ((j.estado === "caido" ? .43 : OLHOS_HORDA) - altura) * .23;
    cam.position.set(o.x, altura + Math.sin(t * 14) * .026 * marcha, o.y);
    cam.lookAt(cam.position.x + xi, cam.position.y + Math.tan(pitch), cam.position.z + yi);
    luz.position.copy(cam.position); alvo.position.set(o.x + xi * 5, cam.position.y + Math.tan(pitch) * 5, o.y + yi * 5);
    const q=quadroLuzHorda(cenario,e.fase==="onda",t,disparo);
    nevoa.density=q.densidade; luz.intensity=q.lanterna; dentro.intensity=q.interior; recorte.intensity=q.recorte;
    brumas.forEach(({b,x,z},i)=>{
      b.visible=qualidade.nivel!=="baixa";
      b.position.x=x+Math.sin(t*.14+i*2)*1.1;b.position.z=z+Math.cos(t*.10+i)*.65;
    });
    auxiliares.visible = j.estado === "vivo";
    auxiliares.position.set(Math.sin(t * 9) * .018 * marcha, Math.cos(t * 15) * .022 * marcha - (j.energia?.recarregaAte ? .16 : 0), disparo*.060);
    auxiliares.rotation.set(disparo * .09, 0, ferido * .046);
    auxiliares.scale.setScalar(j.arma === "rifle" ? 1.15 : j.arma === "espingarda" ? 1.06 : .93);
    núcleo.rotation.y = t * 2.4 + disparo;
    dinâmicos.forEach(o => o.count=0);
    const vivos = e.jogadores.filter(j => j.estado === "vivo");
    for (const z of e.zumbis) {
      const p0 = posZ.get(z.id) ?? z, pos = interp(z, p0, a);
      const vivo = vivos.reduce<Pos | null>((k,q)=>!k || Math.hypot(q.x-pos.x,q.y-pos.y) < Math.hypot(k.x-pos.x,k.y-pos.y) ? q:k, null) ?? j;
      const emMov = Math.min(1, Math.hypot(z.x-p0.x,z.y-p0.y) * 19);
      const rot = emMov > .15 ? direcao(z.x-p0.x,z.y-p0.y) : direcao(vivo.x-z.x,vivo.y-z.y);
      figura(pos, rot, ALTURA_ALVO[z.tipo] / 1.7, t * (z.tipo === "corredor" ? 19 : 11) + z.id, FIBRA[z.tipo], COR[z.tipo], LUZ[z.tipo], .12 + emMov, z.tipo);
    }
    for (const a of e.jogadores) if (a.id !== j.id && a.estado !== "fora" && Math.hypot(a.x-j.x,a.y-j.y) > .59) {
      const p = posJ.get(a.id) ?? a;
      figura(interp(a, p, .76), direcao(a.mira.x,a.mira.y), .94, t * 14 + a.id, cores[a.id % 8] ?? "#77bede", "#b68b71", "#afe5fc", Math.min(1,Math.hypot(a.x-p.x,a.y-p.y)*10), a.estado);
    }
    for (const c of e.civis) if (c.hp > 0 && !c.salvo) {
      figura(c,direcao(j.x-c.x,j.y-c.y),.88,t*9+c.id,"#cda170","#c29a84","#fbf1c7",.44,"civil");
      inst(cargas,c.x,1.72+Math.sin(t*5)*.09,c.y,.12,.16,.12,t*.7,0,"#fff3a3");
    }
    for (const s of e.suprimentos ?? []) {
      const cor = s.tipo === "cura" ? "#97ffaf" : s.tipo === "pulso" ? "#d89fff" : "#91ebff";
      inst(cargas,s.x,.48+Math.sin(t*5+s.id)*.07,s.y,.19,.23,.19,t*1.7,0,cor);
    }
    for (const b of e.balas) inst(centelhas,b.x,b.z??1.36,b.y,.075,.060,.13,direcao(b.vx,b.vy));
    portas.forEach((tábuas,i)=>tábuas.forEach((m,k)=>m.visible=k < e.tabuas[i]));
    letreiros.forEach(placa => placa.visible = Math.hypot(placa.position.x-o.x, placa.position.z-o.y) > .80);
    dinâmicos.forEach(aplicar);
    if(pos.desenhar()){tela.style.visibility="";return true;}
    esconder();return false;
  }
  return { desenhar, esconder, destruir() {
    if (morto) return;
    morto = true;
    pos.destruir(); grupos.forEach(g=>g.dispose()); geos.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose()); textures.forEach(t=>t.dispose()); nord.destruir();
  } };
}

