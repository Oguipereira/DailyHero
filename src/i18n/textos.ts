import type { Idioma } from './idiomas';

/**
 * Textos do modo criança em português, inglês e espanhol.
 * {nome}, {n} etc. são trocados pelo valor na hora (ver `traduzir`).
 * Os jogos e a área dos adultos entram numa próxima rodada.
 */
type Trio = Record<Idioma, string>;

export const TEXTOS = {
  // ---- abertura
  lema: { pt: 'Um pouquinho todo dia', en: 'A little bit every day', es: 'Un poquito cada día' },
  toqueEntrar: { pt: 'Toque para entrar', en: 'Tap to enter', es: 'Toca para entrar' },
  entrarApp: { pt: 'Entrar no Daily Hero', en: 'Enter Daily Hero', es: 'Entrar en Daily Hero' },
  idioma: { pt: 'Idioma', en: 'Language', es: 'Idioma' },
  idiomaEscolhido: { pt: 'Idioma: {idioma}', en: 'Language: {idioma}', es: 'Idioma: {idioma}' },

  // ---- início da criança
  ola: { pt: 'Oi, {nome}!', en: 'Hi, {nome}!', es: '¡Hola, {nome}!' },
  meuHeroiBotao: { pt: 'Meu herói: mudar o seu herói', en: 'My hero: change your hero', es: 'Mi héroe: cambia tu héroe' },
  areaAdultos: { pt: 'Área dos adultos', en: 'Grown-ups area', es: 'Zona de adultos' },
  heroiAcenar: { pt: 'Seu herói. Toque para ele acenar.', en: 'Your hero. Tap to make them wave.', es: 'Tu héroe. Toca para que salude.' },
  hojeJaFoi: { pt: 'Hoje já foi! Até amanhã.', en: 'Done for today! See you tomorrow.', es: '¡Listo por hoy! Hasta mañana.' },
  facaLicao: { pt: 'Faça a lição de hoje para ganhar mais uma estrela.', en: "Do today's lesson to earn one more star.", es: 'Haz la lección de hoy para ganar una estrella más.' },
  licaoFeita: { pt: 'Lição de hoje feita!', en: "Today's lesson is done!", es: '¡Lección de hoy hecha!' },
  volteAmanha: { pt: 'Volte amanhã, herói.', en: 'Come back tomorrow, hero.', es: 'Vuelve mañana, héroe.' },
  resumoHoje: { pt: 'Hoje: {casa} missões em casa e {jogos} jogos', en: 'Today: {casa} home missions and {jogos} games', es: 'Hoy: {casa} misiones en casa y {jogos} juegos' },
  play: { pt: 'PLAY', en: 'PLAY', es: 'JUGAR' },
  playRotulo: { pt: 'Play: começar a lição de hoje', en: "Play: start today's lesson", es: 'Jugar: empezar la lección de hoy' },

  // ---- dias seguidos
  comeceSequencia: { pt: 'Comece sua sequência hoje!', en: 'Start your streak today!', es: '¡Empieza tu racha hoy!' },
  umDia: { pt: '1 dia seguido', en: '1 day in a row', es: '1 día seguido' },
  variosDias: { pt: '{n} dias seguidos', en: '{n} days in a row', es: '{n} días seguidos' },
  diaFeito: { pt: '{dia}: feito', en: '{dia}: done', es: '{dia}: hecho' },
  diaHoje: { pt: '{dia}: hoje', en: '{dia}: today', es: '{dia}: hoy' },
  diaAinda: { pt: '{dia}: ainda não', en: '{dia}: not yet', es: '{dia}: todavía no' },

  // ---- moldura da lição
  segure: { pt: 'segure', en: 'hold', es: 'mantén' },
  segurando: { pt: 'segure...', en: 'holding...', es: 'mantén...' },
  segureSair: { pt: 'Segure {n} segundos para sair da lição', en: 'Hold for {n} seconds to leave the lesson', es: 'Mantén {n} segundos para salir de la lección' },
  pausa: { pt: 'pausa', en: 'pause', es: 'pausa' },
  pausaRotulo: { pt: 'Preciso de pausa: respirar um pouco', en: 'I need a break: breathe a little', es: 'Necesito una pausa: respirar un poco' },
  feitasDe: { pt: '{n} de {total} feitas', en: '{n} of {total} done', es: '{n} de {total} hechas' },
  horaRespirar: { pt: 'Hora de respirar', en: 'Time to breathe', es: 'Hora de respirar' },
  estouMelhor: { pt: 'Estou melhor', en: 'I feel better', es: 'Me siento mejor' },
  maisUmPouco: { pt: 'Mais um pouquinho', en: 'A little more', es: 'Un poquito más' },
  licaoPausada: { pt: 'Lição pausada', en: 'Lesson paused', es: 'Lección en pausa' },
  progressoSalvo: { pt: 'O progresso fica salvo. Dá pra continuar depois.', en: 'Your progress is saved. You can keep going later.', es: 'Tu progreso queda guardado. Puedes seguir después.' },
  continuarLicao: { pt: 'Continuar lição', en: 'Keep going', es: 'Seguir la lección' },
  sairInicio: { pt: 'Sair para o início', en: 'Go to the start', es: 'Salir al inicio' },
  inspira: { pt: 'Inspira', en: 'Breathe in', es: 'Inhala' },
  solta: { pt: 'Solta', en: 'Breathe out', es: 'Exhala' },
  respiraDica: { pt: 'O círculo cresce: puxe o ar. Ele diminui: solte devagar.', en: 'The circle grows: breathe in. It shrinks: breathe out slowly.', es: 'El círculo crece: toma aire. Se achica: suéltalo despacio.' },

  // ---- casa
  missoesCasa: { pt: 'Missões da casa', en: 'Home missions', es: 'Misiones de casa' },
  agoraComodo: { pt: 'Agora: {comodo}', en: 'Now: {comodo}', es: 'Ahora: {comodo}' },
  tudoFeito: { pt: 'Tudo feito!', en: 'All done!', es: '¡Todo hecho!' },
  diaDeHeroi: { pt: 'DIA DE HERÓI', en: 'HERO DAY', es: 'DÍA DE HÉROE' },
  nMissoesCasa: { pt: '{n} missões em casa', en: '{n} home missions', es: '{n} misiones en casa' },
  comecar: { pt: 'Começar', en: 'Start', es: 'Empezar' },
  comecarMissoes: { pt: 'Começar as missões', en: 'Start the missions', es: 'Empezar las misiones' },
  missaoDe: { pt: 'MISSÃO {n} DE {total}', en: 'MISSION {n} OF {total}', es: 'MISIÓN {n} DE {total}' },
  missaoDeRotulo: { pt: 'Missão {n} de {total}', en: 'Mission {n} of {total}', es: 'Misión {n} de {total}' },
  irAteLa: { pt: 'Ir até lá', en: 'Go there', es: 'Ir allá' },
  casaCompleta: { pt: 'Casa completa!', en: 'House complete!', es: '¡Casa completa!' },
  irJogos: { pt: 'Ir para os jogos', en: 'Go to the games', es: 'Ir a los juegos' },
  falaInicioCasa: { pt: 'Hoje você tem {n} missões em casa. Vamos lá!', en: 'Today you have {n} home missions. Let’s go!', es: 'Hoy tienes {n} misiones en casa. ¡Vamos!' },
  falaAgora: { pt: 'Agora: {nome}. {dica}.', en: 'Now: {nome}. {dica}.', es: 'Ahora: {nome}. {dica}.' },
  falaCasaCompleta: { pt: 'Casa completa! Agora vamos para os jogos.', en: 'House complete! Now let’s play the games.', es: '¡Casa completa! Ahora vamos a los juegos.' },
  falaMuitoBem: { pt: 'Muito bem! {nome}.', en: 'Great job! {nome}.', es: '¡Muy bien! {nome}.' },
  falaJaFez: { pt: '{nome}. Já fez!', en: '{nome}. Already done!', es: '{nome}. ¡Ya está hecho!' },
  baloesDepois: { pt: '{nome} · depois', en: '{nome} · later', es: '{nome} · después' },
  falaDepois: { pt: '{nome}. Isso é depois.', en: '{nome}. That comes later.', es: '{nome}. Eso es después.' },
  casaRotulo: { pt: 'Casa. O herói está {onde}.', en: 'House. The hero is {onde}.', es: 'Casa. El héroe está {onde}.' },
  casaRotuloMissao: { pt: ' Missão de agora: {nome}. Vá até: {obj}.', en: ' Mission now: {nome}. Go to: {obj}.', es: ' Misión de ahora: {nome}. Ve a: {obj}.' },
  noQuintal: { pt: 'no quintal', en: 'in the yard', es: 'en el patio' },
  noComodo: { pt: 'em: {comodo}', en: 'in the {comodo}', es: 'en: {comodo}' },
  jaFez: { pt: 'Já fez!', en: 'Already done!', es: '¡Ya está!' },
  casaDica: {
    pt: 'Toque na casa para o herói andar e arraste para olhar em volta. Ou use o botão Ir até lá.',
    en: 'Tap the house to make the hero walk and drag to look around. Or use the Go there button.',
    es: 'Toca la casa para que el héroe camine y arrastra para mirar alrededor. O usa el botón Ir allá.',
  },

  // ---- tarefa
  missaoNDe: { pt: '{comodo} · missão {n} de {total}', en: '{comodo} · mission {n} of {total}', es: '{comodo} · misión {n} de {total}' },
  assista: { pt: 'Assista ao herói', en: 'Watch the hero', es: 'Mira al héroe' },
  ouvirPassos: { pt: 'Ouvir os passos', en: 'Listen to the steps', es: 'Escuchar los pasos' },
  agoraVoce: { pt: 'Agora você: coloque na ordem', en: 'Your turn: put them in order', es: 'Ahora tú: ponlos en orden' },
  depois: { pt: ', depois, ', en: ', then, ', es: ', después, ' },
  tirinha: { pt: 'Tirinha: {passos}', en: 'Comic strip: {passos}', es: 'Tira: {passos}' },
  animacao: { pt: 'Animação: {passos}', en: 'Animation: {passos}', es: 'Animación: {passos}' },
  lugarVazio: { pt: 'Lugar {n}, vazio', en: 'Spot {n}, empty', es: 'Lugar {n}, vacío' },
  lugarCom: { pt: 'Lugar {n}: {passo}', en: 'Spot {n}: {passo}', es: 'Lugar {n}: {passo}' },
  proximoPasso: { pt: 'Este é o próximo passo', en: 'This is the next step', es: 'Este es el siguiente paso' },
  quase: { pt: 'Quase! O que o herói fez primeiro? O cartão que brilha ajuda.', en: 'Almost! What did the hero do first? The glowing card helps.', es: '¡Casi! ¿Qué hizo primero el héroe? La tarjeta que brilla te ayuda.' },
  verDeNovo: { pt: 'Ver a animação de novo', en: 'Watch the animation again', es: 'Ver la animación otra vez' },
  muitoBem: { pt: 'Muito bem!', en: 'Great job!', es: '¡Muy bien!' },
  tresNaOrdem: { pt: 'Você pôs os 3 passos na ordem.', en: 'You put the 3 steps in order.', es: 'Pusiste los 3 pasos en orden.' },
  continuar: { pt: 'Continuar', en: 'Continue', es: 'Continuar' },

  // ---- fim da lição
  heroiPulando: { pt: 'O herói pulando de alegria', en: 'The hero jumping for joy', es: 'El héroe saltando de alegría' },
  licaoCompleta: { pt: 'Lição completa!', en: 'Lesson complete!', es: '¡Lección completa!' },
  vocefez: { pt: 'Você fez as {casa} missões e os {jogos} jogos.', en: 'You did {casa} missions and {jogos} games.', es: 'Hiciste las {casa} misiones y los {jogos} juegos.' },
  maisEstrela: { pt: 'Mais uma estrela na sua semana!', en: 'One more star for your week!', es: '¡Una estrella más en tu semana!' },
  mais1: { pt: '+1 hoje', en: '+1 today', es: '+1 hoy' },
  comoSentiu: { pt: 'Como você se sentiu hoje?', en: 'How did you feel today?', es: '¿Cómo te sentiste hoy?' },
  sentiuBem: { pt: 'Bem', en: 'Good', es: 'Bien' },
  sentiuMais: { pt: 'Mais ou menos', en: 'So-so', es: 'Más o menos' },
  sentiuChateado: { pt: 'Chateado', en: 'Upset', es: 'Molesto' },
  relatorioEnviado: { pt: 'O relatório de hoje já foi para sua família e terapeuta.', en: "Today's report was sent to your family and therapist.", es: 'El informe de hoy ya llegó a tu familia y terapeuta.' },
  ateAmanha: { pt: 'Até amanhã, herói!', en: 'See you tomorrow, hero!', es: '¡Hasta mañana, héroe!' },
  voltarInicio: { pt: 'Voltar ao início', en: 'Back to start', es: 'Volver al inicio' },

  // ---- meu herói
  meuHeroi: { pt: 'Meu herói', en: 'My hero', es: 'Mi héroe' },
  monteHeroi: { pt: 'Monte o seu herói!', en: 'Build your hero!', es: '¡Crea tu héroe!' },
  voltar: { pt: 'Voltar', en: 'Back', es: 'Volver' },
  pronto: { pt: 'Pronto!', en: 'Done!', es: '¡Listo!' },
  abaPele: { pt: 'Pele', en: 'Skin', es: 'Piel' },
  abaCabelo: { pt: 'Cabelo', en: 'Hair', es: 'Pelo' },
  abaCorCabelo: { pt: 'Cor do cabelo', en: 'Hair color', es: 'Color de pelo' },
  abaCamiseta: { pt: 'Camiseta', en: 'T-shirt', es: 'Camiseta' },
  abaCapa: { pt: 'Capa', en: 'Cape', es: 'Capa' },
  abaOculos: { pt: 'Óculos', en: 'Glasses', es: 'Gafas' },
  comOculos: { pt: 'Com óculos', en: 'With glasses', es: 'Con gafas' },
  semOculos: { pt: 'Sem óculos', en: 'No glasses', es: 'Sin gafas' },
  tomPele: { pt: 'Tom de pele {n}', en: 'Skin tone {n}', es: 'Tono de piel {n}' },
  cabeloRotulo: { pt: 'Cabelo {nome}', en: '{nome} hair', es: 'Pelo {nome}' },
  heroiNaTela: { pt: 'Seu herói. Toque para ele acenar.', en: 'Your hero. Tap to make them wave.', es: 'Tu héroe. Toca para que salude.' },
} satisfies Record<string, Trio>;

export type Chave = keyof typeof TEXTOS;

/** Texto na língua pedida, com as {variáveis} trocadas. */
export function traduzir(idioma: Idioma, chave: Chave, vars?: Record<string, string | number>): string {
  let t = TEXTOS[chave][idioma] ?? TEXTOS[chave].pt;
  if (vars) for (const [k, v] of Object.entries(vars)) t = t.split(`{${k}}`).join(String(v));
  return t;
}

/** Nomes dos dias da semana (domingo primeiro) e as letrinhas da semana. */
export const DIAS: Record<Idioma, { nomes: string[]; letras: string[] }> = {
  pt: { nomes: ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], letras: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] },
  en: { nomes: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], letras: ['S', 'M', 'T', 'W', 'T', 'F', 'S'] },
  es: { nomes: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], letras: ['D', 'L', 'M', 'X', 'J', 'V', 'S'] },
};
