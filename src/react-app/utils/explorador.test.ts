import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  MAX_ABAS, EXPLORADOR_ESCRITA_DISPONIVEL, chavePastaExplorador, pastaDaSolicitacao, abaAtiva, abrirAba, fecharAba, ehCompactado, filtrarItens, lerAcao, lerConteudo, lerPasta, lerPrevia, pastaDoArquivo, lerPedido, itemDoPedido, lerRaizes, navegar, nomeDaPasta, painelNovo, tamanhoLegivel,
} from './explorador.ts';

test('contenção: escrita indisponível e resposta antiga nunca alimenta a aba ativa', () => {
  const docs = { id: 1, caminho: 'C:/Docs' }, fotos = { id: 2, caminho: 'C:/Fotos' };
  const chaveDocs = chavePastaExplorador(docs, 0, 0);
  const pasta = { caminho: docs.caminho, trilha: [], itens: [], cortada: false };
  const resultado = { chave: chaveDocs, pasta };
  assert.equal(EXPLORADOR_ESCRITA_DISPONIVEL, false);
  assert.equal(pastaDaSolicitacao(resultado, chaveDocs), pasta);
  assert.equal(pastaDaSolicitacao(resultado, chavePastaExplorador(fotos, 0, 0)), null);
  assert.equal(pastaDaSolicitacao(resultado, chavePastaExplorador(docs, 1, 0)), null);
  assert.equal(pastaDaSolicitacao(resultado, chavePastaExplorador({ ...docs, id: 3 }, 0, 0)), null);
});

test('abas: abre ao lado da ativa, navega só na ativa e fecha mantendo uma', () => {
  let p = painelNovo('C:/Docs', 1);
  p = abrirAba(p, 'C:/Fotos', 2);
  assert.deepEqual(p.abas.map(a => a.id), [1, 2]);
  assert.equal(p.ativa, 2);
  p = navegar(p, 'C:/Fotos/2026');
  assert.deepEqual(p.abas.map(a => a.caminho), ['C:/Docs', 'C:/Fotos/2026']);
  p = fecharAba(p, 2);
  assert.equal(abaAtiva(p).caminho, 'C:/Docs');
  assert.equal(fecharAba(p, 1), p, 'a última aba não fecha');
});

test('abas: no máximo 8, sai a mais antiga que não seja a ativa', () => {
  let p = painelNovo('C:/0', 0);
  for (let i = 1; i <= MAX_ABAS + 2; i++) p = abrirAba(p, `C:/${i}`, i);
  assert.equal(p.abas.length, MAX_ABAS);
  assert.equal(p.ativa, MAX_ABAS + 2);
  assert.ok(!p.abas.some(a => a.id === 0));
});

test('lê só o formato que o Exe devolve', () => {
  assert.deepEqual(lerRaizes([{ nome: 'Documentos', caminho: 'C:/D' }, { nome: 1 }]), [{ nome: 'Documentos', caminho: 'C:/D' }]);
  assert.equal(lerPasta(null), null);
  const p = lerPasta({ caminho: 'C:/D', trilha: [{ nome: 'Documentos', caminho: 'C:/D' }], itens: [
    { nome: 'a.pdf', caminho: 'C:/D/a.pdf', pasta: false, tamanho: 10, modificado: 0 }, { nome: 'x' }], cortada: false });
  assert.equal(p?.itens.length, 1);
  assert.equal(p?.cortada, false);
});

test('tamanho legível e nome da pasta', () => {
  assert.equal(tamanhoLegivel(1), '1 byte');
  assert.equal(tamanhoLegivel(820 * 1024), '820 KB');
  assert.equal(tamanhoLegivel(1.5 * 1024 * 1024), '1,5 MB');
  assert.equal(nomeDaPasta('\\\\?\\C:\\Users\\nick\\Documents'), 'Documents');
  assert.equal(nomeDaPasta('C:/Obras/Next/'), 'Next');
});

test('filtro sem acento', () => {
  const itens = [{ nome: 'Medição.xlsx', caminho: 'a', pasta: false, tamanho: 0, modificado: 0 }, { nome: 'Fotos', caminho: 'b', pasta: true, tamanho: 0, modificado: 0 }];
  assert.deepEqual(filtrarItens(itens, 'medicao').map(i => i.nome), ['Medição.xlsx']);
  assert.equal(filtrarItens(itens, '  ').length, 2);
});

test('pré-visualização: só imagem de tipo conhecido e base64 válido', () => {
  assert.deepEqual(lerPrevia({ tipo: 'imagem', mime: 'image/png', dados: 'iVBORw==', cortado: false }), { tipo: 'imagem', mime: 'image/png', dados: 'iVBORw==', cortado: false });
  assert.equal(lerPrevia({ tipo: 'imagem', mime: 'image/svg+xml', dados: 'PHN2Zy8+', cortado: false }), null);
  assert.equal(lerPrevia({ tipo: 'imagem', mime: 'image/png', dados: '"><script>', cortado: false }), null);
  assert.equal(lerPrevia({ tipo: 'texto', mime: 'text/plain', dados: 'olá', cortado: true })?.cortado, true);
  assert.equal(lerPrevia({ tipo: 'html', mime: '', dados: '', cortado: false }), null);
  assert.equal(lerPrevia(null), null);
});

test('ação do registro: desfazível só quando o Exe mandou como desfazer', () => {
  assert.deepEqual(lerAcao({ id: 7, resumo: 'Moveu planta.dwg no explorador', desfazer: { tipo: 'mover', de: 'a', para: 'b' } }), { id: 7, resumo: 'Moveu planta.dwg no explorador', desfazivel: true });
  assert.equal(lerAcao({ id: 8, resumo: 'Mandou x para a lixeira', desfazer: null })?.desfazivel, false);
  assert.equal(lerAcao({ id: '8', resumo: 'x' }), null);
  assert.equal(lerAcao(undefined), null);
});

test('compactados: extensões que o Exe abre e conteúdo que veio dele', () => {
  assert.equal(ehCompactado('Projeto.ZIP'), true);
  assert.equal(ehCompactado('obra.tar.gz'), true);
  assert.equal(ehCompactado('.zip'), false);
  assert.equal(ehCompactado('planta.dwg'), false);
  assert.deepEqual(lerConteudo({ nomes: ['a.txt', 3, 'b/'], cortado: true }), { nomes: ['a.txt', 'b/'], cortado: true });
  assert.equal(lerConteudo({ nomes: 'a' }), null);
});

test('arquivo pedido pelo menu de contexto: pasta e nome', () => {
  assert.deepEqual(pastaDoArquivo('C:\\Users\\nick\\Documents\\Projeto.zip'), { pasta: 'C:\\Users\\nick\\Documents', nome: 'Projeto.zip' });
  assert.deepEqual(pastaDoArquivo('C:\\Projeto.zip'), { pasta: 'C:\\', nome: 'Projeto.zip' });
  assert.equal(pastaDoArquivo('Projeto.zip'), null);
  assert.equal(pastaDoArquivo('C:\\pasta\\'), null);
});

test('pedido do menu: caminho completo, só na aba dele e uma vez', () => {
  const item = (caminho: string, pasta = false) => ({ nome: caminho.split('\\').pop() ?? '', caminho, pasta, tamanho: 1, modificado: 0 });
  const docs = [item('C:\\Docs\\Projeto.zip'), item('C:\\Docs\\Outro.zip')];
  const fotos = [item('C:\\Fotos\\Projeto.zip')];
  const pedido = { id: 7, caminho: 'C:\\Docs\\Projeto.zip', aba: 3 };
  assert.equal(itemDoPedido(docs, pedido, 3, new Set())?.caminho, 'C:\\Docs\\Projeto.zip');
  assert.equal(itemDoPedido(fotos, pedido, 3, new Set()), null, 'mesmo nome em outra pasta não é selecionado');
  assert.equal(itemDoPedido(docs, pedido, 4, new Set()), null, 'outra aba não usa o pedido');
  assert.equal(itemDoPedido(docs, pedido, 3, new Set([7])), null, 'consumido, não seleciona de novo');
  assert.deepEqual(lerPedido({ id: 1, caminho: 'C:\\a.zip' }), { id: 1, caminho: 'C:\\a.zip' });
  assert.equal(lerPedido('C:\\a.zip'), null, 'texto solto, do formato antigo, não vale');
});
