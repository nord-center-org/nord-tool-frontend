import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { capturarCartoesPs2, restaurarCartoesPs2, validarCopiaCartaoPs2, PS2_CARTOES, type FsCartaoPs2 } from './ps2MemoryCards.ts';

function fs() {
  const arquivos = new Map<string, Uint8Array>(), dirs = new Set<string>(PS2_CARTOES);
  const mkdirTree = (p: string) => { for(let n=p.split("/").length; n>1; n--) dirs.add(p.split("/").slice(0,n).join("/")); };
  const api: FsCartaoPs2 = {
    mkdir: mkdirTree, mkdirTree,
    readdir: p => {
      if (!dirs.has(p)) throw Error('missing');
      return ['.','..',...[...dirs,...arquivos.keys()].filter(s=>s.startsWith(p+'/')&&!s.slice(p.length+1).includes('/')).map(s=>s.slice(p.length+1))];
    },
    stat: p => ({mode: dirs.has(p)?1:2,size:arquivos.get(p)?.length ?? 0}),
    isDir: modo=>modo===1, isFile: modo=>modo===2,
    readFile: p=>arquivos.get(p)!,
    writeFile: (p,b)=>{arquivos.set(p,b.slice());},
  };
  return {api,arquivos};
}

test('os arquivos reais dos dois cartões voltam byte a byte em outra sessão',()=>{
  const antiga=fs();
  antiga.api.mkdirTree('/home/web_user/.local/share/Play Data Files/vfs/mc0/JOGO');
  antiga.api.writeFile('/home/web_user/.local/share/Play Data Files/vfs/mc0/JOGO/PROGRESSO',Uint8Array.of(7,8,9));
  antiga.api.writeFile('/home/web_user/.local/share/Play Data Files/vfs/mc1/CARD',Uint8Array.of(3,4));
  const copia=capturarCartoesPs2(antiga.api);
  antiga.arquivos.get('/home/web_user/.local/share/Play Data Files/vfs/mc0/JOGO/PROGRESSO')![0]=0;
  const nova=fs(); restaurarCartoesPs2(nova.api,copia);
  assert.deepEqual([...nova.arquivos],[
    ['/home/web_user/.local/share/Play Data Files/vfs/mc0/JOGO/PROGRESSO',Uint8Array.of(7,8,9)],
    ['/home/web_user/.local/share/Play Data Files/vfs/mc1/CARD',Uint8Array.of(3,4)],
  ]);
  assert.throws(()=>restaurarCartoesPs2(nova.api,copia),/vazios/);
});
test('não captura cartão vazio nem aceita caminhos inválidos e conflitos',()=>{
  const antiga=fs();
  assert.throws(()=>capturarCartoesPs2(antiga.api),/vazios/);
  const bytes=Uint8Array.of(8);
  assert.throws(()=>validarCopiaCartaoPs2({versao:1,arquivos:[{cartao:0,partes:['..','disk.iso'],bytes}]}),/inválido/);
  assert.throws(()=>validarCopiaCartaoPs2({versao:1,arquivos:[{cartao:0,partes:['JOGO','SAVE'],bytes},{cartao:0,partes:['JOGO'],bytes}]}),/incompatível/);
});

test('nomes idênticos nos cartões MC0/MC1 não colidem nem compartilham os bytes', () => {
  const antiga = fs();
  const caminho = '/NORD-QA/SAVE';
  for (const raiz of PS2_CARTOES) antiga.api.mkdirTree(raiz + '/NORD-QA');
  antiga.api.writeFile(PS2_CARTOES[0] + caminho, Uint8Array.of(0,0,23));
  antiga.api.writeFile(PS2_CARTOES[1] + caminho, Uint8Array.of(1,1,42));
  const copia = capturarCartoesPs2(antiga.api);
  assert.deepEqual(copia.arquivos.map(x => [x.cartao, x.partes, [...x.bytes]]), [
    [0, ['NORD-QA','SAVE'], [0,0,23]],
    [1, ['NORD-QA','SAVE'], [1,1,42]],
  ]);
  const nova = fs();
  restaurarCartoesPs2(nova.api, copia);
  nova.api.writeFile(PS2_CARTOES[0] + caminho, Uint8Array.of(9));
  assert.deepEqual(nova.api.readFile(PS2_CARTOES[1] + caminho), Uint8Array.of(1,1,42));
  assert.deepEqual(copia.arquivos[0].bytes, Uint8Array.of(0,0,23));
});

test('uma alteração em apenas um dos cartões entre as duas leituras invalida toda a captura', () => {
  const antiga = fs();
  const a = PS2_CARTOES[0] + '/SAVE', b = PS2_CARTOES[1] + '/SAVE';
  antiga.api.writeFile(a, Uint8Array.of(3)); antiga.api.writeFile(b, Uint8Array.of(4));
  const ler = antiga.api.readFile;
  let leituras = 0;
  antiga.api.readFile = p => p === b && ++leituras === 2 ? Uint8Array.of(5) : ler(p);
  assert.throws(() => capturarCartoesPs2(antiga.api), /escrevendo/);
  assert.deepEqual(ler(a), Uint8Array.of(3));
  assert.deepEqual(ler(b), Uint8Array.of(4));
});

test('a presença de um arquivo no MC1 impede restaurar qualquer parte no MC0', () => {
  const antiga = fs();
  antiga.api.writeFile(PS2_CARTOES[0] + '/SAVE', Uint8Array.of(3));
  antiga.api.writeFile(PS2_CARTOES[1] + '/SAVE', Uint8Array.of(4));
  const nova = fs();
  nova.api.writeFile(PS2_CARTOES[1] + '/PRESERVAR', Uint8Array.of(9));
  assert.throws(() => restaurarCartoesPs2(nova.api,capturarCartoesPs2(antiga.api)),/vazios/);
  assert.deepEqual([...nova.arquivos], [[PS2_CARTOES[1] + '/PRESERVAR', Uint8Array.of(9)]]);
});
