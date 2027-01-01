import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { gunzipSync } from 'node:zlib';
import arquivoWasm from '../../public/games-player/snes/lake/bytes.mjs';
import { criarMotor } from '../../public/games-player/snes/lake/motor.mjs';
import { criarReprodutorLockstep } from '../../public/games-player/snes/lake/lockstep.mjs';

// Programa 65C816 original gerado em memória. Captura a leitura real da CPU,
// não chama os registradores por um atalho JS e não precisa de jogo ou BIOS.
function cartucho({automatico = false} = {}) {
  const rom = new Uint8Array(0x8000);
  const codigo = [];
  const emitir = (...bytes) => codigo.push(...bytes);
  const imediato = v => emitir(0xa9, v);                     // LDA #v
  const escrever = a => emitir(0x8d, a & 255, a >>> 8);      // STA $a
  const ler = a => emitir(0xad, a & 255, a >>> 8);           // LDA $a
  const mascarar = b => emitir(0x29, b);                     // AND #b
  const limpar = a => emitir(0x9c, a & 255, a >>> 8);       // STZ $a
  const guardar = off => emitir(0x8f, off, 0x00, 0x70);     // STA $70:00xx
  const voltar = a => emitir(0x4c, a & 255, 0x80 + (a >>> 8)); // JMP no banco 0
  function enquanto(bit, branch) {
    // LDA absoluto + AND imediato + BPL/BNE/BEQ no início da instrução LDA.
    ler(0x4212); mascarar(bit); emitir(branch, 0xf9);
  }
  function amostras(reg, mascara, posicao) {
    for (let i = 0; i < 17; i++) {
      ler(reg); mascarar(mascara); guardar(posicao + i);
    }
  }

  emitir(0x78); // SEI: não aceitar IRQ
  imediato(0x80); escrever(0x4201); // PP7 alto: P2/P3
  if (automatico) { imediato(1); escrever(0x4200); }
  const loop = codigo.length;
  if (automatico) {
    enquanto(0x80, 0xd0); // sair do vblank anterior
    enquanto(0x80, 0xf0); // esperar o próximo vblank
    enquanto(1, 0xd0); // completar a leitura automática
    for (let i = 0; i < 8; i++) { ler(0x4218 + i); guardar(i); }
    ler(0x4017); mascarar(3); guardar(8); // 17º bit dos dois pads conectados
  } else {
    imediato(1); escrever(0x4016);
    ler(0x4017); mascarar(3); guardar(0); // detecção durante latch alto
    limpar(0x4016);
    amostras(0x4016, 1, 0x10);
    amostras(0x4017, 3, 0x30);
  }
  limpar(0x4201); // PP7 baixo: deslocamento independente de P4/P5
  amostras(0x4017, 3, 0x50);
  imediato(0x80); escrever(0x4201);
  voltar(loop);

  rom.set(codigo);
  rom.set(new TextEncoder().encode('NORD MULTITAP PROBE  '), 0x7fc0);
  rom.set([0x20, 0x02, 5, 1, 1, 1, 0, 0x34, 0x12, 0xcb, 0xed], 0x7fd5);
  rom.set([0, 0x80], 0x7ffc);
  return rom;
}

const amostra = (ram, offset, linha) => ram.subarray(offset, offset + 16)
  .reduce((mask, bits, i) => mask | (((bits >> linha) & 1) << i), 0);
const sentidoHardware = mascara => amostra(
  Uint8Array.from({ length: 16 }, (_, i) => (mascara >> (15 - i)) & 1),
  0, 0,
);
const controles = [0x019, 0x202, 0x044, 0x488, 0x901];
function aplicar(motor, mascaras) {
  for (const [pos, mascara] of mascaras.entries()) {
    for (let b = 0; b < 12; b++) {
      if (mascara & (1 << b)) motor.setPadButtonPressed(pos + 1, b);
      else motor.setPadButtonReleased(pos + 1, b);
    }
  }
}

test('WASM distribuído não importa funções do host', async () => {
  const compilado = await WebAssembly.compile(gunzipSync(Buffer.from(arquivoWasm, 'base64')));
  assert.deepEqual(WebAssembly.Module.imports(compilado), []);
});

test('ROM detecta Multitap e lê cinco controles distintos mais a soltura', async () => {
  const m = await criarMotor(cartucho(), { multitap: true });
  try {
    assert.equal(m.jogadores, 5);
    aplicar(m, controles);
    m.runFrame();
    const ram = m.cart.sram;
    assert.equal(ram[0], 2);
    assert.deepEqual([
      amostra(ram, 0x10, 0),
      amostra(ram, 0x30, 0), amostra(ram, 0x30, 1),
      amostra(ram, 0x50, 0), amostra(ram, 0x50, 1),
    ], controles);
    assert.deepEqual([ram[0x20], ram[0x40], ram[0x60]], [1, 3, 3]);
    aplicar(m, [0, 0, 0, 0, 0]);
    m.runFrame();
    assert.equal(amostra(ram, 0x30, 1) | amostra(ram, 0x50, 0) | amostra(ram, 0x50, 1), 0);
  } finally { m.close(); }
});

test('leitura automática passa P1/P2/P3 e não avança a leitura manual P4/P5', async () => {
  const m = await criarMotor(cartucho({ automatico: true }), { multitap: true });
  try {
    aplicar(m, controles);
    m.runFrame();
    m.runFrame();
    const ram = m.cart.sram;
    const palavras = new DataView(ram.buffer, ram.byteOffset, 8);
    assert.deepEqual([palavras.getUint16(0, true), palavras.getUint16(2, true), palavras.getUint16(6, true)], controles.slice(0, 3).map(sentidoHardware));
    assert.equal(palavras.getUint16(4, true), 0);
    assert.equal(ram[8], 3);
    assert.deepEqual([amostra(ram, 0x50, 0), amostra(ram, 0x50, 1)], controles.slice(3));
  } finally { m.close(); }
});

test('modo padrão mantém P1/P2 e não finge um Multitap', async () => {
  const m = await criarMotor(cartucho());
  try {
    assert.equal(m.jogadores, 2);
    aplicar(m, controles);
    m.runFrame();
    const ram = m.cart.sram;
    assert.equal(ram[0], 0);
    assert.deepEqual([amostra(ram, 0x10, 0), amostra(ram, 0x30, 0), amostra(ram, 0x30, 1)], [...controles.slice(0, 2), 0]);
  } finally { m.close(); }
});

test('reprodução online entrega P3/P4/P5, rejeita fila inválida e solta ao encerrar', () => {
  const eventos = [];
  const motor = {
    setPadButtonPressed: (pad, b) => eventos.push(['pressionar', pad, b]),
    setPadButtonReleased: (pad, b) => eventos.push(['soltar', pad, b]),
    runFrame: () => eventos.push(['quadro']),
  };
  const net = criarReprodutorLockstep(motor, 4, 5);
  assert.equal(net.receber([0, 0, 0]), 'invalido');
  assert.equal(net.receber([0, 0, 0, , 4, 8]), 'invalido');
  assert.equal(net.receber([0, 0, 0, 2, 4, 0x1000]), 'invalido');
  assert.equal(net.receber([0, 0, 0, 2, 4, 8]), 'aceito');
  assert.equal(net.avancar(), true);
  net.desconectar();
  assert.deepEqual(eventos, [
    ['pressionar', 3, 1], ['pressionar', 4, 2], ['pressionar', 5, 3], ['quadro'],
    ['soltar', 3, 1], ['soltar', 4, 2], ['soltar', 5, 3],
  ]);
  const antigo = criarReprodutorLockstep(motor);
  assert.equal(antigo.receber([0, 0, 0]), 'aceito');
  assert.equal(antigo.avancar(), true);
});


test('duas instâncias reais produzem as mesmas leituras com quadros da sala', async () => {
  const motorA = await criarMotor(cartucho(), { multitap: true });
  const motorB = await criarMotor(cartucho(), { multitap: true });
  try {
    const a = criarReprodutorLockstep(motorA, 4, 5);
    const b = criarReprodutorLockstep(motorB, 4, 5);
    const quadros = [
      [0, ...controles],
      [1, 0, 0x180, 0x0d0, 0x110, 0x200],
      [2, 0, 0, 0, 0, 0],
    ];
    const ler = motor => {
      const ram = motor.cart.sram;
      return [amostra(ram, 0x10, 0), amostra(ram, 0x30, 0), amostra(ram, 0x30, 1),
        amostra(ram, 0x50, 0), amostra(ram, 0x50, 1)];
    };
    for (const quadro of quadros) {
      assert.equal(a.receber(quadro), 'aceito');
      assert.equal(b.receber(quadro), 'aceito');
      assert.equal(a.avancar(), true);
      assert.deepEqual(ler(motorA), quadro.slice(1));
    }
    for (const quadro of quadros) {
      assert.equal(b.avancar(), true);
      assert.deepEqual(ler(motorB), quadro.slice(1));
    }
    assert.equal(a.aplicados, b.aplicados);
  } finally { motorA.close(); motorB.close(); }
});

test('estado nativo restaura dois núcleos e continua a emulação de modo idêntico', async () => {
  const a = await criarMotor(cartucho(), {multitap:true});
  const b = await criarMotor(cartucho(), {multitap:true});
  try {
    aplicar(a, controles);
    for (let i=0;i<4;i++) a.runFrame();
    const estado = a.capturarEstado();
    assert.equal(String.fromCharCode(...estado.subarray(0,4)), 'LSSF');
    assert.ok(estado.length>0x20000);
    assert.throws(() => b.restaurarEstado(estado.subarray(0,64)), /incompatível/);
    const falso = estado.slice(); falso[0] = 0;
    assert.throws(() => b.restaurarEstado(falso), /incompatível/);
    b.restaurarEstado(estado);
    assert.deepEqual(b.capturarEstado(), estado);
    aplicar(a, [0,0,0,0x319,0]); aplicar(b, [0,0,0,0x319,0]);
    a.runFrame(); b.runFrame();
    assert.deepEqual(b.capturarEstado(), a.capturarEstado());
  } finally { a.close(); b.close(); }
});

// A sala distribui quadros de cinco posições. Um cartucho que utiliza só
// as duas linhas padrão deve continuar lendo P1/P2 independentemente do
// que chega às posições extras; um cartucho compatível lê os cinco.
function lerPortas(motor) {
  const ram = motor.cart.sram;
  return [amostra(ram, 0x10, 0), amostra(ram, 0x30, 0),
    amostra(ram, 0x30, 1), amostra(ram, 0x50, 0), amostra(ram, 0x50, 1)];
}

test('cada um dos 12 botões de cada porta funciona sem vazar entre jogadores', async () => {
  const m = await criarMotor(cartucho(), { multitap: true });
  try {
    for (let pad = 1; pad <= 5; pad++) {
      for (let tecla = 0; tecla < 12; tecla++) {
        const esperado = [0, 0, 0, 0, 0];
        esperado[pad - 1] = 1 << tecla;
        m.setPadButtonPressed(pad, tecla);
        m.runFrame();
        assert.deepEqual(lerPortas(m), esperado, 'pressão P' + pad + '/' + tecla);
        m.setPadButtonReleased(pad, tecla);
        m.runFrame();
        assert.deepEqual(lerPortas(m), [0, 0, 0, 0, 0], 'soltura P' + pad + '/' + tecla);
      }
    }
  } finally { m.close(); }
});

test('P1/P2 leem as mesmas máscaras com ou sem Multitap e rejeitam índices inválidos', async () => {
  const normal = await criarMotor(cartucho());
  const tap = await criarMotor(cartucho(), { multitap: true });
  try {
    const sequencias = [[0x421, 0x082], [0xfff, 0], [0, 0xfff], [0, 0]];
    for (const [p1, p2] of sequencias) {
      aplicar(normal, [p1,p2,0xfff,0xfff,0xfff]);
      aplicar(tap, [p1,p2,0x100,0x200,0x400]);
      for (const m of [normal, tap]) {
        for (const pad of [-1, 0, 6, 1.5, NaN]) m.setPadButtonPressed(pad,0);
        for (const tecla of [-1,12,1.5,NaN]) m.setPadButtonPressed(1,tecla);
        m.runFrame();
        assert.deepEqual(lerPortas(m).slice(0,2), [p1,p2]);
      }
      assert.equal(normal.cart.sram[0] & 2, 0); // linha 1 ausente; a linha 0 pode conter B
      assert.equal(tap.cart.sram[0], 2);
      assert.equal(lerPortas(normal)[2], 0);
      assert.deepEqual(lerPortas(tap).slice(2), [0x100,0x200,0x400]);
    }
  } finally { normal.close(); tap.close(); }
});

test('save de duas portas não é confundido com estado de cinco portas', async () => {
  const normal = await criarMotor(cartucho());
  const tap = await criarMotor(cartucho(), { multitap: true });
  try {
    aplicar(normal, [0x103,0x440]);
    aplicar(tap, controles);
    normal.runFrame(); tap.runFrame();
    const estadoNormal = normal.capturarEstado();
    const estadoTap = tap.capturarEstado();
    assert.notEqual(estadoNormal.length, estadoTap.length);
    assert.throws(() => normal.restaurarEstado(estadoTap), /incompatível/);
    assert.throws(() => tap.restaurarEstado(estadoNormal), /incompatível/);
    assert.deepEqual(normal.capturarEstado(), estadoNormal);
    assert.deepEqual(tap.capturarEstado(), estadoTap);
  } finally { normal.close(); tap.close(); }
});

test('matriz E338: 1, 2, 4 e 5 vagas ativas no cartucho sintético, soltura após desconectar', async () => {
  for (const quantidade of [1,2,4,5]) {
    const motor = await criarMotor(cartucho(), { multitap: true });
    try {
      const net = criarReprodutorLockstep(motor, 4, 5);
      const mascaras = controles.map((v, i) => i < quantidade ? v : 0);
      assert.equal(net.receber([0, ...mascaras]), 'aceito');
      assert.equal(net.avancar(), true);
      assert.deepEqual(lerPortas(motor), mascaras);
      assert.equal(net.receber([1, ...mascaras]), 'aceito');
      net.desconectar();
      assert.equal(net.pendentes, 0);
      assert.equal(net.motivo, 'desconectado');
      assert.equal(net.avancar(), false);
      assert.equal(net.receber([2, ...mascaras]), 'encerrado');
      // O frame direto comprova que todos os bits foram soltos no núcleo;
      // não representa continuação de uma partida após desconectar.
      motor.runFrame();
      assert.deepEqual(lerPortas(motor), [0,0,0,0,0]);
    } finally { motor.close(); }
  }
});
