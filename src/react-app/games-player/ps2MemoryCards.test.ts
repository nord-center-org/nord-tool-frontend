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
