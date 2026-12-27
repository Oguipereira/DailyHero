import { diaDe, somarDias } from '@/data/datas';
import type { Licao, Registro, Sentimento } from '@/state/AppState';
import { modulos, type ModuloId } from '@/theme/tokens';

/**
 * Contas dos relatórios. Tudo compara a criança com ela mesma, nunca com outras crianças.
 * A medida principal é "% de acertos de primeira": rodadas acertadas sem errar antes / total de rodadas.
 */

const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ORDEM_MODULOS: ModuloId[] = ['hab', 'cog', 'motor', 'ling', 'socio'];

function taxa(lista: Registro[]): number | null {
  const rodadas = lista.reduce((s, r) => s + r.rodadas, 0);
  if (rodadas === 0) return null;
  return Math.round((100 * lista.reduce((s, r) => s + r.acertos, 0)) / rodadas);
}

function rotuloDia(dia: string) {
  const [a, m, d] = dia.split('-').map(Number);
  return SEMANA[new Date(a, m - 1, d).getDay()];
}

export function dataCurta(dia: string) {
  const [, m, d] = dia.split('-');
  return `${rotuloDia(dia)} ${d}/${m}`;
}

/** Últimos N dias (do mais antigo para hoje), com a taxa de cada dia ou null se não teve lição. */
export function acertosPorDia(registros: Registro[], hoje: string, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const dia = somarDias(hoje, i - (n - 1));
    return { dia, rotulo: rotuloDia(dia), valor: taxa(registros.filter((r) => r.dia === dia)) };
  });
}

/** Taxa por módulo nos últimos `dias` dias. Só entram módulos que já têm dados. */
export function porModulo(registros: Registro[], hoje: string, dias = 28) {
  const desde = somarDias(hoje, -(dias - 1));
  const recentes = registros.filter((r) => r.dia >= desde);
  return ORDEM_MODULOS.flatMap((modulo) => {
    const v = taxa(recentes.filter((r) => r.modulo === modulo));
    return v === null ? [] : [{ modulo, valor: v }];
  });
}

/** Diferença entre as duas últimas semanas, em pontos percentuais (null se faltam dados). */
export function evolucao(registros: Registro[], hoje: string) {
  const esta = taxa(registros.filter((r) => r.dia > somarDias(hoje, -7)));
  const passada = taxa(registros.filter((r) => r.dia <= somarDias(hoje, -7) && r.dia > somarDias(hoje, -14)));
  return esta === null || passada === null ? null : esta - passada;
}

/** Módulos que caíram 15 pontos ou mais nos últimos 3 dias, comparando com os 14 dias anteriores. */
export function quedas(registros: Registro[], hoje: string) {
  const inicioRecente = somarDias(hoje, -2);
  const inicioBase = somarDias(hoje, -16);
  return ORDEM_MODULOS.flatMap((modulo) => {
    const doModulo = registros.filter((r) => r.modulo === modulo);
    const recente = taxa(doModulo.filter((r) => r.dia >= inicioRecente));
    const base = taxa(doModulo.filter((r) => r.dia >= inicioBase && r.dia < inicioRecente));
    return recente !== null && base !== null && base - recente >= 15 ? [{ modulo, queda: base - recente }] : [];
  });
}

/** "1 tarefa", "2 tarefas". */
export function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

/**
 * Independência: % das atividades feitas sem nenhuma ajuda, semana a semana (da mais antiga para esta).
 * Sobe quando a criança precisa de menos dicas, mesmo que o acerto fique parecido.
 */
export function independencia(registros: Registro[], hoje: string, semanas = 4) {
  const rotulos = ['há 3 sem.', 'há 2 sem.', 'sem. passada', 'esta sem.'];
  return Array.from({ length: semanas }, (_, i) => {
    const fim = somarDias(hoje, -7 * (semanas - 1 - i));
    const ini = somarDias(fim, -6);
    const lista = registros.filter((r) => r.dia >= ini && r.dia <= fim);
    const valor = lista.length ? Math.round((100 * lista.filter((r) => r.ajudas === 0).length) / lista.length) : null;
    return { rotulo: rotulos[rotulos.length - semanas + i] ?? `${semanas - 1 - i} sem.`, valor };
  });
}

/**
 * Como se sentiu × desempenho: acerto médio nos dias em que a criança disse que estava bem,
 * mais ou menos ou chateada (no fim da lição). Só conta sentimento com pelo menos `minimo` dias.
 */
export function sentimentoEDesempenho(registros: Registro[], licoes: Licao[], minimo = 2) {
  const grupos: Record<Sentimento, number[]> = { bem: [], mais: [], chateado: [] };
  for (const l of licoes) {
    if (!l.sentimento) continue;
    const v = taxa(registros.filter((r) => r.dia === l.dia));
    if (v !== null) grupos[l.sentimento].push(v);
  }
  return (['bem', 'mais', 'chateado'] as Sentimento[]).map((sentimento) => {
    const vs = grupos[sentimento];
    return { sentimento, dias: vs.length, valor: vs.length >= minimo ? Math.round(vs.reduce((s, v) => s + v, 0) / vs.length) : null };
  });
}

export type Missao = { habito: string; vezes: number; dePrimeira: number; ajudas: number; segundos: number };

/** Missões de casa nos últimos `dias` dias: a que mais trava primeiro (menos de primeira, mais ajuda). */
export function missoesQueTravam(registros: Registro[], hoje: string, dias = 28): Missao[] {
  const desde = somarDias(hoje, -(dias - 1));
  const por: Record<string, Registro[]> = {};
  for (const r of registros) {
    if (r.dia < desde || !r.atividade.startsWith('tarefa:')) continue;
    (por[r.atividade.slice(7)] ??= []).push(r);
  }
  return Object.entries(por)
    .map(([habito, lista]) => ({
      habito,
      vezes: lista.length,
      dePrimeira: Math.round((100 * lista.filter((r) => r.acertouDePrimeira).length) / lista.length),
      ajudas: Math.round((10 * lista.reduce((s, r) => s + r.ajudas, 0)) / lista.length) / 10,
      segundos: Math.round(lista.reduce((s, r) => s + r.segundos, 0) / lista.length),
    }))
    .sort((a, b) => a.dePrimeira - b.dePrimeira || b.ajudas - a.ajudas);
}

export type ResumoDia = {
  dia: string;
  tarefas: number;
  jogos: number;
  minutos: number;
  tentativas: number;
  ajudas: number;
  acertos: number | null;
  sentimento: Licao['sentimento'];
  completa: boolean;
};

/** Um cartão por dia em que houve atividade, do mais novo para o mais antigo. */
export function diaAposDia(registros: Registro[], licoes: Licao[], limite = 14): ResumoDia[] {
  const dias = [...new Set([...registros.map((r) => r.dia), ...licoes.map((l) => l.dia)])].sort().reverse().slice(0, limite);
  return dias.map((dia) => {
    const doDia = registros.filter((r) => r.dia === dia);
    const licao = licoes.find((l) => l.dia === dia);
    return {
      dia,
      tarefas: doDia.filter((r) => r.atividade.startsWith('tarefa')).length,
      jogos: doDia.filter((r) => r.atividade.startsWith('jogo')).length,
      minutos: Math.max(1, Math.round(doDia.reduce((s, r) => s + r.segundos, 0) / 60)),
      tentativas: doDia.reduce((s, r) => s + r.tentativas, 0),
      ajudas: doDia.reduce((s, r) => s + r.ajudas, 0),
      acertos: taxa(doDia),
      sentimento: licao?.sentimento ?? null,
      completa: Boolean(licao),
    };
  });
}

/** Texto para compartilhar com o profissional ou guardar. */
export function textoParaCompartilhar(nome: string, registros: Registro[], licoes: Licao[], hoje = diaDe(new Date())) {
  const mods = porModulo(registros, hoje);
  const evo = evolucao(registros, hoje);
  const dias = diaAposDia(registros, licoes, 7);
  const linhas = [
    `Daily Hero · ${nome} · ${dataCurta(hoje)}`,
    evo === null ? '' : `Acertos de primeira: ${evo >= 0 ? '+' : ''}${evo} pontos em relação à semana passada.`,
    '',
    'Módulos (últimas 4 semanas):',
    ...mods.map((m) => `• ${modulos[m.modulo].nome}: ${m.valor}%`),
    '',
    'Últimos dias:',
    ...dias.map((d) => `• ${dataCurta(d.dia)}: ${d.tarefas} tarefas, ${d.jogos} jogos, ${d.minutos} min, ${d.ajudas} ajudas${d.sentimento ? `, sentiu-se ${d.sentimento}` : ''}`),
  ];
  return linhas.filter((l, i) => l !== '' || linhas[i - 1] !== '').join('\n');
}

/**
 * Registros inventados para mostrar como o relatório fica antes da primeira lição.
 * Nunca são salvos nem enviados: a tela marca claramente "exemplo".
 */
/** Número "aleatório" fixo (o exemplo sai sempre igual). */
function sorteio(a: number, b: number) {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function registrosDeExemplo(hoje: string): { registros: Registro[]; licoes: Licao[] } {
  const base: Record<ModuloId, number[]> = {
    hab: [70, 75, 72, 80, 82, 85, 88],
    cog: [55, 60, 58, 66, 70, 72, 78],
    motor: [40, 45, 50, 48, 55, 58, 60],
    ling: [45, 44, 50, 52, 48, 55, 50],
    socio: [50, 55, 52, 48, 35, 30, 28],
  };
  // chance de fazer de primeira em cada missão de casa (umas são bem mais difíceis que outras)
  const missoes: [string, number][] = [
    ['arrumar', 0.45], ['dentes', 0.8], ['higiene', 0.65], ['banho', 0.55], ['comer', 0.9], ['brincar', 0.92], ['comunicar', 0.5],
  ];
  const jogos: Record<Exclude<ModuloId, 'hab'>, string> = { cog: 'memoria', motor: 'quebra', ling: 'nomear', socio: 'emocoes' };
  const registros: Registro[] = [];
  const licoes: Licao[] = [];
  const dias = 28;
  for (let i = 0; i < dias; i++) {
    const dia = somarDias(hoje, i - (dias - 1));
    const k = i % 7;
    if (i === 9 || i === 17) continue; // dias sem lição, como na vida real
    const chateado = i === 12 || i === 20 || i === 25;
    const progresso = i / dias; // a ajuda vai diminuindo com o tempo
    missoes.forEach(([habito, p], j) => {
      const dePrimeira = sorteio(i, j) < p + progresso * 0.2 - (chateado ? 0.3 : 0);
      registros.push({
        id: `ex-${i}-${habito}`,
        dia,
        atividade: `tarefa:${habito}`,
        modulo: 'hab',
        nivel: 1,
        acertos: dePrimeira ? 1 : 0,
        rodadas: 1,
        acertouDePrimeira: dePrimeira,
        tentativas: dePrimeira ? 3 : 4 + Math.floor(sorteio(j, i) * 3),
        ajudas: dePrimeira ? 0 : 1,
        segundos: 50 + Math.round(sorteio(i + 3, j) * 60) + (dePrimeira ? 0 : 40),
        enviado: true,
      });
    });
    (Object.keys(jogos) as Exclude<ModuloId, 'hab'>[]).forEach((modulo, j) => {
      const acertos = Math.max(0, Math.round(base[modulo][k] / 10) - (i < dias - 7 ? 1 : 0) - (chateado ? 3 : 0));
      registros.push({
        id: `ex-${i}-${modulo}`,
        dia,
        atividade: `jogo:${jogos[modulo]}`,
        modulo,
        nivel: 1,
        acertos,
        rodadas: 10,
        acertouDePrimeira: acertos >= 10,
        tentativas: 12 + (k % 3),
        ajudas: sorteio(i + 7, j) < 0.65 - progresso * 0.45 ? 1 : 0,
        segundos: 120 + 15 * k,
        enviado: true,
      });
    });
    licoes.push({ dia, sentimento: chateado ? 'chateado' : i % 4 === 0 ? 'mais' : 'bem', enviado: true });
  }
  return { registros, licoes };
}
