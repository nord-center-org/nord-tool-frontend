export { shaDosBytes } from './snes/sha256.mjs';
// Biblioteca privada deste navegador. Nenhuma ROM é enviada pela rede.
const banco = 'nordtool-jogos-locais';
const tabela = 'jogos';
const pasta = 'nordtool-roms-v1';
const maxSnes = 8 * 1024 * 1024 + 512;
const maxPs2 = 9 * 1024 * 1024 * 1024;
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const req = r => new Promise((ok, falha) => {
  r.onsuccess = () => ok(r.result);
  r.onerror = () => falha(r.error);
});
async function transacao(modo, fn) {
  const abertura = indexedDB.open(banco, 1);
  abertura.onupgradeneeded = () => abertura.result.createObjectStore(tabela, { keyPath:'id' }).createIndex('dono', 'dono');
  const db = await req(abertura);
  try {
    const tx = db.transaction(tabela, modo);
    const final = new Promise((ok, falha) => {
      tx.oncomplete = ok;
      tx.onabort = () => falha(tx.error || Error('O navegador cancelou a operação.'));
    });
    const [resultado] = await Promise.all([req(fn(tx.objectStore(tabela))), final]);
    return resultado;
  } finally { db.close(); }
}
async function diretorio(criar = false) {
  if (!navigator.storage?.getDirectory) throw Error('O armazenamento local não está disponível neste navegador.');
  return (await navigator.storage.getDirectory()).getDirectoryHandle(pasta, {create:criar});
}

export function donoDaSessao() {
  try {
    const s = JSON.parse(sessionStorage.getItem('@NordTool:sessao') || 'null');
    const id = Number(s?.usuario?.id);
    return s?.token && Number.isSafeInteger(id) && id > 0 && Date.parse(s.expiraEm) > Date.now() ? String(id) : '';
  } catch { return ''; }
}

export async function listar(dono) {
  if (!dono) return [];
  return (await transacao('readonly', t => t.index('dono').getAll(dono))).sort((a,b) => b.criado - a.criado);
}

export async function validarArquivo(arquivo) {
  const ext = arquivo.name.split('.').pop()?.toLowerCase();
  const tipo = ext === 'iso' ? 'ps2' : ext === 'sfc' || ext === 'smc' ? 'snes' : '';
  if (!tipo) throw Error('Escolha um cartucho .sfc/.smc ou um disco .iso.');
  if (tipo === 'snes' && (arquivo.size < 32768 || arquivo.size > maxSnes || ![0,512].includes(arquivo.size % 32768))) {
    throw Error('O tamanho não corresponde a um cartucho Super Nintendo de até 8 MiB.');
  }
  if (tipo === 'ps2') {
    if (arquivo.size < 65536 || arquivo.size > maxPs2 || arquivo.size % 2048 !== 0) throw Error('A ISO precisa ter setores de 2 KiB e até 9 GiB.');
    const identificador = await arquivo.slice(32768, 32775).arrayBuffer();
    const marca = new Uint8Array(identificador);
    if (String.fromCharCode(...marca.slice(1,6)) !== 'CD001') throw Error('A imagem não contém um disco ISO9660 compatível.');
  }
  return tipo;
}

function idCartucho() {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, x => x.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

export async function importar(dono, arquivo, progresso) {
  if (!dono || dono !== donoDaSessao()) throw Error('Entre na sua conta para importar um jogo.');
  const tipo = await validarArquivo(arquivo);
  const id = tipo === 'snes' ? idCartucho() : crypto.randomUUID();
  const minimo = await navigator.storage?.estimate?.();
  if (typeof minimo?.quota === 'number' && typeof minimo?.usage === 'number' && minimo.quota - minimo.usage < arquivo.size) {
    throw Error('Falta espaço neste navegador para guardar o jogo.');
  }
  const registro = {id,dono,tipo,nome:arquivo.name,bytes:arquivo.size,criado:Date.now()};
  // Na rede local HTTP, IndexedDB aceita blobs mesmo quando OPFS não está disponível.
  if (tipo === 'snes' && !navigator.storage?.getDirectory) {
    if (dono !== donoDaSessao()) throw Error('A sessão mudou durante a importação.');
    await transacao('readwrite', t => t.add({...registro, arquivoSnes: arquivo.slice(0)}));
    progresso?.(100);
    return registro;
  }
  const dir = await diretorio(true);
  const handle = await dir.getFileHandle(id, {create:true});
  let writer;
  try {
    writer = await handle.createWritable();
    const bloco = 4 * 1024 * 1024;
    for (let inicio=0; inicio<arquivo.size; inicio+=bloco) {
      await writer.write(arquivo.slice(inicio,inicio+bloco));
      progresso?.(Math.min(99, Math.floor((inicio+bloco)*100/arquivo.size)));
    }
    await writer.close();
    if (dono !== donoDaSessao()) throw Error('A sessão mudou durante a importação.');
    if ((await handle.getFile()).size !== arquivo.size) throw Error('O navegador não guardou o arquivo inteiro.');
    await transacao('readwrite', t => t.add(registro));
    void navigator.storage.persist?.().catch(() => {});
    return registro;
  } catch (e) {
    await writer?.abort().catch(() => {});
    await dir.removeEntry(id).catch(() => {});
    throw e;
  }
}

export async function abrirDaBiblioteca(id, tipo) {
  const dono = donoDaSessao();
  if (!uuid.test(id) || !dono) throw Error('Abra o jogo pela sua biblioteca do Nord Games.');
  const r = await transacao('readonly', t => t.get(id));
  if (!r || r.dono !== dono || r.tipo !== tipo) throw Error('Este jogo não está na sua biblioteca.');
  const arquivo = r.arquivoSnes instanceof Blob && r.tipo === 'snes'
    ? r.arquivoSnes : await (await (await diretorio()).getFileHandle(r.arquivoId ?? r.id)).getFile();
  if (arquivo.size !== r.bytes) throw Error('A cópia deste jogo está incompleta. Importe o arquivo novamente.');
  return new File([arquivo], r.nome, {lastModified:arquivo.lastModified});
}

/** Título de exibição: não altera o nome físico, o ID, o cartucho nem o save. */
export async function renomear(dono, id, nome) {
  function autorizado() {
    if (!dono || dono !== donoDaSessao() || !uuid.test(id)) return false;
    try {
      const s = JSON.parse(sessionStorage.getItem('@NordTool:sessao') || 'null');
      return s?.usuario?.permissoes?.some(p => p.cdModulo === 'GAMES' && p.cdAcao === 'ADMIN') === true;
    } catch { return false; }
  }
  if (!autorizado()) throw Error('Apenas administradores podem alterar o nome.');
  const titulo = typeof nome === 'string' ? nome.trim().replace(/\.(?:sfc|smc|iso)$/i, '').trim() : '';
  if (!titulo || titulo.length > 120 || /[\p{Cc}]/u.test(titulo)) throw Error('Digite um título válido de até 120 caracteres.');
  let atualizado;
  await transacao('readwrite', loja => {
    const consulta = loja.get(id);
    consulta.addEventListener('success', () => {
      const jogo = consulta.result;
      if (!autorizado() || jogo?.dono !== dono || jogo.idConta) return;
      atualizado = { ...jogo, titulo };
      loja.put(atualizado);
    });
    return consulta;
  });
  if (!atualizado) throw Error('Jogo não encontrado neste aparelho ou vinculado ao catálogo.');
  return atualizado;
}

/** Troca apenas a cópia local de PS2. Publica a nova referência só após concluir a gravação. */
export async function trocarIso(dono, id, arquivo, progresso) {
  const sessaoValida = () => dono && dono === donoDaSessao();
  if (!sessaoValida() || !uuid.test(id)) throw Error('Entre na sua conta para trocar a ISO.');
  if (await validarArquivo(arquivo) !== 'ps2') throw Error('Escolha uma imagem .iso de PlayStation 2.');
  if (!navigator.locks) throw Error('Este navegador não consegue trocar o disco com segurança.');
  return navigator.locks.request('nordtool-disco-' + id, async () => {
    const registro = await transacao('readonly', t => t.get(id));
    if (!sessaoValida() || registro?.dono !== dono || registro.tipo !== 'ps2' || registro.idConta) {
      throw Error('Só é possível trocar a ISO de um jogo local da sua biblioteca.');
    }
    const espaco = await navigator.storage?.estimate?.();
    if (typeof espaco?.quota === 'number' && typeof espaco?.usage === 'number' && espaco.quota - espaco.usage < arquivo.size) {
      throw Error('Falta espaço para gravar o novo disco sem apagar o atual.');
    }
    const dir = await diretorio();
    const anterior = registro.arquivoId ?? id;
    const arquivoId = crypto.randomUUID();
    let writer, atualizado;
    try {
      const handle = await dir.getFileHandle(arquivoId, {create:true});
      writer = await handle.createWritable();
      const bloco = 4 * 1024 * 1024;
      for (let inicio=0; inicio<arquivo.size; inicio+=bloco) {
        if (!sessaoValida()) throw Error('A sessão mudou durante a troca.');
        await writer.write(arquivo.slice(inicio,inicio+bloco));
        progresso?.(Math.min(99, Math.floor((inicio+bloco)*100/arquivo.size)));
      }
      await writer.close();
      if ((await handle.getFile()).size !== arquivo.size) throw Error('A nova ISO não foi gravada inteira.');
      await transacao('readwrite', loja => {
        const consulta = loja.get(id);
        consulta.addEventListener('success', () => {
          const atual = consulta.result;
          if (!sessaoValida() || atual?.dono !== dono || atual.tipo !== 'ps2' || atual.idConta || (atual.arquivoId ?? id) !== anterior) return;
          atualizado = {...atual, arquivoId, nome:arquivo.name, bytes:arquivo.size, titulo:atual.titulo ?? atual.nome.replace(/\.iso$/i, '')};
          loja.put(atualizado);
        });
        return consulta;
      });
      if (!atualizado) throw Error('A biblioteca mudou. A ISO anterior não foi substituída.');
    } catch (e) {
      await writer?.abort().catch(() => {});
      await dir.removeEntry(arquivoId).catch(() => {});
      throw e;
    }
    // Só a cópia anterior deste jogo no armazenamento do navegador. O arquivo de origem não é modificado.
    await dir.removeEntry(anterior).catch(() => {});
    return atualizado;
  });
}

export async function remover(dono, id) {
  if (!uuid.test(id) || !dono || dono !== donoDaSessao()) throw Error('Entre na sua conta para remover o jogo.');
  const retirar = async () => {
    const r = await transacao('readonly', t => t.get(id));
    if (!r || r.dono !== dono) throw Error('Este jogo não está na sua biblioteca.');
    try { if (!(r.arquivoSnes instanceof Blob)) await (await diretorio()).removeEntry(r.arquivoId ?? id); }
    catch (e) { if (e.name !== 'NotFoundError') throw e; }
    await transacao('readwrite', t => t.delete(id));
  };
  return navigator.locks ? navigator.locks.request('nordtool-disco-' + id, retirar) : retirar();
}

// Arte escolhida pelo próprio usuário, armazenada com os metadados locais.
export async function trocarCapa(dono, id, imagem) {
  if (!dono || dono !== donoDaSessao() || !uuid.test(id)) throw Error('Entre na sua conta para mudar uma capa.');
  const r = await transacao('readonly', t => t.get(id));
  if (!r || r.dono !== dono) throw Error('Este jogo não está na sua biblioteca.');
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(imagem.type) || imagem.size > 2 * 1024 * 1024) {
    throw Error('Use uma capa PNG, JPEG ou WebP de até 2 MiB.');
  }
  const decodificada = await createImageBitmap(imagem);
  const valida = decodificada.width <= 4096 && decodificada.height <= 4096;
  decodificada.close();
  if (!valida) throw Error('Use uma capa de até 4096 × 4096 pixels.');
  const capa = imagem.slice(0, imagem.size, imagem.type);
  const atual = await transacao('readonly', t => t.get(id));
  if (!atual || dono !== donoDaSessao()) throw Error('A biblioteca mudou. Tente novamente.');
  await transacao('readwrite', t => t.put({...atual,capa}));
  return capa;
}

export async function vincularConta(dono, id, idConta) {
  if (!dono || dono !== donoDaSessao() || !uuid.test(id) || !uuid.test(idConta)) throw Error('Jogo inválido.');
  const r = await transacao('readonly', t => t.get(id));
  if (!r || r.dono !== dono || r.tipo !== 'snes' || dono !== donoDaSessao()) throw Error('Jogo não encontrado neste aparelho.');
  await transacao('readwrite', t => t.put({...r,idConta}));
}

/** Grava o download confirmado em OPFS e so o inclui na biblioteca apos o ultimo bloco. */
export async function importarIsoEmBlocos(dono, meta, receber) {
  if (!dono || dono !== donoDaSessao() || !uuid.test(meta.id) || !/\.iso$/i.test(meta.nome) ||
      !Number.isSafeInteger(meta.bytes) || meta.bytes < 65536 || meta.bytes > maxPs2 || meta.bytes % 2048 !== 0) {
    throw Error("Disco ou sessao invalidos.");
  }
  const espaco = await navigator.storage?.estimate?.();
  if (typeof espaco?.quota === "number" && typeof espaco?.usage === "number" && espaco.quota - espaco.usage < meta.bytes) {
    throw Error("Falta espaco neste navegador para guardar a ISO.");
  }
  const id = crypto.randomUUID();
  const dir = await diretorio(true);
  const handle = await dir.getFileHandle(id, { create: true });
  let writer, gravados = 0;
  try {
    writer = await handle.createWritable();
    await receber(async (bloco, inicio) => {
      if (dono !== donoDaSessao() || inicio !== gravados || !bloco.size || gravados + bloco.size > meta.bytes) {
        throw Error("A copia nao esta completa ou a sessao mudou.");
      }
      await writer.write(bloco);
      gravados += bloco.size;
    });
    if (gravados !== meta.bytes || dono !== donoDaSessao()) throw Error("A copia nao chegou inteira.");
    await writer.close();
    const arquivo = await handle.getFile();
    if (arquivo.size !== meta.bytes) throw Error("O navegador nao guardou o arquivo inteiro.");
    await validarArquivo(new File([arquivo], meta.nome));
    if (dono !== donoDaSessao()) throw Error("A sessao mudou durante o download.");
    const registro = { id, dono, tipo: "ps2", nome: meta.nome, bytes: meta.bytes, criado: Date.now(), idConta: meta.id };
    await transacao("readwrite", d => d.add(registro));
    return registro;
  } catch (e) {
    await writer?.abort().catch(() => {});
    await dir.removeEntry(id).catch(() => {});
    throw e;
  }
}
