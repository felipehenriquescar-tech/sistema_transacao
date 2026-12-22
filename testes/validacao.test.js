const test = require('node:test');
const assert = require('node:assert/strict');
const { validarPortas, converterParaCentavos, formatarReais } = require('../testevalidacao');

test('converte valores monetários em centavos', () => {
  assert.equal(converterParaCentavos('10,50'), 1050n);
  assert.equal(converterParaCentavos('0.01'), 1n);
  assert.equal(converterParaCentavos('12'), 1200n);
  assert.equal(formatarReais(1050n), 'R$ 10,50');
});

test('recusa valores inválidos', () => {
  for (const valor of ['', '0', '-1', '1,234', 'abc', 'Infinity', '99999999999999999']) {
    assert.throws(() => converterParaCentavos(valor));
  }
});

test('exige duas portas diferentes e existentes', () => {
  assert.doesNotThrow(() => validarPortas('porta1', 'porta2'));
  assert.doesNotThrow(() => validarPortas('porta2', 'porta1'));
  assert.throws(() => validarPortas('porta1', 'porta1'));
  assert.throws(() => validarPortas('porta3', 'porta1'));
});
