const fs = require('node:fs');
const path = require('node:path');
const { validarPortas } = require('./testevalidacao');
const porta1 = require('./portas/porta1');
const porta2 = require('./portas/porta2');

function criarSimulacao(caminho = path.join(__dirname, 'saldobd', 'simulacao.json')) {
  function carregar() {
    if (fs.existsSync(caminho)) {
      return JSON.parse(fs.readFileSync(caminho, 'utf8'));
    }
    // Lê os valores iniciais das duas contas no arquivo SQL do projeto.
    const sql = fs.readFileSync(path.join(__dirname, 'saldobd', 'dados.sql'), 'utf8');
    const contas = {};
    for (const porta of [porta1, porta2]) {
      const linha = sql.match(new RegExp("\\('" + porta.nome + "',\\s*'[^']*',\\s*(\\d+)\\)"));
      if (!linha) throw new Error(`Saldo inicial de ${porta.nome} não encontrado no SQL.`);
      contas[porta.nome] = linha[1];
    }
    return { contas, transferencias: [] };
  }

  function consultar() {
    const { contas } = carregar();
    return [porta1, porta2].map((porta) => ({
      ...porta,
      saldoCentavos: BigInt(contas[porta.nome])
    }));
  }

  function transferir(origem, destino, centavos) {
    validarPortas(origem, destino);
    if (typeof centavos !== 'bigint' || centavos <= 0n) {
      throw new Error('O valor deve ser positivo.');
    }
    const dados = carregar();
    const saldo = BigInt(dados.contas[origem]);
    if (saldo < centavos) throw new Error('Saldo insuficiente na origem.');
    dados.contas[origem] = String(saldo - centavos);
    dados.contas[destino] = String(BigInt(dados.contas[destino]) + centavos);
    dados.transferencias.push({ origem, destino, centavos: String(centavos), data: new Date().toISOString() });
    const temporario = caminho + '.tmp';
    fs.writeFileSync(temporario, JSON.stringify(dados, null, 2));
    fs.renameSync(temporario, caminho);
  }

  return { consultar, transferir };
}

module.exports = { criarSimulacao, ...criarSimulacao() };
