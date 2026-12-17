import assert from 'node:assert/strict';
import test from 'node:test';
import {
  estaAtrasada, filtrarPessoas, formatarDuracao, minutosEmCampo, nivelTempoEmCampo, normalizarCodigoLido,
  periodoRapido, previsaoPadrao, registrarRetirante, retirantesFrequentes, textoComprovante, textoEtiqueta,
  totalPaginas, linkWhatsApp, linhasExportacao, COLUNAS_EXPORTACAO,
} from './controleChaves.ts';

const agora = new Date(2026, 11, 16, 10, 0).getTime();

test('tempo em campo em minutos, sem negativo nem data quebrada', () => {
  assert.equal(minutosEmCampo('2026-12-16T08:30:00', agora), 90);
  assert.equal(minutosEmCampo('2026-12-16T11:00:00', agora), 0);
  assert.equal(minutosEmCampo(null, agora), 0);
  assert.equal(minutosEmCampo('ontem', agora), 0);
});

test('duração legível como no painel', () => {
  assert.equal(formatarDuracao(15), '15 min');
  assert.equal(formatarDuracao(9 * 60 + 10), '9 h 10 min');
  assert.equal(formatarDuracao(120), '2 h');
  assert.equal(formatarDuracao(27 * 60), '1 d 3 h');
  assert.equal(formatarDuracao(48 * 60), '2 d');
  assert.equal(formatarDuracao(-5), '0 min');
});

test('atrasada pela previsão ou, sem previsão, depois de 24 h', () => {
  assert.equal(estaAtrasada('2026-12-16T08:00:00', '2026-12-16T09:00:00', agora), true);
  assert.equal(estaAtrasada('2026-12-14T08:00:00', '2026-12-20T17:00:00', agora), false);
  assert.equal(estaAtrasada('2026-12-15T09:00:00', null, agora), true);
  assert.equal(estaAtrasada('2026-12-15T11:00:00', null, agora), false);
});

test('cor do tempo em campo: normal, atenção depois de 8 h, atrasada depois de 24 h ou da previsão', () => {
  assert.equal(nivelTempoEmCampo('2026-12-16T08:00:00', null, agora), 'normal');
  assert.equal(nivelTempoEmCampo('2026-12-16T01:00:00', null, agora), 'atencao');
  assert.equal(nivelTempoEmCampo('2026-12-15T09:00:00', null, agora), 'atrasada');
  assert.equal(nivelTempoEmCampo('2026-12-16T09:00:00', '2026-12-16T09:30:00', agora), 'atrasada');
  assert.equal(nivelTempoEmCampo('2026-12-14T09:00:00', '2026-12-30T09:30:00', agora), 'atrasada');
});

test('previsão padrão: hoje às 17h ou amanhã às 17h depois do horário', () => {
  assert.equal(previsaoPadrao(new Date(2026, 11, 16, 10, 0)), '2026-12-16T17:00');
  assert.equal(previsaoPadrao(new Date(2026, 11, 16, 17, 0)), '2026-12-17T17:00');
  assert.equal(previsaoPadrao(new Date(2026, 11, 31, 18, 30)), '2027-01-01T17:00');
});

test('atalhos de período do histórico', () => {
  const hoje = new Date(2026, 11, 16, 10, 0);
  assert.deepEqual(periodoRapido('hoje', hoje), { de: '2026-12-16', ate: '2026-12-16' });
  assert.deepEqual(periodoRapido('7dias', hoje), { de: '2026-12-10', ate: '2026-12-16' });
  assert.deepEqual(periodoRapido('mes', hoje), { de: '2026-12-01', ate: '2026-12-16' });
});

test('total de páginas nunca é zero', () => {
  assert.equal(totalPaginas(0, 20), 1);
  assert.equal(totalPaginas(41, 20), 3);
  assert.equal(totalPaginas(40, 20), 2);
  assert.equal(totalPaginas(10, 0), 1);
});

test('etiqueta QR e código lido', () => {
  assert.equal(textoEtiqueta(' N1-01-0101 '), 'CHAVE:N1-01-0101');
  assert.equal(normalizarCodigoLido('  ret-2026-000123 '), 'RET-2026-000123');
});

test('busca de quem retira por nome, cargo ou empresa, sem acento', () => {
  const pessoas = [
    { id: 1, nmNome: 'João Silva', nmCargo: 'Eletricista', nmEmpresa: 'Alfa Instalações' },
    { id: 2, nmNome: 'Maria Souza', nmCargo: 'Pintora', nmEmpresa: null },
  ];
  assert.deepEqual(filtrarPessoas(pessoas, 'instalacoes').map(p => p.id), [1]);
  assert.deepEqual(filtrarPessoas(pessoas, 'joao eletric').map(p => p.id), [1]);
  assert.deepEqual(filtrarPessoas(pessoas, 'pintora').map(p => p.id), [2]);
  assert.equal(filtrarPessoas(pessoas, '  ').length, 2);
});

test('quem mais retira aparece primeiro', () => {
  const pessoas = [
    { id: 1, nmNome: 'Ana' }, { id: 2, nmNome: 'Bruno' }, { id: 3, nmNome: 'Carla' },
  ];
  let contagem: Record<string, number> = {};
  contagem = registrarRetirante(contagem, 2);
  contagem = registrarRetirante(contagem, 2);
  contagem = registrarRetirante(contagem, 3);
  assert.deepEqual(retirantesFrequentes(pessoas, contagem).map(p => p.id), [2, 3]);
  assert.deepEqual(retirantesFrequentes(pessoas, contagem, 1).map(p => p.id), [2]);
  assert.deepEqual(retirantesFrequentes(pessoas, { 1: 1, 3: 1 }).map(p => p.id), [1, 3]);
});

test('comprovante com os dados da retirada e link do WhatsApp', () => {
  const texto = textoComprovante({
    codigo: 'RET-2026-000123', item: 'N1-204', retirante: 'João', cargoEmpresa: 'Eletricista · Alfa',
    liberador: 'Nicolas', dtRetirada: '2026-12-11T10:42:00', dtPrevisao: '2026-12-11T17:00:00', motivo: 'Reparo',
  });
  assert.match(texto, /^Retirada registrada · RET-2026-000123/);
  assert.match(texto, /Retirado por: João · Eletricista · Alfa/);
  assert.match(texto, /Devolver até: /);
  assert.match(texto, /Motivo: Reparo/);
  const curto = textoComprovante({ codigo: 'RET-1', item: 'X', retirante: 'A', liberador: 'B' });
  assert.doesNotMatch(curto, /Motivo|Devolver/);
  assert.equal(linkWhatsApp('a b'), 'https://wa.me/?text=a%20b');
});

test('linhas da exportação com status em português e cancelamento', () => {
  const base = {
    idRequisicao: 1, cdCodigoRetirada: 'RET-2026-000001', nmTipoItem: 'APARTAMENTO' as const,
    apartamentoControleChavesDto: { idApartamentoVistoria: 3, nmApartamentoVistoria: 'N1-204' },
    retiranteControleChavesDto: { idUserRetirada: 7, nmPessoaRetirante: 'João' },
    liberadorControleChavesDto: { idUserLiberacao: 8, nmPessoaLiberador: 'Nicolas' },
    dtRetirada: '2026-12-16T08:30:00', nmStatusRetiradaControle: 'CANCELADO' as const,
    nmPessoaCancelamento: 'Admin', txMotivoCancelamento: 'Lançada errado',
  };
  const [linha] = linhasExportacao([base]);
  assert.equal(linha.length, COLUNAS_EXPORTACAO.length);
  assert.equal(linha[1], 'N1-204');
  assert.equal(linha[2], 'Apartamento');
  assert.equal(linha[6], '');
  assert.equal(linha[11], 'Cancelada');
  assert.equal(linha[12], 'Admin · Lançada errado');
  const [devolvida] = linhasExportacao([{ ...base, nmStatusRetiradaControle: 'RECEBIDO', dtRecebimento: '2026-12-16T12:00:00',
    recebedorControleChavesDto: { idUserRecebimento: 8, nmPessoaRecebedor: 'Nicolas' }, nmPessoaDevolucao: 'João' }]);
  assert.equal(devolvida[11], 'Devolvida');
  assert.equal(devolvida[12], '');
  assert.equal(devolvida[8], 'João');
});
