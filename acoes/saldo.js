const banco = require('../banco');
const porta1 = require('../portas/porta1');
const porta2 = require('../portas/porta2');

async function consultarSaldos() {
  if (process.env.MODO_BANCO !== 'postgres') {
    return require('../simulacao').consultar();
  }
  const { rows } = await banco.query(
    'SELECT nome, saldo_centavos FROM contas WHERE nome = ANY($1::text[])',
    [[porta1.nome, porta2.nome]]
  );
  return [porta1, porta2].map((porta) => {
    const conta = rows.find((linha) => linha.nome === porta.nome);
    if (!conta) throw new Error(`Conta ${porta.nome} não encontrada. Inicialize o banco.`);
    return { ...porta, saldoCentavos: BigInt(conta.saldo_centavos) };
  });
}

module.exports = { consultarSaldos };
