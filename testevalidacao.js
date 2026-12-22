const porta1 = require('./portas/porta1');
const porta2 = require('./portas/porta2');

const nomesPermitidos = new Set([porta1.nome, porta2.nome]);
const limiteCentavos = 9223372036854775807n;

function validarPortas(origem, destino) {
  if (!nomesPermitidos.has(origem) || !nomesPermitidos.has(destino)) {
    throw new Error('Escolha uma porta válida.');
  }
  if (origem === destino) {
    throw new Error('A origem e o destino devem ser diferentes.');
  }
}

// Aceita reais com até duas casas decimais, usando vírgula ou ponto.
function converterParaCentavos(entrada) {
  const texto = String(entrada).trim();
  if (!/^\d{1,17}([,.]\d{1,2})?$/.test(texto)) {
    throw new Error('Informe um valor válido, como 10,50.');
  }
  const [reais, fracao = ''] = texto.split(/[,.]/);
  const centavos = BigInt(reais) * 100n + BigInt(fracao.padEnd(2, '0'));
  if (centavos <= 0n || centavos > limiteCentavos) {
    throw new Error('O valor deve ser positivo e estar dentro do limite permitido.');
  }
  return centavos;
}

function formatarReais(centavos) {
  const valor = BigInt(centavos);
  const reais = (valor / 100n).toLocaleString('pt-BR');
  return `R$ ${reais},${String(valor % 100n).padStart(2, '0')}`;
}

module.exports = { validarPortas, converterParaCentavos, formatarReais };
