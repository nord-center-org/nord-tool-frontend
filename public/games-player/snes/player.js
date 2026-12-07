/* Adaptador do NordTool; o núcleo LakeSnes MIT fica em lake/. */
function log() {} // A ROM é local; não exibir ou enviar seu conteúdo.
function getByteRep(n) {return n.toString(16).padStart(2, "0");}
function getWordRep(n) {return n.toString(16).padStart(4, "0");}
function getLongRep(n) {return n.toString(16).padStart(6, "0");}
function clearArray(a) {a.fill(0);}

(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const input = el("rom"), jogar = el("jogar"), parar = el("parar"), guardar = el("guardar"), som = el("som");
  const estado = el("estado"), tela = el("output"), ctx = tela.getContext("2d");
  const img = ctx?.createImageData(512,480);
  let emu, audio, quadro, chave, revisao = 0, db, ocupado = false;
  const mostrar = mensagem => {estado.textContent = mensagem;};

  const alvos = [
    ["B","KeyZ",0,"B"], ["Y","KeyA",1,"Y"], ["Select","ShiftLeft",2,"Select"], ["Start","Enter",3,"Start"],
    ["↑","ArrowUp",4,"Cima"], ["↓","ArrowDown",5,"Baixo"], ["←","ArrowLeft",6,"Esquerda"], ["→","ArrowRight",7,"Direita"],
    ["A","KeyX",8,"A"], ["X","KeyS",9,"X"], ["L","KeyD",10,"L"], ["R","KeyC",11,"R"],
  ];
  const mapa = new Map(alvos.map(([,key,pos])=>[key,pos]));
  let liberadores = [];
  function soltar() {
    for (let i=0;i<12;i++) emu?.setPad1ButtonReleased(i);
    for (const desligar of liberadores) desligar();
  }
  for (const [rotulo,,pos,nome] of alvos) {
    const b = document.createElement("button");
    b.type = "button";b.textContent = rotulo;b.setAttribute("aria-label",nome);
    const dedos = new Set();
    const fim = e => {
      if (dedos.delete(e.pointerId) && !dedos.size) {
        emu?.setPad1ButtonReleased(pos);b.removeAttribute("data-held");
      }
    };
    b.addEventListener("pointerdown",e=>{
      if (!emu) return;
      e.preventDefault();b.setPointerCapture(e.pointerId);dedos.add(e.pointerId);
      emu.setPad1ButtonPressed(pos);b.setAttribute("data-held","");
    });
    for (const tipo of ["pointerup","pointercancel","lostpointercapture"]) b.addEventListener(tipo,fim);
    liberadores.push(()=>{dedos.clear();b.removeAttribute("data-held");});
    el("controles").append(b);
  }
  for (const evento of ["keydown","keyup"]) tela.addEventListener(evento,e=>{
    if (!emu || !mapa.has(e.code)) return;
    e.preventDefault();
    if (evento==="keydown") emu.setPad1ButtonPressed(mapa.get(e.code));
    else emu.setPad1ButtonReleased(mapa.get(e.code));
  });
  tela.addEventListener("blur",soltar);
  window.addEventListener("blur",soltar);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)soltar();});
  let volumePreferido = 1;
  void import("../ajustes.mjs").then(({ instalarAjustes }) => instalarAjustes({
    chave: "@NordGames:snes:ajustes", tela, painel: el("ajustes"), botao: el("abrir-ajustes"),
    toque: el("controles"), soltar,
    volume: valor => { volumePreferido = valor; audio?.definirVolume(valor); },
  })).catch(() => { el("abrir-ajustes").hidden = true; });

  function situacao() {
    jogar.disabled = !input.files.length || !!emu || ocupado || !ctx;
    input.disabled = !!emu || ocupado || !ctx;
    parar.disabled = !emu || ocupado;
    guardar.disabled = !emu?.cart?.hasSram || !db || ocupado;
    som.disabled = !emu;
    som.textContent = audio ? "Silenciar" : "Ativar som";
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
  som.addEventListener("click",()=>{
    if (!emu) return;
    if (audio) {
      audio.stop();void audio.actx?.close().catch(()=>{});
      audio=undefined;situacao();return;
    }
    try {
      audio = new AudioHandler(emu.pal ? 50 : 60);
      if (!audio.hasAudio) throw Error();
      audio.definirVolume(volumePreferido);audio.start();
      void audio.actx.resume().catch(()=>mostrar("Não foi possível ativar o som."));
    } catch {
      audio=undefined;mostrar("Som indisponível neste navegador.");
    }
    situacao();
  });
  function sair() {
    cancelAnimationFrame(quadro);soltar();emu?.close();
    audio?.stop();void audio?.actx?.close().catch(()=>{});
    audio=undefined;emu=undefined;db?.close();db=undefined;chave=undefined;revisao=0;situacao();
  }
  parar.addEventListener("click",()=>{
    if (emu?.cart.hasSram && !window.confirm("Encerrar? O progresso que você não guardou será perdido.")) return;
    sair();mostrar("Sessão encerrada. Escolha outro arquivo ou abra o mesmo jogo.");
  });
  window.addEventListener("beforeunload",e=>{
    if (emu?.cart.hasSram) {e.preventDefault();e.returnValue=true;}
  });
  guardar.addEventListener("click",async()=>{
    if (!emu?.cart.hasSram || !db || ocupado) return;
    ocupado=true;situacao();
    try {revisao=await gravarSave(emu.cart.sram.slice());mostrar("Save guardado neste navegador.");}
    catch(e) {mostrar(e.message);}
    finally {ocupado=false;situacao();tela.focus();}
  });
  async function iniciar(arquivo, escopo = "") {
    if (!arquivo || ocupado || emu || !ctx) return;
    ocupado=true;situacao();
    try {
      if(!/\.(sfc|smc)$/i.test(arquivo.name)||arquivo.size<32768||arquivo.size>8389120) throw Error("Escolha um arquivo .sfc ou .smc de até 8 MiB.");
      const {dados}=selecionarCartucho(new Uint8Array(await arquivo.arrayBuffer()));
      const {criarMotor}=await import("./lake/motor.mjs");
      const motor = await criarMotor(dados);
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
      emu=motor;mostrar("Em execução: "+arquivo.name+nota);tela.focus();
      let proximo=0;
      const desenhar = t => {
        if(!emu) return;
        try {
          if(t>=proximo) {
            if(t-proximo>2*intervalo) proximo=t;
            proximo+=intervalo;
            emu.runFrame(false);emu.setPixels(img.data);ctx.putImageData(img,0,0);
            if(audio) {emu.setSamples(audio.sampleBufferL,audio.sampleBufferR,audio.samplesPerFrame);audio.nextBuffer();}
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
  if (jogo && ctx) {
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
