const test = require('node:test');
const assert = require('node:assert/strict');
process.env.MODO_BANCO = 'postgres';
const banco = require('../banco');
const { transferir } = require('../acoes/transacoes');

function clienteSimulado(saldoOrigem) {
  const consultas = [];
  let liberado = false;
  return {
    consultas,
    get liberado() { return liberado; },
    async query(sql, parametros) {
      consultas.push({ sql, parametros });
      if (sql.startsWith('SELECT')) {
        return { rows: [
          { id: '1', nome: 'porta1', saldo_centavos: saldoOrigem },
          { id: '2', nome: 'porta2', saldo_centavos: '300000' }
        ] };
      }
      return { rows: [] };
    },
    release() { liberado = true; }
  };
}

test('registra débito, crédito e transferência na mesma transação', async (t) => {
  const cliente = clienteSimulado('300000');
  t.mock.method(banco, 'connect', async () => cliente);
  assert.equal(await transferir('porta1', 'porta2', '10,50'), 1050n);
  assert.equal(cliente.consultas[0].sql, 'BEGIN');
  assert.match(cliente.consultas[2].sql, /saldo_centavos -/);
  assert.match(cliente.consultas[3].sql, /saldo_centavos \+/);
  assert.match(cliente.consultas[4].sql, /INSERT INTO transferencias/);
  assert.equal(cliente.consultas[5].sql, 'COMMIT');
  assert.equal(cliente.liberado, true);
});

test('desfaz a transação quando o saldo é insuficiente', async (t) => {
  const cliente = clienteSimulado('100');
  t.mock.method(banco, 'connect', async () => cliente);
  await assert.rejects(transferir('porta1', 'porta2', '10'), /Saldo insuficiente/);
  assert.deepEqual(cliente.consultas.map(({ sql }) => sql.split(' ')[0]), ['BEGIN', 'SELECT', 'ROLLBACK']);
  assert.equal(cliente.liberado, true);
});
