import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import { HABITOS } from '../data/catalogo';

import { NOMES_OBJETOS_CASA, tarefaNoIdioma } from './catalogo';
import { IDIOMAS, idiomaValido } from './idiomas';
import { DIAS, TEXTOS, traduzir, type Chave } from './textos';

const variaveis = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

test('todo texto existe nos 3 idiomas, com as mesmas {variáveis}', () => {
  for (const [chave, trio] of Object.entries(TEXTOS)) {
    for (const i of IDIOMAS) assert.ok(trio[i].trim().length > 0, `${chave} sem ${i}`);
    assert.deepEqual(variaveis(trio.en), variaveis(trio.pt), `${chave}: variáveis do inglês`);
    assert.deepEqual(variaveis(trio.es), variaveis(trio.pt), `${chave}: variáveis do espanhol`);
  }
});

test('traduzir troca as variáveis e cai no português se faltar idioma', () => {
  assert.equal(traduzir('en', 'ola', { nome: 'Theo' }), 'Hi, Theo!');
  assert.equal(traduzir('es', 'variosDias', { n: 3 }), '3 días seguidos');
  assert.equal(idiomaValido('fr'), 'pt');
  assert.equal(idiomaValido('es'), 'es');
  assert.ok(Object.keys(TEXTOS).includes('muitoBem' satisfies Chave));
});

test('as 9 tarefas têm nome, dica e 3 passos em inglês e espanhol', () => {
  for (const h of HABITOS) {
    for (const i of IDIOMAS) {
      const t = tarefaNoIdioma(h, i);
      assert.ok(t.nome && t.dica, `${h.id} ${i}`);
      assert.equal(t.passos.length, 3);
      t.passos.forEach((p) => assert.ok(p.trim().length > 0, `${h.id} ${i} passo vazio`));
    }
  }
});

test('todo objeto da casa tem tradução', () => {
  const arquivo = readFileSync(join(__dirname, '../casa/casaIso.ts'), 'utf8');
  const nomes = new Set([...arquivo.matchAll(/nome: '([^']+)'/g)].map((m) => m[1]));
  for (const n of nomes) assert.ok(NOMES_OBJETOS_CASA.includes(n), `falta traduzir: ${n}`);
});

test('a semana tem 7 dias em cada idioma', () => {
  for (const i of IDIOMAS) {
    assert.equal(DIAS[i].nomes.length, 7);
    assert.equal(DIAS[i].letras.length, 7);
  }
});
