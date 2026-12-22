# Sistema de transações

Aplicação de terminal em Node.js com duas contas e valores simulados. Não movimenta dinheiro real.

## Executar

1. Tenha Node.js disponível.
2. Execute `npm install` para instalar as dependências.
3. Execute `npm start` e escolha uma opção no menu.

A simulação local usa os saldos iniciais de `saldobd/dados.sql` e salva as alterações em `saldobd/simulacao.json` após a primeira transferência. Para reiniciar os valores, guarde uma cópia desse arquivo e remova o original.

## PostgreSQL opcional

O modo padrão dispensa PostgreSQL. Para utilizar um banco PostgreSQL já configurado, execute `npm run init-db` e depois defina `MODO_BANCO=postgres` no ambiente antes de iniciar o programa.

Cada transferência usa a porta escolhida como origem e a outra como destino. Informe o valor como `10,50` ou `10.50`. Os saldos são armazenados em centavos e a movimentação é registrada na tabela `transferencias`.

## Organização

- `portas/` identifica as duas contas.
- `acoes/saldo.js` consulta os saldos.
- `acoes/transacoes.js` movimenta os valores e registra a transferência.
- `testevalidacao.js` verifica as entradas e converte valores monetários.
- `index.js` executa o menu.
- `simulacao.js` mantém os saldos e o histórico locais.
- `npm test` executa os testes automatizados.
