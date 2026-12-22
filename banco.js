const { Pool } = require('pg');

// O driver utiliza as variáveis padrão de conexão do PostgreSQL.
const pool = new Pool();

module.exports = pool;
