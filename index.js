const readline = require('node:readline/promises');
const { stdin, stdout } = require('node:process');
const banco = require('./banco');
const porta1 = require('./portas/porta1');
const porta2 = require('./portas/porta2');
const { consultarSaldos } = require('./acoes/saldo');
const { transferir } = require('./acoes/transacoes');
const { formatarReais } = require('./testevalidacao');

async function executar() {
  const terminal = readline.createInterface({ input: stdin, output: stdout });
  try {
    while (true) {
      console.log('\n1 - Consultar saldos\n2 - Transferir\n0 - Sair');
      const opcao = (await terminal.question('Escolha: ')).trim();
      if (opcao === '0') break;
      try {
        if (opcao === '1') {
          for (const conta of await consultarSaldos()) {
            console.log(`${conta.rotulo}: ${formatarReais(conta.saldoCentavos)}`);
          }
        } else if (opcao === '2') {
          const escolha = (await terminal.question('Origem (1 - Porta 1, 2 - Porta 2): ')).trim();
          if (!['1', '2'].includes(escolha)) {
            console.log('Porta inválida.');
            continue;
          }
          const [origem, destino] = escolha === '1' ? [porta1, porta2] : [porta2, porta1];
          const valor = await terminal.question(`Valor de ${origem.rotulo} para ${destino.rotulo} (R$): `);
          const centavos = await transferir(origem.nome, destino.nome, valor);
          console.log(`Transferência de ${formatarReais(centavos)} concluída.`);
        } else {
          console.log('Opção inválida.');
        }
      } catch (erro) {
        console.error('Operação não concluída:', erro.message);
      }
    }
  } finally {
    terminal.close();
    await banco.end();
  }
}

executar().catch((erro) => {
  console.error('Não foi possível executar o programa:', erro.message);
  process.exitCode = 1;
});
