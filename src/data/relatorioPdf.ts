import { HABITOS, statusDoValor } from '@/data/catalogo';
import type { Licao, Observacao, Registro } from '@/state/AppState';
import { cores, duo, modulos, status } from '@/theme/tokens';

import { somarDias } from './datas';
import {
  acertosPorDia,
  dataCurta,
  diaAposDia,
  evolucao,
  independencia,
  missoesQueTravam,
  plural,
  porModulo,
  sentimentoEDesempenho,
} from './relatorio';

/**
 * Relatório em PDF para levar ao terapeuta (ou guardar): as mesmas contas da tela, numa página A4.
 * Aqui só se monta o HTML (sem React, dá para testar); quem vira PDF é o expo-print, na tela.
 */
export const NOME_SENTIMENTO = { bem: 'Bem', mais: 'Mais ou menos', chateado: 'Chateado' } as const;

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function barra(valor: number | null, cor: string) {
  const v = valor ?? 0;
  return `<div class="trilho"><div class="barra" style="width:${v}%;background:${cor}"></div></div>`;
}

export function nomeDaMissao(habito: string) {
  return HABITOS.find((h) => h.id === habito)?.nome ?? habito;
}

export function htmlDoRelatorio({
  nome,
  hoje,
  registros,
  licoes,
  observacoes,
}: {
  nome: string;
  hoje: string;
  registros: Registro[];
  licoes: Licao[];
  observacoes: Observacao[];
}) {
  const evo = evolucao(registros, hoje);
  const semana = acertosPorDia(registros, hoje);
  const mods = porModulo(registros, hoje);
  const ind = independencia(registros, hoje);
  const sent = sentimentoEDesempenho(registros, licoes);
  const missoes = missoesQueTravam(registros, hoje);
  const dias = diaAposDia(registros, licoes, 14);
  const desde = somarDias(hoje, -27);

  const linhaSemana = semana
    .map((d) => `<td><div class="col"><div class="colv" style="height:${d.valor ?? 0}%"></div></div><b>${d.valor ?? '–'}</b><br>${d.rotulo}</td>`)
    .join('');
  const linhasModulos = mods
    .map(({ modulo, valor }) => {
      const s = status[statusDoValor(valor)];
      return `<tr><td>${esc(modulos[modulo].nome)}</td><td class="num">${valor}%</td><td>${barra(valor, s.barra)}</td><td>${esc(s.rotulo)}</td></tr>`;
    })
    .join('');
  const linhasInd = ind.map((s) => `<tr><td>${s.rotulo}</td><td class="num">${s.valor === null ? '–' : `${s.valor}%`}</td><td>${barra(s.valor, duo.verde)}</td></tr>`).join('');
  const linhasSent = sent
    .map((s) => `<tr><td>${NOME_SENTIMENTO[s.sentimento]}</td><td class="num">${s.valor === null ? '–' : `${s.valor}%`}</td><td>${barra(s.valor, duo.azul)}</td><td>${plural(s.dias, 'dia', 'dias')}</td></tr>`)
    .join('');
  const linhasMissoes = missoes
    .map(
      (m) =>
        `<tr><td>${esc(nomeDaMissao(m.habito))}</td><td class="num">${m.dePrimeira}%</td><td class="num">${m.ajudas.toLocaleString('pt-BR')}</td><td class="num">${(Math.round(m.segundos / 6) / 10).toLocaleString('pt-BR')} min</td><td class="num">${m.vezes}</td></tr>`,
    )
    .join('');
  const linhasDias = dias
    .map(
      (d) =>
        `<tr><td>${dataCurta(d.dia)}</td><td>${plural(d.tarefas, 'tarefa', 'tarefas')} · ${plural(d.jogos, 'jogo', 'jogos')}</td><td class="num">${d.acertos === null ? '–' : `${d.acertos}%`}</td><td class="num">${d.ajudas}</td><td>${d.sentimento ? NOME_SENTIMENTO[d.sentimento] : '–'}</td></tr>`,
    )
    .join('');
  const obs = observacoes
    .slice(0, 8)
    .map((o) => `<li><b>${o.autor === 'profissional' ? 'Profissional' : 'Família'}</b> (${dataCurta(o.quando.slice(0, 10))}): ${esc(o.texto)}</li>`)
    .join('');

  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Relatório de ${esc(nome)}</title>
<style>
  @page { size: A4; margin: 14mm; }
  body { font-family: -apple-system, 'Helvetica Neue', Arial, sans-serif; color: ${cores.texto}; font-size: 11pt; }
  h1 { font-size: 20pt; margin: 0; } h2 { font-size: 13pt; margin: 18px 0 6px; color: ${cores.primaria}; }
  .sub { color: ${cores.textoSuave}; margin-top: 2px; }
  .topo { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 3px solid ${duo.verde}; padding-bottom: 8px; }
  .marca { font-weight: 800; color: ${cores.primaria}; }
  .destaque { background: ${duo.verdeClaro}; color: ${duo.verdeTexto}; padding: 8px 12px; border-radius: 10px; margin-top: 12px; }
  table { width: 100%; border-collapse: collapse; } td, th { padding: 4px 6px; border-bottom: 1px solid ${cores.borda}; text-align: left; vertical-align: middle; }
  th { font-size: 9pt; color: ${cores.textoSuave}; } .num { text-align: right; white-space: nowrap; }
  .trilho { background: ${cores.borda}; height: 9px; border-radius: 5px; min-width: 120px; } .barra { height: 9px; border-radius: 5px; }
  .semana td { text-align: center; border: none; font-size: 9pt; } .col { height: 70px; display: flex; align-items: flex-end; justify-content: center; }
  .colv { width: 26px; background: ${cores.primaria}; border-radius: 4px 4px 0 0; }
  .nota { color: ${cores.textoSuave}; font-size: 9pt; } ul { padding-left: 18px; }
  .rodape { margin-top: 18px; color: ${cores.textoSuave}; font-size: 8.5pt; border-top: 1px solid ${cores.borda}; padding-top: 6px; }
</style></head><body>
<div class="topo"><div><h1>Relatório de ${esc(nome)}</h1><div class="sub">De ${dataCurta(desde)} a ${dataCurta(hoje)}</div></div><div class="marca">Daily Hero</div></div>
${evo !== null ? `<div class="destaque">${evo >= 0 ? `+${evo}` : evo} pontos de acerto de primeira em relação à semana anterior.</div>` : ''}
<h2>Acertos de primeira nos últimos 7 dias</h2><table class="semana"><tr>${linhaSemana}</tr></table>
<h2>Áreas de estímulo (últimas 4 semanas)</h2><table><tr><th>Área</th><th class="num">Acerto</th><th></th><th>Situação</th></tr>${linhasModulos}</table>
<h2>Independência: atividades feitas sem ajuda</h2><table>${linhasInd}</table>
<h2>Como se sentiu × desempenho</h2><table><tr><th>Disse que estava</th><th class="num">Acerto médio</th><th></th><th>Dias</th></tr>${linhasSent}</table>
<p class="nota">Uma pista para conversar na sessão, não uma regra.</p>
<h2>Missões de casa (da que mais precisa de apoio para a mais fácil)</h2>
<table><tr><th>Missão</th><th class="num">De primeira</th><th class="num">Ajudas por vez</th><th class="num">Tempo médio</th><th class="num">Vezes</th></tr>${linhasMissoes}</table>
<h2>Dia após dia (últimas 2 semanas)</h2><table><tr><th>Dia</th><th>Feito</th><th class="num">Acerto</th><th class="num">Ajudas</th><th>Como se sentiu</th></tr>${linhasDias}</table>
${obs ? `<h2>Observações</h2><ul>${obs}</ul>` : ''}
<div class="rodape">Gerado pelo app Daily Hero. Os números comparam ${esc(nome)} com ele(a) mesmo(a), nunca com outras crianças. Não é diagnóstico: serve para apoiar a conversa entre a família e o terapeuta.</div>
</body></html>`;
}
