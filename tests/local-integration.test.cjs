const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const { once } = require('node:events');

async function withApi(run) {
  const port = 18345;
  const db = 'audit_test_' + randomUUID().replaceAll('-', '');
  const uri = 'mongodb://127.0.0.1:27017/' + db;
  const child = spawn(process.execPath, ['-r','ts-node/register','src/index.ts'], {
    env: { ...process.env, MONGODB_URI: uri, PORT: String(port), HOST: '127.0.0.1' },
    stdio: ['ignore','pipe','pipe']
  });
  let output = '';
  child.stdout.on('data', chunk => output += chunk);
  child.stderr.on('data', chunk => output += chunk);
  try {
    for (let i=0; i<100 && !output.includes('API pronta'); i++) {
      if (child.exitCode !== null) throw Error('API saiu antes de iniciar');
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    assert.ok(output.includes('API pronta'), 'API não iniciou no prazo');
    async function request(method, path, body, status) {
      const response = await fetch('http://127.0.0.1:' + port + path, {
        method, headers: { 'Content-Type': 'application/json' },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
      assert.equal(response.status, status, method + ' ' + path);
      return response.json();
    }
    await run(request);
  } finally {
    if (child.exitCode === null) { child.kill('SIGTERM'); await once(child,'exit'); }
  }
}

test('CRUD de livros no MongoDB descartável', {timeout: 40000}, async () => withApi(async req => {
  const livro = {titulo:'Livro sintético',autor:'Autor teste',anoPublicacao:2026,descricao:'Descrição teste'};
  const a = await req('POST','/livros',livro,201);
  let livros = await req('GET','/livros',undefined,200);
  assert.equal(livros.length,1);
  assert.equal(livros[0]._id,a._id);
  await req('PUT','/livros/'+a._id,{...livro,titulo:'Outro título'},200);
  livros = await req('GET','/livros',undefined,200);
  assert.equal(livros[0].titulo,'Outro título');
  await req('DELETE','/livros/'+a._id,undefined,200);
  assert.deepEqual(await req('GET','/livros',undefined,200),[]);
}));
