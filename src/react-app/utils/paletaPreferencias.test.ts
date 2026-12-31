import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  CHAVE_PALETA, MAX_FAVORITOS, MAX_USOS, PADRAO, alternarFavorito, eFavorito, lerPreferencias, ordenarResultados, pesoDoUso,
  prioridadeDoItem, registrarUso, salvarPreferencias, type ItemGuardavel,
} from './paletaPreferencias.ts';
import type { ResultadoPaleta } from './paleta.ts';

const DIA = 24 * 60 * 60 * 1000;
const tela = (path: string, titulo = path): ItemGuardavel => ({ tipo: 'tela', titulo, grupo: 'Obra', path });
const prog = (caminho: string): ItemGuardavel => ({ tipo: 'programa', titulo: caminho, caminho });
const TODAS = new Set(['/obras', '/medicoes', '/financeiro']);

test('o mais usado sobe, mas conta e conversão continuam no topo', () => {
  const agora = 100 * DIA;
  let p = PADRAO;
  for (let i = 0; i < 3; i++) p = registrarUso(p, tela('/medicoes'), agora);
  const conta: ResultadoPaleta = { tipo: 'conta', titulo: '2+2 =', valor: '4' };
  const lista = [conta, tela('/obras'), tela('/medicoes'), prog('C:/a.lnk')];
  assert.deepEqual(ordenarResultados(lista, p, 'm', agora, TODAS).map(r => r.titulo), ['2+2 =', '/medicoes', '/obras', 'C:/a.lnk']);
});

test('o uso antigo vale menos que o recente', () => {
  const agora = 100 * DIA;
  assert.ok(pesoDoUso({ n: 2, ultimo: agora - 28 * DIA }, agora) < pesoDoUso({ n: 1, ultimo: agora }, agora));
  assert.equal(pesoDoUso(undefined, agora), 0);
});

test('favoritos vêm antes de tudo e aparecem com a busca vazia', () => {
  const p = alternarFavorito(PADRAO, prog('C:/autocad.lnk'));
  assert.equal(eFavorito(p, prog('C:/autocad.lnk')), true);
  assert.deepEqual(ordenarResultados([tela('/obras')], p, '', 0, TODAS).map(r => r.titulo), ['C:/autocad.lnk', '/obras']);
  assert.deepEqual(ordenarResultados([tela('/obras')], p, 'obr', 0, TODAS).map(r => r.titulo), ['/obras'], 'na busca só entra se achado');
  assert.equal(eFavorito(alternarFavorito(p, prog('C:/autocad.lnk')), prog('C:/autocad.lnk')), false, 'desliga');
});

test('conta e conversão não viram favorito nem contam uso', () => {
  const conta: ResultadoPaleta = { tipo: 'conta', titulo: '1+1 =', valor: '2' };
  assert.equal(alternarFavorito(PADRAO, conta), PADRAO);
  assert.equal(registrarUso(PADRAO, conta, 0), PADRAO);
});

test('limites: até 200 usos e 20 favoritos', () => {
  let p = PADRAO;
  for (let i = 0; i < MAX_USOS + 5; i++) p = registrarUso(p, tela(`/t${i}`), i);
  assert.equal(Object.keys(p.usos).length, MAX_USOS);
  assert.equal(p.usos['tela:/t0'], undefined, 'o mais antigo sai');
  for (let i = 0; i < MAX_FAVORITOS + 3; i++) p = alternarFavorito(p, tela(`/f${i}`));
  assert.equal(p.favoritos.length, MAX_FAVORITOS);
  assert.equal(p.favoritos[0].titulo, `/f${MAX_FAVORITOS + 2}`, 'o mais novo primeiro');
});

test('lê e salva no armazenamento, descartando o que estiver estranho', () => {
  const guardado = new Map<string, string>();
  const storage = { getItem: (k: string) => guardado.get(k) ?? null, setItem: (k: string, v: string) => { guardado.set(k, v); } };
  const p = { ...alternarFavorito(registrarUso(PADRAO, tela('/obras'), 5), tela('/obras')), cor: 'roxo' as const, densidade: 'compacta' as const };
  salvarPreferencias(storage, p);
  assert.deepEqual(lerPreferencias(storage), p);
  guardado.set(CHAVE_PALETA, JSON.stringify({ usos: { x: { n: -1, ultimo: 1 } }, favoritos: [{ tipo: 'tela', titulo: 'x', path: 'sem-barra', grupo: 'g' }, 3], cor: 'rosa', densidade: 'x' }));
  assert.deepEqual(lerPreferencias(storage), PADRAO);
  guardado.set(CHAVE_PALETA, '{quebrado');
  assert.deepEqual(lerPreferencias(storage), PADRAO);
  assert.deepEqual(lerPreferencias(undefined), PADRAO);
});

test('um uso novo não devolve o peso cheio de usos antigos', () => {
  let p = PADRAO;
  for (let i = 0; i < 100; i++) p = registrarUso(p, tela('/obras'), 0);
  p = registrarUso(p, tela('/obras'), 280 * DIA);
  assert.ok(pesoDoUso(p.usos['tela:/obras'], 280 * DIA) < 1.01, 'só o uso de agora conta quase inteiro');
  p = registrarUso(p, tela('/medicoes'), 280 * DIA);
  p = registrarUso(p, tela('/medicoes'), 280 * DIA);
  assert.ok(prioridadeDoItem(p, tela('/medicoes'), 280 * DIA) > prioridadeDoItem(p, tela('/obras'), 280 * DIA));
});

test('tela favorita sem permissão não volta com a busca vazia', () => {
  const p = alternarFavorito(alternarFavorito(PADRAO, tela('/financeiro')), tela('/admin'));
  assert.deepEqual(ordenarResultados([], p, '', 0, TODAS).map(r => r.titulo), ['/financeiro']);
});
