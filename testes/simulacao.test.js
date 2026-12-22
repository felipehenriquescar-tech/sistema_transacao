const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { criarSimulacao } = require('../simulacao');

test('transfere valores simulados e mantém os saldos ao reabrir', (t) => {
  const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'transacoes-'));
  t.after(() => fs.rmSync(pasta, { recursive: true, force: true }));
  const arquivo = path.join(pasta, 'simulacao.json');
  const simulacao = criarSimulacao(arquivo);
  const [antes1, antes2] = simulacao.consultar();
  simulacao.transferir('porta1', 'porta2', 1050n);
  const [depois1, depois2] = criarSimulacao(arquivo).consultar();
  assert.equal(depois1.saldoCentavos, antes1.saldoCentavos - 1050n);
  assert.equal(depois2.saldoCentavos, antes2.saldoCentavos + 1050n);
  assert.throws(() => simulacao.transferir('porta1', 'porta2', antes1.saldoCentavos + 1n), /Saldo insuficiente/);
  assert.deepEqual(simulacao.consultar(), [depois1, depois2]);
});
