import test from 'node:test';
import assert from 'node:assert/strict';
import { MAX_ARQUIVOS, MAX_PROGRAMAS, MAX_TELAS, buscaArquivosNoExe, calcular, converter, eAtalhoDaPaleta, lerArquivos, lerProgramas, resultadosDaPaleta } from './paleta.ts';
import type { GrupoNavegacao } from './navegacao.ts';

const icone = (() => null) as unknown as GrupoNavegacao['items'][number]['icon'];
const grupos: GrupoNavegacao[] = [
  { title: 'Ferramentas', items: [{ path: '/ferramentas/editor-pdf', label: 'Editor de PDF', icon: icone }] },
  { title: 'Medições', items: [{ path: '/medicoes', label: 'Medições', icon: icone, busca: 'boletim' }] },
];

test('calculadora: precedência, parênteses, potência, vírgula e por cento', () => {
  assert.equal(calcular('2+3*4'), 14);
  assert.equal(calcular('(2+3)*4'), 20);
  assert.equal(calcular('2^3^2'), 512);
  assert.equal(calcular('2,5*2'), 5);
  assert.equal(calcular('10% * 250'), 25);
  assert.equal(calcular('-3 + 5'), 2);
  assert.equal(calcular('7 × 6 ÷ 2'), 21);
});

test('calculadora recusa o que não é conta', () => {
  assert.equal(calcular('42'), null);
  assert.equal(calcular('-42'), null);
  assert.equal(calcular('medições'), null);
  assert.equal(calcular('2+'), null);
  assert.equal(calcular('(2+3'), null);
  assert.equal(calcular('1/0'), null);
  assert.equal(calcular('alert(1)+1'), null);
  assert.equal(calcular(''), null);
});

test('conversões de comprimento, área, volume, massa e temperatura', () => {
  assert.deepEqual(converter('2,5 m em cm'), { valor: 250, de: 'm', para: 'cm' });
  assert.deepEqual(converter('1 ha para m2'), { valor: 10000, de: 'ha', para: 'm²' });
  assert.deepEqual(converter('3 m³ em l'), { valor: 3000, de: 'm³', para: 'L' });
  assert.deepEqual(converter('1500 g em kg'), { valor: 1.5, de: 'g', para: 'kg' });
  assert.equal(Math.round(converter('100 °C em F')!.valor), 212);
  assert.equal(Math.round(converter('0 c em k')!.valor * 100) / 100, 273.15);
  assert.equal(converter('2 m em kg'), null);
  assert.equal(converter('2 xyz em cm'), null);
  assert.equal(converter('editor de pdf'), null);
});

test('resultados: conta e conversão aparecem antes, sem telas junto', () => {
  const conta = resultadosDaPaleta('12*3', grupos);
  assert.deepEqual(conta, [{ tipo: 'conta', titulo: '12*3 =', valor: '36' }]);
  const conv = resultadosDaPaleta('2 km em m', grupos);
  assert.equal(conv[0].tipo, 'conversao');
  assert.equal((conv[0] as { valor: string }).valor, '2.000 m');
});

test('resultados: telas pela busca do menu, sem acento e por termo extra', () => {
  assert.deepEqual(resultadosDaPaleta('medicoes', grupos).map(r => r.titulo), ['Medições']);
  assert.deepEqual(resultadosDaPaleta('boletim', grupos).map(r => r.titulo), ['Medições']);
  assert.equal(resultadosDaPaleta('', grupos).length, 2);
  const muitos: GrupoNavegacao[] = [{ title: 'G', items: Array.from({ length: 20 }, (_, n) => ({ path: `/t${n}`, label: `Tela ${n}`, icon: icone })) }];
  assert.equal(resultadosDaPaleta('', muitos).length, MAX_TELAS);
});

test('atalho Ctrl+K ou Cmd+K, sem Alt e sem Shift', () => {
  const base = { key: 'k', ctrlKey: false, metaKey: false, altKey: false, shiftKey: false };
  assert.equal(eAtalhoDaPaleta({ ...base, ctrlKey: true }), true);
  assert.equal(eAtalhoDaPaleta({ ...base, metaKey: true, key: 'K' }), true);
  assert.equal(eAtalhoDaPaleta({ ...base, ctrlKey: true, shiftKey: true }), false);
  assert.equal(eAtalhoDaPaleta(base), false);
});

test('programas do Windows: só com algo digitado, depois das telas e até o limite', () => {
  const programas = [{ nome: 'AutoCAD 2025', caminho: 'C:/a.lnk' }, { nome: 'Bloco de Notas', caminho: 'C:/b.lnk' }];
  assert.deepEqual(resultadosDaPaleta('autocad', grupos, programas), [{ tipo: 'programa', titulo: 'AutoCAD 2025', caminho: 'C:/a.lnk' }]);
  assert.equal(resultadosDaPaleta('', grupos, programas).some(r => r.tipo === 'programa'), false);
  assert.deepEqual(resultadosDaPaleta('medi', grupos, programas).map(r => r.tipo), ['tela']);
  const muitos = Array.from({ length: 20 }, (_, n) => ({ nome: `Programa ${n}`, caminho: `C:/${n}.lnk` }));
  assert.equal(resultadosDaPaleta('programa', grupos, muitos).length, MAX_PROGRAMAS);
  assert.equal(resultadosDaPaleta('2+2', grupos, programas)[0].tipo, 'conta');
});

test('lerProgramas aceita só a lista que o Exe devolve', () => {
  assert.deepEqual(lerProgramas([{ nome: 'X', caminho: 'C:/x.lnk' }, { nome: 1 }, null]), [{ nome: 'X', caminho: 'C:/x.lnk' }]);
  assert.deepEqual(lerProgramas('não é lista'), []);
});

test('arquivos do Exe (E017): depois das telas e dos programas, na ordem do Exe e até o limite', () => {
  const arquivos = [{ nome: 'Medição final.pdf', pasta: 'Obra Next', caminho: 'C:/m.pdf' }];
  const programas = [{ nome: 'Medidor', caminho: 'C:/p.lnk' }];
  assert.deepEqual(resultadosDaPaleta('medi', grupos, programas, arquivos).map(r => r.tipo), ['tela', 'programa', 'arquivo']);
  assert.deepEqual(resultadosDaPaleta('medi', grupos, [], arquivos).at(-1), { tipo: 'arquivo', titulo: 'Medição final.pdf', pasta: 'Obra Next', caminho: 'C:/m.pdf' });
  assert.equal(resultadosDaPaleta('', grupos, [], arquivos).some(r => r.tipo === 'arquivo'), false);
  const muitos = Array.from({ length: 20 }, (_, n) => ({ nome: `planta ${n}.dwg`, pasta: 'Obras', caminho: `C:/${n}.dwg` }));
  assert.equal(resultadosDaPaleta('planta', grupos, [], muitos).filter(r => r.tipo === 'arquivo').length, MAX_ARQUIVOS);
});

test('buscaArquivosNoExe: só com duas letras e fora de conta ou conversão', () => {
  assert.equal(buscaArquivosNoExe('m'), false);
  assert.equal(buscaArquivosNoExe(' me '), true);
  assert.equal(buscaArquivosNoExe('2+2'), false);
  assert.equal(buscaArquivosNoExe('2,5 m em cm'), false);
});

test('lerArquivos aceita só a lista que o Exe devolve', () => {
  assert.deepEqual(lerArquivos(null), []);
  assert.deepEqual(lerArquivos([{ nome: 'a.pdf', pasta: 'Docs', caminho: 'C:/a.pdf' }, { nome: 'b.pdf' }, 3]), [{ nome: 'a.pdf', pasta: 'Docs', caminho: 'C:/a.pdf' }]);
});

test('a prioridade (uso e favoritos) escolhe o que entra antes do limite', () => {
  const muitos = Array.from({ length: 20 }, (_, n) => ({ nome: `Programa ${n}`, caminho: `C:/${n}.lnk` }));
  const prioridade = (r: { tipo: string; caminho?: string }) => (r.tipo === 'programa' && r.caminho === 'C:/17.lnk' ? 5 : 0);
  const achados = resultadosDaPaleta('programa', grupos, muitos, [], prioridade as never).filter(r => r.tipo === 'programa');
  assert.equal(achados.length, MAX_PROGRAMAS);
  assert.equal(achados[0].titulo, 'Programa 17', 'o mais usado entra mesmo fora dos primeiros 5');
});

test("perfis de trabalho aparecem pelo nome ou por um item (E050)", () => {
  const perfis = [{ id: "eng", nome: "Modo Engenharia", itens: ["AutoCAD 2025", "Diário de obras"] }, { id: "dev", nome: "Modo Dev", itens: ["Visual Studio Code"] }];
  assert.deepEqual(resultadosDaPaleta("engenharia", grupos, [], [], () => 0, perfis), [{ tipo: "perfil", titulo: "Modo Engenharia", id: "eng", motivo: "" }]);
  assert.deepEqual(resultadosDaPaleta("autocad", grupos, [], [], () => 0, perfis), [{ tipo: "perfil", titulo: "Modo Engenharia", id: "eng", motivo: "tem AutoCAD 2025" }]);
  assert.deepEqual(resultadosDaPaleta("modo", grupos, [], [], () => 0, perfis).map(r => r.titulo), ["Modo Engenharia", "Modo Dev"]);
  assert.equal(resultadosDaPaleta("", grupos, [], [], () => 0, perfis).some(r => r.tipo === "perfil"), false);
});

test("obras aparecem pelo nome e marcam a atual (E050, parte 2)", () => {
  const obras = [{ id: 1, nome: "Next Mérito", atual: true }, { id: 2, nome: "Mirae Bom Retiro", atual: false }];
  assert.deepEqual(resultadosDaPaleta("merito", grupos, [], [], () => 0, [], obras), [{ tipo: "obra", titulo: "Next Mérito", id: 1, atual: true }]);
  assert.deepEqual(resultadosDaPaleta("obra mirae", grupos, [], [], () => 0, [], obras), [{ tipo: "obra", titulo: "Mirae Bom Retiro", id: 2, atual: false }]);
  assert.equal(resultadosDaPaleta("", grupos, [], [], () => 0, [], obras).some(r => r.tipo === "obra"), false);
});
