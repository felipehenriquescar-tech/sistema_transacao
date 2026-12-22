const fs = require('node:fs/promises');
const path = require('node:path');
const banco = require('./banco');

async function iniciar() {
  const sql = await fs.readFile(path.join(__dirname, 'saldobd', 'dados.sql'), 'utf8');
  await banco.query(sql);
}

iniciar()
  .then(() => console.log('Tabelas e contas inicializadas.'))
  .catch((erro) => {
    console.error('Não foi possível inicializar o banco:', erro.message);
    process.exitCode = 1;
  })
  .finally(() => banco.end());
