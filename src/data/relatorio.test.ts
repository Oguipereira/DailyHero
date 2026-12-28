import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Registro } from '../state/AppState';

import { somarDias } from './datas';
import { independencia, missoesQueTravam, plural, registrosDeExemplo, sentimentoEDesempenho } from './relatorio';

const HOJE = '2026-12-27';

function reg(dia: string, extra: Partial<Registro>): Registro {
  return {
    id: Math.random().toString(36),
    dia,
    atividade: 'jogo:memoria',
    modulo: 'cog',
    nivel: 1,
    acertos: 5,
    rodadas: 10,
    acertouDePrimeira: false,
    tentativas: 10,
    ajudas: 0,
    segundos: 60,
    enviado: false,
    ...extra,
  };
}

test('plural: 1 tarefa, 2 tarefas', () => {
  assert.equal(plural(1, 'tarefa', 'tarefas'), '1 tarefa');
  assert.equal(plural(0, 'tarefa', 'tarefas'), '0 tarefas');
  assert.equal(plural(7, 'jogo', 'jogos'), '7 jogos');
});

test('independência: % sem ajuda por semana, da mais antiga para esta; semana vazia = null', () => {
  const r = [
    reg(HOJE, { ajudas: 0 }),
    reg(HOJE, { ajudas: 1 }),
    reg(somarDias(HOJE, -7), { ajudas: 1 }),
    reg(somarDias(HOJE, -21), { ajudas: 0 }),
  ];
  const s = independencia(r, HOJE);
  assert.deepEqual(s.map((x) => x.valor), [100, null, 0, 50]);
  assert.equal(s[3].rotulo, 'esta sem.');
});

test('sentimento × desempenho: média por sentimento, só com dias suficientes', () => {
  const ontem = somarDias(HOJE, -1);
  const anteontem = somarDias(HOJE, -2);
  const r = [reg(HOJE, { acertos: 8 }), reg(ontem, { acertos: 6 }), reg(anteontem, { acertos: 3 })];
  const l = [
    { dia: HOJE, sentimento: 'bem' as const, enviado: true },
    { dia: ontem, sentimento: 'bem' as const, enviado: true },
    { dia: anteontem, sentimento: 'chateado' as const, enviado: true },
  ];
  const s = sentimentoEDesempenho(r, l);
  assert.deepEqual(s.find((x) => x.sentimento === 'bem'), { sentimento: 'bem', dias: 2, valor: 70 });
  assert.equal(s.find((x) => x.sentimento === 'chateado')?.valor, null, 'um dia só não vira conclusão');
});

test('missões que travam: só tarefas de casa, a mais difícil primeiro', () => {
  const r = [
    reg(HOJE, { atividade: 'tarefa:dentes', acertouDePrimeira: true, ajudas: 0, rodadas: 1, acertos: 1 }),
    reg(HOJE, { atividade: 'tarefa:arrumar', acertouDePrimeira: false, ajudas: 1, rodadas: 1, acertos: 0 }),
    reg(somarDias(HOJE, -1), { atividade: 'tarefa:arrumar', acertouDePrimeira: true, ajudas: 0, rodadas: 1, acertos: 1 }),
    reg(HOJE, { atividade: 'jogo:memoria' }),
    reg(somarDias(HOJE, -40), { atividade: 'tarefa:banho', acertouDePrimeira: false }),
  ];
  const m = missoesQueTravam(r, HOJE);
  assert.deepEqual(m.map((x) => x.habito), ['arrumar', 'dentes']);
  assert.equal(m[0].dePrimeira, 50);
  assert.equal(m[0].ajudas, 0.5);
});

test('exemplo: 4 semanas, ajuda diminuindo e dias chateados mais difíceis', () => {
  const { registros, licoes } = registrosDeExemplo(HOJE);
  const ind = independencia(registros, HOJE);
  assert.ok((ind[3].valor ?? 0) > (ind[0].valor ?? 100), 'a independência sobe no exemplo');
  const s = sentimentoEDesempenho(registros, licoes);
  const bem = s.find((x) => x.sentimento === 'bem')!.valor!;
  const chateado = s.find((x) => x.sentimento === 'chateado')!.valor!;
  assert.ok(chateado < bem);
  assert.ok(missoesQueTravam(registros, HOJE).length >= 5);
});

test('PDF: o HTML tem as seções e escapa o texto das observações', async () => {
  const { htmlDoRelatorio } = await import('./relatorioPdf');
  const { registros, licoes } = registrosDeExemplo(HOJE);
  const html = htmlDoRelatorio({
    nome: 'Theo',
    hoje: HOJE,
    registros,
    licoes,
    observacoes: [{ id: '1', quando: `${HOJE}T10:00:00`, autor: 'responsavel', texto: 'Dormiu <mal>', visivelFamilia: true }],
  });
  for (const t of ['Relatório de Theo', 'Independência', 'Como se sentiu', 'Missões de casa', 'Se arrumar', 'Dia após dia']) assert.ok(html.includes(t), t);
  assert.ok(html.includes('Dormiu &lt;mal&gt;') && !html.includes('<mal>'));
});
