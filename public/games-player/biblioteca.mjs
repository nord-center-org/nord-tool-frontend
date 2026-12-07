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

export async function importar(dono, arquivo, progresso) {
  if (!dono || dono !== donoDaSessao()) throw Error('Entre na sua conta para importar um jogo.');
  const tipo = await validarArquivo(arquivo);
  const id = crypto.randomUUID();
  const minimo = await navigator.storage?.estimate?.();
  if (typeof minimo?.quota === 'number' && typeof minimo?.usage === 'number' && minimo.quota - minimo.usage < arquivo.size) {
    throw Error('Falta espaço neste navegador para guardar o jogo.');
  }
  const dir = await diretorio(true);
  const handle = await dir.getFileHandle(id, {create:true});
  const registro = {id,dono,tipo,nome:arquivo.name,bytes:arquivo.size,criado:Date.now()};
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
  const dir = await diretorio();
  const arquivo = await (await dir.getFileHandle(r.id)).getFile();
  if (arquivo.size !== r.bytes) throw Error('A cópia deste jogo está incompleta. Importe o arquivo novamente.');
  return new File([arquivo], r.nome, {lastModified:arquivo.lastModified});
}

export async function remover(dono, id) {
  if (!uuid.test(id) || !dono || dono !== donoDaSessao()) throw Error('Entre na sua conta para remover o jogo.');
  const r = await transacao('readonly', t => t.get(id));
  if (!r || r.dono !== dono) throw Error('Este jogo não está na sua biblioteca.');
  try { await (await diretorio()).removeEntry(id); }
  catch (e) { if (e.name !== 'NotFoundError') throw e; }
  await transacao('readwrite', t => t.delete(id));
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
