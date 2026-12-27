/// <reference types="node" />
/**
 * Testes da casa aberta (rode com `npm test`): todo lugar de tarefa e todo objeto precisa ser alcançável
 * andando, e o cômodo de cada tarefa tem que bater com o do catálogo de hábitos.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HABITOS } from '../data/catalogo';
import { GRADE, INICIO, MAPA_A, MAPA_L, OBJETOS_CASA, PONTOS_TAREFA, andavel, andavelMaisPerto, caminho, comodoDe, trechos } from './mapa';
import { QUADROS_HEROI } from './heroi';

test('a grade tem o tamanho do mapa e só usa # o .', () => {
  assert.equal(GRADE.length, MAPA_A);
  for (const linha of GRADE) {
    assert.equal(linha.length, MAPA_L);
    assert.match(linha, /^[#o.]+$/);
  }
  assert.ok(andavel(INICIO), 'o herói precisa começar num lugar andável');
});

test('toda tarefa tem lugar alcançável, no cômodo certo, perto do objeto', () => {
  for (const h of HABITOS) {
    const p = PONTOS_TAREFA[h.id];
    assert.ok(p, `${h.id}: falta o lugar na casa`);
    assert.ok(andavel(p.chegada), `${h.id}: a chegada precisa ser andável`);
    assert.ok(caminho(INICIO, p.chegada), `${h.id}: não dá para chegar andando`);
    assert.equal(comodoDe(p.chegada), h.comodo, `${h.id}: está no cômodo errado`);
    const dist = Math.hypot(p.centro.x - p.chegada.x, p.centro.y - p.chegada.y);
    assert.ok(dist <= 2.6, `${h.id}: a chegada está longe demais do objeto (${dist.toFixed(1)})`);
    assert.ok(!andavel({ x: Math.round(p.centro.x), y: Math.round(p.centro.y) }), `${h.id}: o herói não pode pisar em cima do objeto`);
  }
});

test('objetos para explorar são alcançáveis e não ficam em cima de outra coisa', () => {
  const vistos = new Set<string>();
  for (const o of OBJETOS_CASA) {
    assert.ok(caminho(INICIO, o.chegada), `${o.sprite}: não dá para chegar andando`);
    const k = `${Math.round(o.centro.x)},${Math.round(o.centro.y)}`;
    assert.ok(!vistos.has(k), `${o.sprite}: dois objetos no mesmo lugar`);
    vistos.add(k);
  }
});

test('o caminho anda só em quadradinhos vizinhos e andáveis, e os trechos chegam ao destino', () => {
  const destinos = [...Object.values(PONTOS_TAREFA).map((p) => p.chegada), ...OBJETOS_CASA.map((o) => o.chegada)];
  for (const a of destinos)
    for (const b of destinos) {
      const c = caminho(a, b)!;
      assert.ok(c, 'sem caminho');
      let atual = a;
      for (const p of c) {
        assert.equal(Math.abs(p.x - atual.x) + Math.abs(p.y - atual.y), 1);
        assert.ok(andavel(p));
        atual = p;
      }
      const t = trechos(a, c);
      if (c.length) assert.deepEqual(t[t.length - 1].ate, b);
      assert.equal(t.reduce((s, x) => s + x.tamanho, 0), c.length);
    }
  assert.equal(caminho(INICIO, { x: 0, y: 0 }), null, 'parede não é destino');
  assert.ok(andavelMaisPerto({ x: 2, y: 3 }), 'tocar na cama leva para perto dela');
});

test('herói: todos os quadros com 16x20', () => {
  for (const [pose, quadros] of Object.entries(QUADROS_HEROI))
    for (const q of quadros) {
      assert.equal(q.length, 20, pose);
      for (const l of q) assert.equal(l.length, 16, pose);
    }
});

test('coreografias: 3 passos por tarefa, tudo dentro do palco e com objetos que existem', async () => {
  const { COREOGRAFIAS, PALCO_A, PALCO_L, posicaoFinal } = await import('./coreografias');
  const { SPRITE_IDS } = await import('../jogos/sprites');
  for (const h of HABITOS) {
    const cenas = COREOGRAFIAS[h.id];
    assert.equal(cenas.length, 3, `${h.id}: precisa de 3 passos, um para cada passo do catálogo`);
    cenas.forEach((c, i) => {
      assert.ok(c.atores.length > 0 || c.heroi.de !== undefined || c.adulto, `${h.id} passo ${i + 1}: palco vazio`);
      for (const a of c.atores) {
        if ('sprite' in a.coisa) assert.ok((SPRITE_IDS as readonly string[]).includes(a.coisa.sprite), `${h.id}: sprite ${a.coisa.sprite} não existe`);
        for (const p of [{ x: a.x, y: a.y }, posicaoFinal(a)]) {
          assert.ok(p.x - a.tam / 2 >= -2 && p.x + a.tam / 2 <= PALCO_L + 2, `${h.id} passo ${i + 1}: objeto sai do palco na horizontal`);
          assert.ok(p.y - a.tam / 2 >= -2 && p.y + a.tam / 2 <= PALCO_A + 4, `${h.id} passo ${i + 1}: objeto sai do palco na vertical`);
        }
      }
      // Ninguém "parado" sem motivo: todo passo tem algum movimento (gesto, andar ou objeto se mexendo).
      const temMovimento = c.heroi.de !== undefined || c.atores.some((a) => a.mov && a.mov.tipo !== 'parado') || c.atores.some((a) => 'desenho' in a.coisa && a.coisa.desenho === 'gotas');
      assert.ok(temMovimento, `${h.id} passo ${i + 1}: falta o gesto do passo`);
    });
  }
});
