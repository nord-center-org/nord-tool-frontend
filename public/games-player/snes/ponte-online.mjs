// A janela autenticada é a única ponte. O jogador não abre rede e não recebe
// ROM, token, URL ou bilhete via mensagens. Nunca responder com targetOrigin '*'.
import { shaDosBytes } from './sha256.mjs';
export { shaDosBytes };

export const PROTOCOLO_SNES = 1;
const NONCE = /^[a-f0-9]{32}$/;
const SHA = /^[a-f0-9]{64}$/;
const LIMITE_SEM_MENSAGENS = 15000;
const LIMITE_REPRISE = 18000;
const LIMITE_ESTADO = 1024*1024;
const ID_JOGO = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const temForma = (obj, chaves) => obj !== null && typeof obj === 'object' && !Array.isArray(obj)
  && Object.keys(obj).length === chaves.length && chaves.every(k=>Object.hasOwn(obj,k));

export function lerPartidaSnes(hash, jogo) {
  const achou = /^#online=([a-f0-9]{32})$/.exec(hash);
  if (!achou || typeof jogo !== 'string' || !ID_JOGO.test(jogo)) throw Error('Link da partida online inválido.');
  return { nonce: achou[1], jogo };
}

export const buildDoNucleo = async () => shaDosBytes(new TextEncoder().encode((await import('./lake/bytes.mjs')).default));

/**
 * A página autenticada abre #online=<nonce> e responde a hello somente se source, origin e nonce
 * conferirem. Envia init por postMessage, com 1 MessagePort transferido. O resto
 * da partida vive nessa porta. A SPA deve fechar a partida dos dois lados se
 * perder a janela, não receber pong ou receber encerrado.
 */
export function conectarJanelaSnes(nonce, { iniciar, aplicarEstado, comecar, quadro, encerrar, mostrarCodigo, aoVivo, lider }) {
  const origem = window.location.origin;
  const pai = window.parent !== window ? window.parent : window.opener;
  if (typeof nonce !== 'string' || !NONCE.test(nonce) || !pai || pai === window || pai.closed || !/^https?:\/\//.test(origem)) {
    throw Error('Abra a partida online pelo Nord Games.');
  }
  let troca = null, estadoAplicado = false;
  let porta, pronto = false, comecou = false, anfitriao = false, vaga = 0, espectador = false, reproduzindo = false, fechado = false, proximaEntrada = 0, ultimoQuadro = 0, ultimoSinal = performance.now();

  function terminar(motivo) {
    if (fechado) return;
    fechado = true;
    if (troca) {
      const atual = troca;
      troca = null;
      window.clearTimeout(atual.timer);
      // Em caso de sucesso, a aplicação navega este mesmo iframe para a nova sala.
      // Nada continua usando o núcleo ou estado da sala anterior.
      atual.falha(Error("A sala anterior foi fechada."));
    }
    window.clearInterval(timer);
    window.removeEventListener('message',receberInit);
    window.removeEventListener('pagehide',ocultar);
    if (porta) {
      try { porta.postMessage({t:'encerrado',motivo}); } finally { porta.close(); }
    }
    encerrar(motivo);
  }
  const ocultar = () => terminar('janela');
  function receberPorta(evento) {
    if (fechado) return;
    if (evento.ports.length !== 0) { terminar('protocolo');return; }
    const m = evento.data;
    if (temForma(m,['t']) && m.t==='ping') {
      ultimoSinal = performance.now();porta.postMessage({t:'pong'});return;
    }
    if (anfitriao && temForma(m,['t','codigo']) && m.t==='codigo' && typeof m.codigo==='string' && /^[A-HJ-NP-Z2-9]{4}$/.test(m.codigo)) {
      mostrarCodigo?.(m.codigo);return;
    }
    if (temForma(m,['t']) && m.t==='parar') { terminar('anfitriao');return; }
    if (m?.t==='lider' && temForma(m,['t','anfitriao', ...(typeof m.relogio === 'boolean' ? ['relogio'] : [])]) && typeof m.anfitriao==='boolean' && !espectador) {
      anfitriao = m.anfitriao;
      ultimoQuadro = ultimoSinal = performance.now();
      if (comecou) lider?.(anfitriao, m.relogio === true);
      return;
    }
    if (pronto && !comecou && !estadoAplicado && temForma(m,['t','shaEstado','bytes']) && m.t==='estado-inicial') {
      if (typeof m.shaEstado !== 'string' || !SHA.test(m.shaEstado) || !(m.bytes instanceof Uint8Array) ||
          m.bytes.byteLength < 64 || m.bytes.byteLength > LIMITE_ESTADO || typeof aplicarEstado !== 'function') {
        terminar('save');return;
      }
      try {
        aplicarEstado(m.bytes);
        estadoAplicado = true;
        ultimoSinal = performance.now();
        porta.postMessage({t:'estado-inicial-ok',shaEstado:m.shaEstado});
      } catch { terminar('save'); }
      return;
    }
    if (temForma(m,['t','motivo']) && m.t==='restaurar-erro' && typeof m.motivo==='string') {
      const atual = troca;
      if (!atual) return;
      troca = null;
      window.clearTimeout(atual.timer);
      atual.falha(Error(m.motivo));
      return;
    }
    if (pronto && !comecou && m?.t==='iniciar' &&
        temForma(m, ['t', ...(m.replay === true ? ['replay'] : []), ...(m.eco === true ? ['eco'] : []), ...(m.relogio === true ? ['relogio'] : [])])) {
      comecou = true;ultimoQuadro = ultimoSinal = performance.now();
      reproduzindo ||= m.replay === true;
      try { comecar(anfitriao, espectador, vaga, reproduzindo, m.eco === true, m.relogio === true); } catch { terminar('protocolo'); }
      return;
    }
    if (comecou && reproduzindo && temForma(m,['t']) && m.t==='ao-vivo') {
      reproduzindo = false;ultimoQuadro = ultimoSinal = performance.now();
      try { aoVivo?.(); porta.postMessage({t: "ao-vivo"}); } catch { terminar('protocolo'); }
      return;
    }
    if (comecou && temForma(m,['t','d']) && (m.t==='quadro' || (reproduzindo && m.t==='reprise-lote'))) {
      try {
        const lote = m.t === 'quadro' ? [m.d] : m.d;
        if (!Array.isArray(lote) || lote.length < 1 || lote.length > 32) { terminar('protocolo');return; }
        for (const d of lote) {
          if (reproduzindo && (!Array.isArray(d) || !Number.isSafeInteger(d[0]) || d[0] < 0 || d[0] >= LIMITE_REPRISE)) {
            terminar('protocolo');return;
          }
          const resultado = quadro(d);
          if (resultado==='aceito') {
            ultimoQuadro=ultimoSinal=performance.now();
            if (reproduzindo && d[0] % 64 === 63) porta.postMessage({t:'replay-ack',n:d[0]});
          } else if (resultado!=='repetido') {
            terminar(resultado==='encerrado'?'sincronia':'protocolo');return;
          }
        }
      } catch { terminar('sincronia'); }
      return;
    }
    terminar('protocolo');
  }
  function receberInit(evento) {
    if (fechado || porta || evento.source !== pai || evento.origin !== origem) return;
    const m = evento.data;
    const jogador = temForma(m,['t','v','nonce','sha256','anfitriao','vaga']);
    const observador = temForma(m,['t','v','nonce','sha256','anfitriao','vaga','espectador'])
      && m.espectador === true && m.anfitriao === false && m.vaga === -1;
    if ((!observador && (!jogador || !Number.isInteger(m.vaga) || m.vaga < 0 || m.vaga > 4)) || m.t !== 'nord-snes:init' || m.v !== PROTOCOLO_SNES
      || m.nonce !== nonce || typeof m.anfitriao !== 'boolean' || typeof m.sha256 !== 'string' || !SHA.test(m.sha256) || evento.ports.length !== 1
      || !(evento.ports[0] instanceof MessagePort)) return;
    anfitriao = m.anfitriao;
    vaga = m.vaga;
    espectador = reproduzindo = observador;
    porta = evento.ports[0];
    porta.onmessage = receberPorta;
    porta.onmessageerror = () => terminar('protocolo');
    // Suporte varia: o watchdog continua sendo a garantia caso close não seja emitido.
    porta.addEventListener('close',()=>terminar('ponte'));
    window.removeEventListener('message',receberInit);
    ultimoSinal = performance.now();
    void Promise.resolve().then(()=>iniciar(m.sha256)).then(r=>{
      if (fechado) return;
      if (!r || typeof r.pal !== 'boolean' || typeof r.build !== 'string' || !SHA.test(r.build)) {
        terminar('cartucho');return;
      }
      pronto = true;
      porta.postMessage({ t:'pronto',v:PROTOCOLO_SNES,sha256:m.sha256,pal:r.pal,build:r.build,eco:true,quadroVisivel:true,relogio:true });
    }).catch(()=>terminar('cartucho'));
  }
  const timer = window.setInterval(()=>{
    const agora = performance.now();
    if (pai.closed || agora-ultimoSinal>LIMITE_SEM_MENSAGENS) terminar('ponte');
    else if (comecou && agora-ultimoQuadro>135000) terminar('sincronia');
  },1000);
  window.addEventListener('message',receberInit);
  window.addEventListener('pagehide',ocultar);
  pai.postMessage({t:'nord-snes:hello',v:PROTOCOLO_SNES,nonce},origem);
  return {
    get ativo() { return !fechado; },
    mostrouQuadro() {
      if (comecou && !reproduzindo && !fechado) porta.postMessage({t:'quadro-visivel'});
    },
    entrada(mask) {
      if (comecou && !espectador && !reproduzindo && !fechado && Number.isInteger(mask) && mask>=0 && mask<=0xfff && proximaEntrada<Number.MAX_SAFE_INTEGER) {
        porta.postMessage({t:'entrada',n:proximaEntrada++,mask});
      }
    },
    pulso(q) {
      if (comecou && anfitriao && !espectador && !fechado && Number.isInteger(q) && q>=1 && q<=4) {
        porta.postMessage({t:'pulso',q});
      }
    },
    restaurarEmNovaSala(dados) {
      if (!comecou || espectador || fechado || reproduzindo || troca || !dados ||
          !SHA.test(dados.motor) || !SHA.test(dados.rom) || !(dados.estado instanceof Uint8Array) ||
          dados.estado.byteLength < 64 || dados.estado.byteLength > LIMITE_ESTADO) {
        return Promise.reject(Error('O save não pode ser carregado nesta sessão.'));
      }
      return new Promise((_ok, falha) => {
        // O êxito substitui o player; uma falha fica no diálogo atual.
        const timer = window.setTimeout(() => {
          troca = null;
          falha(Error('A nova sala demorou a responder. Confira as salas e tente novamente.'));
        }, 45000);
        troca = { falha, timer };
        const estado = dados.estado.slice();
        try { porta.postMessage({t:'restaurar-slot',host:anfitriao,dados:{...dados,estado}}, [estado.buffer]); }
        catch (erro) { troca = null; window.clearTimeout(timer); falha(erro); }
      });
    },
    fecharSala() {
      if (comecou && anfitriao && !espectador && !fechado) porta.postMessage({ t:'fechar-sala' });
    },
    terminar,
  };
}
