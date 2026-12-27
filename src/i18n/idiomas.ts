/**
 * Idiomas do app (só dados, sem React: dá para testar).
 * A bandeira aparece junto do nome, porque bandeira é de país e não de língua.
 */
export const IDIOMAS = ['pt', 'en', 'es'] as const;
export type Idioma = (typeof IDIOMAS)[number];

export const NOME_IDIOMA: Record<Idioma, string> = { pt: 'Português', en: 'English', es: 'Español' };

/** Voz da narração em cada idioma (expo-speech). */
export const VOZ: Record<Idioma, string> = { pt: 'pt-BR', en: 'en-US', es: 'es-ES' };

export function idiomaValido(v: unknown): Idioma {
  return (IDIOMAS as readonly unknown[]).includes(v) ? (v as Idioma) : 'pt';
}
