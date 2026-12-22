const banco = require('../banco');
const { validarPortas, converterParaCentavos } = require('../testevalidacao');

async function transferir(origem, destino, valor) {
  validarPortas(origem, destino);
  const centavos = converterParaCentavos(valor);
  if (process.env.MODO_BANCO !== 'postgres') {
    require('../simulacao').transferir(origem, destino, centavos);
    return centavos;
  }
  const cliente = await banco.connect();
  try {
    await cliente.query('BEGIN');
    // Bloqueia as duas contas na mesma ordem durante a movimentação.
    const { rows } = await cliente.query(
      'SELECT id, nome, saldo_centavos FROM contas WHERE nome = ANY($1::text[]) ORDER BY id FOR UPDATE',
      [[origem, destino]]
    );
    const contaOrigem = rows.find((conta) => conta.nome === origem);
    const contaDestino = rows.find((conta) => conta.nome === destino);
    if (!contaOrigem || !contaDestino) {
      throw new Error('Conta não encontrada. Inicialize o banco.');
    }
    if (BigInt(contaOrigem.saldo_centavos) < centavos) {
      throw new Error('Saldo insuficiente na origem.');
    }
    const quantia = centavos.toString();
    await cliente.query(
      'UPDATE contas SET saldo_centavos = saldo_centavos - $1 WHERE id = $2',
      [quantia, contaOrigem.id]
    );
    await cliente.query(
      'UPDATE contas SET saldo_centavos = saldo_centavos + $1 WHERE id = $2',
      [quantia, contaDestino.id]
    );
    await cliente.query(
      'INSERT INTO transferencias (origem_id, destino_id, valor_centavos) VALUES ($1, $2, $3)',
      [contaOrigem.id, contaDestino.id, quantia]
    );
    await cliente.query('COMMIT');
    return centavos;
  } catch (erro) {
    await cliente.query('ROLLBACK').catch(() => {});
    throw erro;
  } finally {
    cliente.release();
  }
}

module.exports = { transferir };
