import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CHAVE_APARELHO, CHAVE_NOME, INTERVALO_MS, NOME_PADRAO, executarComandos, gravarNomeDoComputador, idDoAparelho, iniciarPresenca,
  montarPresenca, nomeDoComputador, versaoDoExe, type Presenca,
} from './presencaExe.ts';

function memoria(inicial: Record<string, string> = {}) {
  const m = new Map(Object.entries(inicial));
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => { m.set(k, v); } };
}

test('id do aparelho é criado uma vez e reaproveitado', () => {
  const g = memoria();
  const id = idDoAparelho(g, () => 'aaaa-bbbb-1111');
  assert.equal(id, 'aaaa-bbbb-1111');
  assert.equal(g.getItem(CHAVE_APARELHO), 'aaaa-bbbb-1111');
  assert.equal(idDoAparelho(g, () => 'outro-id-2222'), 'aaaa-bbbb-1111');
});

test('id estragado no armazenamento é trocado', () => {
  const g = memoria({ [CHAVE_APARELHO]: 'x' });
  assert.equal(idDoAparelho(g, () => 'novo-id-3333'), 'novo-id-3333');
});

test('nome do computador: padrão, gravado e limite de 60', () => {
  const g = memoria();
  assert.equal(nomeDoComputador(g), NOME_PADRAO);
  assert.equal(gravarNomeDoComputador(g, '  Lugia  '), 'Lugia');
  assert.equal(g.getItem(CHAVE_NOME), 'Lugia');
  assert.equal(gravarNomeDoComputador(g, '   '), 'Lugia');
  assert.equal(gravarNomeDoComputador(g, 'x'.repeat(80)).length, 60);
  assert.equal(nomeDoComputador(undefined), NOME_PADRAO);
});

test('versão do Exe pelo Tauri, com 0.0.0 quando falha', async () => {
  assert.equal(await versaoDoExe(async c => (c === 'plugin:app|version' ? '0.1.0' : null)), '0.1.0');
  assert.equal(await versaoDoExe(async () => 'beta'), '0.0.0');
  assert.equal(await versaoDoExe(async () => { throw new Error('sem permissão'); }), '0.0.0');
});

test('presença montada com plataforma exe', async () => {
  const g = memoria({ [CHAVE_APARELHO]: 'aparelho-fixo-1', [CHAVE_NOME]: 'Lugia' });
  assert.deepEqual(await montarPresenca(async () => '1.2.3', g),
    { cdAparelho: 'aparelho-fixo-1', nmAparelho: 'Lugia', cdVersao: '1.2.3', cdPlataforma: 'exe' });
});

test('manda já, a cada minuto, aguenta falha de rede e para quando pedido', async () => {
  const enviados: Presenca[] = [];
  let tique: (() => void) | null = null;
  let limpo = false;
  const relogio = {
    setInterval: ((f: () => void, ms: number) => { assert.equal(ms, INTERVALO_MS); tique = f; return 1; }) as unknown as typeof setInterval,
    clearInterval: (() => { limpo = true; }) as unknown as typeof clearInterval,
  };
  let falhar = false;
  const parar = iniciarPresenca(async () => '0.1.0', memoria({ [CHAVE_APARELHO]: 'aparelho-fixo-1' }), async p => {
    if (falhar) throw new Error('sem rede');
    enviados.push(p);
  }, relogio);
  await new Promise(r => setTimeout(r, 0));
  assert.equal(enviados.length, 1);
  falhar = true;
  tique!();
  await new Promise(r => setTimeout(r, 0));
  falhar = false;
  tique!();
  await new Promise(r => setTimeout(r, 0));
  assert.equal(enviados.length, 2);
  parar();
  assert.equal(limpo, true);
  tique!();
  await new Promise(r => setTimeout(r, 0));
  assert.equal(enviados.length, 2);
});

test('comandos da resposta: só os da lista, sem repetir, seguindo se um falhar', async () => {
  const chamados: string[] = [];
  const invocar = async (c: string) => { chamados.push(c); return null; };
  assert.deepEqual(await executarComandos(invocar, { cdComandos: ['MOSTRAR_NORDTOOL', 'DESLIGAR', 'MOSTRAR_NORDTOOL', 3] }), ['MOSTRAR_NORDTOOL']);
  assert.deepEqual(chamados, ['companheiro_mostrar']);
  assert.deepEqual(await executarComandos(invocar, null), []);
  assert.deepEqual(await executarComandos(invocar, { cdComandos: 'MOSTRAR_NORDTOOL' }), []);
  assert.deepEqual(await executarComandos(async () => { throw new Error('desligada'); }, { cdComandos: ['MOSTRAR_NORDTOOL'] }), []);
});

test('o sinal roda os comandos que voltam na resposta', async () => {
  const chamados: string[] = [];
  const invocar = async (c: string) => { chamados.push(c); return c === 'plugin:app|version' ? '0.1.0' : null; };
  const relogio = { setInterval: (() => 1) as unknown as typeof setInterval, clearInterval: (() => undefined) as unknown as typeof clearInterval };
  const parar = iniciarPresenca(invocar, memoria({ [CHAVE_APARELHO]: 'aparelho-fixo-1' }), async () => ({ cdComandos: ['MOSTRAR_NORDTOOL'] }), relogio);
  await new Promise(r => setTimeout(r, 0));
  assert.ok(chamados.includes('companheiro_mostrar'));
  parar();
});
