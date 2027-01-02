/* Adaptador do NordTool; o núcleo LakeSnes MIT fica em lake/. */
function log() {} // A ROM é local; não exibir ou enviar seu conteúdo.
function getByteRep(n) {return n.toString(16).padStart(2, "0");}
function getWordRep(n) {return n.toString(16).padStart(4, "0");}
function getLongRep(n) {return n.toString(16).padStart(6, "0");}
function clearArray(a) {a.fill(0);}

(() => {
  "use strict";
  // Old links must not open an offline game outside the Nord Games room.
  if (window.parent === window || !location.hash.startsWith("#online=")) {
    location.replace("/gestao/games?aba=biblioteca");
    return;
  }
  const el = id => document.getElementById(id);
  const input = el("rom"), jogar = el("jogar"), parar = el("parar"), guardar = el("guardar"), som = el("som");
  const estado = el("estado"), tela = el("output"), ctx = tela.getContext("2d");

  const player = el("player"), ajustes = el("ajustes"), telaCheia = el("tela-cheia");
  const gear = el("abrir-ajustes"), erroTelaCheia = el("erro-tela-cheia");
  const checkboxToque = ajustes.querySelector("[data-toque]");
  function mostrarSessao(ativa) {
    player.classList.toggle("jogando", ativa);
    el("sair-jogo").hidden = modoOnline || !ativa;
    el(ativa ? "sessao" : "preparo-estado").append(estado);

    telaCheia.hidden = !ativa || !document.fullscreenEnabled || typeof player.requestFullscreen !== "function";
    if (!ativa && document.fullscreenElement === player) void document.exitFullscreen().catch(() => {});
  }
  document.addEventListener("fullscreenchange", () => {
    telaCheia.textContent = document.fullscreenElement === player ? "Sair da tela cheia" : "Tela cheia";
  });
  telaCheia.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else await player.requestFullscreen();
      erroTelaCheia.hidden = true;
      ajustes.close();
    } catch { erroTelaCheia.hidden = false; }
  });
  ajustes.addEventListener("close", () => {
    if (player.classList.contains("jogando")) requestAnimationFrame(() => {
      if (!ajustes.open) tela.focus({ preventScroll: true });
    });
  });
  function ajustarControleInicial() {
    const chave = "@NordGames:snes:controle-explicito";
    let explicito = false;
    try { explicito = localStorage.getItem(chave) === "true"; } catch {}
    if (!explicito && !matchMedia("(any-pointer: coarse)").matches) checkboxToque.checked = false;
    player.classList.toggle("mostrar-controle", checkboxToque.checked);
    checkboxToque.addEventListener("change", () => {
      player.classList.toggle("mostrar-controle", checkboxToque.checked);
      try { localStorage.setItem(chave, "true"); } catch {}
    });
  }
  const img = ctx?.createImageData(512,480);
  let emu, audio, quadro, chave, revisao = 0, db, ocupado = false;
  const modoOnline = location.hash.startsWith("#online");
  el("sair-jogo").hidden = !modoOnline;
  let ponteOnline, reprodutorOnline, mascaraOnline = 0, ecoOnline = false;
  let espectadorOnline = false, emRepriseOnline = false, primeiroQuadroVisivel = false;
  let ultimoDesenhoOnline = 0;
  let janelaPulsos;
  let partidaOnline = false, anfitriaoOnline = false, proximoPulso, pedidosPendentes = 0, relogioOnline;
  const mostrar = mensagem => {estado.textContent = mensagem;};

  const alvos = [
    ["B","KeyZ",0,"B"], ["Y","KeyA",1,"Y"], ["Select","ShiftLeft",2,"Select"], ["Start","Enter",3,"Start"],
    ["↑","ArrowUp",4,"Cima"], ["↓","ArrowDown",5,"Baixo"], ["←","ArrowLeft",6,"Esquerda"], ["→","ArrowRight",7,"Direita"],
    ["A","KeyX",8,"A"], ["X","KeyS",9,"X"], ["L","KeyD",10,"L"], ["R","KeyC",11,"R"],
  ];
  const mapa = new Map(alvos.map(([,key,pos])=>[key,pos]));
  let controleGamepad;
  void import("../gamepad.mjs").then(({ instalarGamepads }) => {
    controleGamepad = instalarGamepads({
      painel: ajustes.querySelector("[data-gamepad]"), chave: "@NordGames:snes:gamepad",
      mapa: {up:"ArrowUp",down:"ArrowDown",left:"ArrowLeft",right:"ArrowRight",south:"KeyZ",east:"KeyX",west:"KeyA",north:"KeyS",
        select:"ShiftLeft",start:"Enter",l1:"KeyD",r1:"KeyC"},
      emitir: (code, pressionado) => { if(mapa.has(code)) entradaDaFonte(mapa.get(code), pressionado, "gamepad"); },
      ativo: () => !!emu && !espectadorOnline && player.classList.contains("jogando") && !ajustes.open,
      aoAbrirMenu:()=>{soltar();if(!ajustes.open)ajustes.showModal();},
      aoAtividade:()=>{player.classList.add("gamepad-conectado");controleVirtual?.soltar();},
      aoReconhecer: conectado => {
        player.classList.toggle("gamepad-conectado", conectado);
        if (conectado && matchMedia("(any-pointer: coarse)").matches) controleVirtual?.soltar();
      },
    });
  }).catch(() => {});
  player.addEventListener("pointerdown", e=>{
    if(e.pointerType==="touch"&&player.classList.contains("gamepad-conectado")){
      controleGamepad?.soltar();player.classList.remove("gamepad-conectado");
    }
  },true);
  window.addEventListener("pagehide", () => { controleVirtual?.soltar(); controleGamepad?.destruir(); });
  let controleVirtual;
  const fontes = Array.from({length:12},()=>new Set());
  function entradaDaFonte(pos, pressionado, fonte) {
    const ativas=fontes[pos], antes=ativas.size>0;
    if(pressionado)ativas.add(fonte);else ativas.delete(fonte);
    if(antes!==(ativas.size>0))botao(pos,ativas.size>0);
  }
  function botao(pos,pressionar) {
    if (!modoOnline) {
      if (pressionar) emu?.setPad1ButtonPressed(pos);
      else emu?.setPad1ButtonReleased(pos);
      return;
    }
    if (espectadorOnline) return;
    const bit = 1 << pos;
    const nova = pressionar ? mascaraOnline | bit : mascaraOnline & ~bit;
    if (partidaOnline && mascaraOnline !== nova) { mascaraOnline = nova; ponteOnline?.entrada(nova); }
  }
  function soltar() {
    controleVirtual?.soltar();
    controleGamepad?.soltar();
    for (const ativas of fontes) ativas.clear();
    if (modoOnline) {
      if (mascaraOnline) ponteOnline?.entrada(0);
      mascaraOnline = 0;
    } else {
      for (let i=0;i<12;i++) emu?.setPad1ButtonReleased(i);
    }
  }
  void import("./touch-controls.mjs").then(({ instalarControleVirtual }) => {
    controleVirtual = instalarControleVirtual({
      caixa: el("controles"), painel: ajustes.querySelector("[data-gamepad]")?.parentElement,
      ativo: () => !!emu && !espectadorOnline && player.classList.contains("mostrar-controle") && !el("controles").hidden && !ajustes.open
        && !(matchMedia("(any-pointer: coarse)").matches && player.classList.contains("gamepad-conectado")),
      emitir: (pos, ligado) => entradaDaFonte(pos, ligado, "toque"),
    });
  }).catch(() => {});
  for (const evento of ["keydown","keyup"]) tela.addEventListener(evento,e=>{
    if (!emu || !mapa.has(e.code)) return;
    e.preventDefault();
    entradaDaFonte(mapa.get(e.code),evento==="keydown","teclado");
  });
  tela.addEventListener("blur",soltar);
  window.addEventListener("blur",soltar);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)soltar();});
  let volumePreferido = 1;
  void import("../ajustes.mjs").then(({ instalarAjustes }) => instalarAjustes({
    chave: "@NordGames:snes:ajustes", tela, painel: el("ajustes"), botao: el("abrir-ajustes"),
    toque: el("controles"), soltar,
    volume: valor => { volumePreferido = valor; audio?.definirVolume(valor); },
  })).catch(() => {
    gear.addEventListener("click", () => { soltar(); if (!ajustes.open) ajustes.showModal(); });
  }).finally(ajustarControleInicial);

  let chavesSlotsSnes;
  let atualizarSlotsSnes = () => {};
  const donoSlotsSnes = import("../biblioteca.mjs").then(b => b.donoDaSessao).catch(() => () => "");
  let sessaoDonoDosSlotsSnes = () => "";
  void donoSlotsSnes.then(fn => { sessaoDonoDosSlotsSnes = fn; });
  void import("../rom-slots.mjs").then(({ montarSlotsEmulador }) => {
    atualizarSlotsSnes = montarSlotsEmulador({
      painel: ajustes,
      escopo: () => chavesSlotsSnes?.dono && chavesSlotsSnes.dono === sessaoDonoDosSlotsSnes() ? chavesSlotsSnes.escopo : null,
      podeSalvar: () => !!emu && partidaOnline && !espectadorOnline && !emRepriseOnline && reprodutorOnline?.aplicados > 0,
      podeCarregar: () => !!emu && partidaOnline && !espectadorOnline && !emRepriseOnline && !!ponteOnline?.ativo,
      async carregar(dados) {
        if (!chavesSlotsSnes || dados?.motor !== chavesSlotsSnes.build || dados?.rom !== chavesSlotsSnes.sha ||
            !(dados.estado instanceof Uint8Array)) throw Error("O save não corresponde ao cartucho e ao emulador desta partida.");
        const confirmacao = anfitriaoOnline
          ? "Encerrar esta sala para todos e abrir uma nova a partir do save? Quem estiver jogando terá que entrar na nova sala."
          : "Sair desta sala e abrir uma nova a partir do save? A sala atual continua para os outros jogadores.";
        if (!window.confirm(confirmacao)) return "A partida atual não foi alterada.";
        return ponteOnline.restaurarEmNovaSala(dados);
      },
      acaoCarregar: "Abrir sala",
      capturar: () => ({
        dados: {motor: chavesSlotsSnes.build, rom: chavesSlotsSnes.sha, estado: emu.capturarEstado()},
        detalhe: "Quadro " + reprodutorOnline.aplicados,
      }),
      ajuda: "Guarde o estado do cartucho neste navegador. Para retomar, abra uma nova sala: todos entram no mesmo estado, inclusive quem chegar depois.",
    });
  }).catch(() => {});
  function situacao() {
    jogar.disabled = modoOnline || !input.files.length || !!emu || ocupado || !ctx;
    input.disabled = modoOnline || !!emu || ocupado || !ctx;
    parar.hidden = !modoOnline || !anfitriaoOnline || espectadorOnline;
    parar.disabled = !partidaOnline || ocupado;
    if (modoOnline) parar.textContent = "Encerrar sala para todos";
    guardar.disabled = modoOnline || !emu?.cart?.hasSram || !db || ocupado;
    som.disabled = !emu;
    atualizarSom();
  }
  function selecionarCartucho(raw) {
    const dados = raw.length % 32768 === 512 ? raw.subarray(512) : raw;
    if (dados.length < 32768 || dados.length > 8388608 || dados.length % 32768) throw Error("Tamanho inválido para cartucho de Super Nintendo.");
    const opcoes = [[0x7fc0,false],[0xffc0,true]].filter(([i,hi]) => {
      const mode = dados[i+0x15], reset = dados[i+0x3c] | (dados[i+0x3d]<<8);
      return [hi?0x21:0x20,hi?0x31:0x30].includes(mode) && reset>=0x8000 &&
        dados[i+0x17]>=5 && dados[i+0x17]<=13 && dados[i+0x18]<=8;
    });
    if (opcoes.length !== 1) throw Error("Não foi possível identificar um cartucho LoROM ou HiROM.");
    const [[i,hi]] = opcoes;
    if (dados[i+0x16]>2) throw Error("Este cartucho usa um chip especial não suportado pelo piloto.");
    return {dados,hi};
  }
  function abrirBanco() {
    return new Promise((resolve,reject)=>{
      const r = indexedDB.open("nord-games-snes-sram",1);
      r.onupgradeneeded = () => r.result.createObjectStore("saves");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
      r.onblocked = () => reject(Error("Armazenamento do save indisponível."));
    });
  }
  function lerSave() {
    return new Promise((resolve,reject)=>{
      const r = db.transaction("saves").objectStore("saves").get(chave);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  function gravarSave(bytes) {
    return new Promise((resolve,reject)=>{
      const tx = db.transaction("saves","readwrite"), loja = tx.objectStore("saves");
      const r = loja.get(chave);
      let conflito = false;
      r.onsuccess = () => {
        const anterior = r.result;
        if ((anterior?.rev??0)!==revisao) {conflito = true;tx.abort();return;}
        loja.put({rev:revisao+1,dados:bytes,anterior:anterior?.dados},chave);
      };
      tx.oncomplete = () => resolve(revisao+1);
      tx.onabort = () => reject(Error(conflito ? "Outro player salvou este jogo. Sua cópia não foi sobrescrita." : "Não consegui gravar. O save anterior foi mantido."));
    });
  }
  input.addEventListener("change",situacao);
  let querSom = true;
  try { querSom = localStorage.getItem("@NordGames:snes:som") !== "desligado"; } catch {}
  const estadoSom = el("estado-som");
  function atualizarSom() {
    const ativo = audio?.actx?.state === "running";
    som.textContent = ativo ? "Silenciar" : "Ativar som";
    estadoSom.textContent = ativo ? "Som ativo." : !querSom ? "Som desligado." : "Se o navegador bloquear o som, toque ou pressione uma tecla no jogo.";
  }
  function habilitarSom() {
    if (!emu || !querSom || emRepriseOnline) return;
    try {
      if (!audio) {
        const novo = new AudioHandler(emu.pal ? 50 : 60);
        if (!novo.hasAudio) throw Error();
        novo.definirVolume(volumePreferido);novo.start();
        novo.actx.addEventListener("statechange", atualizarSom);
        audio = novo;
      }
      if (audio.actx.state !== "running") void audio.actx.resume().catch(atualizarSom);
    } catch { estadoSom.textContent = "Som indisponível neste navegador."; }
  }
  som.addEventListener("click",()=>{
    if (!emu) return;
    querSom = audio?.actx?.state !== "running";
    try { localStorage.setItem("@NordGames:snes:som", querSom ? "ligado" : "desligado"); } catch {}
    if (querSom) habilitarSom();
    else {
      audio?.stop();void audio?.actx?.close().catch(()=>{});
      audio=undefined;
    }
    situacao();
  });
  function tentarSomComGesto(e) {
    if (e.isTrusted && !ajustes.open) habilitarSom();
  }
  player.addEventListener("pointerdown", tentarSomComGesto);
  player.addEventListener("pointerup", tentarSomComGesto);
  player.addEventListener("click", tentarSomComGesto);
  player.addEventListener("keydown", tentarSomComGesto);
  function sair() {
    cancelAnimationFrame(quadro);soltar();emu?.close();
    audio?.stop();void audio?.actx?.close().catch(()=>{});
    audio=undefined;emu=undefined;db?.close();db=undefined;chave=undefined;revisao=0;
    if (ajustes.open) ajustes.close();
    chavesSlotsSnes=undefined;void atualizarSlotsSnes();
    mostrarSessao(false);situacao();
  }
  function voltarBiblioteca() {
    if (modoOnline && partidaOnline && !espectadorOnline && !window.confirm("Voltar ao NordTool pode desconectar esta janela da partida. Voltar mesmo assim?")) return;
    if (!modoOnline && emu?.cart.hasSram && !window.confirm("Voltar sem guardar? O progresso não salvo será perdido.")) return;
    if (!modoOnline) sair();
    if (modoOnline && window.parent !== window) { ponteOnline?.terminar("jogador"); return; }
    location.assign("/gestao/games?aba=biblioteca");
  }
  el("sair-jogo").addEventListener("click", voltarBiblioteca);
  el("voltar-biblioteca").addEventListener("click", voltarBiblioteca);
  parar.addEventListener("click",()=>{
    if (partidaOnline && anfitriaoOnline && !espectadorOnline && window.confirm("Encerrar a sala para todos?")) ponteOnline?.fecharSala();
  });
  window.addEventListener("beforeunload",e=>{
    if (!modoOnline && emu?.cart.hasSram) {e.preventDefault();e.returnValue=true;}
  });
  guardar.addEventListener("click",async()=>{
    if (modoOnline || !emu?.cart.hasSram || !db || ocupado) return;
    ocupado=true;situacao();
    try {revisao=await gravarSave(emu.cart.sram.slice());mostrar("Save guardado neste navegador.");}
    catch(e) {mostrar(e.message);}
    finally {ocupado=false;situacao();tela.focus();}
  });
  async function iniciar(arquivo, escopo = "") {
    if (modoOnline || !arquivo || ocupado || emu || !ctx) return;
    ocupado=true;situacao();
    try {
      if(!/\.(sfc|smc)$/i.test(arquivo.name)||arquivo.size<32768||arquivo.size>8389120) throw Error("Escolha um arquivo .sfc ou .smc de até 8 MiB.");
      const {dados}=selecionarCartucho(new Uint8Array(await arquivo.arrayBuffer()));
      const {criarMotor}=await import("./lake/motor.mjs");
      const motor = await criarMotor(dados,{multitap:true});
      const intervalo = 1000 / (motor.pal ? 50 : 60);
      let nota = "";
      if (motor.cart.hasSram) {
        try {
          const hash = await crypto.subtle.digest("SHA-256",dados);
          chave=escopo+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");
          db=await abrirBanco();
          const s=await lerSave();
          if(s) {
            if(!(s.dados instanceof Uint8Array)||s.dados.length!==motor.cart.sram.length) throw Error("Save incompatível.");
            motor.cart.sram.set(s.dados);revisao=s.rev;nota=" · Save restaurado";
          }
        } catch {
          db?.close();db=undefined;nota=" · Save local indisponível; não grave progresso importante nesta sessão";
        }
      }
      emu=motor;mostrarSessao(true);
      if (navigator.userActivation?.isActive) habilitarSom();
      mostrar("Em execução: "+arquivo.name+nota);tela.focus();
      let proximo=0;
      const desenhar = t => {
        if(!emu) return;
        try {
          if(t>=proximo) {
            if(t-proximo>2*intervalo) proximo=t;
            proximo+=intervalo;
            emu.runFrame(false);emu.setPixels(img.data);ctx.putImageData(img,0,0);
            if(audio?.actx?.state === "running") {emu.setSamples(audio.sampleBufferL,audio.sampleBufferR,audio.samplesPerFrame);audio.nextBuffer();}
          }
          quadro=requestAnimationFrame(desenhar);
        } catch {sair();mostrar("A emulação parou. Este arquivo pode não ser compatível.");}
      };
      quadro=requestAnimationFrame(desenhar);
    } catch(e) {sair();mostrar(e.message || "Não foi possível abrir esse jogo.");}
    finally {ocupado=false;situacao();}
  }
  jogar.addEventListener("click", () => void iniciar(input.files[0]));
  situacao();
  const jogo = new URLSearchParams(location.search).get("jogo");
  function pedirPulsoOnline() {
    if (!emu || !reprodutorOnline || !partidaOnline || !anfitriaoOnline) return;
    const agora = performance.now(), passo = 1000/(emu.pal ? 50 : 60);
    proximoPulso ??= agora;
    if (agora < proximoPulso) return;
    const devidos = Math.floor((agora-proximoPulso)/passo)+1;
    const vagas = ecoOnline ? janelaPulsos.vagas(passo,reprodutorOnline.pendentes) : 8-pedidosPendentes-reprodutorOnline.pendentes;
    const q = Math.min(4,devidos,vagas);
    if (q>0) { if (ecoOnline) janelaPulsos.registrar(agora,q); else pedidosPendentes+=q; ponteOnline.pulso(q); }
    proximoPulso = devidos>4 ? agora+passo : proximoPulso+devidos*passo;
  }
  function desenharOnline() {
    quadro = undefined;
    if (!emu || !partidaOnline || emRepriseOnline || (document.hidden && primeiroQuadroVisivel) || !reprodutorOnline?.aplicados) return;
    try {
      emu.setPixels(img.data);
      ctx.putImageData(img,0,0);
      ultimoDesenhoOnline = performance.now();
      if (!primeiroQuadroVisivel) {
        primeiroQuadroVisivel = true;
        ponteOnline?.mostrouQuadro?.();
      }
    } catch { ponteOnline?.terminar("sincronia"); }
  }
  function agendarImagemOnline() {
    // O primeiro quadro libera a camada de preparo; não pode depender do compositor
    // do iframe já estar animando. Depois, mantém um desenho por refresh.
    if (!primeiroQuadroVisivel) desenharOnline();
    else if (!document.hidden && quadro !== undefined && performance.now() - ultimoDesenhoOnline > 100) {
      // Se o WebView adiar a composição, não fique preso num quadro inicial preto.
      cancelAnimationFrame(quadro);
      desenharOnline();
    } else if (quadro === undefined) quadro=requestAnimationFrame(desenharOnline);
  }
  async function abrirOnline() {
    el("rom-label").hidden = input.hidden = jogar.hidden = guardar.hidden = true;
    el("online-info").hidden = false;
    el("ajustes-online").hidden = true;
    el("voltar-biblioteca").textContent = "Sair da partida";
    if (!ctx) { mostrar("Este navegador não conseguiu abrir a partida online."); return; }
    ocupado = true;situacao();
    mostrar("Conectando à janela do Nord Games…");
    try {
      const [ponte, pulsos] = await Promise.all([import('./ponte-online.mjs'), import('./lake/pulsos.mjs')]);
      janelaPulsos = pulsos.criarJanelaDePulsosSnes();
      const {nonce} = ponte.lerPartidaSnes(location.hash,jogo);
      // O núcleo é público e pode compilar enquanto a ponte negocia. A ROM só
      // é tocada após o init autenticado, e só entra no núcleo após validar o hash.
      const motorPronto = import("./lake/motor.mjs").then(async motor => {
        await motor.precompilarMotor();
        return motor;
      });
      void motorPronto.catch(() => {}); // A janela pode fechar antes do init.
      ponteOnline = ponte.conectarJanelaSnes(nonce,{
        async iniciar(sha256) {
          const validarCartucho = async () => {
            const biblioteca = await import("../biblioteca.mjs");
            const arquivo = await biblioteca.abrirDaBiblioteca(jogo,"snes");
            if (!/\.(sfc|smc)$/i.test(arquivo.name) || arquivo.size<32768 || arquivo.size>8389120) throw Error("Cartucho inválido.");
            const bytes = await arquivo.arrayBuffer();
            if (await ponte.shaDosBytes(bytes) !== sha256) throw Error("Cartucho incompatível com a partida.");
            return selecionarCartucho(new Uint8Array(bytes)).dados;
          };
          const [motor,lockstep,build,dados] = await Promise.all([
            motorPronto, import("./lake/lockstep.mjs"), ponte.buildDoNucleo(), validarCartucho(),
          ]);
          if (!ponteOnline.ativo) return;
          const dono = await donoSlotsSnes.then(fn => fn());
          const maquina = await motor.criarMotor(dados,{multitap:true});
          if (!ponteOnline.ativo) { maquina.close();return; }
          maquina.cart.sram.fill(0);
          emu = maquina;
          chavesSlotsSnes = {dono, escopo: "snes:" + dono + ":" + sha256, build, sha: sha256};
          reprodutorOnline = lockstep.criarReprodutorLockstep(emu,undefined,5);
          ocupado = false;situacao();
          mostrar("Cartucho pronto. Aguardando a partida online…");
          tela.focus();
          return {pal:emu.pal,build};
        },
        aplicarEstado(bytes) {
          if (!emu || partidaOnline) throw Error("O núcleo não está pronto para receber o save.");
          emu.restaurarEstado(bytes);
          // O save pode ter sido feito enquanto alguém segurava um botão.
          // O primeiro quadro da sala nova nasce com máscaras zeradas para todos.
          for (let pad=1; pad<=5; pad++) for (let tecla=0; tecla<12; tecla++) emu.setPadButtonReleased(pad,tecla);
        },
        comecar(anfitriao, espectador, vaga, replay, eco, relogioServidor) {
          ecoOnline = eco === true;
          espectadorOnline = espectador;
          emRepriseOnline = replay;
          player.classList.toggle("assistindo", espectador);
          partidaOnline = true;
          anfitriaoOnline = anfitriao;
          proximoPulso = undefined;
          pedidosPendentes = 0; janelaPulsos.limpar();
          mostrarSessao(true);
          situacao();
          el("online-papel").textContent = espectador ? "Espectador" : "Player " + (vaga+1);
          mostrar("Partida online iniciando…");
          tela.focus({preventScroll:true});
          void atualizarSlotsSnes();
          if (!espectador) habilitarSom();
          if (anfitriao && !relogioServidor) { pedirPulsoOnline(); relogioOnline = window.setInterval(pedirPulsoOnline, 10); }
        },
        lider(agoraHospeda, relogioServidor) {
          anfitriaoOnline = agoraHospeda;
          proximoPulso = undefined;
          pedidosPendentes = 0; janelaPulsos.limpar();
          window.clearInterval(relogioOnline);
          if (agoraHospeda && !relogioServidor) relogioOnline = window.setInterval(pedirPulsoOnline, 10);
          ponteOnline.entrada(mascaraOnline);
          situacao();
        },
        aoVivo() {
          emRepriseOnline = false;
          mostrar(espectadorOnline ? "Assistindo ao vivo." : "Controle ativo. Você entrou na partida.");
          habilitarSom();
          agendarImagemOnline();
        },
        quadro(pacote) {
          const recebeu = reprodutorOnline?.receber(pacote);
          if (recebeu === "aceito") {
            if (anfitriaoOnline && ecoOnline) janelaPulsos.confirmar(performance.now()); else pedidosPendentes = Math.max(0,pedidosPendentes-1);
            // A ordem da emulação é a do protocolo, não a frequência de
            // pintura da aba. Uma pausa de render não enche a fila do convidado.
            reprodutorOnline.avancar();
            if (emRepriseOnline) return recebeu;
            if (!espectadorOnline && reprodutorOnline.aplicados===1) mostrar("Partida online em execução.");
            if (audio?.actx?.state === "running") { emu.setSamples(audio.sampleBufferL,audio.sampleBufferR,audio.samplesPerFrame);audio.nextBuffer(); }
            agendarImagemOnline();
          }
          return recebeu;
        },
        encerrar(motivo) {
          window.clearInterval(relogioOnline);
          partidaOnline=false;anfitriaoOnline=false;pedidosPendentes=0;ecoOnline=false;
          espectadorOnline=emRepriseOnline=false;
          player.classList.remove("assistindo");
          reprodutorOnline?.desconectar();reprodutorOnline=undefined;
          ocupado=false;
          sair();
          if (motivo === "cartucho") mostrar("Não foi possível validar o cartucho desta partida. Abra novamente pela biblioteca.");
          else if (motivo === "save") mostrar("O save não pôde ser aplicado a este cartucho.");
          else mostrar("Partida online encerrada. Volte ao Nord Games para abrir outra.");
        },
      });
    } catch(e) {
      ocupado=false;
      situacao();
      mostrar(e instanceof Error ? e.message : "Não foi possível abrir a partida online.");
    }
  }
  if (modoOnline) {
    void abrirOnline();
  } else if (jogo && ctx) {
    mostrar("Abrindo a biblioteca…");
    ocupado=true;situacao();
    void import("../biblioteca.mjs").then(async b=>{
      const dono = b.donoDaSessao();
      const arquivo = await b.abrirDaBiblioteca(jogo,"snes");
      ocupado=false;
      return iniciar(arquivo,dono+":");
    }).catch(e=>{
      ocupado=false;situacao();
      mostrar(e.message || "Não foi possível abrir o jogo da biblioteca.");
    });
  }
})();
