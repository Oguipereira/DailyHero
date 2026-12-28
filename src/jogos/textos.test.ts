/// <reference types="node" />
/**
 * Testes da tradução dos jogos: rode com `npm test`.
 * Conferem que nenhum objeto, jogo, emoção, par ou momento do dia ficou sem texto em algum idioma,
 * e que os artigos de inglês e espanhol saem certos.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { JOGOS } from '../data/catalogo';
import { IDIOMAS } from '../i18n/idiomas';

import { MOMENTOS, PARES } from './dados';
import { SPRITE_IDS } from './sprites';
import { textosJogo, type EmocaoId } from './textos';

const EMOCOES: EmocaoId[] = ['feliz', 'triste', 'bravo', 'assustado', 'calmo'];

test('todo objeto tem nome em português, inglês e espanhol', () => {
  for (const idioma of IDIOMAS) {
    const tx = textosJogo(idioma);
    for (const id of SPRITE_IDS) assert.ok(tx.nome(id).trim().length > 0, `${id} sem nome em ${idioma}`);
  }
});

test('artigos: "the" em inglês, "el" ou "la" em espanhol', () => {
  const en = textosJogo('en');
  const es = textosJogo('es');
  for (const id of SPRITE_IDS) {
    assert.match(en.oNome(id), /^the /, id);
    assert.match(es.oNome(id), /^(el|la) /, id);
  }
});

test('todo jogo tem nome curto nos 3 idiomas, e o português bate com o catálogo', () => {
  for (const j of JOGOS) {
    assert.equal(textosJogo('pt').nomeJogo(j.id), j.curto);
    for (const idioma of IDIOMAS) assert.ok(textosJogo(idioma).nomeJogo(j.id).length > 0);
  }
});

test('toda emoção tem nome e pista nos 3 idiomas', () => {
  for (const idioma of IDIOMAS) {
    for (const e of EMOCOES) {
      const { rotulo, pista } = textosJogo(idioma).emocao(e);
      assert.ok(rotulo && pista, `${e} em ${idioma}`);
    }
  }
});

test('todo par da Associação tem o "porquê" nos 3 idiomas', () => {
  for (const idioma of IDIOMAS) {
    for (const [a, b] of PARES) assert.ok(textosJogo(idioma).porque(a, b).length > 0, `${a}+${b} em ${idioma}`);
  }
});

test('todo momento do dia tem tradução (e o português é o mesmo de dados.ts)', () => {
  for (const m of MOMENTOS) {
    assert.equal(textosJogo('pt').momento(m.id, m.rotulo), m.rotulo);
    assert.notEqual(textosJogo('en').momento(m.id, m.rotulo), m.rotulo, `${m.rotulo} sem inglês`);
  }
});

test('nenhuma frase fixa em inglês ficou igual ao português', () => {
  const pt = textosJogo('pt') as Record<string, unknown>;
  const en = textosJogo('en') as Record<string, unknown>;
  for (const [k, v] of Object.entries(pt)) {
    if (typeof v !== 'string' || k === 'idioma') continue;
    assert.notEqual(en[k], v, `"${k}" igual ao português`);
  }
});
