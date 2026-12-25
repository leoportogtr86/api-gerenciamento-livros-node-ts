const { test } = require('node:test');
const assert = require('node:assert/strict');
const Livro = require('../src/models/Livro').default;

test('modelo aceita livro sintético válido e rejeita campos ausentes', async () => {
  const livro = new Livro({ titulo: 'Livro sintético', autor: 'Autor teste', anoPublicacao: 2026, descricao: 'Descrição teste' });
  await livro.validate();
  await assert.rejects(new Livro({}).validate(), { name: 'ValidationError' });
  assert.ok(Livro.findByIdAndUpdate(livro._id, { titulo: 'Outro título' }));
});
